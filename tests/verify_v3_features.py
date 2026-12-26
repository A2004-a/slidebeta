import base64
import io
import json
import threading
import time
import zipfile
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


def build_group_connector_pptx_b64():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(
            "[Content_Types].xml",
            '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="xml" ContentType="application/xml"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>'
            '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
            "</Types>",
        )
        z.writestr(
            "_rels/.rels",
            '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>',
        )
        z.writestr(
            "ppt/presentation.xml",
            '<?xml version="1.0" encoding="UTF-8"?><p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            '<p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/></p:presentation>',
        )
        z.writestr(
            "ppt/_rels/presentation.xml.rels",
            '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/></Relationships>',
        )
        z.writestr(
            "ppt/slides/slide1.xml",
            '<?xml version="1.0" encoding="UTF-8"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
            '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>'
            '<p:grpSp><p:nvGrpSpPr><p:cNvPr id="10" name="ClusterGrp"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
            '<p:grpSpPr><a:xfrm><a:off x="600000" y="600000"/><a:ext cx="6000000" cy="3000000"/><a:chOff x="0" y="0"/><a:chExt cx="6000000" cy="3000000"/></a:xfrm></p:grpSpPr>'
            '<p:sp><p:nvSpPr><p:cNvPr id="11" name="NodeA"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
            '<p:spPr><a:xfrm><a:off x="100000" y="200000"/><a:ext cx="2000000" cy="900000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="3B82F6"/></a:solidFill></p:spPr>'
            '<p:txBody><a:bodyPr/><a:p><a:r><a:t>Group Child A</a:t></a:r></a:p></p:txBody></p:sp>'
            '<p:sp><p:nvSpPr><p:cNvPr id="12" name="NodeB"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
            '<p:spPr><a:xfrm><a:off x="3500000" y="200000"/><a:ext cx="2000000" cy="900000"/></a:xfrm><a:prstGeom prst="ellipse"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="10B981"/></a:solidFill></p:spPr>'
            '<p:txBody><a:bodyPr/><a:p><a:r><a:t>Group Child B</a:t></a:r></a:p></p:txBody></p:sp>'
            '</p:grpSp>'
            '<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="13" name="Connector1"/><p:cNvCxnSpPr><a:stCxn id="11" idx="3"/><a:endCxn id="12" idx="1"/></p:cNvCxnSpPr><p:nvPr/></p:nvCxnSpPr>'
            '<p:spPr><a:xfrm><a:off x="2100000" y="950000"/><a:ext cx="1400000" cy="120000"/></a:xfrm><a:prstGeom prst="straightConnector1"><a:avLst/></a:prstGeom>'
            '<a:ln w="25400"><a:solidFill><a:srgbClr val="EF4444"/></a:solidFill><a:tailEnd type="triangle"/></a:ln></p:spPr></p:cxnSp>'
            '</p:spTree></p:cSld></p:sld>',
        )
    return base64.b64encode(buf.getvalue()).decode("ascii")


