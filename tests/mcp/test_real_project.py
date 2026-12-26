#!/usr/bin/env python3
"""Builds one real presentation with MCP tools only, first in an open window and then without one, and checks what comes out:
the slides, the exported files and the deck after reopening them. Every check here once failed although each call had said "done"."""
import io, json, re, sys, tempfile, time, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(Path(__file__).parent))
from test_live_editor import Agent

SVG = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MDAiIGhlaWdodD0iMjAwIj48cmVjdCB3aWR0aD0iNDAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzBhMCIvPjxyZWN0IHg9IjEwMCIgeT0iNTAiIHdpZHRoPSIyMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjYzAwIi8+PC9zdmc+"
bad, n = [], 0


def check(name, ok, detail=""):
    global n
    n += 1
    if not ok: bad.append(f"{name}: {str(detail)[:300]}")


def build(T):
    objs = lambda s: T("get_slide_objects", slideRef=s)["objects"]
    T("create_presentation", name="Riverside")
    T("create_theme", name="Riverside green", bg="#ffffff", fg="#16302b", ac="#1b7f5c", ac2="#e08a1e", apply=True); T("set_theme_fonts", headingFont="Georgia", bodyFont="Verdana")
    T("create_slides_from_json", mode="replace", outline={"title": "Riverside", "slides": [
        {"layout": "title", "title": "Riverside", "subtitle": "A plan"},
        {"title": "What we build", "stats": [{"value": "1.2 MW", "label": "Panels"}, {"value": "420", "label": "Homes"}, {"value": "£96k", "label": "Saved"}]},
        {"quote": "I choose between heating and food.", "by": "A resident"}]})
    cfg = T("get_presentation_json", pointer="/cfg")["value"]
    check("an outline without a theme keeps the theme", cfg.get("ac") == "#1b7f5c", cfg); check("and the fonts", "Georgia" in cfg.get("hf", "") and "Verdana" in cfg.get("bf", ""), cfg)
    check("quote 'by' is shown", "A resident" in str(objs(2)))
    s = T("create_slide", title="Site", layout="blank"); check("a blank slide shows its title", "Site" in str(objs(s["index"])))
    i = T("insert_image", slideRef=3, src=SVG, alt="Site", x=100, y=120, w=400, h=200)["objectId"]; T("crop_image", slideRef=3, objectId=i, left=25, right=25, top=25, bottom=25)
    o = next(x for x in objs(3) if x["id"] == i); check("the frame follows the crop", [round(o[k]) for k in "xywh"] == [200, 170, 200, 100], o)
    T("crop_image", slideRef=3, objectId=i); o = next(x for x in objs(3) if x["id"] == i); check("removing a crop brings the frame back", [round(o[k]) for k in "xywh"] == [100, 120, 400, 200], o)
    T("crop_image", slideRef=3, objectId=i, left=25, right=25, top=25, bottom=25)
    s = T("create_slide", title="Three parts", layout="three_column", body="Roofs\nLibrary\n---\nSchools\nEight\n---\nHomes\nThree"); check("three columns have three boxes", {"body", "body2", "body3"} <= set(s["objectIds"]) and "hint" not in s, s)
    s = T("create_slide", title="Risks", layout="two_column"); h = T("get_deck_health"); check("empty boxes lower the score", h["unfilledPlaceholders"] == 2 and h["score"] < 100, h)
    for k in ("body", "body2"): T("update_text", slideRef=5, objectId=s["objectIds"][k], text="Delay\nPrices", format="bullets")
    T("create_slide", title="Flow", layout="blank"); a = T("add_shape", slideRef=6, shapeType="Flow: start", x=80, y=200, w=180, h=100, text="Vote")["objectId"]; b = T("add_shape", slideRef=6, shapeType="Flow: decision", x=400, y=180, w=180, h=140, text="Ok?")["objectId"]; T("add_connector", slideRef=6, **{"from": a, "to": b})
    T("create_slide", title="Budget", layout="blank"); T("create_table", slideRef=7, rows=[["Item", "Cost"], ["Panels", "£410k"]], x=60, y=120, w=420); T("create_chart", slideRef=7, chartType="donut", labels=["Panels", "Work", "Grid"], values=[410, 165, 55], x=600, y=120, w=260, h=320)
    T("add_slide_section", title="Start", startSlideIndex=0); T("add_slide_section", title="Plan", startSlideIndex=4); T("add_comment", slideRef=4, text="Check", x=9, y=9); T("set_presentation_properties", footer="Riverside footer", slideNumbers=True)
    r = T("batch_execute", steps=[{"tool": "update_slide", "arguments": {"slideRef": 0, "notes": "Hello"}}, {"tool": "update_slide", "args": {"slideRef": 1, "notes": "Two"}}]); check("batch steps take args or arguments", r["executed"] == 2, r)
    check("sections are not doubled", [x["title"] for x in T("get_slide_sections")["sections"]] == ["Start", "Plan"], T("get_slide_sections"))
    h = T("get_deck_health"); check("a finished deck has nothing left to fill", h["unfilledPlaceholders"] == 0 and h["missingTitles"] == 0, h)


