/* SlideBeta Milestone 5: Centralized Animation Clock, Exit/Emphasis/Trigger/Multi-Anim Engine & Full Transition Suite */
(function () {
  'use strict';
  if (window.sfAnimClock) return;

  function $(s, r) { return (r || document).querySelector(s); }
  function say(m) {
    var s = $('#stat'); if (s) s.textContent = m;
    if (window.sfPowerSuite && window.sfPowerSuite.toast) window.sfPowerSuite.toast(m, 2200);
  }

  /* =========================================================
     1. KEYFRAMES: EXIT, EMPHASIS, ENTRANCE & FULL TRANSITIONS
     ========================================================= */
  var PRO_CSS =
    /* Entrance additions */
    '@keyframes anapp{0%{opacity:0}100%{opacity:1}}' +
    '@keyframes anspl{0%{clip-path:inset(0 50% 0 50%)}100%{clip-path:inset(0 0 0 0)}}' +
    '@keyframes anrb{0%{clip-path:polygon(0 0,10% 0,10% 100%,0 100%,25% 0,35% 0,35% 100%,25% 100%,60% 0,70% 0,70% 100%,60% 100%)}100%{clip-path:polygon(0 0,100% 0,100% 100%,0 100%,0 0,100% 0,100% 100%,0 100%,0 0,100% 0,100% 100%,0 100%)}}' +
    /* Emphasis additions */
    '@keyframes anespn{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}' +
    '@keyframes anegrw{0%,100%{scale:1}50%{scale:1.22}}' +
    '@keyframes anettr{0%,100%{rotate:0deg}25%{rotate:8deg}75%{rotate:-8deg}}' +
    '@keyframes anetrn{0%,100%{opacity:1}50%{opacity:.25}}' +
    '@keyframes aneclr{0%,100%{filter:hue-rotate(0deg)}50%{filter:hue-rotate(150deg) saturate(1.4)}}' +
    '@keyframes aneund{0%,100%{text-decoration-color:transparent}50%{text-decoration:underline;text-decoration-thickness:3px;text-decoration-color:currentColor}}' +
    /* Exit animations (stay hidden at 100% via fill-mode forwards/both) */
    '@keyframes anxap{0%{opacity:1}99%{opacity:1}100%{opacity:0}}' +
    '@keyframes anxfd{0%{opacity:1}100%{opacity:0}}' +
    '@keyframes anxfl{0%{opacity:1;translate:0 0}100%{opacity:0;translate:0 90px}}' +
    '@keyframes anxflf{0%{opacity:1;translate:0 0}100%{opacity:0;translate:-120px 0}}' +
    '@keyframes anxfrt{0%{opacity:1;translate:0 0}100%{opacity:0;translate:120px 0}}' +
    '@keyframes anxflt{0%{opacity:1;translate:0 0}100%{opacity:0;translate:0 -55px;filter:blur(4px)}}' +
    '@keyframes anxzm{0%{opacity:1;scale:1}100%{opacity:0;scale:1.45}}' +
    '@keyframes anxsh{0%{opacity:1;scale:1}100%{opacity:0;scale:.25}}' +
    '@keyframes anxwp{0%{clip-path:inset(0 0 0 0);opacity:1}100%{clip-path:inset(0 0 0 100%);opacity:0}}' +
    /* PowerPoint Transition Keyframes (supporting directional variants) */
    '@keyframes tpush{from{translate:100% 0}to{translate:0 0}}' +
    '@keyframes tpush_r{from{translate:-100% 0}to{translate:0 0}}' +
    '@keyframes tpush_u{from{translate:0 100%}to{translate:0 0}}' +
    '@keyframes tpush_d{from{translate:0 -100%}to{translate:0 0}}' +
    '@keyframes tsplit{from{clip-path:inset(0 50% 0 50%)}to{clip-path:inset(0 0 0 0)}}' +
    '@keyframes tsplit_v{from{clip-path:inset(50% 0 50% 0)}to{clip-path:inset(0 0 0 0)}}' +
    '@keyframes trev{from{opacity:.15;translate:-40px 0;filter:brightness(.5)}to{opacity:1;translate:0 0;filter:none}}' +
    '@keyframes trev_r{from{opacity:.15;translate:40px 0;filter:brightness(.5)}to{opacity:1;translate:0 0;filter:none}}' +
    '@keyframes tbars{0%{clip-path:inset(0 90% 0 0)}40%{clip-path:inset(0 45% 0 0)}75%{clip-path:inset(0 15% 0 0)}100%{clip-path:inset(0 0 0 0)}}' +
    '@keyframes tshape{from{clip-path:circle(0% at 50% 50%)}to{clip-path:circle(150% at 50% 50%)}}' +
    '@keyframes tuncv{from{clip-path:inset(0 0 0 100%);translate:-60px 0}to{clip-path:inset(0 0 0 0);translate:0 0}}' +
    '@keyframes tcov{from{clip-path:inset(0 100% 0 0);translate:60px 0}to{clip-path:inset(0 0 0 0);translate:0 0}}' +
    '@keyframes tflsh{0%{opacity:1;filter:brightness(3.5)}100%{opacity:1;filter:none}}' +
    /* Multi-anim queue pane styling */
    '#sfa_multi_box{margin-top:8px;padding-top:8px;border-top:1px solid #8884}' +
    '#sfa_multi_list{display:flex;flex-direction:column;gap:4px;margin-top:4px}' +
    '#sfa_multi_row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}' +
    '.sfa-qitem{display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:6px;background:#2a5bff18;font-size:11px}' +
    '.sf-pt-handle{pointer-events:auto;cursor:grab}' +
    '#sf_tr_bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center}';

  var stEl = document.getElementById('sfa_pro_css') || document.createElement('style');
  stEl.id = 'sfa_pro_css';
  stEl.textContent = PRO_CSS;
  document.head.appendChild(stEl);

  /* =========================================================
     2. RESTORE & EXPAND #anm OPTIONS (ENTRANCE, EMPHASIS, EXIT)
     ========================================================= */
  var anm = $('#anm');
  if (anm) {
    var addOpts = function (groupLabel, pairs) {
      var og = [].find.call(anm.querySelectorAll('optgroup'), function (g) { return g.label === groupLabel; });
      if (!og) {
        og = document.createElement('optgroup');
        og.label = groupLabel;
        anm.appendChild(og);
      }
      pairs.forEach(function (pr) {
        if (!anm.querySelector('option[value="' + pr[0] + '"]')) {
          var o = document.createElement('option');
          o.value = pr[0];
          o.textContent = pr[1];
          og.appendChild(o);
        }
      });
    };
    addOpts('Entrance', [['app', 'Appear'], ['spl', 'Split'], ['rb', 'Random Bars']]);
    addOpts('Emphasis', [['espn', 'Spin'], ['egrw', 'Grow / Shrink'], ['ettr', 'Teeter'], ['etrn', 'Transparency'], ['eclr', 'Color Change'], ['eund', 'Underline']]);
    addOpts('Exit', [['xap', 'Disappear'], ['xfd', 'Fade Out'], ['xfl', 'Fly Out (Down)'], ['xflf', 'Fly Out (Left)'], ['xfrt', 'Fly Out (Right)'], ['xflt', 'Float Out'], ['xzm', 'Zoom Out'], ['xsh', 'Shrink'], ['xwp', 'Wipe Out']]);
  }

  /* =========================================================
     3. FULL TRANSITION ENGINE (#tr / #str + DIRECTION/DURATION/SOUND/APPLY ALL)
     ========================================================= */
  var EXTRA_TRANS = [
    ['tpush', 'Push'],
    ['tsplit', 'Split'],
    ['trev', 'Reveal'],
    ['tbars', 'Random Bars'],
    ['tshape', 'Shape'],
    ['tuncv', 'Uncover'],
    ['tcov', 'Cover'],
    ['tflsh', 'Flash']
  ];
  ['#tr', '#str'].forEach(function (selId) {
    var selEl = $(selId);
    if (!selEl) return;
    EXTRA_TRANS.forEach(function (t) {
      if (!selEl.querySelector('option[value="' + t[0] + '"]')) {
        var o = document.createElement('option');
        o.value = t[0];
        o.textContent = t[1];
        selEl.appendChild(o);
      }
    });
  });

  function playTransSound(snd) {
    if (!snd || snd === 'none') return;
    if (window.sfPowerSuite && window.sfPowerSuite.playSfx) {
      try { window.sfPowerSuite.playSfx(snd); } catch (_) {}
      return;
    }
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx(), osc = ctx.createOscillator(), g = ctx.createGain();
      osc.frequency.value = snd === 'click' ? 660 : (snd === 'whoosh' ? 320 : 880);
      g.gain.setValueAtTime(0.08, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.25);
    } catch (_) {}
  }

  function applySlideTransition(slideDom, slideObj) {
    if (!slideDom || !slideObj) return;
    var tr = slideObj.tr || (window.deck && window.deck.tr) || '';
    if (!tr || tr === 'none') return;
    var dir = slideObj.trDir || (window.deck && window.deck.trDir) || '';
    var dur = parseFloat(slideObj.trDur || (window.deck && window.deck.trDur)) || 0.55;
    var key = tr;
    if (tr === 'tpush' && (dir === 'r' || dir === 'u' || dir === 'd')) key = 'tpush_' + dir;
    else if (tr === 'tsplit' && dir === 'v') key = 'tsplit_v';
    else if (tr === 'trev' && dir === 'r') key = 'trev_r';
    slideDom.style.animation = key + ' ' + dur + 's ease both';
    var snd = slideObj.trSound || (window.deck && window.deck.trSound) || 'none';
    playTransSound(snd);
  }

  function previewCurrentTransition() {
    var fSlide = $('#frame .slide');
    var slObj = window.deck && window.deck.slides[window.cur];
    if (!fSlide || !slObj) return;
    fSlide.style.animation = 'none';
    void fSlide.offsetWidth;
    applySlideTransition(fSlide, slObj);
    setTimeout(function () { if (fSlide.isConnected) fSlide.style.removeProperty('animation'); }, 2200);
  }

  function applyTransitionAll() {
    if (!window.deck || !window.deck.slides) return;
    if (typeof window.hpush === 'function') window.hpush(true);
    var curSlide = window.deck.slides[window.cur] || {};
    var tr = curSlide.tr || $('#str').value || $('#tr').value || '';
    var trDir = curSlide.trDir || ($('#sf_tr_dir') ? $('#sf_tr_dir').value : '');
    var trDur = curSlide.trDur || ($('#sf_tr_dur') ? +$('#sf_tr_dur').value : 0.55);
    var trSound = curSlide.trSound || ($('#sf_tr_snd') ? $('#sf_tr_snd').value : 'none');
    window.deck.tr = tr;
    window.deck.trDir = trDir;
    window.deck.trDur = trDur;
    window.deck.trSound = trSound;
    window.deck.slides.forEach(function (s) {
      s.tr = tr; s.trDir = trDir; s.trDur = trDur; s.trSound = trSound;
    });
    if ($('#tr')) $('#tr').value = tr;
    if (typeof window.save === 'function') window.save();
    if (typeof window.hpush === 'function') window.hpush(true);
    say('Transition "' + (tr || 'none') + '" applied to all ' + window.deck.slides.length + ' slides');
  }

  /* =========================================================
     4. CENTRALIZED CLOCK & MULTI-ANIMATION + TRIGGER ENGINE
     ========================================================= */
  var clockState = { paused: false, activeSlide: null, triggersBound: false };
  var copiedAnimSettings = null;

  function getAnimQueue(el) {
    if (!el) return [];
    var list = [];
    try {
      if (el.dataset.anl) list = JSON.parse(el.dataset.anl) || [];
    } catch (_) { list = []; }
    if (!list.length && el.dataset.an) {
      list = [{
        an: el.dataset.an,
        as: el.dataset.as || 'after',
        ad: parseFloat(el.dataset.ad) || 0.6,
        ay: parseFloat(el.dataset.ay) || 0,
        ae: el.dataset.ae || 'ease',
        rep: el.dataset.arep || '1',
        trig: el.dataset.atrig || ''
      }];
    }
    return list;
  }

  function setAnimQueue(el, list) {
    if (!el) return;
    if (!list || !list.length) {
      delete el.dataset.anl;
      delete el.dataset.an;
      delete el.dataset.atrig;
      delete el.dataset.arep;
      return;
    }
    el.dataset.anl = JSON.stringify(list);
    /* Keep single-effect primary fields synchronized for backwards compatibility & PPTX */
    var first = list[0];
    el.dataset.an = first.an;
    if (first.as) el.dataset.as = first.as; else delete el.dataset.as;
    if (first.ad) el.dataset.ad = String(first.ad);
    if (first.ay) el.dataset.ay = String(first.ay); else delete el.dataset.ay;
    if (first.ae) el.dataset.ae = first.ae; else delete el.dataset.ae;
    if (first.rep && first.rep !== '1') el.dataset.arep = String(first.rep); else delete el.dataset.arep;
    if (first.trig) el.dataset.atrig = first.trig; else delete el.dataset.atrig;
  }

  function addEffectToElement(el, cfg) {
    if (!el || !cfg || !cfg.an) return false;
    if (typeof window.hpush === 'function') window.hpush(true);
    var q = getAnimQueue(el);
    q.push({
      an: cfg.an,
      as: cfg.as || (q.length ? 'after' : 'click'),
      ad: parseFloat(cfg.ad) || 0.6,
      ay: parseFloat(cfg.ay) || 0,
      ae: cfg.ae || 'ease',
      rep: cfg.rep || '1',
      trig: cfg.trig || ''
    });
    setAnimQueue(el, q);
    if (typeof window.commit === 'function') window.commit();
    if (typeof window.hpush === 'function') window.hpush(true);
    paintMultiAnimInspector();
    return true;
  }

  function copyAnimFromElement(el) {
    if (!el) return null;
    var q = getAnimQueue(el);
    if (!q.length) { say('Select an animated element first'); return null; }
    copiedAnimSettings = JSON.parse(JSON.stringify(q));
    say('Copied ' + q.length + ' animation(s) from object');
    return copiedAnimSettings;
  }

  function pasteAnimToElement(el) {
    if (!el || !copiedAnimSettings || !copiedAnimSettings.length) {
      say(!copiedAnimSettings ? 'Copy animation settings first' : 'Select a target element');
      return false;
    }
    if (typeof window.hpush === 'function') window.hpush(true);
    setAnimQueue(el, JSON.parse(JSON.stringify(copiedAnimSettings)));
    if (typeof window.commit === 'function') window.commit();
    if (typeof window.hpush === 'function') window.hpush(true);
    paintMultiAnimInspector();
    say('Pasted animation settings onto selected element');
    return true;
  }

  function compileAnimCssList(el, baseOffset) {
    var q = getAnimQueue(el);
    if (!q.length) return '';
    var parts = [];
    var acc = baseOffset || 0;
    q.forEach(function (item, idx) {
      if (item.an === 'mpath') return;
      var rep = item.rep === 'infinite' ? 'infinite' : Math.max(1, parseInt(item.rep, 10) || 1);
      var dur = Math.max(0.05, parseFloat(item.ad) || 0.6);
      var dly = Math.max(0, parseFloat(item.ay) || 0);
      var startAt = (idx === 0 || item.as === 'with') ? ((baseOffset || 0) + dly) : (acc + dly);
      parts.push('an' + item.an + ' ' + dur + 's ' + (item.ae || 'ease') + ' ' + startAt.toFixed(2) + 's ' + rep + ' both');
      acc = startAt + dur * (rep === 'infinite' ? 1 : rep);
    });
    return parts.join(', ');
  }

  function runTriggeredAnimations(slideDom, triggerSfid) {
    if (!slideDom || !triggerSfid) return 0;
    var fired = 0;
    slideDom.querySelectorAll('[data-atrig]').forEach(function (targetEl) {
      if (targetEl.getAttribute('data-atrig') !== triggerSfid) return;
      var css = compileAnimCssList(targetEl, 0.02);
      if (!css) return;
      targetEl.style.animation = 'none';
      void targetEl.offsetWidth;
      targetEl.style.animation = css;
      fired++;
    });
    return fired;
  }

  function runQueuePlayback(slideDom) {
    if (!slideDom) return;
    clockState.paused = false;
    clockState.activeSlide = slideDom;
    var all = [].slice.call(slideDom.querySelectorAll('[data-an],[data-anl]'));
    all.forEach(function (el, idx) {
      if (el.getAttribute('data-atrig')) {
        /* Triggered elements wait silently until clicked (clear base show() auto-animation!) */
        el.style.removeProperty('animation');
        try { if (el.getAnimations) el.getAnimations().forEach(function (a) { a.cancel(); }); } catch (_) {}
        var q = getAnimQueue(el);
        if (q[0] && !/^(e|x)/.test(q[0].an)) el.style.opacity = '0';
        else if (q[0] && /^(e|x)/.test(q[0].an)) el.style.opacity = '';
        return;
      }
      var qList = getAnimQueue(el);
      if (qList.length > 1 || (qList[0] && (qList[0].rep && qList[0].rep !== '1')) || (qList[0] && /^x/.test(qList[0].an))) {
        var base = 0.25 + idx * 0.35;
        el.style.animation = compileAnimCssList(el, base);
      }
    });
  }

  function getActiveWebAnims(root) {
    var target = root || clockState.activeSlide || $('#pres .slide') || $('#frame .slide');
    if (!target) return [];
    var anims = [];
    try {
      if (typeof target.getAnimations === 'function') anims = target.getAnimations({ subtree: true });
    } catch (_) {}
    return anims;
  }

  function pauseClock(root) {
    clockState.paused = true;
    var count = 0;
    getActiveWebAnims(root).forEach(function (a) { try { a.pause(); count++; } catch (_) {} });
    var target = root || clockState.activeSlide || $('#pres .slide') || $('#frame .slide');
    if (target) target.querySelectorAll('[data-an],[data-anl]').forEach(function (el) { el.style.animationPlayState = 'paused'; });
    return count;
  }

  function resumeClock(root) {
    clockState.paused = false;
    var count = 0;
    getActiveWebAnims(root).forEach(function (a) { try { a.play(); count++; } catch (_) {} });
    var target = root || clockState.activeSlide || $('#pres .slide') || $('#frame .slide');
    if (target) target.querySelectorAll('[data-an],[data-anl]').forEach(function (el) { el.style.animationPlayState = 'running'; });
    return count;
  }

  function cancelClock(root) {
    clockState.paused = false;
    getActiveWebAnims(root).forEach(function (a) { try { a.cancel(); } catch (_) {} });
    var target = root || clockState.activeSlide || $('#pres .slide') || $('#frame .slide');
    if (target) target.querySelectorAll('[data-an],[data-anl]').forEach(function (el) { el.style.removeProperty('animation'); el.style.removeProperty('opacity'); });
    if (window.sfAnim && window.sfAnim.stop) window.sfAnim.stop();
  }

  /* =========================================================
     5. EDITABLE MOTION PATH CONTROL POINTS
     ========================================================= */
  function movePathPoint(el, pointIdx, dx, dy) {
    if (!el || !el.dataset.amp) return false;
    var pts = el.dataset.amp.split(';').map(function (t) { var p = t.split(','); return [+p[0], +p[1]]; }).filter(function (q) { return !isNaN(q[0]) && !isNaN(q[1]); });
    if (!pts[pointIdx]) return false;
    pts[pointIdx][0] = Math.round(pts[pointIdx][0] + dx);
    pts[pointIdx][1] = Math.round(pts[pointIdx][1] + dy);
    if (typeof window.hpush === 'function') window.hpush(true);
    if (window.sfAnim && window.sfAnim.setPath) window.sfAnim.setPath(el, pts, el.dataset.amps === '1');
    else el.dataset.amp = pts.map(function (p) { return p[0] + ',' + p[1]; }).join(';');
    return true;
  }

  /* =========================================================
     6. SLIDESHOW HOOK: TRANSITIONS, TRIGGERS & AUTO-ADVANCE
     ========================================================= */
  if (typeof window.show === 'function' && !window.__sfAnimProShowHooked) {
    window.__sfAnimProShowHooked = true;
    var _origShow = window.show;
    window.show = function () {
      var res = _origShow.apply(this, arguments);
      var presSlide = $('#pres .slide');
      var curSlideObj = window.deck && window.deck.slides[window.pi];
      if (presSlide && curSlideObj) {
        applySlideTransition(presSlide, curSlideObj);
        runQueuePlayback(presSlide);
        var autoAfter = parseFloat(curSlideObj.autoAfter || 0);
        if (autoAfter > 0 && !window.deck.auto) {
          clearTimeout(window._sfSlideAutoT);
          window._sfSlideAutoT = setTimeout(function () {
            if (!$('#pres').classList.contains('on')) return;
            if (window.pi < window.deck.slides.length - 1) { window.pi++; window.show(); }
            else if (window.deck.loop) { window.pi = 0; window.show(); }
          }, autoAfter * 1000);
        }
      }
      return res;
    };
  }

  var presEl = $('#pres');
  if (presEl && !clockState.triggersBound) {
    clockState.triggersBound = true;
    presEl.addEventListener('click', function (e) {
      var trigNode = e.target.closest && e.target.closest('[data-sfid]');
      var presSlide = presEl.querySelector('.slide');
      if (!trigNode || !presSlide) return;
      var sfid = trigNode.getAttribute('data-sfid');
      if (presSlide.querySelector('[data-atrig="' + sfid + '"]')) {
        e.stopImmediatePropagation();
        e.preventDefault();
        runTriggeredAnimations(presSlide, sfid);
      }
    }, true);
  }

  /* =========================================================
     7. ENHANCE #sfa_tl TIMELINE PANE + TRANSITION CONTROLS UI
     ========================================================= */
  function paintMultiAnimInspector() {
    var tl = $('#sfa_tl');
    if (!tl) return;
    var box = document.getElementById('sfa_multi_box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'sfa_multi_box';
      tl.appendChild(box);
    }
    var curObj = window.sel && $('#frame').contains(window.sel) ? window.sel : null;
    if (!curObj) {
      box.innerHTML = '<small style="opacity:.75">Select an element on the slide to add stacked animations, set Repeat counts, or assign an Object Click Trigger.</small>';
      return;
    }
    if (window.sfDoc && window.sfDoc.ensureIds) window.sfDoc.ensureIds($('#frame .slide'));
    var q = getAnimQueue(curObj);
    var optsHtml = anm ? anm.innerHTML : '<option value="fd">Fade in</option><option value="epl">Pulse</option><option value="xfd">Fade Out</option>';
    var trigs = [].slice.call($('#frame .slide').querySelectorAll('[data-sfid]')).filter(function (x) { return x !== curObj; });
    var trigOpts = '<option value="">Trigger: Slide Click / Sequence</option>' + trigs.map(function (t, i) {
      var nm = (t.textContent || '').trim().slice(0, 22) || ('Object #' + (i + 1));
      var id = t.getAttribute('data-sfid');
      return '<option value="' + id + '"' + (curObj.dataset.atrig === id ? ' selected' : '') + '>On click of: ' + nm + '</option>';
    }).join('');
    box.innerHTML = '<div id="sfa_multi_row">' +
      '<b>Selected Object Queue (' + q.length + '):</b>' +
      '<select id="sfa_add_sel">' + optsHtml + '</select>' +
      '<button type="button" id="sfa_add_q">+ Stack Effect</button>' +
      '<select id="sfa_rep_sel" title="Repeat">' +
        '<option value="1"' + ((curObj.dataset.arep || '1') === '1' ? ' selected' : '') + '>Repeat: 1x</option>' +
        '<option value="2"' + (curObj.dataset.arep === '2' ? ' selected' : '') + '>2x</option>' +
        '<option value="3"' + (curObj.dataset.arep === '3' ? ' selected' : '') + '>3x</option>' +
        '<option value="infinite"' + (curObj.dataset.arep === 'infinite' ? ' selected' : '') + '>Infinite</option>' +
      '</select>' +
      '<select id="sfa_trig_sel">' + trigOpts + '</select>' +
      '<button type="button" id="sfa_pause_clk">' + (clockState.paused ? '▶ Resume' : '⏸ Pause') + '</button>' +
      '<button type="button" id="sfa_copy_an">Copy Anim</button>' +
      '<button type="button" id="sfa_paste_an">Paste Anim</button>' +
      '</div><div id="sfa_multi_list">' + q.map(function (item, i) {
        return '<div class="sfa-qitem"><b>#' + (i + 1) + '</b><span>' + item.an + ' (' + item.ad + 's)</span>' +
          '<button type="button" data-qrm="' + i + '" style="margin-left:auto">✕</button></div>';
      }).join('') + '</div>';

    box.querySelector('#sfa_add_q').onclick = function () {
      var val = box.querySelector('#sfa_add_sel').value || 'fd';
      addEffectToElement(curObj, { an: val, as: q.length ? 'after' : 'click', ad: 0.6 });
    };
    box.querySelector('#sfa_rep_sel').onchange = function () {
      var list = getAnimQueue(curObj);
      if (list[0]) { list[0].rep = this.value; setAnimQueue(curObj, list); if (typeof window.commit === 'function') window.commit(); }
    };
    box.querySelector('#sfa_trig_sel').onchange = function () {
      var list = getAnimQueue(curObj);
      if (list[0]) { list[0].trig = this.value; setAnimQueue(curObj, list); }
      else if (this.value) curObj.dataset.atrig = this.value;
      else delete curObj.dataset.atrig;
      if (typeof window.commit === 'function') window.commit();
    };
    box.querySelector('#sfa_pause_clk').onclick = function () {
      if (clockState.paused) resumeClock();
      else pauseClock();
      paintMultiAnimInspector();
    };
    box.querySelector('#sfa_copy_an').onclick = function () { copyAnimFromElement(curObj); };
    box.querySelector('#sfa_paste_an').onclick = function () { pasteAnimToElement(curObj); };
    box.querySelectorAll('[data-qrm]').forEach(function (b) {
      b.onclick = function () {
        var idx = +b.getAttribute('data-qrm');
        var list = getAnimQueue(curObj);
        list.splice(idx, 1);
        setAnimQueue(curObj, list);
        if (typeof window.commit === 'function') window.commit();
        paintMultiAnimInspector();
      };
    });
  }

  function mountUi() {
    var tools = document.getElementById('tools');
    if (tools && !document.getElementById('sf_tr_dur')) {
      var wrap = document.createElement('span');
      wrap.id = 'sf_tr_bar';
      wrap.innerHTML =
        '<select id="sf_tr_dir" class="btn" aria-label="Transition direction"><option value="">Dir: Default</option><option value="l">From Right/Left</option><option value="r">Reverse Horiz</option><option value="u">From Bottom</option><option value="d">From Top</option><option value="v">Split Vert</option></select>' +
        '<input type="number" id="sf_tr_dur" class="btn" min="0.1" max="5" step="0.1" value="0.55" style="width:62px" title="Transition duration (sec)" aria-label="Transition duration">' +
        '<select id="sf_tr_snd" class="btn" aria-label="Transition sound"><option value="none">Sound: None</option><option value="chime">Sound: Chime</option><option value="whoosh">Sound: Whoosh</option><option value="click">Sound: Click</option></select>' +
        '<button type="button" class="btn" id="sf_tr_prev_btn">▶ Preview trans</button>' +
        '<button type="button" class="btn" id="sf_tr_all_btn">Apply trans → All</button>';
      tools.appendChild(wrap);

      var syncTrans = function () {
        var sl = window.deck && window.deck.slides[window.cur];
        if (!sl) return;
        sl.trDir = $('#sf_tr_dir').value;
        sl.trDur = Math.max(0.1, +$('#sf_tr_dur').value || 0.55);
        sl.trSound = $('#sf_tr_snd').value;
        if (typeof window.save === 'function') window.save();
      };
      ['sf_tr_dir', 'sf_tr_dur', 'sf_tr_snd'].forEach(function (id) {
        document.getElementById(id).addEventListener('change', syncTrans);
      });
      document.getElementById('sf_tr_prev_btn').onclick = previewCurrentTransition;
      document.getElementById('sf_tr_all_btn').onclick = applyTransitionAll;
    }

    var rb = window.sfRibbon;
    if (rb && rb.tabs && rb.tabs.Transitions) {
      var tg = rb.tabs.Transitions.find(function (g) { return g[0] === 'Timing'; });
      if (tg) ['#sf_tr_prev_btn', '#sf_tr_all_btn'].forEach(function (id) { if (!tg[1].includes(id)) tg[1].push(id); });
      if (typeof rb.render === 'function') rb.render();
    }

    var fEl = $('#frame');
    if (fEl) fEl.addEventListener('click', function () { setTimeout(paintMultiAnimInspector, 20); });
    if (window.sfAnim && window.sfAnim.toggle) {
      var _tog = window.sfAnim.toggle;
      window.sfAnim.toggle = function () {
        var r = _tog.apply(this, arguments);
        setTimeout(paintMultiAnimInspector, 20);
        return r;
      };
    }
  }

  window.sfAnimClock = {
    getQueue: getAnimQueue,
    setQueue: setAnimQueue,
    addEffect: addEffectToElement,
    copyAnim: copyAnimFromElement,
    pasteAnim: pasteAnimToElement,
    runTriggers: runTriggeredAnimations,
    runQueue: runQueuePlayback,
    pause: pauseClock,
    resume: resumeClock,
    cancel: cancelClock,
    movePathPoint: movePathPoint,
    previewTransition: previewCurrentTransition,
    applyTransitionAll: applyTransitionAll,
    paintInspector: paintMultiAnimInspector
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUi);
  else mountUi();
})();
