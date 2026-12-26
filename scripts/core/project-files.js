/* Real files: Save writes back to the same file instead of downloading another copy; Open takes projects, PowerPoint and ODP.
   Uses the Mac app's file panels, then the browser's File System Access API, then a plain download. */
(function () {
  'use strict';
  var handle = null, owner = null, clean = '', busy = false, skip = false;
  var TYPES = /\.(slidebeta|json|pptx|potx|ppsx|odp)$/i;
  var say = function (t) { if (typeof window.sfToast === 'function') return window.sfToast(t); var c = document.getElementById('sf_diag_toast') || document.getElementById('chip'); if (c) { c.textContent = t; if (c.id === 'sf_diag_toast') { c.classList.add('on'); setTimeout(function () { c.classList.remove('on'); }, 2600); } } };
  var base = function () { return (deck.name || '').replace(/[\/\\:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'presentation'; };
  var sig = function () { try { return hs(); } catch (e) { return ''; } };
  var blank = function () { return deck.slides.length < 2 && !String(deck.slides[0] && deck.slides[0].h || '').replace(/<[^>]*>/g, '').trim() && !/<(img|svg|video|table)|class="fx/.test(deck.slides[0].h); };
  var text = function () { try { _fc(); } catch (e) {} return JSON.stringify(window.sfDocV3 ? sfDocV3.serialize(deck) : deck); };
  var mark = function () { clean = sig(); owner = deck; if (window.sfCmd) sfCmd.setDirty(false); if (window.sfNative) sfNative.edited(false); };
  function download(t) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' }));
    a.download = base() + '.slidebeta.json';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  async function save(as) {
    if (busy) return false;
    busy = true;
    try {
      var t = await (window.sfProtect ? sfProtect.save(text()) : text());
      if (owner !== deck) as = true; // a new or different deck never overwrites the previous file
      if (window.sfNative) {
        var r = await sfNative.save({ text: t, name: base() + '.slidebeta', as: !!as });
        if (!r) return false;
        mark(); say('Saved ' + r.name);
        return true;
      }
      if (typeof window.showSaveFilePicker === 'function' && navigator.userActivation && navigator.userActivation.isActive) {
        try {
          if (as || !handle) handle = await showSaveFilePicker({ suggestedName: base() + '.slidebeta', types: [{ description: 'SlideBeta project', accept: { 'application/json': ['.slidebeta', '.json'] } }] });
          var w = await handle.createWritable();
          await w.write(t); await w.close();
          mark(); say('Saved ' + handle.name);
          return true;
        } catch (e) { if (e && e.name === 'AbortError') return false; handle = null; }
      }
      download(t); mark();
      return true;
    } catch (e) { alert('Could not save the project: ' + (e && e.message || e)); return false; }
    finally { busy = false; }
  }
  /* Opens a file as the current deck. Undo brings the previous deck back. */
  async function openFile(f, h) {
    if (!f) return false;
    if (!TYPES.test(f.name)) { alert('SlideBeta can open .slidebeta, .json, .pptx, .potx, .ppsx and .odp files.'); return false; }
    if (!blank() && sig() !== clean && !(await sfConfirm('Open "' + f.name + '"? It replaces the current deck (Undo brings it back).'))) return false;
    var before = deck;
    skip = true;
    try {
      if (/\.(slidebeta|json)$/i.test(f.name)) {
        if (window.sfProtect) { sfProtect.last = null; var raw = await f.text(), txt = await sfProtect.open(raw); if (txt !== raw) f = new File([txt], f.name, { type: 'application/json' }); }
        await document.getElementById('pf').onchange({ target: { files: [f], value: '' } });
        if (deck === before) return false;
        /* decks an agent built without a window carry simple chart drawings */
        var lite = deck.slides.filter(function (s) { return /data-lite/.test(s.h) && window.sfEditorLink; });
        if (lite.length) { lite.forEach(function (s) { s.h = sfEditorLink.charts(s.h); }); render(); }
        if (window.sfProtect) sfProtect.hold();
        handle = h || null;
      } else {
        var rt = window.sfRoundTrip, own = null;
        if (rt && /\.pptx$/i.test(f.name)) try { own = await rt.read(f); } catch (e) {}
        if (own) await rt.run(f, own, true);
        else {
          var old = new Set(deck.slides);
          /* the previous deck's own footer, numbers, logo and look do not belong to the file being opened */
          var OWN = ['foot', 'num', 'hf', 'logo', 'brand', 'master', 'customShows', 'tr', 'auto', 'loop', 'theme', 'cfg'], had = JSON.stringify(OWN.map(function (k) { return deck[k]; })), was = JSON.parse(had);
          await window.sfOfficeInterop.importFile(f);
          var fresh = deck.slides.filter(function (s) { return !old.has(s); });
          if (!fresh.length) return false;
          var themed = JSON.stringify([deck.theme, deck.cfg]) !== JSON.stringify([was[10], was[11]]);
          OWN.forEach(function (k, i) { if (JSON.stringify(deck[k]) !== JSON.stringify(was[i] === null ? undefined : was[i])) return; if (k === 'theme' || k === 'cfg') { if (!themed) { if (k === 'theme') deck.theme = 'white'; else delete deck.cfg; } } else delete deck[k]; });
          deck.slides = fresh; deck.name = f.name.replace(/\.[^.]+$/, ''); cur = 0; render();
        }
        handle = null;
      }
      mark();
      return true;
    } catch (e) { alert('Could not open ' + f.name + ': ' + (e && e.message || e)); return false; }
    finally { skip = false; }
  }
  async function open() {
    if (window.sfNative) return sfNative.open();
    if (typeof window.showOpenFilePicker === 'function' && navigator.userActivation && navigator.userActivation.isActive) {
      try {
        var h = (await showOpenFilePicker({ types: [{ description: 'Presentations', accept: { 'application/json': ['.slidebeta', '.json'], 'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx', '.potx', '.ppsx'], 'application/vnd.oasis.opendocument.presentation': ['.odp'] } }] }))[0];
        return openFile(await h.getFile(), h);
      } catch (e) { if (e && e.name === 'AbortError') return false; }
    }
    document.getElementById('pf').click();
  }
  window.sfFiles = { save: save, open: open, openFile: openFile, skipConfirm: function () { return skip; }, isEdited: function () { return !blank() && sig() !== clean; },
    /* called by the Mac app for files opened from Finder, the Dock or the Open panel */
    openNative: async function (id, name) { var r = await fetch('/__open/' + id); if (!r.ok) throw new Error('the file could not be read'); return openFile(new File([await r.blob()], name)); } };
  function wire() {
    var sv = document.getElementById('sv'), op = document.getElementById('opn'), pf = document.getElementById('pf');
    if (sv) { sv.onclick = function () { save(false); }; sv.title = 'Save the project (Ctrl/Cmd+S). Shift adds "Save as".'; }
    if (op) op.onclick = open;
    if (pf) pf.accept = '.slidebeta,.json,application/json';
    clean = sig(); owner = deck;
    if (typeof window.save === 'function') {
      var _s = window.save, told = false;
      window.save = function () { var r = _s.apply(this, arguments); if (window.sfNative && !told) { told = true; setTimeout(function () { told = false; sfNative.edited(sfFiles.isEdited()); }, 1500); } return r; };
    }
    addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'o') { e.preventDefault(); open(); } });
    addEventListener('dragover', function (e) { if (e.dataTransfer && [].indexOf.call(e.dataTransfer.types, 'Files') >= 0) e.preventDefault(); });
    addEventListener('drop', function (e) { var f = [].find.call(e.dataTransfer && e.dataTransfer.files || [], function (x) { return /\.(slidebeta|slidebeta\.json)$/i.test(x.name); }); if (f) { e.preventDefault(); e.stopImmediatePropagation(); openFile(f); } }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(wire, 60); }); else setTimeout(wire, 60);
})();
