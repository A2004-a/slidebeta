"""Every item of every gallery, one at a time: themes, shapes, icons, diagrams, layouts, animations and transitions.
  python tests/verify_galleries.py            all parts at the same time
  python tests/verify_galleries.py shapes     one part: looks, shapes, diagrams, anim0-3, trans0-1
"""
import hashlib, io, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PARTS = ['anim0', 'anim1', 'anim2', 'anim3', 'trans0', 'trans1', 'looks', 'shapes', 'diagrams']
bad, count = [], [0]


def ok(name, good, detail=''):
    count[0] += 1
    if not good: bad.append(f'{name}: {str(detail)[:300]}')


def pic(sel): return hashlib.md5(pg.locator(sel).first.screenshot()).hexdigest()


def shot(): return Image.open(io.BytesIO(pg.locator('#pres .slide').first.screenshot())).convert('RGB')


def apart(a, b):
    """Share of pixels that clearly differ; soft edges drawn a little differently do not count."""
    if a.size != b.size: return 1
    d = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 48 else 0); return d.histogram()[255] / (a.size[0] * a.size[1])


LUM = """window.__c=(a,b)=>{const x=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),L=c=>{x.clearRect(0,0,1,1);x.fillStyle=c;x.fillRect(0,0,1,1);const d=[...x.getImageData(0,0,1,1).data].slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*d[0]+.7152*d[1]+.0722*d[2]},p=L(a),q=L(b);return (Math.max(p,q)+.05)/(Math.min(p,q)+.05)}"""


def looks(k, n):
    pg.evaluate(LUM)
    pg.evaluate("deck.slides=[{h:'<div class=\"s\"><h2 contenteditable=\"true\">Title</h2><ul><li contenteditable=\"true\">Point</li></ul></div>'}];cur=0;render()"); seen = {}
    for th in pg.evaluate("[...document.querySelector('#theme').options].map(o=>o.value).filter(v=>v&&v!=='custom')"):
        r = pg.evaluate("t=>{deck.theme=t;render();const s=document.querySelector('#frame .slide'),c=getComputedStyle(s),g=v=>c.getPropertyValue(v).trim(),T=e=>getComputedStyle(document.querySelector('#frame '+e)).color,B=g('--bg').match(/#[0-9a-f]{3,8}\\b|rgba?\\([^)]*\\)|^[a-z]+$/gi)||[],W=x=>Math.min(...B.map(b=>__c(x,b)));return {h:W(T('h2')),p:W(T('li')),ac:W(g('--ac')),bg:g('--bg')}}", th)
        ok(f'theme {th}: text is readable', r['h'] >= 3 and r['p'] >= 4.5, r); ok(f'theme {th}: accent shows', r['ac'] >= 1.8, r)
        h = pic('#frame'); ok(f'theme {th}: has its own look', h not in seen, 'same as ' + seen.get(h, '')); seen[h] = th
    pg.evaluate("deck.theme='white';render()")
    for i in pg.evaluate("sfV4.layouts.map(l=>l.id)") if pg.evaluate("!!(window.sfV4&&sfV4.layouts)") else []:
        r = pg.evaluate("""i=>{const l=sfV4.layouts.find(x=>x.id===i);deck.slides[0].h=l.build({title:'My title',sub:'Subtitle',bullets:['One','Two','Three','Four'],body:'Body',paras:['A','B'],left:['L'],right:['R'],imgs:[],img:'',quote:'Q'});render();return over()}""", i); ok(f'layout {i}: fits the slide', not r, r)


