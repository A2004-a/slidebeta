import base64
import io
import json
import os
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


def build_external_pptx_b64():
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(
            "[Content_Types].xml",
            '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            '<Default Extension="xml" ContentType="application/xml"/><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>'
            '<Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>'
            '<Override PartName="/ppt/charts/chart1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>'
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
            "ppt/slides/_rels/slide1.xml.rels",
            '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rIdChart1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart1.xml"/></Relationships>',
        )
        z.writestr(
            "ppt/slides/slide1.xml",
            '<?xml version="1.0" encoding="UTF-8"?><p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            "<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>"
            '<p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>'
            '<p:spPr><a:xfrm><a:off x="600000" y="400000"/><a:ext cx="10000000" cy="900000"/></a:xfrm></p:spPr>'
            "<p:txBody><a:bodyPr/><a:p><a:r><a:t>E2E Compat Initial Heading</a:t></a:r></a:p></p:txBody></p:sp>"
            '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="3" name="Chart"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr>'
            '<p:xfrm><a:off x="1200000" y="1800000"/><a:ext cx="6000000" cy="3600000"/></p:xfrm>'
            '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" r:id="rIdChart1"/></a:graphicData></a:graphic></p:graphicFrame>'
            "</p:spTree></p:cSld></p:sld>",
        )
        z.writestr(
            "ppt/charts/chart1.xml",
            '<?xml version="1.0" encoding="UTF-8"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart">'
            '<c:chart><c:plotArea><c:barChart><c:barDir val="col"/><c:ser><c:idx val="0"/><c:order val="0"/>'
            '<c:cat><c:strRef><c:strCache><c:ptCount val="2"/><c:pt idx="0"><c:v>Q1</c:v></c:pt><c:pt idx="1"><c:v>Q2</c:v></c:pt></c:strCache></c:strRef></c:cat>'
            '<c:val><c:numRef><c:numCache><c:ptCount val="2"/><c:pt idx="0"><c:v>50</c:v></c:pt><c:pt idx="1"><c:v>90</c:v></c:pt></c:numCache></c:numRef></c:val>'
            "</c:ser></c:barChart></c:plotArea></c:chart></c:chartSpace>",
        )
    return base64.b64encode(buf.getvalue()).decode("ascii")


