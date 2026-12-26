/* Drives the real app: node test.js [path to the installed or unpacked program]. Uses throwaway storage. */
const { _electron } = require('playwright-core');
const { spawn } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const exe = process.argv[2], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-')), OUT = process.env.OUT || tmp;
const env = { ...process.env, SLIDEBETA_MCP_STATE_DIR: path.join(tmp, 'state'), SLIDEBETA_MCP_DATA_DIR: path.join(tmp, 'data') };
const bad = []; let n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad.push(name); console.log((ok ? 'ok   ' : 'FAIL ') + name + (ok ? '' : ': ' + JSON.stringify(detail === undefined ? ok : detail).slice(0, 400))); };
const start = (...files) => _electron.launch({ executablePath: exe || require('electron'), args: [...(exe ? [] : [__dirname]), `--user-data-dir=${path.join(tmp, 'user')}`, ...(process.platform === 'linux' ? ['--no-sandbox'] : []), ...files], env });
const load = async (a) => { const p = await a.firstWindow(); await p.waitForFunction(() => window.sfFiles && window.sfMcpBridge && document.querySelector('#sfm_agent')); await p.waitForTimeout(800); p.setDefaultTimeout(8000); return p; };

(async () => {
  let app = await start(), page = await load(app); const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  check('runs as the app', await page.evaluate(() => location.origin === 'slidebeta://app' && !!sfNative && /windows|linux|darwin/.test(sfNative.app)));
  check('shows the modern editor', await page.evaluate(() => document.body.classList.contains('sf-modern') && !!document.querySelector('#sf_rb .hero svg')));
  check('the page cannot reach the computer directly', await page.evaluate(() => typeof require === 'undefined' && typeof process === 'undefined'));
  await page.evaluate(() => { deck = { name: 'App Test', theme: 'white', slides: [1, 2, 3].map((i) => ({ h: `<div class="s"><h2>Slide ${i}</h2><ul><li>One</li></ul></div>`, n: 'note ' + i })) }; cur = 0; render(); });

  /* files: only the choice of name is answered for us */
  const deck = path.join(tmp, 'Deck é.slidebeta');
  await app.evaluate(({ dialog, session }, o) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: o.deck }); session.defaultSession.on('will-download', (e, i) => i.setSavePath(o.tmp + '/' + i.getFilename())); }, { deck, tmp });
  check('saves', await page.evaluate(() => sfFiles.save(false)) === true && JSON.parse(fs.readFileSync(deck, 'utf8')).slides.length === 3);
  await page.evaluate(() => { deck.slides.pop(); render(); }); await page.evaluate(() => sfFiles.save(false));
  check('saves again to the same file', JSON.parse(fs.readFileSync(deck, 'utf8')).slides.length === 2 && !fs.readdirSync(tmp).some((f) => f.endsWith('.tmp')));
  let many = true; for (let i = 0; i < 12; i++) many = many && await page.evaluate((k) => { deck.name = 'App Test ' + k; return sfFiles.save(false); }, i) === true; check('saves twelve times in a row', many && JSON.parse(fs.readFileSync(deck, 'utf8')).name === 'App Test 11');
  if (process.platform === 'win32') { /* a program that holds the file for a second, as a virus scanner does */
    const hold = spawn('powershell', ['-NoProfile', '-Command', `$f=[IO.File]::Open('${deck}','Open','Read','Read'); 'held'; Start-Sleep 1; $f.Close()`]); await new Promise((ok) => hold.stdout.once('data', ok));
    check('saves while another program reads the file', await page.evaluate(() => sfFiles.save(false)) === true);
  }
  await page.evaluate(() => { deck.name = 'App Test'; }); await page.evaluate(() => sfFiles.save(false));
  check('counts no visits', await page.evaluate(() => dataLayer.length === 0 && !document.querySelector('script[src*=googletagmanager]')));
  await page.evaluate(() => exportPptx());
  let f; for (let i = 0; i < 60 && !f; i++) { await page.waitForTimeout(250); f = fs.readdirSync(tmp).find((x) => x.endsWith('.pptx')); }
  await page.waitForTimeout(500); check('exports PowerPoint', f && fs.readFileSync(path.join(tmp, f)).subarray(0, 2).toString() === 'PK', fs.readdirSync(tmp));
  const pop = app.waitForEvent('window', { timeout: 8000 }).catch(() => null); await page.evaluate(() => { window.__w = open('', 'x', 'width=500,height=400'); }); check('opens a second window for the presenter', !!(await pop)); await page.evaluate(() => __w.close());
  const blocked = await page.evaluate(() => Promise.all(['http://example.com/a.png', 'https://127.0.0.1/a.png', 'https://nas.local/a.png'].map((u) => sfNative.fetchImage(u).then(() => 'open', (e) => e.message)))); check('refuses addresses on this computer and network', blocked.every((x) => /blocked/.test(x)), blocked);
  await page.evaluate(() => play()); await page.waitForTimeout(600); check('presents', await page.evaluate(() => document.querySelector('#pres').classList.contains('on'))); await page.evaluate(() => stop()); await page.waitForTimeout(1500); // the system's own full-screen animation

  /* agents: no Node.js of their own needed */
  await page.click('#sfm_agent'); await page.locator('#sf_mcp_live').check();
  const on = await page.waitForFunction(() => sfMcpBridge.getStatus().state === 'Connected', null, { timeout: 20000 }).then(() => true, () => false); check('starts the agent server', on, await page.evaluate(() => document.querySelector('#sf_mcp_dlg').innerText));
  if (on) {
    const cfg = await page.evaluate(async () => (await fetch(sfMcpBridge.getStatus().url + '/api/mcp/configs')).text()); check('settings for every agent say how to start it', (cfg.match(/ELECTRON_RUN_AS_NODE/g) || []).length >= 6, cfg);
    for (const a of ['claude-code', 'codex', 'opencode']) { await page.click(`#sf_mcp_dlg [data-t="${a}"]`); await page.click('#sf_mcp_dlg [data-a="test"]'); const t = await page.waitForFunction(() => { const o = document.querySelector('#sf_mcp_test_out'); return !o.hidden && o.textContent; }, null, { timeout: 25000 }).then((h) => h.jsonValue(), (e) => String(e)); check('the Test button works for ' + a, /It works: \d+ tools/.test(t), t); }
    const bin = await app.evaluate(({ app: a }) => a.isPackaged ? process.resourcesPath + '/web/mcp-server/src/bin.js' : a.getAppPath() + '/../../mcp-server/src/bin.js'), node = await app.evaluate(() => process.execPath);
    const c = spawn(node, [bin, '--stdio', '--client', 'claude-code'], { env: { ...env, ELECTRON_RUN_AS_NODE: '1' }, stdio: ['pipe', 'pipe', 'inherit'] }); let out = ''; const wait = {}; let id = 0;
    c.stdout.on('data', (d) => { out += d; let i; while ((i = out.indexOf('\n')) >= 0) { const m = JSON.parse(out.slice(0, i)); out = out.slice(i + 1); if (wait[m.id]) wait[m.id](m); } });
    const ask = (method, params) => new Promise((ok, no) => { const k = ++id; wait[k] = ok; setTimeout(() => no(new Error(method + ' did not answer')), 30000); c.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: k, method, params }) + '\n'); });
    await ask('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'claude-code', version: '1' } }); c.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
    check('an agent sees every tool', (await ask('tools/list', {})).result.tools.length === 141);
    const r = await ask('tools/call', { name: 'create_slide', arguments: { title: 'Made by an agent' } }); await page.waitForTimeout(1200);
    check('an agent adds a slide to the open window', await page.evaluate(() => deck.slides.some((s) => /Made by an agent/.test(s.h))), r); c.kill();
  }
  await page.keyboard.press('Escape'); await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, 'desktop.png') });
  check('no page errors', !errs.length, errs);

  await page.evaluate(() => { deck.name = 'Typed last'; render(); }); await app.close();
  app = await start(); page = await load(app); check('closing keeps the last change', await page.evaluate(() => deck.name) === 'Typed last', await page.evaluate(() => deck.name)); await app.close();
  app = await start(deck); page = await load(app); await page.waitForTimeout(800); const two = await page.evaluate(() => document.querySelector('dialog[open]')?.innerText || ''); if (two) await page.locator('dialog[open] button').last().click().catch(() => {}); await page.waitForTimeout(800);
  check('opens a file it is started with', await page.evaluate(() => deck.name === 'App Test' && deck.slides.length === 2), await page.evaluate(() => [deck.name, deck.slides.length])); await app.close();
  console.log(`${n - bad.length} / ${n} desktop app checks passed`); process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
