"""Second PowerPoint-parity round: opening real PowerPoint files, animation export, Format Shape, text shapes, AutoCorrect,
shortcuts, media playback, show keys, drawn tables, log axis, Word and package exports. Run: python tests/verify_depth.py [part ...]"""
import base64, io, json, math, re, struct, sys, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
try:
    import pptx, docx
except ImportError:
    sys.exit("Needs: pip install python-pptx python-docx")
PNG = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAIAAAB7QOjdAAAAD0lEQVR4nGP4z8DAAMQACf4B/5ZDqMkAAAAASUVORK5CYII=")


def deck_bytes():
    from lxml import etree
    from pptx.chart.data import CategoryChartData
    from pptx.dml.color import RGBColor
    from pptx.enum.chart import XL_CHART_TYPE
    from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
    from pptx.util import Inches as I, Pt
    p = pptx.Presentation(); A = "{http://schemas.openxmlformats.org/drawingml/2006/main}"; N = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
    s = p.slides.add_slide(p.slide_layouts[1]); s.shapes.title.text = "Results"; t = s.placeholders[1].text_frame; t.text = "First"; q = t.add_paragraph(); q.text = "Nested"; q.level = 1; s.notes_slide.notes_text_frame.text = "Say hello"
    s._element.insert(list(s._element).index(s._element.find(".//{*}clrMapOvr")) + 1, etree.fromstring(f'<p:transition {N} spd="slow" advTm="4000"><p:push dir="u"/></p:transition>'))
    s = p.slides.add_slide(p.slide_layouts[6])
    a = s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, I(1), I(1), I(2), I(1)); a.text = "Start"
    c = s.shapes.add_connector(MSO_CONNECTOR.ELBOW, I(3), I(1.5), I(5), I(2.5)); c.line.color.rgb = RGBColor(200, 0, 0); c.line.width = Pt(3); etree.SubElement(c.line._get_or_add_ln(), A + "tailEnd", type="triangle")
    g = s.shapes.add_group_shape(); g.shapes.add_shape(MSO_SHAPE.HEART, I(1), I(4), I(1), I(1)); g.shapes.add_shape(MSO_SHAPE.RECTANGLE, I(2.5), I(4), I(1), I(1)).text = "In group"
    f = s.shapes.build_freeform(I(6), I(4)); f.add_line_segments([(I(8), I(4)), (I(7), I(6))]); f.convert_to_shape()
    im = s.shapes.add_picture(io.BytesIO(PNG), I(6), I(1), I(2), I(2)); im.crop_left = .5
    b = s.shapes.add_textbox(I(1), I(5.5), I(4), I(1)); b.text_frame.text = "Curvy"; etree.SubElement(b.text_frame._txBody.bodyPr, A + "prstTxWarp", prst="textWave1")
    e = f'<p:par><p:cTn id="3" presetID="2" presetClass="entr" presetSubtype="8" fill="hold" nodeType="clickEffect"><p:stCondLst><p:cond delay="500"/></p:stCondLst><p:childTnLst><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="4" dur="700"/><p:tgtEl><p:spTgt spid="{a.shape_id}"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par>'
    s._element.append(etree.fromstring(f'<p:timing {N}><p:tnLst><p:par><p:cTn id="1" nodeType="tmRoot"><p:childTnLst><p:seq><p:cTn id="2" nodeType="mainSeq"><p:childTnLst>{e}</p:childTnLst></p:cTn></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>'))
    s = p.slides.add_slide(p.slide_layouts[6]); T = s.shapes.add_table(3, 3, I(.5), I(1), I(4), I(2)).table; T.cell(0, 0).text = "Item"; T.cell(2, 0).merge(T.cell(2, 1))
    d = CategoryChartData(); d.categories = ["A", "B"]; d.add_series("North", (3, 5)); d.add_series("South", (4, 1)); s.shapes.add_chart(XL_CHART_TYPE.COLUMN_CLUSTERED, I(5), I(1), I(4), I(3), d); s._element.set("show", "0")
    o = io.BytesIO(); p.save(o); return o.getvalue()


