/* Deck JSON: one set of rules for reading, checking, building and patching presentations as JSON.
   Runs unchanged in the editor (window.sfJson) and in the MCP server (globalThis.sfJson), so both accept exactly the same files.
   Two shapes are understood:
     project  the full deck as SlideBeta saves it: {name, theme, slides:[{id, h, n, …}]}
     outline  a short description that is turned into slides: {title, theme, slides:[{title, bullets, chart, table, …}]} */
(function (root) {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); };
  var isObj = function (v) { return !!v && typeof v === 'object' && !Array.isArray(v); };
  var clone = function (v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); };
  var typeOf = function (v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'number' && Number.isInteger(v) ? 'integer' : typeof v; };
  var seq = 0, uid = function (p) { return p + '_' + Date.now().toString(36).slice(-5) + (seq++).toString(36) + Math.random().toString(36).slice(2, 5); };

  /* ---------- schema ---------- */
  var LAYOUTS = ['title', 'section', 'bullets', 'text', 'two_column', 'comparison', 'image', 'chart', 'table', 'quote', 'stats', 'timeline', 'cards', 'code', 'closing', 'blank'];
  var CHARTS = ['bar', 'hbar', 'line', 'area', 'pie', 'donut', 'gauge', 'radar', 'funnel', 'scatter', 'bubble', 'histogram', 'waterfall', 'combo', 'heatmap', 'treemap', 'sunburst', 'box', 'stock'];
  var TR = { none: '', fade: 'fd', slide: 'sl', zoom: 'zm', wipe: 'wp', circle: 'cr', drop: 'dr' }, TRANSITIONS = Object.keys(TR);
  var trCode = function (t) { t = String(t); return own(TR, t) ? TR[t] : t; }, trName = function (c) { return TRANSITIONS.find(function (k) { return TR[k] === c; }) || c; };
  var str = function (d) { return { type: 'string', description: d }; };
  var list = function (d) { return { type: 'array', items: { type: ['string', 'number', 'object'] }, description: d }; };
  var column = { type: 'object', properties: { title: str('Column heading'), bullets: list('Bullet points'), text: str('Paragraph') } };
  var OUTLINE = {
    $schema: 'https://json-schema.org/draft/2020-12/schema', title: 'SlideBeta outline', type: 'object', required: ['slides'],
    properties: {
      title: str('Deck name'), name: str('Deck name (same as title)'), theme: str('Theme name, for example white, ocean, paper, ink, midnight, slate'), transition: str('Transition used on every slide: ' + Object.keys(TR).join(', ')),
      footer: str('Footer text on every slide'), slideNumbers: { type: 'boolean', description: 'Show slide numbers' },
      slides: { type: 'array', minItems: 1, items: { type: 'object', properties: {
        layout: { type: 'string', enum: LAYOUTS, description: 'Chosen from the content when left out' },
        title: str('Slide heading'), subtitle: str('Line under the heading'), text: str('Paragraph text; blank lines start a new paragraph'),
        bullets: list('Bullet points. Use {"text":"…","bullets":["…"]} for sub-points'),
        columns: { type: 'array', minItems: 1, maxItems: 4, items: column, description: 'Side-by-side columns' },
        cards: { type: 'array', maxItems: 6, items: column, description: 'Boxed cards in a grid' },
        stats: { type: 'array', maxItems: 4, items: { type: 'object', properties: { value: { type: ['string', 'number'] }, label: str('What the number means') } }, description: 'Large numbers' },
        steps: { type: 'array', maxItems: 6, items: { type: ['string', 'object'] }, description: 'Timeline or process steps: "text" or {"title","text"}' },
        quote: str('Quotation'), author: str('Who said it'), code: str('Source code'), language: str('Language of the code'),
        image: { type: ['string', 'object'], description: 'https or data:image address, or {"src","alt","caption"}' },
        chart: { type: 'object', required: ['labels'], properties: { type: { type: 'string', enum: CHARTS }, title: str('Chart title'), labels: { type: 'array', items: { type: ['string', 'number'] } }, values: { type: 'array', items: { type: 'number' } }, series: { type: 'array', maxItems: 12, description: 'Several lines or bars per label. Use it in place of values', items: { type: 'object', required: ['values'], properties: { name: str('Shown in the legend'), values: { type: 'array', items: { type: 'number' } } } } }, stacking: { type: 'string', enum: ['none', 'stacked', 'percent'] }, numberFormat: { type: 'string', enum: ['num', 'usd', 'pct', 'compact', 'sci'] } } },
        table: { type: 'array', items: { type: 'array', items: { type: ['string', 'number', 'boolean', 'null'] } }, description: 'Rows of cells; the first row is the header' },
        notes: str('Speaker notes'), hidden: { type: 'boolean', description: 'Skip in the slideshow' }, theme: str('Theme for this slide only'), transition: str('Transition for this slide only'), background: str('CSS colour or gradient behind this slide')
      } } }
    }
  };
  var PROJECT = {
    $schema: 'https://json-schema.org/draft/2020-12/schema', title: 'SlideBeta project', type: 'object', required: ['slides'],
    properties: {
      app: str('Always "slidebeta"'), schemaVersion: { type: 'integer' }, name: str('Deck name'), theme: str('Theme name'), tr: str('Deck transition'),
      num: { type: 'boolean', description: 'Show slide numbers' }, foot: str('Footer text'), auto: { type: 'number', description: 'Seconds per slide in the slideshow; 0 waits for a click' }, loop: { type: 'boolean' },
      cfg: { type: ['object', 'null'], description: 'Colour and font overrides' }, sections: { type: ['array', 'null'] }, meta: { type: 'object' },
      slides: { type: 'array', minItems: 1, items: { type: 'object', required: ['h'], properties: {
        id: str('Stable slide id; must be unique'), h: str('Slide content as HTML on a 960×540 canvas: <div class="s">flow content</div> followed by free objects <div class="fx" style="left:…px;top:…px;width:…px;height:…px">'),
        n: str('Speaker notes'), th: str('Theme for this slide only'), tr: str('Transition for this slide only'), lb: str('Label colour'), hide: { type: ['boolean', 'integer'], description: 'Skip in the slideshow' }, lk: { type: ['boolean', 'integer'], description: 'Locked against editing' }, tt: { type: 'number', description: 'Seconds on screen when timings are used' }
      } } }
    }
  };

  /* ---------- parsing ---------- */
  function where(text, i) { var a = text.slice(0, i).split('\n'); return { line: a.length, column: a[a.length - 1].length + 1 }; }
  /* Accepts plain JSON plus what people and tools commonly add: a code fence, comments, trailing commas and a byte-order mark. */
  function parse(text) {
    text = String(text == null ? '' : text).replace(/^\uFEFF/, '');
    var f = /^\s*```[a-z0-9]*\s*\n([\s\S]*?)\n?```\s*$/i.exec(text); if (f) text = f[1];
    if (!text.trim()) return { ok: false, error: { message: 'There is no JSON here yet', line: 1, column: 1, index: 0 } };
    try { return { ok: true, value: JSON.parse(text), relaxed: false }; } catch (_) {}
    /* blank out comments and trailing commas with spaces so every position still matches the original text */
    var out = '', i = 0, n = text.length, q = false;
    while (i < n) {
      var c = text[i];
      if (q) { out += c; if (c === '\\') { out += text[i + 1] || ''; i += 2; continue; } if (c === '"') q = false; i++; continue; }
      if (c === '"') { q = true; out += c; i++; continue; }
      if (c === '/' && text[i + 1] === '/') { while (i < n && text[i] !== '\n') { out += ' '; i++; } continue; }
      if (c === '/' && text[i + 1] === '*') { var e = text.indexOf('*/', i + 2); e = e < 0 ? n : e + 2; while (i < e) { out += text[i] === '\n' ? '\n' : ' '; i++; } continue; }
      out += c; i++;
    }
    out = out.replace(/"(?:\\.|[^"\\])*"|,(\s*[}\]])/g, function (m, tail) { return tail === undefined ? m : ' ' + tail; });
    try { return { ok: true, value: JSON.parse(out), relaxed: true }; } catch (_) {}
    var at = locate(out), w = where(text, at.index);
    return { ok: false, error: { message: at.message, line: w.line, column: w.column, index: at.index } };
  }
  /* A small checker that finds where the JSON breaks; engines word and place their own errors differently. */
  function locate(s) {
    var i = 0, n = s.length, err = function (m, p) { throw { message: m, index: p == null ? i : p }; };
    var ws = function () { while (i < n && /\s/.test(s[i])) i++; };
    var string = function () {
      var st = i++; while (i < n) { var c = s[i]; if (c === '\\') { if (!/["\\\/bfnrtu]/.test(s[i + 1] || '')) err('Unknown escape \\' + (s[i + 1] || '')); i += 2; continue; } if (c === '"') { i++; return; } if (c === '\n') err('This text is missing its closing quote', st); if (c < ' ') err('Tabs inside text must be written as \\t'); i++; }
      err('This text is missing its closing quote', st);
    };
    var value = function () {
      ws(); if (i >= n) err('The JSON ends too early');
      var c = s[i], st = i, m;
      if (c === '"') return string();
      if (c === '{' || c === '[') {
        var o = c === '{', end = o ? '}' : ']'; i++; ws(); if (s[i] === end) { i++; return; }
        for (;;) {
          ws(); if (o) { if (i >= n) err('This { is never closed', st); if (s[i] !== '"') err(s[i] === "'" ? 'Use double quotes, not single quotes' : 'Expected a property name in double quotes'); string(); ws(); if (s[i] !== ':') err('Expected : after the property name'); i++; }
          value(); ws();
          if (s[i] === ',') { i++; continue; } if (s[i] === end) { i++; return; }
          if (i >= n) err('This ' + c + ' is never closed', st);
          err('Expected , or ' + end);
        }
      }
      if ((m = /^(?:true|false|null)(?![\w$])/.exec(s.slice(i, i + 6)))) { i += m[0].length; return; }
      if ((m = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(s.slice(i, i + 400))) && m[0]) { i += m[0].length; if (/[\w.]/.test(s[i] || '')) err('This number is not valid JSON', st); return; }
      err(c === "'" ? 'Use double quotes, not single quotes' : 'Unexpected ' + (/\w/.test(c) ? 'word "' + /^\w+/.exec(s.slice(i, i + 40))[0] + '"' : 'character "' + c + '"'));
    };
    try { value(); ws(); if (i < n) err('Unexpected text after the end of the JSON'); } catch (e) { if (e && typeof e.index === 'number') return e; throw e; }
    return { message: 'This is not valid JSON', index: 0 };
  }

  /* ---------- checking ---------- */
  function kind(v) {
    if (!isObj(v)) return Array.isArray(v) ? 'outline' : 'unknown';
    if (!Array.isArray(v.slides)) return 'unknown';
    return v.slides.some(function (s) { return isObj(s) && typeof s.h === 'string'; }) ? 'project' : 'outline';
  }
  function check(schema, v, path, out) {
    if (out.length >= 60) return;
    if (schema.type) {
      var T = [].concat(schema.type), t = typeOf(v);
      if (T.indexOf(t) < 0 && !(t === 'integer' && T.indexOf('number') >= 0)) { out.push({ path: path || '/', message: 'should be ' + T.join(' or ') + ', not ' + (t === 'integer' ? 'number' : t) }); return; }
    }
    if (schema.enum && schema.enum.indexOf(v) < 0) out.push({ path: path, message: '"' + v + '" is not one of ' + schema.enum.join(', ') });
    if (Array.isArray(v)) {
      if (schema.minItems && v.length < schema.minItems) out.push({ path: path, message: 'needs at least ' + schema.minItems + ' item' + (schema.minItems > 1 ? 's' : '') });
      if (schema.maxItems && v.length > schema.maxItems) out.push({ path: path, message: 'has ' + v.length + ' items; the most that fit is ' + schema.maxItems });
      if (schema.items) v.forEach(function (x, i) { check(schema.items, x, path + '/' + i, out); });
    } else if (isObj(v)) {
      (schema.required || []).forEach(function (k) { if (v[k] === undefined) out.push({ path: path + '/' + k, message: 'is required' }); });
      if (schema.properties) Object.keys(v).forEach(function (k) { if (own(schema.properties, k)) check(schema.properties[k], v[k], path + '/' + ptr(k), out); });
    }
  }
  /* errors stop an import, warnings do not */
  function validate(v) {
    var k = kind(v), errors = [], warnings = [];
    if (k === 'unknown') return { ok: false, kind: k, errors: [{ path: '/', message: isObj(v) ? 'needs a "slides" list' : 'should be an object with a "slides" list' }], warnings: [], slides: 0 };
    if (Array.isArray(v)) v = { slides: v };
    check(k === 'project' ? PROJECT : OUTLINE, v, '', errors);
    var ids = {};
    v.slides.forEach(function (s, i) {
      if (!isObj(s)) return;
      var p = '/slides/' + i;
      if (k === 'project') {
        if (s.id != null) { if (own(ids, s.id)) errors.push({ path: p + '/id', message: 'repeats the id of slide ' + (ids[s.id] + 1) }); else ids[s.id] = i; }
        if (typeof s.h === 'string') {
          if (/<script\b|\son\w+\s*=|javascript:/i.test(s.h)) warnings.push({ path: p + '/h', message: 'contains script, which is removed when the deck opens' });
          var m, re = /class="[^"]*\bfx\b[^"]*"[^>]*style="([^"]*)"/g; while ((m = re.exec(s.h))) { var L = /(?:^|;)\s*left:\s*(-?[\d.]+)px/.exec(m[1]), T = /(?:^|;)\s*top:\s*(-?[\d.]+)px/.exec(m[1]); if ((L && +L[1] >= 960) || (T && +T[1] >= 540)) { warnings.push({ path: p + '/h', message: 'has an object placed outside the slide' }); break; } }
        }
      } else {
        if (isObj(s.chart) && Array.isArray(s.chart.labels)) {
          if (!Array.isArray(s.chart.values) && !(Array.isArray(s.chart.series) && s.chart.series.length)) errors.push({ path: p + '/chart', message: 'needs "values" (or "series" for several)' });
          [[s.chart.values, '']].concat((Array.isArray(s.chart.series) ? s.chart.series : []).map(function (x, k) { return [x && x.values, '/series/' + k]; })).forEach(function (x) { if (Array.isArray(x[0]) && x[0].length !== s.chart.labels.length) errors.push({ path: p + '/chart' + x[1], message: 'has ' + s.chart.labels.length + ' labels but ' + x[0].length + ' values' }); });
        }
        if (Array.isArray(s.bullets) && s.bullets.length > 8) warnings.push({ path: p + '/bullets', message: 'has ' + s.bullets.length + ' points, so the text will be small' });
        var src = isObj(s.image) ? s.image.src : s.image; if (src && !safeSrc(src)) errors.push({ path: p + '/image', message: 'should start with https:// or data:image/' });
        var known = OUTLINE.properties.slides.items.properties, odd = Object.keys(s).filter(function (x) { return !own(known, x) && x !== 'id' && !(ALSO[x] && s[ALSO[x]] == null); }); if (odd.length) warnings.push({ path: p, message: 'ignores ' + odd.map(function (x) { return '"' + x + '"'; }).join(', ') });
        if (!Object.keys(s).some(function (x) { return own(known, x) && x !== 'layout'; }) && s.layout !== 'blank') warnings.push({ path: p, message: 'has no content' });
      }
    });
    return { ok: !errors.length, kind: k, errors: errors, warnings: warnings, slides: v.slides.length };
  }
  function safeSrc(u) { u = String(u).trim(); return /^https?:\/\/\S+$/i.test(u) || /^data:image\/(png|jpe?g|gif|webp|avif|svg\+xml)[;,]/i.test(u) ? u : ''; }

  /* ---------- outline -> slides ---------- */
  function box(x, y, w, h, css, inner, name, extra) { return '<div class="fx" data-sfid="' + uid('el') + '" data-nm="' + esc(name) + '"' + (extra || '') + ' style="left:' + x + 'px;top:' + Math.round(y) + 'px;width:' + w + 'px;height:' + h + 'px;padding:0;min-width:0;min-height:0;box-sizing:border-box;' + css + '">' + inner + '</div>'; }
  var bar = function (x, y, w, h) { return box(x, y, w, h, 'background:var(--ac);border-radius:' + Math.min(w, h) / 2 + 'px', '', 'Accent'); };
  /* px size at which `chars` of text wrap inside w×h, between lo and hi */
  function fitSize(chars, lines, w, h, hi, lo) { for (var s = hi; s > lo; s--) { var per = Math.max(1, w / (s * .53)), need = Math.max(lines, chars / per + lines * .45) * s * 1.42; if (need <= h) return s; } return lo; }
  function points(a, depth) {
    return '<ul style="margin:0;padding-left:1.15em;font-size:inherit">' + a.map(function (b) { var o = isObj(b), t = o ? (b.text != null ? b.text : b.title || '') : b, kids = o && Array.isArray(b.bullets) && depth < 3 ? points(b.bullets, depth + 1) : ''; return '<li style="margin:0 0 .38em;font-size:inherit;line-height:inherit">' + esc(t) + kids + '</li>'; }).join('') + '</ul>';
  }
  function measure(a) { return a.reduce(function (r, b) { var o = isObj(b), t = String(o ? (b.text != null ? b.text : b.title || '') : b), k = o && Array.isArray(b.bullets) ? measure(b.bullets) : { c: 0, n: 0 }; return { c: r.c + t.length + k.c, n: r.n + 1 + k.n }; }, { c: 0, n: 0 }); }
  var paras = function (t) { return String(t).split(/\n\s*\n/).map(function (p) { return '<p style="margin:0 0 .6em;font-size:inherit;line-height:inherit">' + esc(p.trim()).replace(/\n/g, '<br>') + '</p>'; }).join(''); };
  function block(o, x, y, w, h, hi, name) {
    if (Array.isArray(o.bullets) && o.bullets.length) { var m = measure(o.bullets), extra = o.text ? String(o.text).length : 0; return box(x, y, w, h, 'font-size:' + fitSize(m.c + extra, m.n + (extra ? 1 : 0), w, h, hi, 11) + 'px;line-height:1.4', (o.text ? paras(o.text) : '') + points(o.bullets, 0), name || 'Text', ' data-ph="b" contenteditable="true"'); }
    if (o.text) return box(x, y, w, h, 'font-size:' + fitSize(String(o.text).length, String(o.text).split('\n').length, w, h, hi, 11) + 'px;line-height:1.45', paras(o.text), name || 'Text', ' data-ph="b" contenteditable="true"');
    return '';
  }
  function pick(s) {
    if (s.layout) return s.layout;
    return s.chart ? 'chart' : s.table ? 'table' : s.stats ? 'stats' : s.steps ? 'timeline' : s.cards ? 'cards' : s.columns ? 'two_column' : s.quote ? 'quote' : s.code ? 'code' : s.image ? 'image' : (s.bullets || s.text) ? 'bullets' : s.title ? (s.subtitle ? 'title' : 'section') : 'blank';
  }
  function heading(s) {
    if (!s.title) return { html: '', y: 48 };
    var size = fitSize(String(s.title).length, 1, 832, 62, 36, 22), h = box(64, 36, 832, 56, 'font-size:' + size + 'px;line-height:1.15;display:flex;align-items:center', '<h2 contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit;font-weight:700">' + esc(s.title) + '</h2>', 'Title', ' data-ph="t"');
    if (!s.subtitle) return { html: h, y: 112 };
    return { html: h + box(64, 92, 832, 28, 'font-size:17px;opacity:.78', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">' + esc(s.subtitle) + '</p>', 'Subtitle'), y: 136 };
  }
  function image(im, x, y, w, h, fit) { var o = isObj(im) ? im : { src: im }, src = safeSrc(o.src || ''); return src ? box(x, y, w, h, 'border-radius:12px;overflow:hidden', '<img src="' + esc(src) + '" alt="' + esc(o.alt || o.caption || '') + '" style="width:100%;height:100%;object-fit:' + (fit || 'cover') + ';display:block">', 'Picture') : ''; }
  function table(rows, x, y, w, h) {
    var n = rows.length, cols = Math.max.apply(null, rows.map(function (r) { return r.length; }).concat(1)), size = Math.max(9, Math.min(18, Math.floor((h / n - 6) / 1.7), Math.floor(w / cols / 6)));
    return box(x, y, w, Math.min(h, Math.round(n * (size * 1.5 + 14))), 'font-size:' + size + 'px', '<table class="tbl" data-t6s="ac" data-t6o="hr" style="width:100%;height:100%">' + rows.map(function (r, i) { var t = i ? 'td' : 'th', c = ''; for (var k = 0; k < cols; k++) c += '<' + t + ' contenteditable="true">' + esc(r[k] == null ? '' : r[k]) + '</' + t + '>'; return '<tr>' + c + '</tr>'; }).join('') + '</table>', 'Table');
  }
  function chart(c, x, y, w, h, opt) {
    var type = CHARTS.indexOf(c.type) < 0 ? 'bar' : c.type, S = c.series && c.series.length ? c.series : [{ values: c.values || [] }], nums = function (s) { return (s.values || []).map(function (v) { return +v || 0; }); }, L = c.labels.map(String);
    var h0 = opt.chart ? opt.chart(type, L, nums(S[0]), c.title || '') : '', more = S.slice(1, 12).map(function (s, i) { return ' data-s' + (i + 2) + '="' + nums(s).join('|') + '"'; }).join('');
    if (S.some(function (s) { return s.name; })) more += ' data-sn="' + esc(S.map(function (s, i) { return String(s.name || 'Series ' + (i + 1)).replace(/\|/g, '/'); }).join('|')) + '"';
    if (c.numberFormat) more += ' data-fmt="' + esc(c.numberFormat) + '"';
    if (c.stacking && c.stacking !== 'none') more += ' data-y="' + esc(JSON.stringify({ mode: c.stacking === 'percent' ? 'pct' : 'stack' })) + '"';
    if (more) { h0 = h0.replace(/^(<div class="chart")/, '$1' + more); if (opt.redraw) h0 = opt.redraw(h0); }
    return box(x, y, w, h, '', h0, 'Chart');
  }
  /* other names people and agents use for the same thing */
  var ALSO = { by: 'author', attribution: 'author', heading: 'title', body: 'text', content: 'text', points: 'bullets', items: 'bullets', speakerNotes: 'notes' };
  function known(s) { var o = Object.assign({}, s); Object.keys(ALSO).forEach(function (k) { if (o[k] == null) return; var to = ALSO[k] === 'text' && Array.isArray(o[k]) ? 'bullets' : ALSO[k]; if (o[to] == null && (to !== 'bullets' || Array.isArray(o[k]))) { o[to] = o[k]; delete o[k]; } }); return o; }
  function slideFrom(s, opt) {
    s = known(s);
    var l = pick(s), H = heading(s), h = '', Y = H.y, room = 500 - Y, n;
    if (l === 'title' || l === 'closing') {
      var ts = fitSize(String(s.title || '').length, 1, 800, 170, 60, 30);
      h = bar(80, 334, 72, 6) + box(80, 118, 800, 200, 'font-size:' + ts + 'px;line-height:1.1;display:flex;align-items:flex-end', '<h1 contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit;font-weight:700">' + esc(s.title || '') + '</h1>', 'Title', ' data-ph="t"') + (s.subtitle || s.text ? box(80, 358, 760, 84, 'font-size:22px;line-height:1.4;opacity:.85', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">' + esc(s.subtitle || s.text) + '</p>', 'Subtitle', ' data-ph="b"') : '');
    } else if (l === 'section') {
      h = bar(80, 214, 8, 112) + box(112, 206, 760, 128, 'font-size:' + fitSize(String(s.title || '').length, 1, 760, 110, 48, 26) + 'px;line-height:1.12;display:flex;align-items:center', '<h1 contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit;font-weight:700">' + esc(s.title || '') + '</h1>', 'Title', ' data-ph="t"') + (s.subtitle || s.text ? box(112, 340, 760, 60, 'font-size:20px;opacity:.8', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">' + esc(s.subtitle || s.text) + '</p>', 'Subtitle', ' data-ph="b"') : '');
    } else if (l === 'quote') {
      var q = String(s.quote || s.text || '');
      h = box(72, 84, 110, 110, 'font:700 130px/1 Georgia,serif;color:var(--ac)', '“', 'Quote mark') + box(120, 172, 730, 200, 'font-size:' + fitSize(q.length, 1, 730, 190, 34, 16) + 'px;line-height:1.35;font-style:italic', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">' + esc(q) + '</p>', 'Quote', ' data-ph="b"') + (s.author ? box(120, 186 + Math.min(200, Math.ceil(q.length * .5 * fitSize(q.length, 1, 730, 190, 34, 16) / 730) * fitSize(q.length, 1, 730, 190, 34, 16) * 1.35), 730, 36, 'font-size:18px;font-weight:600;color:var(--ac)', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">— ' + esc(s.author) + '</p>', 'Author') : '');
    } else if (l === 'blank') {
      h = H.html + block(s, 64, Y, 832, room, 22);
    } else {
      h = H.html;
      if (l === 'two_column' || l === 'comparison' || l === 'cards') {
        var C = (l === 'cards' ? s.cards || s.columns : s.columns || s.cards) || [], boxed = l !== 'two_column'; if (!C.length) C = [{ text: s.text, bullets: s.bullets }];
        var per = boxed && C.length > 3 ? Math.ceil(C.length / 2) : C.length, rows = Math.ceil(C.length / per), gap = 20, cw = Math.floor((832 - gap * (per - 1)) / per), ch = Math.floor((room - gap * (rows - 1)) / rows);
        C.forEach(function (c, i) {
          var x = 64 + (i % per) * (cw + gap), y = Y + Math.floor(i / per) * (ch + gap), p = boxed ? 18 : 0, ty = y + p;
          if (boxed) h += box(x, y, cw, ch, 'background:color-mix(in srgb,var(--ac) 12%,transparent);border-radius:14px;border-top:4px solid var(--ac)', '', 'Card ' + (i + 1));
          if (c.title) { h += box(x + p, ty, cw - 2 * p, 32, 'font-size:' + fitSize(String(c.title).length, 1, cw - 2 * p, 34, 21, 13) + 'px;line-height:1.2;color:var(--ac)', '<h3 contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit;font-weight:700">' + esc(c.title) + '</h3>', 'Heading ' + (i + 1)); ty += 42; }
          h += block(c, x + p, ty, cw - 2 * p, y + ch - p - ty, boxed ? 21 : 22, 'Text ' + (i + 1));
        });
      } else if (l === 'stats') {
        var S = s.stats || []; n = S.length || 1; var sw = Math.floor((832 - 20 * (n - 1)) / n), sh = Math.min(230, room - (s.text || s.bullets ? 120 : 0)), sy = s.text || s.bullets ? Y : Y + Math.floor((room - sh) / 2) - 10;
        S.forEach(function (c, i) { var x = 64 + i * (sw + 20), v = String(c.value); h += box(x, sy, sw, sh, 'background:color-mix(in srgb,var(--ac) 12%,transparent);border-radius:16px', '', 'Card ' + (i + 1)) + box(x + 12, sy + sh * .22, sw - 24, 84, 'font-size:' + Math.min(64, Math.floor((sw - 24) / Math.max(3, v.length) / .7)) + 'px;line-height:84px;white-space:nowrap;font-weight:800;text-align:center;color:var(--ac)', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">' + esc(v) + '</p>', 'Number ' + (i + 1)) + box(x + 12, sy + sh * .22 + 88, sw - 24, 48, 'font-size:19px;line-height:1.3;text-align:center;opacity:.85', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">' + esc(c.label || '') + '</p>', 'Label ' + (i + 1)); });
        h += block(s, 64, sy + sh + 24, 832, 500 - sy - sh - 24, 19);
      } else if (l === 'timeline') {
        var T = s.steps || []; n = T.length || 1; var tw = Math.floor(832 / n);
        h += box(64 + tw / 2, Y + 62, 832 - tw, 4, 'background:color-mix(in srgb,var(--ac) 45%,transparent)', '', 'Line');
        T.forEach(function (c, i) { var o = isObj(c) ? c : { title: c }, x = 64 + i * tw; h += box(x + tw / 2 - 22, Y + 42, 44, 44, 'background:var(--ac);color:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:19px;font-weight:700', String(i + 1), 'Step ' + (i + 1)) + box(x + 8, Y + 104, tw - 16, 54, 'font-size:' + fitSize(String(o.title || '').length, 1, tw - 16, 50, 21, 12) + 'px;line-height:1.25;text-align:center', '<h3 contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit;font-weight:700">' + esc(o.title || '') + '</h3>', 'Step title ' + (i + 1)) + (o.text ? box(x + 8, Y + 162, tw - 16, room - 162, 'font-size:' + fitSize(String(o.text).length, 1, tw - 16, room - 170, 19, 11) + 'px;line-height:1.4;text-align:center;opacity:.85', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">' + esc(o.text) + '</p>', 'Step text ' + (i + 1)) : ''); });
      } else if (l === 'code') {
        var code = String(s.code || ''), ln = code.split('\n'), wide = Math.max.apply(null, ln.map(function (x) { return x.length; }).concat(20));
        h += box(64, Y, 832, room, 'background:#0d1424;color:#e6edf7;border-radius:12px;padding:20px 22px;box-sizing:border-box;overflow:hidden;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:' + Math.max(9, Math.min(18, Math.floor((room - 40) / ln.length / 1.5), Math.floor(788 / wide / .61))) + 'px;line-height:1.5', '<pre contenteditable="true" style="margin:0;font:inherit;white-space:pre">' + esc(code) + '</pre>', 'Code');
      } else {
        var text = !!(s.bullets || s.text), media = l === 'chart' && s.chart ? 'chart' : l === 'table' && s.table ? 'table' : s.image ? 'image' : s.chart ? 'chart' : s.table ? 'table' : '';
        var mx = text ? 496 : 64, mw = text ? 400 : 832, im = isObj(s.image) ? s.image : {}, cap = media === 'image' && im.caption, mh = room - (cap ? 32 : 0);
        h += block(s, 64, Y, media ? 412 : 832, room, 24);
        h += media === 'chart' ? chart(s.chart, mx, Y, mw, room, opt) : media === 'table' ? table(s.table, mx, Y, mw, room) : media === 'image' ? image(s.image, mx, Y, mw, mh, text ? 'cover' : 'contain') + (cap ? box(mx, 474, mw, 26, 'font-size:14px;opacity:.75;text-align:center', '<p contenteditable="true" style="margin:0;font-size:inherit;line-height:inherit">' + esc(cap) + '</p>', 'Caption') : '') : '';
      }
    }
    var bg = s.background && !/[;{}<>"]|url\(|expression/i.test(s.background) ? ' style="background:' + esc(s.background) + '"' : '';
    var out = { id: uid('sl'), layoutId: l, h: '<div class="s"' + bg + '></div>' + h, n: String(s.notes || '') };
    if (s.theme) out.th = String(s.theme); if (s.transition != null) out.tr = trCode(s.transition); if (s.hidden) out.hide = 1;
    return out;
  }
  /* returns {name, theme, tr, foot, num, slides}; only what the outline mentions is set */
  function fromOutline(o, opt) {
    if (Array.isArray(o)) o = { slides: o };
    var d = { slides: o.slides.map(function (s) { return slideFrom(isObj(s) ? s : { title: String(s) }, opt || {}); }) };
    if (o.title || o.name) d.name = String(o.title || o.name).slice(0, 120);
    if (o.theme) d.theme = String(o.theme); if (o.transition != null) d.tr = trCode(o.transition); if (o.footer != null) d.foot = String(o.footer); if (o.slideNumbers != null) d.num = !!o.slideNumbers;
    return d;
  }

  /* ---------- slides -> outline (text based, so it works without a browser) ---------- */
  var plainText = function (h) { return String(h).replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h\d|li|tr)>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, '&').replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim(); };
  var unesc = function (s) { return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&'); };
  /* every list in the slide, nested the way it is on the slide: "text" or {text, bullets} */
  function lists(h) {
    var re = /<(\/?)(ul|ol|li)\b[^>]*>/gi, m, depth = 0, start = 0, at = 0, rest = '', items = [], stack = [], add = function (t) { t = plainText(t); if (t && stack.length) { var x = stack[stack.length - 1]; x.text += (x.text ? ' ' : '') + t; } };
    while ((m = re.exec(h))) {
      var tag = m[2].toLowerCase(), shut = m[1] === '/';
      if (depth) add(h.slice(at, m.index));
      at = re.lastIndex;
      if (tag === 'li') { if (!depth) continue; if (shut) { if (stack.length && stack[stack.length - 1].d === depth) stack.pop(); } else { while (stack.length && stack[stack.length - 1].d >= depth) stack.pop(); var x = { d: depth, text: '', kids: [] }; (stack.length ? stack[stack.length - 1].kids : items).push(x); stack.push(x); } }
      else if (!shut) { if (!depth++) { rest += h.slice(start, m.index) + ' '; } }
      else if (depth) { while (stack.length && stack[stack.length - 1].d >= depth) stack.pop(); if (!--depth) start = at; }
    }
    var tidy = function (L) { return L.filter(function (x) { return x.text || x.kids.length; }).map(function (x) { var k = tidy(x.kids); return k.length ? { text: x.text, bullets: k } : x.text; }); };
    return { items: tidy(items), rest: rest + (depth ? '' : h.slice(start)) };
  }
  function toOutline(d) {
    return { title: d.name || 'Untitled presentation', theme: d.theme || 'white', slides: (d.slides || []).map(function (s) {
      var h = String(s.h || ''), o = {}, rest = h, m, take = function (re, f) { rest = rest.replace(re, function () { return f.apply(null, arguments) === false ? arguments[0] : ' '; }); };
      m = /<h([1-3])\b[^>]*>([\s\S]*?)<\/h\1>/i.exec(h); if (m) { o.title = plainText(m[2]); rest = rest.replace(m[0], ' '); }
      take(/<div\b[^>]*class="[^"]*\bchart\b[^"]*"[^>]*>[\s\S]*?<\/svg>\s*<\/div>/gi, function (x) { var g = function (k) { var r = new RegExp('\\s' + k + '="([^"]*)"').exec(x); return r ? unesc(r[1]) : ''; }; var c = { type: g('data-ct') || 'bar', labels: g('data-l').split('|'), values: g('data-v').split('|').map(Number) }; if (g('data-tt')) c.title = g('data-tt'); if (g('data-s2')) { var N = g('data-sn').split('|'), S = [{ values: c.values }]; for (var q = 2; q <= 12 && g('data-s' + q); q++) S.push({ values: g('data-s' + q).split('|').map(Number) }); S.forEach(function (z, i) { if (N[i]) z.name = N[i]; }); c.series = S; delete c.values; var md = /"mode":"(\w+)"/.exec(g('data-y')); if (md && /stack|pct/.test(md[1])) c.stacking = md[1] === 'pct' ? 'percent' : 'stacked'; } if (g('data-fmt')) c.numberFormat = g('data-fmt'); if (!o.chart) o.chart = c; });
      take(/<table\b[\s\S]*?<\/table>/gi, function (x) { var rows = (x.match(/<tr\b[\s\S]*?<\/tr>/gi) || []).map(function (r) { return (r.match(/<t[dh]\b[^>]*>[\s\S]*?<\/t[dh]>/gi) || []).map(plainText); }); if (!o.table) o.table = rows; });
      take(/<img\b[^>]*>/gi, function (x) { var a = /\ssrc="([^"]*)"/.exec(x), b = /\salt="([^"]*)"/.exec(x); if (!o.image && a) { o.image = { src: unesc(a[1]) }; if (b && b[1]) o.image.alt = unesc(b[1]); } });
      var L = lists(rest); rest = L.rest; if (L.items.length) o.bullets = L.items;
      var t = plainText(rest); if (t) o.text = t;
      if (s.n) o.notes = s.n; if (s.hide) o.hidden = true; if (s.th) o.theme = s.th; if (s.tr) o.transition = trName(s.tr);
      return o;
    }) };
  }

  /* ---------- JSON Pointer (RFC 6901), JSON Patch (RFC 6902) and a diff that produces one ---------- */
  function ptr(k) { return String(k).replace(/~/g, '~0').replace(/\//g, '~1'); }
  function parts(p) { if (p === '') return []; if (typeof p !== 'string' || p[0] !== '/') throw new Error('Path "' + p + '" should be empty or start with /'); return p.slice(1).split('/').map(function (x) { return x.replace(/~1/g, '/').replace(/~0/g, '~'); }); }
  var danger = /^(?:__proto__|constructor|prototype)$/;
  function step(o, k, p) {
    if (Array.isArray(o)) { if (!/^(0|[1-9]\d*)$/.test(k) || +k >= o.length) throw new Error('Nothing at ' + p); return o[+k]; }
    if (isObj(o) && own(o, k)) return o[k];
    throw new Error('Nothing at ' + p);
  }
  function get(doc, p) { return parts(p).reduce(function (o, k) { return step(o, k, p); }, doc); }
  function equal(a, b) {
    if (a === b) return true; if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    var A = Object.keys(a), B = Object.keys(b); return A.length === B.length && A.every(function (k) { return own(b, k) && equal(a[k], b[k]); });
  }
  function put(doc, p, v, mode) {
    var k = parts(p); if (!k.length) return { doc: mode === 'remove' ? null : v, old: doc };
    var last = k.pop(), o = k.reduce(function (x, y) { return step(x, y, p); }, doc), old;
    if (danger.test(last)) throw new Error('"' + last + '" is not allowed in a path');
    if (Array.isArray(o)) {
      var i = last === '-' && mode === 'add' ? o.length : /^(0|[1-9]\d*)$/.test(last) ? +last : -1;
      if (i < 0 || i > o.length || (mode !== 'add' && i === o.length)) throw new Error('Nothing at ' + p + ' (the list has ' + o.length + ' items)');
      old = o[i]; if (mode === 'add') o.splice(i, 0, v); else if (mode === 'remove') o.splice(i, 1); else o[i] = v;
    } else if (isObj(o)) {
      if (mode !== 'add' && !own(o, last)) throw new Error('Nothing at ' + p);
      old = o[last]; if (mode === 'remove') delete o[last]; else o[last] = v;
    } else throw new Error('Nothing at ' + p);
    return { doc: doc, old: old };
  }
  /* All or nothing: works on a copy and throws, naming the operation, if any step fails. */
  function patch(doc, ops) {
    if (!Array.isArray(ops)) throw new Error('A patch is a list of operations');
    var d = clone(doc);
    ops.forEach(function (op, i) {
      try {
        if (!isObj(op)) throw new Error('should be an object');
        if (/^(add|replace|test)$/.test(op.op) && !own(op, 'value')) throw new Error('needs a "value"');
        if (/^(move|copy)$/.test(op.op) && typeof op.from !== 'string') throw new Error('needs a "from" path');
        switch (op.op) {
          case 'add': case 'replace': d = put(d, op.path, clone(op.value), op.op).doc; break;
          case 'remove': d = put(d, op.path, null, 'remove').doc; break;
          case 'copy': d = put(d, op.path, clone(get(d, op.from)), 'add').doc; break;
          case 'move': if (op.path !== op.from) { if ((op.path + '/').indexOf(op.from + '/') === 0) throw new Error('cannot move a value inside itself'); var r = put(d, op.from, null, 'remove'); d = put(r.doc, op.path, r.old, 'add').doc; } break;
          case 'test': if (!equal(get(d, op.path), op.value)) throw new Error('the value at ' + op.path + ' is different'); break;
          default: throw new Error('"' + op.op + '" is not an operation (use add, remove, replace, move, copy or test)');
        }
      } catch (e) { throw new Error('Operation ' + (i + 1) + ' (' + (op && op.op || '?') + ' ' + (op && op.path || '') + '): ' + e.message); }
    });
    return d;
  }
  function diff(a, b, p, out) {
    p = p || ''; out = out || [];
    if (equal(a, b)) return out;
    if (Array.isArray(a) && Array.isArray(b)) {
      var s = 0, ea = a.length, eb = b.length; while (s < ea && s < eb && equal(a[s], b[s])) s++; while (ea > s && eb > s && equal(a[ea - 1], b[eb - 1])) { ea--; eb--; }
      var same = Math.min(ea, eb), i; for (i = s; i < same; i++) diff(a[i], b[i], p + '/' + i, out); for (i = ea - 1; i >= same; i--) out.push({ op: 'remove', path: p + '/' + i }); for (i = same; i < eb; i++) out.push({ op: 'add', path: p + '/' + i, value: b[i] });
    } else if (isObj(a) && isObj(b)) {
      Object.keys(a).forEach(function (k) { if (!own(b, k)) out.push({ op: 'remove', path: p + '/' + ptr(k) }); else diff(a[k], b[k], p + '/' + ptr(k), out); });
      Object.keys(b).forEach(function (k) { if (!own(a, k)) out.push({ op: 'add', path: p + '/' + ptr(k), value: b[k] }); });
    } else out.push({ op: 'replace', path: p, value: b });
    return out;
  }

  root.sfJson = { parse: parse, kind: kind, validate: validate, fromOutline: fromOutline, toOutline: toOutline, patch: patch, diff: diff, get: get, equal: equal, clone: clone, schema: function (k) { return clone(k === 'project' ? PROJECT : OUTLINE); }, layouts: LAYOUTS, charts: CHARTS, transitions: TRANSITIONS };
})(typeof globalThis !== 'undefined' ? globalThis : this);
