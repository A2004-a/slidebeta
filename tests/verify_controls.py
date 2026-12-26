"""Checks from the "every control, one by one" round: undo steps, in-app dialogs, fast galleries,
wide charts, all PowerPoint preset shapes, and Change layout keeping everything on the slide."""
import base64, io, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from pptx import Presentation
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE as X
from pptx.enum.shapes import MSO_SHAPE
from pptx.util import Inches as I

ROOT = Path(__file__).resolve().parent.parent
bad, n = [], 0


def ok(name, cond, info=""):
    global n
    n += 1
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  -> {info}"))
    if not cond:
        bad.append(name)


def data(cats, ser):
    d = CategoryChartData()
    d.categories = cats
    for k, v in ser:
        d.add_series(k, v)
    return d


Q = ["Q1", "Q2", "Q3", "Q4"]
CHARTS = [
    (X.COLUMN_CLUSTERED, data(Q, [(f"Region {k}", [10 + k, 20 - k, 15, 8]) for k in range(6)])),
    (X.COLUMN_CLUSTERED, data(Q, [("Profit", [12, -8, -3, 15])])),
    (X.BAR_CLUSTERED, data(["North", "South"], [("2025", [30, -12]), ("2026", [35, 28])])),
    (X.COLUMN_STACKED_100, data(Q, [(c, [3 + i, 5, 7, 2]) for i, c in enumerate("ABCDE")])),
    (X.LINE, data([f"Wk {i}" for i in range(30)], [(f"L{k}", [(i * 7 * (k + 1)) % 23 - 6 for i in range(30)]) for k in range(4)])),
    (X.AREA_STACKED, data(Q, [(c, [3 + i, 5, 7, 2]) for i, c in enumerate("ABCD")])),
]


def chart_file():
    p = Presentation()
    for t, d in CHARTS:
        p.slides.add_slide(p.slide_layouts[6]).shapes.add_chart(t, I(1), I(1), I(8), I(5), d)
    o = io.BytesIO()
    p.save(o)
    return o.getvalue()