def wav(sec):
    n = int(8000 * sec); d = b"".join(struct.pack("<h", int(9000 * math.sin(i / 3))) for i in range(n))
    return "data:audio/wav;base64," + base64.b64encode(b"RIFF" + struct.pack("<I", 36 + len(d)) + b"WAVEfmt " + struct.pack("<IHHIIHH", 16, 1, 1, 8000, 16000, 2, 16) + b"data" + struct.pack("<I", len(d)) + d).decode()


class Run:
    def __init__(self, g):
        self.g, self.r, self.E = g, {}, g.evaluate

    def ok(self, name, v, info=None):
        self.r[name] = bool(v)
        if not v: print("  not ok:", name, "|", str(info)[:400])

    def blank(self, html="", n=1):
        self.E("([h,n])=>{try{document.querySelectorAll('dialog[open]').forEach(d=>d.close())}catch(e){}deck=sfJson.fromOutline({theme:'white',slides:Array.from({length:n},(_,i)=>({title:'Slide '+(i+1)}))});if(h)deck.slides[0].h=h;cur=0;render()}", [html, n]); self.g.wait_for_timeout(120)

    def click(self, i): self.E("i=>document.getElementById(i).click()", i); self.g.wait_for_timeout(60)

    def data(self, js): return base64.b64decode(self.E("async()=>{const b=await (%s),u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}" % js))

    def open_pptx(self, d): return self.E("async d=>{const u=Uint8Array.from(atob(d),c=>c.charCodeAt(0));deck.slides=[{h:''}];cur=0;const r=await sfOfficeInterop.importPptxExternal(new File([u],'Plan.pptx'));document.querySelectorAll('dialog[open]').forEach(d=>d.close());return r}", base64.b64encode(d).decode())


BOX = '<div class="fx" contenteditable="true" style="left:%dpx;top:%dpx;width:%dpx;height:%dpx;%s"><p>%s</p></div>'


