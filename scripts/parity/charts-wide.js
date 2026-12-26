/* Charts with any number of series (up to 12), up to 40 points, negative values, side-by-side horizontal bars and 100% stacks.
   Older one- to three-series charts keep their own drawing; this one takes over only when they cannot show the data. */
(function () {
  'use strict';
  var KEYS = window.sfSK, PAL = window.sfPal, TY = /^(bar|hbar|line|area)$/, r1 = function (n) { return Math.round(n * 10) / 10; }, esc = function (s) { return sfP.esc(String(s)); };
  var js = function (s) { try { return s ? JSON.parse(s) : {}; } catch (e) { return {}; } };
  var nums = function (s, n) { var a = String(s || '').split('|'); return Array.from({ length: n }, function (_, i) { var v = parseFloat(a[i]); return isFinite(v) ? v : 0; }); };
  /* trendline, log axis and error bars: one plain series is drawn by charts-science-v3.js, everything else here */
  var sci = function (d) { return d.ylog === '1' || d.trend === 'linear' || d.fmt === 'sci' || !!(d.err && d.err.trim()); };
  function wide(c) {
    var d = c && c.dataset; if (!d || !TY.test(d.ct) || d.log) return false; var n = String(d.l || '').split('|').length;
    var k = js(d.k); if (sci(d) && (d.ct === 'hbar' || d.s2 != null || d.tbl === '1' || k.xt || k.yt)) return true;
    return d.s4 != null || d.ct === 'line' && js(d.y).mode === 'stack' && d.s2 != null || (d.leg === '0' && d.s2 != null || d.grid === '1' || d.grid === '0') && !(d.sec2 === '1' && d.s2 != null) || d.ct === 'hbar' && d.s2 != null || n > 12 || js(d.y).mode === 'pct' && d.s2 != null || ['v'].concat(KEYS).some(function (k) { return d[k] != null && /(^|\|)\s*-\s*[\d.]*[1-9]/.test(d[k]); });
  }
  function nice(lo, hi) {
    if (lo === hi) hi = lo + 1; var raw = (hi - lo) / 5, p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p, s = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
    var a = Math.floor(lo / s + 1e-9) * s, b = Math.ceil(hi / s - 1e-9) * s, t = []; for (var v = a; v <= b + s / 2; v += s) t.push(Math.abs(v) < s / 1e6 ? 0 : +v.toPrecision(12)); return { lo: a, hi: t[t.length - 1], t: t };
  }
  function num(v) { var a = Math.abs(v); return a >= 1e9 ? r1(v / 1e9) + 'B' : a >= 1e6 ? r1(v / 1e6) + 'M' : a >= 1e4 ? r1(v / 1e3) + 'k' : a >= 100 || v % 1 === 0 ? String(Math.round(v * 10) / 10) : String(Math.round(v * 100) / 100); }
  /* number formats of the Chart panel */
  function FMT(v, f) {
    if (f === 'usd') return (v < 0 ? '-$' : '$') + (Math.abs(v) >= 1e6 ? num(Math.abs(v)) : (+Math.abs(v).toFixed(2)).toLocaleString('en-US')); if (f === 'pct') return +v.toFixed(1) + '%'; if (f === 'num') return (+v.toFixed(2)).toLocaleString('en-US'); if (f === 'sci') return v ? v.toExponential(1) : '0';
    if (f === 'compact') { var a = Math.abs(v); return a >= 1e9 ? r1(v / 1e9) + 'B' : a >= 1e6 ? r1(v / 1e6) + 'M' : a >= 1e3 ? r1(v / 1e3) + 'K' : String(+v.toFixed(1)); } return num(v);
  }
  function svg(c) {
    var d = c.dataset, L = String(d.l || '').split('|'), n = L.length, SV = [nums(d.v, n)]; KEYS.forEach(function (k) { if (d[k] != null) SV.push(nums(d[k], n)); });
    var S = SV.length, Y = js(d.y), X = js(d.x), Kx = js(d.k), hb = d.ct === 'hbar', pct = Y.mode === 'pct' && S > 1, stack = pct || Y.mode === 'stack' && S > 1, fs = +Y.fs || 1, SN = String(d.sn || '').split('|'), SC = String(d.sc || '').split('|'), C = String(d.c || '').split('|');
    var col = function (k, i) { return S > 1 ? SC[k] || PAL[k % PAL.length] : C[i] || C[0] && d.ct !== 'bar' && !hb && C[0] || PAL[0]; }, name = function (k) { return (SN[k] || '').trim() || 'Series ' + (k + 1); }, F = function (v) { return (X.p || '') + FMT(v, d.fmt) + (X.s || ''); };
    if (pct) { var tot = L.map(function (_, i) { return SV.reduce(function (a, s) { return a + Math.abs(s[i]); }, 0) || 1; }); SV = SV.map(function (s) { return s.map(function (v, i) { return v / tot[i] * 100; }); }); F = function (v) { return Math.round(v) + '%'; }; }
    var lo = 0, hi = 0; L.forEach(function (_, i) { var p = 0, q = 0; SV.forEach(function (s) { var v = s[i]; if (stack) { if (v >= 0) p += v; else q += v; } else { p = Math.max(p, v); q = Math.min(q, v); } }); hi = Math.max(hi, p); lo = Math.min(lo, q); });
    if (+Kx.ym > hi) hi = +Kx.ym; var A = pct ? { lo: lo < 0 ? -100 : 0, hi: hi > 0 ? 100 : 0, t: (lo < 0 ? [-100, -50] : []).concat(hi > 0 ? [0, 25, 50, 75, 100] : [0]) } : nice(lo - (lo < 0 && X.v !== 0 && !stack ? (hi - lo) * .05 : 0), hi + (hi > 0 && X.v !== 0 && !stack && d.ct !== 'area' ? (hi - lo) * .05 : 0));
    /* a log axis needs every value above zero and nothing stacked */
    var all = [].concat.apply([], SV), log = d.ylog === '1' && !stack && all.every(function (v) { return v > 0; }), E = String(d.err || '').split('|').map(Number), err = !stack && d.err ? function (k, i) { return E.length === 1 ? E[0] : k === 0 ? E[i] || 0 : 0; } : null;
    if (log) { var a0 = Math.ceil(Math.log10(Math.min.apply(null, all)) - 1e-9) - 1, a1 = Math.ceil(Math.log10(Math.max.apply(null, all)) + 1e-9); A = { lo: a0, hi: a1, t: [] }; for (var e0 = a0; e0 <= a1; e0++) A.t.push(e0); }
    else if (err && !pct) { var most = 0; SV.forEach(function (s, k) { s.forEach(function (v, i) { most = Math.max(most, v + err(k, i)); }); }); if (most > A.hi) A = nice(lo, most); }
    var tx = function (x, y, s, a, z, more) { return '<text x="' + r1(x) + '" y="' + r1(y) + '" text-anchor="' + (a || 'middle') + '" style="fill:currentColor;font:' + r1(z * fs) + 'px system-ui;' + (more || '') + '">' + esc(s) + '</text>'; };
    var g = '', top = d.tt ? 28 : 8, bot = d.tn ? 18 : 4; if (d.tt) g += '<text x="240" y="19" text-anchor="middle" style="fill:currentColor;font:700 16px system-ui">' + esc(d.tt) + '</text>'; if (d.tn) g += '<text x="240" y="276" text-anchor="middle" style="fill:currentColor;opacity:.7;font:11px system-ui">' + esc(d.tn) + '</text>';
    /* legend, in as many rows as it needs */
    if (S > 1 && d.leg !== '0') { var rows = [[]], w = 0; SV.forEach(function (_, k) { var m = 20 + name(k).length * 6 * fs + 8; if (w + m > 460 && rows[rows.length - 1].length) { rows.push([]); w = 0; } rows[rows.length - 1].push([k, m]); w += m; }); rows.forEach(function (R) { var x = 240 - R.reduce(function (a, q) { return a + q[1]; }, 0) / 2; R.forEach(function (q) { g += '<rect data-ps="' + q[0] + '" x="' + r1(x) + '" y="' + (top + 1) + '" width="10" height="10" rx="2.5" style="fill:' + esc(col(q[0], 0)) + '"/>' + tx(x + 14, top + 10, name(q[0]), 'start', 11); x += q[1]; }); top += 15 * Math.max(1, fs); }); top += 4; }
    var left = hb ? Kx.xt : Kx.yt, under = hb ? Kx.yt : Kx.xt, tab = d.tbl === '1' && n <= 14; if (under) bot += 16; if (tab) bot += (S + 1) * 13 + 4;
    var ax = A.t.map(log ? function (v) { return F(Math.pow(10, v)); } : F), aw = Math.max.apply(null, ax.map(function (s) { return s.length; })) * 6 * fs + 8, lw = hb ? Math.min(130, Math.max.apply(null, L.map(function (s) { return s.length; })) * 6.2 * fs + 10) : aw, x0 = Math.max(lw + 4, tab ? 62 : 0) + (left ? 18 : 0), x1 = 470, y0 = 280 - bot - 20 * fs, H = y0 - top, W = x1 - x0;
    var P0 = function (v) { return hb ? x0 + W * (v - A.lo) / (A.hi - A.lo) : y0 - H * (v - A.lo) / (A.hi - A.lo); }, P = log ? function (v) { return P0(v > 0 ? Math.max(A.lo, Math.log10(v)) : A.lo); } : P0, show = X.v !== 0;
    if (under) g += tx((x0 + x1) / 2, 280 - (d.tn ? 18 : 5), under, 'middle', 11, 'font-weight:600;opacity:.8'); if (left) g += '<text x="13" y="' + r1((top + y0) / 2) + '" text-anchor="middle" transform="rotate(-90 13 ' + r1((top + y0) / 2) + ')" style="fill:currentColor;opacity:.8;font:600 ' + r1(11 * fs) + 'px system-ui">' + esc(left) + '</text>';
    if (tab) { var ty = y0 + 20 * fs + 8, cw = (x1 - x0) / n, z0 = Math.min(10, Math.max(6, cw / 6)); g += '<line x1="4" x2="' + x1 + '" y1="' + r1(ty - 9) + '" y2="' + r1(ty - 9) + '" style="stroke:currentColor;opacity:.3"/>'; if (hb) L.forEach(function (l, i) { g += tx(x0 + (i + .5) * cw, ty + 1, l.slice(0, 9), 'middle', z0, 'font-weight:700'); }); if (hb) ty += 13; SV.forEach(function (s, k) { g += tx(6, ty + k * 13 + 1, name(k).slice(0, 10), 'start', 9.5, 'font-weight:700;fill:' + esc(col(k, 0))); s.forEach(function (v, i) { g += tx(x0 + (i + .5) * cw, ty + k * 13 + 1, F(v), 'middle', z0); }); }); }
    A.t.forEach(function (v, i) { var p = r1(P0(v)), zero = log ? i === 0 : v === 0, bare = d.grid === '0' && !zero, st = 'stroke:currentColor;opacity:' + (bare ? 0 : zero ? .55 : .13); g += hb ? '<line x1="' + p + '" x2="' + p + '" y1="' + r1(top) + '" y2="' + r1(y0) + '" style="' + st + '"/>' + tx(p, y0 + 14 * fs, ax[i], 'middle', 10.5, 'opacity:.75') : '<line x1="' + r1(x0) + '" x2="' + x1 + '" y1="' + p + '" y2="' + p + '" style="' + st + '"/>' + tx(x0 - 5, p + 3.5, ax[i], 'end', 10.5, 'opacity:.75'); });
    var bw = (hb ? H : W) / n, share = Math.min(1, Math.max(.1, (Y.bw != null ? +Y.bw : 74) / 100)), line = d.ct === 'line' || d.ct === 'area', at = function (i) { return line && n > 1 ? x0 + 8 + (W - 16) * i / (n - 1) : x0 + (i + .5) * bw; };
    /* category names: skip some when they would touch */
    var fit = hb ? 1 : Math.max(1, Math.ceil((Math.min(14, Math.max.apply(null, L.map(function (s) { return s.length; }))) * 5.8 * fs + 7) / Math.max(4, bw))); L.forEach(function (l, i) { if (hb) { if (bw >= 8 || i % Math.ceil(9 / bw) === 0) g += tx(x0 - 6, top + (i + .5) * bw + 4, l.length > 20 ? l.slice(0, 19) + '…' : l, 'end', Math.min(12, Math.max(7, bw * .8))); } else if (i % fit === 0) g += tx(at(i), y0 + 14 * fs, l.length > 14 ? l.slice(0, 13) + '…' : l, line && i === 0 && fit > 1 ? 'start' : 'middle', n > 8 ? 10.5 : 12); });
    var whisk = function (m, v, q) { var a = r1(P(v - q)), b = r1(P(v + q)), k = 4; m = r1(m); return '<path d="' + (hb ? 'M' + a + ' ' + m + 'H' + b + 'M' + a + ' ' + (m - k) + 'v' + 2 * k + 'M' + b + ' ' + (m - k) + 'v' + 2 * k : 'M' + m + ' ' + a + 'V' + b + 'M' + (m - k) + ' ' + a + 'h' + 2 * k + 'M' + (m - k) + ' ' + b + 'h' + 2 * k) + '" style="fill:none;stroke:currentColor;stroke-width:1.5"/>'; };
    if (!line) {
      var gw = bw * share, one = stack ? gw : gw / S; L.forEach(function (_, i) { var p = 0, q = 0; SV.forEach(function (s, k) { var v = s[i], a, b; if (log) { a = Math.pow(10, A.lo); b = v; } else if (stack) { if (v >= 0) { a = p; p += v; b = p; } else { a = q; q += v; b = q; } } else { a = 0; b = v; } var e = P(a), f = P(b), len = Math.abs(f - e), o = (hb ? top : x0) + i * bw + (bw - gw) / 2 + (stack ? 0 : k * one), rx = stack ? 0 : Math.min(Y.rd != null ? +Y.rd : 3, one / 3, len / 2), box = hb ? [Math.min(e, f), o + one * .04, len, one * .92] : [o + one * .04, Math.min(e, f), one * .92, len];
        g += '<rect data-pi="' + i + '" data-ps="' + k + '" x="' + r1(box[0]) + '" y="' + r1(box[1]) + '" width="' + r1(box[2]) + '" height="' + r1(box[3]) + '" rx="' + r1(rx) + '" style="fill:' + esc(col(k, i)) + '"/>'; if (err && err(k, i)) g += whisk(o + one / 2, v, err(k, i)); if (!show || !v) return; var t = F(v), up = err && err(k, i) ? P(v + err(k, i)) : f, tw = t.length * 5.6 * fs;
        if (stack) { if (hb ? len > tw + 4 && one > 10 : len > 13 && one > tw) g += tx(box[0] + box[2] / 2, box[1] + box[3] / 2 + 3.5, t, 'middle', 10, 'font-weight:700;fill:#fff;paint-order:stroke;stroke:#0005;stroke-width:2px'); }
        else if (hb ? one >= 9 : one + 3 >= tw) g += hb ? tx(v >= 0 ? up + 4 : f - 4, box[1] + box[3] / 2 + 3.5, t, v >= 0 ? 'start' : 'end', 10, 'font-weight:700') : tx(box[0] + box[2] / 2, v >= 0 ? Math.max(up - 4, top + 6) : f + 11, t, 'middle', 10, 'font-weight:700'); }); });
    } else {
      var base = L.map(function () { return 0; }), T = SV.map(function (s) { var b = base.slice(), t = s.map(function (v, i) { return stack ? b[i] + v : v; }); if (stack) base = t; return [b, t]; });
      if (d.ct === 'area') T.forEach(function (q, k) { g += '<polygon data-ps="' + k + '" points="' + q[1].map(function (v, i) { return r1(at(i)) + ',' + r1(P(v)); }).join(' ') + ' ' + q[0].map(function (v, i) { return r1(at(i)) + ',' + r1(P(stack ? v : 0)); }).reverse().join(' ') + '" style="fill:' + esc(col(k, 0)) + ';opacity:' + (stack ? .62 : .24) + '"/>'; });
      T.forEach(function (q, k) { g += '<polyline points="' + q[1].map(function (v, i) { return r1(at(i)) + ',' + r1(P(v)); }).join(' ') + '" style="fill:none;stroke:' + esc(col(k, 0)) + ';stroke-width:' + (Y.lw != null ? +Y.lw : S > 4 ? 2.2 : 3) + ';stroke-linejoin:round;stroke-linecap:round"/>'; });
      T.forEach(function (q, k) { q[1].forEach(function (v, i) { var a = r1(at(i)), b = r1(P(v)); if (err && err(k, i)) g += whisk(at(i), v, err(k, i)); g += '<circle data-pi="' + i + '" data-ps="' + k + '" cx="' + a + '" cy="' + b + '" r="' + (Y.dr != null ? +Y.dr : n > 16 ? 2 : 3.6) + '" style="fill:' + esc(col(k, i)) + '"/>'; if (show && S === 1 && n <= 14) g += tx(a, SV[k][i] >= 0 ? b - 8 : b + 15, F(SV[k][i]), 'middle', 10.5, 'font-weight:700'); }); });
    }
    if (d.trend === 'linear' && !stack && n > 1) { var mx = (n - 1) / 2, my = SV[0].reduce(function (a, v) { return a + v; }, 0) / n, sl = SV[0].reduce(function (a, v, i) { return a + (i - mx) * (v - my); }, 0) / SV[0].reduce(function (a, _, i) { return a + (i - mx) * (i - mx); }, 0), q0 = P(my - sl * mx), q1 = P(my + sl * mx), m0 = line ? at(0) : (hb ? top : x0) + .5 * bw, m1 = line ? at(n - 1) : (hb ? top : x0) + (n - .5) * bw; g += '<line ' + (hb ? 'x1="' + r1(q0) + '" y1="' + r1(m0) + '" x2="' + r1(q1) + '" y2="' + r1(m1) : 'x1="' + r1(m0) + '" y1="' + r1(q0) + '" x2="' + r1(m1) + '" y2="' + r1(q1)) + '" style="stroke:currentColor;stroke-width:2;stroke-dasharray:6 5;opacity:.75"/>';
      var ssT = SV[0].reduce(function (a, v) { return a + (v - my) * (v - my); }, 0), ssR = SV[0].reduce(function (a, v, i) { var e = v - (my + sl * (i - mx)); return a + e * e; }, 0), b0 = my - sl * (mx + 1); g += tx(x1, top + 8, 'y = ' + sl.toFixed(2) + 'x ' + (b0 < 0 ? '− ' : '+ ') + Math.abs(b0).toFixed(2) + '  R² = ' + (ssT ? 1 - ssR / ssT : 1).toFixed(3), 'end', 9.5, 'opacity:.8;font-weight:600'); }
    return g;
  }
  var draw0 = window.sfChartDraw;
  /* pies, funnels, gauges and the like know a text before and after each number, so $ and % go there */
  function unit(c) { var d = c.dataset, x = js(d.x), u = { usd: ['$', ''], pct: ['', '%'] }[d.fmt]; if (!u || x.p || x.s || !/^(pie|donut|funnel|gauge|radar)$/.test(d.ct)) return false; var keep = d.x; d.x = JSON.stringify(Object.assign({}, x, { p: u[0], s: u[1] })); try { draw0(c); } finally { if (keep == null) delete d.x; else d.x = keep; } return true; }
  /* options that mean nothing for a kind of chart are kept but not drawn, so changing the kind and back loses nothing */
  function plain(c) { var d = c.dataset, keep = {}; if (!sci(d) || /^(bar|hbar|line|area|scatter)$/.test(d.ct)) return false; (d.ct === 'heatmap' ? ['ylog', 'trend', 'err'] : ['ylog', 'trend', 'err'].concat(d.fmt === 'sci' ? 'fmt' : [])).forEach(function (k) { if (d[k] != null) { keep[k] = d[k]; delete d[k]; } }); if (!Object.keys(keep).length) return false; try { window.sfChartDraw(c); } finally { Object.assign(d, keep); c._sfV3Sig = null; } return true; }
  window.sfChartDraw = function (c) { if (c && c.dataset && (plain(c) || unit(c))) return; if (wide(c)) { var s = c.querySelector('svg'); if (s) { c._sfV3Sig = null; s.innerHTML = svg(c); return; } } return draw0.apply(this, arguments); };
  window.sfChartWide = { is: wide, svg: svg };
})();

