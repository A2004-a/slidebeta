;
/* Milestone 6: Professional Charts Parity — Scatter, Bubble, Histogram, Waterfall, Combo, Secondary Y-Axis, Gridlines, Data Table, Number Formatting & OOXML Export */
(() => {
  try {
    if (window.sfChartsPro) return;
    const q = (s, r) => (r || document).querySelector(s);
    const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const rj = (s) => { try { return s ? JSON.parse(s) : null; } catch (_) { return null; } };
    const r1 = (v) => Math.round((+v || 0) * 10) / 10;
    const DEFC = ['var(--ac,#2d5bff)', 'var(--ac2,#14b8a6)', '#f59e0b', '#ef4444', '#8b5cf6', '#10b981', '#ec4899', '#64748b'];

    function fmtNum(v, fmt, pre, suf) {
      const n = Number(v);
      if (!isFinite(n)) return '0';
      const sign = n < 0 ? '-' : '';
      const a = Math.abs(n);
      let s;
      if (fmt === 'usd') s = '$' + a.toLocaleString('en-US', { maximumFractionDigits: a >= 100 ? 0 : 2 });
      else if (fmt === 'pct') s = (Math.round(n * 10) / 10) + '%';
      else if (fmt === 'compact') {
        if (a >= 1e9) s = (Math.round((a / 1e9) * 10) / 10) + 'B';
        else if (a >= 1e6) s = (Math.round((a / 1e6) * 10) / 10) + 'M';
        else if (a >= 1e3) s = (Math.round((a / 1e3) * 10) / 10) + 'K';
        else s = String(Math.round(a * 100) / 100);
      } else if (fmt === 'num') s = a.toLocaleString('en-US', { maximumFractionDigits: a >= 100 ? 0 : 2 });
      else s = a >= 100 || Number.isInteger(a) ? String(Math.round(a * 10) / 10) : String(Math.round(a * 100) / 100);
      return (fmt === 'pct' ? '' : sign) + (pre || '') + s + (suf || '');
    }

    function parseNums(str, n) {
      const arr = String(str || '').split('|');
      return Array.from({ length: n }, (_, i) => {
        const v = parseFloat(arr[i]);
        return isFinite(v) ? v : 0;
      });
    }

    function histBins(L, V, countHint) {
      // If category labels look like bin ranges (e.g. "0-10", "10–20"), treat V directly as frequencies
      if (L.length === V.length && L.some((l) => /\d\s*[-–to]+\s*\d/i.test(String(l)))) {
        return L.map((l, i) => ({ label: String(l), count: Math.max(0, Number(V[i]) || 0), indices: [i] }));
      }
      const vals = V.map((v) => Number(v)).filter(isFinite);
      if (!vals.length) return [];
      const mn = Math.min(...vals), mx = Math.max(...vals);
      const bCount = Math.max(3, Math.min(8, +countHint || Math.ceil(Math.sqrt(vals.length))));
      const span = Math.max(1e-9, mx - mn);
      const step = span / bCount;
      const bins = Array.from({ length: bCount }, (_, b) => {
        const a = mn + b * step;
        const e = b === bCount - 1 ? mx : mn + (b + 1) * step;
        const f = (x) => (Math.abs(x) >= 10 ? Math.round(x) : Math.round(x * 10) / 10);
        return { label: f(a) + '–' + f(e), count: 0, indices: [] };
      });
      vals.forEach((v, i) => {
        let idx = Math.floor((v - mn) / step);
        if (idx >= bCount) idx = bCount - 1;
        if (idx < 0) idx = 0;
        bins[idx].count++;
        bins[idx].indices.push(i);
      });
      return bins;
    }

    function niceRange(vals, includeZero) {
      const clean = vals.map(Number).filter(isFinite);
      let mn = clean.length ? Math.min(...clean) : 0;
      let mx = clean.length ? Math.max(...clean) : 10;
      if (includeZero) {
        if (mn > 0) mn = 0;
        if (mx < 0) mx = 0;
      }
      if (Math.abs(mx - mn) < 1e-9) {
        mx = mn + (mn === 0 ? 10 : Math.abs(mn) * 0.2 || 1);
      }
      return { mn, mx, span: mx - mn };
    }

    const baseSvg = window.sfChartSvg;
    const tx = (x, y, s, a, z, st) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a || 'middle'}" style="fill:currentColor;font:${z || 12}px system-ui;${st || ''}">${esc(s)}</text>`;

    function buildTableOverlay(L, seriesNames, seriesArrays, cols, X0, colW, topY, fmt, pre, suf) {
      let g = '';
      const rows = seriesArrays.length;
      const rh = Math.min(18, Math.max(12, Math.floor(50 / (rows + 1))));
      const lw = 54;
      g += `<rect x="4" y="${r1(topY)}" width="472" height="${r1((rows + 1) * rh)}" rx="4" style="fill:currentColor;fill-opacity:.04;stroke:currentColor;stroke-opacity:.22"/>`;
      // header category row
      L.forEach((lab, i) => {
        const cx = X0(i, L.length, colW);
        g += tx(cx, topY + rh * 0.72, String(lab).slice(0, 8), 'middle', 9.5, 'font-weight:700;opacity:.85');
      });
      seriesArrays.forEach((arr, sIdx) => {
        const ry = topY + (sIdx + 1) * rh;
        g += `<line x1="4" x2="476" y1="${r1(ry)}" y2="${r1(ry)}" style="stroke:currentColor;opacity:.16"/>`;
        g += `<rect x="8" y="${r1(ry + 3)}" width="7" height="7" rx="2" style="fill:${cols[sIdx] || DEFC[sIdx]}"/>`;
        g += tx(18, ry + rh * 0.72, String(seriesNames[sIdx] || ('S' + (sIdx + 1))).slice(0, 6), 'start', 9, 'opacity:.85');
        arr.forEach((v, i) => {
          const cx = X0(i, L.length, colW);
          g += tx(cx, ry + rh * 0.72, fmtNum(v, fmt, pre, suf), 'middle', 9.5);
        });
      });
      return g;
    }

    function renderProChart(t, L, V, o) {
      o = o || {};
      const Y = o.y || {};
      const X = o.x || {};
      const K = o.k || {};
      const CC = o.c || [];
      const SN = o.sn || ['Series 1', 'Series 2', 'Series 3'];
      const SC = o.sc || [];
      const fmt = o.fmt || '';
      const pre = X.p || '';
      const suf = X.s || '';
      const showGrid = o.grid != null ? o.grid !== '0' && o.grid !== false : (X.g !== 0);
      const showLeg = o.leg != null ? o.leg !== '0' && o.leg !== false : (K.lg !== 0);
      const showTbl = o.tbl === '1' || o.tbl === true;
      const showVal = X.v !== 0;
      const sec2 = o.sec2 === '1' || o.sec2 === true;
      const FS = +Y.fs || 1;
      const fz = (z) => Math.round(z * FS * 10) / 10;
      const colAt = (i, s) => (s === 0 && CC[i]) || SC[s] || DEFC[s % DEFC.length];

      const W = 480, Hh = 280;
      const hasTop = !!(showLeg || o.tt);
      const topPad = (o.tt ? 26 : 0) + (showLeg ? 22 : 12);
      const tblRows = showTbl ? ((o.s2 ? (o.s3 ? 3 : 2) : 1) + 1) : 0;
      const tblH = showTbl ? Math.min(68, tblRows * 15 + 6) : 0;
      const botPad = 24 + tblH + (K.xt ? 14 : 0) + (o.tn ? 14 : 0);
      const leftPad = 48 + (K.yt ? 14 : 0);
      const rightPad = sec2 ? 48 : 18;
      const plotW = W - leftPad - rightPad;
      const plotH = Math.max(85, Hh - topPad - botPad);
      const plotTop = topPad;
      const plotBot = topPad + plotH;

      const s1 = V.map((v) => (isFinite(+v) ? +v : 0));
      const s2 = o.s2 ? parseNums(o.s2, s1.length) : null;
      const s3 = o.s3 ? parseNums(o.s3, s1.length) : null;
      let g = '';

      const drawGridY = (mn, mx, yFn, isRight, col) => {
        for (let i = 0; i <= 4; i++) {
          const val = mn + (mx - mn) * (i / 4);
          const yy = yFn(val);
          if (!isRight && showGrid) {
            g += `<line x1="${leftPad}" x2="${W - rightPad}" y1="${r1(yy)}" y2="${r1(yy)}" style="stroke:currentColor;opacity:${Math.abs(val) < 1e-9 ? .35 : .14};stroke-dasharray:${Math.abs(val) < 1e-9 ? '' : '3 3'}"/>`;
          }
          const lx = isRight ? W - rightPad + 6 : leftPad - 6;
          const anchor = isRight ? 'start' : 'end';
          g += tx(lx, yy + 3.5, fmtNum(val, fmt, pre, suf), anchor, fz(10), `opacity:.75${col ? ';fill:' + col : ''}`);
        }
      };

      // ---- 1. WATERFALL ----
      if (t === 'waterfall') {
        const n = s1.length;
        const steps = [];
        let cum = 0;
        for (let i = 0; i < n; i++) {
          const isTot = i > 0 && i === n - 1 && /^(total|end|net|sum|final)$/i.test(String(L[i] || '').trim());
          if (isTot) {
            steps.push({ start: 0, end: cum, val: cum, total: true });
          } else {
            const nxt = cum + s1[i];
            steps.push({ start: cum, end: nxt, val: s1[i], total: false });
            cum = nxt;
          }
        }
        const extrema = [0];
        steps.forEach((st) => extrema.push(st.start, st.end));
        const rng = niceRange(extrema, true);
        const yFn = (v) => plotBot - ((v - rng.mn) / rng.span) * plotH;
        const yZero = yFn(0);
        drawGridY(rng.mn, rng.mx, yFn, false);
        g += `<line x1="${leftPad}" x2="${W - rightPad}" y1="${r1(yZero)}" y2="${r1(yZero)}" style="stroke:currentColor;opacity:.45"/>`;
        const bw = plotW / Math.max(n, 1), fw = (Y.bw != null ? +Y.bw : 66) / 100, rw = bw * Math.min(0.9, Math.max(0.25, fw));
        steps.forEach((st, i) => {
          const x = leftPad + i * bw + (bw - rw) / 2;
          const yA = yFn(st.start), yB = yFn(st.end);
          const yt = Math.min(yA, yB), h = Math.max(2, Math.abs(yB - yA));
          const fill = CC[i] || (st.total ? (SC[0] || '#475569') : (st.val >= 0 ? '#16a34a' : '#dc2626'));
          g += `<rect data-pi="${i}" x="${r1(x)}" y="${r1(yt)}" width="${r1(rw)}" height="${r1(h)}" rx="${Y.rd != null ? +Y.rd : 4}" style="fill:${fill}"/>`;
          if (i < n - 1) {
            const ny = yFn(st.end);
            const nx = leftPad + (i + 1) * bw + (bw - rw) / 2;
            g += `<line x1="${r1(x + rw)}" x2="${r1(nx)}" y1="${r1(ny)}" y2="${r1(ny)}" style="stroke:currentColor;opacity:.38;stroke-dasharray:3 2"/>`;
          }
          if (showVal) {
            const lbY = st.val >= 0 || st.total ? yt - 5 : yt + h + 12;
            const valStr = (!st.total && st.val > 0 ? '+' : '') + fmtNum(st.val, fmt, pre, suf);
            g += tx(x + rw / 2, lbY, valStr, 'middle', fz(10.5), 'font-weight:700');
          }
          if (!showTbl) g += tx(leftPad + i * bw + bw / 2, plotBot + 15, L[i] || String(i + 1), 'middle', fz(n > 7 ? 10 : 11.5));
        });
      }

      // ---- 2. HISTOGRAM ----
      else if (t === 'histogram') {
        const bins = histBins(L, s1, o.bins);
        const counts = bins.map((b) => b.count);
        const rng = niceRange(counts, true);
        const yFn = (v) => plotBot - ((v - rng.mn) / rng.span) * plotH;
        drawGridY(rng.mn, rng.mx, yFn, false);
        g += `<line x1="${leftPad}" x2="${W - rightPad}" y1="${r1(plotBot)}" y2="${r1(plotBot)}" style="stroke:currentColor;opacity:.45"/>`;
        const bw = plotW / Math.max(bins.length, 1);
        bins.forEach((b, i) => {
          const x = leftPad + i * bw;
          const y1 = yFn(b.count), h = Math.max(2, plotBot - y1);
          const pi = b.indices[0] != null ? b.indices[0] : 0;
          g += `<rect data-pi="${pi}" x="${r1(x + 0.5)}" y="${r1(y1)}" width="${r1(Math.max(4, bw - 1.5))}" height="${r1(h)}" rx="2" style="fill:${colAt(i, 0)}"/>`;
          if (showVal) g += tx(x + bw / 2, y1 - 5, fmtNum(b.count, fmt === 'pct' ? 'pct' : 'num'), 'middle', fz(11), 'font-weight:700');
          if (!showTbl) g += tx(x + bw / 2, plotBot + 15, b.label, 'middle', fz(bins.length > 6 ? 9.5 : 11));
        });
      }

      // ---- 3. SCATTER & BUBBLE ----
      else if (t === 'scatter' || t === 'bubble') {
        const numericX = L.length === s1.length && L.every((l) => l !== '' && isFinite(parseFloat(l)));
        const xs = s1.map((_, i) => (numericX ? parseFloat(L[i]) : i + 1));
        const rArr = t === 'bubble' ? (s2 || s1.map((v, i) => Math.max(10, Math.abs(v) * 0.4 + (i % 3 + 1) * 10))) : null;
        const xRng = niceRange(xs, false);
        xRng.mn -= xRng.span * 0.08;
        xRng.mx += xRng.span * 0.08;
        xRng.span = xRng.mx - xRng.mn;
        const yVals = s1.concat(t === 'scatter' && s2 && !sec2 ? s2 : []);
        const yRng = niceRange(yVals, true);
        yRng.mx += yRng.span * 0.1;
        yRng.span = yRng.mx - yRng.mn;

        const xFn = (v) => leftPad + ((v - xRng.mn) / xRng.span) * plotW;
        const yFn = (v) => plotBot - ((v - yRng.mn) / yRng.span) * plotH;
        drawGridY(yRng.mn, yRng.mx, yFn, false);
        // X axis grid & ticks
        for (let k = 0; k <= 4; k++) {
          const xv = xRng.mn + xRng.span * (k / 4);
          const xx = xFn(xv);
          if (showGrid) g += `<line x1="${r1(xx)}" x2="${r1(xx)}" y1="${r1(plotTop)}" y2="${r1(plotBot)}" style="stroke:currentColor;opacity:.11;stroke-dasharray:3 3"/>`;
          if (!showTbl) g += tx(xx, plotBot + 15, numericX ? fmtNum(xv, 'num') : (L[Math.min(L.length - 1, Math.round(xv - 1))] || fmtNum(xv, 'num')), 'middle', fz(10.5), 'opacity:.8');
        }
        g += `<line x1="${leftPad}" x2="${W - rightPad}" y1="${r1(plotBot)}" y2="${r1(plotBot)}" style="stroke:currentColor;opacity:.45"/>`;
        g += `<line x1="${leftPad}" x2="${leftPad}" y1="${r1(plotTop)}" y2="${r1(plotBot)}" style="stroke:currentColor;opacity:.35"/>`;

        const rMax = rArr ? Math.max(1e-9, ...rArr.map((v) => Math.abs(v))) : 1;
        const baseDr = Y.dr != null ? +Y.dr : 6;
        s1.forEach((yv, i) => {
          const cx = xFn(xs[i]), cy = yFn(yv);
          const rad = t === 'bubble' ? (7 + Math.sqrt(Math.abs(rArr[i]) / rMax) * 24) : baseDr;
          const col = CC[i] || SC[0] || DEFC[i % DEFC.length];
          g += `<circle data-pi="${i}" data-ps="0" cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(rad)}" style="fill:${col};fill-opacity:${t === 'bubble' ? .68 : .92};stroke:${col};stroke-width:${t === 'bubble' ? 2 : 0}"/>`;
          if (showVal) {
            const lbl = t === 'bubble' ? fmtNum(rArr[i], fmt, pre, suf) : fmtNum(yv, fmt, pre, suf);
            g += tx(cx, cy - (t === 'bubble' ? 0 : rad + 6) + (t === 'bubble' ? 4 : 0), lbl, 'middle', fz(10.5), t === 'bubble' ? 'font-weight:700;fill:#fff;paint-order:stroke;stroke:#0006;stroke-width:2px' : 'font-weight:700');
          }
        });
        if (t === 'scatter' && s2) {
          const y2Rng = sec2 ? niceRange(s2, true) : yRng;
          const y2Fn = (v) => plotBot - ((v - y2Rng.mn) / y2Rng.span) * plotH;
          if (sec2) drawGridY(y2Rng.mn, y2Rng.mx, y2Fn, true, colAt(0, 1));
          s2.forEach((yv, i) => {
            g += `<rect data-pi="${i}" data-ps="1" x="${r1(xFn(xs[i]) - 4.5)}" y="${r1(y2Fn(yv) - 4.5)}" width="9" height="9" rx="1.5" style="fill:${colAt(i, 1)}"/>`;
          });
        }
      }

      // ---- 4. COMBO (BAR + LINE WITH OPTIONAL SECONDARY AXIS) + NEGATIVE-AWARE BAR / HBAR / LINE / AREA ----
      else if (t === 'combo' || t === 'bar' || t === 'hbar' || t === 'line' || t === 'area') {
        const series = [s1];
        if (s2) series.push(s2);
        if (s3) series.push(s3);
        const n = s1.length;

        if (t === 'hbar') {
          const rng = niceRange(s1, true);
          const xFn = (v) => leftPad + 24 + ((v - rng.mn) / rng.span) * (plotW - 36);
          const x0 = xFn(0);
          const rh = plotH / Math.max(n, 1), fh = (Y.bw != null ? +Y.bw : 62) / 100, bh = rh * Math.min(0.95, Math.max(0.2, fh));
          g += `<line x1="${r1(x0)}" x2="${r1(x0)}" y1="${r1(plotTop)}" y2="${r1(plotBot)}" style="stroke:currentColor;opacity:.45"/>`;
          s1.forEach((v, i) => {
            const x1 = xFn(v), xL = Math.min(x0, x1), w = Math.max(2, Math.abs(x1 - x0)), yy = plotTop + i * rh + (rh - bh) / 2;
            g += `<rect data-pi="${i}" x="${r1(xL)}" y="${r1(yy)}" width="${r1(w)}" height="${r1(bh)}" rx="${Y.rd != null ? +Y.rd : 4}" style="fill:${CC[i] || (v < 0 ? '#dc2626' : DEFC[0])}"/>`;
            g += tx(leftPad + 18, yy + bh / 2 + 4, L[i] || '', 'end', fz(11));
            if (showVal) g += tx(v >= 0 ? xL + w + 6 : xL - 6, yy + bh / 2 + 4, fmtNum(v, fmt, pre, suf), v >= 0 ? 'start' : 'end', fz(11), 'font-weight:700');
          });
        } else {
          const isCombo = t === 'combo';
          const primVals = (isCombo || sec2) ? s1 : [].concat(...series);
          const rng1 = niceRange(primVals, true);
          const y1Fn = (v) => plotBot - ((v - rng1.mn) / rng1.span) * plotH;
          drawGridY(rng1.mn, rng1.mx, y1Fn, false);

          let y2Fn = y1Fn;
          if ((sec2 || isCombo) && series.length > 1) {
            const secVals = [].concat(...series.slice(1));
            const rng2 = niceRange(secVals, true);
            if (sec2) {
              y2Fn = (v) => plotBot - ((v - rng2.mn) / rng2.span) * plotH;
              drawGridY(rng2.mn, rng2.mx, y2Fn, true, colAt(0, 1));
            }
          }
          const yZero = y1Fn(0);
          g += `<line x1="${leftPad}" x2="${W - rightPad}" y1="${r1(yZero)}" y2="${r1(yZero)}" style="stroke:currentColor;opacity:.45"/>`;
          const bw = plotW / Math.max(n, 1);
          const Xpt = (i) => (t === 'bar' || isCombo) ? leftPad + i * bw + bw / 2 : (n === 1 ? leftPad + plotW / 2 : leftPad + i * (plotW / (n - 1)));

          if (t === 'bar' || isCombo) {
            const barSerCount = isCombo ? 1 : series.length;
            const fw = Math.min(0.95, Math.max(0.15, (Y.bw != null ? +Y.bw : 68) / 100));
            const gw = bw * fw, subW = gw / barSerCount;
            series.slice(0, barSerCount).forEach((arr, k) => {
              arr.forEach((v, i) => {
                const x = leftPad + i * bw + (bw - gw) / 2 + k * subW;
                const yv = y1Fn(v), yt = Math.min(yv, yZero), h = Math.max(2, Math.abs(yZero - yv));
                const fill = CC[i] || (k === 0 && v < 0 && barSerCount === 1 ? '#dc2626' : (SC[k] || DEFC[k]));
                g += `<rect data-pi="${i}" data-ps="${k}" x="${r1(x + subW * 0.04)}" y="${r1(yt)}" width="${r1(subW * 0.92)}" height="${r1(h)}" rx="${Math.min(Y.rd != null ? +Y.rd : 4, subW * 0.45)}" style="fill:${fill}"/>`;
                if (showVal && n * barSerCount <= 18) {
                  g += tx(x + subW / 2, v >= 0 ? yt - 5 : yt + h + 12, fmtNum(v, fmt, pre, suf), 'middle', fz(10.5), 'font-weight:700');
                }
              });
            });
          }

          const lineStart = isCombo ? 1 : (t === 'bar' ? series.length : 0);
          for (let k = lineStart; k < series.length; k++) {
            const arr = series[k];
            const yUse = (sec2 && k >= 1) ? y2Fn : y1Fn;
            const col = SC[k] || DEFC[k];
            const lw = Y.lw != null ? +Y.lw : 3;
            const pts = arr.map((v, i) => r1(Xpt(i)) + ',' + r1(yUse(v)));
            if (t === 'area') {
              g += `<polygon points="${r1(Xpt(0))},${r1(yZero)} ${pts.join(' ')} ${r1(Xpt(n - 1))},${r1(yZero)}" style="fill:${col};fill-opacity:.25"/>`;
            }
            g += `<polyline points="${pts.join(' ')}" style="fill:none;stroke:${col};stroke-width:${lw};stroke-linejoin:round;stroke-linecap:round"/>`;
            arr.forEach((v, i) => {
              const cx = Xpt(i), cy = yUse(v), dr = Y.dr != null ? +Y.dr : 5;
              g += `<circle data-pi="${i}" data-ps="${k}" cx="${r1(cx)}" cy="${r1(cy)}" r="${dr}" style="fill:${col};stroke:#fff;stroke-width:1.5"/><circle data-pi="${i}" data-ps="${k}" cx="${r1(cx)}" cy="${r1(cy)}" r="14" style="fill:#000;fill-opacity:0"/>`;
              if (showVal && n <= 12) g += tx(cx, cy - dr - 5, fmtNum(v, fmt, pre, suf), 'middle', fz(10), 'font-weight:700');
            });
          }

          if (!showTbl) {
            L.forEach((lab, i) => g += tx(Xpt(i), plotBot + 16, lab || '', 'middle', fz(n > 8 ? 10 : 11.5)));
          }
          if (showTbl) {
            g += buildTableOverlay(L, SN, series, series.map((_, k) => SC[k] || DEFC[k]), (i) => Xpt(i), bw, plotBot + 8, fmt, pre, suf);
          }
        }
      }

      // Titles & Legend
      let header = '';
      if (o.tt) header += tx(W / 2, 18, o.tt, 'middle', fz(15), 'font-weight:700');
      if (showLeg && (o.s2 || t === 'combo' || t === 'waterfall' || t === 'histogram')) {
        const legItems = t === 'waterfall'
          ? [['Increase', '#16a34a'], ['Decrease', '#dc2626'], ['Total', '#475569']]
          : (o.s2 ? [SN[0] || 'Series 1', SN[1] || 'Series 2'].concat(o.s3 ? [SN[2] || 'Series 3'] : []).map((nm, k) => [nm, SC[k] || DEFC[k]]) : [[SN[0] || 'Series 1', SC[0] || DEFC[0]]]);
        let lx = leftPad;
        const ly = o.tt ? 26 : 6;
        legItems.forEach(([nm, cl]) => {
          header += `<rect x="${r1(lx)}" y="${r1(ly)}" width="10" height="10" rx="2.5" style="fill:${cl}"/>` + tx(lx + 14, ly + 9, nm, 'start', fz(10.5), 'opacity:.88');
          lx += 20 + String(nm).length * 6.2;
        });
      }
      if (K.xt) header += tx(leftPad + plotW / 2, Hh - (o.tn ? 18 : 6), K.xt, 'middle', fz(11), 'opacity:.78;font-weight:600');
      if (K.yt) header += `<text x="14" y="${r1(plotTop + plotH / 2)}" text-anchor="middle" transform="rotate(-90 14 ${r1(plotTop + plotH / 2)})" style="fill:currentColor;opacity:.78;font:${fz(11)}px system-ui;font-weight:600">${esc(K.yt)}</text>`;
      if (o.tn) header += tx(W / 2, Hh - 4, o.tn, 'middle', fz(11), 'opacity:.7');
      return header + g;
    }

    const PRO_TYPES = /^(scatter|bubble|histogram|waterfall|combo)$/;
    window.sfChartSvg = (t, L, V, o) => {
      o = o || {};
      const nums = (V || []).map(Number);
      const hasNeg = nums.some((v) => v < 0) || (o.s2 && String(o.s2).split('|').some((v) => parseFloat(v) < 0));
      const usePro = PRO_TYPES.test(t) ||
        (/^(bar|hbar|line|area)$/.test(t) && (hasNeg || o.tbl === '1' || o.sec2 === '1' || (o.fmt && o.fmt !== '')));
      if (usePro) return renderProChart(t, L || [], nums, o);
      let svg = baseSvg ? baseSvg(t, L, V, o) : '';
      if (o.tbl === '1' && !/^(pie|donut|gauge|funnel|radar)$/.test(t)) {
        svg = renderProChart(t, L || [], nums, o);
      }
      return svg;
    };

    // Wrap sfChartDraw cleanly to preserve all chart options and ensure combo/bubble default s2
    const baseDraw = window.sfChartDraw;
    window.sfChartDraw = (c) => {
      if (!c || !c.dataset) return;
      const t = c.dataset.ct;
      if ((t === 'combo' || t === 'bubble') && c.dataset.s2 == null) {
        const vLen = (c.dataset.v || '').split('|').length;
        const base = (c.dataset.v || '').split('|').map((x) => parseFloat(x) || 20);
        c.dataset.s2 = Array.from({ length: vLen }, (_, i) => t === 'bubble' ? Math.round(18 + ((i * 11) % 34)) : Math.round(base[i] * 0.65 + 12)).join('|');
      }
      const L = (c.dataset.l || '').split('|');
      const V = (c.dataset.v || '').split('|').map(Number);
      const hasNeg = V.some((v) => v < 0) || (c.dataset.s2 && c.dataset.s2.split('|').some((v) => parseFloat(v) < 0));
      const usePro = PRO_TYPES.test(t) ||
        (/^(bar|hbar|line|area)$/.test(t) && (hasNeg || c.dataset.tbl === '1' || c.dataset.sec2 === '1' || (c.dataset.fmt && c.dataset.fmt !== '') || c.dataset.grid != null));
      if (usePro) {
        const svgEl = c.querySelector('svg');
        if (svgEl) {
          svgEl.innerHTML = window.sfChartSvg(t, L, V, {
            c: (c.dataset.c || '').split('|'),
            x: rj(c.dataset.x) || {},
            k: rj(c.dataset.k) || {},
            y: rj(c.dataset.y) || {},
            z: rj(c.dataset.z) || {},
            pw: (c.dataset.pw || '').split('|'),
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
            bins: c.dataset.bins
          });
        }
        return;
      }
      if (baseDraw) return baseDraw(c);
    };

    // Add 5 Pro chart options to #s10ty & #cdt
    const NEW_OPTS = '<option value="scatter">Scatter</option><option value="bubble">Bubble</option><option value="histogram">Histogram</option><option value="waterfall">Waterfall</option><option value="combo">Combo (Bar + Line)</option>';
    ['#s10ty', '#cdt'].forEach((sel) => {
      const el = q(sel);
      if (el && !el.querySelector('option[value="scatter"]')) el.insertAdjacentHTML('beforeend', NEW_OPTS);
    });

    // Inject Pro controls (Gridlines, Legend, Data Table, Secondary Y-Axis, Number Format, Axis Titles) into #sf10p
    const ch = window.sfCh10;
    const rc = q('#s10rc');
    if (ch && rc && !q('#sf10pro')) {
      const panel = document.createElement('div');
      panel.id = 'sf10pro';
      panel.className = 'r';
      panel.style.cssText = 'display:grid;gap:6px;padding:6px 0;border-top:1px solid var(--ul,#8884);margin-top:4px';
      panel.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
        '<b style="font-size:12px">Chart Pro</b>' +
        '<label><input type="checkbox" id="sfp_grid"> Gridlines</label>' +
        '<label><input type="checkbox" id="sfp_leg"> Legend</label>' +
        '<label><input type="checkbox" id="sfp_tbl"> Data table</label>' +
        '<label><input type="checkbox" id="sfp_sec2"> 2nd Y-axis</label>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">' +
        '<label><span>Format</span> <select id="sfp_fmt"><option value="">Auto</option><option value="num">Number (1,234)</option><option value="usd">Currency ($1,234)</option><option value="pct">Percent (45%)</option><option value="compact">Compact (1.2K)</option></select></label>' +
        '<label><span>X label</span> <input type="text" id="sfp_xt" maxlength="28" style="width:88px" placeholder="X axis"></label>' +
        '<label><span>Y label</span> <input type="text" id="sfp_yt" maxlength="28" style="width:88px" placeholder="Y axis"></label>' +
        '</div>';
      rc.parentElement.before(panel);

      const getC = () => (ch.S && ch.S.c && ch.S.c.isConnected) ? ch.S.c : null;
      const gGrid = q('#sfp_grid', panel), gLeg = q('#sfp_leg', panel), gTbl = q('#sfp_tbl', panel), gSec = q('#sfp_sec2', panel);
      const gFmt = q('#sfp_fmt', panel), gXt = q('#sfp_xt', panel), gYt = q('#sfp_yt', panel);

      const applyAttr = (attr, val) => {
        const c = getC(); if (!c) return;
        if (val == null || val === '') c.removeAttribute('data-' + attr);
        else c.dataset[attr] = val;
        window.sfChartDraw(c); ch.hl && ch.hl(); ch.later && ch.later();
      };
      gGrid.onchange = () => applyAttr('grid', gGrid.checked ? '1' : '0');
      gLeg.onchange = () => applyAttr('leg', gLeg.checked ? '1' : '0');
      gTbl.onchange = () => applyAttr('tbl', gTbl.checked ? '1' : '');
      gSec.onchange = () => {
        const c = getC(); if (!c) return;
        if (gSec.checked && c.dataset.s2 == null) {
          const n = (c.dataset.v || '').split('|').length;
          c.dataset.s2 = Array.from({ length: n }, (_, i) => 20 + i * 8).join('|');
        }
        applyAttr('sec2', gSec.checked ? '1' : '');
      };
      gFmt.onchange = () => applyAttr('fmt', gFmt.value);
      const applyK = (kName, val) => {
        const c = getC(); if (!c) return;
        const ko = rj(c.dataset.k) || {};
        if (val.trim()) ko[kName] = val.trim(); else delete ko[kName];
        if (Object.keys(ko).length) c.dataset.k = JSON.stringify(ko); else c.removeAttribute('data-k');
        window.sfChartDraw(c); ch.hl && ch.hl(); ch.later && ch.later();
      };
      gXt.oninput = () => applyK('xt', gXt.value);
      gYt.oninput = () => applyK('yt', gYt.value);
      [gXt, gYt].forEach((inp) => inp.addEventListener('keydown', (e) => e.stopPropagation()));

      const prevFill = ch.onFill;
      ch.onFill = (c, skip) => {
        if (prevFill) prevFill(c, skip);
        if (!c || !c.dataset) return;
        const ko = rj(c.dataset.k) || {}, xo = rj(c.dataset.x) || {};
        gGrid.checked = c.dataset.grid != null ? c.dataset.grid !== '0' : (xo.g !== 0);
        gLeg.checked = c.dataset.leg != null ? c.dataset.leg !== '0' : (ko.lg !== 0);
        gTbl.checked = c.dataset.tbl === '1';
        gSec.checked = c.dataset.sec2 === '1';
        gFmt.value = c.dataset.fmt || '';
        if (document.activeElement !== gXt) gXt.value = ko.xt || '';
        if (document.activeElement !== gYt) gYt.value = ko.yt || '';
      };
    }

    // ---- OOXML Export Parity for Scatter, Bubble, Histogram, Waterfall, Combo, Secondary Axis, Data Table & Negative values ----
    const Px = window.sfPx;
    if (Px && Px.types && !Px._pro6) {
      Px._pro6 = 1;
      const oldSpec = Px.spec;
      if (typeof oldSpec === 'function') {
        Px.spec = (c, pb) => {
          const sp = oldSpec(c, pb);
          const rawV = (c.dataset.v || '').split('|').map(Number).map((v) => isFinite(v) ? v : 0);
          sp.V = rawV;
          sp.S = [rawV];
          if (c.dataset.s2 != null) sp.S.push(parseNums(c.dataset.s2, rawV.length));
          if (c.dataset.s3 != null) sp.S.push(parseNums(c.dataset.s3, rawV.length));
          const fm = c.dataset.fmt || '';
          if (fm === 'usd') sp.fmt = '$#,##0';
          else if (fm === 'pct') sp.fmt = '0%';
          else if (fm === 'compact') sp.fmt = '#,##0,"K"';
          else if (fm === 'num') sp.fmt = '#,##0';
          sp.hasTbl = c.dataset.tbl === '1';
          sp.hasLeg = c.dataset.leg !== '0';
          sp.sec2 = c.dataset.sec2 === '1';
          sp.hasNeg = sp.S.some((arr) => arr.some((v) => v < 0));
          return sp;
        };
      }
      const oldValAx = Px.valAx;
      if (typeof oldValAx === 'function') {
        Px.valAx = (sp, id, cross, pos, opts) => {
          let xml = oldValAx(sp, id, cross, pos, opts);
          if (sp.hasNeg || (opts && opts.allowNeg)) {
            xml = xml.replace('<c:min val="0"/>', '');
          }
          return xml;
        };
      }
      const sfXml = (h) => `<a:solidFill><a:srgbClr val="${h}"/></a:solidFill>`;
      const PD = ['2D5BFF', '14B8A6', 'F59E0B', 'EF4444', '8B5CF6', '10B981'];
      const hexOf = (sp, idx, fallback) => {
        try {
          const v = sp.col ? sp.col(idx, 'var(--ac)') : '';
          if (/^[0-9a-f]{6}$/i.test(v)) return v.toUpperCase();
        } catch (_) {}
        return fallback || PD[idx % PD.length];
      };
      const wrapTail = (sp, body) => {
        const dt = sp.hasTbl ? '<c:dTable><c:showHorzBorder val="1"/><c:showVertBorder val="1"/><c:showOutline val="1"/><c:showKeys val="1"/></c:dTable>' : '';
        return body.replace('<c:spPr><a:noFill/></c:spPr></c:plotArea>', dt + '<c:spPr><a:noFill/></c:spPr></c:plotArea>');
      };

      Px.types.scatter = {
        ok: () => true,
        rows: (sp) => {
          const xs = sp.L.map((l, i) => (l !== '' && isFinite(parseFloat(l)) ? parseFloat(l) : i + 1));
          return [['X', sp.name || 'Y']].concat(xs.map((x, i) => [x, sp.V[i]]));
        },
        build: (sp) => {
          const n = sp.V.length, xs = sp.L.map((l, i) => (l !== '' && isFinite(parseFloat(l)) ? parseFloat(l) : i + 1)), cl = hexOf(sp, 0, PD[0]);
          const ser = `<c:ser><c:idx val="0"/><c:order val="0"/><c:tx>${Px.strRef('Sheet1!$B$1', [sp.name || 'Y'])}</c:tx><c:spPr><a:ln w="25400">${sfXml(cl)}</a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:size val="8"/><c:spPr>${sfXml(cl)}</c:spPr></c:marker><c:xVal>${Px.numRef('Sheet1!$A$2:$A$' + (n + 1), xs, 'General')}</c:xVal><c:yVal>${Px.numRef('Sheet1!$B$2:$B$' + (n + 1), sp.V, sp.fmt)}</c:yVal></c:ser>`;
          return wrapTail(sp, `<c:plotArea><c:layout/><c:scatterChart><c:scatterStyle val="lineMarker"/><c:varyColors val="0"/>${ser}<c:axId val="5001"/><c:axId val="5002"/></c:scatterChart>${Px.valAx(sp, 5001, 5002, 'b', { show: 1, allowNeg: 1 })}${Px.valAx(sp, 5002, 5001, 'l', { show: 1, allowNeg: 1 })}<c:spPr><a:noFill/></c:spPr></c:plotArea>`);
        }
      };

      Px.types.bubble = {
        ok: () => true,
        rows: (sp) => {
          const xs = sp.L.map((l, i) => (l !== '' && isFinite(parseFloat(l)) ? parseFloat(l) : i + 1));
          const sz = sp.S[1] || sp.V.map((v) => Math.max(5, Math.abs(v) * 0.5));
          return [['X', sp.name || 'Y', 'Size']].concat(xs.map((x, i) => [x, sp.V[i], sz[i]]));
        },
        build: (sp) => {
          const n = sp.V.length, xs = sp.L.map((l, i) => (l !== '' && isFinite(parseFloat(l)) ? parseFloat(l) : i + 1)), sz = sp.S[1] || sp.V.map((v) => Math.max(5, Math.abs(v) * 0.5)), cl = hexOf(sp, 0, PD[0]);
          const ser = `<c:ser><c:idx val="0"/><c:order val="0"/><c:tx>${Px.strRef('Sheet1!$B$1', [sp.name || 'Bubble'])}</c:tx><c:spPr><a:solidFill><a:srgbClr val="${cl}"><a:alpha val="65000"/></a:srgbClr></a:solidFill></c:spPr><c:xVal>${Px.numRef('Sheet1!$A$2:$A$' + (n + 1), xs, 'General')}</c:xVal><c:yVal>${Px.numRef('Sheet1!$B$2:$B$' + (n + 1), sp.V, sp.fmt)}</c:yVal><c:bubbleSize>${Px.numRef('Sheet1!$C$2:$C$' + (n + 1), sz, 'General')}</c:bubbleSize></c:ser>`;
          return wrapTail(sp, `<c:plotArea><c:layout/><c:bubbleChart><c:varyColors val="1"/>${ser}<c:bubbleScale val="100"/><c:sizeRepresents val="area"/><c:axId val="5001"/><c:axId val="5002"/></c:bubbleChart>${Px.valAx(sp, 5001, 5002, 'b', { show: 1, allowNeg: 1 })}${Px.valAx(sp, 5002, 5001, 'l', { show: 1, allowNeg: 1 })}<c:spPr><a:noFill/></c:spPr></c:plotArea>`);
        }
      };

      Px.types.histogram = {
        ok: () => true,
        rows: (sp) => {
          const bins = histBins(sp.L, sp.V);
          return [['Range', 'Count']].concat(bins.map((b) => [b.label, b.count]));
        },
        build: (sp) => {
          const bins = histBins(sp.L, sp.V), lbs = bins.map((b) => b.label), cnts = bins.map((b) => b.count), n = bins.length, cl = hexOf(sp, 0, PD[0]);
          const ser = `<c:ser><c:idx val="0"/><c:order val="0"/><c:tx>${Px.strRef('Sheet1!$B$1', ['Frequency'])}</c:tx><c:spPr>${sfXml(cl)}</c:spPr>${Px.dLbls(sp, 'outEnd')}<c:cat>${Px.strRef('Sheet1!$A$2:$A$' + (n + 1), lbs)}</c:cat><c:val>${Px.numRef('Sheet1!$B$2:$B$' + (n + 1), cnts, sp.fmt)}</c:val></c:ser>`;
          return wrapTail(sp, `<c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>${ser}<c:gapWidth val="4"/><c:axId val="5001"/><c:axId val="5002"/></c:barChart>${Px.catAx(sp, 5001, 5002, 'b')}${Px.valAx(sp, 5002, 5001, 'l', { show: 1 })}<c:spPr><a:noFill/></c:spPr></c:plotArea>`);
        }
      };

      Px.types.waterfall = {
        ok: () => true,
        rows: (sp) => {
          let cum = 0;
          const out = [['Item', 'Base', 'Up', 'Down']];
          sp.V.forEach((v, i) => {
            const isTot = i > 0 && i === sp.V.length - 1 && /^(total|end|net|sum|final)$/i.test(String(sp.L[i] || '').trim());
            if (isTot) out.push([sp.L[i], 0, Math.max(0, cum), Math.min(0, cum)]);
            else {
              const base = v >= 0 ? Math.max(0, cum) : Math.max(0, cum + v);
              out.push([sp.L[i], base, v >= 0 ? v : 0, v < 0 ? Math.abs(v) : 0]);
              cum += v;
            }
          });
          return out;
        },
        build: (sp) => {
          const rw = Px.types.waterfall.rows(sp).slice(1), n = rw.length;
          const bases = rw.map((r) => r[1]), ups = rw.map((r) => r[2]), dns = rw.map((r) => r[3]);
          const cat = `<c:cat>${Px.strRef('Sheet1!$A$2:$A$' + (n + 1), sp.L)}</c:cat>`;
          const sBase = `<c:ser><c:idx val="0"/><c:order val="0"/><c:tx>${Px.strRef('Sheet1!$B$1', ['Base'])}</c:tx><c:spPr><a:noFill/><a:ln><a:noFill/></a:ln></c:spPr><c:dLbls><c:delete val="1"/></c:dLbls>${cat}<c:val>${Px.numRef('Sheet1!$B$2:$B$' + (n + 1), bases, sp.fmt)}</c:val></c:ser>`;
          const sUp = `<c:ser><c:idx val="1"/><c:order val="1"/><c:tx>${Px.strRef('Sheet1!$C$1', ['Increase'])}</c:tx><c:spPr>${sfXml('16A34A')}</c:spPr><c:invertIfNegative val="0"/>${Px.dLbls(sp, 'outEnd')}${cat}<c:val>${Px.numRef('Sheet1!$C$2:$C$' + (n + 1), ups, sp.fmt)}</c:val></c:ser>`;
          const sDn = `<c:ser><c:idx val="2"/><c:order val="2"/><c:tx>${Px.strRef('Sheet1!$D$1', ['Decrease'])}</c:tx><c:spPr>${sfXml('DC2626')}</c:spPr><c:invertIfNegative val="0"/>${Px.dLbls(sp, 'ctr')}${cat}<c:val>${Px.numRef('Sheet1!$D$2:$D$' + (n + 1), dns, sp.fmt)}</c:val></c:ser>`;
          return wrapTail(sp, `<c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="stacked"/><c:varyColors val="0"/>${sBase}${sUp}${sDn}<c:gapWidth val="60"/><c:overlap val="100"/><c:axId val="5001"/><c:axId val="5002"/></c:barChart>${Px.catAx(sp, 5001, 5002, 'b')}${Px.valAx(sp, 5002, 5001, 'l', { show: 1, allowNeg: 1 })}<c:spPr><a:noFill/></c:spPr></c:plotArea>`);
        }
      };

      Px.types.combo = {
        ok: () => true,
        rows: (sp) => {
          const s2 = sp.S[1] || sp.V;
          return [['Category', sp.SN ? sp.SN[0] : 'Bar', sp.SN ? sp.SN[1] : 'Line']].concat(sp.L.map((l, i) => [l, sp.V[i], s2[i]]));
        },
        build: (sp) => {
          const n = sp.V.length, s2 = sp.S[1] || sp.V;
          const cat = `<c:cat>${Px.strRef('Sheet1!$A$2:$A$' + (n + 1), sp.L)}</c:cat>`;
          const cl1 = hexOf(sp, 0, PD[0]), cl2 = hexOf(sp, 1, PD[1]);
          const bSer = `<c:ser><c:idx val="0"/><c:order val="0"/><c:tx>${Px.strRef('Sheet1!$B$1', [sp.SN ? sp.SN[0] : 'Bar'])}</c:tx><c:spPr>${sfXml(cl1)}</c:spPr><c:invertIfNegative val="0"/>${Px.dLbls(sp, 'outEnd')}${cat}<c:val>${Px.numRef('Sheet1!$B$2:$B$' + (n + 1), sp.V, sp.fmt)}</c:val></c:ser>`;
          const lSer = `<c:ser><c:idx val="1"/><c:order val="1"/><c:tx>${Px.strRef('Sheet1!$C$1', [sp.SN ? sp.SN[1] : 'Line'])}</c:tx><c:spPr><a:ln w="38100">${sfXml(cl2)}</a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:size val="8"/><c:spPr>${sfXml(cl2)}</c:spPr></c:marker><c:dLbls><c:delete val="1"/></c:dLbls>${cat}<c:val>${Px.numRef('Sheet1!$C$2:$C$' + (n + 1), s2, sp.fmt)}</c:val><c:smooth val="0"/></c:ser>`;
          const lAx = sp.sec2 ? '<c:axId val="5003"/><c:axId val="5004"/>' : '<c:axId val="5001"/><c:axId val="5002"/>';
          const secAxes = sp.sec2 ? Px.catAx(sp, 5003, 5004, 'b').replace('<c:delete val="0"/>', '<c:delete val="1"/>') + Px.valAx(sp, 5004, 5003, 'r', { show: 1, allowNeg: 1 }) : '';
          return wrapTail(sp, `<c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>${bSer}<c:gapWidth val="75"/><c:axId val="5001"/><c:axId val="5002"/></c:barChart><c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${lSer}${lAx}</c:lineChart>${Px.catAx(sp, 5001, 5002, 'b')}${Px.valAx(sp, 5002, 5001, 'l', { show: 1, allowNeg: 1 })}${secAxes}<c:spPr><a:noFill/></c:spPr></c:plotArea>`);
        }
      };
    }

    // ---- Quick Insert Helper & Ribbon/Toolbar Integration ----
    const PRESETS = {
      scatter: { L: ['10', '20', '35', '50', '68', '84'], V: [14, 28, 32, 54, 62, 89], msg: 'Scatter chart inserted' },
      bubble: { L: ['20', '40', '60', '80', '95'], V: [25, 58, 42, 76, 60], s2: [18, 42, 28, 55, 34], msg: 'Bubble chart inserted' },
      histogram: { L: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10'], V: [12, 16, 18, 22, 25, 27, 29, 34, 41, 48], msg: 'Histogram inserted' },
      waterfall: { L: ['Start', 'Sales', 'Costs', 'Tax', 'Total'], V: [120, 48, -32, -16, 120], msg: 'Waterfall bridge chart inserted' },
      combo: { L: ['Q1', 'Q2', 'Q3', 'Q4'], V: [80, 115, 95, 140], s2: [12, 24, 19, 31], sec2: '1', msg: 'Combo Bar + Line chart with 2nd Y-axis inserted' }
    };

    function insertChart(type) {
      const sl = q('#frame .slide');
      if (!sl || typeof addfx !== 'function') return null;
      const p = PRESETS[type] || PRESETS.scatter;
      const html = sfChart(type, p.L, p.V, 'width:620px;height:320px;flex:none', {});
      const wrap = `<div class="fx" style="left:170px;top:110px;width:620px;height:320px">${html}</div>`;
      addfx(wrap);
      const boxes = sl.querySelectorAll('.fx .chart');
      const c = boxes[boxes.length - 1];
      if (c) {
        if (p.s2) c.dataset.s2 = p.s2.join('|');
        if (p.sec2) c.dataset.sec2 = p.sec2;
        if (type === 'combo') c.dataset.sn = 'Revenue|Margin %';
        window.sfChartDraw(c);
        try { commit(); } catch (_) {}
      }
      if (window.sfToast) window.sfToast(p.msg);
      return c;
    }

    const t2 = q('#t2');
    const anchor = q('#aradar') || q('#afunnel') || (t2 && [...t2.querySelectorAll('button')].find((b) => /\+ Area|\+ Radar/i.test(b.textContent)));
    if (anchor) {
      [
        ['ascatter', '+ Scatter', () => insertChart('scatter')],
        ['abubble', '+ Bubble', () => insertChart('bubble')],
        ['ahist', '+ Histogram', () => insertChart('histogram')],
        ['awf', '+ Waterfall', () => insertChart('waterfall')],
        ['acombo', '+ Combo', () => insertChart('combo')]
      ].reverse().forEach(([id, label, fn]) => {
        if (q('#' + id)) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn';
        b.id = id;
        b.textContent = label;
        b.onclick = fn;
        anchor.after(b);
      });
    }

    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs && rb.tabs.Insert) {
        const tg = rb.tabs.Insert.find((g) => g[0] === 'Tables & charts');
        if (tg) {
          ['#ascatter', '#abubble', '#ahist', '#awf', '#acombo'].forEach((id) => {
            if (tg[1].indexOf(id) < 0) tg[1].push(id);
          });
          rb.render && rb.render();
        }
      }
    } catch (_) {}

    window.sfChartsPro = { insert: insertChart, histBins, fmtNum, PRESETS };
  } catch (err) {
    console.warn('sfChartsPro init:', err);
  }
})();
