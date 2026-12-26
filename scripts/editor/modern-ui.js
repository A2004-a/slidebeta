/* Modern interface layer: gives ribbon commands real icons, keeps every tab to one fixed-height row that always fits
   (the rest of a group sits behind its "More" button), and merges the header and bottom bars that repeated each other.
   It only decorates the existing buttons, so every command, shortcut and add-on keeps working. */
(function () {
  'use strict';
  if (window.sfModern || !window.sfRibbon || !window.sfIcon) return;
  var RB = document.getElementById('sf_rb'), wide = matchMedia('(min-width:701px)');
  if (!RB) return;
  /* first match wins; tested against the lower-case label without emoji */
  var ICONS = [
    [/^format shape/, 'sliders-horizontal'], [/^shape styles|^picture styles/, 'palette'], [/^set as default shape/, 'badge-check'], [/^text shape/, 'type'], [/^autocorrect/, 'check-check'], [/^playback options/, 'sliders-horizontal'], [/^camera on slide/, 'camera'], [/^action settings/, 'mouse-pointer-click'], [/^header & footer/, 'hash'], [/^zoom to selection/, 'crosshair'], [/^customise ribbon/, 'layout-grid'], [/^draw table/, 'pencil'], [/^table eraser/, 'x'], [/^log axis/, 'chart-line'], [/^handouts in word|^outline \(\.rtf/, 'book-open'], [/^picture presentation/, 'image'], [/^package for/, 'archive'], [/^attach a file/, 'link'], [/^white slides/, 'square'],
    [/^change shape|^shape gallery/, 'shapes'], [/^font options/, 'type'], [/^repeat$/, 'repeat'], [/^clipboard$/, 'clipboard'], [/^dictate|^dictating/, 'mic'], [/^3d model/, 'pentagon'], [/^screenshot/, 'camera'], [/^slide zoom|^section zoom/, 'search'], [/^treemap/, 'layout-grid'], [/^sunburst/, 'donut'], [/^box & whisker/, 'chart-gantt'], [/^stock/, 'chart-no-axes-combined'], [/^switch row/, 'shuffle'], [/^chart styles/, 'swatch-book'],
    [/^pen colour|^highlighter colour/, 'palette'], [/^pen$/, 'pencil'], [/^highlighter$/, 'paintbrush'], [/^eraser/, 'x'], [/^lasso/, 'line-squiggle'], [/^ink to shape/, 'shapes'], [/^ink replay/, 'play'], [/^clear ink/, 'trash-2'], [/^transition gallery/, 'layers'], [/^effect options/, 'sliders-horizontal'], [/^set up show/, 'settings-2'], [/^captions/, 'captions'], [/^thesaurus/, 'book-open'], [/^translate/, 'languages'], [/^compare$/, 'columns-3'], [/^view: /, 'blend'], [/^variants/, 'swatch-book'], [/^hide background/, 'eye-off'], [/^properties/, 'tag'], [/^mark as final/, 'badge-check'], [/^password/, 'lock'], [/^handout/, 'printer'], [/^powerpoint show|^powerpoint template/, 'presentation'], [/^video \(4k/, 'film'], [/^animated gif/, 'images'], [/^save as picture/, 'file-image'],
    [/^\+? ?new slide/, 'plus'], [/^blank/, 'square'], [/^duplicate/, 'copy'], [/^delete|^remove|^clear group/, 'trash-2'], [/from picture|theme gallery|custom themes|colours|brand kit|display/, 'palette'], [/live data/, 'database'], [/layout/, 'layout-template'], [/reset/, 'rotate-ccw'], [/hide \/ show/, 'eye-off'], [/^move up|^forward/, 'arrow-up'], [/^move down|^backward/, 'arrow-down'],
    [/^b$/, 'bold'], [/^i$/, 'italic'], [/^u$/, 'underline'], [/^s$|strike/, 'strikethrough'], [/^x₂/, 'subscript'], [/^x²/, 'superscript'], [/case|^aa fonts|font\/color/, 'a-large-small'], [/^clear format|^clear/, 'remove-formatting'], [/glow|wordart/, 'sparkles'], [/^shadow/, 'layers'],
    [/^center$|^centre$/, 'align-center'], [/spread ↔/, 'align-horizontal-distribute-center'], [/spread ↕/, 'align-vertical-distribute-center'], [/1\. list|⇄ 1/, 'list-ordered'], [/^• list/, 'list'], [/paragraph/, 'pilcrow'], [/⇥\+/, 'indent-increase'], [/⇤−/, 'indent-decrease'], [/^▤/, 'columns-3'], [/↕dir/, 'type'],
    [/box/, 'square'], [/circle/, 'circle'], [/line chart|graph/, 'chart-line'], [/combo/, 'chart-no-axes-combined'], [/pie/, 'chart-pie'], [/bars|histogram|waterfall|\bchart$/, 'chart-column'], [/donut/, 'donut'], [/gauge/, 'gauge'], [/radar/, 'radar'], [/area/, 'chart-area'], [/scatter|bubble$/, 'chart-scatter'], [/table|data grid/, 'table'],
    [/ungroup/, 'ungroup'], [/group/, 'group'], [/^front/, 'bring-to-front'], [/^back$/, 'send-to-back'], [/lock/, 'lock'], [/flip ↔/, 'flip-horizontal'], [/flip ↕/, 'flip-vertical'], [/⟲/, 'rotate-ccw'], [/⟳/, 'rotate-cw'], [/⇤ left/, 'align-start-vertical'], [/↔ centre/, 'align-center-vertical'], [/⇥ right/, 'align-end-vertical'], [/⤒ top/, 'align-start-horizontal'], [/↕ middle/, 'align-center-horizontal'], [/⤓ bottom/, 'align-end-horizontal'], [/^left$/, 'align-left'], [/^right$/, 'align-right'],
    [/size/, 'scaling'], [/centre on/, 'crosshair'], [/grid/, 'grid-3x3'], [/painter|copy style|paste style/, 'paintbrush'], [/^paste/, 'clipboard-paste'], [/^copy/, 'copy'], [/replace/, 'replace'], [/find a command/, 'command'], [/select all/, 'square-dashed-mouse-pointer'], [/selection pane/, 'layers'], [/eyedropper/, 'pipette'], [/spell|grammar/, 'spell-check'],
    [/save as template|my saved/, 'star'], [/save project/, 'save'], [/open|import|reuse/, 'folder-open'], [/new deck/, 'file-plus'], [/version|restore|snapshot|recent/, 'history'], [/backup/, 'archive'], [/print/, 'printer'], [/video \/ audio|video/, 'film'], [/powerpoint|\.pptx/, 'presentation'], [/png|jpeg|svg/, 'file-image'], [/web page|markdown|outline/, 'file-code'], [/web images|^photos$/, 'search'], [/pdf|docx|notes|odp/, 'file-text'], [/export/, 'download'], [/mcp|agent/, 'plug'], [/compat/, 'badge-check'],
    [/icons/, 'smile'], [/more shapes|smartart|shapes/, 'shapes'], [/symbol/, 'hash'], [/diagram/, 'workflow'], [/qr/, 'qr-code'], [/polygon/, 'pentagon'], [/freehand/, 'pencil'], [/wikipedia/, 'book-open'], [/logo/, 'badge-check'], [/assets/, 'library'], [/background/, 'image'], [/alt/, 'accessibility'], [/crop/, 'crop'], [/compress/, 'archive'], [/image|photo|picture/, 'image'], [/reflection/, 'flip-vertical'],
    [/equation/, 'sigma'], [/code/, 'code'], [/date/, 'calendar'], [/sticky/, 'sticky-note'], [/footer/, 'hash'], [/word cloud/, 'cloud'], [/countdown/, 'timer'], [/hotspot/, 'target'], [/link/, 'link'], [/action button/, 'mouse-pointer-click'], [/narration|coach|voice/, 'mic'], [/camera/, 'camera'], [/union|combine|intersect|subtract|fragment/, 'combine'], [/text/, 'type'],
    [/guides/, 'ruler'], [/slide master|^master/, 'layers'], [/fix my|polish|design intel|design$/, 'wand-sparkles'], [/contrast/, 'blend'], [/morph/, 'shuffle'], [/talk length|timing|time each|rehears/, 'timer'], [/auto-advance|loop/, 'repeat'], [/preview|from start|present$/, 'play'], [/presenter/, 'monitor'], [/custom show/, 'list-video'], [/timeline/, 'chart-gantt'], [/animat/, 'zap'], [/start |motion/, 'activity'], [/focus/, 'focus'], [/label/, 'tag'], [/prompter/, 'captions'], [/read notes/, 'volume-2'],
    [/stats|insight/, 'chart-column'], [/comment/, 'message-square'], [/sync|role/, 'users'], [/access|♿/, 'accessibility'], [/doctor/, 'stethoscope'], [/translate/, 'languages'], [/sentence/, 'sparkles'], [/check/, 'check-check'], [/inspector/, 'shield-check'], [/review|reading/, 'eye'], [/sorter/, 'layout-grid'], [/x\/y/, 'ruler'], [/dark ui/, 'moon'], [/light ui/, 'sun'], [/help|shortcut/, 'keyboard'], [/toolbar/, 'settings-2'], [/studio/, 'sliders-horizontal'], [/agenda/, 'list'], [/tidy/, 'grid-3x3'], [/line|space/, 'line-squiggle']
  ];
  /* one tall button per group, and the order in which groups give up space (first gives most) */
  var HERO = /^(\+? ?new slide|save project|powerpoint \(\.pptx\)|save as template|\+? ?image|\+? ?chart|from start|theme gallery|fix my slide|animate slide|comments|sorter|spellcheck|photos|icons|\+? ?text$|video \/ audio|find & replace|morph|background image|deck check|check$)/;
  var ONLY = /^(b|i|u|s|s̶|x₂|x²|left|center|right|• list|1\. list|• ⇄ 1\.|⇥\+|⇤−|▤|⇤ left|↔ centre|⇥ right|⤒ top|↕ middle|⤓ bottom|spread ↔|spread ↕|flip ↔|flip ↕|⟲ 15°|⟳ 15°|a−|a\+|front|back)$/;
  var clean = function (t) { return t.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, function (c) { return /[\u2190-\u21ff\u2900-\u297f]/.test(c) ? c : ''; }).replace(/^[\s✦◇✎⬇]+/, '').replace(/^\+ (?=\S)/, '').replace(/\s+/g, ' ').trim(); };
  var icon = function (l) { for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(l)) return ICONS[i][1]; return 'sparkles'; };
  var pop = null;
  function closePop() { if (pop) { pop.classList.remove('on'); pop.btn.setAttribute('aria-expanded', 'false'); pop = null; } }

  function dress(b) {
    if (b.dataset.sfm || b.classList.contains('sfv4-color-btn')) return;
    var raw = b.textContent.trim(), txt = clean(raw) || raw, key = txt.toLowerCase();
    b.dataset.sfm = key;
    if (!b.title) b.title = txt;
    if (/^a[−+]$/.test(key)) { b.classList.add('io'); return; }
    var only = ONLY.test(key);
    if (only && !b.getAttribute('aria-label')) b.setAttribute('aria-label', b.title.length > 2 ? b.title : ({ b: 'Bold', i: 'Italic', u: 'Underline' })[key] || txt);
    b.innerHTML = sfIcon(icon(key)) + '<span></span>';
    b.lastChild.textContent = only ? txt : txt.replace(/^[^\p{L}\p{N}•]+(?=[\p{L}\p{N}])/u, '');
    b.classList.toggle('io', only);
  }
  function decorate(tab, body) {
    if (!wide.matches) return;
    closePop();
    [].forEach.call(body.querySelectorAll('.g'), function (g) {
      var gi = g.querySelector('.gi'), kids = [].slice.call(gi.children), hero = false;
      kids.forEach(function (b) { if (b.tagName === 'BUTTON') { dress(b); if (!hero && HERO.test(b.dataset.sfm || '')) { hero = true; b.classList.add('hero'); gi.insertBefore(b, gi.firstChild); } } });
      var m = document.createElement('button'), p = document.createElement('div');
      m.type = 'button'; m.className = 'more'; m.hidden = true; m.title = 'More: ' + g.querySelector('.gl').textContent; m.setAttribute('aria-label', m.title); m.setAttribute('aria-haspopup', 'true'); m.setAttribute('aria-expanded', 'false'); m.innerHTML = sfIcon('chevron-down');
      p.className = 'gp'; p.btn = m;
      m.onclick = function (e) {
        e.stopPropagation();
        if (pop === p) { closePop(); return; }
        closePop(); pop = p; p.classList.add('on'); m.setAttribute('aria-expanded', 'true');
        var r = m.getBoundingClientRect(), w = p.offsetWidth;
        p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px'; p.style.top = r.bottom + 6 + 'px';
      };
      gi.appendChild(m); g.appendChild(p);
      g.sfm = { gi: gi, more: m, pop: p };
    });
    fitRow(body);
  }
  /* Moves the last commands of the longest groups behind "More" until the tab fits. Widths are read once, then computed. */
  function fitRow(body) {
    var W = body.clientWidth, gs = [].filter.call(body.querySelectorAll('.g'), function (g) { return g.sfm; });
    if (!W || !gs.length) return;
    gs.forEach(function (g) { while (g.sfm.pop.firstChild) g.sfm.gi.insertBefore(g.sfm.pop.firstChild, g.sfm.more); g.sfm.more.hidden = false; });
    body.classList.add('sfm-measure');
    var D = gs.map(function (g) {
      var k = [].filter.call(g.sfm.gi.children, function (x) { return x !== g.sfm.more; });
      return { g: g, k: k, w: k.map(function (x) { return x.offsetWidth; }), n: k.length, lab: g.querySelector('.gl').offsetWidth };
    });
    var width = function (d) {
      var i = 0, w = 0, cells = [];
      for (; i < d.n; i++) { if (d.k[i].classList.contains('hero') || d.k[i].tagName !== 'BUTTON') w += d.w[i] + 3; else cells.push(d.w[i]); }
      if (d.n < d.k.length) cells.push(d.n ? 26 : 40);
      for (i = 0; i < cells.length; i += 2) w += Math.max(cells[i], cells[i + 1] || 0) + 3;
      return Math.max(w, d.n ? d.lab : Math.min(d.lab, 52)) + 17;
    };
    body.classList.remove('sfm-measure');
    var ws = D.map(width), sum = ws.reduce(function (a, b) { return a + b; }, 0), room = W - 20, guard = 400;
    while (sum > room && guard--) {
      var best = -1;
      for (var i = 0; i < D.length; i++) if (D[i].n > 1 && (best < 0 || ws[i] > ws[best])) best = i;
      if (best < 0) for (i = D.length - 1; i > 0 && best < 0; i--) if (D[i].n === 1) best = i; // very narrow: whole groups fold into one button
      if (best < 0) break;
      D[best].n--; sum -= ws[best]; ws[best] = width(D[best]); sum += ws[best];
    }
    D.forEach(function (d) { d.g.classList.toggle('solo', !d.n); d.g.sfm.more.hidden = d.n >= d.k.length; d.k.slice(d.n).forEach(function (x) { d.g.sfm.pop.appendChild(x); }); });
  }
  var after = window.sfRibbonAfterRender;
  window.sfRibbonAfterRender = function (tab, body) { if (after) after(tab, body); decorate(tab, body); };
  addEventListener('pointerdown', function (e) { if (pop && !pop.contains(e.target) && !pop.btn.contains(e.target)) closePop(); }, true);
  addEventListener('keydown', function (e) { if (pop && e.key === 'Escape') { var b = pop.btn; closePop(); b.focus(); e.stopPropagation(); } }, true);
  RB.addEventListener('click', function (e) { if (pop && e.target.closest('.gp button')) setTimeout(closePop); });

  /* commands that only existed in the old header menus */
  try {
    var T = sfRibbon.tabs, put = function (tab, grp, id) { var g = (T[tab] || []).find(function (x) { return x[0] === grp; }); if (g && document.querySelector(id) && g[1].indexOf(id) < 0) g[1].push(id); };
    put('Design', 'Designer', '#dsb'); put('View', 'Window', '#hlb'); put('View', 'Tools', '#t50b');
    T.Insert.splice(1, 0, ['Search', []]);
  } catch (e) {}
  var plain$ = window.sfRibbonAfterRender;
  window.sfRibbonAfterRender = function (tab, body) {
    if (tab === 'Insert' && window.sfSearch) {
      var g = document.createElement('div'), first = body.children[1];
      g.className = 'g'; g.innerHTML = '<div class="gi"></div><div class="gl">Search</div>';
      [['Photos', 'photos', 'Search photos on the web'], ['Icons', 'icons', 'Search icons'], ['Art', 'art', 'Search museum collections'], ['Papers', 'papers', 'Search papers and books'], ['Facts', 'facts', 'Search facts and the web']].forEach(function (x) { var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.title = x[2]; b.onclick = function () { sfSearch.open(x[1]); }; g.firstChild.appendChild(b); });
      body.insertBefore(g, first || null);
    }
    if (tab === 'Insert' && wide.matches) {
      var by = function (re) { return [].filter.call(body.querySelectorAll('.g'), function (g) { return re.test(g.querySelector('.gl').textContent); }); };
      [[/^Picture/, /^Images/], [/^Merge/, /^Illustrations/]].forEach(function (m) { var to = by(m[1])[0]; if (to) by(m[0]).forEach(function (g) { to.querySelector('.gi').append.apply(to.querySelector('.gi'), g.querySelector('.gi').children); g.remove(); }); });
    }
    plain$(tab, body);
    if (tab === 'Insert') { var a = [].find.call(body.querySelectorAll('button'), function (b) { return b.dataset.sfm === 'art'; }); if (a) a.firstChild.outerHTML = sfIcon('landmark'); var pb = [].find.call(body.querySelectorAll('button'), function (b) { return b.dataset.sfm === 'papers'; }); if (pb) pb.firstChild.outerHTML = sfIcon('book-open'); var fb = [].find.call(body.querySelectorAll('button'), function (b) { return b.dataset.sfm === 'facts'; }); if (fb) fb.firstChild.outerHTML = sfIcon('globe'); }
  };

  /* header and bottom bar */
  var CHIP = { Snap: 'magnet', Grid: 'grid-3x3', Rulers: 'ruler', Layers: 'layers', Properties: 'sliders-horizontal', Fonts: 'type', Shapes: 'shapes', Lines: 'line-squiggle', Arrange: 'align-center-vertical', Background: 'paint-bucket', Text: 'text-cursor-input', 'Design ideas': 'lightbulb', Merge: 'combine', Timeline: 'chart-gantt' };
  function chrome() {
    var on = wide.matches && document.body.classList.contains('sf-rb');
    document.body.classList.toggle('sf-modern', on);
    var chips = document.getElementById('sfq_chips'), bar = document.getElementById('sf_s10'), nt = document.getElementById('sf_ntog'), nb = document.getElementById('sf_nbar');
    if (chips) [].forEach.call(chips.children, function (b) { var t = b.textContent.trim(); if (!b.querySelector('svg') && CHIP[t]) { b.innerHTML = sfIcon(CHIP[t]) + '<span>' + t + '</span>'; b.setAttribute('aria-label', t); if (!b.title || b.title === t) b.title = t; else b.title = t + ': ' + b.title; } });
    if (!chips || !bar || !nt || !nb) return;
    var row = document.getElementById('sfm_bar');
    if (on && !row) { row = document.createElement('div'); row.id = 'sfm_bar'; bar.parentNode.insertBefore(row, bar); row.append(chips, nt, bar); } // the status bar rewrites its own contents, so these sit beside it
    else if (!on && row) { row.parentNode.insertBefore(chips, row); row.parentNode.insertBefore(bar, row); nb.insertBefore(nt, nb.firstChild); row.remove(); }
  }
  function header() {
    var h = document.querySelector('header'), play = document.getElementById('play'), mode = document.getElementById('mode');
    [].forEach.call(h.querySelectorAll('.mn > button'), function (b) { if (/^(File|Export|View)\b/.test(b.textContent.trim())) b.parentNode.classList.add('sfm-dup'); });
    if (!document.getElementById('sfm_find')) {
      var f = document.createElement('button'); f.type = 'button'; f.id = 'sfm_find'; f.className = 'btn'; f.title = 'Search photos, icons, art, papers and facts (Ctrl/Cmd+Shift+E)';
      f.innerHTML = sfIcon('search') + '<span>Search photos, icons, papers…</span>'; f.onclick = function () { sfSearch.open(); };
      document.getElementById('name').after(f);
    }
    /* these all have a home on the ribbon, so the header no longer repeats them */
    ['t50b', 'sfwebbtn', 'sfwikibtn', 'sf_powers_btn', 'sf_save_tpl_btn', 'sf_manage_tpl_btn', 'srb', 'aub'].forEach(function (id) { var b = document.getElementById(id); if (b && b.parentNode === h) b.classList.add('sfm-dup'); });
    var qat = document.getElementById('sf_qat_bar');
    if (qat) qat.classList.toggle('sfm-dup', /^(undo|redo|save|⚙|\s)*$/i.test(qat.textContent)); // stays when the user customised it
    if (play && !play.querySelector('svg')) play.innerHTML = sfIcon('play') + '<span>Present</span>';
    if (mode && !mode.dataset.sfm) {
      mode.dataset.sfm = 1;
      var paint = function () { if (mode.querySelector('svg')) return; var t = mode.textContent.trim(); mode.innerHTML = sfIcon(/light/i.test(t) ? 'sun' : 'moon') + '<span>' + t + '</span>'; mode.title = 'Switch to ' + t; };
      paint(); new MutationObserver(paint).observe(mode, { childList: true });
    }

  }
  function apply() { header(); chrome(); sfRibbon.render(); if (typeof window.fit === 'function') fit(true); }
  wide.addEventListener('change', apply);
  var rz = 0, lastW = 0, body = RB.querySelector('.rb');
  new ResizeObserver(function () { var w = body.clientWidth; if (Math.abs(w - lastW) < 2 || !wide.matches) return; lastW = w; cancelAnimationFrame(rz); rz = requestAnimationFrame(function () { closePop(); fitRow(body); }); }).observe(body);
  new MutationObserver(function () { if (document.body.classList.contains('sf-modern') !== (wide.matches && document.body.classList.contains('sf-rb'))) apply(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  [].forEach.call(RB.querySelectorAll('.rt .q'), function (b) { var t = b.textContent.trim(), n = t === '↶' ? 'undo-2' : t === '↷' ? 'redo-2' : t === '▾' ? 'chevron-down' : /Find/.test(t) ? 'command' : ''; if (n) { b.setAttribute('aria-label', b.title); b.innerHTML = sfIcon(n) + (/Find/.test(t) ? '<span>Commands</span>' : ''); } });
  (function () { var u = RB.querySelector('.rt .q'), b = document.createElement('button'); if (!u) return; b.type = 'button'; b.className = 'q'; b.title = 'Save (Ctrl/Cmd+S)'; b.setAttribute('aria-label', b.title); b.innerHTML = sfIcon('save'); b.onclick = function () { document.getElementById('sv').click(); }; u.parentNode.insertBefore(b, u); })();
  window.sfModern = { apply: apply, fit: function () { fitRow(body); }, iconFor: icon };
  apply(); setTimeout(function () { header(); chrome(); }, 900); /* add-on buttons that arrive late */
})();
