/* Agents: connects this window to Claude Code, Codex, OpenCode and other MCP clients through a small server on this computer.
   Off until the user turns it on. Typing in the editor sends nothing; an agent's tool asks for the deck when it needs it. */
(function () {
  'use strict';
  var FLAG = 'sf-agents', URLK = 'sf-mcp-gateway-url', PORTS = [4318, 4319, 4320, 4321, 4322];
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ic = function (n) { return window.sfIcon ? sfIcon(n) : ''; };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  var me = 'ed_' + Math.random().toString(36).slice(2, 10), local = location.protocol === 'http:' && /^(127\.0\.0\.1|localhost)$/.test(location.hostname);
  var url = '', sse = null, state = 'off', status = null, note = null, log = [], tab = 'claude-code', busyT = 0, queue = Promise.resolve(), retry = 0, looking = false, dlg = null, sample = 0, startError = '';

  async function api(path, o) {
    o = o || {};
    var r = await fetch(url + path, { method: o.body !== undefined || o.raw ? 'POST' : o.method || 'GET', headers: o.raw ? {} : { 'Content-Type': 'application/json' }, body: o.raw || (o.body !== undefined ? JSON.stringify(o.body) : undefined) });
    var d = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(d.message || d.error || 'HTTP ' + r.status);
    return d;
  }
  /* another program may be using the port, so check it really is SlideBeta before sending anything */
  async function ours(u) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 900);
    try { var r = await fetch(u + '/api/mcp/ping', { signal: c.signal }); return (await r.json()).app === 'slidebeta'; } catch (e) { return false; } finally { clearTimeout(t); }
  }
  async function find(start) {
    if (window.sfNative && sfNative.agent) {
      var a = await sfNative.agent(!!start); startError = a.error || '';
      if (a.port) { var u = 'http://127.0.0.1:' + a.port; for (var i = 0; i < 12; i++) { if (await ours(u)) return u; await new Promise(function (r) { setTimeout(r, 200); }); } }
      return '';
    }
    var L = []; if (local) L.push(location.origin); if (get(URLK)) L.push(get(URLK)); PORTS.forEach(function (p) { L.push('http://127.0.0.1:' + p); });
    L = L.filter(function (x, i) { return L.indexOf(x) === i; });
    var ok = await Promise.all(L.map(ours)); return L[ok.indexOf(true)] || '';
  }
  function set(s) { if (s === state) return; state = s; badge(); draw(); }

  async function connect(u, opt) {
    if (looking) return null; looking = true; opt = opt || {};
    try {
      if (state !== 'on') set('looking');
      url = u ? String(u).trim().replace(/\/+$/, '') : await find(opt.start);
      if (u && !/^http:\/\/(127\.0\.0\.1|localhost):\d+$/i.test(url)) throw new Error('The address should look like http://127.0.0.1:4318');
      if (!url || (u && !(await ours(url)))) { set(get(FLAG) === 'on' ? 'waiting' : 'off'); return null; }
      if (u) put(URLK, url);
      await listen(); put(FLAG, 'on'); set('on'); await refresh();
      if (opt.pull) { var d = await api('/api/mcp/bridge/deck'); sfEditorLink.fresh(); if (d.deck && d.deck.slides && d.deck.slides.some(function (s) { return /<(h[1-6]|p|li|img|svg|td)\b|class="fx/.test(s.h || ''); })) { try { await sfBackups.now('before an agent opened its deck'); } catch (e) {} sfEditorLink.receive({ deck: d.deck }); toast('Showing the deck your agent is working on. Undo brings yours back, and File › Backups has a copy.'); } }
      return status;
    } finally { looking = false; }
  }
  function listen() {
    if (sse) sse.close(); sfEditorLink.fresh();
    return new Promise(function (ok, no) {
      sse = new EventSource(url + '/api/mcp/bridge/events?editor=' + me + '&app=' + (window.sfNative ? sfNative.app || 'mac' : 'browser') + '&title=' + encodeURIComponent(deck.name || ''));
      var t = setTimeout(function () { no(new Error('The connection did not open')); }, 4000);
      sse.addEventListener('connected', function () { clearTimeout(t); sfEditorLink.fresh(); set('on'); ok(); });
      sse.addEventListener('deck_updated', function (e) {
        var m = JSON.parse(e.data); queue = queue.then(function () { try { sfEditorLink.receive(m); did(m.client, m.toolName, true); } catch (x) { console.warn('SlideBeta agents:', x); } });
      });
      sse.addEventListener('editor_call', function (e) {
        var c = JSON.parse(e.data);
        queue = queue.then(async function () {
          var a = { callId: c.callId, ok: true };
          if (!/^(flush|status|commands|actions|read)$/.test(c.method)) did(c.client, c.method);
          try { a.result = await sfEditorLink.run(c.method, c.params, link); } catch (x) { a.ok = false; a.error = String(x && x.message || x); }
          try { await api('/api/mcp/bridge/result', { body: a }); } catch (x) { /* the server has gone; onerror handles it */ }
        });
      });
      sse.addEventListener('status', function () { clearTimeout(retry); retry = setTimeout(refresh, 300); });
      sse.onerror = function () { if (sse && sse.readyState === 2 || state === 'on') { if (sse) sse.close(); sse = null; set('waiting'); } };
    });
  }
  var link = {
    upload: function (name, blob) { return api('/api/mcp/bridge/file?name=' + encodeURIComponent(name), { raw: blob }); },
    download: async function (id) { var r = await fetch(url + '/api/mcp/bridge/file/' + id); if (!r.ok) throw new Error('The file could not be read'); return r.blob(); }
  };
  function disconnect() { put(FLAG, 'off'); if (sse) sse.close(); sse = null; status = null; if (window.sfNative && sfNative.agentStop) sfNative.agentStop(); set('off'); }
  async function refresh() { if (!url || state !== 'on') return null; try { status = await api('/api/mcp/status'); } catch (e) { status = null; } draw(); return status; }

  var WORDS = { create_slides_from_json: 'added slides', capture: 'looked at slides', show: 'moved to a slide', command: 'used a command', action: 'ran a deck action', export: 'exported the deck', slideshow: 'controlled the slideshow', search: 'searched the web', place: 'added a picture', fill: 'filled in a dialog', open_file: 'opened a file', undo: 'used undo' };
  function did(who, what, changed) {
    var t = WORDS[what] || String(what || 'changed the deck').replace(/_/g, ' ');
    log.unshift({ who: who || 'An agent', what: t, at: new Date() }); if (log.length > 30) log.pop();
    var b = document.getElementById('sfm_agent'); if (b) { b.classList.add('busy'); b.title = (who || 'An agent') + ': ' + t; clearTimeout(busyT); busyT = setTimeout(function () { b.classList.remove('busy'); }, 1600); }
    if (dlg && dlg.open) draw();
  }
  var toast = function (t) { if (window.sfToast) sfToast(t); };

  /* ---------- window ---------- */
  var AG = [['claude-code', 'Claude Code'], ['codex', 'Codex'], ['opencode', 'OpenCode'], ['custom', 'Other']];
  var TRY = ['Make a 6-slide deck about our product launch, with a chart and a timeline.', 'Look at every slide and fix anything that overlaps or is hard to read.', 'Turn the notes in report.md into slides, then export a PowerPoint file.', 'Rewrite the slide I have open as three short points.'];
  function setup() {
    var p = status && status.configs.profiles[tab]; if (!p) return '';
    var name = AG.find(function (a) { return a[0] === tab; })[1], cmd = tab === 'claude-code' ? p.cliCommands.addStdio : tab === 'codex' ? p.cliCommands.addStdio : '', text = tab === 'claude-code' ? JSON.stringify(p.stdioConfig, null, 2) : tab === 'codex' ? p.stdioToml.trim() : JSON.stringify(tab === 'opencode' ? p.localConfig : { command: p.stdio.command, args: p.stdio.args, env: p.stdio.env, url: p.http.url }, null, 2);
    var s = status.integrations[tab] || {}, on = s.status === 'Connected';
    return '<div class="sfd-steps">' + (tab === 'custom' ? '<p>Any client that speaks MCP can use these settings, over stdio or HTTP. HTTP needs an access key from Settings below.</p>' :
      '<ol><li><div><b>Add SlideBeta to ' + name + '</b><span>Writes one entry to your ' + name + ' settings and keeps a copy of the old file.</span></div><button type="button" class="sfd-b p" data-a="install">' + ic('plus') + 'Add to ' + name + '</button></li>' +
      '<li><div><b>Restart ' + name + ', then ask for slides</b><span>It works on the deck in this window, and you see each change as it happens.</span></div><button type="button" class="sfd-b sf-mcp-test" data-id="' + tab + '" data-a="test">Test</button></li></ol>') +
      '<p class="sfd-note" id="sf_mcp_test_out" role="status"' + (note ? ' data-k="' + note.k + '"' : ' hidden') + '>' + esc(note ? note.t : '') + '</p>' +
      '<details' + (tab === 'custom' ? ' open' : '') + '><summary>Set it up by hand</summary>' + (cmd ? '<label class="sfd-l">Run in Terminal</label><div class="sfd-code"><pre>' + esc(cmd) + '</pre><button type="button" class="sfd-b" data-copy="cmd">Copy</button></div>' : '') + '<label class="sfd-l">' + (cmd ? 'Or add to the settings file' : 'Settings') + '</label><div class="sfd-code"><pre id="sf_mcp_cfg_code">' + esc(text) + '</pre><button type="button" class="sfd-b" data-copy="cfg">Copy</button></div></details>' +
      (on ? '<p class="sfd-ok">' + ic('check') + name + ' connected ' + new Date(s.lastConnectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</p>' : '') + '</div>';
  }
  function settings() {
    var T = (status.tokens || []).filter(function (t) { return t.active; });
    return '<details class="sfd-set"><summary>Settings</summary><label class="sfd-row"><span><b>When an agent deletes something</b><span>Undo works for all of these.</span></span><select id="sf_mcp_dpol"><option value="confirm_param">It has to confirm first</option><option value="allow">Allow</option><option value="deny">Never allow</option></select></label>' +
      '<div class="sfd-row"><span><b>Access keys</b><span>Only needed for clients that connect over HTTP.</span></span><button type="button" class="sfd-b" data-a="key">New key</button></div>' + (status.newKey ? '<div class="sfd-code"><pre>' + esc(status.newKey) + '</pre><button type="button" class="sfd-b" data-copy="key">Copy</button></div><p class="sfd-dim">Copy it now; it is not shown again.</p>' : '') +
      T.slice(-5).map(function (t) { return '<div class="sfd-row"><span>' + esc(t.label) + ' <code>' + esc(t.preview) + '</code></span><button type="button" class="sfd-b" data-rev="' + esc(t.id) + '">Remove</button></div>'; }).join('') +
      '<form class="sfd-row" data-f="url"><span><b>Address</b><span>Change this only if the server runs on another port.</span></span><input id="sf_mcp_url" aria-label="Server address" value="' + esc(url) + '"><button class="sfd-b" id="sf_mcp_conn">Connect</button></form></details>';
  }
  function draw() {
    if (!dlg || !dlg.open) return;
    var on = state === 'on' && status, focus = document.activeElement && dlg.contains(document.activeElement) && document.activeElement.id, open = [].map.call(dlg.querySelectorAll('details'), function (d) { return d.open; });
    var web = !window.sfNative, file = location.protocol === 'file:';
    dlg.innerHTML = '<div class="sfd-h"><h2>Agents</h2><button type="button" class="sfd-x" aria-label="Close" id="sf_mcp_close">' + ic('x') + '</button></div><div class="sfd-c">' +
      '<label class="sfd-main"><span><b>Let agents work in this window</b><span>' + (on ? 'Connected. ' + status.toolsCount + ' tools are ready.' : state === 'looking' ? 'Connecting…' : state === 'waiting' ? 'On, and waiting for the local server.' : 'Claude Code, Codex and OpenCode can build and edit slides here. Everything stays on this computer.') + '</span></span><input type="checkbox" role="switch" class="sfd-sw" id="sf_mcp_live"' + (state === 'off' ? '' : ' checked') + '></label>' +
      (on ? '<div class="sfd-tabs" role="tablist">' + AG.map(function (a) { return '<button type="button" role="tab" data-t="' + a[0] + '" aria-selected="' + (a[0] === tab) + '">' + a[1] + '</button>'; }).join('') + '</div>' + setup() +
        '<div class="sfd-try"><b>Try asking</b>' + TRY.map(function (t, i) { return '<button type="button" data-try="' + i + '">' + esc(t) + ic('copy') + '</button>'; }).join('') + '</div>' +
        (log.length ? '<div class="sfd-log"><b>Recent</b>' + log.slice(0, 6).map(function (l) { return '<div><span>' + esc(l.who) + ' ' + esc(l.what) + '</span><time>' + l.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</time></div>'; }).join('') + '</div>' : '') + settings()
      : state === 'waiting' ? '<div class="sfd-help">' + (!web ? '<p>' + esc(startError || 'SlideBeta could not start its local server.') + '</p>' : file ? '<p>Browsers do not let a page opened as a file talk to other programs. Start the server, then open <b>http://127.0.0.1:4318</b> instead.</p>' : '<p>Start the server from the SlideBeta folder. This window connects by itself.</p>') + (web ? '<div class="sfd-code"><pre>npm start</pre><button type="button" class="sfd-b" data-copy="start">Copy</button></div>' : '<button type="button" class="sfd-b p" data-a="again">Try again</button>') + '</div>' : '') + '</div>';
    [].forEach.call(dlg.querySelectorAll('details'), function (d, i) { if (open.length && open[i] !== undefined) d.open = open[i]; });
    if (on) dlg.querySelector('#sf_mcp_dpol').value = status.destructivePolicy;
    if (focus) { var f = document.getElementById(focus); if (f) f.focus(); }
  }
  var say = function (k, t) { note = t ? { k: k, t: t } : null; draw(); };
  async function click(e) {
    var b = e.target.closest('button'); if (!b) { if (e.target === dlg) dlg.close(); return; }
    var d = b.dataset;
    if (b.id === 'sf_mcp_close') return dlg.close();
    if (d.t) { tab = d.t; note = null; return draw(); }
    if (d.copy || d.try) { var pre = b.parentNode.querySelector('pre'); await navigator.clipboard.writeText(d.try ? TRY[d.try] : pre.textContent).catch(function () {}); toast('Copied'); return; }
    try {
      if (d.a === 'install') { var n = AG.find(function (a) { return a[0] === tab; })[1]; b.disabled = true; var r = await api('/api/mcp/integrations/' + tab + '/write-config', { body: { scope: 'user' } }); say('ok', r.unchanged ? 'SlideBeta is already in your ' + n + ' settings.' : 'Added. Restart ' + n + ' to use it. Changed file: ' + r.path); }
      else if (d.a === 'test') { b.disabled = true; b.textContent = 'Testing…'; var x = await api('/api/mcp/test', { body: { agent: tab, transport: 'stdio' } }); say('ok', 'It works: ' + x.toolsCount + ' tools answered in ' + x.latencyMs + ' ms.'); }
      else if (d.a === 'again') await connect('', { start: true });
      else if (d.a === 'key') { var k = await api('/api/mcp/tokens', { body: { label: 'Key made ' + new Date().toLocaleDateString(), client: 'custom', ttlHours: 24 * 365 } }); await refresh(); status.newKey = k.token; draw(); }
      else if (d.rev) { await fetch(url + '/api/mcp/tokens/' + d.rev, { method: 'DELETE' }); await refresh(); }
    } catch (x) { say('bad', x.message); }
  }
  function open() {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'sf_mcp_dlg'; dlg.className = 'sfd'; dlg.setAttribute('aria-label', 'Agents'); document.body.appendChild(dlg);
      dlg.addEventListener('click', click);
      dlg.addEventListener('change', async function (e) { if (e.target.id === 'sf_mcp_live') { if (e.target.checked) { put(FLAG, 'on'); try { await connect('', { start: true }); } catch (x) { set('waiting'); } draw(); } else disconnect(); } if (e.target.id === 'sf_mcp_dpol') { await api('/api/mcp/policy', { body: { destructivePolicy: e.target.value } }); refresh(); } });
      dlg.addEventListener('submit', async function (e) { e.preventDefault(); try { if (!(await connect(dlg.querySelector('#sf_mcp_url').value))) toast('Nothing from SlideBeta answered at that address'); } catch (x) { alert(x.message); } });
    }
    note = null; if (!dlg.open) dlg.showModal(); draw(); refresh();
  }

  /* ---------- buttons ---------- */
  function badge() {
    var b = document.getElementById('sfm_agent'); if (!b) return;
    b.dataset.s = state; b.title = state === 'on' ? 'Agents: connected' : state === 'waiting' ? 'Agents: waiting for the local server' : 'Let Claude Code, Codex or OpenCode work in this window';
    b.setAttribute('aria-label', b.title);
  }
  function wire() {
    var t = document.getElementById('tools'), play = document.getElementById('play');
    if (t && !document.getElementById('sfv_mcp_btn')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.id = 'sfv_mcp_btn'; b.textContent = 'Agents'; b.title = 'Let Claude Code, Codex or OpenCode work in this window'; b.onclick = open; t.appendChild(b); }
    if (play && !document.getElementById('sfm_agent')) { var h = document.createElement('button'); h.type = 'button'; h.className = 'btn'; h.id = 'sfm_agent'; h.innerHTML = '<i></i><span>Agents</span>'; h.onclick = open; play.before(h); }
    try { var g = sfRibbon.tabs.File; if (!g.find(function (x) { return x[0] === 'Connect'; })) g.push(['Connect', ['#sfv_mcp_btn', '#sf_json_btn']]); sfRibbon.render(); } catch (e) {}
    badge(); start();
  }
  var invited = /[?&]agent=1\b/.test(location.search);
  async function start() {
    if (invited) { try { history.replaceState(null, '', location.pathname); } catch (e) {} await connect('', { pull: true }).catch(function () {}); }
    else if (get(FLAG) === 'on') await connect('', { start: true }).catch(function () { set('waiting'); });
    else if (window.sfNative && sfNative.agent) { var a = await sfNative.agent(false).catch(function () { return {}; }); if (a.invited) await connect('', { pull: true }).catch(function () {}); }
    setInterval(function () { if (state === 'waiting' && !document.hidden) connect('').catch(function () { set('waiting'); }); }, 4000);
  }
  /* the window used last is the one agents work in */
  addEventListener('focus', function () { if (state === 'on') api('/api/mcp/bridge/active', { body: { editor: me, title: deck.name } }).catch(function () {}); });
  addEventListener('pagehide', function () { if (sse) sse.close(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else setTimeout(wire, 0);
  window.sfMcpBridge = { invited: function () { if (state !== 'on') sfNative.agent(false).then(function () { return connect('', { pull: true }); }).catch(function () {}); }, open: open, connect: connect, disconnect: disconnect, refreshStatus: refresh, getStatus: function () { return { state: state === 'on' ? 'Connected' : 'Disconnected', phase: state, lastStatus: status, url: url }; } };
})();