def shape_file():
    p = Presentation()
    s = p.slides.add_slide(p.slide_layouts[6])
    for i, m in enumerate(MSO_SHAPE):
        s.shapes.add_shape(m, I(0.1 + 0.6 * (i % 16)), I(0.1 + 0.6 * (i // 16)), I(0.5), I(0.4))
    o = io.BytesIO()
    p.save(o)
    return o.getvalue(), len(list(MSO_SHAPE))


OPEN = """async d=>{const u=Uint8Array.from(atob(d),c=>c.charCodeAt(0));const r=await sfOfficeInterop.importPptxExternal(new File([u],'x.pptx'));
document.querySelectorAll('dialog[open]').forEach(d=>d.close());return r}"""
SAVE = """async()=>{const w=new Promise(r=>{sfPx.quiet=1;addEventListener('sf:pptx-ready',e=>{setTimeout(()=>sfPx.quiet=0);r(e.detail)},{once:true})});await exportPptx();
const u=new Uint8Array(await (await w).arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}"""

# ---------- source: no native pop-ups ----------
native = [f"{f.relative_to(ROOT)}" for f in (ROOT / "scripts").rglob("*.js")
          if f.parent.name != "mcp" and re.search(r"(?<![\w.$'\"-])(?:window\.)?(?:prompt|confirm)\((?!\))", re.sub(r"/\*.*?\*/|//[^\n]*|Promise\.resolve\(window\.(?:prompt|confirm)\(", "", f.read_text(), flags=re.S))]
ok("no code opens a browser pop-up", not native, native)

with sync_playwright() as pw:
    b = pw.chromium.launch()
    g = b.new_page(viewport={"width": 1440, "height": 900})
    errs, pops = [], []
    g.on("pageerror", lambda e: errs.append(str(e)))
    g.on("dialog", lambda d: (pops.append(d.message), d.dismiss()))
    g.goto((ROOT / "index.html").as_uri())
    g.wait_for_timeout(1400)

    # ---------- undo ----------
    r = g.evaluate("""async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),c=()=>document.querySelectorAll('#frame .slide .fx').length;const a=c();
      for(let i=0;i<3;i++){document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));sfShapes.add('Heart');await w(40)}
      const up=c();const L=[];for(let i=0;i<3;i++){undo(-1);await w(60);L.push(c()-a)}undo(1);await w(60);L.push(c()-a);undo(-1);return [up-a,L]}""")
    ok("three quick actions are three undo steps", r == [3, [2, 1, 0, 1]], r)

    # ---------- dialogs ----------
    def ask(js, act):
        g.evaluate("js=>{window.__r='open';(0,eval)(js).then(v=>window.__r=v)}", js)
        g.wait_for_timeout(120)
        act()
        g.wait_for_timeout(120)
        return g.evaluate("window.__r")

    ok("text dialog returns what was typed", ask("sfPrompt('Name','A')", lambda: (g.keyboard.press("Meta+a"), g.keyboard.type("Zed"), g.keyboard.press("Enter"))) == "Zed")
    ok("Escape cancels the text dialog", ask("sfPrompt('Name','A')", lambda: g.keyboard.press("Escape")) is None)
    ok("Escape says no in a question", not ask("sfConfirm('Sure?')", lambda: g.keyboard.press("Escape")))
    ok("no browser pop-up appeared", not pops, pops)

    # ---------- galleries ----------
    g.evaluate("""addfx('<div class="fx" style="left:60px;top:60px;width:400px">Some text</div>')""")
    r = g.evaluate("""async()=>{let gap=0,l=performance.now(),on=1;const f=()=>{const n=performance.now();gap=Math.max(gap,n-l);l=n;on&&setTimeout(f,0)};f();const t=performance.now();sfChangeLayout.open();const d=performance.now()-t;
      while(document.querySelectorAll('#sf_t03 .c').length<24&&performance.now()-t<6000)await new Promise(r=>setTimeout(r,20));const all=performance.now()-t;on=0;document.querySelector('#sf_t03').close();undo(-1);return [d,all,gap].map(Math.round)}""")
    ok("Change layout opens at once and never freezes", r[0] < 150 and r[1] < 3000 and r[2] < 250, r)
    print("     open, layouts shown, longest pause (ms):", r)

    # ---------- change layout ----------
    r = g.evaluate("""()=>{const src={texts:[{r:'h',t:'AAAA1'},{r:'li',t:'BBBB2'},{r:'li',t:'CCCC3'},{r:'p',t:'DDDD4'}],keep:[]};let n=0,lost=[];
      for(const k in T){const t=T[k];if(!t||t.deck||!sfRawTpl(k)||n++%6)continue;const h=sfChangeLayout.pour(t.h,src).html;for(const w of ['AAAA1','BBBB2','CCCC3','DDDD4'])if(h.split(w).length!==2)lost.push(k+w)}return lost}""")
    ok("no layout loses text", not r, r[:5])
    r = g.evaluate("""()=>{const x=sfChangeLayout.extract('<div class="s"></div><div class="fx" data-ph="b" style="top:140px"><ul><li><span style="font-size:20px;color:#123">One</span></li><li><b>Two</b></li></ul></div><div class="fx" data-ph="t" style="top:40px"><p>Title</p></div><div class="fx" data-shape="Heart" style="top:300px"><svg></svg></div>');
      return [x.texts.map(t=>t.r+':'+t.t),x.keep.length]}""")
    ok("free text boxes are read, other objects kept", r == [["h:Title", "li:One", "li:<b>Two</b>"], 1], r)

    # ---------- charts ----------
    r = g.evaluate(OPEN, base64.b64encode(chart_file()).decode())
    ok("six hard charts open", r["slides"] == 6 and not r["warnings"], r)
    r = g.evaluate("""()=>[...Array(6).keys()].map(i=>{go(i);const c=document.querySelector('#frame .chart');return [sfSN(c),sfChartWide.is(c),c.querySelectorAll('[data-pi]').length,/NaN|Infinity/.test(c.innerHTML)]})""")
    ok("every series and point is drawn", [q[0] for q in r] == [6, 1, 2, 5, 4, 4] and [q[2] for q in r] == [24, 4, 4, 20, 120, 16] and not any(q[3] for q in r), r)
    r = g.evaluate("""()=>{go(1);const c=document.querySelector('#frame .chart'),b=[...c.querySelectorAll('rect[data-pi]')].map(e=>[+e.getAttribute('y'),+e.getAttribute('height')]);return [b[1][0]>=b[0][0]+b[0][1]-1.2,b[3][1]>b[1][1]]}""")
    ok("negative columns hang below the zero line", r == [True, True], r)
    out = Presentation(io.BytesIO(base64.b64decode(g.evaluate(SAVE))))
    got = [sh.chart for s in out.slides for sh in s.shapes if sh.has_chart]
    same = [[(q.name, list(q.values)) for q in c.plots[0].series] == [(q.name, [float(v) for v in q.values]) for q in d] for c, (_, d) in zip(got, CHARTS)]
    ok("charts return to PowerPoint with the same names and numbers", len(got) == 6 and all(same), same)
    r = g.evaluate("""async()=>{go(0);const c=document.querySelector('#frame .chart');sfDataGrid.open(c);document.querySelector('#s19as').click();document.querySelector('#s19ar').click();const i=document.querySelector('[data-f="v6"]');i.value='-9';i.dispatchEvent(new Event('input',{bubbles:true}));
      await new Promise(r=>setTimeout(r,260));sfDataGrid.close();return [sfSN(c),c.dataset.s7.split('|').length,c.dataset.s7.split('|')[0],/data-s7/.test(deck.slides[0].h)]}""")
    ok("data grid adds a series and a row and takes negatives", r == [7, 5, "-9", True], r)

    # ---------- shapes ----------
    r = g.evaluate("""()=>{document.getElementById('sfp_shapes_b').click();const d=document.querySelector('#sfp_shapes'),i=d.querySelector('input');const h=i.getBoundingClientRect().height;i.value='callout';i.dispatchEvent(new Event('input',{bubbles:true}));const n=[...d.querySelectorAll('.sfp-grid button')].filter(b=>b.getClientRects().length).length;d.close();return [h>28,n>=6&&n<12]}""")
    ok("shape gallery can be searched", r == [True, True], r)
    f, count = shape_file()
    r = g.evaluate(OPEN, base64.b64encode(f).decode())
    ok(f"all {count} PowerPoint shapes open without a rectangle stand-in", not r["warnings"], r["warnings"])
    r = g.evaluate("sfPreset.names.filter(n=>/NaN|Infinity|undefined/.test(sfPreset.svg(n,200,120)+sfPreset.svg(n,40,400)))")
    ok("no shape has a broken outline", not r, r)
    r = g.evaluate("()=>[sfPreset.svg('rightArrow',200,100,{adj1:20000}),sfPreset.svg('rightArrow',200,100,{adj1:80000})]")
    ok("shape handles change the outline", r[0] != r[1])
    r = g.evaluate("""()=>{addfx('<div class="fx" contenteditable="true" style="left:9px;top:9px;width:200px;height:200px;background:red">Hi</div>');sfShapes.set(sel,'Donut');return [sel.textContent,sel.style.clipPath.split(',').length>140]}""")
    ok("a text box can become a shape with a hole", r == ["Hi", True], r)
    # ---------- features that were dead ----------
    g.evaluate("""addfx('<div class="fx" style="left:60px;top:60px;width:400px">Hello page</div>')""")
    g.wait_for_timeout(300)
    with g.expect_download(timeout=8000) as d:
        g.evaluate("sfPowerSuite.exportStandaloneHTML()")
    v, ve = b.new_page(), []
    v.on("pageerror", lambda e: ve.append(str(e)))
    v.set_content(Path(d.value.path()).read_text())
    v.wait_for_timeout(400)
    ok("one-file web page shows the slides", v.evaluate("[...document.querySelectorAll('.slide')].some(s=>s.getBoundingClientRect().width>300&&s.innerText.trim())") and not ve, ve)
    v.close()
    ok("handouts open", g.evaluate("(()=>{try{window.open=()=>null;sfPowerSuite.openHandoutView();return typeof toast==='function'}catch(e){return String(e)}})()") is True)
    g.evaluate("document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
    ok("no errors", not errs, errs[:4])
    b.close()

print(f"\n{n - len(bad)}/{n} checks passed")
sys.exit(1 if bad else 0)
