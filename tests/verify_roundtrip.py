"""Save to PowerPoint, open the file again, and check that each kind of object is still what it was."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
R = []


def ck(name, ok, info=""):
    R.append(bool(ok))
    if not ok:
        print("FAIL", name, str(info)[:400], flush=True)


CHARTS = "bar hbar line area pie donut gauge radar funnel scatter bubble histogram waterfall combo heatmap treemap sunburst box stock".split()
TWO = {"bar", "hbar", "line", "area", "scatter", "bubble", "combo"}
TRANS = "fd tpush wp tsplit trev tcov tflsh zm cr tdi tbars pdissolve pchecker pblinds pcomb pcube porbit pcurl porigami mo".split()

TEXT = {
    "mixed": '<p contenteditable="true">Plain <b>bold</b> <i>it</i> <u>under</u> <s>strike</s> <span style="color:#cc0000">red</span></p>',
    "bullets": '<ul contenteditable="true"><li>One</li><li>Two<ul><li>Nested <b>b</b></li></ul></li><li>Three</li></ul>',
    "numbers": '<ol contenteditable="true"><li>First</li><li>Second<ol style="list-style-type:lower-alpha"><li>Sub</li></ol></li><li>Third</li></ol>',
    "start": '<ol start="4" contenteditable="true"><li>Four</li><li>Five</li></ol>',
    "typed": '<div contenteditable="true">Line one<div>Line two</div></div>',
    "linked": '<ul contenteditable="true"><li><a href="https://example.com">site</a></li><li>plain</li></ul>',
    "tilted": None,
}

SETUP = """([charts,two,text,trans])=>{
 const box=(id,h,x)=>'<div class="fx" data-sfid="'+id+'" style="left:60px;top:120px;width:500px;height:260px;font-size:26px;'+(x||'')+'">'+h+'</div>';
 const S=[];charts.forEach(t=>S.push({k:'c:'+t,h:'<h2>T</h2><div class="fx" style="left:60px;top:120px;width:640px;height:340px"><div class="chart" data-ct="'+t+'" data-tt="My '+t+'" data-l="'+(/scatter|bubble/.test(t)?'1|2|3|4':'Jan|Feb|Mar|Apr')+'" data-v="10|50|30|22"'+(two.includes(t)?' data-s2="5|6|7|8" data-sn="North|South"':'')+(t==='stock'?' data-s2="12|55|33|25" data-s3="8|45|25|20"':'')+' style="width:640px;height:340px"></div></div>'}));
 S.forEach(s=>{const d=document.createElement('div');d.innerHTML=s.h;const c=d.querySelector('.chart');if(c&&/treemap|sunburst|box|stock/.test(c.dataset.ct)){const k=Object.assign({},c.dataset);c.outerHTML=sfChart(k.ct,k.l.split('|'),k.v.split('|').map(Number),'width:640px;height:340px;flex:none',{});const e=d.querySelector('.chart');Object.assign(e.dataset,k);sfChartDraw(e);s.h=d.innerHTML}});
 text.tilted=1;Object.keys(text).forEach(k=>S.push({k:'t:'+k,h:'<h2>T</h2>'+(k==='tilted'?box('x','<ul contenteditable="true"><li>Slope</li><li>Hill</li></ul>','rotate:15deg;'):box('x',text[k]))}));
 trans.forEach(t=>S.push({k:'x:'+t,h:'<h2>T</h2>',tr:t,trDur:1.2}));
 deck.slides=S.map(s=>({h:s.h,n:'',tr:s.tr,trDur:s.trDur}));cur=0;render();return S.map(s=>s.k)}"""

SAVE = """async()=>{const p=new Promise((ok,no)=>{addEventListener('sf:pptx-ready',e=>ok(e.detail),{once:true});setTimeout(()=>no(Error('no file')),60000)});
 if(window.sfPx)sfPx.quiet=1;await exportPptx();const d=await p;const b=d instanceof Blob?d:d.blob||d.file;const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}"""

OPEN = """async b=>{const u=Uint8Array.from(atob(b),c=>c.charCodeAt(0));deck.slides=[{h:''}];cur=0;await sfOfficeInterop.importPptxExternal(new File([u],'t.pptx'));
 return deck.slides.map(s=>{const d=document.createElement('div');d.innerHTML=s.h;const c=d.querySelector('[data-ct]');
  return{h:s.h,tr:s.tr,c:c&&Object.assign({},c.dataset),b:[...d.querySelectorAll('.fx')].filter(e=>!e.querySelector('img')&&e.textContent.trim()&&!e.querySelector('[data-ct]')).map(e=>({t:e.textContent.replace(/\\s+/g,' ').trim(),h:e.innerHTML,y:parseFloat(e.style.top)}))}})}"""


def main():
    import base64, io, zipfile, re
    with sync_playwright() as p:
        b = p.chromium.launch()
        g = b.new_page(viewport={"width": 1440, "height": 900})
        errs = []
        g.on("pageerror", lambda e: errs.append(str(e)))
        g.goto((ROOT / "index.html").as_uri())
        g.wait_for_function("window.sfPx&&window.sfOfficeInterop&&window.sfChartDraw&&typeof exportPptx==='function'")
        g.wait_for_timeout(1500)
        keys = g.evaluate(SETUP, [CHARTS, sorted(TWO), TEXT, TRANS])
        raw = g.evaluate(SAVE)
        out = dict(zip(keys, g.evaluate(OPEN, raw)))
        # a chart whose numbers were changed elsewhere must show the new numbers, not the kept ones
        z = zipfile.ZipFile(io.BytesIO(base64.b64decode(raw)))
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as w:
            for n in z.namelist():
                d = z.read(n)
                if re.match(r"ppt/charts/chart\d+\.xml$", n):
                    d = d.replace(b"<c:v>50</c:v>", b"<c:v>77</c:v>").replace(b"urn:slidebeta:chart", b"urn:other") if b"stockChart" in d else d.replace(b"<c:v>50</c:v>", b"<c:v>77</c:v>")
                w.writestr(n, d)
        ed = dict(zip(keys, g.evaluate(OPEN, base64.b64encode(buf.getvalue()).decode())))
        b.close()
    ck("no page errors", not errs, errs)
    for t in CHARTS:
        c = out["c:" + t]["c"] or {}
        ck(f"{t}: still a {t} chart", c.get("ct") == t, c)
        ck(f"{t}: numbers", c.get("v") == "10|50|30|22", c)
        ck(f"{t}: title", c.get("tt") == "My " + t, c)
        if t in TWO:
            ck(f"{t}: second series", c.get("s2") == "5|6|7|8", c)
    st = out["c:stock"]["c"] or {}
    ck("stock: high and low", (st.get("s2"), st.get("s3")) == ("12|55|33|25", "8|45|25|20"), st)
    z = zipfile.ZipFile(io.BytesIO(base64.b64decode(raw)))
    ck("stock: a real PowerPoint stock chart", any(b"<c:stockChart>" in z.read(n) for n in z.namelist() if "charts/chart" in n))
    for t in ("treemap", "sunburst", "box"):
        x = z.read(f"ppt/slides/slide{keys.index('c:' + t) + 1}.xml").decode()
        ck(f"{t}: a separate picture with a description", f'descr="{t.capitalize()} chart, My {t}' in x, x[:300])
    import xml.dom.minidom
    for n in z.namelist():
        if n.endswith((".xml", ".rels")):
            try:
                xml.dom.minidom.parseString(z.read(n))
            except Exception as e:
                ck("valid XML " + n, False, e)
    for t in ("bar", "pie", "line"):
        c = ed["c:" + t]["c"] or {}
        ck(f"{t}: numbers edited in PowerPoint win", c.get("v") == "10|77|30|22", c)

    c = ed["c:stock"]["c"] or {}
    ck("stock: opens from a file made elsewhere", (c.get("ct"), c.get("v"), c.get("s2"), c.get("s3")) == ("stock", "10|77|30|22", "12|55|33|25", "8|45|25|20"), c)

    def one(k, n=1):
        L = [x for x in out["t:" + k]["b"] if x["t"] != "T"]
        ck(f"{k}: one text box", len(L) == n, [x["t"] for x in L])
        return L[0]["h"] if L else ""
    h = one("mixed")
    for w in ("700", "italic", "underline", "line-through", "#cc0000"):
        ck(f"mixed: keeps {w}", w in h, h)
    h = one("bullets")
    ck("bullets: all points", re.sub("<[^>]+>", " ", h).split() == ["One", "Two", "Nested", "b", "Three"], h)
    ck("bullets: levels", len(set(re.findall(r"padding:0 0 0 ([\d.]+)px", h))) == 2, h)
    h = one("numbers")
    ck("numbers: numbered", "<ol" in h and "<ul" not in h and "lower-alpha" in h, h)
    ck("numbers: goes on counting after the sub-list", 'start="3"' in h, h)
    ck("numbers: starts at four", 'start="4"' in one("start"), "")
    h = one("typed")
    ck("typed: both lines", "Line one" in h and "Line two" in h, h)
    ck("linked: link kept", 'href="https://example.com"' in one("linked"), "")
    ck("tilted: both points are text", "Slope" in out["t:tilted"]["h"] and "Hill" in out["t:tilted"]["h"], "")
    lh = [float(x) for x in re.findall(r"line-height:([\d.]+)", out["t:bullets"]["h"])]
    ck("line spacing does not grow", lh and max(lh) < 1.6, lh)
    for t in TRANS:
        ck(f"transition {t}", out["x:" + t]["tr"] == t, out["x:" + t]["tr"])
    print(f"{sum(R)} / {len(R)} save-and-reopen checks passed")
    sys.exit(0 if all(R) else 1)


main()
