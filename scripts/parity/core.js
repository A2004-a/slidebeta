/* Shared pieces for the PowerPoint-parity features: one way to add a command (toolbar + ribbon + agents), one dialog, one undo wrapper. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var say = function (t) { if (typeof window.sfToast === 'function') sfToast(t); else { var s = $('#stat'); if (s) s.textContent = t; } };
  function group(tab, name) {
    var T = sfRibbon.tabs; if (!T[tab]) T[tab] = [];
    var g = T[tab].find(function (x) { return x[0] === name; }); if (!g) T[tab].push(g = [name, []]);
    return g[1];
  }
  /* a command lives once in the toolbar; the ribbon and the agent bridge both find it there */
  function cmd(id, label, help, fn, tab, grp) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn'; b.id = id; b.textContent = label; b.title = help;
    b.onclick = function () { try { var r = fn(b); if (r && r.catch) r.catch(fail); return r; } catch (e) { fail(e); } };
    $('#tools').appendChild(b);
    if (tab) group(tab, grp).push('#' + id);
    return b;
  }
  var fail = function (e) { console.warn('SlideBeta', e); say(e && e.message || String(e)); };
  /* html goes in the body; returns the open dialog. Buttons with data-a call on[a](dialog, button). */
  function dlg(id, title, html, on, foot) {
    var old = document.getElementById(id); if (old) old.remove();
    var d = document.createElement('dialog'); d.id = id; d.className = 'sfd'; d.setAttribute('aria-label', title);
    d.innerHTML = '<div class="sfd-h"><h2>' + esc(title) + '</h2><button type="button" class="sfd-x" data-a="x" aria-label="Close">✕</button></div><div class="sfd-c">' + html + '</div>' + (foot ? '<div class="sfd-f">' + foot + '</div>' : '');
    d.addEventListener('keydown', function (e) { if (e.key !== 'Escape') e.stopPropagation(); });
    d.addEventListener('click', function (e) {
      if (e.target === d) return d.close();
      var b = e.target.closest('[data-a]'); if (!b || !d.contains(b)) return;
      if (b.dataset.a === 'x') return d.close();
      if (on && on[b.dataset.a]) try { var r = on[b.dataset.a](d, b); if (r && r.catch) r.catch(fail); } catch (er) { fail(er); }
    });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d); d.showModal(); return d;
  }
  var btn = function (a, label, main, extra) { return '<button type="button" class="sfd-b' + (main ? ' p' : '') + '" data-a="' + a + '"' + (extra || '') + '>' + label + '</button>'; };
  var row = function (label, control, hint) { return '<label class="sfd-row"><span><b>' + esc(label) + '</b>' + (hint ? '<span>' + esc(hint) + '</span>' : '') + '</span>' + control + '</label>'; };
  var pick = function (id, opts, val) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val == null ? '' : val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
  var slide = function () { return $('#frame .slide'); };
  /* the selected object, or a clear message */
  function need(what) { var s = window.sel || (typeof sel !== 'undefined' ? sel : null); if (!s || !s.isConnected || !s.closest('#frame .slide')) throw new Error('Select ' + (what || 'an object') + ' on the slide first'); return s; }
  var obj = function (what) { var s = need(what); return s.closest('.fx') || s; };
  function change(fn) { try { _fc(); } catch (e) {} hpush(true); var r = fn(); commit(); hpush(true); return r; }
  function deckChange(fn) { try { _fc(); } catch (e) {} hpush(true); var r = fn(); render(); save(); hpush(true); return r; }
  function dataUrlBytes(u) { var b = atob(u.split(',')[1]), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; }
  function file(accept) { return new Promise(function (ok) { var f = document.createElement('input'); f.type = 'file'; f.accept = accept; f.onchange = function () { ok(f.files[0] || null); }; f.oncancel = function () { ok(null); }; f.click(); }); }
  function down(blob, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
  window.sfP = { $: $, esc: esc, say: say, group: group, cmd: cmd, dlg: dlg, btn: btn, row: row, pick: pick, slide: slide, need: need, obj: obj, change: change, deckChange: deckChange, bytes: dataUrlBytes, file: file, down: down, fail: fail,
    name: function () { return typeof sfSafeName === 'function' ? sfSafeName(deck.name) : 'presentation'; },
    title: function (s) { var t = document.createElement('template'); t.innerHTML = s.h; var h = t.content.querySelector('h1,h2,h3') || t.content; return (h.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 70) || 'Untitled slide'; } };
})();