/* A pie or donut in a narrow or square box has its legend underneath instead of beside it, so its labels stay large enough to read. */
(function () {
  'use strict';
  var draw = window.sfChartDraw, px = function (e, k) { return e && /px$/.test(e.style[k]) ? parseFloat(e.style[k]) : 0; };
  window.sfChartDraw = function (c) {
    var s = c && c.querySelector && c.querySelector('svg');
    if (s && s.hasAttribute('data-tall')) { s.removeAttribute('data-tall'); s.setAttribute('viewBox', '0 0 480 280'); }
    var out = draw.apply(this, arguments);
    try {
      if (!s || !/^(pie|donut)$/.test(c.dataset.ct) || s.getAttribute('viewBox') !== '0 0 480 280') return out;
      var f = c.closest('.fx'), w = px(c, 'width') || px(f, 'width'), h = px(c, 'height') || px(f, 'height'); if (!w || !h || w / h >= 1.25) return out;
      var at = function (e) { return parseFloat(e.getAttribute('x')); }, all = [].slice.call(s.querySelectorAll('rect[x],text[x]')), L = all.filter(function (e) { return at(e) >= 250; });
      if (!L.some(function (e) { return e.tagName === 'rect'; })) return out;
      var y = L.map(function (e) { return parseFloat(e.getAttribute('y')); }), lo = Math.min.apply(null, y), hi = Math.max.apply(null, y);
      var boxes = L.filter(function (e) { return e.tagName === 'rect'; }), rows = boxes.length, two = rows > 2 && L.every(function (e) { return e.tagName === 'rect' || e.textContent.length <= 11; }), step = rows > 1 ? (parseFloat(boxes[1].getAttribute('y')) - parseFloat(boxes[0].getAttribute('y'))) : 44, up = Math.ceil(rows / 2);
      L.forEach(function (e) { var q = parseFloat(e.getAttribute('y')) - lo, i = Math.min(rows - 1, Math.max(0, Math.floor((q + .1) / step))), right = two && i >= up; e.setAttribute('x', at(e) - 238 + (right ? 122 : 0)); e.setAttribute('y', q - (right ? up * step : 0) + 268); });
      if (two) hi = lo + up * step - 12;
      all.forEach(function (e) { if (at(e) === 240) e.setAttribute('x', 125); });
      s.setAttribute('viewBox', '0 0 250 ' + Math.round(268 + hi - lo + 12)); s.setAttribute('data-tall', '1');
    } catch (e) { console.warn('legend below', e); }
    return out;
  };
})();