def files(T, pg, tmp):
    out = lambda f, **k: T("export_from_editor", format=f, path=f"{tmp}/x.{f}", overwrite=True, **k)
    r = out("png"); check("many pictures come as a zip", r["path"].endswith("x.zip") and len(zipfile.ZipFile(r["path"]).namelist()) == 8, r)
    r = out("png", slideRef=3); check("one picture is a picture", Path(r["path"]).read_bytes()[:4] == b"\x89PNG" and r["slides"] == 1, r)
    r = out("svg", slideRef=3); svg = Path(r["path"]).read_text(); check("svg is the slide asked for", "Site" in svg and r["slideIndex"] == 3, r); m = re.search(r'<clipPath id="c\d+"><rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"', svg); check("svg keeps the crop", m and [round(float(v)) for v in m.groups()] == [200, 170, 200, 100], m and m.groups())
    r = out("pptx"); z = zipfile.ZipFile(r["path"]); sl = z.read("ppt/slides/slide4.xml").decode(); m = re.search(r'<a:srcRect l="(\d+)" t="(\d+)" r="(\d+)" b="(\d+)"', sl); check("PowerPoint gets a real crop", m and all(abs(int(v) - 25000) < 200 for v in m.groups()), m and m.groups())
    r = out("odp"); z = zipfile.ZipFile(r["path"]); x = z.read("content.xml").decode(); check("ODP starts with its type", z.namelist()[0] == "mimetype")
    import xml.dom.minidom as D; D.parseString(x)
    check("ODP keeps text, looks and tables", all(k in x for k in ("What we build", "Verdana", "#1b7f5c", "<table:table>", "text:list-style", "Riverside footer")), x[:200]); check("ODP draws charts instead of spelling them out", "PanelsWork" not in x and len([f for f in z.namelist() if f.startswith("Pictures/")]) >= 6, z.namelist())
    T("open_presentation_file", path=f"{tmp}/x.odp", confirm=True); pg.wait_for_timeout(200)
    d = pg.evaluate("({n:deck.slides.length,foot:deck.foot||'',theme:deck.theme,s:deck.slides.map(s=>s.h),note:deck.slides[0].n})")
    check("ODP comes back", d["n"] == 8 and d["note"] == "Hello" and "<table" in d["s"][7] and "<ul" in d["s"][5] and "font-size" in d["s"][1], [x[:120] for x in d["s"]]); check("an opened file does not inherit the old footer or theme", d["foot"] == "" and d["theme"] == "white" and "Riverside footer" in d["s"][1], (d["foot"], d["theme"]))
    pg.evaluate("undo(-1)"); pg.wait_for_timeout(150); check("undo brings the previous deck back", pg.evaluate("deck.foot") == "Riverside footer", pg.evaluate("deck.foot"))


