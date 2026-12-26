/* Runs inside the real Mac app (see run.sh). Returns one JSON object; every value under "ok" must be true. */
const ok = {}, info = {}, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms) => { const t = performance.now(); while (performance.now() - t < ms) { if (f()) return true; await wait(50); } return false; };
info.load = Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd);
ok.native = !!window.sfNative && document.documentElement.classList.contains('sf-mac');
ok.modern = document.body.classList.contains('sf-modern') && !!document.querySelector('#sf_rb .hero svg');
const mk = (i) => ({ h: `<div class="s"><h2>Result ${i}</h2><ul><li>Growth</li><li>Cost</li></ul></div><div class="fx" style="left:560px;top:180px;width:300px;height:190px;background:#e11111"></div>`, n: 'note ' + i });
deck = { name: 'Mac Test', theme: 'ocean', slides: Array.from({ length: 30 }, (_, i) => mk(i)), master: { font: 'Georgia' }, sec: [{ n: 'Intro', i: 0 }] }; cur = 0; render();

/* slide pictures must fill the whole frame (WebKit used to draw them at half size) */
const shot = await sfShot(deck.slides[0].h, deck.theme, 0, true, false), im = new Image(); im.src = URL.createObjectURL(new Blob([shot.png], { type: 'image/png' })); await im.decode();
const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
const px = (a, b) => [...x.getImageData(a, b, 1, 1).data]; info.px = [px(1300, 500), px(1900, 1060)];
ok.exportFullSize = px(1300, 500)[0] > 200 && px(1300, 500)[3] === 255 && px(1900, 1060)[3] === 255;

/* smoothness */
const frames = async (n, step) => { const a = []; let l = performance.now(); for (let i = 0; i < n; i++) { step(i); await new Promise(requestAnimationFrame); const t = performance.now(); a.push(t - l); l = t; } a.sort((p, q) => p - q); return { p50: +a[n >> 1].toFixed(1), p95: +a[Math.floor(n * 0.95)].toFixed(1), max: +a[n - 1].toFixed(1) }; };
info.idle = await frames(40, () => {});
info.nav = await frames(28, (i) => go(i + 1));
ok.navSmooth = info.nav.p95 < 34;

/* files */
ok.save = await sfFiles.save(false);
ok.restore = false;
const askReal = window.confirm; window.confirm = () => true; /* answers "replace the current deck?" */
await document.getElementById('pf').onchange({ target: { files: [new File([JSON.stringify(sfDocV3.serialize(deck))], 'a.slidebeta')], value: '' } });
window.confirm = askReal;
ok.restore = !!deck.master && deck.master.font === 'Georgia' && deck.sec && deck.sec.length === 1 && deck.slides.length === 30;
deck.slides.length = 3; cur = 0; render();
await exportPptx(); await wait(900);

/* printing: slides.pdf from the Print button, notes.pdf from Notes & handouts (run.sh checks both) */
document.getElementById('pdf').click(); await wait(3000);
document.getElementById('sfnp').click();
await until(() => [...document.querySelectorAll('dialog[open] button')].some((b) => /Notes pages/.test(b.textContent)), 3000);
[...document.querySelectorAll('dialog[open] button')].find((b) => /Notes pages/.test(b.textContent)).click(); await wait(500);
[...document.querySelectorAll('dialog[open] button')].filter((b) => /^(ok|print|choose|continue|next)$/i.test(b.textContent.trim())).forEach((b) => b.click()); await wait(3000);

/* search, icon insert */
sfSearch.open('icons', 'rocket');
ok.searchIcons = await until(() => sfSearch.state().count > 20, 9000);
if (ok.searchIcons) { sfSearch.choose(0); await sfSearch.place('add'); ok.iconAdded = /<svg/.test(deck.slides[0].h); }
sfSearch.open('papers', 'graphene');
ok.searchArxiv = await until(() => sfSearch.state().results.some((r) => r.sid === 'arxiv'), 12000);
sfSearch.close();