def files(t):
    E, ok = t.E, t.ok; res = t.open_pptx(deck_bytes()); s = E("deck.slides")
    ok("opens a PowerPoint file", res["slides"] == 3 and E("deck.name") == "Plan", res)
    ok("4:3 deck keeps its shape", E("SFW+'x'+SFH") == "960x720")
    ok("layout position and bullets", "<ul" in s[0]["h"] and s[0]["h"].count("<ul") == 2 and "Nested" in s[0]["h"], s[0]["h"][:500])
    ok("transition, timing, notes", s[0]["tr"] == "tpush" and s[0]["trDir"] == "u" and s[0]["dur"] == 4 and s[0]["n"] == "Say hello", s[0])
    h = s[1]["h"]; ln = re.search(r'data-sfr-line="([^"]+)"', h)
    ok("connector is an editable line", ln and '"t":"e"' in ln[1].replace("&quot;", '"') and '"h2":"arrow"' in ln[1].replace("&quot;", '"') and "<path" in h, ln and ln[1])
    ok("group stays a group", h.count('class="sfgrp"') == 1 and "In group" in h); ok("freeform path", "M0.00,0.00L100.00,0.00" in h, re.findall(r'd="M[^"]+"', h))
    ok("picture crop", "width:200%" in h and "left:-100%" in h, h[-900:]); ok("text shape opened", 'data-warp="Wave"' in h)
    ok("animation opened", re.search(r'data-an="flf"', h) and 'data-ad="0.7"' in h and 'data-ay="0.5"' in h and 'data-as="click"' in h)
    h = s[2]["h"]; ok("table and merged cells", 'colspan="2"' in h and "Item" in h); ok("chart names and hidden slide", 'data-sn="North|South"' in h and s[2]["hide"] == 1, h[-600:])
    # animations out and back, without SlideBeta's own data
    keys = E("Object.keys(sfPxAnim.effects)")
    E("K=>{deck=sfJson.fromOutline({theme:'white',slides:[{title:'x'}]});deck.slides=[];for(let i=0;i<K.length;i+=24)deck.slides.push({h:K.slice(i,i+24).map((k,j)=>'<div class=\"fx\" data-an=\"'+k+'\" data-ad=\"0.7\" data-as=\"'+['click','with','after'][j%3]+'\" style=\"left:'+(40+j%6*150)+'px;top:'+(40+Math.floor(j/6)*80)+'px;width:130px;height:60px;background:#2266cc\"><p>'+k+'</p></div>').join('')});cur=0;render()}", keys)
    d = t.data("new Promise((ok,no)=>{sfPx.quiet=1;addEventListener('sf:pptx-ready',e=>{setTimeout(()=>{sfPx.quiet=0},0);ok(e.detail)},{once:true});exportPptx().catch(no)})")
    z = zipfile.ZipFile(io.BytesIO(d)); n = sum(len(re.findall("presetClass=", z.read(x).decode())) for x in z.namelist() if re.match(r"ppt/slides/slide\d+\.xml", x)); pptx.Presentation(io.BytesIO(d))
    good = all({*re.findall(r'spid="(\d+)"', x)} <= {*re.findall(r'<p:cNvPr id="(\d+)"', x)} for x in (z.read(f"ppt/slides/slide{i+1}.xml").decode() for i in range(len(E("deck.slides")))))
    ok("every effect is a PowerPoint effect", n == len(keys) and good, (n, len(keys)))
    o = io.BytesIO(); q = zipfile.ZipFile(o, "w"); [q.writestr(x, z.read(x)) for x in z.namelist() if not x.startswith("customXml")]; q.close(); t.open_pptx(o.getvalue())
    ok("effects survive a round trip", E("deck.slides.reduce((n,s)=>n+(s.h.match(/data-an=/g)||[]).length,0)") == len(keys))
    t.blank(BOX % (60, 60, 300, 80, "", "Bend me")); E("()=>{sfTyping.warp(document.querySelector('#frame .fx'),'Wave');commit()}")
    z = zipfile.ZipFile(io.BytesIO(t.data("sfExports.pack()"))); names = z.namelist(); px = zipfile.ZipFile(io.BytesIO(z.read("Slide-1.pptx" if "Slide-1.pptx" in names else [x for x in names if x.endswith(".pptx")][0])))
    ok("package", any(x.endswith(".json") for x in names) and any(x.endswith(".rtf") for x in names) and "READ ME.txt" in names, names); ok("text shape saved", 'prst="textWave1"' in px.read("ppt/slides/slide1.xml").decode())
    t.blank(n=2); E("()=>{deck.slides[1].n='Note A'}")
    w = docx.Document(io.BytesIO(t.data("sfExports.docx('side')"))); ok("Word handout", len(w.tables[0].rows) == 2 and w.tables[0].rows[1].cells[2].text == "Note A"); w = docx.Document(io.BytesIO(t.data("sfExports.docx('below')"))); ok("Word notes page", len(w.inline_shapes) == 2)
    P = pptx.Presentation(io.BytesIO(t.data("sfExports.pictures()"))); ok("picture presentation", len(P.slides) == 2 and all(s.shape_type == 13 for x in P.slides for s in x.shapes)); ok("rich text outline", b"Slide 2" in t.data("Promise.resolve(sfExports.rtf())"))


