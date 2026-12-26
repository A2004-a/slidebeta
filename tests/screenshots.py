#!/usr/bin/env python3
"""Takes the README's pictures from docs/sample/solar.slidebeta. Run: npm run screenshots"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs/images"
HIDE = "#sf_toasts,.sf-toast,.toast{display:none!important}*{caret-color:transparent!important}"


def main():
    only = set(sys.argv[1:])
    with sync_playwright() as p:
        b = p.chromium.launch()
        for scheme in ("light", "dark"):
            ctx = b.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2, color_scheme=scheme, reduced_motion="reduce")
            pg = ctx.new_page(); pg.goto((ROOT / "index.html").as_uri()); pg.wait_for_timeout(1200); pg.add_style_tag(content=HIDE)
            pg.evaluate("async j=>{await sfFiles.openFile(new File([j],'Community Solar.slidebeta'))}", (ROOT / "docs/sample/solar.slidebeta").read_text()); pg.wait_for_timeout(1200)

            def shot(name, slide=None, tab=None, act=None, wait=500):
                if only and name not in only: return
                pg.evaluate("i=>{try{pick(null)}catch(e){}if(i!=null)go(i)}", slide)
                if tab:  # clicking the open tab would fold the ribbon
                    t = pg.get_by_role("tab", name=tab, exact=True).first
                    if t.get_attribute("aria-selected") != "true": t.click()
                if act: act()
                pg.wait_for_timeout(wait); pg.screenshot(path=str(OUT / f"{name}.jpg"), type="jpeg", quality=88); print(name)

            if scheme == "dark": shot("editor-dark", 6, "Animations"); ctx.close(); continue
            shot("editor", 4, "Home")
            shot("table-and-chart", 5, "Insert")
            shot("sorter", 0, "View", lambda: pg.get_by_role("button", name="Sorter", exact=True).last.click(), 1200)
            pg.keyboard.press("Escape"); pg.wait_for_timeout(400)
            shot("agents", 4, "Home", lambda: pg.click("#sfm_agent"), 900)
            pg.keyboard.press("Escape"); pg.wait_for_timeout(300)
            shot("flowchart", 7, "Design", None, 700)
            ctx.close()
        b.close()


if __name__ == "__main__": main()
