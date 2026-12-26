"""Editor checks added with the JSON, outline, start screen, export and theme work. Runs in about 15 seconds, offline."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DECK = """()=>{const o=sfJson.fromOutline({slides:[{title:'Plan',bullets:['One',{text:'Two',bullets:['Two a','Two b']},'Three']},{title:'Users',chart:{type:'bar',labels:['A','B'],values:[3,9]}},{title:'T',table:[['a','b'],['1','2']]}]},{chart:(t,l,v)=>sfChart(t,l,v,'width:100%;height:100%')});deck.slides=o.slides;deck.name='Check';cur=0;render()}"""
# text contrast of the open dialog; 4.5 is the WCAG AA limit for normal text
LOW = """()=>{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),px=k=>{c.clearRect(0,0,1,1);c.fillStyle='#000';c.fillStyle=k;c.fillRect(0,0,1,1);const d=c.getImageData(0,0,1,1).data;return[d[0],d[1],d[2],d[3]/255]},mix=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1),L=k=>{const f=k.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const D=[...document.querySelectorAll('dialog[open]')].pop(),out=[];for(const e of D.querySelectorAll('*')){if(e.closest('.slide,svg,option')||e.disabled||![...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim())||!e.offsetWidth)continue;let st=[],op=1;for(let q=e;q&&q!==document.body;q=q.parentElement){const s=getComputedStyle(q);op*=+s.opacity;const b=px(s.backgroundColor);if(b[3]){st.push(b);if(b[3]===1)break}}let bg=[255,255,255,1];st.reverse().forEach(b=>bg=mix(b,bg));const f=px(getComputedStyle(e).color);f[3]*=op;const a=L(mix(f,bg)),b=L(bg),k=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(k<4.4)out.push(k.toFixed(1)+' '+e.textContent.trim().slice(0,30))}return out}"""


def main():
    ok, errors = {}, []
    with sync_playwright() as p:
        b = p.chromium.launch(); c = b.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        c.add_init_script("delete window.showSaveFilePicker"); c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(("file:", "data:", "blob:")) else r.abort())
        g = c.new_page(); g.on("pageerror", lambda e: errors.append(str(e))); g.on("dialog", lambda d: d.accept())
        g.goto((ROOT / "index.html").as_uri()); g.wait_for_selector("#frame .sfs-g button"); E = g.evaluate

        g.locator("#frame .sfs-g button").nth(2).click()
        ok["start_template"] = E("/Product name/.test(deck.slides[0].h) && !document.querySelector('#frame .sfempty')")
        E(DECK)

        # outline view
        ok["outline_reads_nesting"] = E("sfViewsPro.extractSlideOutline(deck.slides[0].h).bulletsText") == "One\nTwo\n  Two a\n  Two b\nThree"
        ok["outline_skips_chart_and_table"] = E("[1,2].every(i=>sfViewsPro.extractSlideOutline(deck.slides[i].h).bulletsText==='')")
        ok["title_edit_keeps_body"] = E("()=>{const f=i=>{const d=document.createElement('div');d.innerHTML=deck.slides[i].h;d.querySelector('h1,h2,h3').remove();return d.innerHTML};return [0,1,2].every(i=>{const a=f(i),t=sfViewsPro.extractSlideOutline(deck.slides[i].h).bulletsText;sfViewsPro.applyOutlineToSlide(i,'New '+i,t);return f(i)===a&&deck.slides[i].h.includes('New '+i)})}")
        ok["outline_writes_nesting"] = E("()=>{sfViewsPro.applyOutlineToSlide(0,'P','A\\n  B\\n    C\\nD');return sfViewsPro.extractSlideOutline(deck.slides[0].h).bulletsText==='A\\n  B\\n    C\\nD'}")

        E(DECK); ok["json_outline_keeps_nesting"] = E("sfJson.toOutline(deck).slides[0].bullets") == ["One", {"text": "Two", "bullets": ["Two a", "Two b"]}, "Three"]

        # nothing is lost when a project is saved
        ok["save_keeps_everything"] = E("()=>{Object.assign(deck,{trSound:'chime',trDur:900,trDir:'left',customThemes:{x:1},somethingNew:{a:[1]}});const d=JSON.parse(JSON.stringify(sfDocV3.serialize(deck)));return d.trSound==='chime'&&d.trDur===900&&d.trDir==='left'&&d.customThemes.x===1&&d.somethingNew.a[0]===1&&d.slides.length===3}")

        # design check: readable text on a gradient and boxes beside short text are fine; real problems are still found
        E(DECK); E("()=>{deck.slides[0].h+='<div class=\"fx\" style=\"left:640px;top:200px;width:200px;height:90px;background:#1d4ed8;color:#fff\">Side box</div>';render()}")
        api = E("Object.keys(window).find(k=>window[k]&&window[k].scanSlide)")
        ok["no_false_alarms"] = E(f"window['{api}'].scanSlide(0).issues.filter(i=>/contrast|overlap/.test(i.type)).length") == 0
        E("()=>{deck.slides[0].h+='<div class=\"fx\" style=\"left:640px;top:220px;width:200px;height:90px;background:#1d4ed8;color:#1e40af\">Bad box</div>';render()}")
        ok["finds_real_problems"] = set(E(f"window['{api}'].scanSlide(0).issues.map(i=>i.type)")) >= {"contrast", "overlap"}

        # JSON window
        E(DECK); before = E("deck.slides.map(s=>s.h)"); E("sfJsonWindow.open()"); t = g.locator("#sf_json_dlg textarea")
        src = json.loads(t.input_value()); src["slides"][0]["title"] = "Renamed"; src["slides"].append({"title": "Extra", "steps": ["a", "b"]}); t.fill(json.dumps(src)); g.wait_for_timeout(250)
        g.click("#sf_json_dlg [data-a=apply]"); after = E("deck.slides.map(s=>s.h)")
        ok["json_applies"] = len(after) == 4 and "Renamed" in after[0]
        ok["json_keeps_untouched_slides"] = E("L=>L.map(h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerHTML})", after[1:3]) == E("L=>L.map(h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerHTML})", before[1:3])
        E("undo(-1)"); ok["json_undo"] = E("deck.slides.length") == 3 and "Renamed" not in E("deck.slides[0].h")
        E("sfJsonWindow.open()"); g.click('#sf_json_dlg [data-s="project"]'); p1 = json.loads(t.input_value()); ok["json_project_view"] = p1["app"] == "slidebeta" and len(p1["slides"]) == 3
        t.fill('{"slides":[\n {"title":"a",}\n {"title":"b"}]}'); g.wait_for_timeout(250); ok["json_error_line"] = "Line 3" in g.inner_text(".sfj-msg") and g.is_disabled("#sf_json_dlg [data-a=apply]")
        t.fill('{"slides":[{"title":"x","chart":{"type":"bar","labels":["a","b"],"values":[1]}},{"title":7}]}'); g.wait_for_timeout(250); g.locator(".sfj-e", has_text="Slide 2").click()
        ok["json_jumps_to_problem"] = E("()=>{const a=document.querySelector('#sf_json_dlg textarea');return a.selectionStart===a.value.lastIndexOf('7')}")
        t.fill('{"slides":[{"title":"<img src=x onerror=window.__bad=1>","bullets":["<script>window.__bad=1</script>"]}]}'); g.wait_for_timeout(250); g.click("#sf_json_dlg [data-a=apply]"); g.wait_for_timeout(200); ok["json_cannot_run_code"] = E("window.__bad") is None

        # exports
        E(DECK); svg = E("sfOfficeInterop.slideSvg(1)"); ok["svg_is_real_shapes"] = "<text" in svg and "<image" not in svg and E("s=>!new DOMParser().parseFromString(s,'image/svg+xml').querySelector('parsererror')", svg)
        pdf = E("async()=>{const b=await sfPdf.build();const t=await b.text();return [t.slice(0,5),(t.match(/\\/Type *\\/Page\\b/g)||[]).length]}"); ok["pdf_has_every_slide"] = pdf == ["%PDF-", 3]

        # the right-click menu stays inside the window
        E("()=>{deck.slides[0].h+='<div class=\"fx\" style=\"left:820px;top:440px;width:120px;height:80px;background:#333\">x</div>';render()}"); g.locator("#frame .fx").last.click(button="right"); g.wait_for_timeout(80)
        r = E("(()=>{const r=document.getElementById('sfq_cm').getBoundingClientRect();return [r.left,r.top,innerWidth-r.right,innerHeight-r.bottom]})()"); ok["menu_fits_window"] = min(r) >= 0; g.keyboard.press("Escape")

        # dialogs are readable in both themes
        bad = {}
        for theme in ("light", "dark"):
            E("t=>document.documentElement.dataset.theme=t", theme)
            for i in ("sfv_eq_btn", "sfv_intel_btn", "sfv_assets_btn", "sfv_recent_btn", "sfv_out_btn", "sfv_np_btn", "sf_powers_btn", "sf_custom_th_btn", "sfv_expre_btn", "farb", "outb", "sf_json_btn"):
                E("i=>document.getElementById(i).click()", i); g.wait_for_timeout(60); low = E(LOW)
                if low: bad[f"{theme} {i}"] = low[:3]
                E("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        ok["dialogs_readable"] = not bad
        ok["no_page_errors"] = not errors; b.close()
    print(json.dumps({**ok, **({"low": bad} if bad else {}), **({"errors": errors} if errors else {})}, indent=1))
    assert all(ok.values()), [k for k, v in ok.items() if not v]


if __name__ == "__main__":
    main()