def look(pg):
    q = pg.evaluate("""()=>{go(1);const w=[...document.querySelectorAll('#frame .fx')].filter(e=>/^Number/.test(e.dataset.nm||'')).map(e=>{const r=document.createRange();r.selectNodeContents(e);return r.getClientRects().length&&new Set([...r.getClientRects()].map(b=>Math.round(b.top/20))).size});
      go(7);const v=document.querySelector('#frame .chart svg').getAttribute('viewBox').split(' ');const d=document.createElement('div');return{w,v}}""")
    check("big numbers stay on one line", len(q["w"]) == 3 and all(k <= 2 for k in q["w"]) and len(set(q["w"])) == 1, q); check("a narrow donut has its legend below", float(q["v"][2]) < 300 < float(q["v"][3]), q)


def reopened(path):
    """A deck an agent built without a window, opened in the editor by hand."""
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1500, "height": 950}); pg.goto((Path(__file__).resolve().parents[2] / "index.html").as_uri()); pg.wait_for_timeout(1000)
        pg.evaluate("async j=>{await sfFiles.openFile(new File([j],'a.slidebeta'))}", Path(path).read_text())
        c = pg.evaluate("()=>{go(deck.slides.length-1);const e=document.querySelector('#frame .chart');return{lite:deck.slides.some(s=>/data-lite/.test(s.h)),t:e.textContent}}")
        check("a chart built without a window opens complete", not c["lite"] and all(k in c["t"] for k in ("Council", "Residents", "Year 3")), c)
        q = pg.evaluate("()=>{go(6);return[...document.querySelectorAll('#frame .fx[data-sfr-line]')].map(e=>[e.offsetWidth,e.offsetHeight,parseFloat(e.style.width),parseFloat(e.style.height)])}")
        check("a short arrow keeps its size", q and all(abs(w - x) <= 1 and abs(h - y) <= 1 for w, h, x, y in q), q); b.close()


def main():
    for window in (True, False):
        tmp = tempfile.mkdtemp(); a = Agent(tmp, "claude-code", *([] if window else ["--no-app"]))
        try:
            if not window: build(lambda tool, /, **k: a.tool(tool, **k)); T = lambda tool, /, **k: a.tool(tool, **k); T("save_presentation_file", path=f"{tmp}/a.slidebeta"); check("saves without a window", json.loads(Path(f"{tmp}/a.slidebeta").read_text())["slides"][3])
            if not window:
                T("create_slide", title="Trend", layout="blank"); T("create_chart", slideRef=8, chartType="line", labels=["Year 1", "Year 2", "Year 3"], values=[42, 70, 98], series2=[30, 36, 42], seriesNames=["Council", "Residents"], x=60, y=120, w=500, h=300)
                T("save_presentation_file", path=f"{tmp}/b.slidebeta", overwrite=True); reopened(f"{tmp}/b.slidebeta"); continue
            for _ in range(200):
                if Path(f"{tmp}/state/daemon.json").exists(): break
                time.sleep(.05)
            port = json.loads(Path(f"{tmp}/state/daemon.json").read_text())["port"]
            with sync_playwright() as p:
                b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1500, "height": 950}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); away = []; pg.on("request", lambda r: away.append(r.url) if r.url.startswith("http") and "127.0.0.1" not in r.url else None)
                pg.goto(f"http://127.0.0.1:{port}"); pg.wait_for_timeout(1000); pg.click("#sfm_agent"); pg.locator("#sf_mcp_live").check(); pg.wait_for_function("sfMcpBridge.getStatus().state==='Connected'"); pg.click("#sf_mcp_close")
                T = lambda tool, /, **k: a.tool(tool, pg, **k)
                build(T); pg.wait_for_timeout(300); look(pg); files(T, pg, tmp); check("no page errors", not errs, errs); check("nothing was sent to the internet", not away, away[:3]); b.close()
        finally: a.close()
    print("\n".join("FAIL " + x for x in bad)); print(f"{n - len(bad)} / {n} real-project checks passed"); return bool(bad)


if __name__ == "__main__": sys.exit(main())
