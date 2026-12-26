/* Editor link: lets a connected agent (Claude Code, Codex, OpenCode, or any MCP client) work in this window.
   Every method takes one object and returns plain data. Slide indexes start at 0, as in the MCP tools.
   Nothing here runs unless the user has turned the connection on (see agents.js). */
(function () {
  'use strict';
  var dirty = true, base = {}, refs = new Map(), refN = 0, asked = null;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var clean = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
  var label = function (b) { var t = clean(b.dataset && b.dataset.label || (b.tagName === 'SELECT' ? b.getAttribute('aria-label') || b.title : b.textContent)); return /[\p{L}\p{N}]/u.test(t) ? t.replace(/^[^\p{L}\p{N}+(]+/u, '') || t : clean(b.getAttribute('aria-label') || b.title) || t; };
  var shown = function (e) { return !!(e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'); };
  var titleOf = function (s) { var t = document.createElement('template'); t.innerHTML = s.h; var h = t.content.querySelector('h1,h2,h3,.fx'); return h ? clean(h.textContent).slice(0, 80) : ''; };
  var showing = function () { return document.getElementById('pres').classList.contains('on'); };
  var index = function (i) { if (i == null) return cur; if (!deck.slides[i]) throw new Error('There is no slide at index ' + i + ' (0 to ' + (deck.slides.length - 1) + ')'); return i; };

  /* anything that edits the deck ends in save(), so this is the one place that needs watching */
  /* did the user (or a command) do anything since the last exchange? If not, a changed deck is only the editor tidying what an agent sent */
  var touched = false; ['keydown', 'pointerdown', 'input', 'drop', 'paste'].forEach(function (t) { document.addEventListener(t, function (e) { if (e.isTrusted) touched = true; }, true); });
  var save0 = window.save; window.save = function () { dirty = true; return save0.apply(this, arguments); };

  /* ---------- questions the browser would stop to ask ---------- */
  /* While a command runs for an agent, alert/confirm/prompt are answered from its arguments and reported back, so nothing hangs. */
  async function quietly(p, fn) {
    var o = { alert: window.alert, confirm: window.confirm, prompt: window.prompt }, said = [], answers = (p.answers || []).slice();
    asked = said;
    window.alert = function (m) { said.push({ message: clean(m) }); };
    window.confirm = function (m) { said.push({ question: clean(m), answered: p.confirm ? 'yes' : 'no' }); return !!p.confirm; };
    window.prompt = function (m, d) { var a = answers.length ? answers.shift() : null; said.push({ question: clean(m), answered: a === null ? 'cancelled' : a, suggested: d || '' }); return a; };
    var unwatch = p.settle === 0 ? null : watch(said);
    try { var r = await fn(); await wait(p.settle == null ? 260 : p.settle); return { result: r, said: said, panels: unwatch ? unwatch() : [] }; }
    finally { if (unwatch) unwatch(); Object.assign(window, o); asked = null; }
  }
  /* What a person would notice besides a dialog: a line of text, a side panel, a file being saved, a file chooser, the print window. */
  var PANEL = 'body>*,body>div>aside,body>div>section,[class*=panel],[class*=pan]';
  var panels = function () { return [].filter.call(document.querySelectorAll(PANEL), function (e) { return e.id && e.tagName !== 'DIALOG' && !/^(SCRIPT|STYLE|HEADER|MAIN)$/.test(e.tagName) && !/toast|chip|tip$/.test(e.id) && shown(e); }); };
  function watch(said) {
    var A = HTMLAnchorElement.prototype, I = HTMLInputElement.prototype, click = A.click, pickFile = I.click, print = window.print, toast = window.sfToast, had = new Set(panels()), stat = document.getElementById('stat'), over = null;
    var note = function (m) { m = clean(m); if (/[\p{L}\p{N}]/u.test(m) && !said.some(function (x) { return x.message === m; })) said.push({ message: m }); };
    A.click = function () { if (this.download && /^(blob|data):/.test(this.href)) note('The file "' + this.download + '" was saved to the user\'s downloads. To choose the place, use export_from_editor or save_presentation_file'); return click.apply(this, arguments); };
    I.click = function () { if (this.type !== 'file') return pickFile.apply(this, arguments); note('This asks the user to choose a file, which an agent cannot do. Use open_presentation_file, insert_image or insert_media_file with a path'); };
    window.print = function () { note('This opens the print window, which only the user can use. Use export_from_editor with format pdf'); };
    if (typeof toast === 'function') window.sfToast = function (m) { note(m); return toast.apply(this, arguments); };
    var ob = new MutationObserver(function () { var t = clean(stat.textContent); if (!/^Slide \d+ of/.test(t)) note(t); }); if (stat) ob.observe(stat, { childList: true, characterData: true, subtree: true });
    return function () {
      if (over) return over;
      ob.disconnect(); A.click = click; I.click = pickFile; window.print = print; if (typeof toast === 'function') window.sfToast = toast;
      var now = panels(), gone = []; had.forEach(function (e) { if (now.indexOf(e) < 0) gone.push('#' + e.id); });
      over = now.filter(function (e) { return !had.has(e); }).map(function (e) { return { panel: '#' + e.id, open: true, text: clean(e.innerText).slice(0, 300) }; }).filter(function (x) { return x.text; }).concat(gone.map(function (g) { return { panel: g, open: false }; }));
      return over;
    };
  }
  function outcome(before, q) {
    var o = {}; if (q.said.length) o.messages = q.said;
    if (q.said.some(function (x) { return x.answered === 'no'; })) o.hint = 'SlideBeta asked a question and got No. Run it again with confirm: true to say Yes.';
    var d = front(); if (d) o.dialog = describe(d); if (q.panels && q.panels.length) o.panels = q.panels;
    o.slide = cur; o.slideCount = deck.slides.length; o.changed = before !== mark();
    if (!o.changed && !o.messages && !d && !o.panels) o.note = 'Nothing on the slide changed. ' + (sel ? 'This command may only change the view, or may not apply to the selected object' : 'No object is selected; many commands need one: use show_slide with objectIds first');
    return o;
  }
  /* typing and dragging reach the deck a moment later; _fc() brings that forward */
  var mark = function () { try { _fc(); } catch (e) {} return deck.slides.length + '|' + deck.theme + '|' + deck.name + '|' + JSON.stringify([deck.cfg, deck.tr, deck.foot, deck.num]) + deck.slides.map(function (s) { return s.h.length + ':' + (s.n || '').length + s.h.slice(0, 40) + (s.hide || '') + (s.lb || '') + (s.tr || '') + (s.th || ''); }).join() + hash(deck.slides[cur].h); };
  var hash = function (s) { for (var h = 5381, i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) | 0; return h; };

  /* ---------- dialogs ---------- */
  function front() {
    var d = [].slice.call(document.querySelectorAll('dialog[open]')).filter(shown); if (d.length) return d[d.length - 1];
    return [].slice.call(document.querySelectorAll('[role=dialog],#sfp.on,.sfpan.on')).filter(function (e) { return e.tagName !== 'DIALOG' && shown(e) && e.id !== 'pres'; }).pop() || null;
  }
  var ref = function (e) { if (!e.__sfRef) e.__sfRef = 'r' + (++refN); refs.set(e.__sfRef, e); return e.__sfRef; };
  function fieldName(e) {
    var l = e.labels && e.labels[0], t = clean(e.getAttribute('aria-label') || (l && l.textContent) || e.placeholder || e.title || e.name || ''); if (t) return t.slice(0, 80);
    var p = e.previousElementSibling || e.parentElement && e.parentElement.previousElementSibling; return clean(p && p.textContent).slice(0, 80) || e.id || e.type || 'field';
  }
  function describe(d) {
    refs.clear();
    var f = [], b = [];
    d.querySelectorAll('input,select,textarea,[contenteditable=true]').forEach(function (e) {
      if (!shown(e) && e.type !== 'file' || e.type === 'hidden' || f.length >= 80) return;
      var o = { ref: ref(e), name: fieldName(e), type: e.tagName === 'SELECT' ? 'select' : e.type || 'text' };
      if (e.type === 'password') o.value = e.value ? '(hidden)' : ''; else if (e.type === 'checkbox' || e.type === 'radio') o.value = e.checked; else o.value = String(e.value === undefined ? e.textContent : e.value).slice(0, 300);
      if (e.tagName === 'SELECT') o.options = [].slice.call(e.options, 0, 60).map(function (x) { return x.text; });
      if (e.disabled) o.disabled = true; f.push(o);
    });
    d.querySelectorAll('button,[role=button],[role=tab],[role=option],a[href]').forEach(function (e) { if (shown(e) && b.length < 120) { var o = { ref: ref(e), label: label(e).slice(0, 80) }; if (e.disabled) o.disabled = true; if (e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-selected') === 'true') o.on = true; b.push(o); } });
    var h = d.querySelector('h1,h2,h3,b'), t = clean(d.innerText);
    return { title: clean(d.getAttribute('aria-label') || h && h.textContent).slice(0, 100), text: t.length > 3000 ? t.slice(0, 3000) + '…' : t, fields: f, buttons: b };
  }
  var at = function (r) { var e = refs.get(r); if (!e || !e.isConnected) throw new Error('"' + r + '" is no longer on screen. Call read_editor_window again'); return e; };
  function set(e, v) {
    if (e.type === 'file') throw new Error('Files cannot be filled in here; use open_presentation_file or insert_image');
    if (e.type === 'password') throw new Error('Keys and passwords have to be typed by the user');
    e.focus();
    if (e.type === 'checkbox' || e.type === 'radio') { if (e.checked !== !!v && String(v) !== String(e.checked)) e.click(); return; }
    if (e.tagName === 'SELECT') { var o = [].find.call(e.options, function (x) { return x.value === String(v) || clean(x.text).toLowerCase() === clean(v).toLowerCase(); }); if (!o) throw new Error('"' + v + '" is not a choice for ' + fieldName(e)); e.value = o.value; }
    else if (e.value === undefined) e.textContent = v; else e.value = v;
    e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
  }

  /* ---------- commands ---------- */
  function commands() {
    var out = [], seen = new Set(), T = window.sfRibbon ? sfRibbon.tabs : {};
    var add = function (el, tab, group, name) {
      if (!el || seen.has(el) || el.disabled && !el.id) return; var l = clean(name || label(el)).replace(/^[^\p{L}\p{N}+(]+/u, ''); if (!l) return; seen.add(el);
      var o = { id: el.id || '', label: l, tab: tab, group: group, el: el }; if (el.title && clean(el.title) !== l) o.help = clean(el.title).slice(0, 140);
      if (el.tagName === 'SELECT') { o.kind = 'list'; o.options = [].slice.call(el.options, 0, 60).map(function (x) { return x.text; }); } out.push(o);
    };
    Object.keys(T).forEach(function (t) { T[t].forEach(function (g) { g[1].forEach(function (s) { if (s && s.el && !s.length) { [].concat(s.el.tagName === 'BUTTON' || s.el.tagName === 'SELECT' ? s.el : [].slice.call(s.el.querySelectorAll('button,select'))).forEach(function (e) { add(e, t, g[0]); }); return; } var f = sfRibbon.find(s); if (f) add(f.el, t, g[0], f.lab); }); }); });
    document.querySelectorAll('header button,header select,#tools button,#tools select,#t2 button,#t2 select,#fmt button,#fmt select,#sfm_bar button').forEach(function (e) { if (!/^(sfm_find|cmb)$/.test(e.id)) add(e, 'More', e.closest('header') ? 'Header' : 'Tools'); });
    var used = {}; out.forEach(function (o) { if (!o.id) { var k = o.label.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, ''); o.id = used[k] ? k + '-' + (++used[k]) : k; if (!used[k]) used[k] = 1; } });
    return out;
  }
  function findCommand(q) {
    var L = commands(), n = clean(q).toLowerCase().replace(/^#/, ''), by = function (f) { return L.filter(f); };
    var m = by(function (o) { return o.id.toLowerCase() === n; }); if (!m.length) m = by(function (o) { return o.label.toLowerCase() === n; });
    if (m.length) return m[0];
    m = by(function (o) { return o.label.toLowerCase().indexOf(n) >= 0; }); if (m.length === 1) return m[0];
    throw new Error(m.length ? '"' + q + '" matches ' + m.length + ' commands: ' + m.slice(0, 8).map(function (o) { return o.id + ' (' + o.label + ')'; }).join(', ') : 'No command called "' + q + '". Search with list_editor_commands');
  }

  /* ---------- exporting: catches the file the app would have downloaded ---------- */
  async function grab(run, ms) {
    var click = HTMLAnchorElement.prototype.click, got, name; var done = new Promise(function (ok) { got = ok; });
    HTMLAnchorElement.prototype.click = function () { if (this.download && /^(blob|data):/.test(this.href)) { name = this.download; got(fetch(this.href).then(function (r) { return r.blob(); })); return; } return click.call(this); };
    try {
      var q = await quietly({ settle: 0 }, function () { return Promise.race([Promise.resolve(run()).then(function () { return done; }), done, wait(ms).then(function () { throw new Error('The export took too long'); })]); });
      return { blob: q.result, name: name };
    } finally { HTMLAnchorElement.prototype.click = click; }
  }
  var safe = function () { return typeof sfSafeName === 'function' ? sfSafeName(deck.name) : 'presentation'; };
  var EXPORT = {
    /* the finished file, with editable charts, tables and animations: the one the exporter builds first has only placeholders for them */
    pptx: async function () {
      var X = window.sfPx, was = X.quiet, end, t; X.quiet = 1;
      try { return { name: safe() + '.pptx', blob: (await quietly({ settle: 0 }, function () { return new Promise(function (ok, no) { t = setTimeout(function () { no(new Error('The export took too long')); }, 240000); end = function (e) { ok(e.detail); }; addEventListener('sf:pptx-ready', end); Promise.resolve(exportPptx()).catch(no); }); })).result }; }
      finally { clearTimeout(t); removeEventListener('sf:pptx-ready', end); setTimeout(function () { X.quiet = was; }, 0); }
    },
    pdf: async function () { return { blob: await sfPdf.build(), name: safe() + '.pdf' }; },
    png: async function (i) { return pictures(false, i); }, jpg: async function (i) { return pictures(true, i); },
    html: function () { return grab(function () { return document.getElementById('web').onclick(); }, 60000); },
    svg: async function (i) { if (i == null) i = cur; return Object.assign(await grab(function () { return sfOfficeInterop.exportVectorSvg(i); }, 30000), { only: i }); },
    odp: function () { return grab(function () { return sfOfficeInterop.exportOdp(); }, 120000); },
    json: async function () { return { blob: new Blob([JSON.stringify(sfDocV3.serialize(deck), null, 2)]), name: safe() + '.slidebeta' }; },
    markdown: async function () { var o = sfJson.toOutline(deck); return { blob: new Blob([o.slides.map(function (s) { return '# ' + (s.title || 'Untitled slide') + '\n' + (s.text ? '\n' + s.text + '\n' : '') + (s.bullets ? '\n' + s.bullets.map(function (b) { return '- ' + b; }).join('\n') + '\n' : '') + (s.table ? '\n' + s.table.map(function (r, i) { return '| ' + r.join(' | ') + ' |' + (i ? '' : '\n|' + r.map(function () { return ' --- |'; }).join('')); }).join('\n') + '\n' : '') + (s.notes ? '\n> ' + s.notes.replace(/\n/g, '\n> ') + '\n' : ''); }).join('\n')]), name: safe() + '.md' }; }
  };
  async function pictures(jpg, only) {
    var F = [], x = jpg ? 'jpg' : 'png';
    for (var i = only == null ? 0 : only; i <= (only == null ? deck.slides.length - 1 : only); i++) F.push(['slide-' + String(i + 1).padStart(2, '0') + '.' + x, (await sfShot(deck.slides[i].h, deck.slides[i].th, i, true, jpg)).png]);
    return F.length === 1 ? { blob: new Blob([F[0][1]]), name: safe() + (only == null ? '' : '-slide-' + (only + 1)) + '.' + x, only: only } : { blob: new Blob([sfZipBlob(F)]), name: safe() + '-slides-' + x + '.zip' };
  }

  var M = {
    /* hands the deck over; slides that have not changed since last time are sent as a marker */
    flush: function (p) {
      try { _fc(); } catch (e) {}
      if (!dirty && !p.full) return { clean: true };
      var seen = {}, next = {};
      var slides = deck.slides.map(function (s, i) {
        if (!s.id || seen[s.id]) s.id = 'sl_' + Date.now().toString(36) + '_' + i; seen[s.id] = 1;
        var t = JSON.stringify(s), same = !p.full && base[s.id] === t; next[s.id] = t; return same ? { id: s.id, same: 1 } : s;
      });
      base = next; dirty = false; var echo = !touched; touched = false;
      return { echo: echo, deck: Object.assign({}, deck, { slides: slides, assets: undefined, relationships: undefined }) };
    },
    status: function () {
      try { _fc(); } catch (e) {}
      var s = deck.slides[cur], d = front();
      return { deck: deck.name, theme: deck.theme, slideCount: deck.slides.length, currentSlide: { index: cur, id: s.id, title: titleOf(s), notes: !!s.n, hidden: !!s.hide, locked: !!s.lk },
        selected: [].slice.call(document.querySelectorAll('#frame .fx.sel,#frame .fx.sfm')).map(function (e) { return { objectId: e.dataset.sfid || '', text: clean(e.textContent).slice(0, 80), kind: e.querySelector('img') ? 'image' : e.querySelector('table') ? 'table' : e.matches('.chart') || e.querySelector('.chart') ? 'chart' : 'text or shape' }; }),
        slideshow: showing() ? { slide: pi } : false, dialog: d ? describe(d).title || 'open' : null, unsavedChanges: window.sfFiles ? sfFiles.isEdited() : false };
    },
    show: function (p) {
      var i = index(p.index); if (i !== cur) go(i);
      if (p.ids) { var L = p.ids.map(function (id) { var e = document.querySelector('#frame [data-sfid="' + CSS.escape(id) + '"]'); if (!e) throw new Error('No object "' + id + '" on this slide'); return e; }); pick(L[0] || null); if (L.length > 1) { if (window.sfq && sfq.set) sfq.set(L); else L.forEach(function (e) { e.classList.add('sel'); }); } if (window.sfq && sfq.place) sfq.place(); }
      return { index: cur, title: titleOf(deck.slides[cur]), selected: p.ids ? p.ids.length : 0 };
    },
    capture: async function (p) {
      try { _fc(); } catch (e) {}
      var out = [];
      for (var i of p.slides && p.slides.length ? p.slides : [cur]) {
        index(i); var s = deck.slides[i], r = await sfShot(s.h, s.th, i, true, p.format === 'jpeg'), bmp = await createImageBitmap(new Blob([r.png])), c = document.createElement('canvas');
        c.width = Math.min(p.width || 960, SFW * 2); c.height = Math.round(c.width * SFH / SFW); var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(bmp, 0, 0, c.width, c.height);
        out.push({ index: i, title: titleOf(s), data: c.toDataURL('image/' + (p.format || 'png'), .88).split(',')[1] });
      }
      return { images: out };
    },
    slideshow: function (p) {
      var pr = document.getElementById('pres');
      if (p.action === 'start') { if (p.index != null) go(index(p.index)); if (!showing()) document.getElementById('play').click(); }
      else if (!showing()) throw new Error('The slideshow is not running; use action "start"');
      else if (p.action === 'stop') stop();
      else if (p.action === 'goto') { pi = index(p.index); show(); }
      else if (p.action === 'black' || p.action === 'white') document.dispatchEvent(new KeyboardEvent('keydown', { key: p.action === 'black' ? 'b' : 'w', bubbles: true }));
      else { var n = pi + (p.action === 'next' ? 1 : -1); if (n < 0 || n >= deck.slides.length) return { running: true, slide: pi, note: 'Already on the ' + (n < 0 ? 'first' : 'last') + ' slide' }; pi = n; show(); }
      return { running: showing(), slide: showing() ? pi : cur, slideCount: deck.slides.length };
    },
    undo: function (p) { var b = document.getElementById(p.direction === 'redo' ? 're' : 'un'), m = mark(), n = 0; for (var i = 0; i < (p.steps || 1); i++) { b.click(); var x = mark(); if (x === m) break; m = x; n++; } return { direction: p.direction || 'undo', steps: n, slide: cur, slideCount: deck.slides.length }; },
    commands: function (p) {
      var w = clean(p.query).toLowerCase().split(' ').filter(Boolean), L = commands().filter(function (o) { var t = (o.id + ' ' + o.label + ' ' + (o.help || '') + ' ' + o.tab + ' ' + o.group).toLowerCase(); return (!p.tab || o.tab.toLowerCase() === p.tab.toLowerCase()) && w.every(function (x) { return t.indexOf(x) >= 0; }); });
      return { total: L.length, commands: L.slice(0, p.limit || 60).map(function (o) { var r = { id: o.id, label: o.label, where: o.tab + ' › ' + o.group }; if (o.help) r.help = o.help; if (o.options) r.options = o.options; return r; }) };
    },
    command: async function (p) {
      var c = findCommand(p.command), m = mark();
      var q = await quietly(p, function () { if (c.el.tagName === 'SELECT') { if (p.value == null) throw new Error('"' + c.label + '" is a list. Pass value: one of ' + c.options.join(', ')); set(c.el, p.value); } else c.el.click(); });
      return Object.assign({ ran: c.label }, outcome(m, q));
    },
    read: function (p) { var d = p.panel ? document.querySelector(p.panel) : front(); if (!d) return { open: false, hint: 'No dialog is open' }; return Object.assign({ open: true }, describe(d)); },
    fill: async function (p) {
      var m = mark(), L = (p.fields || []).map(function (f) { return [at(f.ref), f.value]; }), b = p.press && at(p.press);
      var q = await quietly(p, function () { L.forEach(function (x) { set(x[0], x[1]); }); if (b) { if (b.disabled) throw new Error('"' + label(b) + '" is not available yet'); b.click(); } });
      return Object.assign({ filled: L.length, pressed: b ? label(b) : null }, outcome(m, q));
    },
    actions: function (p) { var w = clean(p.query).toLowerCase(), L = sfX.doc.split(/\s*(?:^|\s)- (?=\w+\{)/).filter(Boolean).map(function (x) { var k = /^(\w+)\{([\s\S]*)\}\s*$/.exec(x.trim()); return k ? { type: k[1], fields: k[2] } : { type: x.trim() }; }).filter(function (x) { return !w || (x.type + ' ' + (x.fields || '')).toLowerCase().indexOf(w) >= 0; }); return { note: 'Slide numbers in these fields start at 1', total: L.length, actions: L }; },
    action: async function (p) {
      var m = mark(), done = [];
      var q = await quietly(p, async function () { for (var a of p.actions) { if (!sfX.has(a.type)) throw new Error('No action called "' + a.type + '"' + (done.length ? ' (the ' + done.length + ' before it ran)' : '') + '. See list_editor_actions'); done.push({ type: a.type, result: await sfX.run(a) }); } });
      return Object.assign({ results: done }, outcome(m, q));
    },
    search: async function (p) { var L = await sfSearch.find(p.category, p.query), why = function () { return (/no answer from [^)]*/.exec(sfSearch.said()) || [''])[0]; }; if (!L.length && why()) { await wait(1200); L = await sfSearch.find(p.category, p.query); } found = L; var n = why(); return { note: n ? 'There was ' + n + (L.length ? '' : '. Check the internet connection and try again') : undefined, total: L.length, results: L.slice(0, p.limit || 12).map(function (x) { var r = x.r, o = { id: String(x.i), title: r.title, source: r.src }; if (r.credit) o.credit = r.credit; if (r.meta) o.about = r.meta; if (r.text) o.text = String(r.text).slice(0, 400); if (r.page) o.page = r.page; return o; }) }; },
    diagram: function (p) {
      var A = window.sfSmartArt, n = clean(p.kind).toLowerCase(), k = Object.keys(A.names).filter(function (x) { return x.toLowerCase() === n || A.names[x].toLowerCase() === n; })[0];
      if (!k) throw new Error('There is no diagram "' + p.kind + '". Use one of: ' + Object.keys(A.names).map(function (x) { return x + ' (' + A.names[x] + ')'; }).join(', '));
      var lim = A.limits(k), many = p.items.length; if (many < lim.min || many > lim.max) throw new Error(A.names[k] + ' takes ' + (lim.min === lim.max ? 'exactly ' + lim.min : lim.min + ' to ' + lim.max) + ' points and you gave ' + many + '. Change the points or pick another kind');
      if (p.index != null) go(index(p.index));
      var id = 'dg_' + Date.now().toString(36), x = p.x == null ? 60 : p.x, y = p.y == null ? 120 : p.y, w = p.w || 840;
      try { _fc(); } catch (e) {} var T = document.createElement('div'); T.innerHTML = deck.slides[cur].h; [].forEach.call(T.querySelectorAll('.fx'), function (e) { if (clean(e.textContent) === 'Click to add content') e.remove(); }); if (T.innerHTML.length < deck.slides[cur].h.length - 40) { deck.slides[cur].h = T.innerHTML; render(); }
      addfx('<div class="fx" data-sfid="' + id + '" data-nm="' + A.names[k].replace(/&/g, '&amp;') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px">' + A.html(k, p.items.map(clean)) + '</div>');
      var e = document.querySelector('#frame [data-sfid="' + id + '"]'); return { objectId: id, diagram: k, slide: cur, height: e ? Math.round(e.offsetHeight) : 0 };
    },
    place: async function (p) { if (p.index != null) go(index(p.index)); return { done: await sfSearch.put(+p.id, 'add'), slide: cur }; },
    export: async function (p, link) { try { _fc(); } catch (e) {} var r = await EXPORT[p.format](p.slide); if (!r.blob) throw new Error('Nothing was exported'); var name = r.name || safe() + '.' + p.format; return Object.assign(r.only == null ? { format: p.format, slides: deck.slides.length } : { format: p.format, slides: 1, slideIndex: r.only }, await link.upload(name, r.blob)); },
    open_file: async function (p, link) { var b = await link.download(p.file), q = await quietly({ confirm: true }, function () { return sfFiles.openFile(new File([b], p.name)); }); if (!q.result) throw new Error((q.said[0] || {}).message || 'SlideBeta could not open that file'); return { opened: p.name, name: deck.name, slideCount: deck.slides.length, messages: q.said }; }
  };
  var found = [];

  /* ---------- showing an agent's changes ---------- */
  /* Slides the user changed while the agent was working are kept unless the agent changed the same slide. */
  function receive(msg) {
    try { _fc(); } catch (e) {}
    var mine = {}, d = msg.deck; deck.slides.forEach(function (s) { mine[s.id] = s; });
    var next = {}, here = deck.slides[cur], keep = function (s) { return !!s; };
    var slides = d.slides.map(function (s) {
      var m = mine[s.id];
      if (s.same) { next[s.id] = base[s.id]; return m || null; }
      if (typeof s.h === 'string') s.h = typeof sfClean === 'function' ? sfClean(s.h) : s.h;
      if (/data-lite/.test(s.h)) s.h = charts(s.h);
      next[s.id] = JSON.stringify(s); return s;
    }).filter(keep);
    if (!slides.length) return;
    var old = deck, meta = Object.assign({}, d); delete meta.slides;
    var sameLook = ['theme', 'cfg', 'tr', 'foot', 'num', 'logo', 'brand', 'master'].every(function (k) { return JSON.stringify(old[k] || null) === JSON.stringify(meta[k] || null); });
    try { if (typeof hpush === 'function') hpush(); } catch (e) {}
    deck = Object.assign({}, meta, { slides: slides });
    base = next;
    var i = slides.findIndex(function (s) { return s.id === (here && here.id); }), touched = d.slides.findIndex(function (s) { return !s.same; });
    cur = i >= 0 ? i : Math.min(cur, slides.length - 1);
    /* follow the agent to what it just made, unless the user is typing */
    var typing = document.activeElement && document.activeElement.isContentEditable && document.activeElement.closest('#frame');
    if (!typing && touched >= 0 && !(d.slides[cur] && !d.slides[cur].same)) cur = Math.min(touched, slides.length - 1);
    if (sameLook && typing && slides[cur] === here) { side(); save(); } else render();
    dirty = !!d.slides.some(function (s) { return s.same && mine[s.id] && JSON.stringify(mine[s.id]) !== base[s.id]; });
  }
  /* the server draws simple charts; redraw them with the full chart engine and every option they carry */
  function charts(h) {
    var t = document.createElement('div'); t.innerHTML = h;
    t.querySelectorAll('.chart svg[data-lite]').forEach(function (v) { v.removeAttribute('data-lite'); v.style.display = 'block'; try { sfChartDraw(v.closest('.chart')); } catch (e) { console.warn('chart', e); } });
    return t.innerHTML;
  }

  window.sfEditorLink = {
    methods: Object.keys(M), receive: receive, charts: charts, busy: function () { return !!asked; }, commands: commands,
    run: async function (method, params, link) { if (!Object.prototype.hasOwnProperty.call(M, method)) throw new Error('This version of SlideBeta cannot do "' + method + '"'); if (!/^(flush|status|read|commands|actions|capture|show)$/.test(method)) touched = true; return M[method](params || {}, link); },
    fresh: function () { base = {}; dirty = true; }
  };
})();
