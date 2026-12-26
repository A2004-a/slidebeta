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
        `<b>⚠ Compatibility Report (${list.length} notice${list.length === 1 ? '' : 's'})</b>` +
        `<button type="button" class="btn p" id="sf_cmp_x">Close</button></div>` +
        (list.length
          ? '<p style="font-size:12.5px;opacity:.8">SlideBeta preserved editable geometry, rich text, tables, images, and charts. The items below could not be losslessly mapped:</p>' +
            list.map((w) => `<div style="border:1px solid var(--ul,#8884);border-radius:8px;padding:8px 10px;margin:6px 0;font-size:13px"><b>${esc(w.scope)}</b>: ${esc(w.msg)}</div>`).join('')
          : '<p style="opacity:.85">✓ No compatibility warnings recorded from the last import or export.</p>');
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

    function readFillCss(spPr, themeMap) {
      if (!spPr) return '';
      if (firstTag(spPr, 'noFill') && !firstTag(spPr, 'solidFill') && !firstTag(spPr, 'gradFill')) return 'background:transparent;';
      const grad = firstTag(spPr, 'gradFill');
      if (grad) {
        const stops = allTag(grad, 'gs').map((gs) => {
          const pos = Math.round((parseInt(gs.getAttribute('pos'), 10) || 0) / 1000);
          const c = readFillColor(gs, themeMap) || '#2d5bff';
          return `${c} ${pos}%`;
        });
        if (stops.length >= 2) {
          const lin = firstTag(grad, 'lin');
          const ang = lin ? Math.round(((parseInt(lin.getAttribute('ang'), 10) || 0) / 60000 + 90) % 360) : 135;
          return `background:linear-gradient(${ang}deg,${stops.join(',')});`;
        }
      }
      const sol = firstTag(spPr, 'solidFill');
      if (sol) {
        const c = readFillColor(sol, themeMap);
        if (c) return `background:${c};`;
      }
      return '';
    }

    const SHAPE_PRST = {
      roundRect: 'border-radius:14px;',
      ellipse: 'border-radius:50%;',
      triangle: 'clip-path:polygon(50% 0%,100% 100%,0% 100%);',
      rtTriangle: 'clip-path:polygon(0% 0%,0% 100%,100% 100%);',
      diamond: 'clip-path:polygon(50% 0%,100% 50%,50% 100%,0% 50%);',
      pentagon: 'clip-path:polygon(50% 0%,100% 38%,82% 100%,18% 100%,0% 38%);',
      hexagon: 'clip-path:polygon(25% 0%,75% 0%,100% 50%,75% 100%,25% 100%,0% 50%);',
      star5: 'clip-path:polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);',
      rightArrow: 'clip-path:polygon(0% 25%,60% 25%,60% 0%,100% 50%,60% 100%,60% 75%,0% 75%);',
      leftArrow: 'clip-path:polygon(40% 0%,40% 25%,100% 25%,100% 75%,40% 75%,40% 100%,0% 50%);'
    };

    const TRANS_MAP = { fade: 'fd', push: 'psh', wipe: 'wp', split: 'spl', reveal: 'rev', uncover: 'uncv', cover: 'cov', flash: 'flsh', zoom: 'zm' };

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
        ['bubbleChart', () => 'bubble']
      ];
      let ctype = 'bar', cNode = null;
      for (const [tag, fn] of map) {
        const hit = firstTag(doc, tag);
        if (hit) { cNode = hit; ctype = fn(hit); break; }
      }
      if (!cNode) return null;
      const sers = allTag(cNode, 'ser');
      if (!sers.length) return null;
      const parsePts = (parentTag, node) => {
        const el = firstTag(node, parentTag);
        if (!el) return [];
        const pts = allTag(el, 'pt').sort((a, b) => (+a.getAttribute('idx') || 0) - (+b.getAttribute('idx') || 0));
        return pts.map((p) => (firstTag(p, 'v') || {}).textContent || '');
      };
      const firstCats = parsePts('cat', sers[0]);
      const xVals = ctype === 'scatter' || ctype === 'bubble' ? parsePts('xVal', sers[0]) : firstCats;
      const L = xVals.length ? xVals.slice(0, 12) : sers.map((_, i) => 'Item ' + (i + 1));
      const serData = sers.slice(0, 3).map((sr) => {
        const tag = ctype === 'scatter' || ctype === 'bubble' ? 'yVal' : 'val';
        return parsePts(tag, sr).map((v) => { const n = parseFloat(v); return isFinite(n) ? n : 0; });
      });
      const V = serData[0] && serData[0].length ? serData[0].slice(0, 12) : [10, 20, 30];
      const finalL = L.length === V.length ? L : V.map((_, i) => L[i] || ('Item ' + (i + 1)));
      const titleText = allTag(firstTag(doc, 'title'), 't').map((t) => t.textContent).join('').trim();
      const chHtml = typeof sfChart === 'function' ? sfChart(ctype, finalL, V, 'width:100%;height:100%') : '';
      if (!chHtml) return null;
      const tmp = document.createElement('div');
      tmp.innerHTML = chHtml;
      const ch = tmp.firstElementChild;
      if (serData[1] && serData[1].length) ch.dataset.s2 = serData[1].slice(0, finalL.length).join('|');
      if (serData[2] && serData[2].length) ch.dataset.s3 = serData[2].slice(0, finalL.length).join('|');
      if (titleText) ch.dataset.tt = titleText.slice(0, 48);
      if (window.sfChartDraw) sfChartDraw(ch);
      return `<div class="fx" style="${xfrmStyle}">${ch.outerHTML}</div>`;
    }

    // ---- EXTERNAL PPTX / POTX / PPSX IMPORTER ----
    async function importPptxExternal(file) {
      const buf = await file.arrayBuffer();
      const z = await safeUnzip(buf);
      const warnings = [];
      if (z.entries['ppt/vbaProject.bin']) {
        warnings.push({ scope: 'Security', msg: 'Embedded VBA macro project (ppt/vbaProject.bin) was ignored and never executed.' });
      }
      const relsOf = async (path) => {
        const dir = path.replace(/[^/]+$/, '');
        const relText = await z.getText(dir + '_rels/' + path.replace(/^.*\//, '') + '.rels');
        const map = {};
        if (relText) {
          allTag(parseXml(relText), 'Relationship').forEach((r) => {
            const target = r.getAttribute('Target') || '';
            map[r.getAttribute('Id')] = {
              t: target.startsWith('/') ? target.slice(1) : normPath(dir + target),
              y: r.getAttribute('Type') || ''
            };
          });
        }
        return map;
      };
      const presXml = await z.getText('ppt/presentation.xml');
      if (!presXml) throw new Error('Invalid presentation: missing ppt/presentation.xml');
      const presDoc = parseXml(presXml);
      const prRels = await relsOf('ppt/presentation.xml');
      const sldSz = firstTag(presDoc, 'sldSz');
      const swEmu = sldSz ? (+sldSz.getAttribute('cx') || 12192000) : 12192000;
      const shEmu = sldSz ? (+sldSz.getAttribute('cy') || 6858000) : 6858000;
      const kx = 960 / swEmu, ky = 540 / shEmu;

      const themeEntry = Object.values(prRels).find((r) => /theme$/.test(r.y)) || (z.entries['ppt/theme/theme1.xml'] ? { t: 'ppt/theme/theme1.xml' } : null);
      const themeMap = parseThemeColors(themeEntry ? await z.getText(themeEntry.t) : '');

      const sldFiles = allTag(presDoc, 'sldId').map((s) => prRels[s.getAttribute('r:id')]).filter(Boolean).map((r) => r.t);
      if (!sldFiles.length) throw new Error('No slides found inside archive.');

      const outSlides = [];
      for (let i = 0; i < sldFiles.length; i++) {
        const sXml = await z.getText(sldFiles[i]);
        if (!sXml) continue;
        const doc = parseXml(sXml);
        if (doc.querySelector('parsererror')) {
          warnings.push({ scope: `Slide ${i + 1}`, msg: 'Malformed OOXML slide markup detected; recovered available elements safely.' });
        }
        const rl = await relsOf(sldFiles[i]);
        const cSld = firstTag(doc, 'cSld');
        const bgEl = cSld ? firstTag(cSld, 'bg') : null;
        const bgCss = bgEl ? readFillCss(firstTag(bgEl, 'bgPr') || bgEl, themeMap) : '';
        const spTree = cSld ? firstTag(cSld, 'spTree') : null;
        let parts = [];

        const transEl = firstTag(doc, 'transition');
        let trCode = '';
        if (transEl) {
          for (const ch of transEl.children || []) {
            if (TRANS_MAP[ch.localName]) { trCode = TRANS_MAP[ch.localName]; break; }
          }
        }

        const xfrmOf = (el, fallbackTop) => {
          const xf = firstTag(el, 'xfrm');
          const off = xf ? firstTag(xf, 'off') : null;
          const ext = xf ? firstTag(xf, 'ext') : null;
          const x = off ? Math.round((+off.getAttribute('x') || 0) * kx) : 60;
          const y = off ? Math.round((+off.getAttribute('y') || 0) * ky) : fallbackTop;
          const w = ext ? Math.max(24, Math.round((+ext.getAttribute('cx') || swEmu * 0.4) * kx)) : 840;
          const h = ext ? Math.max(20, Math.round((+ext.getAttribute('cy') || shEmu * 0.12) * ky)) : 80;
          const rot = xf && xf.getAttribute('rot') ? Math.round(+xf.getAttribute('rot') / 60000) : 0;
          return { x, y, w, h, rot, css: `left:${x}px;top:${y}px;width:${w}px;min-height:${h}px;${rot ? `transform:rotate(${rot}deg);` : ''}` };
        };

        const children = spTree ? [...spTree.children] : [];
        let fbTop = 48;
        for (const el of children) {
          const ln = el.localName;
          if (ln === 'sp') {
            const ph = firstTag(el, 'ph'), phType = (ph && ph.getAttribute('type')) || '';
            if (/^(sldNum|ftr|dt|hdr)$/.test(phType)) continue;
            const g = xfrmOf(el, fbTop);
            fbTop += 70;
            const spPr = firstTag(el, 'spPr');
            const prst = firstTag(spPr, 'prstGeom');
            const prstName = prst ? prst.getAttribute('prst') : '';
            if (firstTag(spPr, 'custGeom')) warnings.push({ scope: `Slide ${i + 1}`, msg: 'Freeform <a:custGeom> shape simplified to rectangular box.' });
            const fillCss = readFillCss(spPr, themeMap);
            const lnEl = firstTag(spPr, 'ln');
            const lnW = lnEl ? Math.max(1, Math.round((+lnEl.getAttribute('w') || 12700) / 12700)) : 0;
            const lnCol = lnEl ? readFillColor(firstTag(lnEl, 'solidFill'), themeMap) : null;
            const borderCss = lnW && lnCol ? `border:${lnW}px solid ${lnCol};box-sizing:border-box;` : '';
            const shapeCss = SHAPE_PRST[prstName] || '';
            const paras = allTag(el, 'p').map((p) => {
              const pPr = firstTag(p, 'pPr');
              const algn = pPr ? ({ ctr: 'center', r: 'right', just: 'justify' }[pPr.getAttribute('algn')] || '') : '';
              const runs = allTag(p, 'r').map((r) => {
                const rPr = firstTag(r, 'rPr');
                const tEl = firstTag(r, 't');
                const txt = tEl ? tEl.textContent : '';
                if (!txt) return '';
                let rs = '';
                if (rPr) {
                  const sz = +rPr.getAttribute('sz');
                  if (sz > 0) rs += `font-size:${Math.round(sz / 75)}px;`;
                  if (rPr.getAttribute('b') === '1') rs += 'font-weight:700;';
                  if (rPr.getAttribute('i') === '1') rs += 'font-style:italic;';
                  if (rPr.getAttribute('u') && rPr.getAttribute('u') !== 'none') rs += 'text-decoration:underline;';
                  const rc = readFillColor(rPr, themeMap);
                  if (rc) rs += `color:${rc};`;
                }
                const hl = firstTag(rPr, 'hlinkClick');
                const hlRel = hl && rl[hl.getAttribute('r:id')];
                const span = rs ? `<span style="${rs}">${esc(txt)}</span>` : esc(txt);
                return hlRel && /^https?:\/\//i.test(hlRel.t) ? `<a href="${esc(hlRel.t)}" target="_blank" rel="noopener noreferrer">${span}</a>` : span;
              }).join('');
              const plainT = runs || allTag(p, 't').map((t) => esc(t.textContent)).join('');
              if (!plainT) return '';
              const tag = /title/i.test(phType) ? (phType === 'ctrTitle' ? 'h1' : 'h2') : 'p';
              return `<${tag} contenteditable="true" style="${algn ? 'text-align:' + algn + ';' : ''}margin:0 0 6px">${plainT}</${tag}>`;
            }).filter(Boolean).join('');
            if (paras || fillCss || borderCss || shapeCss) {
              parts.push(`<div class="fx" style="${g.css}${fillCss}${borderCss}${shapeCss}padding:8px">${paras || '<p contenteditable="true"></p>'}</div>`);
            }
          } else if (ln === 'pic') {
            const g = xfrmOf(el, fbTop);
            const blip = firstTag(el, 'blip'), rel = blip && rl[blip.getAttribute('r:embed')];
            if (rel && z.entries[rel.t]) {
              const ext = ((rel.t.match(/\.(\w+)$/) || [])[1] || '').toLowerCase();
              const mime = { png: 'png', jpg: 'jpeg', jpeg: 'jpeg', gif: 'gif', webp: 'webp', svg: 'svg+xml' }[ext];
              if (!mime) {
                warnings.push({ scope: `Slide ${i + 1}`, msg: `Unsupported embedded image format (.${ext}) skipped.` });
              } else {
                const bytes = await z.entries[rel.t]();
                if (bytes.length > 3.5e6) {
                  warnings.push({ scope: `Slide ${i + 1}`, msg: `Oversized image ${rel.t} (>3.5MB) skipped.` });
                } else {
                  const url = `data:image/${mime};base64,${u8ToB64(bytes)}`;
                  parts.push(`<div class="fx" style="${g.css}width:${g.w}px;height:${g.h}px;padding:0;overflow:hidden"><img src="${url}" alt="Imported image" style="width:100%;height:100%;object-fit:contain;display:block"></div>`);
                }
              }
            }
          } else if (ln === 'graphicFrame') {
            const g = xfrmOf(el, fbTop);
            const gd = firstTag(el, 'graphicData');
            const uri = (gd && gd.getAttribute('uri')) || '';
            const tbl = firstTag(el, 'tbl');
            if (tbl) {
              const rowsHtml = allTag(tbl, 'tr').map((tr, ri) => {
                const cells = allTag(tr, 'tc').map((tc) => {
                  const txt = allTag(tc, 't').map((t) => t.textContent).join(' ').trim();
                  const bg = readFillColor(firstTag(tc, 'tcPr'), themeMap);
                  const cs = tc.getAttribute('gridSpan');
                  const tag = ri === 0 ? 'th' : 'td';
                  return `<${tag}${cs ? ` colspan="${cs}"` : ''} contenteditable="true" style="${bg ? `background:${bg};` : ''}">${esc(txt || '')}</${tag}>`;
                }).join('');
                return `<tr>${cells}</tr>`;
              }).join('');
              parts.push(`<div class="fx" style="${g.css}width:${g.w}px"><table class="tbl" data-t6s="ac" data-t6o="hr">${rowsHtml}</table></div>`);
            } else if (/chart/.test(uri) || firstTag(el, 'chart')) {
              const cRef = firstTag(el, 'chart');
              const cRel = cRef && rl[cRef.getAttribute('r:id')];
              const cXml = cRel ? await z.getText(cRel.t) : null;
              const chartBox = cXml ? parseChartXml(cXml, themeMap, g.css + `width:${g.w}px;height:${g.h}px;`) : null;
              if (chartBox) parts.push(chartBox);
              else warnings.push({ scope: `Slide ${i + 1}`, msg: 'Complex or unsupported OOXML chart could not be converted.' });
            } else if (/diagram/.test(uri)) {
              warnings.push({ scope: `Slide ${i + 1}`, msg: 'PowerPoint SmartArt diagram could not be converted to native SmartArt XML; inspect layout.' });
            } else {
              warnings.push({ scope: `Slide ${i + 1}`, msg: `Embedded OLE/graphic object (${uri.split('/').pop() || 'unknown'}) skipped.` });
            }
          } else if (ln === 'grpSp') {
            warnings.push({ scope: `Slide ${i + 1}`, msg: 'Grouped shape (<p:grpSp>) flattened: consider ungrouping before export for full fidelity.' });
            const subTxt = allTag(el, 't').map((t) => t.textContent).join(' ').trim();
            if (subTxt) parts.push(`<div class="fx" style="left:80px;top:${fbTop}px;width:720px"><p contenteditable="true">${esc(subTxt)}</p></div>`);
          }
        }

        let notes = '';
        const nr = Object.values(rl).find((r) => /notesSlide$/.test(r.y));
        if (nr) {
          const nt = await z.getText(nr.t);
          if (nt) {
            notes = allTag(parseXml(nt), 'sp').filter((s) => {
              const ph = firstTag(s, 'ph');
              return ph && ph.getAttribute('type') === 'body';
            }).map((s) => allTag(s, 'p').map((p) => allTag(p, 't').map((t) => t.textContent).join('')).join('\n')).join('\n').trim();
          }
        }

        const cleanHtml = typeof sfClean === 'function' ? sfClean(parts.join('')) : parts.join('');
        const slideObj = { h: cleanHtml || '<div class="fx" style="left:60px;top:60px;width:840px"><p contenteditable="true"></p></div>', n: notes };
        if (bgCss) slideObj.bg = bgCss.replace(/background:/, 'background:');
        if (trCode) slideObj.tr = trCode;
        outSlides.push(slideObj);
      }

      if (!outSlides.length) throw new Error('No slides could be extracted.');
      try { if (typeof hpush === 'function') hpush(); } catch (_) {}
      const fresh = deck.name === 'Untitled presentation';
      deck.slides.splice(cur + 1, 0, ...outSlides);
      if (fresh) deck.name = file.name.replace(/\.(pptx|potx|ppsx)$/i, '');
      if (window.sfDoc && sfDoc.ensureIds) sfDoc.ensureIds(deck);
      go(cur + 1);
      save();
      lastWarnings = warnings;
      toast(`Imported ${outSlides.length} editable slide(s) from ${file.name}` + (warnings.length ? ` (${warnings.length} compatibility notice${warnings.length > 1 ? 's' : ''})` : ''));
      if (warnings.length) setTimeout(() => openCompatReport(warnings), 120);
      return { slides: outSlides.length, warnings };
    }

    // ---- ODP (OpenDocument Presentation) IMPORT & EXPORT ----
    const cmToPx = (val) => {
      const s = String(val || '').trim();
      const num = parseFloat(s);
      if (!isFinite(num)) return 60;
      if (/cm$/i.test(s)) return Math.round(num * (96 / 2.54) * (960 / 1058));
      if (/in$/i.test(s)) return Math.round(num * 96 * (960 / 1100));
      return Math.round(num);
    };

    async function importOdp(file) {
      const z = await safeUnzip(await file.arrayBuffer());
      const contentXml = await z.getText('content.xml');
      if (!contentXml) throw new Error('Invalid .odp file: missing content.xml');
      const doc = parseXml(contentXml);
      const pages = allTag(doc, 'page');
      if (!pages.length) throw new Error('No draw:page slides found inside .odp');
      const outSlides = [];
      const warnings = [];
      for (let i = 0; i < pages.length; i++) {
        const pg = pages[i], parts = [];
        let fbTop = 50;
        for (const el of allTag(pg, '*')) {
          if (el.localName === 'frame' && el.parentElement === pg) {
            const x = cmToPx(el.getAttribute('svg:x') || '2cm');
            const y = el.hasAttribute('svg:y') ? cmToPx(el.getAttribute('svg:y')) : (fbTop += 70);
            const w = cmToPx(el.getAttribute('svg:width') || '22cm');
            const h = cmToPx(el.getAttribute('svg:height') || '3cm');
            const tb = firstTag(el, 'text-box');
            const im = firstTag(el, 'image');
            const tbl = firstTag(el, 'table');
            if (tb) {
              const pClass = (el.getAttribute('presentation:class') || '').toLowerCase();
              const tag = /title/.test(pClass) ? 'h2' : 'p';
              const ps = allTag(tb, 'p').map((p) => `<${tag} contenteditable="true">${esc(p.textContent.trim())}</${tag}>`).filter((x) => !/<\/(h2|p)>$/.test(x) || x.length > 9).join('');
              if (ps) parts.push(`<div class="fx" style="left:${x}px;top:${y}px;width:${Math.max(100, w)}px">${ps}</div>`);
            } else if (tbl) {
              const rows = allTag(tbl, 'table-row').map((tr, ri) => '<tr>' + allTag(tr, 'table-cell').map((tc) => `<${ri ? 'td' : 'th'} contenteditable="true">${esc(tc.textContent.trim())}</${ri ? 'td' : 'th'}>`).join('') + '</tr>').join('');
              parts.push(`<div class="fx" style="left:${x}px;top:${y}px;width:${Math.max(160, w)}px"><table class="tbl" data-t6s="ac" data-t6o="hr">${rows}</table></div>`);
            } else if (im) {
              const href = im.getAttribute('xlink:href') || '';
              const entry = z.entries[href] || z.entries[href.replace(/^\//, '')];
              if (entry) {
                const bytes = await entry();
                const ext = ((href.match(/\.(\w+)$/) || [])[1] || 'png').toLowerCase();
                const mt = ext === 'jpg' ? 'jpeg' : ext;
                parts.push(`<div class="fx" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:0"><img src="data:image/${mt};base64,${u8ToB64(bytes)}" alt="ODP image" style="width:100%;height:100%;object-fit:contain"></div>`);
              }
            }
          }
        }
        let notes = '';
        const np = firstTag(pg, 'notes');
        if (np) notes = allTag(np, 'p').map((p) => p.textContent.trim()).filter(Boolean).join('\n');
        const cleanHtml = typeof sfClean === 'function' ? sfClean(parts.join('')) : parts.join('');
        outSlides.push({ h: cleanHtml || '<div class="fx" style="left:60px;top:60px;width:840px"><p contenteditable="true"></p></div>', n: notes });
      }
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
      const SL = Array.isArray(only) ? only : (deck && deck.slides) || [];
      const enc = new TextEncoder();
      const pxToCm = (px) => ((+px || 0) * (28 / 960)).toFixed(2) + 'cm';
      const files = [];
      const mediaList = [];
      let imgIdx = 0;

      const pagesXml = SL.map((s, si) => {
        const tmp = document.createElement('div');
        tmp.innerHTML = typeof plain === 'function' ? plain(s.h || '') : (s.h || '');
        const frames = [];
        const boxes = tmp.querySelectorAll('.fx, h1, h2, p, ul, table, img');
        const seen = new Set();
        boxes.forEach((el) => {
          if (seen.has(el) || (el.closest('.fx') && el !== el.closest('.fx'))) return;
          seen.add(el);
          const x = pxToCm(parseFloat(el.style.left) || 40);
          const y = pxToCm(parseFloat(el.style.top) || 40);
          const w = pxToCm(parseFloat(el.style.width) || 820);
          const h = pxToCm(parseFloat(el.style.height) || 100);
          const im = el.tagName === 'IMG' ? el : el.querySelector('img');
          const tbl = el.tagName === 'TABLE' ? el : el.querySelector('table');
          if (tbl) {
            const rows = [].map.call(tbl.rows, (tr) => '<table:table-row>' + [].map.call(tr.cells, (td) => `<table:table-cell office:value-type="string"><text:p>${esc(td.textContent.trim())}</text:p></table:table-cell>`).join('') + '</table:table-row>').join('');
            frames.push(`<draw:frame svg:x="${x}" svg:y="${y}" svg:width="${w}" svg:height="${h}"><table:table>${rows}</table:table></draw:frame>`);
          } else if (im && /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(im.getAttribute('src') || '')) {
            const src = im.getAttribute('src');
            const ext = (src.match(/^data:image\/(\w+)/i) || [])[1] || 'png';
            const fn = `Pictures/img${++imgIdx}.${ext === 'jpeg' ? 'jpg' : ext}`;
            const bin = atob(src.split(',')[1]);
            const u8 = new Uint8Array(bin.length);
            for (let k = 0; k < bin.length; k++) u8[k] = bin.charCodeAt(k);
            mediaList.push([fn, u8, ext === 'jpeg' ? 'image/jpeg' : 'image/' + ext]);
            frames.push(`<draw:frame svg:x="${x}" svg:y="${y}" svg:width="${w}" svg:height="${h}"><draw:image xlink:href="${fn}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/></draw:frame>`);
          } else {
            const paras = el.querySelectorAll('h1,h2,h3,p,li');
            const lines = paras.length ? [].map.call(paras, (p) => `<text:p>${esc(p.textContent.trim())}</text:p>`).join('') : `<text:p>${esc((el.textContent || '').trim())}</text:p>`;
            frames.push(`<draw:frame svg:x="${x}" svg:y="${y}" svg:width="${w}" svg:height="${h}"><draw:text-box>${lines}</draw:text-box></draw:frame>`);
          }
        });
        const notesXml = s.n ? `<presentation:notes><draw:frame svg:x="2cm" svg:y="15cm" svg:width="17cm" svg:height="8cm"><draw:text-box><text:p>${esc(s.n)}</text:p></draw:text-box></draw:frame></presentation:notes>` : '';
        return `<draw:page draw:name="page${si + 1}" draw:master-page-name="Default">${frames.join('')}${notesXml}</draw:page>`;
      }).join('');

      const stylesXml = `<?xml version="1.0" encoding="UTF-8"?><office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0"><office:styles/><office:automatic-styles><style:page-layout style:name="PM1"><style:page-layout-properties fo:page-width="28cm" fo:page-height="15.75cm" style:print-orientation="landscape"/></style:page-layout></office:automatic-styles><office:master-styles><style:master-page style:name="Default" style:page-layout-name="PM1"/></office:master-styles></office:document-styles>`;
      const contentXml = `<?xml version="1.0" encoding="UTF-8"?><office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink" office:version="1.2"><office:body><office:presentation>${pagesXml}</office:presentation></office:body></office:document-content>`;
      const metaXml = `<?xml version="1.0" encoding="UTF-8"?><office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><office:meta><dc:title>${esc((deck && deck.name) || 'Presentation')}</dc:title></office:meta></office:document-meta>`;
      const manifestXml = `<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.presentation"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="meta.xml" manifest:media-type="text/xml"/>${mediaList.map(([p, , mt]) => `<manifest:file-entry manifest:full-path="${p}" manifest:media-type="${mt}"/>`).join('')}</manifest:manifest>`;

      files.push(['mimetype', enc.encode('application/vnd.oasis.opendocument.presentation')]);
      files.push(['META-INF/manifest.xml', enc.encode(manifestXml)]);
      files.push(['styles.xml', enc.encode(stylesXml)]);
      files.push(['content.xml', enc.encode(contentXml)]);
      files.push(['meta.xml', enc.encode(metaXml)]);
      mediaList.forEach(([p, u8]) => files.push([p, u8]));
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

    function exportVectorSvg(slideIdx) {
      const idx = typeof slideIdx === 'number' ? slideIdx : (typeof cur === 'number' ? cur : 0);
      const s = deck && deck.slides && deck.slides[idx];
      if (!s) return null;
      const host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';
      const el = document.createElement('div');
      el.className = 'slide';
      el.dataset.th = s.th || deck.theme || '';
      if (s.bg) el.style.cssText = s.bg;
      el.innerHTML = typeof plain === 'function' ? plain(s.h || '') : (s.h || '');
      host.appendChild(el);
      document.body.appendChild(host);
      let svgBody = '';
      try {
        const R0 = el.getBoundingClientRect();
        const scs = getComputedStyle(el);
        const bgCol = scs.backgroundColor && !/rgba\(.*,\s*0\)/.test(scs.backgroundColor) ? scs.backgroundColor : '#ffffff';
        svgBody += `<rect width="960" height="540" fill="${esc(bgCol)}"/>`;
        el.querySelectorAll('.fx, h1, h2, h3, p, ul, img, .chart').forEach((node) => {
          if (node.closest('.chart') && !node.classList.contains('chart')) return;
          const r = node.getBoundingClientRect();
          if (r.width < 2 || r.height < 2) return;
          const x = Math.round(r.left - R0.left), y = Math.round(r.top - R0.top), w = Math.round(r.width), h = Math.round(r.height);
          const cs = getComputedStyle(node);
          if (node.classList.contains('chart') && node.querySelector('svg')) {
            const csvg = node.querySelector('svg');
            svgBody += `<g transform="translate(${x},${y}) scale(${(w / 480).toFixed(3)},${(h / 280).toFixed(3)})" color="${esc(cs.color)}">${csvg.innerHTML}</g>`;
          } else if (node.tagName === 'IMG' && node.getAttribute('src')) {
            svgBody += `<image href="${esc(node.getAttribute('src'))}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
          } else if (node.classList.contains('fx')) {
            const bg = cs.backgroundColor;
            if (bg && !/rgba\(.*,\s*0\)/.test(bg) && bg !== 'transparent') {
              const rx = parseFloat(cs.borderRadius) || 0;
              svgBody += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${esc(bg)}"/>`;
            }
          } else {
            const text = (node.innerText || node.textContent || '').trim();
            if (text) {
              const fs = parseFloat(cs.fontSize) || 18;
              svgBody += `<text x="${x + 4}" y="${y + Math.round(fs * 0.9)}" fill="${esc(cs.color || '#111')}" font-family="system-ui, sans-serif" font-size="${fs}" font-weight="${cs.fontWeight}">${esc(text.slice(0, 220))}</text>`;
            }
          }
        });
      } finally {
        host.remove();
      }
      const out = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">\n${svgBody}\n</svg>`;
      const blob = new Blob([out], { type: 'image/svg+xml' });
      dlBlob(blob, `${safeName()}-slide-${idx + 1}.svg`);
      toast(`Exported vector SVG for Slide ${idx + 1}`);
      return blob;
    }

    async function exportWebmVideo(opts) {
      opts = opts || {};
      if (typeof MediaRecorder !== 'function' || !HTMLCanvasElement.prototype.captureStream) {
        throw new Error('MediaRecorder/captureStream video encoding is unsupported in this browser environment.');
      }
      if (typeof sfShot !== 'function') throw new Error('sfShot unavailable');
      const secPerSlide = Math.max(0.3, Math.min(10, +opts.secPerSlide || 0.6));
      const SL = (deck && deck.slides) || [];
      const cv = document.createElement('canvas');
      cv.width = 960; cv.height = 540;
      const cx = cv.getContext('2d');
      const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
      const stream = cv.captureStream(24);
      const chunks = [];
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1800000 });
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      const done = new Promise((res) => { rec.onstop = () => res(new Blob(chunks, { type: mime })); });
      rec.start(200);
      for (let i = 0; i < SL.length; i++) {
        const res = await sfShot(SL[i].h, SL[i].th || deck.theme, i, true, true);
        const url = URL.createObjectURL(new Blob([res.png], { type: 'image/jpeg' }));
        const img = new Image();
        await new Promise((r) => { img.onload = r; img.onerror = r; img.src = url; });
        cx.drawImage(img, 0, 0, 960, 540);
        URL.revokeObjectURL(url);
        await new Promise((r) => setTimeout(r, Math.round(secPerSlide * 1000)));
      }
      rec.stop();
      const blob = await done;
      dlBlob(blob, safeName() + '.webm');
      toast('Exported presentation video (.webm)');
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
      if (/\.(pptx|potx|ppsx)$/i.test(name)) return importPptxExternal(file);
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
      if (inp) inp.accept = '.pptx,.potx,.ppsx,.odp,.ppt,.png,.jpg,.jpeg,.svg,.webp';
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
      if (!f || !/\.(pptx|potx|ppsx|odp|ppt)$/i.test(f.name)) return;
      if (/\.pptx$/i.test(f.name) && await hasSlideBetaCustomXml(f)) return; // Hand off to lossless SlideBeta round-trip
      e.preventDefault();
      e.stopImmediatePropagation();
      t.value = '';
      try { await importFile(f); } catch (err) { toast('Import error: ' + err.message); }
    }, true);

    addEventListener('drop', async (e) => {
      const f = [...(e.dataTransfer && e.dataTransfer.files ? e.dataTransfer.files : [])].find((x) => /\.(pptx|potx|ppsx|odp|ppt)$/i.test(x.name));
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
        ['sf_exp_vid', 'Video (.webm)', () => exportWebmVideo().catch((e) => toast(e.message))],
        ['sf_cmp_btn', '⚠ Compat report', () => openCompatReport()]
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
      exportWebmVideo,
      openCompatReport,
      getWarnings: () => lastWarnings.slice(),
      parseChartXml
    };
  } catch (err) {
    console.warn('sfOfficeInterop init:', err);
  }
})();
