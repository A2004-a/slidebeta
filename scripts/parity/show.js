/* Animation effect options (by word or letter, after the animation, sound), Set Up Slide Show, live captions, and coming back from zooms. */
(function () {
  'use strict';
  var P = window.sfP, $ = P.$, pres = $('#pres');
  /* ---------- effect options ---------- */
  P.cmd('sfp_fxopt', 'Effect options', 'Animate text by word, letter or line; dim, recolour or hide after the animation; add a sound', function () {
    var el = P.need('an animated object'); el = el.closest('[data-an]') || el.closest('.fx') || el; if (!el.dataset.an) throw new Error('Give this object an animation first');
    var d = el.dataset, af = (d.aaf || '').split(':');
    P.dlg('sfp_fx_d', 'Effect options', P.row('Animate text', P.pick('fx_t', [['', 'All at once'], ['line', 'Line by line'], ['word', 'By word'], ['letter', 'By letter'], ['cat', 'Chart: by category'], ['series', 'Chart: by series']], d.atx)) + P.row('Time between pieces', '<input id="fx_g" type="number" min=".01" max="3" step=".01" value="' + (d.atg || .08) + '">', 'Seconds') +
      P.row('After the animation', P.pick('fx_a', [['', 'Leave as it is'], ['dim', 'Change to a colour'], ['fade', 'Fade to grey'], ['hide', 'Hide'], ['next', 'Hide on the next animation']], af[0])) + P.row('Colour', '<input id="fx_c" type="color" value="' + (af[1] || '#9aa3b2') + '">') + P.row('Sound', P.pick('fx_s', [['', 'None'], ['whoosh', 'Whoosh'], ['applause', 'Applause'], ['drumroll', 'Drum roll'], ['gong', 'Gong'], ['fanfare', 'Fanfare']], d.asn)),
      { ok: function (g) { var v = function (i) { return g.querySelector('#' + i).value; }, put = function (k, x) { if (x) d[k] = x; else delete d[k]; }; P.change(function () { put('atx', v('fx_t')); put('atg', v('fx_t') && v('fx_g')); put('aaf', v('fx_a') === 'dim' ? 'dim:' + v('fx_c') : v('fx_a')); put('asn', v('fx_s')); }); g.close(); P.say('Saved. Press Preview or present to see it'); } }, P.btn('ok', 'Apply', true) + P.btn('x', 'Cancel'));
  }, 'Animations', 'Animation');
  function pieces(el, by) {
    var out = [], w = document.createTreeWalker(el, 4), t = [], n; while ((n = w.nextNode())) if (n.nodeValue.trim()) t.push(n);
    if (by === 'line') { var b = el.querySelectorAll('li,p,h1,h2,h3,tr'); if (b.length > 1) return [].slice.call(b); by = 'word'; }
    t.forEach(function (x) { var f = document.createDocumentFragment(); (by === 'letter' ? Array.from(x.nodeValue) : x.nodeValue.split(/(\s+)/)).forEach(function (c) { if (!c.trim()) return f.append(c); var s = document.createElement('span'); s.style.display = 'inline-block'; s.textContent = c; f.append(s); out.push(s); }); x.replaceWith(f); });
    return out;
  }
  var hideNext = [];
  function after(el) { var a = (el.dataset.aaf || '').split(':'); if (a[0] === 'hide') el.animate([{ opacity: 0 }], { duration: 120, fill: 'forwards' }); else if (a[0] === 'fade') el.animate([{ opacity: .3, filter: 'grayscale(1)' }], { duration: 300, fill: 'forwards' }); else if (a[0] === 'dim') [el].concat([].slice.call(el.querySelectorAll('*'))).forEach(function (e) { e.style.color = a[1]; }); else if (a[0] === 'next') hideNext.push(el); }
  var box = function (n) { return n.closest && (n.closest('#pres') || n.closest('#frame')); };
  document.addEventListener('animationstart', function (e) {
    var el = e.target; if (!el.dataset || !el.dataset.an || el._sfpBusy || !box(el)) return;
    var inShow = !!el.closest('#pres'); if (inShow) { hideNext.splice(0).forEach(function (x) { if (x !== el) x.animate([{ opacity: 0 }], { duration: 160, fill: 'forwards' }); }); if (el.dataset.asn && window.sfPowerSuite && sfPowerSuite.playSfx) try { sfPowerSuite.playSfx(el.dataset.asn); } catch (x) {} }
    if (!el.dataset.atx || !inShow || el._sfpDone) return; // the editor keeps the text whole, so nothing is saved in pieces
    el._sfpDone = 1; var cs = getComputedStyle(el), nm = cs.animationName.split(',')[0], du = cs.animationDuration.split(',')[0], es = (cs.animationTimingFunction.match(/^[a-z-]+(\([^)]*\))?/) || ['ease'])[0], ch = /^(cat|series)$/.test(el.dataset.atx), L = ch ? sfChartBuild(el, el.dataset.atx) : pieces(el, el.dataset.atx), g = +el.dataset.atg || (ch ? .5 : .08); if (!L.length) return;
    el.style.animation = 'none'; el.style.opacity = ''; L.forEach(function (q, i) { [].concat(q).forEach(function (s) { s.style.animation = nm + ' ' + du + ' ' + es + ' ' + (i * g).toFixed(3) + 's both'; }); }); L = L.map(function (q) { return [].concat(q)[0]; }); el._sfpLast = L[L.length - 1];
  }, true);
  document.addEventListener('animationend', function (e) { var el = e.target; if (!el.closest || !el.closest('#pres')) return; var h = el.closest('[data-aaf]'); if (h && (h === el && !h._sfpLast || h._sfpLast === el)) after(h); }, true);

  /* ---------- set up show ---------- */
  var conf = function () { return deck.show || {}; }, K = {};
  P.cmd('sfp_setup', 'Set up show', 'How this deck is presented: full screen, in the window or as a kiosk; which slides; with or without animation', function () {
    var c = conf(), n = deck.slides.length, keepHf = c.hf, chk = function (id, on) { return '<input id="' + id + '" type="checkbox" class="sfd-sw"' + (on ? ' checked' : '') + '>'; };
    P.dlg('sfp_setup_d', 'Set up show', P.row('Show type', P.pick('su_t', [['', 'Presented by a speaker (full screen)'], ['window', 'Browsed by a person (in the window)'], ['kiosk', 'Kiosk (runs by itself, clicks do nothing)']], c.type)) + P.row('Kiosk: seconds for each slide', '<input id="su_k" type="number" min="1" max="600" value="' + (c.secs || 8) + '">', 'Slides with their own timing keep it') +
      P.row('Slides', '<span style="display:flex;gap:6px;align-items:center;flex:none"><input id="su_f" aria-label="From slide" type="number" min="1" max="' + n + '" value="' + (c.from || 1) + '" style="width:64px"> to <input id="su_l" aria-label="To slide" type="number" min="1" max="' + n + '" value="' + Math.min(c.to || n, n) + '" style="width:64px"></span>') +
      P.row('Repeat until Esc', chk('su_r', deck.loop)) + P.row('Show without animation', chk('su_a', c.noAnim), 'Also skips slide transitions') + P.row('Show without sound', chk('su_n', c.noSound), 'Mutes narration, video and effects') + P.row('Pen colour', '<input id="su_p" type="color" value="' + (c.pen || '#ff3355') + '">'),
      { ok: function (d) { var v = function (i) { return d.querySelector('#' + i); }, a = Math.max(1, Math.min(n, +v('su_f').value || 1)), z = Math.max(a, Math.min(n, +v('su_l').value || n)), o = {}; if (keepHf) o.hf = keepHf; if (v('su_t').value) o.type = v('su_t').value; if (o.type === 'kiosk') o.secs = Math.max(1, +v('su_k').value || 8); if (a > 1) o.from = a; if (z < n) o.to = z; if (v('su_a').checked) o.noAnim = 1; if (v('su_n').checked) o.noSound = 1; if (v('su_p').value !== '#ff3355') o.pen = v('su_p').value; P.deckChange(function () { if (Object.keys(o).length) deck.show = o; else delete deck.show; deck.loop = v('su_r').checked; }); d.close(); P.say('Show settings saved with the deck'); } }, P.btn('ok', 'Save', true) + P.btn('x', 'Cancel'));
  }, 'Slide Show', 'Set up');
  var css = document.createElement('style'); css.textContent = '#pres.sfp-still .slide,#pres.sfp-still .slide *{animation:none!important;opacity:revert-layer}#pres .sfp-cap{position:absolute;left:50%;bottom:5%;transform:translateX(-50%);max-width:80%;padding:10px 20px;border-radius:10px;background:#000c;color:#fff;font:500 clamp(18px,2.4vw,34px)/1.35 system-ui;text-align:center;z-index:50;pointer-events:none}#pres .sfp-cap:empty{display:none}'; document.head.appendChild(css);
  var play0 = window.play, show0 = window.show, zoom = null, armT = 0;
  window.play = function () {
    var c = conf(), fs = pres.requestFullscreen; zoom = null; pres.classList.toggle('sfp-still', !!c.noAnim); if (c.from && cur < c.from - 1) go(c.from - 1); if (c.to && cur > c.to - 1) go((c.from || 1) - 1);
    if (c.type === 'window') pres.requestFullscreen = function () { return Promise.resolve(); };
    try { return play0.apply(this, arguments); } finally { if (c.type === 'window') pres.requestFullscreen = fs; }
  };
  $('#play').onclick = function () { play(); };
  window.show = function () {
    var c = conf(), a = (c.from || 1) - 1, z = (c.to || deck.slides.length) - 1; clearTimeout(armT);
    if (zoom && pi === zoom.to + 1) { pi = zoom.home; window.sfpZoomFrom = null; zoom = null; } else if (zoom && (pi < zoom.from || pi > zoom.to)) zoom = null;
    if (!zoom) { if (pi > z) { if (deck.loop || c.type === 'kiosk') pi = a; else { pi = z; return stop(); } } if (pi < a) pi = a; }
    var r = show0.apply(this, arguments), n = pres.querySelector(':scope>.slide'); if (!n) return r;
    if (c.noAnim) Promise.resolve().then(function () { n._sfa = null; if (window.sfTrans) sfTrans.finish(); n.querySelectorAll('[data-an]').forEach(function (e) { e.style.animation = 'none'; if (!/^x/.test(e.dataset.an)) e.style.opacity = ''; }); });
    if (c.noSound) n.querySelectorAll('video,audio').forEach(function (m) { m.muted = true; });
    if (c.type === 'kiosk') { var s = deck.slides[pi], sec = deck.useT && +s.dur || c.secs || 8; clearTimeout(window._at); armT = setTimeout(function k() { if (!pres.classList.contains('on')) return; if (n._sfa && n._sfa.pending() > 0) { n._sfa.next(); armT = setTimeout(k, 1500); return; } pi = pi >= z ? a : pi + 1; show(); }, sec * 1000); }
    return r;
  };
  /* kiosk: only links and Esc work */
  ['click', 'keydown'].forEach(function (t) { window.addEventListener(t, function (e) { if (!pres.classList.contains('on') || conf().type !== 'kiosk') return; if (t === 'keydown' ? e.key === 'Escape' : !e.isTrusted && !e.target.closest('#pres') || e.target.closest('[data-go],[data-goto],[data-href],a[href],video,audio')) return; e.stopImmediatePropagation(); e.preventDefault(); }, true); });
  /* zoom links: remember where to come back to, and grow out of the picture that was clicked */
  window.addEventListener('click', function (e) { var z = pres.classList.contains('on') && e.target.closest && e.target.closest('#pres [data-zm]'); if (!z) return; var at = function (id) { return deck.slides.findIndex(function (s) { return s.zid === id; }); }, i = at(z.dataset.zm), j = at(z.dataset.zend); if (i < 0) i = +z.dataset.goto - 1; if (!deck.slides[i]) return; e.stopImmediatePropagation(); e.preventDefault(); zoom = { home: pi, from: i, to: Math.max(i, j) }; window.sfpZoomFrom = z.getBoundingClientRect(); pi = i; show(); }, true);

  /* a zoom whose last slide is also the last of the deck: the normal "next" would end the show, so go back instead */
  function home(e) { if (!zoom || !pres.classList.contains('on') || pi !== zoom.to || pi < deck.slides.length - 1) return; if (e.type === 'click' ? e.clientX < innerWidth * .25 || !e.target.closest('#pres') || e.target.closest('button,a,input,select') : !/^(ArrowRight|ArrowDown|PageDown| |Enter)$/.test(e.key)) return; var n = pres.querySelector(':scope>.slide'); if (n && n._sfa && n._sfa.pending() > 0) return; e.stopImmediatePropagation(); e.preventDefault(); pi = zoom.home; zoom = null; show(); }
  window.addEventListener('click', home, true); window.addEventListener('keydown', home, true);

  /* ---------- live captions ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, want = false, bar = document.createElement('div'); bar.className = 'sfp-cap'; bar.setAttribute('aria-live', 'polite'); pres.appendChild(bar);
  function capStop() { if (rec) { var r = rec; rec = null; try { r.stop(); } catch (e) {} } bar.textContent = ''; }
  function capStart() {
    if (!want || !SR || rec) return; var r = rec = new SR(), t = 0; r.continuous = true; r.interimResults = true; r.lang = deck.capLang || navigator.language || 'en-US';
    r.onresult = function (e) { var s = ''; for (var i = Math.max(0, e.results.length - 2); i < e.results.length; i++) s += e.results[i][0].transcript + ' '; bar.textContent = s.trim().split(/\s+/).slice(-22).join(' '); clearTimeout(t); t = setTimeout(function () { bar.textContent = ''; }, 5000); };
    r.onerror = function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { want = false; bar.textContent = 'Captions need the microphone. Allow it, then turn captions on again.'; rec = null; } }; r.onend = function () { if (rec === r) { rec = null; if (pres.classList.contains('on')) setTimeout(capStart, 200); } }; try { r.start(); } catch (e) { rec = null; }
  }
  new MutationObserver(function () { if (pres.classList.contains('on')) capStart(); else { capStop(); zoom = null; clearTimeout(armT); } }).observe(pres, { attributes: true, attributeFilter: ['class'] });
  var cb = P.cmd('sfp_caps', 'Captions: off', 'Show what you say as captions while presenting. Your browser may send the sound to its speech service', function (b) {
    if (want) { want = false; capStop(); b.textContent = 'Captions: off'; return sfRibbon.render(); } if (!SR) throw new Error('This browser has no speech recognition. Chrome, Edge and Safari do');
    P.dlg('sfp_cap_d', 'Live captions', P.row('Language you speak', P.pick('cl', [['', 'Same as this computer'], ['en-US', 'English (US)'], ['en-GB', 'English (UK)'], ['es-ES', 'Spanish'], ['fr-FR', 'French'], ['de-DE', 'German'], ['it-IT', 'Italian'], ['pt-BR', 'Portuguese (Brazil)'], ['hi-IN', 'Hindi'], ['bn-BD', 'Bengali'], ['ar-SA', 'Arabic'], ['ur-PK', 'Urdu'], ['zh-CN', 'Chinese'], ['ja-JP', 'Japanese'], ['ko-KR', 'Korean'], ['ru-RU', 'Russian']], deck.capLang)) + '<p class="sfd-dim">Captions appear at the bottom while you present. Many browsers send the sound to their maker’s speech service to do this.</p>', { ok: function (d) { deck.capLang = d.querySelector('#cl').value; save(); want = true; b.textContent = 'Captions: on'; d.close(); sfRibbon.render(); P.say('Captions are on for your next show'); } }, P.btn('ok', 'Turn on', true) + P.btn('x', 'Cancel'));
  }, 'Slide Show', 'Captions');
  window.sfShow = { conf: conf, captions: function () { return want; }, zoom: function () { return zoom; } };
})();
