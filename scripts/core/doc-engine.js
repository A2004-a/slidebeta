/* SlideBeta Core Document Engine: Stable Object IDs (data-sfid), Command Grouping, Crash-Safe Recovery & Security Hygiene */
(function () {
  'use strict';
  if (window.sfDoc) return;

  var COUNTER = 0;
  function uid(prefix) {
    COUNTER++;
    return (prefix || 'o') + '_' + Date.now().toString(36).slice(-4) + COUNTER.toString(36) + Math.floor(Math.random() * 1296).toString(36).padStart(2, '0');
  }

  var OBJ_SELECTOR = '.fx,.tile,.circ,.chev,.card,.sf-code-card,[data-sf-widget],.bars>div,.fun>div,.donut,.orb,.bar,[data-sfr-shape],[data-sfr-line],[data-sfo],.chart,table.tbl,img,svg.sf-shape,div[style*="gradient"]:not(.s),h1,h2,h3,p,ul,ol';

  function ensureIds(root, deduplicateOnly) {
    if (!root || typeof root.querySelectorAll !== 'function') return 0;
    var seen = new Set();
    var assigned = 0;
    var nodes = root.querySelectorAll(OBJ_SELECTOR);
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || el.classList.contains('s') || el.classList.contains('slide') || (el.closest && el.closest('.ftr,.sfm'))) continue;
      if (el.tagName && el.closest && el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
      var curId = el.getAttribute('data-sfid');
      if (!curId || seen.has(curId)) {
        if (!deduplicateOnly || (curId && seen.has(curId))) {
          curId = uid('el');
          el.setAttribute('data-sfid', curId);
          assigned++;
        }
      }
      if (curId) seen.add(curId);
    }
    return assigned;
  }

  function reassignIds(node) {
    if (!node || typeof node.getAttribute !== 'function') return node;
    if (node.hasAttribute('data-sfid')) node.setAttribute('data-sfid', uid('el'));
    if (node.querySelectorAll) {
      var kids = node.querySelectorAll('[data-sfid]');
      for (var i = 0; i < kids.length; i++) kids[i].setAttribute('data-sfid', uid('el'));
    }
    return node;
  }

  function byId(id, root) {
    if (!id) return null;
    var host = root || document.querySelector('#frame .slide');
    if (!host) return null;
    try {
      return host.querySelector('[data-sfid="' + String(id).replace(/"/g, '') + '"]');
    } catch (_) {
      return null;
    }
  }

  /* ---- Security & URL Validation ---- */
  function safeUrl(raw, allowDataImage) {
    var s = String(raw == null ? '' : raw).replace(/[\s\u0000-\u001f]+/g, '').trim();
    if (!s) return '';
    if (/^#/i.test(s)) return s;
    if (/^https?:\/\//i.test(s) || /^mailto:/i.test(s)) return String(raw).trim();
    if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(s)) return String(raw).trim();
    if (/^data:image\/svg\+xml/i.test(s)) {
      if (allowDataImage && !/<script|on\w+\s*=|javascript:/i.test(String(raw))) return String(raw).trim();
      return '';
    }
    return '';
  }

  function scrubSecretString(text) {
    return String(text || '')
      .replace(/sk-[A-Za-z0-9\-_]{16,}/g, '[REDACTED_KEY]')
      .replace(/AIza[0-9A-Za-z\-_]{25,}/g, '[REDACTED_KEY]')
      .replace(/"(apiKey|apikey|key|token|authorization)"\s*:\s*"[^"]{8,}"/gi, '"$1":"[REDACTED]"');
  }

  /* ---- Command Manager & Undo Grouping ---- */
  var cmdDepth = 0;
  var dirty = false;

  function setDirty(isDirty) {
    dirty = !!isDirty;
    try { localStorage.setItem('slidebeta-dirty', dirty ? '1' : '0'); } catch (_) {}
    var chip = document.getElementById('chip');
    if (chip && !chip.textContent.includes('NOT saved')) {
      if (dirty && !/unsaved/i.test(chip.textContent)) chip.dataset.sfDirty = '1';
      else if (!dirty) delete chip.dataset.sfDirty;
    }
  }

  function group(label, fn) {
    cmdDepth++;
    if (cmdDepth === 1 && typeof window.sfUndoPush === 'function') {
      try { if (typeof _fc === 'function') _fc(); window.sfUndoPush(); } catch (_) {}
    }
    try {
      return typeof fn === 'function' ? fn() : undefined;
    } finally {
      cmdDepth--;
      if (cmdDepth === 0) {
        if (typeof window.sfUndoPush === 'function') {
          try { window.sfUndoPush(true); } catch (_) {}
        }
        setDirty(true);
      }
    }
  }

  /* ---- Crash-Safe Autosave & Recovery Protocol ---- */
  var REC_KEY = 'slidebeta-recovery-v2';
  var LOCK_KEY = 'slidebeta-session-lock';

  function idbOpenRec() {
    return new Promise(function (ok, no) {
      try {
        var r = indexedDB.open('slidebeta', 1);
        r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains('k')) r.result.createObjectStore('k'); };
        r.onsuccess = function () { ok(r.result); };
        r.onerror = function () { no(r.error); };
      } catch (e) { no(e); }
    });
  }

  function writeRecovery(deckJson, force) {
    if (!deckJson || typeof deckJson !== 'string') return;
    try {
      var parsed = JSON.parse(deckJson);
      if (!parsed || !Array.isArray(parsed.slides) || !parsed.slides.length) return;
      var payload = JSON.stringify({
        ts: Date.now(),
        name: parsed.name || 'Untitled presentation',
        count: parsed.slides.length,
        dirty: !!force || dirty,
        json: deckJson
      });
      try { localStorage.setItem(REC_KEY, payload); } catch (_) {
        /* Large deck fallback in IndexedDB */
        idbOpenRec().then(function (db) {
          var tx = db.transaction('k', 'readwrite');
          tx.objectStore('k').put(payload, 'recovery');
          tx.oncomplete = function () { db.close(); };
        }).catch(function () {});
      }
    } catch (_) {}
  }

  function checkRecoveryPrompt() {
    try {
      var wasLocked = localStorage.getItem(LOCK_KEY) === '1';
      localStorage.setItem(LOCK_KEY, '1');
      if (!wasLocked) return;
      var raw = localStorage.getItem(REC_KEY);
      if (!raw) return;
      var rec = JSON.parse(raw);
      if (!rec || !rec.json || !rec.dirty) return;
      var curJson = '';
      try { curJson = localStorage.getItem('slidebeta-deck') || ''; } catch (_) {}
      var dRec = JSON.parse(rec.json);
      var dCur = curJson ? JSON.parse(curJson) : null;
      var recTs = (dRec && dRec.ts) || rec.ts || 0;
      var curTs = (dCur && dCur.ts) || 0;
      if (!rec.count || (dCur && dCur.slides && dCur.slides.length === rec.count && curTs >= recTs && JSON.stringify(dCur.slides) === JSON.stringify(dRec.slides))) {
        return;
      }
      showRecoveryBanner(rec, dRec);
    } catch (_) {}
  }

  function showRecoveryBanner(rec, dRec) {
    if (document.getElementById('sf_recover_bar')) return;
    var bar = document.createElement('div');
    bar.id = 'sf_recover_bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Document recovery');
    bar.style.cssText = 'position:fixed;bottom:16px;left:16px;z-index:100200;background:#1e293b;color:#f8fafc;border:1px solid #60a5fa;border-radius:12px;padding:12px 16px;box-shadow:0 12px 32px rgba(0,0,0,0.45);font:13px/1.4 system-ui,sans-serif;max-width:440px;display:flex;flex-direction:column;gap:8px';
    var title = document.createElement('div');
    title.innerHTML = '<b>Document Recovery Available</b>';
    var desc = document.createElement('div');
    desc.textContent = 'Recovered autosave for "' + String(rec.name || 'Presentation').slice(0, 60) + '" (' + (rec.count || 1) + ' slides from ' + new Date(rec.ts || Date.now()).toLocaleTimeString() + ').';
    var row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end';
    var bKeep = document.createElement('button');
    bKeep.type = 'button';
    bKeep.className = 'btn p';
    bKeep.textContent = 'Restore Autosave';
    bKeep.onclick = function () {
      if (dRec && Array.isArray(dRec.slides) && dRec.slides.length && window.deck) {
        dRec.slides.forEach(function (s) { if (s && typeof s.h === 'string' && typeof window.sfClean === 'function') s.h = window.sfClean(s.h); });
        window.deck = dRec;
        window.cur = Math.min(window.cur || 0, window.deck.slides.length - 1);
        if (typeof window.render === 'function') window.render();
        if (typeof window.flushSave === 'function') window.flushSave();
      }
      bar.remove();
    };
    var bDisc = document.createElement('button');
    bDisc.type = 'button';
    bDisc.className = 'btn';
    bDisc.textContent = 'Dismiss';
    bDisc.onclick = function () {
      try { localStorage.removeItem(REC_KEY); } catch (_) {}
      setDirty(false);
      bar.remove();
    };
    row.appendChild(bKeep);
    row.appendChild(bDisc);
    bar.appendChild(title);
    bar.appendChild(desc);
    bar.appendChild(row);
    document.body.appendChild(bar);
  }

  function markCleanExit() {
    try { localStorage.setItem(LOCK_KEY, '0'); } catch (_) {}
  }

  window.addEventListener('beforeunload', function () {
    if (typeof window.flushSave === 'function') { try { window.flushSave(); } catch (_) {} }
    markCleanExit();
  });

  window.sfDoc = {
    uid: uid,
    ensureIds: ensureIds,
    reassignIds: reassignIds,
    byId: byId,
    safeUrl: safeUrl,
    checkRecoveryPrompt: checkRecoveryPrompt,
    writeRecovery: writeRecovery,
    markCleanExit: markCleanExit,
    showRecoveryBanner: showRecoveryBanner
  };
  window.sfCmd = {
    group: group,
    setDirty: setDirty,
    isDirty: function () { return dirty; },
    push: function (forceDistinct) { if (typeof window.sfUndoPush === 'function') window.sfUndoPush(forceDistinct); }
  };
  window.sfSec = {
    safeUrl: safeUrl,
    scrubSecrets: scrubSecretString
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(checkRecoveryPrompt, 150); });
  } else {
    setTimeout(checkRecoveryPrompt, 150);
  }
})();
