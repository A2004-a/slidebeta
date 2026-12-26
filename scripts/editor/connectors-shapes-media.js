/* SlideBeta Shapes, Sticky Connectors, Crop/Reflection/Aspect-Lock & Media Playback Parity */
(function () {
  'use strict';
  if (window.sfConnectors) return;

  var frame = document.getElementById('frame');
  function say(m) {
    var s = document.getElementById('stat'); if (s) s.textContent = m;
    if (window.sfPowerSuite && window.sfPowerSuite.toast) window.sfPowerSuite.toast(m, 2400);
  }

  /* =========================================================
     1. EXPAND SHAPES LIBRARY (Brackets, Math, Flowchart extras)
     ========================================================= */
  if (window.sfr04 && window.sfr04.shapes) {
    var SH = window.sfr04.shapes;
    SH.Brackets = {
      lbrace: '<path d="M72 4 Q48 4 48 22 V38 Q48 50 28 50 Q48 50 48 62 V78 Q48 96 72 96" fill="none"/>',
      rbrace: '<path d="M28 4 Q52 4 52 22 V38 Q52 50 72 50 Q52 50 52 62 V78 Q52 96 28 96" fill="none"/>',
      lbracket: '<path d="M70 4 H36 V96 H70" fill="none"/>',
      rbracket: '<path d="M30 4 H64 V96 H30" fill="none"/>',
      doublebrace: '<path d="M26 4 Q12 4 12 22 V40 Q12 50 2 50 Q12 50 12 60 V78 Q12 96 26 96 M74 4 Q88 4 88 22 V40 Q88 50 98 50 Q88 50 88 60 V78 Q88 96 74 96" fill="none"/>',
      doublebracket: '<path d="M28 4 H10 V96 H28 M72 4 H90 V96 H72" fill="none"/>'
    };
    SH.Math = {
      plusSign: '<polygon points="36,8 64,8 64,36 92,36 92,64 64,64 64,92 36,92 36,64 8,64 8,36 36,36"/>',
      minusSign: '<rect x="10" y="38" width="80" height="24" rx="4"/>',
      multiplySign: '<polygon points="22,8 50,36 78,8 92,22 64,50 92,78 78,92 50,64 22,92 8,78 36,50 8,22"/>',
      divideSign: '<rect x="10" y="40" width="80" height="20" rx="4"/><circle cx="50" cy="20" r="11"/><circle cx="50" cy="80" r="11"/>',
      equalSign: '<rect x="10" y="24" width="80" height="18" rx="4"/><rect x="10" y="58" width="80" height="18" rx="4"/>',
      notEqualSign: '<rect x="10" y="24" width="80" height="16" rx="4"/><rect x="10" y="60" width="80" height="16" rx="4"/><polygon points="24,88 68,10 80,18 36,94"/>'
    };
  }

  /* =========================================================
     2. ANCHOR-BOUND STICKY CONNECTORS (data-conn-a / data-conn-b)
     ========================================================= */
  var CONN_CSS = document.createElement('style');
  CONN_CSS.textContent = '.sf-port-dot{position:fixed;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#38bdf8;border:2px solid #fff;box-shadow:0 0 6px #0006;z-index:175;pointer-events:none;display:none}' +
    '.sf-port-dot.on{display:block}.sf-port-dot.snap{background:#22c55e;transform:scale(1.45)}' +
    '#sf_crop_ov{position:fixed;z-index:165;border:2px dashed #f59e0b;box-shadow:0 0 0 9999px rgba(0,0,0,0.35);pointer-events:none;display:none}' +
    '#sf_crop_ov .ch{position:absolute;background:#f59e0b;border:1.5px solid #111;pointer-events:auto;touch-action:none}' +
    '#sf_crop_ov .ch.t{top:-5px;left:35%;right:35%;height:8px;cursor:ns-resize}' +
    '#sf_crop_ov .ch.b{bottom:-5px;left:35%;right:35%;height:8px;cursor:ns-resize}' +
    '#sf_crop_ov .ch.l{left:-5px;top:35%;bottom:35%;width:8px;cursor:ew-resize}' +
    '#sf_crop_ov .ch.r{right:-5px;top:35%;bottom:35%;width:8px;cursor:ew-resize}' +
    '#sf_media_panel{position:fixed;right:12px;bottom:50px;width:268px;max-height:76vh;display:none;flex-direction:column;z-index:152;background:var(--panel,#fff);color:inherit;border:1px solid #8886;border-radius:12px;box-shadow:0 10px 30px #0005;font:12px system-ui;overflow:auto}' +
    '#sf_media_panel.on{display:flex}#sf_media_panel header{display:flex;justify-content:space-between;padding:8px 10px;font-weight:700;border-bottom:1px solid #8883}#sf_media_panel .bd{padding:8px 10px;display:flex;flex-direction:column;gap:7px}#sf_media_panel .r{display:flex;align-items:center;gap:6px}#sf_media_panel label{min-width:74px;opacity:.85}#sf_media_panel input[type=number]{width:62px;padding:3px 5px;border:1px solid #8885;border-radius:6px;background:transparent;color:inherit}';
  document.head.appendChild(CONN_CSS);

  function elGeo(el) {
    var l = parseFloat(el.style.left); if (isNaN(l)) l = el.offsetLeft;
    var t = parseFloat(el.style.top); if (isNaN(t)) t = el.offsetTop;
    var w = el.offsetWidth || parseFloat(el.style.width) || 40;
    var h = el.offsetHeight || parseFloat(el.style.height) || 40;
    return { l: l, t: t, w: w, h: h };
  }

  function portsOf(el) {
    var g = elGeo(el);
    return {
      t: { x: g.l + g.w / 2, y: g.t },
      r: { x: g.l + g.w, y: g.t + g.h / 2 },
      b: { x: g.l + g.w / 2, y: g.t + g.h },
      l: { x: g.l, y: g.t + g.h / 2 },
      c: { x: g.l + g.w / 2, y: g.t + g.h / 2 }
    };
  }

  function pickClosestPorts(elA, elB) {
    var pa = portsOf(elA), pb = portsOf(elB);
    var keys = ['t', 'r', 'b', 'l'], bestD = 1e9, pair = ['r', 'l'];
    for (var i = 0; i < 4; i++) {
      for (var j = 0; j < 4; j++) {
        var a = pa[keys[i]], b = pb[keys[j]];
        var d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < bestD) { bestD = d; pair = [keys[i], keys[j]]; }
      }
    }
    return pair;
  }

  function applyConnectorCoords(lineEl, p1, p2) {
    if (!lineEl || !lineEl.hasAttribute('data-sfr-line')) return;
    var dx = Math.abs(p2.x - p1.x), dy = Math.abs(p2.y - p1.y);
    var bw = Math.max(24, Math.round(dx)), bh = Math.max(24, Math.round(dy));
    var x0 = dx < 24 ? (p1.x + p2.x) / 2 - 12 : Math.min(p1.x, p2.x);
    var y0 = dy < 24 ? (p1.y + p2.y) / 2 - 12 : Math.min(p1.y, p2.y);
    lineEl.style.left = Math.round(x0) + 'px';
    lineEl.style.top = Math.round(y0) + 'px';
    lineEl.style.width = bw + 'px';
    lineEl.style.height = bh + 'px';
    var m = {};
    try { m = JSON.parse(lineEl.dataset.sfrLine || '{}'); } catch (_) {}
    m.t = m.t || 'e'; m.c = m.c || '#2a5bff'; m.w = m.w || 3; m.d = m.d || ''; m.h1 = m.h1 || 'none'; m.h2 = m.h2 || 'arrow';
    m.a = [(p1.x - x0) / bw, (p1.y - y0) / bh, (p2.x - x0) / bw, (p2.y - y0) / bh];
    lineEl.dataset.sfrLine = JSON.stringify(m);
    if (window.sfr05 && typeof window.sfr05.render === 'function') window.sfr05.render(lineEl);
  }

  function updateAll(slideRoot) {
    var sl = slideRoot || (frame && frame.querySelector('.slide'));
    if (!sl || !window.sfDoc) return;
    var conns = sl.querySelectorAll('[data-sfr-line][data-conn-a],[data-sfr-line][data-conn-b]');
    for (var i = 0; i < conns.length; i++) {
      var ln = conns[i], m = {};
      try { m = JSON.parse(ln.dataset.sfrLine || '{}'); } catch (_) { continue; }
      var w = ln.offsetWidth || 1, h = ln.offsetHeight || 1, l = ln.offsetLeft, t = ln.offsetTop;
      var a = m.a || [0, 0.5, 1, 0.5];
      var p1 = { x: l + a[0] * w, y: t + a[1] * h };
      var p2 = { x: l + a[2] * w, y: t + a[3] * h };
      var ca = ln.getAttribute('data-conn-a'), cb = ln.getAttribute('data-conn-b');
      if (ca) {
        var pa = ca.split(':'), elA = window.sfDoc.byId(pa[0], sl);
        if (elA) p1 = portsOf(elA)[pa[1] || 'c'] || p1;
      }
      if (cb) {
        var pb = cb.split(':'), elB = window.sfDoc.byId(pb[0], sl);
        if (elB) p2 = portsOf(elB)[pb[1] || 'c'] || p2;
      }
      applyConnectorCoords(ln, p1, p2);
    }
  }

  function connect(elA, elB, opts) {
    var sl = frame && frame.querySelector('.slide');
    if (!sl || !elA || !elB || elA === elB || !window.sfr05) return null;
    if (window.sfDoc && window.sfDoc.ensureIds) window.sfDoc.ensureIds(sl);
    var idA = elA.getAttribute('data-sfid'), idB = elB.getAttribute('data-sfid');
    if (!idA || !idB) return null;
    opts = opts || {};
    var ports = pickClosestPorts(elA, elB);
    var portA = opts.portA || ports[0], portB = opts.portB || ports[1];
    window.sfr05.add({ t: opts.type || 'e', h2: opts.h2 || 'arrow', c: opts.color || '#2a5bff', w: opts.width || 3 });
    var lines = sl.querySelectorAll('[data-sfr-line]');
    var ln = lines[lines.length - 1];
    if (!ln) return null;
    ln.classList.add('fx');
    if (window.sfDoc && window.sfDoc.ensureIds) window.sfDoc.ensureIds(sl);
    ln.setAttribute('data-conn-a', idA + ':' + portA);
    ln.setAttribute('data-conn-b', idB + ':' + portB);
    updateAll(sl);
    if (typeof commit === 'function') commit();
    if (typeof hpush === 'function') hpush(true);
    return ln;
  }

  function nearestSnapTarget(slideX, slideY, excludeEl) {
    var sl = frame && frame.querySelector('.slide');
    if (!sl || !window.sfDoc) return null;
    window.sfDoc.ensureIds(sl);
    var cands = sl.querySelectorAll('[data-sfid]');
    var best = null, bestD = 24;
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (el === excludeEl || el.hasAttribute('data-sfr-line') || el.classList.contains('s')) continue;
      var pts = portsOf(el);
      ['t', 'r', 'b', 'l'].forEach(function (pk) {
        var pt = pts[pk];
        var d = Math.hypot(pt.x - slideX, pt.y - slideY);
        if (d < bestD) { bestD = d; best = { el: el, id: el.getAttribute('data-sfid'), port: pk, pt: pt }; }
      });
    }
    return best;
  }

  /* Add "Connect 2 selected shapes" button into Lines menu #sfr_lm */
  var lm = document.getElementById('sfr_lm');
  if (lm && !document.getElementById('sf_conn_sel_btn')) {
    var bConn = document.createElement('button');
    bConn.type = 'button';
    bConn.id = 'sf_conn_sel_btn';
    bConn.textContent = '🔗 Connect 2 selected';
    bConn.title = 'Attach a smart sticky connector between two selected shapes';
    bConn.onclick = function () {
      lm.classList.remove('on');
      var selList = (window.sfq2 && window.sfq2.current) ? window.sfq2.current() : [];
      if (selList.length < 2) return say('Select 2 shapes (Shift+click), then click Connect 2 selected');
      connect(selList[0], selList[1], { type: 'e', h2: 'arrow' });
      say('Sticky connector attached (follows both shapes when moved)');
    };
    lm.appendChild(bConn);
  }

  /* =========================================================
     3. FREEFORM POLYGON / SCRIBBLE DRAWING TOOL
     ========================================================= */
  var freeState = null;
  function startFreeform(mode) {
    var sl = frame && frame.querySelector('.slide');
    if (!sl) return;
    if (freeState) cancelFreeform();
    var rect = sl.getBoundingClientRect(), k = rect.width / (window.SFW || 960);
    var ov = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ov.id = 'sf_free_svg';
    ov.setAttribute('viewBox', '0 0 ' + (window.SFW || 960) + ' ' + (window.SFH || 540));
    ov.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:180;cursor:crosshair;background:rgba(42,91,255,0.04)';
    var pl = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    pl.setAttribute('fill', mode === 'poly' ? 'rgba(42,91,255,0.18)' : 'none');
    pl.setAttribute('stroke', '#2a5bff');
    pl.setAttribute('stroke-width', '3');
    ov.appendChild(pl);
    sl.appendChild(ov);
    var pts = [], drawing = false;
    var toSlide = function (e) {
      var r = sl.getBoundingClientRect();
      return [Math.round((e.clientX - r.left) / (r.width / (window.SFW || 960))), Math.round((e.clientY - r.top) / (r.height / (window.SFH || 540)))];
    };
    var redraw = function () { pl.setAttribute('points', pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ')); };
    var finish = function () {
      ov.remove();
      document.removeEventListener('keydown', onKey);
      freeState = null;
      if (pts.length < 2) return;
      var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
      var minX = Math.min.apply(0, xs), maxX = Math.max.apply(0, xs), minY = Math.min.apply(0, ys), maxY = Math.max.apply(0, ys);
      var bw = Math.max(24, maxX - minX), bh = Math.max(24, maxY - minY);
      var dStr = pts.map(function (p, i) {
        return (i === 0 ? 'M' : 'L') + (((p[0] - minX) / bw) * 100).toFixed(1) + ' ' + (((p[1] - minY) / bh) * 100).toFixed(1);
      }).join(' ') + (mode === 'poly' ? ' Z' : '');
      var wrap = document.createElement('div');
      wrap.className = 'fx';
      wrap.setAttribute('data-sfr-shape', 'Freeform/custom');
      wrap.style.cssText = 'position:absolute;left:' + minX + 'px;top:' + minY + 'px;width:' + bw + 'px;height:' + bh + 'px;--sfr-f:' + (mode === 'poly' ? '#2a5bff' : 'transparent') + ';--sfr-s:#1a3fb0;--sfr-w:3';
      wrap.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:var(--sfr-f);stroke:var(--sfr-s);stroke-width:var(--sfr-w);stroke-linejoin:round"><path vector-effect="non-scaling-stroke" d="' + dStr + '"/></svg>';
      sl.appendChild(wrap);
      if (typeof prep === 'function') prep();
      if (typeof commit === 'function') commit();
      if (typeof hpush === 'function') hpush(true);
      if (window.sfq2 && window.sfq2.set) window.sfq2.set([wrap]);
      say('Freeform shape created');
    };
    var onKey = function (e) { if (e.key === 'Enter') finish(); else if (e.key === 'Escape') cancelFreeform(); };
    document.addEventListener('keydown', onKey);
    if (mode === 'scribble') {
      ov.onpointerdown = function (e) { drawing = true; pts = [toSlide(e)]; redraw(); };
      ov.onpointermove = function (e) { if (!drawing) return; var p = toSlide(e); if (Math.hypot(p[0] - pts[pts.length - 1][0], p[1] - pts[pts.length - 1][1]) >= 4) { pts.push(p); redraw(); } };
      ov.onpointerup = finish;
    } else {
      ov.onclick = function (e) { pts.push(toSlide(e)); redraw(); };
      ov.ondblclick = finish;
    }
    freeState = { finish: finish, ov: ov, onKey: onKey };
    say(mode === 'scribble' ? 'Drag to draw freehand stroke' : 'Click vertices to draw polygon · Double-click or Enter to finish');
  }
  function cancelFreeform() {
    if (!freeState) return;
    freeState.ov.remove();
    document.removeEventListener('keydown', freeState.onKey);
    freeState = null;
  }

  /* =========================================================
     4. INTERACTIVE ON-CANVAS CROP, ASPECT LOCK, REFLECTION & COMPRESS
     ========================================================= */
  var cropOv = document.createElement('div');
  cropOv.id = 'sf_crop_ov';
  cropOv.innerHTML = '<div class="ch t" data-c="ct"></div><div class="ch r" data-c="cr"></div><div class="ch b" data-c="cb"></div><div class="ch l" data-c="cl"></div>';
  document.body.appendChild(cropOv);
  var cropImg = null;

  function placeCropOverlay() {
    if (!cropImg || !cropImg.isConnected) { cropOv.style.display = 'none'; cropImg = null; return; }
    var r = cropImg.getBoundingClientRect();
    var s = {}; try { s = JSON.parse(cropImg.dataset.sfrf || '{}'); } catch (_) {}
    var ct = (+s.ct || 0) / 100, cr = (+s.cr || 0) / 100, cb = (+s.cb || 0) / 100, cl = (+s.cl || 0) / 100;
    cropOv.style.display = 'block';
    cropOv.style.left = (r.left + r.width * cl) + 'px';
    cropOv.style.top = (r.top + r.height * ct) + 'px';
    cropOv.style.width = Math.max(20, r.width * (1 - cl - cr)) + 'px';
    cropOv.style.height = Math.max(20, r.height * (1 - ct - cb)) + 'px';
  }

  cropOv.addEventListener('pointerdown', function (e) {
    var k = e.target.dataset && e.target.dataset.c;
    if (!k || !cropImg) return;
    e.preventDefault(); e.stopPropagation();
    var r = cropImg.getBoundingClientRect();
    var st = {}; try { st = JSON.parse(cropImg.dataset.sfrf || '{}'); } catch (_) {}
    var x0 = e.clientX, y0 = e.clientY, v0 = +st[k] || 0;
    function mv(ev) {
      var pctDelta = (k === 'ct') ? ((ev.clientY - y0) / r.height * 100)
        : (k === 'cb') ? ((y0 - ev.clientY) / r.height * 100)
        : (k === 'cl') ? ((ev.clientX - x0) / r.width * 100)
        : ((x0 - ev.clientX) / r.width * 100);
      st[k] = Math.max(0, Math.min(45, Math.round((v0 + pctDelta) * 10) / 10));
      if (window.sfr03) window.sfr03.apply(cropImg, st);
      placeCropOverlay();
    }
    function up() {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
      if (typeof commit === 'function') commit();
      if (typeof hpush === 'function') hpush(true);
    }
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });

  document.addEventListener('pointerdown', function (e) {
    if (cropImg && !cropOv.contains(e.target) && e.target !== cropImg) {
      cropImg = null; cropOv.style.display = 'none';
    }
  });

  function toggleInteractiveCrop() {
    var t = window.sel;
    var im = t && (t.tagName === 'IMG' ? t : t.querySelector('img'));
    if (!im) { say('Select an image first'); return false; }
    if (cropImg === im) { cropImg = null; cropOv.style.display = 'none'; return false; }
    cropImg = im;
    placeCropOverlay();
    say('Drag amber edge handles to crop image (click outside to finish)');
    return true;
  }

  function toggleAspectLock() {
    var t = window.sel;
    if (!t || !t.isConnected) { say('Select an item first'); return false; }
    if (typeof hpush === 'function') hpush(true);
    if (t.dataset.lockAr === '1') { delete t.dataset.lockAr; say('Aspect ratio unlocked'); }
    else { t.dataset.lockAr = '1'; say('Aspect ratio locked'); }
    if (typeof commit === 'function') commit();
    return t.dataset.lockAr === '1';
  }

  function toggleImageReflection() {
    var t = window.sel;
    var im = t && (t.tagName === 'IMG' ? t : t.querySelector('img'));
    var tgt = im || t;
    if (!tgt || !tgt.isConnected) { say('Select an image or shape first'); return false; }
    if (typeof hpush === 'function') hpush(true);
    if (tgt.dataset.sfReflect === '1') {
      delete tgt.dataset.sfReflect;
      tgt.style.webkitBoxReflect = '';
      say('Reflection removed');
    } else {
      tgt.dataset.sfReflect = '1';
      tgt.style.webkitBoxReflect = 'below 6px linear-gradient(transparent 35%, rgba(255,255,255,0.32))';
      say('Reflection effect applied');
    }
    if (typeof commit === 'function') commit();
    return tgt.dataset.sfReflect === '1';
  }

  /* =========================================================
     5. MEDIA PLAYBACK INSPECTOR & SLIDESHOW SYNCHRONIZER
     ========================================================= */
  var mp = document.createElement('div');
  mp.id = 'sf_media_panel';
  mp.innerHTML = '<header><span>Media Playback</span><button type="button" id="sf_mp_x" style="border:0;background:none;color:inherit;cursor:pointer">✕</button></header><div class="bd">' +
    '<div class="r"><label><input type="checkbox" id="sf_mp_auto"> Autoplay</label><label><input type="checkbox" id="sf_mp_loop"> Loop</label></div>' +
    '<div class="r"><label>Volume</label><input type="range" id="sf_mp_vol" min="0" max="100" value="100"><span id="sf_mp_vol_v">100%</span></div>' +
    '<div class="r"><label>Start (s)</label><input type="number" id="sf_mp_st" min="0" step="0.5" value="0"><label style="min-width:46px">End (s)</label><input type="number" id="sf_mp_en" min="0" step="0.5" value="0"></div>' +
    '<div class="r" style="gap:6px"><button type="button" class="btn" id="sf_mp_poster">📷 Set poster frame</button></div>' +
    '<small id="sf_mp_compat" style="opacity:.75"></small>' +
    '</div>';
  document.body.appendChild(mp);
  var activeMediaEl = null;

  function getMediaCfg(mEl) {
    try { return Object.assign({ autoplay: false, loop: false, vol: 1, start: 0, end: 0 }, JSON.parse(mEl.getAttribute('data-media') || '{}')); }
    catch (_) { return { autoplay: false, loop: false, vol: 1, start: 0, end: 0 }; }
  }
  function saveMediaCfg(mEl, cfg) {
    mEl.setAttribute('data-media', JSON.stringify(cfg));
    mEl.loop = !!cfg.loop;
    mEl.volume = Math.max(0, Math.min(1, +cfg.vol));
    if (typeof commit === 'function') commit();
  }
  function showMediaPanel(mEl) {
    activeMediaEl = mEl;
    var cfg = getMediaCfg(mEl);
    document.getElementById('sf_mp_auto').checked = !!cfg.autoplay;
    document.getElementById('sf_mp_loop').checked = !!cfg.loop;
    document.getElementById('sf_mp_vol').value = Math.round((cfg.vol == null ? 1 : cfg.vol) * 100);
    document.getElementById('sf_mp_vol_v').textContent = Math.round((cfg.vol == null ? 1 : cfg.vol) * 100) + '%';
    document.getElementById('sf_mp_st').value = cfg.start || 0;
    document.getElementById('sf_mp_en').value = cfg.end || 0;
    var tag = mEl.tagName.toLowerCase();
    var mime = tag === 'video' ? 'video/mp4; codecs="avc1.42E01E"' : 'audio/mpeg';
    var ok = mEl.canPlayType ? (mEl.canPlayType(mime) || 'maybe') : 'ok';
    document.getElementById('sf_mp_compat').textContent = tag.toUpperCase() + ' format support: ' + ok;
    document.getElementById('sf_mp_poster').style.display = tag === 'video' ? '' : 'none';
    mp.classList.add('on');
  }
  mp.querySelector('#sf_mp_x').onclick = function () { mp.classList.remove('on'); activeMediaEl = null; };
  ['sf_mp_auto', 'sf_mp_loop', 'sf_mp_vol', 'sf_mp_st', 'sf_mp_en'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function () {
      if (!activeMediaEl) return;
      var c = getMediaCfg(activeMediaEl);
      c.autoplay = document.getElementById('sf_mp_auto').checked;
      c.loop = document.getElementById('sf_mp_loop').checked;
      c.vol = (+document.getElementById('sf_mp_vol').value) / 100;
      document.getElementById('sf_mp_vol_v').textContent = Math.round(c.vol * 100) + '%';
      c.start = Math.max(0, +document.getElementById('sf_mp_st').value || 0);
      c.end = Math.max(0, +document.getElementById('sf_mp_en').value || 0);
      saveMediaCfg(activeMediaEl, c);
    });
  });
  document.getElementById('sf_mp_poster').onclick = function () {
    if (!activeMediaEl || activeMediaEl.tagName !== 'VIDEO') return;
    try {
      var cv = document.createElement('canvas');
      cv.width = activeMediaEl.videoWidth || 640; cv.height = activeMediaEl.videoHeight || 360;
      cv.getContext('2d').drawImage(activeMediaEl, 0, 0, cv.width, cv.height);
      activeMediaEl.poster = cv.toDataURL('image/jpeg', 0.85);
      if (typeof commit === 'function') commit();
      say('Poster frame captured onto video');
    } catch (_) {
      say('Seek video forward first or check CORS');
    }
  };

  if (frame) {
    frame.addEventListener('click', function (e) {
      var m = e.target.closest && e.target.closest('video,audio,[data-shape="S-Media"]');
      var mediaNode = m ? (/^(VIDEO|AUDIO)$/.test(m.tagName) ? m : m.querySelector('video,audio')) : null;
      if (mediaNode && frame.contains(mediaNode)) showMediaPanel(mediaNode);
      else if (mp.classList.contains('on')) { mp.classList.remove('on'); activeMediaEl = null; }
    });
  }

  /* Hook Slideshow lifecycle for Autoplay / Loop / Volume / Start & End Trim */
  function syncPresMedia() {
    var pres = document.getElementById('pres');
    if (!pres) return;
    var active = pres.classList.contains('on');
    pres.querySelectorAll('video,audio').forEach(function (m) {
      if (!active) { try { m.pause(); } catch (_) {} return; }
      var c = getMediaCfg(m);
      try { m.volume = Math.max(0, Math.min(1, c.vol == null ? 1 : c.vol)); } catch (_) {}
      m.loop = !!c.loop;
      if (c.start > 0 && m.currentTime < c.start) { try { m.currentTime = c.start; } catch (_) {} }
      if (c.end > 0 && !m._sfTrimHooked) {
        m._sfTrimHooked = true;
        m.addEventListener('timeupdate', function () {
          var cfg2 = getMediaCfg(m);
          if (cfg2.end > 0 && m.currentTime >= cfg2.end) {
            if (cfg2.loop) { m.currentTime = cfg2.start || 0; m.play().catch(function () {}); }
            else { m.pause(); m.currentTime = cfg2.start || 0; }
          }
        });
      }
      if (c.autoplay) m.play().catch(function () {});
    });
  }
  ['show', 'stop'].forEach(function (fn) {
    if (typeof window[fn] === 'function') {
      var orig = window[fn];
      window[fn] = function () {
        if (fn === 'stop') {
          var pr = document.getElementById('pres');
          if (pr) pr.querySelectorAll('video,audio').forEach(function (m) { try { m.pause(); } catch (_) {} });
        }
        var r = orig.apply(this, arguments);
        if (fn === 'show') syncPresMedia();
        return r;
      };
    }
  });

  /* Mount Freeform & Picture Tools in UI & Ribbon */
  function mountUi() {
    var tools = document.getElementById('tools');
    if (tools && !document.getElementById('sf_free_poly_btn')) {
      var b1 = document.createElement('button');
      b1.type = 'button'; b1.className = 'btn'; b1.id = 'sf_free_poly_btn'; b1.textContent = '✏ Freeform polygon';
      b1.onclick = function () { startFreeform('poly'); };
      tools.appendChild(b1);

      var b2 = document.createElement('button');
      b2.type = 'button'; b2.className = 'btn'; b2.id = 'sf_free_draw_btn'; b2.textContent = '〰 Freehand draw';
      b2.onclick = function () { startFreeform('scribble'); };
      tools.appendChild(b2);

      var b3 = document.createElement('button');
      b3.type = 'button'; b3.className = 'btn'; b3.id = 'sf_lock_ar_btn'; b3.textContent = '🔒 Lock ratio';
      b3.onclick = toggleAspectLock;
      tools.appendChild(b3);

      var b4 = document.createElement('button');
      b4.type = 'button'; b4.className = 'btn'; b4.id = 'sf_reflect_btn'; b4.textContent = '◫ Reflection';
      b4.onclick = toggleImageReflection;
      tools.appendChild(b4);

      var b5 = document.createElement('button');
      b5.type = 'button'; b5.className = 'btn'; b5.id = 'sf_crop_drag_btn'; b5.textContent = '✂ Drag crop';
      b5.onclick = toggleInteractiveCrop;
      tools.appendChild(b5);
    }
    var rb = window.sfRibbon;
    if (rb && rb.tabs && rb.tabs.Insert) {
      var gIll = rb.tabs.Insert.find(function (g) { return g[0] === 'Illustrations'; });
      if (gIll) ['#sf_free_poly_btn', '#sf_free_draw_btn'].forEach(function (id) { if (!gIll[1].includes(id)) gIll[1].push(id); });
      var gPic = rb.tabs.Insert.find(function (g) { return g[0] === 'Picture format'; });
      if (gPic) ['#sf_lock_ar_btn', '#sf_reflect_btn', '#sf_crop_drag_btn'].forEach(function (id) { if (!gPic[1].includes(id)) gPic[1].push(id); });
      if (typeof rb.render === 'function') rb.render();
    }
  }

  window.sfConnectors = { connect: connect, updateAll: updateAll, portsOf: portsOf, nearestSnap: nearestSnapTarget, applyCoords: applyConnectorCoords };
  window.sfFreeform = { start: startFreeform, cancel: cancelFreeform };
  window.sfPicPlus = { toggleCrop: toggleInteractiveCrop, toggleAspectLock: toggleAspectLock, toggleReflection: toggleImageReflection };
  window.sfMedia = { showPanel: showMediaPanel, syncPres: syncPresMedia, getCfg: getMediaCfg, saveCfg: saveMediaCfg };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUi);
  else mountUi();
})();