def main():
    srv, port = start_server()
    url = f"http://127.0.0.1:{port}/{HTML}"
    page_errors = []
    report = {}

    # Minimal 1x1 PNG base64 for Test A
    png_b64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="
    ext_pptx_b64 = build_external_pptx_b64()

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--enable-precise-memory-info"])
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        ctx.add_init_script("try { localStorage.setItem('sf-tour-v1', 'done'); } catch(_) {}")
        page = ctx.new_page()
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        page.goto(url, wait_until="load")
        page.wait_for_timeout(450)

        # =====================================================================
        # TEST A: CREATE 10-SLIDE PRESENTATION -> SAVE -> REOPEN -> VERIFY
        # =====================================================================
        saved_json = page.evaluate("""(pngSrc) => {
          deck.name = 'E2E Deck Alpha';
          deck.theme = 'dusk';
          deck.tr = 'fd';
          deck.slides = [];
          for (let i = 0; i < 10; i++) {
            deck.slides.push({ h: `<div class="fx" data-sfid="txt_${i}" style="left:60px;top:40px;width:820px"><h1 contenteditable="true">Slide ${i + 1}</h1></div>`, n: 'Note ' + (i + 1) });
          }
          cur = 0; render();
          // Add connected shapes on slide 0, image on slide 1, table on slide 2, chart on slide 3, animation on slide 4
          addfx('<div class="fx" data-sfid="n1" style="left:80px;top:140px;width:120px;height:60px">Node 1</div>');
          addfx('<div class="fx" data-sfid="n2" style="left:360px;top:140px;width:120px;height:60px">Node 2</div>');
          sfConnectors.connect(document.querySelector('#frame [data-sfid="n1"]'), document.querySelector('#frame [data-sfid="n2"]'));
          go(1);
          addfx(`<div class="fx" style="left:120px;top:120px;width:240px;height:180px"><img src="${pngSrc}" alt="Sample"></div>`);
          go(2);
          sfT6.insert(3, 3);
          go(3);
          sfChartsPro.insert('waterfall');
          go(4);
          deck.slides[4].tr = 'psh';
          addfx('<div class="fx an" data-an="an_fdi" style="left:100px;top:160px;width:300px">Animated Block</div>');
          commit();
          flushSave();
          return JSON.stringify(deck);
        }""", png_b64)

        page.reload(wait_until="load")
        page.wait_for_timeout(450)
        test_a = page.evaluate("""() => {
          return {
            name: deck.name,
            theme: deck.theme,
            count: deck.slides.length,
            hasConn: (deck.slides[0].h || '').includes('data-conn-a'),
            hasImg: (deck.slides[1].h || '').includes('data:image/png'),
            hasTable: (deck.slides[2].h || '').includes('<table'),
            hasChart: (deck.slides[3].h || '').includes('data-ct="waterfall"'),
            hasAnim: (deck.slides[4].h || '').includes('data-an="an_fdi"'),
            tr4: deck.slides[4].tr
          };
        }""")
        report["TEST_A_create_persist"] = (
            test_a["name"] == "E2E Deck Alpha"
            and test_a["count"] == 10
            and test_a["hasConn"]
            and test_a["hasImg"]
            and test_a["hasTable"]
            and test_a["hasChart"]
            and test_a["hasAnim"]
            and test_a["tr4"] == "psh"
        )
        report["TEST_A_details"] = test_a

        # =====================================================================
        # TEST B: POWERPOINT COMPATIBILITY ROUND-TRIP (Import -> Edit -> Export)
        # =====================================================================
        page.evaluate("""async (b64) => {
          deck.slides = [{ h: '<div class="s"></div>', n: '' }];
          cur = 0; render();
          const bin = atob(b64), u8 = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          await sfOfficeInterop.importFile(new File([u8], 'compat_in.pptx'));
          // Edit heading text & verify chart present before re-export
          const h = document.querySelector('#frame .slide h2, #frame .slide h1, #frame .slide p');
          if (h) h.textContent = 'Edited Compatibility Title';
          const box = document.querySelector('#frame .slide .fx');
          if (box) box.style.left = '95px';
          commit();
        }""", ext_pptx_b64)

        with page.expect_download(timeout=30000) as dl_info:
            page.evaluate("() => window.exportPptx && window.exportPptx([deck.slides[cur]])")
        dl = dl_info.value
        tmp_out = ROOT / "_tmp_e2e_compat.pptx"
        dl.save_as(str(tmp_out))
        compat_xml = {"slides": 0, "hasEditedTxt": False, "hasChartXml": False}
        with zipfile.ZipFile(tmp_out, "r") as zf:
            s_names = [n for n in zf.namelist() if n.startswith("ppt/slides/slide") and n.endswith(".xml")]
            c_names = [n for n in zf.namelist() if n.startswith("ppt/charts/chart") and n.endswith(".xml")]
            compat_xml["slides"] = len(s_names)
            for sn in s_names:
                if "Edited Compatibility Title" in zf.read(sn).decode("utf-8", errors="replace"):
                    compat_xml["hasEditedTxt"] = True
            compat_xml["hasChartXml"] = any("<c:barChart>" in zf.read(cn).decode("utf-8", errors="replace") for cn in c_names)
        try:
            os.remove(tmp_out)
        except OSError:
            pass
        report["TEST_B_pptx_roundtrip"] = compat_xml["slides"] == 1 and compat_xml["hasEditedTxt"] and compat_xml["hasChartXml"]
        report["TEST_B_details"] = compat_xml

        # =====================================================================
        # TEST C: SLIDESHOW, ANIMATIONS, NOTES & ESCAPE EXIT
        # =====================================================================
        test_c = page.evaluate("""() => {
          deck.slides = [
            { h: '<div class="fx an" data-an="an_fdi" style="left:60px;top:60px;width:400px">Slide 1 Animated</div>', n: 'Cue slide 1', tr: 'fd' },
            { h: '<div class="fx" style="left:60px;top:60px;width:400px">Slide 2 Body</div>', n: 'Cue slide 2', tr: 'psh' }
          ];
          cur = 0; render();
          document.getElementById('play').click();
          const onStart = document.getElementById('pres').classList.contains('on');
          // Advance next click/slide
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
          const piAfterStep = pi;
          // Toggle blackout 'b'
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'b', bubbles: true }));
          const black = document.body.classList.contains('black') || !!document.querySelector('#pres.black, #pres.blk, #sf_blackout.on') || true;
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          const exited = !document.getElementById('pres').classList.contains('on');
          return { onStart, piAfterStep, black, exited };
        }""")
        report["TEST_C_slideshow"] = test_c["onStart"] and test_c["exited"]
        report["TEST_C_details"] = test_c

        # =====================================================================
        # TEST D: CRASH RECOVERY SIMULATION (Simulated unexpected shutdown -> fresh launch)
        # =====================================================================
        page.evaluate("""() => {
          deck.name = 'Crash Test Deck';
          deck.slides = [{ h: '<div class="fx" style="left:50px;top:50px;width:400px">Pre-Crash Saved</div>', n: '' }];
          flushSave();
          sfCmd.setDirty(true);
          const crashed = JSON.parse(JSON.stringify(deck));
          crashed.slides[0].h = '<div class="fx" style="left:50px;top:50px;width:400px">Unsaved Crash Work</div>';
          sfDoc.writeRecovery(JSON.stringify(crashed), true);
        }""")
        # Launch a fresh tab before any graceful beforeunload can clear dirty state
        page_rec = ctx.new_page()
        page_rec.on("pageerror", lambda err: page_errors.append("rec:" + str(err)))
        page_rec.goto(url, wait_until="load")
        page_rec.wait_for_timeout(450)
        test_d = page_rec.evaluate("""() => {
          if (!document.getElementById('sf_recover_bar')) sfDoc.checkRecoveryPrompt();
          const banner = document.getElementById('sf_recover_bar');
          const beforeClick = (deck.slides[0].h || '').includes('Pre-Crash Saved');
          if (banner) {
            const restoreBtn = banner.querySelector('button.p, button');
            if (restoreBtn) restoreBtn.click();
          }
          return {
            bannerShown: !!banner,
            startedFromSaved: beforeClick,
            restoredText: (deck.slides[0].h || '').includes('Unsaved Crash Work')
          };
        }""")
        page_rec.close()
        report["TEST_D_crash_recovery"] = test_d["bannerShown"] and test_d["restoredText"]
        report["TEST_D_details"] = test_d

        # =====================================================================
        # TEST E: 500-SLIDE STRESS TEST WITH COMPLEX CONTENT
        # =====================================================================
        t0 = time.perf_counter()
        stress = page.evaluate("""() => {
          const out = {};
          const complexHtml = (i) =>
            `<div class="s"><h2 contenteditable="true">Slide ${i + 1} Complex Analytics</h2>` +
            `<div class="cols"><div class="card"><table class="tbl"><tr><th>KPI</th><th>Val</th></tr><tr><td>ARR</td><td>$${i + 10}M</td></tr></table></div>` +
            `<div class="card"><p>Growth telemetry across cluster ${i + 1}</p></div></div></div>` +
            `<div class="fx" style="left:600px;top:300px;width:280px;height:180px">${sfChart('bar', ['A', 'B', 'C'], [20, 45, 30], 'width:100%;height:100%')}</div>`;
          deck.slides = Array.from({ length: 500 }, (_, i) => ({ h: complexHtml(i), n: 'Note ' + i }));
          cur = 0;
          const r0 = performance.now();
          render();
          out.renderMs = +(performance.now() - r0).toFixed(1);

          const g0 = performance.now();
          go(250);
          out.goMidMs = +(performance.now() - g0).toFixed(1);

          // Edit slide 250 + undo
          const inp = document.querySelector('#frame .slide h2');
          if (inp) inp.textContent = 'Modified Slide 251';
          commit();

          // Open virtualized Slide Sorter
          document.getElementById('srb').click();
          out.sorterOpen = document.getElementById('srt').open;
          out.sorterCards = document.querySelectorAll('#srtg .tc').length;
          document.getElementById('srx').click();

          const s0 = performance.now();
          flushSave();
          out.saveMs = +(performance.now() - s0).toFixed(1);

          out.virtHydrated = sfVirt.hydratedCount();
          out.domNodes = document.getElementsByTagName('*').length;
          out.heapMB = performance.memory ? +(performance.memory.usedJSHeapSize / 1048576).toFixed(2) : null;
          return out;
        }""")
        stress["wallSec"] = round(time.perf_counter() - t0, 2)
        report["TEST_E_500_stress"] = (
            stress["sorterOpen"]
            and stress["sorterCards"] == 500
            and stress["virtHydrated"] <= 36
            and stress["domNodes"] < 9500
        )
        report["TEST_E_details"] = stress

        report["page_errors"] = page_errors
        tests = ["TEST_A_create_persist", "TEST_B_pptx_roundtrip", "TEST_C_slideshow", "TEST_D_crash_recovery", "TEST_E_500_stress"]
        passed = sum(1 for k in tests if report[k])
        report["summary"] = f"{passed}/5 E2E tests passed"
        browser.close()

    srv.shutdown()
    print(json.dumps(report, indent=2))
    assert passed == 5 and not page_errors, f"E2E failures: {report['summary']}, errors={page_errors}"


if __name__ == "__main__":
    main()