def edit(t):
    g, E, ok = t.g, t.E, t.ok
    t.blank(BOX % (60, 60, 300, 120, "", "Text")); E("()=>pick(document.querySelector('#frame .fx'))"); t.click("sfp_fmt")
    g.select_option("#ff_t", "grad"); g.click("#sfp_fmt_d [data-a=add]"); n = E("document.querySelectorAll('#ff_s .sfp-stop').length"); g.fill("#ff_g", "45"); g.click("#sfp_fmt_d [data-a=ok]")
    ok("gradient stops", n == 3 and "linear-gradient(45deg" in E("deck.slides[0].h"), E("deck.slides[0].h")); E("undo(-1)"); ok("format undo", "linear-gradient" not in E("deck.slides[0].h"))
    E("()=>pick(document.querySelector('#frame .fx'))"); t.click("sfp_fmt"); g.fill("#sd", "9") if g.is_visible("#sd") else g.click("#sfp_fmt_d [data-t='2']"); g.fill("#sd", "9"); g.click("#sfp_fmt_d .sfd-f [data-a=x]"); g.wait_for_timeout(120); ok("cancel changes nothing", "data-fx3" not in E("document.querySelector('#frame .slide').innerHTML"))
    E("""()=>{sfShapes.add('Heart');sfFormat.fill(sel,{t:'pat',pat:'Bricks',fg:'#aa3300',bg:'#ffffff',size:2});sfFormat.effects(sel,{bv:'round',bw:6,rx:20,se:10,gs:5});commit()}"""); h = E("sfClean(deck.slides[0].h)")
    ok("pattern, bevel, 3-D, soft edge, glow are kept", all(x in h for x in ("<pattern", "clipPath", "perspective(", "mask-image", "drop-shadow")), h[-1500:])
    t.click("sfp_defsh"); E("()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());sfShapes.add('Star')}"); ok("default shape", "data-fill" in E("sel.outerHTML") and "Bricks" in E("sel.dataset.fill")); E("localStorage.removeItem('sfDefaultShape')")
    ok("42 shape styles", E("()=>{let n=0;for(const k of ['Outline','Light','Solid','Border','Soft','Intense'])for(const c of ['Dark','Blue','Orange','Grey','Gold','Sky','Green']){sfFormat.style(sel,c,k);n++}return n}()" if False else "(()=>{let n=0;for(const k of ['Outline','Light','Solid','Border','Soft','Intense'])for(const c of ['Dark','Blue','Orange','Grey','Gold','Sky','Green']){sfFormat.style(sel,c,k);n++}return n})()") == 42)
    ok("every text shape", E("(()=>{addfx('<div class=\"fx\" contenteditable=\"true\" style=\"left:60px;top:300px\"><p>Bend this</p></div>');return sfTyping.warps.filter(w=>{sfTyping.warp(sel,w);return sel.querySelectorAll('[data-wc]').length===9&&sel.textContent==='Bend this'}).length===sfTyping.warps.length&&(sfTyping.warp(sel,''),!sel.querySelector('[data-wc]'))})()"))
    ok("picture styles", E("p=>{addfx('<div class=\"fx\" style=\"left:0;top:0;width:90px;height:60px\"><img src=\"'+p+'\"></div>');return sfFormat.pictureStyles.every(k=>{sfFormat.picture(sel,k);return sel.dataset.pst===k})&&sfFormat.pictureStyles.length}", "data:image/png;base64," + base64.b64encode(PNG).decode()) >= 20)

    def typed(s, html="<br>"):
        t.blank(BOX % (60, 60, 700, 200, "font-size:20px", "")); g.click("#frame .fx"); E("()=>{const p=document.querySelector('#frame .fx');p.innerHTML='<p><br></p>';p.focus();getSelection().setPosition(p.firstChild,0)}"); g.keyboard.type(s); g.wait_for_timeout(60); return E("document.querySelector('#frame .fx').innerHTML").replace("\xa0", " ").replace("&nbsp;", " ").replace(' data-sfid="' + E("(document.querySelector('#frame .fx p')||{dataset:{}}).dataset.sfid||''") + '"', '')
    x = typed('teh cat said "hi" to HEllo on monday. next (c) 1/2 don\'t '); ok("AutoCorrect", x == '<p>The cat said “hi” to Hello on Monday. Next © ½ don’t </p>', x)
    x = typed("* one"); ok("automatic bullets", "<ul" in x and "one" in x and "*" not in x, x); x = typed("1. one"); ok("automatic numbers", "<ol" in x, x); x = typed("see www.example.com now"); ok("web address becomes a link", 'href="https://www.example.com' in x and "now" in x and "now</a>" not in x, x)
    x = typed("the 2nd one"); ok("superscript ordinals", "<sup>nd</sup>" in x and x.endswith(" one</p>"), x)
    typed("Align me"); g.keyboard.press("Meta+e"); a = E("document.querySelector('#frame .fx').innerHTML"); g.keyboard.press("Meta+r"); b = E("document.querySelector('#frame .fx').innerHTML"); ok("align shortcuts", "center" in a and "right" in b, (a, b))
    g.keyboard.press("Meta+a"); g.keyboard.press("Shift+F3"); a = E("document.querySelector('#frame .fx').textContent"); g.keyboard.press("Shift+F3"); ok("change case shortcut", a != E("document.querySelector('#frame .fx').textContent") and a.lower() == "align me", a)
    f0 = E("parseFloat(getComputedStyle(getSelection().anchorNode.parentElement).fontSize)"); g.keyboard.press("Meta+]"); ok("bigger text shortcut", E("parseFloat(getComputedStyle(getSelection().anchorNode.nodeType===3?getSelection().anchorNode.parentElement:getSelection().anchorNode.firstElementChild||getSelection().anchorNode).fontSize)") > f0 or "font-size: 22px" in E("document.querySelector('#frame .fx').innerHTML"), E("document.querySelector('#frame .fx').innerHTML"))
    t.blank("".join(BOX % (60 + i * 200, 80, 150, 90, "background:#ddd", f"B{i}") for i in range(3)), 3); E("()=>{document.activeElement.blur();pick(document.querySelectorAll('#frame .fx')[0])}"); g.keyboard.press("Tab"); ok("Tab selects the next object", E("sel.textContent") == "B1", E("sel&&sel.textContent")); g.keyboard.press("F2"); ok("F2 edits text", E("document.activeElement.isContentEditable&&getSelection().toString().trim()==='B1'"))
    E("()=>{document.activeElement.blur();deselect()}"); g.keyboard.press("End"); a = E("cur"); g.keyboard.press("Home"); ok("Home and End change slide", a == 2 and E("cur") == 0, a); g.keyboard.press("Meta+Shift+m"); ok("new slide shortcut", E("deck.slides.length") == 4, E("deck.slides.length"))
    # white slides
    t.blank('<div class="s" style="background:linear-gradient(#001,#113);color:#fff"><h1>Dark</h1></div>', 2); E("()=>{deck.theme='ocean';deck.slides[1].th='ink';render()}"); t.click("sfp_white"); g.click("#sfp_white_d [data-a=all]"); g.wait_for_timeout(100)
    ok("all slides white", E("(()=>[0,1].every(i=>{go(i);const s=document.querySelector('#frame .slide'),b=getComputedStyle(s).backgroundColor,t=s.querySelector('.s');return b==='rgb(255, 255, 255)'&&(!t||!/gradient/.test(getComputedStyle(t).backgroundImage))}))()"), E("[deck.theme,deck.slides.map(s=>[s.th,s.h.slice(0,120)])]"))
    ok("new decks and slides are white", E("(()=>{deck=sfJson.fromOutline({slides:[{title:'a'}]});cur=0;render();return getComputedStyle(document.querySelector('#frame .slide')).backgroundColor==='rgb(255, 255, 255)'})()"))
    # drawn table
    t.blank("<div class='s'></div>"); r = E("(()=>{const r=document.querySelector('#frame .slide').getBoundingClientRect();return [r.left,r.top,r.width/960]})()"); at = lambda x, y: (r[0] + x * r[2], r[1] + y * r[2])

    def drag(a, b): g.mouse.move(*at(*a)); g.mouse.down(); g.mouse.move(*at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)); g.mouse.move(*at(*b)); g.mouse.up(); g.wait_for_timeout(80)
    t.click("sfp_dtab"); drag((100, 100), (700, 400)); drag((400, 120), (400, 380)); drag((120, 250), (380, 250)); m = E("[...document.querySelectorAll('#frame table tr')].map(r=>[...r.cells].map(c=>c.rowSpan+'x'+c.colSpan))"); ok("draw table", m == [["1x1", "2x1"], ["1x1"]], m)
    t.click("sfp_etab"); c = E("(()=>{const r=document.querySelector('#frame table tr').cells[0].getBoundingClientRect();return [r.left+r.width/2,r.bottom-1]})()"); g.mouse.click(*c); g.wait_for_timeout(80); m = E("[...document.querySelectorAll('#frame table tr')].map(r=>[...r.cells].map(c=>c.rowSpan+'x'+c.colSpan))"); ok("table eraser", sum(len(x) for x in m) == 2, m); g.keyboard.press("Escape")
    # log axis and chart build
    E("()=>{addfx('<div class=\"fx\" style=\"left:60px;top:60px;width:480px;height:280px\"><div data-ct=\"bar\" data-l=\"A|B|C\" data-v=\"1|100|10000\" data-c=\"#ff0000|#00ff00|#0000ff\"><svg viewBox=\"0 0 480 280\"></svg></div></div>');sfChartDraw(sel.querySelector('[data-ct]'))}"); t.click("sfp_log"); H = E("[...sel.querySelectorAll('rect[data-pi]')].map(r=>+r.getAttribute('height'))"); ok("log axis", len(H) == 3 and abs((H[2] - H[1]) - (H[1] - H[0])) < .5, H); ok("chart build by category", E("sfChartBuild(sel,'cat').length") == 3)


