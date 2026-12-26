/* JSON window: see, edit, check, import and export the deck as JSON. Uses the rules in deck-json.js. */
(function () {
  'use strict';
  var dlg, shape = 'outline', scope = 'deck', t = 0, base = '', last = null, seen = null;
  var ic = function (n) { return window.sfIcon ? sfIcon(n) : ''; }, $ = function (s) { return dlg.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var toast = function (m) { if (window.sfToast) sfToast(m); };
  var EXAMPLE = { title: 'Launch plan', theme: 'white', slides: [{ title: 'Launch plan', subtitle: 'What we ship, when, and how we measure it' }, { title: 'Where we are', bullets: ['Beta has 1,200 weekly users', 'Setup takes 4 minutes, down from 11', { text: 'Two open risks', bullets: ['Payment review', 'Support staffing'] }] }, { title: 'Weekly users', chart: { type: 'bar', labels: ['Jan', 'Feb', 'Mar', 'Apr'], values: [310, 540, 860, 1200] }, bullets: ['Growth is steady', 'Referrals bring 40%'] }, { title: 'Path to launch', steps: [{ title: 'Freeze', text: 'Last features merged' }, { title: 'Test', text: 'Two weeks with customers' }, { title: 'Launch', text: 'Public release' }] }, { title: 'Targets', stats: [{ value: '5k', label: 'weekly users' }, { value: '99.9%', label: 'uptime' }, { value: '< 2 min', label: 'setup time' }] }] };
  function source() {
    try { _fc(); } catch (e) {}
    var d = shape === 'outline' ? sfJson.toOutline(deck) : (window.sfDocV3 ? sfDocV3.serialize(deck) : deck);
    if (scope === 'slide') return shape === 'outline' ? { slides: [d.slides[cur]] } : { slides: [deck.slides[cur]] };
    return d;
  }
  /* long pictures are folded so the text stays quick to edit; they are put back when the JSON is read */
  var PIC = /data:[\w.+-]+\/[\w.+-]+;base64,[A-Za-z0-9+/=]{400,}/g, pics = [];
  var fold = function (s) { return s.replace(PIC, function (m) { var i = pics.indexOf(m); if (i < 0) i = pics.push(m) - 1; return 'picture:' + (i + 1); }); };
  var unfold = function (s) { return s.replace(/picture:(\d+)/g, function (m, n) { return pics[n - 1] || m; }); };
  function load() { pics = []; base = fold(JSON.stringify(source(), null, 2)); $('textarea').value = base; check(); }
  function check() {
    var v = $('textarea').value, r = sfJson.parse(unfold(v)), box = $('.sfj-msg'), go = $('[data-a=apply]'), add = $('[data-a=add]'); last = null; lines();
    if (!r.ok) { say('bad', '<button type="button" class="sfj-e" data-at="' + at(v, r.error.line, r.error.column) + '"><b>Line ' + r.error.line + '</b> ' + esc(r.error.message) + '</button>'); go.disabled = add.disabled = true; return; }
    var k = sfJson.validate(r.value), E = k.errors, W = k.warnings, item = function (c) { return function (e) { return '<button type="button" class="sfj-e ' + c + '" data-p="' + esc(e.path) + '"><b>' + esc(place(e.path)) + '</b> ' + esc(e.message) + '</button>'; }; };
    last = k.ok ? { value: Array.isArray(r.value) ? { slides: r.value } : r.value, kind: k.kind } : null;
    go.disabled = add.disabled = !k.ok; go.disabled = go.disabled || v === base;
    add.textContent = 'Add ' + (k.slides === 1 ? 'slide' : k.slides + ' slides') + ' to the deck';
    say(k.ok ? 'ok' : 'bad', (k.ok ? '<span class="sfj-ok">' + ic('check') + (k.kind === 'project' ? 'Project' : 'Outline') + ' with ' + k.slides + (k.slides === 1 ? ' slide' : ' slides') + (r.relaxed ? '. Comments and extra commas are ignored.' : '') + '</span>' : '') + E.map(item('er')).join('') + W.map(item('wa')).join(''));
  }
  var place = function (p) { var m = /^\/slides\/(\d+)(?:\/(.*))?$/.exec(p); return m ? 'Slide ' + (+m[1] + 1) + (m[2] ? ', ' + m[2].replace(/\//g, ' › ') : '') : p === '/' ? 'File' : p.slice(1); };
  function at(v, l, c) { var L = v.split('\n'), n = 0; for (var i = 0; i < l - 1; i++) n += L[i].length + 1; return Math.min(v.length, n + c - 1); }
  /* finds where a JSON path starts in the text by walking it once */
  function find(v, path) {
    var want = path.split('/').slice(1), i = 0, hit = -1, ws = function () { while (/\s/.test(v[i] || '')) i++; }, str = function () { var s = i++; while (v[i] !== '"' && i < v.length) i += v[i] === '\\' ? 2 : 1; i++; return v.slice(s, i); };
    (function walk(d, on) {
      ws(); if (on && d === want.length) { hit = i; } var c = v[i];
      if (c === '"') str(); else if (c === '{' || c === '[') { var o = c === '{', n = 0; i++; for (;;) { ws(); if (!v[i] || v[i] === '}' || v[i] === ']') { i++; return; } if (v[i] === ',') { i++; continue; } var k = String(n++), s = i; if (o) { try { k = JSON.parse(str()); } catch (e) { return; } ws(); i++; } var y = on && hit < 0 && k === want[d]; if (y) hit = -1; walk(d + 1, y); if (y && hit < 0) hit = s; if (hit >= 0 && y) return; } } else while (v[i] && !/[,\]}\s]/.test(v[i])) i++;
    })(0, true);
    return hit;
  }
  function jump(p) { var a = $('textarea'); p = Math.max(0, p); a.focus(); a.setSelectionRange(p, (a.value.indexOf('\n', p) + 1 || a.value.length + 1) - 1); a.scrollTop = Math.max(0, (a.value.slice(0, p).split('\n').length - 6) * 19); }
  function say(k, h) { var b = $('.sfj-msg'); b.dataset.k = k; b.innerHTML = h; }
  function lines() { var n = $('textarea').value.split('\n').length, g = $('.sfj-n'); if (g.dataset.n !== String(n)) { g.dataset.n = n; g.textContent = Array.from({ length: n }, function (_, i) { return i + 1; }).join('\n'); } scroll(); }
  function scroll() { $('.sfj-n').style.transform = 'translateY(' + -$('textarea').scrollTop + 'px)'; }
  var chart = function (type, L, V, title) { return sfChart(type, L, V, 'width:100%;height:100%', { title: title }); };
  /* Puts JSON into the deck. how: 'apply' replaces the deck (or the current slide), 'add' inserts after the current slide. Undo brings the old deck back. */
  function use(value, how) {
    var k = sfJson.validate(value); if (!k.ok) throw new Error(place(k.errors[0].path) + ' ' + k.errors[0].message);
    var v = sfJson.clone(Array.isArray(value) ? { slides: value } : value), one = scope === 'slide' && dlg && dlg.open;
    if (k.kind === 'outline') {
      /* slides whose outline was not touched keep their exact design */
      var was = how === 'apply' && seen ? sfJson.toOutline({ slides: seen }).slides : [], made = sfJson.fromOutline(v, { chart: chart });
      made.slides = made.slides.map(function (s, i) { var j = was.findIndex(function (w) { return sfJson.equal(w, v.slides[i]); }); return j >= 0 ? sfJson.clone(seen[j]) : s; }); v = made;
    }
    v.slides.forEach(function (s) { s.h = sfClean(s.h); });
    try { hpush(true); } catch (e) {}
    if (how === 'add' || one) {
      var ids = {}; deck.slides.forEach(function (s, i) { if (!(one && how === 'apply' && i === cur)) ids[s.id] = 1; }); v.slides.forEach(function (s, i) { if (!s.id || ids[s.id]) s.id = 'sl_' + Date.now().toString(36) + '_' + i; });
      if (one && how === 'apply') deck.slides.splice.apply(deck.slides, [cur, 1].concat(v.slides)); else { deck.slides.splice.apply(deck.slides, [cur + 1, 0].concat(v.slides)); cur++; }
    } else { deck = Object.assign({}, deck, v); if (v.sections && !v.sec) deck.sec = v.sections; cur = Math.min(cur, deck.slides.length - 1); }
    render(); return { kind: k.kind, slides: v.slides.length };
  }
  function build() {
    dlg = document.createElement('dialog'); dlg.className = 'sfd sfj'; dlg.id = 'sf_json_dlg'; dlg.setAttribute('aria-label', 'Deck as JSON');
    dlg.innerHTML = '<div class="sfd-h"><h2>Deck as JSON</h2><div class="sfd-tabs" role="tablist"><button type="button" role="tab" data-s="outline" title="A short description of each slide. New or changed slides are laid out for you.">Outline</button><button type="button" role="tab" data-s="project" title="Everything SlideBeta saves, including exact positions.">Project</button></div><select aria-label="Which slides"><option value="deck">Whole deck</option><option value="slide">This slide</option></select><span class="sfj-sp"></span><button type="button" class="sfd-b" data-a="tidy">Tidy</button><button type="button" class="sfd-b" data-a="reset">Reset</button><button type="button" class="sfd-x" aria-label="Close" data-a="x">' + ic('x') + '</button></div>' +
      '<div class="sfj-b"><div class="sfj-g"><pre class="sfj-n" aria-hidden="true"></pre></div><textarea spellcheck="false" autocapitalize="off" autocomplete="off" wrap="off" aria-label="JSON"></textarea></div><div class="sfj-msg" role="status"></div>' +
      '<div class="sfd-f"><button type="button" class="sfd-b" data-a="open">Open file</button><button type="button" class="sfd-b" data-a="save">Save file</button><button type="button" class="sfd-b" data-a="copy">Copy</button><button type="button" class="sfd-b" data-a="eg">Example</button><button type="button" class="sfd-b" data-a="schema" title="Copies a description of every field, for other tools">Copy schema</button><span class="sfj-sp"></span><button type="button" class="sfd-b" data-a="add">Add slides to the deck</button><button type="button" class="sfd-b p" data-a="apply">Apply changes</button></div><input type="file" accept=".json,.slidebeta,application/json" hidden>';
    document.body.appendChild(dlg);
    var a = $('textarea'), f = $('input');
    a.oninput = function () { clearTimeout(t); if ($('.sfj-n').dataset.n !== String(a.value.split('\n').length)) lines(); t = setTimeout(check, a.value.length > 3e5 ? 500 : 160); }; a.onscroll = scroll;
    a.onkeydown = function (e) { if (e.key === 'Tab' && !e.ctrlKey && !e.altKey) { e.preventDefault(); var s = a.selectionStart; if (e.shiftKey) { var b = a.value.lastIndexOf('\n', s - 1) + 1; if (a.value.slice(b, b + 2) === '  ') { a.setSelectionRange(b, b + 2); document.execCommand('delete'); a.setSelectionRange(s - 2, s - 2); } } else document.execCommand('insertText', false, '  '); } if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); check(); $('[data-a=apply]').click(); } if (e.key === 'Escape') { a.blur(); e.stopPropagation(); e.preventDefault(); } };
    $('select').onchange = async function () { var to = this.value; if (!(await leave())) { this.value = scope; return; } scope = to; load(); };
    f.onchange = async function () { var x = f.files[0]; f.value = ''; if (x) { drop(x); } };
    dlg.addEventListener('dragover', function (e) { e.preventDefault(); }); dlg.addEventListener('drop', function (e) { var x = e.dataTransfer.files[0]; if (x) { e.preventDefault(); e.stopPropagation(); drop(x); } });
    dlg.addEventListener('cancel', async function (e) { if (e.target !== dlg || $('textarea').value === base) return; e.preventDefault(); if (await leave()) dlg.close(); });
    dlg.addEventListener('click', act);
  }
  async function drop(x) { $('textarea').value = await x.text(); pics = []; $('textarea').value = fold($('textarea').value); check(); toast('Loaded ' + x.name + '. Nothing changes until you apply it.'); }
  var leave = async function () { return $('textarea').value === base || (await sfConfirm('Discard your changes to this JSON?')); };
  function save(text, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  async function act(e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset, a = $('textarea');
    if (d.s) { if (d.s === shape || !(await leave())) return; shape = d.s; tabs(); load(); return; }
    if (d.at) return jump(+d.at); if (d.p) return jump(find(a.value, d.p));
    if (d.a === 'x') { if (await leave()) dlg.close(); }
    if (d.a === 'tidy') { var r = sfJson.parse(a.value); if (r.ok) { a.value = JSON.stringify(r.value, null, 2); check(); } else toast('Fix line ' + r.error.line + ' first'); }
    if (d.a === 'reset' && await leave()) load(); if (d.a === 'open') $('input').click();
    if (d.a === 'save') save(unfold(a.value), (typeof sfSafeName === 'function' ? sfSafeName(deck.name) : 'deck') + (shape === 'outline' ? '.outline.json' : '.json'));
    if (d.a === 'copy') { await navigator.clipboard.writeText(unfold(a.value)); toast('Copied'); }
    if (d.a === 'schema') { await navigator.clipboard.writeText(JSON.stringify(sfJson.schema(shape), null, 2)); toast('Copied the schema for ' + shape + ' files'); }
    if (d.a === 'eg' && await leave()) { shape = 'outline'; tabs(); a.value = JSON.stringify(EXAMPLE, null, 2); check(); }
    if (d.a === 'apply' || d.a === 'add') { clearTimeout(t); check(); if (!last) return; try { var x = use(last.value, d.a); base = a.value; dlg.close(); toast(d.a === 'add' ? 'Added ' + x.slides + (x.slides === 1 ? ' slide' : ' slides') + '. Undo removes them.' : 'Changes applied. Undo brings the old deck back.'); } catch (z) { say('bad', '<span>' + esc(z.message) + '</span>'); } }
  }
  function tabs() { dlg.querySelectorAll('[data-s]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.s === shape); }); }
  function open() { if (!dlg) build(); seen = null; tabs(); if (!dlg.open) dlg.showModal(); try { _fc(); } catch (e) {} seen = sfJson.clone(deck.slides); load(); $('textarea').setSelectionRange(0, 0); $('textarea').scrollTop = 0; }
  window.sfJsonWindow = { open: open, use: use };
  /* opening an outline file with File › Open builds the slides instead of failing */
  function wire() {
    var tl = document.getElementById('tools'), pf = document.getElementById('pf');
    if (tl) { var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.id = 'sf_json_btn'; b.textContent = 'JSON'; b.title = 'See and edit the deck as JSON, or build slides from a JSON outline'; b.onclick = open; tl.appendChild(b); }
    if (pf && pf.onchange) { var old = pf.onchange; pf.onchange = async function (e) { var f = e.target.files[0]; if (f && /\.json$/i.test(f.name) && f.size < 5e6) { var r = sfJson.parse(await f.text()); if (!r.ok) { alert(f.name + ' is not valid JSON. Line ' + r.error.line + ': ' + r.error.message); return; } if (sfJson.kind(r.value) === 'outline') { try { scope = 'deck'; seen = null; var x = r.value; use(x, 'apply'); if (!x.title && !x.name) { deck.name = f.name.replace(/(\.outline)?\.json$/i, ''); render(); } } catch (z) { alert(f.name + ': ' + z.message); } e.target.value = ''; return; } } return old.call(pf, e); }; }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else setTimeout(wire, 0);
})();