def shapes(k, n):
    seen = {}
    for name in pg.evaluate("Object.keys(sfShapeKit.list)"):
        r = pg.evaluate("n=>{deck.slides=[{h:'<div class=\"fx\" style=\"left:300px;top:150px;width:220px;height:200px;color:#1f5fd1\">'+sfShapeKit.svg(n)+'</div>'}];cur=0;render();const g=[...document.querySelectorAll('#frame .fx svg *')].filter(e=>e.getBBox).map(e=>e.getBBox());return [document.querySelectorAll('#frame .fx svg').length,Math.max(0,...g.map(b=>b.width)),Math.max(0,...g.map(b=>b.height)),/NaN|undefined/.test(deck.slides[0].h)]}", name)
        ok(f'shape {name}: is drawn', r[0] == 1 and r[1] + r[2] > 10 and not r[3], r); h = pic('#frame'); ok(f'shape {name}: differs from the others', h not in seen or {name, seen[h]} == {'Parallelogram', 'Flow: data'}, 'same as ' + seen.get(h, '')); seen[h] = name
    r = pg.evaluate("sfIconLibrary.map(([n,,d])=>{const h=document.createElementNS('http://www.w3.org/2000/svg','svg');h.setAttribute('viewBox','0 0 24 24');h.innerHTML=d;document.body.append(h);const b=h.getBBox();h.remove();return [n,b.x,b.y,b.width,b.height]})")
    for i, x, y, w, h in r: ok(f'icon {i}: drawn inside its box', w + h > 8 and x > -1 and y > -1 and x + w < 25 and y + h < 25, (x, y, w, h))


def diagrams(k, n):
    for d in pg.evaluate("Object.keys(sfSmartArt.names)"):
        lim = pg.evaluate('d=>sfSmartArt.limits(d)', d)
        for m in range(lim['min'], lim['max'] + 1):
            r = pg.evaluate("""([d,m])=>{const t=['Plan the work','Build','Test everything','Ship','Learn','Repeat','Grow','Finish'].slice(0,m);deck.slides=[{h:'<div class="fx" data-sfid="d" style="left:60px;top:100px;width:840px">'+sfSmartArt.html(d,t)+'</div>'}];cur=0;render();const e=document.querySelector('#frame [data-sfid=d]');const x=e.textContent.replace(/\\s+/g,' ');return {h:Math.round(e.offsetHeight),miss:t.filter(q=>!x.includes(q)),bad:/NaN|undefined/.test(e.innerHTML),over:over()}}""", [d, m])
            ok(f'diagram {d} with {m} points: shows every point', not r['miss'] and not r['bad'], r); ok(f'diagram {d} with {m} points: fits the slide', not r['over'], (r['h'], r['over']))


OVER = """window.over=()=>{const f=document.querySelector('#frame .slide'),R=f.getBoundingClientRect(),k=R.width/960;return [...f.querySelectorAll('*')].filter(e=>!e.closest('svg')&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())).map(e=>{const g=document.createRange();g.selectNodeContents(e);const r=g.getBoundingClientRect();return [e.textContent.slice(0,20),(r.left-R.left)/k,(r.top-R.top)/k,(r.right-R.left)/k,(r.bottom-R.top)/k].map(v=>typeof v==='number'?Math.round(v):v)}).filter(q=>q[1]<-2||q[2]<-2||q[3]>962||q[4]>542)}"""
AT = """([sel,f])=>{const e=document.querySelector(sel),A=e?e.getAnimations({subtree:true}):[];let n=0;for(const a of A){const t=a.effect.getComputedTiming();if(!isFinite(t.duration))continue;n++;a.pause();const d=isFinite(t.activeDuration)?t.activeDuration:t.duration;a.currentTime=f>=1?t.delay+d-.01:t.delay+d*f}return n}"""


