;
/* Milestone 7: Office Compatibility Pro — External PPTX/POTX/PPSX OOXML Parser, ODP Import/Export, JPG/SVG/WebM Exports & Compatibility Warning Report */
(() => {
  try {
    if (window.sfOfficeInterop) return;
    const q = (s, r) => (r || document).querySelector(s);
    const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const toast = (m) => { try { if (window.sfToast) return window.sfToast(m); const st = q('#stat'); if (st) st.textContent = m; } catch (_) {} };
    const dlBlob = (blob, name) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    };
    const safeName = () => {
      try { if (typeof sfSafeName === 'function') return sfSafeName(deck.name); } catch (_) {}
      return String((deck && deck.name) || 'presentation').replace(/[^\w\-]+/g, '_');
    };
    const allTag = (node, local) => node ? [].filter.call(node.getElementsByTagName('*'), (n) => local === '*' || n.localName === local) : [];
    const firstTag = (node, local) => allTag(node, local)[0] || null;
    const parseXml = (str) => new DOMParser().parseFromString(str, 'application/xml');
    const normPath = (p) => {
      const out = [];
      String(p || '').split('/').forEach((s) => { if (s === '..') out.pop(); else if (s && s !== '.') out.push(s); });
      return out.join('/');
    };
    const u8ToB64 = (u) => {
      let s = '';
      for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
      return btoa(s);
    };

    // Bounded, Zip-bomb-safe async unzip using DecompressionStream
    async function safeUnzip(buf) {
      const MAX_ENTRIES = 4000, MAX_TOTAL = 120 * 1024 * 1024, MAX_ENTRY = 25 * 1024 * 1024;
      if (!buf || buf.byteLength < 22) throw new Error('File is empty or corrupted.');
      const v = new DataView(buf), u = new Uint8Array(buf), td = new TextDecoder();
      let e = buf.byteLength - 22;
      while (e >= Math.max(0, buf.byteLength - 66000) && v.getUint32(e, true) !== 0x06054b50) e--;
      if (e < 0 || v.getUint32(e, true) !== 0x06054b50) throw new Error('Not a valid ZIP/Office archive.');
      const n = v.getUint16(e + 10, true);
      if (n > MAX_ENTRIES) throw new Error('Archive exceeds entry safety limit (' + MAX_ENTRIES + ').');
      let p = v.getUint32(e + 16, true), totalOut = 0;
      const entries = {}, names = [];
      for (let i = 0; i < n && p + 46 <= buf.byteLength && v.getUint32(p, true) === 0x02014b50; i++) {
        const m = v.getUint16(p + 10, true);
        const cs = v.getUint32(p + 20, true);
        const us = v.getUint32(p + 24, true);
        const nl = v.getUint16(p + 28, true), xl = v.getUint16(p + 30, true), cl = v.getUint16(p + 32, true);
        const lo = v.getUint32(p + 42, true);
        const name = td.decode(u.subarray(p + 46, p + 46 + nl));
        p += 46 + nl + xl + cl;
        if (us > MAX_ENTRY) continue;
        totalOut += us;
        if (totalOut > MAX_TOTAL) throw new Error('Archive uncompressed size exceeds safety budget.');
        names.push(name);
        entries[name] = async () => {
          const dataOff = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
          const slice = u.subarray(dataOff, dataOff + cs);
          if (m === 0) return slice;
          if (!window.DecompressionStream) throw new Error('Browser DecompressionStream unavailable');
          const ab = await new Response(new Blob([slice]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
          return new Uint8Array(ab);
        };
      }
      const getText = async (k) => entries[k] ? td.decode(await entries[k]()) : null;
      return { entries, names, getText };
    }

    // Minimal Zip builder (Store method or delegate to sfZipBlob if exposed)
    const crcTable = (() => {
      const t = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        t[i] = c >>> 0;
      }
      return t;
    })();
    function crc32(u8) {
      let c = 0xffffffff;
      for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
      return (c ^ 0xffffffff) >>> 0;
    }
    function buildStoreZip(files) {
      const enc = new TextEncoder(), parts = [], central = [];
      let off = 0;
      files.forEach(([name, data]) => {
        const nb = enc.encode(name);
        const u8 = data instanceof Uint8Array ? data : (typeof data === 'string' ? enc.encode(data) : new Uint8Array(data));
        const crc = crc32(u8);
        const lh = new Uint8Array(30 + nb.length);
        const lv = new DataView(lh.buffer);
        lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(8, 0, true);
        lv.setUint32(14, crc, true); lv.setUint32(18, u8.length, true); lv.setUint32(22, u8.length, true);
        lv.setUint16(26, nb.length, true); lh.set(nb, 30);
        parts.push(lh, u8);
        const ch = new Uint8Array(46 + nb.length);
        const cv = new DataView(ch.buffer);
        cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true);
        cv.setUint32(16, crc, true); cv.setUint32(20, u8.length, true); cv.setUint32(24, u8.length, true);
        cv.setUint16(28, nb.length, true); cv.setUint32(42, off, true); ch.set(nb, 46);
        central.push(ch);
        off += lh.length + u8.length;
      });
      const cdLen = central.reduce((a, b) => a + b.length, 0);
      const eocd = new Uint8Array(22);
      const ev = new DataView(eocd.buffer);
      ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true);
      ev.setUint32(12, cdLen, true); ev.setUint32(16, off, true);
      return new Blob([...parts, ...central, eocd], { type: 'application/zip' });
    }

    // Compatibility Warnings Tracker & Modal
    let lastWarnings = [];
    function openCompatReport(warnings) {
      const list = warnings || lastWarnings;
      let dlg = q('#sf_compat_dlg');
      if (!dlg) {
        dlg = document.createElement('dialog');
        dlg.id = 'sf_compat_dlg';
        dlg.style.cssText = 'width:min(680px,95vw);max-height:82vh;padding:16px;border-radius:14px;border:1px solid var(--ul,#8885);background:var(--panel,#111827);color:inherit;overflow:auto';
        document.body.appendChild(dlg);
      }
      dlg.innerHTML =
        `<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--ul,#8883);padding-bottom:8px;margin-bottom:10px">` +
        `<b>Compatibility Report (${list.length} notice${list.length === 1 ? '' : 's'})</b>` +
        `<button type="button" class="btn p" id="sf_cmp_x">Close</button></div>` +
        (list.length
          ? '<p style="font-size:12.5px;opacity:.8">SlideBeta preserved editable geometry, rich text, tables, images, and charts. The items below could not be losslessly mapped:</p>' +
            list.map((w) => `<div style="border:1px solid var(--ul,#8884);border-radius:8px;padding:8px 10px;margin:6px 0;font-size:13px"><b>${esc(w.scope)}</b>: ${esc(w.msg)}</div>`).join('')
          : '<p style="opacity:.85">No compatibility warnings recorded from the last import or export.</p>');
      q('#sf_cmp_x', dlg).onclick = () => dlg.close();
      if (!dlg.open) dlg.showModal();
    }

    // Resolve OOXML colors (srgbClr + schemeClr)
    function parseThemeColors(themeXmlStr) {
      const map = { dk1: '#111827', lt1: '#ffffff', dk2: '#334155', lt2: '#f1f5f9', accent1: '#2d5bff', accent2: '#14b8a6', accent3: '#f59e0b', accent4: '#ef4444', accent5: '#8b5cf6', accent6: '#10b981', hlink: '#2563eb', folHlink: '#7c3aed', tx1: '#111827', bg1: '#ffffff', tx2: '#334155', bg2: '#f1f5f9' };
      if (!themeXmlStr) return map;
      const doc = parseXml(themeXmlStr);
      ['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'].forEach((k) => {
        const el = firstTag(doc, k);
        if (!el) return;
        const srgb = firstTag(el, 'srgbClr');
        const sys = firstTag(el, 'sysClr');
        const hex = srgb ? srgb.getAttribute('val') : (sys ? sys.getAttribute('lastClr') : null);
        if (hex && /^[0-9a-f]{6}$/i.test(hex)) map[k] = '#' + hex.toLowerCase();
      });
      map.tx1 = map.dk1; map.bg1 = map.lt1; map.tx2 = map.dk2; map.bg2 = map.lt2;
      return map;
    }

    function readFillColor(node, themeMap) {
      if (!node) return null;
      const srgb = firstTag(node, 'srgbClr');
      if (srgb && /^[0-9a-f]{6}$/i.test(srgb.getAttribute('val') || '')) {
        const alphaEl = firstTag(srgb, 'alpha');
        const hex = '#' + srgb.getAttribute('val');
        if (alphaEl) {
          const a = Math.round((parseInt(alphaEl.getAttribute('val'), 10) || 100000) / 1000) / 100;
          const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
          return `rgba(${r},${g},${b},${a})`;
        }
        return hex;
      }
      const sch = firstTag(node, 'schemeClr');
      if (sch) {
        const base = themeMap[sch.getAttribute('val')] || '#2d5bff';
        return base;
      }
      return null;
    }

    function parseChartXml(xmlStr, themeMap, xfrmStyle) {
      const doc = parseXml(xmlStr);
      const map = [
        ['barChart', (el) => { const d = firstTag(el, 'barDir'); return d && d.getAttribute('val') === 'bar' ? 'hbar' : 'bar'; }],
        ['lineChart', () => 'line'],
        ['areaChart', () => 'area'],
        ['pieChart', () => 'pie'],
        ['doughnutChart', () => 'donut'],
        ['radarChart', () => 'radar'],
        ['scatterChart', () => 'scatter'],
        ['bubbleChart', () => 'bubble'],
        ['stockChart', (el) => (allTag(el, 'ser').length > 2 ? 'stock' : 'line')]
      ];
      let ctype = 'bar', cNode = null;
      for (const [tag, fn] of map) {
        const hit = firstTag(doc, tag);
        if (hit) { cNode = hit; ctype = fn(hit); break; }
      }
      if (!cNode) return null;
      let sers = allTag(cNode, 'ser');
      if (!sers.length) return null;
      if (ctype === 'stock') { const [h, l, c] = sers.slice(-3); sers = [c, h, l]; } /* (open,) high, low, close -> close, high, low */
      const parsePts = (parentTag, node) => {
        const el = firstTag(node, parentTag);
        if (!el) return [];
        const out = []; /* a gap in the data keeps its place */
        allTag(el, 'pt').forEach((p) => { const i = +p.getAttribute('idx') || 0; if (i < 500 && out[i] == null) out[i] = (firstTag(p, 'v') || {}).textContent || ''; });
        return Array.from(out, (v) => v || '');
      };
      const firstCats = parsePts('cat', sers[0]);
      const xVals = ctype === 'scatter' || ctype === 'bubble' ? parsePts('xVal', sers[0]) : firstCats;
      const L = xVals.length ? xVals.slice(0, 40) : sers.map((_, i) => 'Item ' + (i + 1));
      const serData = sers.slice(0, 12).map((sr) => {
        const tag = ctype === 'scatter' || ctype === 'bubble' ? 'yVal' : 'val';
        return parsePts(tag, sr).map((v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; });
      });
      const V = serData[0] && serData[0].length ? serData[0].slice(0, 40) : [10, 20, 30];
      const finalL = L.length === V.length ? L : V.map((_, i) => L[i] || ('Item ' + (i + 1)));
      const titleText = allTag(firstTag(doc, 'title'), 't').map((t) => t.textContent).join('').trim();
      const chHtml = typeof sfChart === 'function' ? sfChart(ctype, finalL, V, 'width:100%;height:100%') : '';
      if (!chHtml) return null;
      const tmp = document.createElement('div');
      tmp.innerHTML = chHtml;
      const ch = tmp.firstElementChild;
      sfSK.forEach((k, i) => { const s = serData[i + 1]; if (s && s.length) ch.dataset[k] = finalL.map((_, j) => s[j] || 0).join('|'); });
      const gr = (firstTag(cNode, 'grouping') || { getAttribute() {} }).getAttribute('val');
      if (sers.length > 1 && /^(stacked|percentStacked)$/.test(gr || '')) ch.dataset.y = JSON.stringify({ mode: gr === 'stacked' ? 'stack' : 'pct' });
      if (titleText) ch.dataset.tt = titleText.slice(0, 48);
      if (window.sfChartDraw) sfChartDraw(ch);
      return `<div class="fx" style="${xfrmStyle}">${ch.outerHTML}</div>`;
    }

    // ---- PPTX / POTX / PPSX IMPORT (scripts/parity/import-pptx.js) ----
    async function importPptxExternal(file) {
      const r = await sfImport.pptx(file, { unzip: safeUnzip, xml: parseXml, chart: parseChartXml, theme: parseThemeColors('') });
      lastWarnings = r.warnings;
      if (r.warnings.length) setTimeout(() => openCompatReport(r.warnings), 120);
      return r;
    }

    // ---- ODP (OpenDocument Presentation) IMPORT & EXPORT ----
    async function importOdp(file) {
      const got = await sfOdp.read(await safeUnzip(await file.arrayBuffer()), {
        xml: parseXml, b64: u8ToB64, clean: (h) => (typeof sfClean === 'function' ? sfClean(h) : h),
        background: (h, v) => `<div class="s" data-lock="" data-nm="Background" style="position:absolute;inset:0;padding:0;background:${v}"></div>${h}`
      });
      const outSlides = got.slides, warnings = got.warnings;
      try { if (typeof hpush === 'function') hpush(); } catch (_) {}
      deck.slides.splice(cur + 1, 0, ...outSlides);
      if (deck.name === 'Untitled presentation') deck.name = file.name.replace(/\.odp$/i, '');
      if (window.sfDoc && sfDoc.ensureIds) sfDoc.ensureIds(deck);
      go(cur + 1);
      save();
      lastWarnings = warnings;
      toast(`Imported ${outSlides.length} slide(s) from ODP`);
      return { slides: outSlides.length, warnings };
    }

    async function exportOdp(only) {
      try { if (typeof commit === 'function') commit(); } catch (_) {}
      const files = await sfOdp.build(Array.isArray(only) ? only : (deck && deck.slides) || [], { plain });
      const blob = buildStoreZip(files);
      dlBlob(blob, safeName() + '.odp');
      toast('Exported OpenDocument (.odp)');
      return blob;
    }

    // ---- JPG, VECTOR SVG & WEBM VIDEO EXPORTS ----
    async function exportJpgZip(only) {
      if (typeof sfShot !== 'function') throw new Error('Renderer (sfShot) unavailable');
      const SL = Array.isArray(only) ? only : (deck && deck.slides) || [];
      const imgs = [];
      for (let i = 0; i < SL.length; i++) {
        const res = await sfShot(SL[i].h, SL[i].th || deck.theme, i, true, true);
        imgs.push([`slide-${String(i + 1).padStart(2, '0')}.jpg`, res.png]);
      }
      const blob = imgs.length === 1 ? new Blob([imgs[0][1]], { type: 'image/jpeg' }) : buildStoreZip(imgs);
      dlBlob(blob, imgs.length === 1 ? safeName() + '.jpg' : safeName() + '-jpgs.zip');
      toast(`Exported ${imgs.length} JPEG slide(s)`);
      return blob;
    }

    /* Draws the slide as real shapes and text lines, so it can be edited in Illustrator, Figma, Inkscape or PowerPoint. */
    function slideSvg(idx) {
      const s = deck.slides[idx], W = window.SFW || 960, H = window.SFH || 540;
      const host = document.createElement('div'), el = document.createElement('div');
      host.style.cssText = `position:fixed;left:-99999px;top:0;width:${W}px;height:${H}px;pointer-events:none`;
      el.className = 'slide'; if (s.th) el.dataset.th = s.th;
      el.innerHTML = plain(s.h || '') + (typeof ft === 'function' ? ft(idx) : '');
      host.appendChild(el); document.body.appendChild(host);
      const defs = [], out = [], n = (v) => +(+v).toFixed(2);
      const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const paint = (c) => { /* any CSS colour, including color-mix(), as hex + opacity */
        cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1);
        const d = cv.getImageData(0, 0, 1, 1).data; return { hex: '#' + [d[0], d[1], d[2]].map((x) => x.toString(16).padStart(2, '0')).join(''), a: n(d[3] / 255) };
      };
      const split = (t) => { const r = []; let d = 0, k = ''; for (const ch of t) { if (ch === '(') d++; if (ch === ')') d--; if (ch === ',' && !d) { r.push(k.trim()); k = ''; } else k += ch; } r.push(k.trim()); return r; };
      const fillOf = (c) => { const p = paint(c); return p.a ? `fill="${p.hex}"${p.a < 1 ? ` fill-opacity="${p.a}"` : ''}` : ''; };
      const gradient = (img, x, y, w, h) => {
        const m = /^(repeating-)?(linear|radial)-gradient\(([\s\S]*)\)$/.exec(img); if (!m || m[1]) return '';
        const a = split(m[3]), id = 'g' + (defs.length + 1); let ang = 180;
        if (m[2] === 'linear') { const g = /^(-?[\d.]+)deg$/.exec(a[0]), side = { 'to top': 0, 'to right': 90, 'to bottom': 180, 'to left': 270, 'to right bottom': 135, 'to bottom right': 135, 'to top right': 45, 'to right top': 45, 'to bottom left': 225, 'to top left': 315 }; if (g) { ang = +g[1]; a.shift(); } else if (a[0] in side) { ang = side[a[0]]; a.shift(); } }
        else if (!/^(#|rgb|hsl|color|[a-z]+(\s+[\d.]+(%|px))?$)/i.test(a[0]) || /\bat\b|circle|ellipse/.test(a[0])) a.shift();
        const R = ang * Math.PI / 180, len = Math.abs(w * Math.sin(R)) + Math.abs(h * Math.cos(R)), cx = x + w / 2, cy = y + h / 2, dx = Math.sin(R) * len / 2, dy = -Math.cos(R) * len / 2;
        const stops = a.map((t, i) => { const q = /^([\s\S]*?)(?:\s+(-?[\d.]+)(%|px))?$/.exec(t), p = paint(q[1]), at = q[2] == null ? i / Math.max(1, a.length - 1) * 100 : q[3] === 'px' ? q[2] / len * 100 : +q[2]; return `<stop offset="${n(at)}%" stop-color="${p.hex}"${p.a < 1 ? ` stop-opacity="${p.a}"` : ''}/>`; }).join('');
        defs.push(m[2] === 'linear' ? `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(cx - dx)}" y1="${n(cy - dy)}" x2="${n(cx + dx)}" y2="${n(cy + dy)}">${stops}</linearGradient>` : `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(cx)}" cy="${n(cy)}" r="${n(Math.hypot(w, h) / 2)}">${stops}</radialGradient>`);
        return `fill="url(#${id})"`;
      };
      try {
        const O = el.getBoundingClientRect(), font = (cs) => `font-family="${esc(cs.fontFamily)}" font-size="${n(parseFloat(cs.fontSize))}"${+cs.fontWeight >= 500 ? ` font-weight="${cs.fontWeight}"` : ''}${cs.fontStyle === 'italic' ? ' font-style="italic"' : ''}${cs.letterSpacing !== 'normal' ? ` letter-spacing="${n(parseFloat(cs.letterSpacing))}"` : ''}`;
        const line = (t, r, cs) => {
          if (!t.trim()) return; const p = paint(cs.webkitTextFillColor || cs.color), fs = parseFloat(cs.fontSize); if (!p.a) return;
          cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const m = cv.measureText('x'), up = m.fontBoundingBoxAscent || fs * .9, dn = m.fontBoundingBoxDescent || fs * .25;
          const deco = cs.textDecorationLine !== 'none' ? ` text-decoration="${cs.textDecorationLine}"` : '';
          out.push(`<text x="${n(r.left - O.left)}" y="${n(r.top - O.top + (r.height - up - dn) / 2 + up)}" ${font(cs)} fill="${p.hex}"${p.a < 1 ? ` fill-opacity="${p.a}"` : ''}${deco} xml:space="preserve">${esc(cs.textTransform === 'uppercase' ? t.toUpperCase() : t)}</text>`);
        };
        const text = (node, cs) => { /* one <text> per line as the browser wrapped it */
          const v = node.nodeValue, rg = document.createRange(); let from = 0, top = null, box = null;
          for (let i = 0; i < v.length; i++) { rg.setStart(node, i); rg.setEnd(node, i + 1); const r = rg.getClientRects()[0]; if (!r || !r.width) continue; if (top !== null && Math.abs(r.top - top) > r.height * .6) { line(v.slice(from, i).replace(/\s+/g, ' ').trimEnd(), box, cs); from = i; box = null; } top = r.top; if (!box) box = r; }
          if (box) line(v.slice(from).replace(/\s+/g, ' '), box, cs);
        };
        /* the part of a picture its frame or crop lets you see */
        const seen = (e, x, y, w, h) => { const f = e.closest('.fx'), q = f && getComputedStyle(f); if (q && /hidden|clip/.test(q.overflow)) { const r = f.getBoundingClientRect(), a = r.left - O.left, b = r.top - O.top, X = Math.max(x, a), Y = Math.max(y, b); return { x: X, y: Y, w: Math.max(0, Math.min(x + w, a + r.width) - X), h: Math.max(0, Math.min(y + h, b + r.height) - Y) }; } return { x, y, w, h }; };
        const walk = (e) => {
          const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || e.tagName === 'STYLE') return;
          const op = +cs.opacity, tf = e !== el && cs.transform !== 'none' ? cs.transform : '', keep = e.style.transform; let close = '';
          if (tf) { e.style.transform = 'none'; }
          const r = e.getBoundingClientRect(), x = r.left - O.left, y = r.top - O.top, w = r.width, h = r.height;
          if (tf || op < 1) { const o = cs.transformOrigin.split(' ').map(parseFloat), a = x + o[0], b = y + o[1], mx = new DOMMatrix(tf || undefined); out.push(`<g${op < 1 ? ` opacity="${n(op)}"` : ''}${tf ? ` transform="translate(${n(a)} ${n(b)}) matrix(${[mx.a, mx.b, mx.c, mx.d, mx.e, mx.f].map((z) => +z.toFixed(4)).join(' ')}) translate(${n(-a)} ${n(-b)})"` : ''}>`); close = '</g>'; }
          if (w > .5 && h > .5) {
            const rx = Math.min(cs.borderTopLeftRadius.includes('%') ? parseFloat(cs.borderTopLeftRadius) / 100 * Math.min(w, h) : parseFloat(cs.borderTopLeftRadius) || 0, w / 2, h / 2), shape = (f) => cs.borderTopLeftRadius === '50%' ? `<ellipse cx="${n(x + w / 2)}" cy="${n(y + h / 2)}" rx="${n(w / 2)}" ry="${n(h / 2)}" ${f}/>` : `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''} ${f}/>`;
            const clip = /^text$/.test(cs.webkitBackgroundClip || ''), solid = !clip && fillOf(cs.backgroundColor); if (solid) out.push(shape(solid));
            if (!clip && cs.backgroundImage !== 'none') split(cs.backgroundImage).reverse().forEach((im) => { const u = /^url\("?(.*?)"?\)$/.exec(im); if (u) out.push(`<image href="${esc(u[1])}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="xMidYMid ${cs.backgroundSize === 'contain' ? 'meet' : 'slice'}"/>`); else { const g = gradient(im, x, y, w, h); if (g) out.push(shape(g)); } });
            const bs = ['Top', 'Right', 'Bottom', 'Left'].map((k) => ({ w: parseFloat(cs[`border${k}Width`]), c: cs[`border${k}Color`], s: cs[`border${k}Style`] })), on = bs.map((b) => b.w && b.s !== 'none');
            if (on.every(Boolean) && bs.every((b) => b.c === bs[0].c && b.w === bs[0].w)) { const p = paint(bs[0].c), b = bs[0].w; if (p.a) out.push(cs.borderTopLeftRadius === '50%' ? `<ellipse cx="${n(x + w / 2)}" cy="${n(y + h / 2)}" rx="${n(w / 2 - b / 2)}" ry="${n(h / 2 - b / 2)}" fill="none" stroke="${p.hex}" stroke-opacity="${p.a}" stroke-width="${b}"/>` : `<rect x="${n(x + b / 2)}" y="${n(y + b / 2)}" width="${n(w - b)}" height="${n(h - b)}" rx="${n(rx)}" fill="none" stroke="${p.hex}" stroke-opacity="${p.a}" stroke-width="${b}"${bs[0].s === 'dashed' ? ` stroke-dasharray="${b * 3} ${b * 2}"` : ''}/>`); }
            else bs.forEach((b, i) => { if (!on[i]) return; const p = paint(b.c); if (!p.a) return; const q = [[x, y + b.w / 2, x + w, y + b.w / 2], [x + w - b.w / 2, y, x + w - b.w / 2, y + h], [x, y + h - b.w / 2, x + w, y + h - b.w / 2], [x + b.w / 2, y, x + b.w / 2, y + h]][i]; out.push(`<line x1="${n(q[0])}" y1="${n(q[1])}" x2="${n(q[2])}" y2="${n(q[3])}" stroke="${p.hex}" stroke-opacity="${p.a}" stroke-width="${b.w}"/>`); });
          }
          if (e.tagName === 'IMG') { const src = e.getAttribute('src'); if (src) { const id = 'c' + (defs.length + 1), rr = parseFloat(getComputedStyle(e.parentElement).borderTopLeftRadius) || parseFloat(cs.borderTopLeftRadius) || 0; const c = seen(e, x, y, w, h); defs.push(`<clipPath id="${id}"><rect x="${n(c.x)}" y="${n(c.y)}" width="${n(c.w)}" height="${n(c.h)}" rx="${n(rr)}"/></clipPath>`); out.push(`<image href="${esc(src)}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="${cs.objectFit === 'fill' ? 'none' : 'xMidYMid ' + (cs.objectFit === 'cover' ? 'slice' : 'meet')}" clip-path="url(#${id})"/>`); } }
          else if (e.tagName === 'svg' || e.tagName === 'SVG') {
            const c = e.cloneNode(true), A = [e, ...e.querySelectorAll('*')], B = [c, ...c.querySelectorAll('*')];
            A.forEach((a, i) => { const q = getComputedStyle(a), b = B[i]; if (i && a.tagName !== 'g') ['fill', 'stroke'].forEach((k) => { if (/^(none|url)/.test(q[k])) b.style[k] = q[k]; else { const p = paint(q[k]); b.style[k] = p.hex; if (p.a < 1) b.style[k + 'Opacity'] = p.a; } }); if (a.tagName === 'text' || a.tagName === 'tspan') { b.style.fontFamily = q.fontFamily; b.style.fontSize = q.fontSize; b.style.fontWeight = q.fontWeight; } });
            c.removeAttribute('style'); c.setAttribute('x', n(x)); c.setAttribute('y', n(y)); c.setAttribute('width', n(w)); c.setAttribute('height', n(h)); c.setAttribute('color', paint(cs.color).hex); out.push(new XMLSerializer().serializeToString(c).replace(' xmlns="http://www.w3.org/2000/svg"', ''));
          } else {
            if (e.tagName === 'LI' && cs.listStyleType !== 'none') { const ol = e.parentElement.tagName === 'OL', fs = parseFloat(cs.fontSize), mk = getComputedStyle(e, '::marker').color, p = paint(mk), lh = parseFloat(cs.lineHeight) || fs * 1.4; out.push(ol ? `<text x="${n(x - fs * .4)}" y="${n(y + lh / 2 + fs * .35)}" text-anchor="end" ${font(cs)} fill="${p.hex}">${[...e.parentElement.children].indexOf(e) + (e.parentElement.start || 1)}.</text>` : `<circle cx="${n(x - fs * .6)}" cy="${n(y + lh / 2)}" r="${n(fs * .15)}" fill="${p.hex}"/>`); }
            e.childNodes.forEach((c) => { if (c.nodeType === 3) { if (c.nodeValue.trim()) text(c, cs); } else if (c.nodeType === 1) walk(c); });
          }
          if (tf) e.style.transform = keep; if (close) out.push(close);
        };
        walk(el);
      } finally { host.remove(); }
      return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs.join('')}</defs>${out.join('\n')}</svg>`;
    }

    function exportVectorSvg(slideIdx) {
      const idx = typeof slideIdx === 'number' ? slideIdx : cur;
      if (!deck.slides[idx]) return null;
      try { commit(); } catch (_) {}
      const svg = slideSvg(idx);
      const blob = new Blob([svg], { type: 'image/svg+xml' });
      dlBlob(blob, `${safeName()}-slide-${idx + 1}.svg`);
      toast(`Saved slide ${idx + 1} as SVG`);
      return blob;
    }

    async function exportWebmVideo(opts) {
      opts = opts || {};
      if (typeof MediaRecorder !== 'function' || !HTMLCanvasElement.prototype.captureStream) {
        throw new Error('MediaRecorder/captureStream video encoding is unsupported in this browser environment.');
      }
      if (typeof sfShot !== 'function') throw new Error('sfShot unavailable');
      const SL = ((deck && deck.slides) || []).filter((x) => !x.hide);
      if (!SL.length) throw new Error('There are no visible slides to record.');
      const W = Math.round(opts.width || 1920), Hh = Math.round(W * (window.SFH || 540) / (window.SFW || 960) / 2) * 2;
      const secs = (s) => Math.max(0.3, Math.min(120, +opts.secPerSlide || (deck.useT && +s.dur) || +deck.auto || 5));
      const cv = document.createElement('canvas');
      cv.width = W; cv.height = Hh;
      const cx = cv.getContext('2d', { alpha: false });
      cx.imageSmoothingQuality = 'high';
      const mime = [W > 1920 ? 'video/mp4;codecs=avc1.640033' : 'video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
      const ext = /mp4/.test(mime) ? '.mp4' : '.webm';
      const load = async (i) => {
        const r = await sfShot(SL[i].h, SL[i].th || deck.theme, deck.slides.indexOf(SL[i]), true, true);
        const url = URL.createObjectURL(new Blob([r.png], { type: 'image/jpeg' }));
        const img = new Image();
        img.src = url;
        try { await img.decode(); } finally { URL.revokeObjectURL(url); }
        return img;
      };
      let img = await load(0);
      cx.drawImage(img, 0, 0, W, Hh);
      const chunks = [];
      const rec = new MediaRecorder(cv.captureStream(30), { mimeType: mime, videoBitsPerSecond: W > 1920 ? 28000000 : 8000000 });
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      const done = new Promise((res) => { rec.onstop = () => res(new Blob(chunks, { type: mime.split(';')[0] })); });
      const total = SL.reduce((n, s) => n + secs(s), 0), fade = 0.35;
      rec.start(500);
      toast('Recording ' + SL.length + ' slides, about ' + Math.ceil(total) + ' s. Keep this window open.');
      for (let i = 0; i < SL.length; i++) {
        const next = i + 1 < SL.length ? load(i + 1) : null, len = secs(SL[i]), t0 = performance.now();
        for (;;) { // redraw so the recorder always gets frames, even on a still slide
          const t = (performance.now() - t0) / 1000;
          if (t >= len) break;
          cx.globalAlpha = 1; cx.drawImage(img, 0, 0, W, Hh);
          await new Promise((r) => setTimeout(r, 33));
        }
        if (next) {
          const to = await next, f0 = performance.now();
          for (let k = 0; k < 1;) {
            k = Math.min(1, (performance.now() - f0) / 1000 / fade);
            cx.globalAlpha = 1; cx.drawImage(img, 0, 0, W, Hh);
            cx.globalAlpha = k; cx.drawImage(to, 0, 0, W, Hh);
            await new Promise((r) => setTimeout(r, 16));
          }
          img = to;
        }
      }
      rec.stop();
      const blob = await done;
      dlBlob(blob, safeName() + ext);
      toast('Exported presentation video (' + ext + ', ' + W + '\u00d7' + Hh + ')');
      return blob;
    }

    // ---- UNIFIED DISPATCHER + FILE INPUT & DROP INTERCEPTOR ----
    async function importFile(file) {
      if (!file) return null;
      const name = String(file.name || '').toLowerCase();
      if (/\.ppt$/i.test(name)) {
        const arr = new Uint8Array(await file.slice(0, 8).arrayBuffer());
        const isOle = arr[0] === 0xd0 && arr[1] === 0xcf && arr[2] === 0x11 && arr[3] === 0xe0;
        const msg = isOle
          ? 'Legacy binary .ppt (PowerPoint 97–2003 OLE2) is unsupported offline; please re-save as .pptx or .odp.'
          : 'Unrecognized .ppt binary container.';
        lastWarnings = [{ scope: file.name, msg }];
        openCompatReport(lastWarnings);
        return { slides: 0, warnings: lastWarnings };
      }
      if (/\.odp$/i.test(name)) return importOdp(file);
      if (/\.(pptx|potx|ppsx|pptm)$/i.test(name)) return importPptxExternal(file);
      if (/\.(png|jpe?g|webp|gif|svg)$/i.test(name)) {
        const reader = new FileReader();
        return new Promise((res) => {
          reader.onload = () => {
            try { if (typeof hpush === 'function') hpush(); } catch (_) {}
            deck.slides.splice(cur + 1, 0, { h: `<div class="fx" style="left:80px;top:60px;width:800px;height:420px;padding:0"><img src="${reader.result}" alt="${esc(file.name)}" style="width:100%;height:100%;object-fit:contain"></div>`, n: '' });
            go(cur + 1); save(); toast('Added image slide from ' + file.name);
            res({ slides: 1, warnings: [] });
          };
          reader.readAsDataURL(file);
        });
      }
      return null;
    }

    // Upgrade file inputs (#pimf, #sf_fi_pptx_import) & capture external office files before flat legacy importer
    ['#pimf', '#sf_fi_pptx_import'].forEach((sel) => {
      const inp = q(sel);
      if (inp) inp.accept = '.pptx,.potx,.ppsx,.pptm,.odp,.ppt,.png,.jpg,.jpeg,.svg,.webp';
    });

    async function hasSlideBetaCustomXml(file) {
      try {
        const z = await safeUnzip(await file.arrayBuffer());
        return z.names.some((n) => /^customXml\/slidebeta/i.test(n));
      } catch (_) { return false; }
    }

    addEventListener('change', async (e) => {
      const t = e.target;
      if (!t || t.tagName !== 'INPUT' || t.type !== 'file') return;
      const f = t.files && t.files[0];
      if (!f || !/\.(pptx|potx|ppsx|pptm|odp|ppt)$/i.test(f.name)) return;
      if (/\.pptx$/i.test(f.name) && await hasSlideBetaCustomXml(f)) return; // Hand off to lossless SlideBeta round-trip
      e.preventDefault();
      e.stopImmediatePropagation();
      t.value = '';
      try { await importFile(f); } catch (err) { toast('Import error: ' + err.message); }
    }, true);

    addEventListener('drop', async (e) => {
      const f = [...(e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files : [])].find((x) => /\.(pptx|potx|ppsx|pptm|odp|ppt)$/i.test(x.name));
      if (!f) return;
      if (/\.pptx$/i.test(f.name) && await hasSlideBetaCustomXml(f)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      try { await importFile(f); } catch (err) { toast('Import error: ' + err.message); }
    }, true);

    // Wire Export / Compat buttons into Ribbon File tab
    const expAnchor = q('#pptx');
    if (expAnchor && expAnchor.parentNode) {
      [
        ['sf_exp_odp', 'ODP (.odp)', () => exportOdp()],
        ['sf_exp_jpg', 'JPEG (.jpg)', () => exportJpgZip()],
        ['sf_exp_svg', 'Vector SVG (.svg)', () => exportVectorSvg()],
        ['sf_exp_vid', 'Video (1080p)', () => exportWebmVideo().catch((e) => toast(e.message))],
        ['sf_cmp_btn', 'Compat report', () => openCompatReport()]
      ].forEach(([id, txt, fn]) => {
        if (q('#' + id)) return;
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.id = id; b.textContent = txt; b.onclick = fn;
        expAnchor.after(b);
      });
    }
    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs && rb.tabs.File) {
        const eg = rb.tabs.File.find((g) => g[0] === 'Export');
        if (eg) ['#sf_exp_odp', '#sf_exp_jpg', '#sf_exp_svg', '#sf_exp_vid', '#sf_cmp_btn'].forEach((id) => { if (eg[1].indexOf(id) < 0) eg[1].push(id); });
        rb.render && rb.render();
      }
    } catch (_) {}

    window.sfOfficeInterop = {
      safeUnzip,
      buildStoreZip,
      importFile,
      importPptxExternal,
      importOdp,
      exportOdp,
      exportJpgZip,
      exportVectorSvg,
      slideSvg,
      exportWebmVideo,
      openCompatReport,
      getWarnings: () => lastWarnings.slice(),
      parseChartXml
    };
  } catch (err) {
    console.warn('sfOfficeInterop init:', err);
  }
})();
