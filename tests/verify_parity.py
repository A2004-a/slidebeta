"""PowerPoint-parity features: every new command, transition, chart, show option and file type. Offline; web services are answered by fixtures."""
import json, struct, sys, threading, zipfile
import xml.etree.ElementTree as ET
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def fixture(route):
    u = route.request.url
    if "127.0.0.1" in u or u.startswith(("data:", "blob:")):
        return route.continue_()
    q = parse_qs(urlparse(u).query)
    if "datamuse" in u:
        body = [{"word": "rapid"}, {"word": "speedy"}] if "rel_syn" in u else []
    elif "mymemory" in u:
        body = {"responseStatus": 200, "responseData": {"translatedText": "ES:" + q["q"][0]}}
    else:
        return route.abort()
    route.fulfill(status=200, headers={"access-control-allow-origin": "*"}, content_type="application/json", body=json.dumps(body))


DECK = """()=>{deck=sfJson.fromOutline({theme:'white',slides:[{title:'Quarterly review',subtitle:'What changed'},{title:'Plan',bullets:['One','Two','Three']},{title:'Fast growth',bullets:['Four']},{title:'End'}]});deck.name='Parity';cur=0;render();save()}"""
SHOW = "()=>[pi,document.querySelector('#pres').classList.contains('on')]"


