/* SlideBeta V3 Scientific Visualization & Technical Equation Suite:
   - Heatmap Matrix Chart
   - Error Bars (± whiskers), OLS Linear Regression Trendline (y=mx+b, R²), Log10 Y-Axis, Scientific Notation (1.2e+4)
   - OOXML Export Parity (<c:logBase val="10"/>, <c:trendline>, 0.00E+00, heatmap fallback)
   - Interactive LaTeX-Style Equation Builder & Typographic Renderer (sfMathV3) */
(function () {
  'use strict';
  if (window.sfScienceV3 && window.sfMathV3) return;

  const q = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const r1 = (n) => Math.round(n * 10) / 10;

  function parseNumList(str) {
    return String(str || '').split('|').map((v) => parseFloat(v)).filter((v) => !isNaN(v) && isFinite(v));
  }

  function parseErrList(str, len) {
    const raw = String(str || '').split('|').map((v) => parseFloat(v));
    const out = [];
    for (let i = 0; i < len; i++) {
      const val = raw.length === 1 ? raw[0] : raw[i];
      out.push(val != null && isFinite(val) ? Math.abs(val) : 0);
    }
    return out;
  }

  function fmtSciNum(v, fmt, pre, suf) {
    pre = pre || '';
    suf = suf || '';
    if (!isFinite(+v)) return pre + '0' + suf;
    if (fmt === 'sci') {
      return pre + (+v).toExponential(2) + suf;
    }
    if (window.sfChartsPro && typeof window.sfChartsPro.fmtNum === 'function') {
      return window.sfChartsPro.fmtNum(v, fmt, pre, suf);
    }
    return pre + (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString() : String(Math.round(v * 100) / 100)) + suf;
  }

  function computeOLS(xs, ys) {
    const n = Math.min(xs.length, ys.length);
    if (n < 2) return null;
    let sumX = 0, sumY = 0, sumXX = 0, sumXY = 0, sumYY = 0;
    for (let i = 0; i < n; i++) {
      const x = xs[i], y = ys[i];
      sumX += x; sumY += y;
      sumXX += x * x; sumXY += x * y; sumYY += y * y;
    }
    const denom = n * sumXX - sumX * sumX;
    if (Math.abs(denom) < 1e-12) return null;
    const slope = (n * sumXY - sumX * sumY) / denom;
    const intercept = (sumY - slope * sumX) / n;
    const meanY = sumY / n;
    let ssTot = 0, ssRes = 0;
    for (let i = 0; i < n; i++) {
      const pred = slope * xs[i] + intercept;
      ssTot += (ys[i] - meanY) * (ys[i] - meanY);
      ssRes += (ys[i] - pred) * (ys[i] - pred);
    }
    const r2 = ssTot > 1e-12 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 1;
    return { slope: slope, intercept: intercept, r2: r2 };
  }

  /* =========================================================================
   * 1. HEATMAP MATRIX SVG RENDERER
   * ========================================================================= */
  function lerpColor(t) {
    // 0 -> #1e3a8a (deep blue), 0.5 -> #14b8a6 (teal), 0.78 -> #f59e0b (amber), 1 -> #e11d48 (rose)
    const clamp = Math.max(0, Math.min(1, t));
    const stops = [
      [0.0, [30, 58, 138]],
      [0.45, [20, 184, 166]],
      [0.75, [245, 158, 11]],
      [1.0, [225, 29, 72]]
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const [p0, c0] = stops[i];
      const [p1, c1] = stops[i + 1];
      if (clamp >= p0 && clamp <= p1) {
        const k = (clamp - p0) / Math.max(1e-6, p1 - p0);
        const r = Math.round(c0[0] + (c1[0] - c0[0]) * k);
        const g = Math.round(c0[1] + (c1[1] - c0[1]) * k);
        const b = Math.round(c0[2] + (c1[2] - c0[2]) * k);
        return { css: `rgb(${r},${g},${b})`, luma: 0.299 * r + 0.587 * g + 0.114 * b };
      }
    }
    return { css: 'rgb(225,29,72)', luma: 100 };
  }

  function renderHeatmapSvg(L, V, o) {
    o = o || {};
    const rows = [V.map((v) => isFinite(+v) ? +v : 0)];
    if (o.s2) rows.push(String(o.s2).split('|').map((v) => isFinite(+v) ? +v : 0));
    if (o.s3) rows.push(String(o.s3).split('|').map((v) => isFinite(+v) ? +v : 0));
    const numCols = Math.max(1, L.length, rows[0].length);
    const numRows = rows.length;
    const rowNames = (o.sn && o.sn.length) ? o.sn : rows.map((_, i) => 'R' + (i + 1));

    let mn = Infinity, mx = -Infinity;
    rows.forEach((arr) => arr.forEach((v) => { if (v < mn) mn = v; if (v > mx) mx = v; }));
    if (!isFinite(mn) || !isFinite(mx) || mn === mx) { mn = (mn || 0) - 1; mx = mn + 2; }

    const W = 480, Hh = 280;
    const leftPad = 64, rightPad = 24, topPad = o.tt ? 44 : 26, botPad = 36;
    const gridW = W - leftPad - rightPad;
    const gridH = Math.max(80, Hh - topPad - botPad);
    const cw = gridW / numCols;
    const ch = gridH / numRows;

    let g = '';
    if (o.tt) g += `<text x="${W / 2}" y="18" text-anchor="middle" style="fill:currentColor;font:700 13px system-ui">${esc(o.tt)}</text>`;

    // Column headers
    for (let c = 0; c < numCols; c++) {
      g += `<text x="${r1(leftPad + (c + 0.5) * cw)}" y="${r1(topPad - 6)}" text-anchor="middle" style="fill:currentColor;font:600 10.5px system-ui;opacity:.85">${esc(String(L[c] || ('C' + (c + 1))).slice(0, 10))}</text>`;
    }

    // Matrix cells
    for (let r = 0; r < numRows; r++) {
      const cy = topPad + r * ch;
      g += `<text x="${r1(leftPad - 7)}" y="${r1(cy + ch * 0.56)}" text-anchor="end" style="fill:currentColor;font:600 10.5px system-ui;opacity:.85">${esc(String(rowNames[r] || ('R' + (r + 1))).slice(0, 10))}</text>`;
      for (let c = 0; c < numCols; c++) {
        const val = rows[r][c] != null ? rows[r][c] : 0;
        const norm = (val - mn) / (mx - mn);
        const col = lerpColor(norm);
        const ink = col.luma > 152 ? '#0f172a' : '#f8fafc';
        const cx = leftPad + c * cw;
        g += `<rect x="${r1(cx + 1.5)}" y="${r1(cy + 1.5)}" width="${r1(Math.max(4, cw - 3))}" height="${r1(Math.max(4, ch - 3))}" rx="4" style="fill:${col.css}"/>`;
        g += `<text x="${r1(cx + cw / 2)}" y="${r1(cy + ch / 2 + 4)}" text-anchor="middle" style="fill:${ink};font:700 11px system-ui">${esc(fmtSciNum(val, o.fmt || '', '', ''))}</text>`;
      }
    }

    // Color scale bar legend at bottom
    const barW = 140, barX = W - rightPad - barW, barY = Hh - 22;
    g += `<defs><linearGradient id="sf_hm_grad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="45%" stop-color="#14b8a6"/><stop offset="75%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#e11d48"/></linearGradient></defs>`;
    g += `<text x="${r1(barX - 6)}" y="${r1(barY + 9)}" text-anchor="end" style="fill:currentColor;font:10px system-ui;opacity:.75">${esc(fmtSciNum(mn, o.fmt || '', '', ''))}</text>`;
    g += `<rect x="${r1(barX)}" y="${r1(barY)}" width="${barW}" height="10" rx="5" fill="url(#sf_hm_grad)"/>`;
    g += `<text x="${r1(barX + barW + 6)}" y="${r1(barY + 9)}" text-anchor="start" style="fill:currentColor;font:10px system-ui;opacity:.75">${esc(fmtSciNum(mx, o.fmt || '', '', ''))}</text>`;

    return g;
  }

  /* =========================================================================
   * 2. SCIENTIFIC LOG10 SCALE + ERROR BARS + OLS REGRESSION OVERLAY RENDERER
   * ========================================================================= */
  function renderScientificChartSvg(t, L, V, o) {
    o = o || {};
    const fmt = o.fmt || '';
    const K = o.k || {};
    const X = o.x || {};
    const SC = o.sc || [];
    const CC = o.c || [];
    const ylog = o.ylog === '1' || o.ylog === true;
    const trend = o.trend === 'linear';
    const errArr = o.err ? parseErrList(o.err, V.length) : null;
    const hasErr = !!(errArr && errArr.some((e) => e > 0));
    const showGrid = o.grid != null ? o.grid !== '0' && o.grid !== false : (X.g !== 0);
    const showLeg = o.leg != null ? o.leg !== '0' && o.leg !== false : (K.lg !== 0);
    const showTbl = o.tbl === '1' || o.tbl === true;

    const W = 480, Hh = 280;
    const topPad = (o.tt ? 26 : 0) + (showLeg ? 22 : 12);
    const tblRows = showTbl ? ((o.s2 ? (o.s3 ? 3 : 2) : 1) + 1) : 0;
    const tblH = showTbl ? Math.min(68, tblRows * 15 + 6) : 0;
    const botPad = 24 + tblH + (K.xt ? 14 : 0) + (o.tn ? 14 : 0);
    const leftPad = (fmt === 'sci' ? 56 : 48) + (K.yt ? 14 : 0);
    const rightPad = o.sec2 === '1' ? 48 : 18;
    const plotW = W - leftPad - rightPad;
    const plotH = Math.max(85, Hh - topPad - botPad);
    const plotTop = topPad;
    const plotBot = topPad + plotH;

    const s1 = V.map((v) => isFinite(+v) ? +v : 0);
    const n = Math.max(1, s1.length);

    // Value bounds (incorporate error bar extent so whiskers never clip)
    let mn = Infinity, mx = -Infinity;
    s1.forEach((v, i) => {
      const e = hasErr ? errArr[i] : 0;
      mn = Math.min(mn, v - e);
      mx = Math.max(mx, v + e);
    });
    if (!ylog) {
      if (mn > 0) mn = 0;
      if (mx < 0) mx = 0;
      if (mn === mx) mx = mn + 10;
    }

    let yFn, tickVals;
    if (ylog) {
      const posVals = s1.map((v) => Math.max(1e-3, v));
      const minLog = Math.floor(Math.log10(Math.min.apply(null, posVals)));
      const maxLog = Math.ceil(Math.log10(Math.max.apply(null, posVals) * (hasErr ? 1.3 : 1)));
      const loE = minLog;
      const hiE = Math.max(loE + 1, maxLog);
      yFn = (val) => {
        const lv = Math.log10(Math.max(Math.pow(10, loE), val));
        return plotBot - ((lv - loE) / (hiE - loE)) * plotH;
      };
      tickVals = [];
      for (let p = loE; p <= hiE; p++) tickVals.push(Math.pow(10, p));
    } else {
      yFn = (val) => plotBot - ((val - mn) / (mx - mn)) * plotH;
      tickVals = [0, 1, 2, 3, 4].map((i) => mn + (mx - mn) * (i / 4));
    }

    let g = '';
    if (o.tt) g += `<text x="${W / 2}" y="18" text-anchor="middle" style="fill:currentColor;font:700 13px system-ui">${esc(o.tt)}</text>`;

    // Grid & Y Axis labels
    tickVals.forEach((val) => {
      const yy = yFn(val);
      if (showGrid) {
        g += `<line x1="${leftPad}" x2="${W - rightPad}" y1="${r1(yy)}" y2="${r1(yy)}" style="stroke:currentColor;opacity:.16;stroke-dasharray:3 3"/>`;
      }
      g += `<text x="${r1(leftPad - 6)}" y="${r1(yy + 3.5)}" text-anchor="end" style="fill:currentColor;font:10px system-ui;opacity:.78">${esc(fmtSciNum(val, fmt, X.p, X.s))}</text>`;
    });

    // Plot bars / line / scatter
    const pts = [];
    if (t === 'scatter') {
      const xs = L.map((l, i) => (l !== '' && isFinite(parseFloat(l)) ? parseFloat(l) : i + 1));
      const minX = Math.min.apply(null, xs);
      const maxX = Math.max.apply(null, xs) === minX ? minX + 1 : Math.max.apply(null, xs);
      const xFn = (xv) => leftPad + 14 + ((xv - minX) / (maxX - minX)) * Math.max(20, plotW - 28);
      for (let i = 0; i < n; i++) {
        const cx = xFn(xs[i]);
        const cy = yFn(ylog ? Math.max(1e-3, s1[i]) : s1[i]);
        pts.push({ x: cx, y: cy, rawX: xs[i], rawY: s1[i], i: i });
        const col = CC[i] || SC[0] || '#2d5bff';
        g += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="5" style="fill:${col};stroke:#fff;stroke-width:1.4"/>`;
      }
    } else {
      const colW = plotW / n;
      const bw = Math.min(38, colW * 0.56);
      const zeroY = yFn(ylog ? tickVals[0] : 0);
      for (let i = 0; i < n; i++) {
        const cx = leftPad + (i + 0.5) * colW;
        const vy = yFn(ylog ? Math.max(1e-3, s1[i]) : s1[i]);
        pts.push({ x: cx, y: vy, rawX: i + 1, rawY: s1[i], i: i });
        const col = CC[i] || SC[0] || '#2d5bff';
        if (t === 'bar' || t === 'histogram' || t === 'combo' || t === 'waterfall') {
          const top = Math.min(zeroY, vy);
          const h = Math.max(2, Math.abs(zeroY - vy));
          g += `<rect x="${r1(cx - bw / 2)}" y="${r1(top)}" width="${r1(bw)}" height="${r1(h)}" rx="3" style="fill:${col};opacity:.9"/>`;
        }
        g += `<text x="${r1(cx)}" y="${r1(plotBot + 14)}" text-anchor="middle" style="fill:currentColor;font:10px system-ui;opacity:.82">${esc(String(L[i] || (i + 1)).slice(0, 10))}</text>`;
      }
      if (t === 'line' || t === 'area') {
        const lineCol = SC[0] || '#2d5bff';
        const dPath = pts.map((p, idx) => (idx === 0 ? 'M' : 'L') + r1(p.x) + ',' + r1(p.y)).join(' ');
        if (t === 'area' && pts.length) {
          g += `<path d="${dPath} L${r1(pts[pts.length - 1].x)},${r1(plotBot)} L${r1(pts[0].x)},${r1(plotBot)} Z" style="fill:${lineCol};opacity:.18"/>`;
        }
        g += `<path d="${dPath}" fill="none" style="stroke:${lineCol};stroke-width:2.5;stroke-linecap:round"/>`;
        pts.forEach((p, i) => {
          g += `<circle cx="${r1(p.x)}" cy="${r1(p.y)}" r="4" style="fill:${CC[i] || lineCol};stroke:#fff;stroke-width:1.4"/>`;
        });
      }
    }

    // Error Bars overlay
    if (hasErr) {
      pts.forEach((p, idx) => {
        const ev = errArr[idx] || 0;
        if (ev <= 0) return;
        const yHi = yFn(ylog ? Math.max(1e-3, p.rawY + ev) : (p.rawY + ev));
        const yLo = yFn(ylog ? Math.max(1e-3, Math.max(tickVals[0], p.rawY - ev)) : (p.rawY - ev));
        g += `<g class="sf-errbar" data-i="${idx}" style="stroke:#f59e0b;stroke-width:1.8;stroke-linecap:round">` +
          `<line x1="${r1(p.x)}" y1="${r1(yHi)}" x2="${r1(p.x)}" y2="${r1(yLo)}"/>` +
          `<line x1="${r1(p.x - 5)}" y1="${r1(yHi)}" x2="${r1(p.x + 5)}" y2="${r1(yHi)}"/>` +
          `<line x1="${r1(p.x - 5)}" y1="${r1(yLo)}" x2="${r1(p.x + 5)}" y2="${r1(yLo)}"/>` +
          `</g>`;
      });
    }

    // OLS Linear Regression Trendline overlay
    if (trend && pts.length >= 2) {
      const ols = computeOLS(pts.map((p) => p.rawX), pts.map((p) => p.rawY));
      if (ols) {
        const p0 = pts[0], pLast = pts[pts.length - 1];
        const y0Val = ols.slope * p0.rawX + ols.intercept;
        const y1Val = ols.slope * pLast.rawX + ols.intercept;
        const ty0 = yFn(ylog ? Math.max(1e-3, y0Val) : y0Val);
        const ty1 = yFn(ylog ? Math.max(1e-3, y1Val) : y1Val);
        g += `<line class="sf-trendline" x1="${r1(p0.x)}" y1="${r1(ty0)}" x2="${r1(pLast.x)}" y2="${r1(ty1)}" style="stroke:#ef4444;stroke-width:2.2;stroke-dasharray:6 4"/>`;
        const sign = ols.intercept >= 0 ? '+' : '−';
        const eqLabel = `y = ${ols.slope.toFixed(2)}x ${sign} ${Math.abs(ols.intercept).toFixed(2)}  (R² = ${ols.r2.toFixed(3)})`;
        g += `<rect x="${leftPad + 6}" y="${topPad - 18}" width="210" height="16" rx="4" style="fill:rgba(239,68,68,0.14);stroke:rgba(239,68,68,0.45)"/>`;
        g += `<text x="${leftPad + 12}" y="${topPad - 6.5}" class="sf-trend-eq" style="fill:#ef4444;font:700 10px system-ui">${esc(eqLabel)}</text>`;
      }
    }

    if (K.xt) g += `<text x="${leftPad + plotW / 2}" y="${Hh - 5}" text-anchor="middle" style="fill:currentColor;font:600 10.5px system-ui;opacity:.8">${esc(K.xt)}</text>`;
    if (K.yt) g += `<text x="12" y="${plotTop + plotH / 2}" text-anchor="middle" transform="rotate(-90 12 ${plotTop + plotH / 2})" style="fill:currentColor;font:600 10.5px system-ui;opacity:.8">${esc(K.yt)}${ylog ? ' (log₁₀)' : ''}</text>`;

    return g;
  }

  /* =========================================================================
   * 3. WRAP sfChartSvg / sfChartDraw / #sf10pro / Px OOXML
   * ========================================================================= */
  const prevSvg = window.sfChartSvg;
  window.sfChartSvg = function (t, L, V, o) {
    o = o || {};
    if (t === 'heatmap') return renderHeatmapSvg(L || [], V || [], o);
    if (o.ylog === '1' || o.trend === 'linear' || o.fmt === 'sci' || (o.err && String(o.err).trim())) {
      return renderScientificChartSvg(t, L || [], V || [], o);
    }
    return prevSvg ? prevSvg(t, L, V, o) : '';
  };

  const prevDraw = window.sfChartDraw;
  window.sfChartDraw = function (c) {
    if (!c || !c.dataset) return;
    const t = c.dataset.ct;
    const needsSci = t === 'heatmap' || c.dataset.ylog === '1' || c.dataset.trend === 'linear' || c.dataset.fmt === 'sci' || (c.dataset.err && c.dataset.err.trim() !== '');
    if (needsSci) {
      if (t === 'heatmap' && c.dataset.s2 == null) {
        const len = Math.max(1, (c.dataset.v || '').split('|').length);
        c.dataset.s2 = Array.from({ length: len }, (_, i) => Math.round(15 + ((i * 23) % 75))).join('|');
        c.dataset.s3 = Array.from({ length: len }, (_, i) => Math.round(8 + ((i * 31) % 60))).join('|');
        if (!c.dataset.sn) c.dataset.sn = 'Alpha|Beta|Gamma';
      }
      const rj = (s) => { try { return JSON.parse(s || 'null'); } catch (_) { return null; } };
      const L = (c.dataset.l || '').split('|');
      const V = (c.dataset.v || '').split('|').map(Number);
      let svgEl = c.querySelector('svg');
      if (!svgEl) {
        c.innerHTML = '<svg viewBox="0 0 480 280" style="width:100%;height:100%;display:block"></svg>';
        svgEl = c.querySelector('svg');
      }
      if (svgEl) {
        svgEl.innerHTML = window.sfChartSvg(t, L, V, {
          c: (c.dataset.c || '').split('|'),
          x: rj(c.dataset.x) || {},
          k: rj(c.dataset.k) || {},
          y: rj(c.dataset.y) || {},
          tt: c.dataset.tt || '',
          tn: c.dataset.tn || '',
          s2: c.dataset.s2 || null,
          s3: c.dataset.s3 || null,
          sn: (c.dataset.sn || '').split('|'),
          sc: (c.dataset.sc || '').split('|'),
          fmt: c.dataset.fmt || '',
          grid: c.dataset.grid,
          leg: c.dataset.leg,
          tbl: c.dataset.tbl,
          sec2: c.dataset.sec2,
          ylog: c.dataset.ylog,
          trend: c.dataset.trend,
          err: c.dataset.err
        });
      }
      return;
    }
    if (!c.querySelector('svg')) {
      c.innerHTML = '<svg viewBox="0 0 480 280" style="width:100%;height:100%;display:block"></svg>';
    }
    return prevDraw ? prevDraw(c) : undefined;
  };

  function wireScienceChartControls() {
    ['#s10ty', '#cdt'].forEach((sel) => {
      const el = q(sel);
      if (el && !el.querySelector('option[value="heatmap"]')) {
        el.insertAdjacentHTML('beforeend', '<option value="heatmap">Heatmap (Matrix)</option>');
      }
    });
    const fmtSel = q('#sfc_fmt');
    if (fmtSel && !fmtSel.querySelector('option[value="sci"]')) {
      fmtSel.insertAdjacentHTML('beforeend', '<option value="sci">Scientific (1.2e+4)</option>');
    }
    const proPanel = q('#sf10pro');
    const ch = window.sfCh10;
    if (proPanel && ch && !q('#sf10sci')) {
      const sciRow = document.createElement('div');
      sciRow.id = 'sf10sci';
      sciRow.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding-top:4px;border-top:1px dashed var(--ul,#8883)';
      sciRow.innerHTML =
        '<b style="font-size:12px">Science</b>' +
        '<label><input type="checkbox" id="sfp_ylog"> Log₁₀ Y</label>' +
        '<label><input type="checkbox" id="sfp_trend"> Regression (R²)</label>' +
        '<label><input type="checkbox" id="sfp_err_on"> Error bars ±</label>' +
        '<input type="text" id="sfp_err_val" placeholder="5|8|6|4" style="width:92px;font-size:11px" title="Pipe-separated ± error bar values">';
      proPanel.appendChild(sciRow);

      const getC = () => (ch.S && ch.S.c && ch.S.c.isConnected) ? ch.S.c : null;
      const gLog = q('#sfp_ylog', sciRow);
      const gTr = q('#sfp_trend', sciRow);
      const gErrOn = q('#sfp_err_on', sciRow);
      const gErrVal = q('#sfp_err_val', sciRow);

      function applySci(attr, val) {
        const c = getC();
        if (!c) return;
        if (val == null || val === '') c.removeAttribute('data-' + attr);
        else c.dataset[attr] = val;
        window.sfChartDraw(c);
        if (ch.hl) ch.hl();
        if (ch.later) ch.later();
      }
      gLog.onchange = () => applySci('ylog', gLog.checked ? '1' : '');
      gTr.onchange = () => applySci('trend', gTr.checked ? 'linear' : '');
      gErrOn.onchange = () => {
        const c = getC();
        if (!c) return;
        if (gErrOn.checked) {
          if (!c.dataset.err) {
            const vals = (c.dataset.v || '10|20|30|40').split('|').map((v) => Math.max(2, Math.round(Math.abs(parseFloat(v) || 20) * 0.12)));
            c.dataset.err = vals.join('|');
            gErrVal.value = c.dataset.err;
          }
          applySci('err', gErrVal.value || c.dataset.err);
        } else {
          applySci('err', '');
        }
      };
      gErrVal.oninput = () => {
        gErrOn.checked = !!gErrVal.value.trim();
        applySci('err', gErrVal.value.trim());
      };
      gErrVal.addEventListener('keydown', (e) => e.stopPropagation());

      const prevFill = ch.onFill;
      ch.onFill = function (c, skip) {
        if (prevFill) prevFill(c, skip);
        if (!c || !c.dataset) return;
        gLog.checked = c.dataset.ylog === '1';
        gTr.checked = c.dataset.trend === 'linear';
        gErrOn.checked = !!(c.dataset.err && c.dataset.err.trim());
        if (document.activeElement !== gErrVal) gErrVal.value = c.dataset.err || '';
      };
    }

    // Extend OOXML Export (window.sfPx)
    const Px = window.sfPx;
    if (Px && !Px._sciV3) {
      Px._sciV3 = 1;
      const oldSpec = Px.spec;
      if (typeof oldSpec === 'function') {
        Px.spec = function (c, pb) {
          const safePb = pb || { hex: (v) => /^[0-9a-f]{6}$/i.test(String(v || '').replace('#', '')) ? String(v).replace('#', '').toUpperCase() : '2D5BFF', fg: '0F172A', bg: 'FFFFFF' };
          const sp = oldSpec(c, safePb);
          if (c.dataset.fmt === 'sci') sp.fmt = '0.00E+00';
          sp.ylog = c.dataset.ylog === '1';
          sp.trend = c.dataset.trend === 'linear';
          sp.err = c.dataset.err || '';
          return sp;
        };
      }
      const oldValAx = Px.valAx;
      if (typeof oldValAx === 'function') {
        Px.valAx = function (sp, id, cross, pos, opts) {
          let xml = oldValAx(sp, id, cross, pos, opts);
          if (sp && sp.ylog && pos === 'l' && xml.indexOf('<c:logBase') === -1) {
            if (xml.indexOf('<c:scaling>') !== -1) {
              xml = xml.replace('<c:scaling>', '<c:scaling><c:logBase val="10"/>');
            } else {
              xml = xml.replace('<c:valAx>', '<c:valAx><c:scaling><c:orientation val="minMax"/><c:logBase val="10"/></c:scaling>');
            }
          }
          return xml;
        };
      }
      if (Px.types && !Px.types.heatmap) {
        Px.types.heatmap = {
          ok: () => true,
          rows: (sp) => [['Row'].concat(sp.L)].concat(sp.S.map((arr, idx) => ['Series ' + (idx + 1)].concat(arr))),
          build: (sp) => Px.types.bar && Px.types.bar.build ? Px.types.bar.build(sp) : ''
        };
      }
      // Patch rectangular build outputs with <c:trendline> when sp.trend is true
      ['bar', 'line', 'scatter', 'area', 'combo'].forEach((k) => {
        if (Px.types && Px.types[k] && typeof Px.types[k].build === 'function') {
          const origB = Px.types[k].build;
          Px.types[k].build = function (sp) {
            let xml = origB.apply(this, arguments);
            if (sp && sp.trend && xml.indexOf('<c:trendline>') === -1) {
              const tl = '<c:trendline><c:trendlineType val="linear"/><c:dispRSqr val="1"/><c:dispEq val="1"/></c:trendline>';
              xml = xml.replace('</c:ser>', tl + '</c:ser>');
            }
            return xml;
          };
        }
      });
    }
  }

  /* =========================================================================
   * 4. INTERACTIVE LATEX-STYLE EQUATION RENDERER & BUILDER (sfMathV3)
   * ========================================================================= */
  const MATH_SYMS = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ',
    iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', rho: 'ρ', sigma: 'σ',
    tau: 'τ', upsilon: 'υ', phi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', pi: 'π',
    Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
    infty: '∞', pm: '±', mp: '∓', times: '×', div: '÷', cdot: '·', le: '≤', leq: '≤', ge: '≥', geq: '≥',
    neq: '≠', approx: '≈', equiv: '≡', prop: '∝', propto: '∝', partial: '∂', nabla: '∇',
    sum: '∑', prod: '∏', int: '∫', iint: '∬', oint: '∮',
    to: '→', rightarrow: '→', leftarrow: '←', leftrightarrow: '↔', Rightarrow: '⇒',
    forall: '∀', exists: '∃', 'in': '∈', notin: '∉', subset: '⊂', cup: '∪', cap: '∩', deg: '°'
  };

  function readBraced(str, start) {
    if (start >= str.length) return { val: '', next: start };
    if (str[start] !== '{') return { val: str[start], next: start + 1 };
    let depth = 0, i = start;
    for (; i < str.length; i++) {
      if (str[i] === '{') depth++;
      else if (str[i] === '}') {
        depth--;
        if (depth === 0) return { val: str.slice(start + 1, i), next: i + 1 };
      }
    }
    return { val: str.slice(start + 1), next: str.length };
  }

  function texToHtml(tex) {
    const src = String(tex || '');
    function parse(s) {
      let out = '';
      let i = 0;
      while (i < s.length) {
        const ch = s[i];
        if (ch === '\\') {
          let j = i + 1;
          while (j < s.length && /[A-Za-z]/.test(s[j])) j++;
          const cmd = s.slice(i + 1, j);
          if (!cmd) { out += esc(s[i + 1] || ''); i += 2; continue; }
          while (j < s.length && s[j] === ' ') j++;
          if (cmd === 'frac') {
            const num = readBraced(s, j);
            while (num.next < s.length && s[num.next] === ' ') num.next++;
            const den = readBraced(s, num.next);
            out += `<span class="sf-mfrac" style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 3px;line-height:1.15"><span style="border-bottom:1.5px solid currentColor;padding:0 4px 1px;font-size:.86em">${parse(num.val)}</span><span style="padding:1px 4px 0;font-size:.86em">${parse(den.val)}</span></span>`;
            i = den.next;
          } else if (cmd === 'sqrt') {
            let rootIdx = '';
            if (s[j] === '[') {
              const closeB = s.indexOf(']', j);
              if (closeB !== -1) { rootIdx = s.slice(j + 1, closeB); j = closeB + 1; }
            }
            const body = readBraced(s, j);
            out += `<span style="display:inline-flex;align-items:baseline;margin:0 2px">${rootIdx ? `<sup style="font-size:.65em;margin-right:-2px">${parse(rootIdx)}</sup>` : ''}<span>√</span><span style="border-top:1.4px solid currentColor;padding:1px 3px 0">${parse(body.val)}</span></span>`;
            i = body.next;
          } else if (cmd === 'text' || cmd === 'mathrm') {
            const b = readBraced(s, j);
            out += `<span style="font-family:system-ui,sans-serif;font-style:normal">${esc(b.val)}</span>`;
            i = b.next;
          } else if (MATH_SYMS[cmd]) {
            out += `<span class="sf-msym">${MATH_SYMS[cmd]}</span>`;
            i = j;
          } else {
            out += esc(cmd);
            i = j;
          }
        } else if (ch === '^' || ch === '_') {
          const arg = readBraced(s, i + 1);
          const tag = ch === '^' ? 'sup' : 'sub';
          out += `<${tag} style="font-size:.72em">${parse(arg.val)}</${tag}>`;
          i = arg.next;
        } else if (ch === '{' || ch === '}') {
          i++;
        } else {
          out += esc(ch);
          i++;
        }
      }
      return out;
    }
    return parse(src);
  }

  function insertEquation(tex, opts) {
    opts = opts || {};
    const rendered = texToHtml(tex || 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}');
    const fz = Math.max(14, Math.min(72, +opts.fontSize || 28));
    if (opts.target && opts.target.isConnected && opts.target.classList.contains('sf-eq')) {
      opts.target.setAttribute('data-tex', tex);
      opts.target.style.fontSize = fz + 'px';
      const inner = opts.target.querySelector('.sf-eq-render');
      if (inner) inner.innerHTML = rendered;
      if (typeof window.commit === 'function') window.commit();
      return opts.target;
    }
    const html = `<div class="fx sf-eq" data-tex="${esc(tex)}" data-nm="Equation" style="left:210px;top:190px;padding:12px 18px;font-family:'Cambria Math','Times New Roman',serif;font-size:${fz}px;border-radius:10px;background:rgba(15,23,42,0.06)"><div class="sf-eq-render">${rendered}</div></div>`;
    if (typeof window.addfx === 'function') {
      window.addfx(html);
      return q('#frame .slide .sf-eq.sel') || q('#frame .slide .sf-eq:last-of-type');
    }
    const sl = q('#frame .slide');
    if (sl) {
      sl.insertAdjacentHTML('beforeend', html);
      if (typeof window.commit === 'function') window.commit();
    }
    return null;
  }

  function openEquationDialog(existingEl) {
    let dlg = q('#sf_eq_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_eq_dlg';
      dlg.style.cssText = 'max-width:620px;width:92vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.55);font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    const presets = [
      ['Quadratic', 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}'],
      ['Normal PDF', 'f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}} e^{-\\frac{(x-\\mu)^2}{2\\sigma^2}}'],
      ['Bayes', 'P(A|B) = \\frac{P(B|A) P(A)}{P(B)}'],
      ['Fourier', 'X_k = \\sum_{n=0}^{N-1} x_n e^{-i 2\\pi k n / N}'],
      ['Energy', 'E = mc^2 + \\Delta K'],
      ['Integral', '\\int_{a}^{b} f(x)\\,dx = F(b) - F(a)']
    ];
    const startTex = existingEl ? (existingEl.getAttribute('data-tex') || presets[0][1]) : presets[0][1];
    dlg.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
        '<h3 style="margin:0;font-size:16px">Scientific Equation Builder (LaTeX-style)</h3>' +
        '<button type="button" class="btn" id="sf_eq_close">Close</button>' +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">' +
        presets.map(([label, code]) => `<button type="button" class="btn sf-eq-pre" data-code="${esc(code)}" style="font-size:11px;padding:3px 8px">${esc(label)}</button>`).join('') +
      '</div>' +
      '<textarea id="sf_eq_inp" rows="3" style="width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid var(--ul);background:var(--ub);color:var(--uf);font:13px monospace" placeholder="Type TeX e.g. \\frac{a}{b} + \\sqrt{x^2 + y^2}">' + esc(startTex) + '</textarea>' +
      '<div style="margin:10px 0;padding:16px;border-radius:10px;background:#ffffff;color:#0f172a;text-align:center;min-height:48px;font-family:\'Cambria Math\',\'Times New Roman\',serif;font-size:28px" id="sf_eq_prev"></div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px">' +
        '<label style="font-size:12px">Font size <input type="number" id="sf_eq_sz" value="' + (existingEl ? parseInt(getComputedStyle(existingEl).fontSize, 10) || 28 : 28) + '" min="14" max="72" style="width:58px;padding:3px 6px;border-radius:6px;background:#1e293b;color:#f8fafc;border:1px solid #334155"> px</label>' +
        '<button type="button" class="btn p" id="sf_eq_apply">' + (existingEl ? 'Update equation' : 'Insert equation on slide') + '</button>' +
      '</div>';

    const inp = q('#sf_eq_inp', dlg);
    const prev = q('#sf_eq_prev', dlg);
    const refreshPrev = () => { prev.innerHTML = texToHtml(inp.value); };
    inp.oninput = refreshPrev;
    inp.addEventListener('keydown', (e) => e.stopPropagation());
    dlg.querySelectorAll('.sf-eq-pre').forEach((b) => {
      b.onclick = () => { inp.value = b.getAttribute('data-code'); refreshPrev(); };
    });
    q('#sf_eq_close', dlg).onclick = () => dlg.close();
    q('#sf_eq_apply', dlg).onclick = () => {
      const sz = parseInt(q('#sf_eq_sz', dlg).value, 10) || 28;
      insertEquation(inp.value.trim(), { fontSize: sz, target: existingEl });
      dlg.close();
    };
    refreshPrev();
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  function wireMathUI() {
    const tools = q('#tools');
    if (tools && !q('#sfv_eq_btn')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.id = 'sfv_eq_btn';
      b.textContent = '∑ Equation';
      b.title = 'Insert a scientific LaTeX-style equation';
      b.onclick = () => openEquationDialog(null);
      tools.appendChild(b);
    }
    const fr = q('#frame');
    if (fr && !fr.__sfEqDbl) {
      fr.__sfEqDbl = 1;
      fr.addEventListener('dblclick', (e) => {
        const eq = e.target.closest && e.target.closest('.sf-eq');
        if (eq) {
          e.preventDefault();
          e.stopPropagation();
          openEquationDialog(eq);
        }
      });
    }
    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs && rb.tabs.Insert) {
        const tg = rb.tabs.Insert.find((g) => /text|symbol/i.test(g[0])) || rb.tabs.Insert[0];
        if (tg && tg[1].indexOf('#sfv_eq_btn') < 0) tg[1].push('#sfv_eq_btn');
        if (typeof rb.render === 'function') rb.render();
      }
    } catch (_) {}
  }

  function boot() {
    wireScienceChartControls();
    wireMathUI();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  window.sfScienceV3 = {
    computeOLS: computeOLS,
    fmtSciNum: fmtSciNum,
    renderHeatmapSvg: renderHeatmapSvg,
    renderScientificChartSvg: renderScientificChartSvg,
    insertHeatmap: function () {
      if (window.sfChartsPro && typeof window.sfChartsPro.insert === 'function') {
        window.sfChartsPro.insert('heatmap');
        return;
      }
      const id = 'ch_' + Date.now().toString(36);
      const html = `<div class="fx chart" id="${id}" data-ct="heatmap" data-l="Q1|Q2|Q3|Q4" data-v="18|42|68|92" data-s2="25|54|31|76" data-s3="12|29|64|84" data-sn="North|South|EMEA" data-tt="Performance Heatmap" style="left:160px;top:110px;width:540px;height:300px"><svg viewBox="0 0 480 280" style="width:100%;height:100%"></svg></div>`;
      if (typeof window.addfx === 'function') window.addfx(html);
      const el = q('#' + id);
      if (el) window.sfChartDraw(el);
    }
  };
  window.sfMathV3 = {
    texToHtml: texToHtml,
    insert: insertEquation,
    open: openEquationDialog
  };
})();