def main():
    srv, port = start_server()
    url = f"http://127.0.0.1:{port}/{HTML}"
    page_errors = []
    report = {}
    pptx_v3_b64 = build_group_connector_pptx_b64()
    png_1px = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        ctx.add_init_script("try { localStorage.setItem('sf-tour-v1', 'done'); } catch(_) {}")
        page = ctx.new_page()
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.goto(url, wait_until="load")
        page.wait_for_timeout(450)

        # 1. Schema V3 & Legacy Migration
        report["V3_1_schema_migration"] = page.evaluate("""() => {
          const leg = { name: 'Legacy V1', slides: [{ h: '<div class="s"><h1>Hi</h1></div>' }] };
          sfDocV3.migrate(leg);
          const curOk = deck.schemaVersion === 3 && !!deck.meta && deck.meta.generator === 'SlideBeta v0.0.1' && Array.isArray(deck.assets) && !!deck.relationships;
          return curOk && leg.schemaVersion === 3 && !!leg.slides[0].id;
        }""")

        # 2. Centralized Asset Manager (Audit, Broken blob, Global Replace, Dialog)
        report["V3_2_asset_manager"] = page.evaluate("""(png) => {
          deck.slides = [
            { id: 's1', h: `<div class="fx" style="left:40px;top:40px;width:120px;height:120px"><img src="${png}" alt="A"></div><div class="fx" style="left:200px;top:40px;width:120px;height:120px"><img src="blob:http://localhost/dead-1" alt="Dead"></div>`, n: '' },
            { id: 's2', h: `<div class="fx" style="left:40px;top:40px;width:120px;height:120px"><img src="${png}" alt="B"></div>`, n: '' }
          ];
          cur = 0; render();
          const audit = sfAssets.auditAssets(deck);
          const hasBroken = !audit.ok && audit.warnings.some(w => w.code === 'BROKEN_ASSET');
          sfAssets.openDialog();
          const dlgOpen = !!document.querySelector('#sf_assets_dlg[open]');
          document.querySelector('#sf_as_close')?.click();
          const png2 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAEklEQVR42mNk+M9QzwAEjDAGACcBA/+7X6iTAAAAAElFTkSuQmCC';
          const repRes = sfAssets.replaceAsset(png, png2, 'Updated');
          return hasBroken && dlgOpen && repRes.updatedSlides === 2 && repRes.updatedElements === 2 && deck.slides[1].h.includes('iVBORw0KGgoAAAANSUhEUgAAAAI');
        }""", png_1px)

        # 3. Canvas Zoom (25%-400%), Pan, sfCoords & High-DPI 2x PNG
        v3_d = page.evaluate("""async () => {
          const z = sfCanvasZoom.setZoom(1.5);
          const fr = document.getElementById('frame');
          const c = sfCoords.slideToClient(240, 135);
          const s = sfCoords.clientToSlide(c.x, c.y);
          const coordOk = Math.abs(s.x - 240) < 1 && Math.abs(s.y - 135) < 1;
          const panRes = sfCanvasZoom.panBy(30, 18);
          let hidpi = { width: 0, height: 0, bytes: [] }, hdErr = '';
          try { hidpi = await sfCanvasZoom.renderHiDpi(0, 2, false); } catch (e) { hdErr = e.message; }
          const fw15 = fr.clientWidth;
          sfCanvasZoom.fit();
          const pngSig = hidpi.bytes && hidpi.bytes[0] === 0x89 && hidpi.bytes[1] === 0x50 && hidpi.bytes[2] === 0x4e && hidpi.bytes[3] === 0x47;
          return {
            ok: z.percent === 150 && fw15 === 1440 && coordOk && hidpi.width === 1920 && hidpi.height === 1080 && pngSig,
            percent: z.percent, fw15, coordOk, s, w: hidpi.width, h: hidpi.height, pngSig, hdErr
          };
        }""")
        report["V3_3_canvas_zoom_pan_coords_hidpi"] = v3_d["ok"]
        if not v3_d["ok"]:
            report["V3_3_detail"] = v3_d

        # 4. Selection Pane Pro (Search filter, Inline Rename, Multi-select, Group)
        v4_d = page.evaluate("""() => {
          deck.slides = [{
            id: 'sl_sel',
            h: '<div class="fx" style="left:40px;top:40px;width:180px;height:80px"><p>BoxAlpha</p></div>' +
               '<div class="fx" style="left:280px;top:40px;width:180px;height:80px"><p>BoxBeta</p></div>',
            n: ''
          }];
          cur = 0; render();
          sfSelectionV3.open();
          sfSelectionV3.refresh();
          const totalRowsBefore = document.querySelectorAll('#sfp .r').length;
          sfSelectionV3.filter('BoxBeta');
          const rows = Array.from(document.querySelectorAll('#sfp .r'));
          const vis = rows.filter(r => r.style.display !== 'none').length;
          const rowsDump = rows.map(r => ({ i: r.getAttribute('data-i'), disp: r.style.display, txt: r.textContent }));
          sfSelectionV3.filter('');
          sfSelectionV3.renameItem(0, 'RenamedAlpha');
          sfSelectionV3.selectIndices([0, 1]);
          const grpOk = sfSelectionV3.groupSelected();
          const hasGrp = !!document.querySelector('#frame .slide [data-sf-group="1"]');
          document.querySelector('#sf_sel_search')?.closest('dialog')?.close();
          const triggers = [...document.querySelectorAll('button')].filter(x => /selection|layer|pane|objects/i.test((x.textContent || '') + (x.title || '') + (x.ariaLabel || ''))).map(x => x.id + ':' + x.textContent);
          return {
            ok: vis === 1 && /RenamedAlpha/.test(deck.slides[0].h) && grpOk && hasGrp,
            totalRowsBefore, vis, rowsDump, renOk: /RenamedAlpha/.test(deck.slides[0].h), grpOk, hasGrp, triggers
          };
        }""")
        report["V3_4_selection_pane_pro"] = v4_d["ok"]
        if not v4_d["ok"]:
            report["V3_4_detail"] = v4_d

        # 5. Scientific Charts (Heatmap, Error Bars, Regression R², Log10 Y, Sci Notation + OOXML)
        report["V3_5_scientific_charts"] = page.evaluate(r"""() => {
          const hm = sfChartSvg('heatmap', ['C1', 'C2', 'C3'], [10, 40, 90], { s2: '20|50|75', sn: ['Row1', 'Row2'], fmt: 'sci', tt: 'Matrix' });
          const hmOk = /sf_hm_grad/.test(hm) && /<rect/.test(hm) && /1\.00e\+1/i.test(hm);
          const sciSvg = sfChartSvg('bar', ['T1', 'T2', 'T3', 'T4'], [10, 100, 1000, 10000], {
            ylog: '1', trend: 'linear', err: '2|15|120|900', fmt: 'sci'
          });
          const sciOk = /sf-errbar/.test(sciSvg) && /sf-trendline/.test(sciSvg) && /R²\s*=/.test(sciSvg) && /1\.00e\+4/i.test(sciSvg);
          const chEl = document.createElement('div');
          chEl.className = 'chart';
          chEl.dataset.ct = 'bar';
          chEl.dataset.l = 'A|B|C';
          chEl.dataset.v = '10|100|1000';
          chEl.dataset.ylog = '1';
          chEl.dataset.trend = 'linear';
          chEl.dataset.fmt = 'sci';
          const sp = sfPx.spec(chEl);
          const xml = sfPx.types.bar.build(sp);
          return hmOk && sciOk && sp.fmt === '0.00E+00' && /<c:logBase val="10"\/>/.test(xml) && /<c:trendline>/.test(xml);
        }""")

        # 6. LaTeX Equation Builder
        report["V3_6_latex_equations"] = page.evaluate("""() => {
          deck.slides = [{ h: '<div class="s"></div>', n: '' }];
          cur = 0; render();
          const el = sfMathV3.insert('x = \\\\frac{-b \\\\pm \\\\sqrt{b^2 - 4ac}}{2a} + \\\\sum \\\\alpha', { fontSize: 30 });
          const html = el ? el.innerHTML : '';
          return !!el && /sf-mfrac/.test(html) && html.includes('√') && html.includes('±') && html.includes('∑') && html.includes('α');
        }""")

        # 7. Interactive Timeline Scrubber + Animation Painter
        report["V3_7_timeline_scrubber_painter"] = page.evaluate("""() => {
          deck.slides = [{
            h: '<div class="fx" data-sfid="a1" data-an="fd" data-ad="1.0" style="left:60px;top:60px;width:200px;height:60px">One</div>' +
               '<div class="fx" data-sfid="a2" style="left:60px;top:160px;width:200px;height:60px">Two</div>',
            n: ''
          }];
          cur = 0; render();
          sfAnim.toggle(true);
          sfTimelineV3.ensureUI();
          const sk = sfTimelineV3.seek(0.45);
          const timeText = (document.getElementById('sf_tl_time') || {}).textContent || '';
          const e1 = document.querySelector('#frame [data-sfid="a1"]');
          const e2 = document.querySelector('#frame [data-sfid="a2"]');
          pick(e1);
          const cp = sfTimelineV3.copyPainter();
          const ps = sfTimelineV3.pastePainter(e2);
          sfAnim.toggle(false);
          return sk.animated >= 1 && timeText.startsWith('0.45s') && cp && ps && e2.dataset.an === 'fd';
        }""")

        # 8. Design Intelligence (Overflow, Overlap, Contrast, Pairings)
        v8_d = page.evaluate("""() => {
          deck.slides = [{
            h: '<h2 style="position:absolute;left:40px;top:6px;width:400px">Title</h2>' +
               '<div class="fx" style="left:40px;top:40px;width:160px;height:36px;overflow:hidden;font-family:Verdana;color:#e2e8f0;background:#ffffff"><p>' + 'Long text overflow '.repeat(8) + '</p></div>' +
               '<div class="fx" style="left:50px;top:45px;width:160px;height:80px;font-family:Courier New"><p>Overlap</p></div>' +
               '<div class="fx" style="left:300px;top:200px;width:160px;height:60px;font-family:Georgia">A</div>' +
               '<div class="fx" style="left:500px;top:200px;width:160px;height:60px;font-family:Arial Black">B</div>',
            n: ''
          }];
          cur = 0; render();
          const scan = sfDesignIntel.scanSlide(0);
          const types = Array.from(new Set(scan.issues.map(x => x.type)));
          sfDesignIntel.applyFontPairing('Georgia', 'Trebuchet MS', false);
          const ok = types.includes('overflow') && types.includes('overlap') && types.includes('contrast') && types.includes('fonts') && /Georgia/i.test(deck.slides[0].h) && /Trebuchet MS/i.test(deck.slides[0].h);
          return { ok, types, fonts: scan.fonts };
        }""")
        report["V3_8_design_intelligence"] = v8_d["ok"]
        if not v8_d["ok"]:
            report["V3_8_detail"] = v8_d

        # 9. Global Replace Font/Color, QAT, Shortcuts, Recent Decks, Export Presets
        v9_d = page.evaluate("""() => {
          deck.slides = [{ h: '<div class="fx" style="font-family:Georgia;color:#112233;left:40px;top:40px;width:200px">T</div>', n: '' }];
          cur = 0; render();
          const rf = sfProductivityV3.replaceFont('Georgia', 'Verdana');
          const rc = sfProductivityV3.replaceColor('#112233', '#445566');
          sfProductivityV3.setQat(['#sv', '#un', '#play']);
          const qatOk = document.querySelectorAll('#sf_qat_bar .sf-qat-btn').length === 3;
          const keysOk = sfProductivityV3.getShortcuts().openSelection === 'Alt+F10';
          sfProductivityV3.saveRecent();
          const recOk = sfProductivityV3.getRecentDecks().length >= 1;
          sfProductivityV3.openExportPresets();
          const epOpen = !!document.querySelector('#sf_exp_presets_dlg[open]');
          document.querySelector('#sf_ep_x')?.click();
          const ok = rf.elementsUpdated >= 1 && rc.replacements >= 1 && /Verdana/i.test(deck.slides[0].h) && /#445566/.test(deck.slides[0].h) && qatOk && keysOk && recOk && epOpen;
          return { ok, rf, rc, html: deck.slides[0].h, qatOk, keysOk, recOk, epOpen };
        }""")
        report["V3_9_productivity_suite"] = v9_d["ok"]
        if not v9_d["ok"]:
            report["V3_9_detail"] = v9_d

        # 10. PPTX V3 Importer (<p:cxnSp> + recursive <p:grpSp>) + Pre-Export Validator
        report["V3_10_pptx_cxn_grp_validation"] = page.evaluate("""async (b64) => {
          const bin = atob(b64), arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          deck.slides = [{ id: 's0', h: '<div class="s"><a href="#slide-99">Dead Link</a></div>', n: '' }];
          cur = 0; render();
          const valExp = sfInteropV3.validateExport('pptx');
          const impRes = await sfOfficeInterop.importPptxExternal(new File([arr], 'grp_cxn.pptx'));
          const impHtml = (deck.slides[cur] && deck.slides[cur].h) || '';
          document.querySelectorAll('dialog[open]').forEach(d => d.close());
          const hasDeadWarn = valExp.warnings.some(w => /broken slide link/i.test(w));
          return hasDeadWarn && /data-sf-group="1"/.test(impHtml) && /Group Child A/.test(impHtml) && /data-sfr-line="1"/.test(impHtml) && impRes.warnings.some(w => /V3 Parser/.test(w.scope));
        }""", pptx_v3_b64)

        # 11. Concurrent Two-Tab Per-Slide & Per-Object CRDT Sync + Viewer Role
        page2 = ctx.new_page()
        page2.on("pageerror", lambda err: page_errors.append("tab2:" + str(err)))
        page2.goto(url, wait_until="load")
        page2.wait_for_timeout(400)

        # Align initial two-slide deck in both tabs
        init_two = """() => {
          deck.slides = [
            { id: 'cr_s1', h: '<div class="fx" data-sfid="el_shared" style="left:40px;top:40px;width:200px">S1 Orig</div>', n: '' },
            { id: 'cr_s2', h: '<div class="fx" data-sfid="el_s2" style="left:40px;top:40px;width:200px">S2 Orig</div>', n: '' }
          ];
          cur = 0; render();
          sfCollabV3.toggle(true);
        }"""
        page.evaluate(init_two)
        page2.evaluate(init_two)
        page.wait_for_timeout(120)

        # Concurrent different-slide edits: Tab 1 edits Slide 1, Tab 2 edits Slide 2
        page.evaluate("""() => { go(0); addfx('<div class="fx" data-sfid="el_tab1_s1" style="left:60px;top:140px;width:220px">Tab1 Slide1 Edit</div>'); commit(); }""")
        page2.evaluate("""() => { go(1); addfx('<div class="fx" data-sfid="el_tab2_s2" style="left:60px;top:140px;width:220px">Tab2 Slide2 Edit</div>'); commit(); }""")
        page.wait_for_timeout(250)

        tab1_check = page.evaluate("""() => ({
          s1_has_tab1: (deck.slides[0].h || '').includes('Tab1 Slide1 Edit'),
          s2_has_tab2: (deck.slides[1].h || '').includes('Tab2 Slide2 Edit')
        })""")
        tab2_check = page2.evaluate("""() => ({
          s1_has_tab1: (deck.slides[0].h || '').includes('Tab1 Slide1 Edit'),
          s2_has_tab2: (deck.slides[1].h || '').includes('Tab2 Slide2 Edit')
        })""")

        # Viewer role enforcement + Same-slide disjoint object CRDT merge
        crdt_obj_merge = page.evaluate("""() => {
          const patchA = { slideId: 'cr_s1', slideIndex: 0, clock: 10, ts: 2000, clientId: 'peerA', h: '<div class="fx" data-sfid="el_left" style="left:20px;top:20px">LeftObj</div>' };
          const patchB = { slideId: 'cr_s1', slideIndex: 0, clock: 10, ts: 1999, clientId: 'peerB', h: '<div class="fx" data-sfid="el_right" style="left:320px;top:20px">RightObj</div>' };
          sfCollabV3.applyCrdtPatch(patchA);
          sfCollabV3.applyCrdtPatch(patchB);
          const mergedOk = (deck.slides[0].h || '').includes('LeftObj') && (deck.slides[0].h || '').includes('RightObj');
          sfCollabV3.setRole('viewer');
          const resBlocked = commit() === undefined && sfCollabV3.getRole() === 'viewer';
          sfCollabV3.setRole('editor');
          return mergedOk && resBlocked;
        }""")
        page2.close()
        report["V3_11_crdt_two_tab_and_role"] = (
            tab1_check["s1_has_tab1"]
            and tab1_check["s2_has_tab2"]
            and tab2_check["s1_has_tab1"]
            and tab2_check["s2_has_tab2"]
            and crdt_obj_merge
        )

        # 12. 500-slide Chart Memoization & Plain Cache Verification
        t0 = time.perf_counter()
        report["V3_12_500_chart_perf"] = page.evaluate("""() => {
          const h = (i) => `<div class="s"><h2>Chart ${i+1}</h2></div><div class="fx chart" data-ct="bar" data-l="A|B|C" data-v="10|30|50" style="left:120px;top:120px;width:400px;height:240px"><svg viewBox="0 0 480 280"></svg></div>`;
          deck.slides = Array.from({ length: 500 }, (_, i) => ({ id: 'p_' + i, h: h(i), n: '' }));
          cur = 0; render();
          const ch = document.querySelector('#frame .chart');
          sfChartDraw(ch);
          const t1 = performance.now();
          sfChartDraw(ch); // Cache hit
          const cachedMs = performance.now() - t1;
          go(250);
          return sfVirt.isVirtualized() && sfVirt.hydratedCount() <= 36 && cachedMs < 5 && document.getElementsByTagName('*').length < 9500;
        }""")
        report["perf_500_wall_sec"] = round(time.perf_counter() - t0, 2)

        keys = [k for k in report if k.startswith("V3_") and not k.endswith("_detail")]
        passed = sum(1 for k in keys if report[k] is True)
        report["summary"] = f"{passed}/{len(keys)} V3 checks passed"
        report["page_errors"] = page_errors
        browser.close()

    srv.shutdown()
    print(json.dumps(report, indent=2))
    assert passed == len(keys) and not page_errors, f"V3 failures: {report['summary']} errors={page_errors}"


if __name__ == "__main__":
    main()