def main():
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    r, errors = {}, []
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        ctx.add_init_script("""delete window.showSaveFilePicker; HTMLElement.prototype.requestFullscreen=()=>Promise.resolve();
            window.SpeechRecognition=window.webkitSpeechRecognition=function(){window.__sr=this;this.start=()=>{};this.stop=()=>{}};""")
        ctx.route("**/*", fixture)
        g = ctx.new_page()
        g.on("pageerror", lambda e: errors.append(str(e)[:300]))
        g.on("dialog", lambda d: d.accept())
        E = g.evaluate
        g.goto(f"http://127.0.0.1:{srv.server_port}/index.html")
        g.wait_for_function("window.sfFilesPlus&&document.querySelector('#frame .slide')")
        g.wait_for_timeout(900)

        def click(i):
            E("i=>document.getElementById(i).click()", i)

        def act(a="ok"):
            E("a=>{const d=[...document.querySelectorAll('dialog[open]')].pop();d.querySelector('[data-a='+a+']').click()}", a)

        def setv(sel, v):
            E("([s,v])=>{const e=document.querySelector(s);if(e.type==='checkbox')e.checked=v;else e.value=v}", [sel, v])

        r["white by default"] = E("deck.theme==='white'&&getComputedStyle(document.querySelector('#frame .slide')).backgroundColor==='rgb(255, 255, 255)'")
        E(DECK)
        r["Draw and Record tabs"] = E("[...document.querySelectorAll('[role=tab]')].map(t=>t.textContent.trim())").count("Draw") == 1 and E("sfRibbon.tabs.Record.length>=3&&sfRibbon.tabs.Draw.length>=4")

        # shapes, repeat, clipboard, 3D
        E("()=>{go(3);Object.keys(sfShapes.list||{}).length}")
        n = E("()=>document.querySelectorAll('#frame .fx').length")
        E("()=>{sfShapes.add('Heart')}")
        r["shape gallery"] = E("()=>document.querySelectorAll('#frame .fx').length") == n + 1
        r["3D model"] = E("""()=>{const m=sf3D.build('Torus');addfx('<div class="fx" style="left:60px;top:90px;width:300px;height:300px"><img alt="" style="width:100%;height:100%"></div>');sf3D.attrs(sel,m,{rx:.6,ry:.5,zoom:1,color:'#4f8ef7'});commit();return /data-m3=/.test(deck.slides[3].h)&&/data:image/.test(deck.slides[3].h)}""")

        # charts
        for k in ("treemap", "sunburst", "box", "stock"):
            E("()=>{deck.slides.push({h:'<div class=\"s\"></div>'});go(deck.slides.length-1)}")
            click("sfp_ch_" + k)
            r["chart " + k] = E("()=>{const s=document.querySelector('#frame .chart svg');return !!s&&s.innerHTML.length>500&&!/NaN|undefined/.test(s.innerHTML)}")

        # transitions: each one runs and leaves the slide clean
        E(DECK); E("()=>{deck.slides.forEach(s=>s.trDur=.25);go(0);play()}")
        bad, names = [], E("Object.keys(sfTrans.list)")
        for t in names:
            mid = E("async t=>{pi=0;deck.slides[0].tr='none';show();deck.slides[1].tr=t;pi=1;show();await new Promise(r=>setTimeout(r,60));const o=document.querySelector('.sfp-old .slide'),n=document.querySelector('#pres>.slide');return o?1:0}", t)
            g.wait_for_timeout(330)
            q = E("()=>{const s=document.querySelector('#pres>.slide');return [document.querySelectorAll('.sfp-old').length,s.style.clipPath,Math.round(s.getBoundingClientRect().width)]}")
            if not mid or q != [0, "", 1440]:
                bad.append([t, mid, q])
        r["35 transitions run and clean up"] = len(names) == 35 and not bad
        if bad: print("bad transitions", bad)
        r["old slide keeps its size"] = E("()=>{pi=0;show();deck.slides[1].tr='pdissolve';pi=1;show();return Math.round(document.querySelector('.sfp-old .slide').getBoundingClientRect().width)}") == 1440
        E("stop()")
        r["preview in the editor"] = E("async()=>{go(1);const p=sfTrans.preview('pcube'),on=!!document.querySelector('.sfp-stage');await p;return on&&!document.querySelector('.sfp-stage')}")

        # text by word, change colour afterwards
        E(DECK)
        r["text by word, then colour"] = E("""async()=>{go(1);const e=document.querySelector('#frame .fx,#frame .s h1,#frame .s h2');e.dataset.an='fd';e.dataset.ad='.2';e.dataset.atx='letter';e.dataset.atg='.02';e.dataset.aaf='dim:#ff0000';commit();play();await new Promise(r=>setTimeout(r,200));const w=[...document.querySelectorAll('#pres [data-atx]')][0];
            const m=[...document.querySelectorAll('#pres>.slide')][0];if(m._sfa&&m._sfa.pending())m._sfa.next();await new Promise(r=>setTimeout(r,900));const o=[w.querySelectorAll('span').length>=3,getComputedStyle(w).color==='rgb(255, 0, 0)',!/inline-block/.test(deck.slides[1].h)];stop();return o.every(Boolean)||o}""")

        # set up show: range, loop, kiosk
        E(DECK); click("sfp_setup"); setv("#su_f", 2); setv("#su_l", 3); setv("#su_r", True); act()
        E("()=>{go(0);play()}"); a = E(SHOW); E("()=>{pi++;show();pi++;show()}")
        r["show range and loop"] = a == [1, True] and E(SHOW) == [1, True]
        E("()=>{stop();deck.loop=false;go(1);play();pi=3;show()}")
        r["show ends after the range"] = E("()=>!document.querySelector('#pres').classList.contains('on')")
        E("()=>{deck.show={type:'kiosk',secs:.4};go(0);play()}"); g.mouse.click(1200, 450); g.keyboard.press("ArrowRight"); a = E("pi"); g.wait_for_timeout(600)
        r["kiosk ignores clicks and advances"] = a == 0 and E("pi") >= 1
        E("()=>{stop();delete deck.show}")

        # zoom goes in and comes back
        E(DECK)
        r["zoom in and back"] = E("""async()=>{deck.slides[2].zid='za';go(0);addfx('<div class="fx" data-zm="za" data-zend="za" data-goto="3" data-go="1" style="left:300px;top:200px;width:300px;height:170px;background:#ccc"></div>');commit();play();document.querySelector('#pres [data-zm]').click();const a=pi;pi++;show();const b=pi;stop();return [a,b].join()==='2,0'||[a,b]}""")
        E("()=>{deck.slides[3].zid='zb';go(0);const e=document.querySelector('#frame [data-zm]');e.dataset.zm=e.dataset.zend='zb';commit();play();document.querySelector('#pres [data-zm]').click()}")
        a = E("pi"); g.keyboard.press("ArrowRight"); r["zoom to the last slide comes back"] = [a] + E(SHOW) == [3, 0, True]; E("stop()")

        # captions
        click("sfp_caps"); act(); E("()=>play()"); g.wait_for_timeout(60)
        r["live captions"] = E("()=>{const x=[{0:{transcript:'hello world'}}];__sr.onresult({results:x});return document.querySelector('.sfp-cap').textContent==='hello world'}"); E("stop()"); click("sfp_caps")

        # drawing with the real mouse
        E(DECK); E("go(3)"); click("sfp_pen"); f = g.locator("#frame").bounding_box()
        def drag(pts):
            g.mouse.move(f["x"] + pts[0][0] * f["width"], f["y"] + pts[0][1] * f["height"]); g.mouse.down()
            for x, y in pts[1:]: g.mouse.move(f["x"] + x * f["width"], f["y"] + y * f["height"], steps=4)
            g.mouse.up()
        ink = "()=>(deck.slides[3].h.match(/data-ink=/g)||[]).length"
        drag([(.2, .7), (.3, .8), (.4, .7)]); drag([(.6, .7), (.7, .8), (.8, .7)]); r["pen"] = E(ink) == 2
        click("sfp_er"); drag([(.28, .72), (.31, .85)]); r["eraser"] = E(ink) == 1
        click("sfp_la"); drag([(.55, .6), (.85, .6), (.85, .9), (.55, .9), (.55, .6)]); r["lasso"] = E("()=>!!sel&&sel.dataset.ink==='pen'&&!sfDraw.mode()")
        r["ink to shape"] = E("""()=>{const L=[],c=(n,f)=>{const p=[];for(let i=0;i<=n;i++)p.push(f(i/n));return p},poly=q=>c(80,t=>{const k=t*q.length,i=Math.min(q.length-1,Math.floor(k)),a=q[i],b=q[(i+1)%q.length];return[a[0]+(b[0]-a[0])*(k-i),a[1]+(b[1]-a[1])*(k-i)]});
            const T={Line:c(20,t=>[100+200*t,100+3*Math.sin(t*3)]),Oval:c(60,t=>[300+90*Math.cos(t*6.28),250+60*Math.sin(t*6.28)]),Rectangle:poly([[100,100],[300,100],[300,220],[100,220]]),Triangle:poly([[200,100],[300,250],[100,250]]),Diamond:poly([[200,100],[300,200],[200,300],[100,200]])};
            for(const k in T){sfDraw.guess(T[k]);const e=document.querySelector('#frame .slide').lastElementChild;if(e.dataset.shape!==k)L.push(k+':'+e.dataset.shape);e.remove()}return L.length?L:true}""")

        # design, info
        E(DECK); click("sfp_var"); E("()=>document.querySelectorAll('dialog[open] [data-a=v]')[2].click()")
        r["variants"] = E("deck.theme==='custom'&&getComputedStyle(document.querySelector('#frame .slide')).backgroundColor!=='rgb(255, 255, 255)'")
        E(DECK); E("()=>{deck.num=true;deck.foot='Foot';go(1)}"); a = E("ft(cur)"); click("sfp_nobg"); r["hide background graphics"] = "Foot" in a and E("ft(cur)") == ""
        click("sfp_finalb"); a = E("document.querySelector('#frame').inert"); click("sfp_finalb"); r["mark as final"] = a is True and E("!document.querySelector('#frame').inert&&!deck.final")

        # words
        E(DECK); E("()=>{go(2);const t=document.createTreeWalker(document.querySelector('#frame .slide'),4);let n;while((n=t.nextNode()))if(/Fast/.test(n.nodeValue))break;const x=document.createRange(),i=n.nodeValue.indexOf('Fast');x.setStart(n,i);x.setEnd(n,i+4);const s=getSelection();s.removeAllRanges();s.addRange(x)}")
        g.wait_for_timeout(80); click("sfp_thes"); g.wait_for_timeout(400); act("use"); r["thesaurus"] = E("/Rapid growth/.test(deck.slides[2].h)")
        E(DECK); click("sfp_trans"); setv("#tl_w", "deck"); act(); g.wait_for_timeout(600); r["translate deck"] = E("/ES:Quarterly review/.test(deck.slides[0].h)&&/ES:One/.test(deck.slides[1].h)"); E("undo(-1)"); r["undo translate"] = E("!/ES:/.test(deck.slides[0].h)")

        # compare
        E(DECK); r["compare finds changes"] = E("()=>{const o=JSON.parse(JSON.stringify(deck));o.slides[1].h=o.slides[1].h.replace('One','Uno');o.slides.push({h:'<h1>Brand new page here</h1>'});sfReviewPlus.compare(o,'x');return document.querySelectorAll('#sfp_cmp .sfp-cmp').length}") == 2
        act("all"); act("ok"); r["compare takes them"] = E("deck.slides.length===5&&/Uno/.test(deck.slides[1].h)&&/Brand new/.test(deck.slides[4].h)")

        # password
        r["password round trip"] = E("async()=>{const t=JSON.stringify(deck),x=await sfProtect.lock(t,'secret1');let w=0;try{await sfProtect.unlock(JSON.parse(x),'nope')}catch(e){w=1}return !x.includes('Brand new')&&w===1&&await sfProtect.unlock(JSON.parse(x),'secret1')===t}")

        # PowerPoint files
        E(DECK); E("""()=>{deck.meta={title:'A & B',author:'Test <x>'};deck.loop=true;const N=Object.keys(sfTrans.list);while(deck.slides.length<N.length+8)deck.slides.push({h:'<h1>Slide</h1>'});N.concat(['mo','tpush','tsplit','trev','fd']).forEach((k,i)=>deck.slides[i].tr=k);go(0)}""")
        def files(i):
            with g.expect_download(timeout=90000) as d: click(i)
            return d.value.suggested_filename, zipfile.ZipFile(BytesIO(Path(d.value.path()).read_bytes()))
        for i, ext, kind in (("sfp_ppsx", ".ppsx", "slideshow"), ("sfp_potx", ".potx", "template")):
            name, z = files(i); ok = name.endswith(ext) and ("presentationml." + kind + ".main+xml") in z.read("[Content_Types].xml").decode()
            for n in z.namelist():
                if n.endswith((".xml", ".rels")): ET.fromstring(z.read(n))
            r[ext] = ok
        x = [z.read(f"ppt/slides/slide{i}.xml").decode() for i in range(1, 41)]
        r["transitions in PowerPoint files"] = "p14:prism" in x[2] and 'prst="pageCurlDouble"' in x[0] and "p159:morph" in x[35] and all("<p:transition" in s for s in x) and all(s.index("<p:transition") > s.index("</p:cSld>") for s in x)
        r["file properties"] = "A &amp; B" in z.read("docProps/core.xml").decode() and 'loop="1"' in z.read("ppt/presProps.xml").decode()

        # GIF
        E(DECK); d = bytes(E("async()=>[...new Uint8Array(await (await sfFilesPlus.gif({width:480,secs:1})).arrayBuffer())]"))
        r["animated GIF"] = d[:6] == b"GIF89a" and struct.unpack("<HH", d[6:10]) == (480, 270) and d.count(b"\x21\xf9\x04") == 4
        try:
            from PIL import Image
            im = Image.open(BytesIO(d)); im.seek(3); im.load(); r["GIF decodes"] = im.n_frames == 4 and im.convert("RGB").getpixel((5, 5)) == (255, 255, 255)
        except ImportError: print("Pillow is not installed: GIF decoding was not checked")

        # every command opens without an exception
        E(DECK); before = len(errors)
        for i in E("[...document.querySelectorAll('#tools button[id^=sfp_]')].map(b=>b.id)"):
            if i in ("sfp_cmpb", "sfp_shot", "sfp_ppsx", "sfp_potx", "sfp_4k", "sfp_saveobj", "sfp_dict"): continue
            click(i); g.wait_for_timeout(30); E("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        r["all commands open"] = len(errors) == before
        b.close()
    srv.shutdown()
    r["no page errors"] = not errors
    print(json.dumps(r, indent=1)); print("errors:", errors[:6])
    bad = [k for k, v in r.items() if v is not True]
    print("FAILED: " + ", ".join(bad) if bad else f"All {len(r)} checks passed"); sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
