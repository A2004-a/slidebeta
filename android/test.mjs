/* Drives the installed debug app on a connected device or emulator: node android/test.mjs <folder for pictures> */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const APP = 'io.github.a2004a.slidebeta', OUT = process.argv[2] || '.', bad = []; let n = 0;
const adb = (...a) => execFileSync('adb', a, { encoding: 'utf8', maxBuffer: 5e7 }), sh = (c) => adb('shell', c), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const check = (name, ok, d) => { n++; if (!ok) bad.push(name); console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ': ' + JSON.stringify(d === undefined ? ok : d).slice(0, 400))); };
const shot = (f) => fs.writeFileSync(`${OUT}/${f}.png`, execFileSync('adb', ['exec-out', 'screencap', '-p'], { maxBuffer: 5e7 }));
const until = async (f, s = 20) => { for (let i = 0; i < s * 2; i++) { try { const v = await f(); if (v) return v; } catch { /* not yet */ } await sleep(500); } return null; };
async function attach() {
  const pid = await until(() => sh(`pidof ${APP}`).trim()); adb('forward', 'tcp:9333', `localabstract:webview_devtools_remote_${pid}`);
  const t = await until(async () => (await (await fetch('http://127.0.0.1:9333/json')).json()).find((x) => /index\.html/.test(x.url)), 40);
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; }); let id = 0; const wait = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (wait[m.id]) wait[m.id](m); };
  const js = (code, ms = 30000) => new Promise((ok, no) => { const k = ++id; wait[k] = (m) => m.result?.exceptionDetails ? no(new Error(m.result.exceptionDetails.exception?.description || 'error')) : ok(m.result?.result?.value); setTimeout(() => no(new Error('no answer: ' + code.slice(0, 60))), ms); ws.send(JSON.stringify({ id: k, method: 'Runtime.evaluate', params: { expression: code, awaitPromise: true, returnByValue: true, userGesture: true } })); });
  await until(() => js('!!(window.sfFiles&&window.sfNative&&document.querySelector("#play"))')); await sleep(1500); return js;
}
/* presses a button of Android's own file window */
const press = (re) => until(() => { sh('uiautomator dump /sdcard/ui.xml'); const m = [...sh('cat /sdcard/ui.xml').matchAll(/text="([^"]*)"[^>]*?content-desc="([^"]*)"[^>]*?bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/g)].find((x) => re.test(x[1]) || re.test(x[2])); if (!m) return false; sh(`input tap ${(+m[3] + +m[5]) / 2 | 0} ${(+m[4] + +m[6]) / 2 | 0}`); return true; });

sh('rm -rf /sdcard/Download/*'); adb('logcat', '-c'); sh(`am start -W -n ${APP}/.MainActivity`);
let js = await attach();
check('runs as the app', await js('location.origin==="https://appassets.androidplatform.net"&&sfNative.app==="android"'));
await js(`window.__e=[];addEventListener('error',e=>__e.push(e.message));deck={name:'Phone Test',theme:'white',slides:[1,2,3].map(i=>({h:'<div class="s"><h2>Slide '+i+'</h2><ul><li>One</li></ul></div>',n:'note '+i}))};cur=0;render();1`); await sleep(800); shot('android-editor');
const w = await js(`JSON.stringify({w:innerWidth,sw:document.documentElement.scrollWidth,f:document.querySelector('#frame').getBoundingClientRect().toJSON()})`).then(JSON.parse);
check('fits the screen', w.sw <= w.w + 1 && w.f.width > w.w * 0.6 && w.f.right <= w.w + 2, w);

js('sfFiles.save(false).then(v=>{window.__s=v})').catch(() => {}); check('Android asks where to save', await press(/^save$/i)); check('saves', await until(() => js('window.__s===true')));
const saved = await until(() => sh('ls /sdcard/Download').trim()); check('the project keeps its name', /^Phone Test\.slidebeta$/m.test(saved || ''), saved); check('the project is whole', JSON.parse(sh("cat '/sdcard/Download/Phone Test.slidebeta'")).slides.length === 3);
await js('deck.slides.pop();render();1'); await js('sfFiles.save(false)'); check('saves again without asking', JSON.parse(sh("cat '/sdcard/Download/Phone Test.slidebeta'")).slides.length === 2);
await js('exportPptx();1'); check('exports PowerPoint', await press(/^save$/i)); const f = await until(() => sh('ls /sdcard/Download').split('\n').find((x) => x.endsWith('.pptx'))); await sleep(1500);
adb('pull', `/sdcard/Download/${f}`, `${OUT}/phone.pptx`); const b = fs.readFileSync(`${OUT}/phone.pptx`); check('the PowerPoint file is whole', b.subarray(0, 2).toString() === 'PK' && b.includes('[Content_Types].xml') && b.subarray(-22, -18).toString('hex') === '504b0506', b.length);
const blocked = await js(`Promise.all(['http://example.com/a.png','https://127.0.0.1/a.png','https://nas.local/a.png'].map(u=>sfNative.fetchImage(u).then(()=>'open',e=>e.message))).then(a=>a.join())`); check('refuses addresses on this device and network', blocked.split(',').every((x) => /blocked/.test(x)), blocked);

sh('settings put secure immersive_mode_confirmations confirmed'); /* Android's own one-time tip would take the first Back */
await js('play();1'); let g; const good = await until(async () => { g = JSON.parse(await js('JSON.stringify((()=>{const s=document.querySelector("#pres .slide").getBoundingClientRect();return{on:document.querySelector("#pres").classList.contains("on"),w:innerWidth,h:innerHeight,x:s.x,y:s.y,sw:s.width,sh:s.height}})())')); return g.on && g.w > g.h && Math.abs(g.sh - g.h) < 3 && Math.abs(g.x * 2 + g.sw - g.w) < 3; }, 10); await sleep(2500); shot('android-show');
check('presents full screen, turned and centred', good, g);
sh('input keyevent 4'); await sleep(2000); check('Back leaves the show', await js('!document.querySelector("#pres").classList.contains("on")')); check('and stays in the app', sh('dumpsys window | grep mCurrentFocus').includes(APP));
await js('sfSearch.open();1'); await sleep(600); sh('input keyevent 4'); await sleep(600); check('Back closes the search window', await js('document.querySelector("#sfhub").hidden'));
await js('document.querySelector("#sfm_agent").click();1'); await sleep(600); const had = await js('document.querySelector("#sf_mcp_dlg").open'); sh('input keyevent 4'); await sleep(600); check('Back closes a dialog', had && !await js('document.querySelector("#sf_mcp_dlg").open'), had);
check('counts no visits', await js('dataLayer.length===0&&!document.querySelector("script[src*=googletagmanager]")&&!performance.getEntriesByType("resource").some(x=>/google/.test(x.name))'));
check('no page errors', await js('__e.join("|")') === '', await js('__e.join("|")'));

await js("deck.name='Typed last';render();1"); sh('input keyevent 3'); await sleep(2500); sh(`am force-stop ${APP}`); sh(`am start -W -n ${APP}/.MainActivity`); js = await attach();
check('leaving keeps the last change', await js('deck.name') === 'Typed last', await js('deck.name'));
const crash = adb('logcat', '-d', '-b', 'crash'); check('no crashes', !crash.includes(APP), crash);
console.log(`${n - bad.length} / ${n} Android checks passed`); process.exit(bad.length ? 1 : 0);