def show(t):
    g, E, ok = t.g, t.E, t.ok; P = lambda: E("[pi,document.querySelector('#pres').classList.contains('on')]"); w = wav(6)
    t.blank("", 5); E("w=>{deck.slides[0].h+='<div class=\"fx\" style=\"left:60px;top:300px;width:300px;height:54px\"><audio src=\"'+w+'\" controls data-media=\\'{\"autoplay\":true,\"fi\":2,\"across\":1,\"rate\":1.5,\"marks\":[[1,\"a\"],[3,\"b\"]]}\\' data-cc=\\'[[0,5,\"Hello caption\"]]\\'></audio></div><div class=\"fx\" id=\"hov\" data-hov=\"slide:4\" data-tip=\"Go to four\" style=\"left:500px;top:300px;width:200px;height:80px;background:#ccc\">Hover</div>';deck.slides[2].h+='<div class=\"fx\" data-cam=\"mirror\" style=\"left:60px;top:300px;width:200px;height:120px\"></div>';render();play()}", w); g.wait_for_timeout(700)
    a = E("(()=>{const m=document.querySelector('#pres .slide audio');return [m.paused,m.volume,m.playbackRate,document.querySelector('.sfp-sub').textContent]})()"); ok("media fades in, speed, captions", a[0] is False and a[1] < .9 and a[2] == 1.5 and a[3] == "Hello caption", a)
    t0 = E("document.querySelector('#pres .slide audio').currentTime"); g.keyboard.press("Alt+End"); ok("jump to bookmark", E("document.querySelector('#pres .slide audio').currentTime") >= max(1, t0))
    g.keyboard.press("ArrowRight"); g.wait_for_timeout(250); a = E("(()=>{const m=document.querySelector('.sfp-keep audio');return m&&!m.paused})()"); g.keyboard.press("ArrowRight"); g.wait_for_timeout(500); ok("plays across slides, then stops", a and not E("!!document.querySelector('.sfp-keep audio')"), a)
    ok("camera on the slide", E("sfMediaPlus.camera()&&!!document.querySelector('#pres [data-cam] video').srcObject")); g.keyboard.press("Backspace"); g.wait_for_timeout(200); ok("Backspace goes back", P()[0] == 1, P()); ok("camera turns off", E("!sfMediaPlus.camera()"))
    g.keyboard.press("="); g.keyboard.press("="); a = E("document.querySelector('#pres>.slide').style.scale"); g.keyboard.press("Escape"); ok("zoom in and out", a == "2" and E("document.querySelector('#pres>.slide').style.scale") == "" and P()[1], (a, P()))
    g.keyboard.press(","); a = E("!!document.querySelector('#wsc')"); g.keyboard.press(","); ok("comma: white screen", a); g.keyboard.press("F1"); a = E("!!document.querySelector('#pres .sfp-help')"); g.keyboard.press("F1"); ok("F1 lists the keys", a and not E("!!document.querySelector('#pres .sfp-help')")); g.keyboard.press("a"); ok("A hides the pointer", E("document.querySelector('#pres').classList.contains('sfp-nocur')")); g.keyboard.press("a")
    g.keyboard.press("Home"); g.wait_for_timeout(300); b = E("(()=>{const r=document.querySelector('#pres [data-hov]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()"); E("()=>{window._t='';document.querySelector('#pres').addEventListener('mouseover',e=>{const x=document.querySelector('.sfp-tip');if(!x.hidden)window._t=x.textContent})}"); g.mouse.move(b[0], b[1] - 200); g.mouse.move(*b); g.wait_for_timeout(300); ok("mouse-over action and screen tip", P()[0] == 3 and E("window._t") == "Go to four", (P(), E("window._t")))
    g.keyboard.press("p"); g.mouse.move(400, 300); g.mouse.down(); g.mouse.move(600, 420, steps=6); g.mouse.up(); g.keyboard.press("p"); n = E("deck.slides[3].h.length"); g.keyboard.press("Escape"); g.wait_for_timeout(300); a = E("!!document.querySelector('#sfp_ink_d')")
    if a: g.click("#sfp_ink_d [data-a=ok]"); g.wait_for_timeout(100)
    ok("keeps pen marks", a and E("deck.slides[3].h.length") > n and "Pen marks" in E("deck.slides[3].h"), a)
    t.blank("", 3); t.click("sfp_hfb"); g.select_option("#h_d", "fixed"); g.fill("#h_t", "May 2030"); g.check("#h_n"); g.fill("#h_f", "10"); g.fill("#h_x", "Acme"); g.click("#sfp_hf [data-a=ok]"); x = E("[ft(0),ft(1)]"); ok("header and footer", x[0] == "" and all(v in x[1] for v in ("May 2030", "Acme", ">11<")), x); t.click("sfp_setup"); g.click("#sfp_setup_d [data-a=ok]"); ok("set up show keeps the footer", "May 2030" in E("ft(1)"))
    ok("caption files", E("sfMediaPlus.cues('WEBVTT\\n\\n00:01.000 --> 00:02.500\\nHi <b>you</b>\\n\\n2\\n00:00:03,000 --> 00:00:04,000\\nBye')") == [[1, 2.5, "Hi you"], [3, 4, "Bye"]])
    E("()=>pick(document.querySelector('#frame .slide h1,#frame .slide h2'))"); E("()=>{addfx('<div class=\"fx\" style=\"left:300px;top:200px;width:100px;height:60px;background:#ccc\"></div>')}"); t.click("sfp_zsel"); a = E("sel.getBoundingClientRect().width"); t.click("sfp_zsel"); ok("zoom to selection", a > 3 * E("sel.getBoundingClientRect().width"), a)
    t.click("sfp_tabs"); g.uncheck("[data-t0=Draw]"); E("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())"); ok("hide a ribbon tab", not g.is_visible("[role=tab][data-t=Draw]")); E("()=>{localStorage.removeItem('sfHiddenTabs')}")


PARTS = {"files": files, "edit": edit, "show": show}


def main():
    want = sys.argv[1:] or list(PARTS); out, errors = {}, []
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"])
        for k in want:
            c = b.new_context(viewport={"width": 1440, "height": 900}); c.add_init_script("HTMLElement.prototype.requestFullscreen=()=>Promise.resolve()"); g = c.new_page(); g.set_default_timeout(15000); g.on("pageerror", lambda e: errors.append(str(e)[:300])); g.on("dialog", lambda d: d.accept()); g.goto((ROOT / "index.html").as_uri()); g.wait_for_function("window.sfExports&&document.querySelector('#frame .slide')"); g.wait_for_timeout(900); t = Run(g)
            try: PARTS[k](t)
            except Exception as e: t.r[k + " finished"] = False; print("  stopped:", k, str(e)[:600])
            out.update(t.r); c.close()
        b.close()
    out["no page errors"] = not errors; print(json.dumps(out, indent=1)); print("errors:", errors[:6]); bad = [k for k, v in out.items() if v is not True]; print("FAILED: " + ", ".join(bad) if bad else f"All {len(out)} checks passed"); sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
