/* SlideBeta for Windows and Linux. Shows the bundled editor in its own window and does what a page cannot:
   real files, pictures from sites that block pages, and the local server that agents connect to. */
const { app, BrowserWindow, Menu, dialog, ipcMain, net, protocol, session, shell, desktopCapturer } = require('electron');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const WEB = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.resolve(__dirname, '..', '..');
const HOME = 'slidebeta://app/index.html';
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', json: 'application/json' };
const DECKS = ['slidebeta', 'json', 'pptx', 'potx', 'ppsx', 'odp'];
/* text sources that refuse requests from pages; the editor may ask for these and nothing else */
const TEXT_HOSTS = new Set(['export.arxiv.org', 'api.datamuse.com', 'api.mymemory.translated.net']);
let win = null, ready = false, file = null, pending = null, saved = false;
const opened = new Map();

app.setName('SlideBeta');
if (!app.requestSingleInstanceLock()) app.quit();
protocol.registerSchemesAsPrivileged([{ scheme: 'slidebeta', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
Menu.setApplicationMenu(null);

const run = (js) => win && win.webContents.executeJavaScript(js, true).catch(() => {});
const ours = (url) => { try { const u = new URL(url); return u.protocol === 'slidebeta:' && u.host === 'app'; } catch { return false; } };

/* ---------- the page's own files ---------- */
async function serve(req) {
  const u = new URL(req.url);
  let f = null;
  if (u.host !== 'app') return new Response('', { status: 404 });
  if (u.pathname.startsWith('/__open/')) { const id = u.pathname.slice(8); f = opened.get(id); opened.delete(id); }
  else { const p = path.resolve(WEB, '.' + decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)); if (p.startsWith(WEB + path.sep)) f = p; }
  try { return new Response(await fs.promises.readFile(f), { headers: { 'content-type': TYPES[path.extname(f).slice(1).toLowerCase()] || 'application/octet-stream' } }); }
  catch { return new Response('', { status: 404 }); }
}

/* ---------- decks ---------- */
const deckIn = (argv) => argv.slice(1).find((a) => !a.startsWith('-') && DECKS.includes(path.extname(a).slice(1).toLowerCase()) && fs.existsSync(a));
const setFile = (f) => { file = f; win.setTitle(f ? path.basename(f) + ' - SlideBeta' : 'SlideBeta'); };
async function openDeck(f) {
  if (!ready) { pending = f; return; }
  const id = randomUUID(), name = path.basename(f);
  opened.set(id, f);
  if (await run(`sfFiles.openNative(${JSON.stringify(id)}, ${JSON.stringify(name)})`) !== true) return;
  app.addRecentDocument(f);
  setFile(/\.(slidebeta|json)$/i.test(f) ? f : null); // a PowerPoint original is never overwritten
}
/* Windows refuses for a moment while a virus scanner or a sync program reads the old file */
async function replace(from, to) {
  for (let i = 0; ; i++) {
    try { return await fs.promises.rename(from, to); }
    catch (e) { if (i > 14 || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e; await new Promise((r) => setTimeout(r, 100 + i * 40)); }
  }
}
async function save(o) {
  if (typeof o.text !== 'string') throw new Error('nothing to save');
  let f = !o.as && file;
  if (!f) {
    const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), path.basename(String(o.name || 'presentation.slidebeta'))), filters: [{ name: 'SlideBeta project', extensions: ['slidebeta'] }] });
    if (r.canceled || !r.filePath) return null;
    f = r.filePath;
  }
  /* write beside it first, so a full disk or a crash never leaves half a file */
  const tmp = `${f}.${process.pid}.tmp`;
  try { await fs.promises.writeFile(tmp, o.text); await replace(tmp, f); } catch (e) { await fs.promises.rm(tmp, { force: true }); throw e; }
  setFile(f); app.addRecentDocument(f);
  return { name: path.basename(f) };
}

/* ---------- the agent server: runs on this app's own Node.js, on this computer only ---------- */
const BIN = path.join(WEB, 'mcp-server', 'src', 'bin.js');
const STATE = process.env.SLIDEBETA_MCP_STATE_DIR || path.join(app.getPath('appData'), 'SlideBeta', 'agents', '.state');
const ASK = path.join(STATE, 'open-request');
let child = null;
function port(pid) {
  try { const o = JSON.parse(fs.readFileSync(path.join(STATE, 'daemon.json'), 'utf8')); if (pid && o.pid !== pid) return 0; process.kill(o.pid, 0); return o.port || 0; } catch { return 0; }
}
function invited(keep) {
  try { const t = fs.statSync(ASK).mtimeMs; if (!keep) fs.rmSync(ASK, { force: true }); return Date.now() - t < 30000; } catch { return false; }
}
async function agent(start) {
  const ask = invited(false), end = (o) => ({ ...o, invited: ask });
  let n = port();
  if (n) return end({ port: n });
  if (!start && !ask) return end({});
  if (process.env.APPIMAGE) return end({ error: 'Agents need the app to stay in one place. Install the .deb version of SlideBeta to use them.' });
  for (const p of ['4318', '0']) {
    const c = child = spawn(process.execPath, [BIN, '--http', '--port', p], { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }, stdio: 'ignore', windowsHide: true });
    let dead = false; c.on('exit', () => { dead = true; }); c.on('error', () => { dead = true; });
    for (let i = 0; i < 100 && !dead; i++) { n = port(c.pid); if (n) return end({ port: n }); await new Promise((r) => setTimeout(r, 100)); }
    if (!dead) c.kill();
  }
  return end({ error: 'SlideBeta could not start its local server.' });
}
const stopAgent = () => { if (child) child.kill(); child = null; };

