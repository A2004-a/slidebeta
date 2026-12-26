import base64
import io
import json
import threading
import zipfile
import zlib
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML = "index.html"


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_server():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def make_sample_docx_b64():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(
            "word/document.xml",
            '<?xml version="1.0" encoding="UTF-8"?>'
            '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
            '<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Unit Test DOCX Title</w:t></w:r></w:p>'
            '<w:p><w:r><w:t>Structured content extracted locally without network calls.</w:t></w:r></w:p>'
            "</w:body></w:document>",
        )
    return base64.b64encode(buf.getvalue()).decode("ascii")


def make_sample_pdf_b64():
    stream = zlib.compress(b"BT /F1 18 Tf 72 700 Td (Unit Test PDF Content) Tj ET")
    raw = (
        b"%PDF-1.4\n1 0 obj<<>>endobj\n2 0 obj<< /Type /Page >>endobj\n"
        + f"3 0 obj<< /Length {len(stream)} /Filter /FlateDecode >>stream\n".encode("ascii")
        + stream
        + b"\nendstream endobj\n%%EOF"
    )
    return base64.b64encode(raw).decode("ascii")


def main():
    srv, port = start_server()
    url = f"http://127.0.0.1:{port}/{HTML}"
    page_errors = []

    docx_b64 = make_sample_docx_b64()
    pdf_b64 = make_sample_pdf_b64()

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        ctx.add_init_script("try { localStorage.setItem('sf-tour-v1', 'done'); } catch(_) {}")
        page = ctx.new_page()
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.goto(url, wait_until="load")
        page.wait_for_timeout(450)

        unit_report = page.evaluate("""async () => {
          const out = {};
          const u = (name, fn) => {
            try { out[name] = !!fn(); } catch (e) { out[name] = false; out[name + '_err'] = e.message; }
          };

          // U1: Stable Object IDs across slide elements & deduplication
          u('U1_doc_ids_unique', () => {
            const box = document.createElement('div');
            box.innerHTML = '<div class="fx" style="left:40px;top:40px;width:200px">A</div><div class="fx" style="left:80px;top:80px;width:200px">B</div>';
            sfDoc.ensureIds(box);
            const id1 = box.children[0].getAttribute('data-sfid');
            const id2 = box.children[1].getAttribute('data-sfid');
            box.children[1].setAttribute('data-sfid', id1);
            sfDoc.ensureIds(box, true);
            const id2New = box.children[1].getAttribute('data-sfid');
            return !!id1 && !!id2 && id1 !== id2 && !!id2New && id2New !== id1;
          });

          // U2: Security sanitizer blocks scripts, handlers, javascript: & foreignObject
          u('U2_security_sanitizer', () => {
            const dirty = '<div onclick="alert(1)" style="background:url(javascript:alert(2))"><script>evil()</script><svg><foreignObject><b>x</b></foreignObject></svg><iframe src="https://example.com"></iframe><a href="javascript:xss()">bad</a><p>Safe</p></div>';
            const cleaned = sfClean(dirty);
            return !/<script/i.test(cleaned) && !/onclick=/i.test(cleaned) && !/foreignObject/i.test(cleaned) && !/javascript:/i.test(cleaned) && /Safe/.test(cleaned);
          });

          // U3: Safe Unzip rejects non-zip archive cleanly
          let zipRejected = false;
          try { await sfOfficeInterop.safeUnzip(new Uint8Array([1, 2, 3, 4]).buffer); } catch (_) { zipRejected = true; }
          out['U3_zip_guard'] = zipRejected;

          // U4: Unified Command Undo / Redo across properties
          u('U4_unified_undo_redo', () => {
            deck.slides = [{ h: '<div class="fx" style="left:50px;top:50px;width:100px">Before</div>', n: '' }];
            cur = 0; render(); hpush(true);
            deck.slides[0].h = '<div class="fx" style="left:50px;top:50px;width:100px">After</div>';
            render(); hpush(true);
            undo(-1);
            const reverted = /Before/.test(deck.slides[0].h);
            undo(1);
            const redone = /After/.test(deck.slides[0].h);
            return reverted && redone;
          });

          // U5: Connectors recalculate endpoints cleanly
          u('U5_connector_geometry', () => {
            deck.slides = [{
              h: '<div class="fx" data-sfid="boxA" style="left:40px;top:40px;width:120px;height:60px">A</div>' +
                 '<div class="fx" data-sfid="boxB" style="left:400px;top:40px;width:120px;height:60px">B</div>',
              n: ''
            }];
            cur = 0; render();
            const a = document.querySelector('#frame [data-sfid="boxA"]');
            const b = document.querySelector('#frame [data-sfid="boxB"]');
            const ln = sfConnectors.connect(a, b);
            b.style.left = '600px';
            sfConnectors.updateAll();
            return ln && parseFloat(ln.style.left) === 160 && (parseFloat(ln.style.left) + parseFloat(ln.style.width)) === 600;
          });

          // U6: Slide Master inheritance + override preservation
          u('U6_master_inheritance', () => {
            if (!window.sfMasterInherit || !window.sfSlideMaster) return false;
            const M = sfSlideMaster.ensure();
            const lay = M.layouts.find((l) => l.ph && l.ph.t) || M.layouts[0];
            lay.ph = { t: [110, 40, 720, 64] };
            deck.slides = [
              { lay: lay.id, h: '<div class="fx" data-ph="t" style="left:40px;top:20px;width:400px">Inherit</div>', n: '' },
              { lay: lay.id, h: '<div class="fx" data-ph="t" data-ov="1" style="left:222px;top:99px;width:300px">Override</div>', n: '' }
            ];
            sfMasterInherit.propagate(lay.id);
            return /left:\\s*110px/.test(deck.slides[0].h) && /left:\\s*222px/.test(deck.slides[1].h);
          });

          // U7: Chart Engine renders all 12+ chart types + negative bars
          u('U7_charts_all_types', () => {
            const types = ['bar', 'hbar', 'line', 'area', 'pie', 'donut', 'gauge', 'radar', 'funnel', 'scatter', 'bubble', 'histogram', 'waterfall', 'combo'];
            return types.every((t) => {
              const V = t === 'waterfall' ? [100, -30, 50, 120] : (t === 'bar' ? [-20, 40, 60] : [10, 25, 45, 30]);
              const L = t === 'histogram' ? ['0-10', '10-20', '20-30', '30-40'] : ['Q1', 'Q2', 'Q3', 'Q4'];
              const svg = sfChartSvg(t, L, V, { s2: '15|20|30|40', fmt: 'usd', sec2: '1' });
              return typeof svg === 'string' && svg.length > 40 && /<(rect|circle|path|polyline|polygon)/.test(svg);
            });
          });

          // U8: Animation Clock + Timeline APIs
          u('U8_animation_clock', () => {
            return !!(window.sfAnimClock && typeof sfAnimClock.pause === 'function' && typeof sfAnimClock.resume === 'function' && typeof sfAnimClock.cancel === 'function');
          });

          // U9: Grammar Rules scanner & auto-fixer
          u('U9_grammar_engine', () => {
            deck.slides = [{ h: '<div class="fx"><p>This has the the duplicate word and  spacing.</p></div>', n: '' }];
            const issues = sfGrammar.scan();
            const dup = issues.find((x) => x.ruleId === 'repeat');
            if (!dup) return false;
            sfGrammar.fix(dup);
            return !/the the/i.test(deck.slides[0].h);
          });

          // U10: Document Inspector scrub removes notes/comments/hidden cleanly
          u('U10_doc_inspector', () => {
            deck.slides = [
              { h: '<p>Public</p>', n: 'Private note', cm: [{ a: 'A', t: 'C', ts: 1 }] },
              { h: '<p>Secret slide</p>', hide: 1 }
            ];
            const s1 = sfDocInspect.scan();
            sfDocInspect.scrub({ notes: true, comments: true, hidden: true });
            const s2 = sfDocInspect.scan();
            return s1.notes.length === 1 && s1.comments.length === 1 && s1.hidden.length === 1 &&
                   deck.slides.length === 1 && s2.notes.length === 0 && s2.comments.length === 0;
          });

          // U11: Virtualizer threshold & bounded hydration
          u('U11_virtualizer_bounds', () => {
            deck.slides = Array.from({ length: 120 }, (_, i) => ({ h: `<div class="s"><h2>S${i + 1}</h2></div>`, n: '' }));
            cur = 0; render();
            return sfVirt.isVirtualized() && sfVirt.hydratedCount() <= 36;
          });

          // U12: Secret scrubbing from telemetry/strings
          u('U12_secret_scrub', () => {
            const cleaned = sfSec.scrubSecrets('Bearer sk-1234567890abcdef1234567890');
            return !cleaned.includes('1234567890abcdef');
          });

          // U13: Schema V3 Migration & Broken Asset Audit
          u('U13_schema_v3_assets', () => {
            const d = { name: 'V1', slides: [{ h: '<img src="blob:http://x/dead">' }] };
            sfDocV3.migrate(d);
            const a = sfAssets.auditAssets(d);
            return d.schemaVersion === 3 && !a.ok && a.warnings.some((w) => w.code === 'BROKEN_ASSET');
          });

          // U14: OLS Linear Regression Accuracy & LaTeX Compiler
          u('U14_ols_and_latex', () => {
            const ols = sfScienceV3.computeOLS([1, 2, 3, 4], [3, 5, 7, 9]);
            const eq = sfMathV3.texToHtml('\\\\frac{1}{2} + \\\\sqrt{x^2}');
            return ols && Math.abs(ols.slope - 2) < 1e-6 && Math.abs(ols.intercept - 1) < 1e-6 && ols.r2 > 0.999 && /sf-mfrac/.test(eq) && eq.includes('√');
          });

          // U15: Lamport LWW CRDT Conflict Resolution Deterministic Tie-break
          u('U15_crdt_lww', () => {
            return sfCollabV3.lwwWins({ clock: 5, ts: 100, clientId: 'a' }, { clock: 4, ts: 999, clientId: 'z' }) &&
                   sfCollabV3.lwwWins({ clock: 5, ts: 100, clientId: 'z' }, { clock: 5, ts: 100, clientId: 'a' }) &&
                   !sfCollabV3.lwwWins({ clock: 5, ts: 100, clientId: 'a' }, { clock: 5, ts: 100, clientId: 'z' });
          });

          // U16: Design Intelligence Lint (Multi-font & Overflow)
          u('U16_design_lint', () => {
            deck.slides = [{
              h: '<div class="fx" style="left:20px;top:20px;width:120px;height:30px;overflow:hidden;font-family:Georgia">' + 'word '.repeat(25) + '</div>' +
                 '<div class="fx" style="left:200px;top:20px;width:100px;font-family:Verdana">V</div>' +
                 '<div class="fx" style="left:320px;top:20px;width:100px;font-family:Courier New">C</div>' +
                 '<div class="fx" style="left:440px;top:20px;width:100px;font-family:Arial Black">A</div>',
              n: ''
            }];
            cur = 0; render();
            const sc = sfDesignIntel.scanSlide(0);
            return sc.issues.some((i) => i.type === 'overflow') && sc.issues.some((i) => i.type === 'fonts');
          });

          return out;
        }""")

        # ---- INTEGRATION TESTS ----
        integ_report = page.evaluate("""async ([db64, pb64]) => {
          const out = {};
          const it = async (name, fn) => {
            try { out[name] = !!(await fn()); } catch (e) { out[name] = false; out[name + '_err'] = e.message; }
          };

          // I1: Ribbon/Toolbar Chart Insert -> Canvas DOM -> SaveJSON
          await it('I1_toolbar_canvas_storage', () => {
            deck.slides = [{ h: '<div class="s"></div>', n: '' }];
            cur = 0; render();
            sfChartsPro.insert('combo');
            commit();
            flushSave();
            const saved = localStorage.getItem('slidebeta-deck') || '';
            return !!document.querySelector('#frame .slide .chart[data-ct="combo"]') && saved.includes('combo');
          });

          // I2: Table Resize + Cell Clipboard + Undo Integration
          await it('I2_table_clipboard_undo', () => {
            sfT6.insert(3, 3);
            const t = document.querySelector('#frame .slide table');
            sfTablePro.resizeCol(t, 0, 55);
            const w0 = parseFloat(t.querySelector('colgroup col').style.width);
            t.rows[0].cells[0].textContent = 'K1';
            t.rows[0].cells[1].textContent = 'K2';
            sfT6.range(t.rows[0].cells[0], t.rows[0].cells[1]);
            sfT6.setCell(t.rows[0].cells[0]);
            sfTablePro.copyCells();
            sfT6.setCell(t.rows[2].cells[0]);
            sfTablePro.pasteCells();
            return w0 >= 54 && t.rows[2].cells[0].textContent.trim() === 'K1' && t.rows[2].cells[1].textContent.trim() === 'K2';
          });

          // I3: Outline View <-> Canvas <-> Notes Page Sync
          await it('I3_views_two_way_sync', () => {
            deck.slides = [{ h: '<div class="fx" style="left:60px;top:40px;width:800px"><h1 contenteditable="true">Init</h1></div>', n: '' }];
            cur = 0; render();
            sfViewsPro.applyOutlineToSlide(0, 'Synced Title', 'Point 1\\nPoint 2');
            sfViewsPro.openNotesPage();
            const np = document.getElementById('sfv_np_notes');
            np.value = 'Notes pipeline check';
            np.dispatchEvent(new Event('input'));
            document.getElementById('sfv_np_close').click();
            return (document.querySelector('#frame h1') || {}).textContent === 'Synced Title' && deck.slides[0].n === 'Notes pipeline check';
          });

          // I4: Custom Theme Save / Apply round-trip
          await it('I4_theme_export_import', () => {
            if (!window.sfThemeHub) return false;
            const th = sfThemeHub.snapshot('UnitTheme');
            th.b1 = '#123456';
            return sfThemeHub.apply(th) && deck.cfg.b1 === '#123456';
          });

          // I5: DOCX & PDF Offline Extraction -> Editable Slide Deck Build
          await it('I5_doc_ingest_to_slides', async () => {
            const toU8 = (b) => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
            const d = await sfDocIngest.extractDocxText(toU8(db64).buffer);
            const pf = await sfDocIngest.extractPdfText(toU8(pb64).buffer);
            const before = deck.slides.length;
            const added = sfDocIngest.buildSlidesFromDoc(d, 4);
            return d.title === 'Unit Test DOCX Title' && pf.fullText.includes('Unit Test PDF Content') && added >= 2 && deck.slides.length === before + added;
          });

          // I6: ODP Export -> ODP Import Fidelity
          await it('I6_odp_pipeline', async () => {
            const blob = await sfOfficeInterop.exportOdp();
            const imp = await sfOfficeInterop.importOdp(new File([await blob.arrayBuffer()], 'i6.odp'));
            return imp.slides >= 2 && (deck.slides[cur].h || '').length > 10;
          });

          // I8: Canvas Zoom + Coordinate Round-Trip + Timeline Scrubber Integration
          await it('I8_zoom_coords_scrubber', () => {
            deck.slides = [{ h: '<div class="fx" data-an="fd" data-ad="1" style="left:100px;top:80px;width:180px">Z</div>', n: '' }];
            cur = 0; render();
            sfCanvasZoom.setZoom(1.25);
            const pt = sfCoords.clientToSlide(sfCoords.slideToClient(300, 200).x, sfCoords.slideToClient(300, 200).y);
            sfCanvasZoom.fit();
            sfAnim.toggle(true);
            const sk = sfTimelineV3.seek(0.5);
            sfAnim.toggle(false);
            return Math.abs(pt.x - 300) < 1 && Math.abs(pt.y - 200) < 1 && sk.t === 0.5 && sk.animated >= 1;
          });

          return out;
        }""", [docx_b64, pdf_b64])

        # I7: BroadcastChannel Live Multi-Tab Collaboration Sync
        page2 = ctx.new_page()
        page2.on("pageerror", lambda err: page_errors.append("tab2:" + str(err)))
        page2.goto(url, wait_until="load")
        page2.wait_for_timeout(350)
        page2.evaluate("() => sfCollabSync.toggle(true)")
        page.evaluate("() => sfCollabSync.toggle(true)")
        page.wait_for_timeout(120)
        page.evaluate("() => { go(0); addfx('<div class=\"fx\" style=\"left:40px;top:300px;width:400px\"><p>Integ Sync Msg</p></div>'); commit(); }")
        page2.wait_for_timeout(200)
        integ_report["I7_collab_broadcast"] = page2.evaluate("() => (deck.slides[0].h || '').includes('Integ Sync Msg')")
        page2.close()

        unit_passed = sum(1 for k, v in unit_report.items() if k.startswith("U") and not k.endswith("_err") and v is True)
        unit_total = sum(1 for k in unit_report if k.startswith("U") and not k.endswith("_err"))
        integ_passed = sum(1 for k, v in integ_report.items() if k.startswith("I") and not k.endswith("_err") and v is True)
        integ_total = sum(1 for k in integ_report if k.startswith("I") and not k.endswith("_err"))

        result = {
            "unit": unit_report,
            "unit_summary": f"{unit_passed}/{unit_total} passed",
            "integration": integ_report,
            "integration_summary": f"{integ_passed}/{integ_total} passed",
            "page_errors": page_errors,
        }
        browser.close()

    srv.shutdown()
    print(json.dumps(result, indent=2))
    assert unit_passed == unit_total and integ_passed == integ_total and not page_errors, "Unit/Integration failures detected!"


if __name__ == "__main__":
    main()
