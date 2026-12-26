"""Modern UI, project files, search hub and export checks. Runs offline: search engines are answered by fixtures."""
import json, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def fixture(route):
    u = route.request.url
    if "127.0.0.1" in u or u.startswith(("data:", "blob:")):
        return route.continue_()
    body = None
    if "iconify.design/search" in u:
        body = {"icons": ["t:rocket", "t:evil"], "collections": {"t": {"name": "Test", "license": {"title": "MIT"}}}}
    elif "iconify.design/t.json" in u:
        body = {"prefix": "t", "width": 24, "height": 24, "icons": {"rocket": {"body": '<path fill="currentColor" d="M2 2h20v20H2z"/>'}, "evil": {"body": '<script>window.__pwn=1</script><path onload="window.__pwn=1" d="M0 0h9v9z"/>'}}}
    elif "openalex" in u:
        body = {"results": [{"id": "https://openalex.org/W1", "doi": "https://doi.org/10.1/x", "title": "Solar <i>cells</i>", "publication_year": 2024, "authorships": [{"author": {"display_name": "A. Author"}}], "abstract_inverted_index": {"Solar": [0], "works.": [1]}}]}
    elif "crossref" in u:
        return route.fulfill(status=500, body="no")
    if body is None:
        return route.abort()
    route.fulfill(status=200, headers={"access-control-allow-origin": "*"}, content_type="application/json", body=json.dumps(body))


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    r, errors = {}, []
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        ctx.route("**/*", fixture)
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.on("dialog", lambda d: d.accept())
        pg.goto(f"http://127.0.0.1:{srv.server_port}/index.html")
        pg.wait_for_timeout(1500)
        pg.evaluate("delete window.showSaveFilePicker, delete Window.prototype.showSaveFilePicker, window.showSaveFilePicker = undefined")  # headless runs cannot answer a save panel

        # M1: every tab fits its row at every size, and no command is lost behind "More"
        fit = """async () => { const bad = []; for (const t of Object.keys(sfRibbon.tabs)) { sfRibbon.state.tab = t; sfRibbon.state.col = false; sfRibbon.render(); await new Promise(r => setTimeout(r, 30));
          const rb = document.querySelector('#sf_rb .rb'); if (rb.scrollWidth > rb.clientWidth + 1) bad.push(t + ' ' + rb.scrollWidth + '>' + rb.clientWidth);
          rb.querySelectorAll('.g').forEach(g => { if (g.querySelector('.gp').children.length && g.querySelector('.more').hidden) bad.push(t + ' unreachable'); }); } return bad; }"""
        bad = []
        for w in (1920, 1440, 1180, 900):
            pg.set_viewport_size({"width": w, "height": 900})
            pg.wait_for_timeout(150)
            bad += [f"{w}: {x}" for x in pg.evaluate(fit)]
        r["M1_ribbon_fits"], r["M1_bad"] = not bad, bad

        # M2: phones and the classic toolbar get their bars back, then the modern layout returns
        pg.set_viewport_size({"width": 390, "height": 800}); pg.wait_for_timeout(200)
        small = pg.evaluate("!document.body.classList.contains('sf-modern') && !document.getElementById('sfm_bar') && !!document.getElementById('sfq_chips')")
        pg.set_viewport_size({"width": 1440, "height": 900}); pg.wait_for_timeout(200)
        r["M2_responsive"] = small and pg.evaluate("document.body.classList.contains('sf-modern') && document.getElementById('sfm_bar').contains(document.getElementById('sfq_chips'))")

        # M3: save then open keeps everything, including master, sections and custom shows, and cleans hostile files
        pg.evaluate("""() => { deck.name = 'RT'; deck.slides = [{h:'<div class="s"><h2>A</h2></div>'},{h:'<div class="s"><h2>B</h2></div>', n:'note'}]; deck.master = {font:'Georgia'}; deck.sec = [{n:'Intro', i:0}]; deck.customShows = [{n:'Short', s:[1]}]; cur = 0; render(); }""")
        key = "() => JSON.stringify([deck.name, deck.master, deck.sec, deck.customShows, deck.slides.map(s => s.n || '')])"
        before = pg.evaluate(key)
        with pg.expect_download(timeout=8000) as d:
            pg.evaluate("sfFiles.save(false)")
        text = Path(d.value.path()).read_text()
        pg.evaluate("t => { deck = {name:'x', theme:'ocean', slides:[{h:'<div class=\"s\"></div>'}]}; cur = 0; render(); return sfFiles.openFile(new File([t], 'RT.slidebeta')); }", text)
        r["M3_roundtrip"] = pg.evaluate(key) == before
        evil = json.loads(text); evil["master"] = {"logo": "<img src=x onerror='window.__pwn=1'>", "font": "x;@import url(//evil)"}
        pg.evaluate("t => sfFiles.openFile(new File([t], 'e.slidebeta'))", json.dumps(evil))
        pg.wait_for_timeout(200)
        r["M3_clean"] = pg.evaluate("!window.__pwn && !/onerror|@import/.test(JSON.stringify(deck.master))")

        # M4: icons arrive in one batch, hostile markup is stripped, and insertion is undoable
        reqs = []
        pg.on("request", lambda q: reqs.append(q.url) if "iconify" in q.url else None)
        pg.evaluate("() => { deck.slides = [{h:'<div class=\"s\"><h2>A</h2></div>'}]; cur = 0; render(); sfSearch.open('icons', 'rocket'); }")
        pg.wait_for_function("sfSearch.state().count === 2")
        pg.evaluate("async () => { sfSearch.choose(0); await sfSearch.place('add'); sfSearch.choose(1); await sfSearch.place('add'); }")
        r["M4_icons"] = len(reqs) == 2 and pg.evaluate("(deck.slides[0].h.match(/<svg/g) || []).length === 2 && !/script|onload/.test(deck.slides[0].h) && !window.__pwn")

        # M5: one failing engine never blocks the others; references are not duplicated
        pg.evaluate("sfSearch.open('papers', 'solar cells')")
        pg.wait_for_function("/result/.test(document.querySelector('.hs').textContent) && !/waiting/.test(document.querySelector('.hs').textContent)")
        told = pg.evaluate("/no answer from/.test(document.querySelector('.hs').textContent)")
        pg.evaluate("async () => { sfSearch.choose(0); await sfSearch.place('cite'); await sfSearch.place('cite'); }")
        r["M5_papers"] = told and pg.evaluate("sfSearch.state().count === 1 && deck.slides.length === 2 && (deck.slides[1].h.match(/<li/g) || []).length === 1 && /A\\. Author/.test(deck.slides[1].h)")
        pg.evaluate("sfSearch.close()")

        # M7: objects move when dragged by their body; text being edited still selects; locked objects stay; a line is thin
        def drag(i, dx, dy):
            x, y = pg.evaluate("i => { const q = document.querySelectorAll('#frame .slide > .fx')[i].getBoundingClientRect(); return [q.x + q.width / 2, q.y + q.height / 2]; }", i)
            pg.mouse.move(x, y); pg.mouse.down()
            for n in range(1, 13):
                pg.mouse.move(x + dx * n / 12, y + dy * n / 12); pg.wait_for_timeout(8)
            pg.mouse.up(); pg.wait_for_timeout(250)
        left = "i => parseFloat(document.querySelectorAll('#frame .slide > .fx')[i].style.left)"
        pg.evaluate("""() => { sfGuides.enable(false); const p = 'width:200px;height:90px;background:#46d;', t = 'contenteditable="true"';
          deck = {name: 'Drag', theme: 'ocean', slides: [{h: `<div class="s"><h2>T</h2></div><div class="fx" style="left:600px;top:40px;${p}"></div><div class="fx" ${t} style="left:600px;top:160px;${p}">Hello there</div><div class="fx" data-lock="1" style="left:600px;top:280px;${p}"></div><div class="fx bar" style="left:600px;top:440px;width:200px;height:6px;background:#fff"></div>`}]}; cur = 0; render(); }""")
        pg.wait_for_timeout(500)
        moved = {}
        for i, name in enumerate(("shape", "text", "locked", "line")):
            a = pg.evaluate(left, i); drag(i, -90, 0); drag(i, -90, 0); moved[name] = round(a - pg.evaluate(left, i))
        r["M7_drag_body"] = all(moved[k] > 100 for k in ("shape", "text", "line")) and moved["locked"] == 0
        r["M7_line_thin"] = pg.evaluate("document.querySelector('#frame .fx.bar').offsetHeight === 6")
        q = pg.evaluate("() => { const g = document.createRange(); g.selectNodeContents(document.querySelectorAll('#frame .slide > .fx')[1]); const q = g.getClientRects()[0]; return [q.x + 12, q.y + q.height / 2]; }")
        a = pg.evaluate(left, 1); pg.mouse.click(*q); pg.wait_for_timeout(200)
        pg.mouse.move(*q); pg.mouse.down(); pg.mouse.move(q[0] + 30, q[1]); pg.mouse.move(q[0] + 60, q[1]); pg.mouse.up(); pg.wait_for_timeout(200)
        r["M7_text_still_selects"] = pg.evaluate(left, 1) == a and len(pg.evaluate("getSelection().toString()")) > 0
        trace = pg.evaluate("q => [getSelection().toString(), document.activeElement.className, document.elementFromPoint(q[0], q[1]).outerHTML.slice(0, 160)]", q)
        a = pg.evaluate(left, 0); drag(0, 90, 0)
        r["M7_drag_after_editing"] = pg.evaluate(left, 0) - a > 50
        r["M7_saved"] = pg.evaluate("deck.slides[0].h.includes('left:' + document.querySelector('#frame .slide > .fx').style.left) || deck.slides[0].h.includes('left: ' + document.querySelector('#frame .slide > .fx').style.left)")
        if not all(v for k, v in r.items() if k.startswith("M7")): r["M1_bad"] = r.get("M1_bad", []) + [str(moved), str(trace)]

        # M8: notes pages are visible on paper (the slide print rule used to hide them)
        page = pg.evaluate("""async () => { const wait = (n) => new Promise((r) => setTimeout(r, n)); document.getElementById('sfnp').click(); await wait(500);
          [...document.querySelectorAll('dialog[open] button')].find((b) => /Notes pages/.test(b.textContent)).click(); await wait(200);
          const f = [...document.querySelectorAll('iframe')].pop(); f.contentWindow.print = () => {}; await wait(300); return '<!DOCTYPE html>' + f.contentDocument.documentElement.outerHTML; }""")
        url = pg.url.split("?")[0].split("#")[0] + "?notes"
        np = b.new_page(); np.route(url, lambda x: x.fulfill(body=page, content_type="text/html")); np.goto(url); np.emulate_media(media="print")
        r["M8_notes_print"] = np.evaluate("[...document.querySelectorAll('.pg')].length > 0 && [...document.querySelectorAll('.pg')].every((e) => e.offsetHeight > 100)")
        np.close()

        # M6: slide pictures fill the full frame; video is 1080p and playable
        r["M6_export"] = pg.evaluate("""async () => { const h = '<div class="s" style="background:#e11111"></div>', s = await sfShot(h, 'ocean', 0, true, false), i = new Image(); i.src = URL.createObjectURL(new Blob([s.png])); await i.decode();
          const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const q = x.getImageData(1900, 1060, 1, 1).data; return i.width === 1920 && q[0] > 200 && q[3] === 255; }""")
        r["M6_video"] = pg.evaluate("""async () => { deck.slides.length = 2; const b = await sfOfficeInterop.exportWebmVideo({secPerSlide: .4}), v = document.createElement('video'); v.src = URL.createObjectURL(b); await new Promise((ok, no) => { v.onloadedmetadata = ok; v.onerror = no; }); return v.videoWidth === 1920 && v.videoHeight === 1080; }""")
        b.close()
    checks = {k: v for k, v in r.items() if k != "M1_bad"}
    r["page_errors"] = errors
    r["summary"] = f"{sum(map(bool, checks.values()))}/{len(checks)} modern checks passed"
    print(json.dumps(r, indent=2))
    sys.exit(0 if all(checks.values()) and not errors else 1)


if __name__ == "__main__":
    main()