/* ---------- what the page may ask for ---------- */
const publicHost = (h) => h.includes('.') && !h.includes(':') && !/^[0-9.]+$/.test(h) && !/\.(local|localhost|internal)$/i.test(h);
async function get(url, image) {
  const u = new URL(url);
  if (u.protocol !== 'https:' || u.port || !(image ? publicHost(u.hostname) : TEXT_HOSTS.has(u.hostname))) throw new Error('blocked address');
  const r = await net.fetch(u.href, { credentials: 'omit', signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  if (!image) return r.text();
  const type = (r.headers.get('content-type') || '').split(';')[0], data = Buffer.from(await r.arrayBuffer());
  if (!type.startsWith('image/') || data.length > 30e6) throw new Error('not an image');
  return { type, data: data.toString('base64') };
}
const OPS = {
  save,
  open: async () => { const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'Presentations', extensions: DECKS }] }); if (!r.canceled && r.filePaths[0]) openDeck(r.filePaths[0]); return true; },
  newFile: () => { setFile(null); return true; },
  edited: () => true,
  fetch: (o) => get(o.url, false),
  image: (o) => get(o.url, true),
  agent: (o) => agent(!!o.start),
  agentStop: () => { stopAgent(); return true; }
};
ipcMain.handle('sb', async (e, op, data) => {
  if (!win || e.senderFrame !== win.webContents.mainFrame || !ours(e.senderFrame.url) || !Object.hasOwn(OPS, op)) return { error: 'not allowed' };
  try { return { value: await OPS[op](data) }; } catch (x) { return { error: String(x && x.message || x) }; }
});

/* ---------- window ---------- */
const outside = (url) => { if (/^(https?|mailto|tel):/i.test(url)) shell.openExternal(url); };
function guard(c) {
  c.setWindowOpenHandler(({ url }) => { if (!url || url === 'about:blank') return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, icon: path.join(__dirname, 'icon.png') } }; outside(url); return { action: 'deny' }; });
  c.on('will-navigate', (e) => { if (!ours(e.url)) { e.preventDefault(); outside(e.url); } });
}
app.on('web-contents-created', (_, c) => guard(c));

function create() {
  const ses = session.defaultSession, ok = new Set(['media', 'fullscreen', 'clipboard-read', 'clipboard-sanitized-write', 'display-capture', 'speaker-selection', 'pointerLock']);
  ses.setPermissionRequestHandler((c, what, done, d) => done(ok.has(what) && ours(d.requestingUrl || c.getURL())));
  ses.setPermissionCheckHandler((c, what, origin) => ok.has(what) && ours(origin));
  ses.setDisplayMediaRequestHandler((req, done) => { desktopCapturer.getSources({ types: ['screen'] }).then((s) => done(s[0] ? { video: s[0] } : {}), () => done({})); }, { useSystemPicker: true });
  win = new BrowserWindow({ width: 1480, height: 940, minWidth: 860, minHeight: 560, show: false, title: 'SlideBeta', icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false } });
  win.once('ready-to-show', () => win.show());
  win.on('page-title-updated', (e) => e.preventDefault());
  win.on('focus', () => { if (ready && invited(true)) run('window.sfMcpBridge&&sfMcpBridge.invited()'); });
  win.webContents.on('will-prevent-unload', (e) => e.preventDefault()); // the deck is always autosaved
  win.webContents.on('did-finish-load', () => { ready = true; setTimeout(() => { const f = pending; pending = null; if (f) openDeck(f); }, 300); });
  /* if the page ever dies, reloading brings the autosaved deck back instead of a blank window */
  win.webContents.on('render-process-gone', (_, d) => { if (d.reason !== 'clean-exit') { ready = false; win.reload(); } });
  /* closing waits for the autosave, so nothing typed in the last seconds is lost */
  win.on('close', (e) => {
    if (saved || !ready) return;
    e.preventDefault();
    const end = () => { if (!saved) { saved = true; win.close(); } };
    run('(async()=>{flushSave();await idbPut(JSON.stringify(deck));return true})()').then(end); setTimeout(end, 8000);
  });
  win.on('closed', () => { win = null; app.quit(); });
  win.loadURL(HOME);
}
app.on('second-instance', (_, argv) => { if (!win) return; if (win.isMinimized()) win.restore(); win.focus(); const f = deckIn(argv); if (f) openDeck(f); else if (ready && invited(true)) run('window.sfMcpBridge&&sfMcpBridge.invited()'); });
app.on('will-quit', stopAgent);
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => { protocol.handle('slidebeta', serve); pending = deckIn(process.argv) || null; create(); });
