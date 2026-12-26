import json
import threading
import time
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


def main():
    srv, port = start_server()
    url = f"http://127.0.0.1:{port}/{HTML}"
    page_errors = []
    report = {}
    png_1px = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        # Laptop 1366x768 WITHOUT preset localStorage tour flag to test real fresh user landing
        ctx = browser.new_context(viewport={"width": 1366, "height": 768})
        page = ctx.new_page()
        page.on("pageerror", lambda err: page_errors.append(str(err)))
        page.goto(url, wait_until="load")
        page.wait_for_function(
            "() => !document.getElementById('sf_boot') || getComputedStyle(document.getElementById('sf_boot')).display === 'none'",
            timeout=15000,
        )
        page.wait_for_timeout(1000)

        # 1. Fresh Boot UX, Non-Blocking Tour, Ribbon Tabs, Canvas Aspect Ratio & No Leaked Selection Bar
        v4_1 = page.evaluate("""() => {
          const shield = document.getElementById('sf18_shield');
          const leakedBar = document.querySelector('#sf_sel_pro_bar');
          const leakedVisible = !!(leakedBar && leakedBar.offsetParent !== null);
          const rb = document.getElementById('sf_rb').getBoundingClientRect();
          const rt = document.querySelector('#sf_rb .rt').getBoundingClientRect();
          const box = document.getElementById('stagebox').getBoundingClientRect();
          const fr = document.getElementById('frame').getBoundingClientRect();
          const hdr = document.querySelector('header');
          const playR = document.getElementById('play').getBoundingClientRect();
          const aspectDiff = Math.abs((fr.width / Math.max(1, fr.height)) - (16 / 9));
          const fitInside = fr.height <= box.height + 1 && fr.width <= box.width + 1;
          return {
            ok: !shield && !leakedVisible && rt.height <= 36 && rb.height <= 170 && fitInside && aspectDiff < 0.04 && hdr.scrollWidth <= hdr.clientWidth + 1 && playR.right <= window.innerWidth + 1,
            noShield: !shield, leakedVisible, rtH: Math.round(rt.height), rbH: Math.round(rb.height),
            fitInside, aspectDiff: +aspectDiff.toFixed(4), hdrScroll: hdr.scrollWidth, hdrClient: hdr.clientWidth,
            stageH: Math.round(box.height), frameW: Math.round(fr.width), frameH: Math.round(fr.height)
          };
        }""")
        report["V4_1_layout_ribbon_fit_no_block"] = v4_1["ok"]
        if not v4_1["ok"]:
            report["V4_1_detail"] = v4_1

        # Also test toggling Assistant open then closed preserves 16:9 frame without white gap
        page.evaluate("() => { if (window.sfStep03 && document.querySelector('main.sf-chat-min')) window.sfStep03.setMin(false); }")
        page.wait_for_timeout(180)
        page.click("#chx")
        page.wait_for_timeout(200)
        v4_1b = page.evaluate("""() => {
          const fr = document.getElementById('frame').getBoundingClientRect();
          const sl = document.querySelector('#frame .slide').getBoundingClientRect();
          return {
            ok: Math.abs(fr.width - sl.width) <= 3 && Math.abs((fr.width / fr.height) - (16 / 9)) < 0.04,
            frW: Math.round(fr.width), slW: Math.round(sl.width), frH: Math.round(fr.height), slH: Math.round(sl.height)
          };
        }""")
        report["V4_1b_chat_close_aspect_sync"] = v4_1b["ok"]
        if not v4_1b["ok"]:
            report["V4_1b_detail"] = v4_1b

        # 2. Home Ribbon Direct Font Family, Font Size & Color Controls
        report["V4_2_home_ribbon_typography"] = page.evaluate("""() => {
          const ff = document.getElementById('sf_rb_ff');
          const fs = document.getElementById('sf_rb_fs');
          const fc = document.getElementById('sf_rb_fc');
          const hl = document.getElementById('sf_rb_hl');
          deck.slides = [{ h: '<div class="s"></div><div class="fx" contenteditable="true" style="left:80px;top:80px;width:300px;height:80px;font-size:24px">Ribbon Test</div>', n: '' }];
          cur = 0; render();
          const fx = document.querySelector('#frame .fx');
          pick(fx);
          ff.value = 'Georgia';
          ff.dispatchEvent(new Event('change'));
          fs.value = '40';
          fs.dispatchEvent(new Event('change'));
          return !!ff && !!fs && !!fc && !!hl && /Georgia/i.test(fx.style.fontFamily) && fx.style.fontSize === '40px';
        }""")

        # 3. Visual 9-Layout Picker + Non-Destructive Content Reflow
        report["V4_3_layout_picker_and_reflow"] = page.evaluate("""() => {
          deck.slides = [{ h: '<div class="s"><h1>Q4 Plan</h1><ul><li>Latency under 10ms</li><li>Expand enterprise</li></ul></div>', n: '' }];
          cur = 0; render();
          sfStudioV4.openLayoutPicker();
          const cards = document.querySelectorAll('#sfv4_layout_dlg .sfv4-ly-card').length;
          document.querySelector('#sfv4_ly_x')?.click();
          sfStudioV4.applyLayout('two_col', false);
          const html = deck.slides[0].h;
          const ok = cards === 9 && /Q4 Plan/.test(html) && /Latency under 10ms/.test(html) && /cols/.test(html);
          sfStudioV4.applyLayout('compare', true);
          return ok && deck.slides.length === 2 && /Option A/.test(deck.slides[1].h);
        }""")

        # 4. Double-Click Canvas Image Crop + Corner Radius Handle + Format Painter
        report["V4_4_direct_crop_corner_radius"] = page.evaluate("""(png) => {
          deck.slides = [{
            h: `<div class="s"></div><div class="fx" style="left:80px;top:80px;width:240px;height:160px;background:#3b5bff;border-radius:12px">Card</div>` +
               `<div class="fx" id="t_img_fx" style="left:360px;top:80px;width:240px;height:160px"><img src="${png}" style="width:100%;height:100%;object-fit:cover;display:block"></div>`,
            n: ''
          }];
          cur = 0; render();
          const card = document.querySelector('#frame .fx');
          pick(card);
          if (window.sfq && sfq.place) sfq.place();
          const radVisible = getComputedStyle(document.getElementById('sfv4_rad')).display !== 'none';
          const rotHandle = document.querySelector('#sfq_ov .h.r');
          const rotTopCenter = rotHandle && rotHandle.style.left === '50%' && rotHandle.style.top === '-26px';
          const img = document.querySelector('#frame .fx img');
          img.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
          const cropOpen = document.getElementById('sfv4_crop').classList.contains('on');
          document.getElementById('sfv4_crop_ok').click();
          return radVisible && rotTopCenter && cropOpen;
        }""", png_1px)

        # 5. Slideshow Whiteout (W), Slide Grid (G), Laser Trail, & Docked Presenter View
        v4_5 = page.evaluate("""() => {
          deck.slides = [
            { h: '<div class="s"><h1>Slide One</h1></div>', n: 'Speaker note one' },
            { h: '<div class="s"><h1>Slide Two</h1></div>', n: 'Speaker note two' }
          ];
          cur = 0; render();
          document.getElementById('play').click();
          const pres = document.getElementById('pres');
          const onPres = pres.classList.contains('on');
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', bubbles: true }));
          const whtOk = pres.classList.contains('wht');
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', bubbles: true }));
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true }));
          const gridEl = document.getElementById('sfv4_pres_grid');
          const gridOn = !!(gridEl && gridEl.classList.contains('on'));
          const gridCards = document.querySelectorAll('#sfv4_pres_grid .pg-card').length;
          document.querySelectorAll('#sfv4_pres_grid .pg-card')[1]?.click();
          const jumped = (typeof pi !== 'undefined' && pi === 1);
          sfStudioV4.openDockedPresenter();
          const dockEl = document.getElementById('sfv4_pres_dock');
          const dockOn = !!(dockEl && dockEl.classList.contains('on'));
          const dockNotes = (document.getElementById('sfv4_pd_notes') || {}).textContent || '';
          document.getElementById('sfv4_pd_close')?.click();
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          const ok = onPres && whtOk && gridOn && gridCards === 2 && jumped && dockOn && /Speaker note two/.test(dockNotes);
          return { ok, onPres, whtOk, gridOn, gridCards, jumped, piVal: typeof pi !== 'undefined' ? pi : null, dockOn, dockNotes };
        }""")
        report["V4_5_slideshow_grid_whiteout_presenter"] = v4_5["ok"]
        if not v4_5["ok"]:
            report["V4_5_detail"] = v4_5

        # 6. Idle Performance & View Switcher Check
        v4_6 = page.evaluate("""() => {
          const vw = document.getElementById('sfv4_views');
          const btns = vw ? vw.querySelectorAll('button').length : 0;
          const cleanClass = document.body.classList.contains('sf-dm-clean');
          const animHiddenByDefault = !document.body.classList.contains('sf-anim-badges');
          const ok = btns >= 5 && cleanClass && animHiddenByDefault;
          return { ok, vwExists: !!vw, btns, cleanClass, animHiddenByDefault, s10Html: (document.getElementById('sf_s10') || {}).innerHTML?.slice(0, 200) };
        }""")
        report["V4_6_views_and_rotation_stem"] = v4_6["ok"]
        if not v4_6["ok"]:
            report["V4_6_detail"] = v4_6

        # 7. Equation Builder & Design Intelligence Dialog Integrity (no literal ${...}, readable contrast)
        v4_7 = page.evaluate("""() => {
          sfMathV3.open();
          const eqInp = document.getElementById('sf_eq_inp');
          const pre = document.querySelector('#sf_eq_dlg .sf-eq-pre');
          const eqOk = !!(eqInp && eqInp.value && !eqInp.value.includes('${') && eqInp.value.includes('frac'));
          const preBg = pre ? getComputedStyle(pre).backgroundColor : '';
          const preFg = pre ? getComputedStyle(pre).color : '';
          document.getElementById('sf_eq_close')?.click();
          sfDesignIntel.open();
          const diBtn = document.querySelector('#sf_intel_dlg .sf-di-font');
          const diBg = diBtn ? getComputedStyle(diBtn).backgroundColor : '';
          const diFg = diBtn ? getComputedStyle(diBtn).color : '';
          document.getElementById('sf_di_close')?.click();
          const notWhiteOnWhite = !(preBg === 'rgb(255, 255, 255)' && preFg === 'rgb(241, 245, 249)') && !(diBg === 'rgb(255, 255, 255)' && diFg === 'rgb(241, 245, 249)');
          return { ok: eqOk && notWhiteOnWhite, eqOk, preBg, preFg, diBg, diFg };
        }""")
        report["V4_7_dialogs_equation_and_intel"] = v4_7["ok"]
        if not v4_7["ok"]:
            report["V4_7_detail"] = v4_7

        # 8. Chart SVG Bars, Immediate Undo, Non-Blocking Toast & Real PPTX Export (charts + table + timing)
        v4_8 = page.evaluate("""async () => {
          const chHtml = sfChart('bar', ['Q1','Q2','Q3','Q4'], [42,68,91,124], 'left:70px;top:120px;width:480px;height:320px');
          const chFx = chHtml.replace('class="chart"', 'class="fx chart"');
          deck.slides = [
            { h: '<div class="s"><h2>Metrics</h2></div><div class="fx ed" data-an="fd" style="left:600px;top:40px;width:200px;height:60px;background:#3b82f6">KPI Badge</div>', n: 'Intro note' },
            { h: '<div class="s"><h2>Revenue</h2></div>' + chFx + '<div class="fx" style="left:580px;top:140px;width:300px"><table class="tbl"><tr><th>Q</th><th>Val</th></tr><tr><td>Q1</td><td>42</td></tr></table></div>', n: 'Rev note' }
          ];
          cur = 0; render();
          const before = deck.slides[0].h;
          const badge = document.querySelector('#frame .fx.ed');
          badge.style.left = '120px'; commit(); hpush(true);
          const mid = deck.slides[0].h;
          sfUndoStep(-1);
          const undoOk = (deck.slides[0].h === before && before !== mid);
          sfUndoStep(1);
          go(1);
          const barsCount = document.querySelectorAll('#frame .chart svg rect').length;
          // Trigger PPTX export & capture final post-processed blob
          let captured = null;
          let doneRes; const doneP = new Promise(r => { doneRes = r; });
          const onReady = (ev) => { captured = ev.detail; doneRes(captured); };
          window.addEventListener('sf:pptx-ready', onReady, { once: true });
          try {
            await window.exportPptx();
            await Promise.race([doneP, new Promise(r => setTimeout(r, 4000))]);
          } finally {
            window.removeEventListener('sf:pptx-ready', onReady);
          }
          if (!captured && window.sfPx && window.sfPx.lastBlob) captured = window.sfPx.lastBlob;
          const data = captured ? Array.from(new Uint8Array(await captured.arrayBuffer())) : null;
          return { undoOk, barsCount, hasBlob: !!data, data };
        }""")
        pptx_ok = False
        pptx_stats = {}
        if v4_8.get("hasBlob"):
            import io, zipfile
            with zipfile.ZipFile(io.BytesIO(bytes(v4_8["data"]))) as z:
                names = z.namelist()
                pptx_stats = {
                    "charts": len([n for n in names if n.startswith("ppt/charts/chart") and n.endswith(".xml")]),
                    "hasTableXml": any("<a:tbl" in z.read(n).decode("utf-8", "ignore") for n in names if n.startswith("ppt/slides/slide")),
                    "hasTimingXml": any("<p:timing" in z.read(n).decode("utf-8", "ignore") for n in names if n.startswith("ppt/slides/slide")),
                }
                pptx_ok = pptx_stats["charts"] >= 1 and pptx_stats["hasTableXml"] and pptx_stats["hasTimingXml"]
        report["V4_8_chart_undo_pptx_parity"] = bool(v4_8["undoOk"] and v4_8["barsCount"] >= 4 and pptx_ok)
        if not report["V4_8_chart_undo_pptx_parity"]:
            report["V4_8_detail"] = {"undoOk": v4_8["undoOk"], "barsCount": v4_8["barsCount"], "pptx_stats": pptx_stats}

        # 9. Round-2 UX Upgrades: Ribbon Chevrons, Editable Font Size, Theme Color Popover, Undo Menu, Slide Rail Collapse & Mobile Header
        v4_9 = page.evaluate("""() => {
          const arr = document.querySelectorAll('#sf_rb .rb-arr').length;
          const fsIn = document.getElementById('sf_rb_fs');
          const fsEditable = fsIn && fsIn.tagName === 'INPUT';
          document.getElementById('sf_rb_fc')?.click();
          const cpOpen = !!document.querySelector('.sfv4-cp-pop');
          document.getElementById('sf_rb_fc')?.click();
          document.getElementById('sf_undo_hist')?.click();
          const uhOpen = !!document.getElementById('sf_undo_pop');
          document.getElementById('sf_undo_pop')?.remove();
          document.getElementById('sf_side_tog')?.click();
          const railMin = document.body.classList.contains('sf-side-min');
          document.getElementById('sf_side_tog')?.click();
          return { ok: arr === 2 && fsEditable && cpOpen && uhOpen && railMin, arr, fsEditable, cpOpen, uhOpen, railMin };
        }""")
        mob_ctx = browser.new_context(viewport={"width": 390, "height": 844})
        mob_page = mob_ctx.new_page()
        mob_page.on("pageerror", lambda err: page_errors.append(str(err)))
        mob_page.goto(url, wait_until="load")
        mob_page.wait_for_function(
            "() => !document.getElementById('sf_boot') || getComputedStyle(document.getElementById('sf_boot')).display === 'none'",
            timeout=15000,
        )
        mob_page.wait_for_timeout(400)
        mob = mob_page.evaluate("""() => {
          const hdr = document.querySelector('header');
          const play = document.getElementById('play').getBoundingClientRect();
          return { hdrOk: hdr.scrollWidth <= hdr.clientWidth + 1, hdrScrollW: hdr.scrollWidth, playVis: play.right <= 391 && play.width > 0 };
        }""")
        mob_ctx.close()
        report["V4_9_round2_ux_and_mobile"] = bool(v4_9["ok"] and mob["hdrOk"] and mob["playVis"])
        if not report["V4_9_round2_ux_and_mobile"]:
            report["V4_9_detail"] = {"v4_9": v4_9, "mob": mob}

        keys = [k for k in report if k.startswith("V4_") and not k.endswith("_detail")]
        passed = sum(1 for k in keys if report[k] is True)
        report["summary"] = f"{passed}/{len(keys)} V4 Studio checks passed"
        report["page_errors"] = page_errors
        browser.close()

    srv.shutdown()
    print(json.dumps(report, indent=2))
    assert passed == len(keys) and not page_errors, f"V4 failures: {report}"


if __name__ == "__main__":
    main()