/* presenter pop-up is a real window */
const w = window.open('', 'sfpv', 'width=600,height=400'); ok.popup = !!w; if (w) { w.document.write('<p>x</p>'); ok.popupWritable = w.document.body.textContent === 'x'; w.close(); }
/* video */
deck.slides.length = 2; render();
const v = await sfOfficeInterop.exportWebmVideo({ secPerSlide: 0.6 }); info.video = [v.type, v.size]; ok.video = /mp4/.test(v.type) && v.size > 20000;
await wait(900);
/* PowerPoint-parity features that depend on this web view */
const v4 = await sfOfficeInterop.exportWebmVideo({ secPerSlide: 0.4, width: 3840 }), vd = document.createElement('video'); vd.src = URL.createObjectURL(v4); await new Promise((r) => { vd.onloadedmetadata = vd.onerror = r; setTimeout(r, 5000); }); info.video4k = [v4.type, v4.size, vd.videoWidth]; ok.video4k = vd.videoWidth === 3840;
await wait(600);
const locked = await sfProtect.lock('{"a":1}', 'secret1'); ok.password = !/"a":1/.test(locked) && await sfProtect.unlock(JSON.parse(locked), 'secret1') === '{"a":1}';
ok.speech = !!(window.SpeechRecognition || window.webkitSpeechRecognition); ok.screenshotReady = typeof sfNative.screenshot === 'function';
const gif = await sfFilesPlus.gif({ width: 480, secs: 1 }); ok.gif = gif.type === 'image/gif' && gif.size > 1000;
deck.slides[1].tr = 'pcube'; deck.slides[1].trDur = 0.3; go(0); await sfTrans.preview('pcurl'); ok.transitions = !document.querySelector('.sfp-stage');
ok.thesaurus = await sfNative.fetchText('https://api.datamuse.com/words?rel_syn=fast&max=3').then((t) => JSON.parse(t).length > 0, () => false);
ok.translate = await sfNative.fetchText('https://api.mymemory.translated.net/get?q=hello&langpair=en|es').then((t) => +JSON.parse(t).responseStatus === 200, () => false);
/* opening and writing Office files, masks, camera and typing fixes in this web view */
{
deck = sfJson.fromOutline({ theme: 'white', slides: [{ title: 'One', bullets: ['a', 'b'] }, { title: 'Two' }] }); cur = 0; deck.slides[0].h += '<div class="fx" data-an="wp" data-as="click" style="left:500px;top:300px;width:200px;height:80px;background:#26c"><p>Wipe</p></div>'; render();
const wd = await sfExports.docx('side'); ok.word = wd.size > 5000;
const px = await new Promise((r, no) => { sfPx.quiet = 1; addEventListener('sf:pptx-ready', (e) => { setTimeout(() => { sfPx.quiet = 0; }, 0); r(e.detail); }, { once: true }); exportPptx().catch(no); });
deck.slides = [{ h: '' }]; cur = 0; const im = await sfOfficeInterop.importPptxExternal(new File([px], 'Back.pptx')); document.querySelectorAll('dialog[open]').forEach((d) => d.close()); ok.powerpointBack = im.slides === 2 && deck.slides.some((x) => /data-an=/.test(x.h));
addfx('<div class="fx" style="left:10px;top:10px;width:100px;height:60px;background:#26c"></div>'); sfFormat.effects(sel, { se: 10 }); ok.softEdges = /gradient/.test(getComputedStyle(sel).maskImage || getComputedStyle(sel).webkitMaskImage);
sfTyping.warp((addfx('<div class="fx" contenteditable="true" style="left:10px;top:200px"><p>Bend</p></div>'), sel), 'Wave'); ok.textShape = sel.querySelectorAll('[data-wc]').length === 4; ok.cameraReady = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}
/* agents: the app starts its bundled server, connects over the loopback address, and stops it again */
ok.agentsOff = sfMcpBridge.getStatus().phase === 'off';
await sfMcpBridge.connect('', { start: true });
const ag = sfMcpBridge.getStatus(); info.agents = [ag.phase, ag.url, ag.lastStatus && ag.lastStatus.toolsCount];
ok.agentsOn = ag.phase === 'on' && ag.lastStatus.toolsCount >= 127;
if (ok.agentsOn) {
  const t = await (await fetch(ag.url + '/api/mcp/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"agent":"codex","transport":"stdio"}' })).json(); info.agentTest = t; ok.agentAnswers = t.toolsCount > 30;
  sfMcpBridge.disconnect(); await wait(900); ok.agentsStop = await fetch(ag.url + '/api/mcp/ping').then(() => false, () => true);
}
ok.noErrors = !(window.__errs || []).length; info.errs = window.__errs;
go(0); await wait(300);
return JSON.stringify({ ok, info, failed: Object.keys(ok).filter((k) => !ok[k]) }, null, 1);