def anim(k, n):
    L = json.loads((ROOT / 'mcp-server/src/services/app-catalog.json').read_text())['animations'][k::n]
    pg.set_viewport_size({'width': 960, 'height': 600})
    for code, name, kind in L:
        pg.evaluate("""c=>{deck.slides=[{h:'<div class="s"></div><div class="fx" data-sfid="a" data-an="'+c+'"'+(c==='mpath'?' data-amp="0,0;200,60"':'')+' style="left:300px;top:200px;width:260px;height:120px;background:#1f5fd1;color:#fff;font-size:30px">Hello world</div>'}];cur=0;render();play()}""", code); pg.wait_for_timeout(200)
        frames = []
        for f in (.02, .3, .6, 1): c = pg.evaluate(AT, ['#pres .slide', f]); frames.append(pic('#pres'))
        ok(f'animation {name} ({code}): moves', c > 0 and len(set(frames)) > 1, (c, len(set(frames))))
        last = shot()
        r = pg.evaluate("()=>{const e=document.querySelector('#pres [data-sfid=a]')||document.querySelector('#pres [data-an]'),c=getComputedStyle(e),b=e.getBoundingClientRect();return [+c.opacity,c.visibility,b.width*b.height,c.clipPath,b.left<innerWidth&&b.right>0&&b.top<innerHeight&&b.bottom>0]}")
        gone = r[0] < .05 or r[1] == 'hidden' or r[2] < 20 or 'inset(100%' in r[3].replace('0px ', '') or not r[4]
        if kind in ('entrance', 'emphasis'): ok(f'animation {name} ({code}): the object stays visible', not gone, r)
        pg.evaluate("stop()")
        if kind == 'entrance': # at the end it has to look like the slide without animation
            pg.evaluate("document.querySelector('#frame [data-an]')?.removeAttribute('data-an');commit();play()"); pg.wait_for_timeout(200); pg.evaluate(AT, ['#pres .slide', 1]); d = apart(shot(), last); ok(f'animation {name} ({code}): ends where the slide was', d < .005, d); pg.evaluate("stop()")


def trans(k, n):
    L = json.loads((ROOT / 'mcp-server/src/services/app-catalog.json').read_text())['transitions'][k::n]
    pg.set_viewport_size({'width': 960, 'height': 600})
    for code, name in L:
        pg.evaluate("""c=>{deck.slides=[{h:'<div class="s"><h1>One</h1></div>'},{h:'<div class="s"><h1>Two</h1></div><div class="fx" style="left:500px;top:300px;width:200px;height:120px;background:#c2500f"></div>',tr:c}];cur=0;render();play()}""", code); pg.wait_for_timeout(40)
        pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(30); frames = []
        for f in (.05, .35, .7): c = pg.evaluate(AT, ['#pres', f]); frames.append(pic('#pres'))
        ok(f'transition {name} ({code}): moves', len(set(frames)) > 1, (c, len(set(frames))))
        pg.evaluate("document.querySelector('#pres').getAnimations({subtree:true}).forEach(a=>{try{a.finish()}catch(e){a.cancel()}})"); pg.wait_for_timeout(60); end = pg.evaluate("document.querySelector('#pres .slide').innerText.trim()")
        a = shot()
        for _ in range(12): # pieces of the old slide are cleared away a moment later
            pg.wait_for_timeout(200); b = shot()
            if not apart(a, b) and _ > 3: break
            a = b
        pg.evaluate("stop();deck.slides[1].tr='none';go(1);play()"); pg.wait_for_timeout(40); ok(f'transition {name} ({code}): ends on the next slide', 'Two' in end and apart(shot(), a) < .002, (end, apart(shot(), a))); pg.evaluate("stop()")


def main(part):
    global pg
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1300, 'height': 850}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto((ROOT / 'index.html').as_uri()); pg.wait_for_timeout(1500); pg.evaluate("Element.prototype.requestFullscreen=async()=>{}"); pg.evaluate(OVER)
        name = part.rstrip('0123456789'); n = sum(x.startswith(name) for x in PARTS); globals()[name](int(part[len(name):] or 0), n); b.close()
    ok('no errors in the page', not errs, errs[:3]); print(f'{part}: {count[0]} checks, {len(bad)} failed'); [print('  ✗', x) for x in bad]; return 1 if bad else 0


if __name__ == '__main__':
    if len(sys.argv) > 1: sys.exit(max(main(p) for p in sys.argv[1:]))
    with ThreadPoolExecutor(5) as pool: codes = list(pool.map(lambda p: subprocess.run([sys.executable, '-u', __file__, p]).returncode, PARTS))
    sys.exit(1 if any(codes) else 0)
