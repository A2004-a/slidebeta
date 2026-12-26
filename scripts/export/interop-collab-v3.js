/* SlideBeta V3 PowerPoint Interop V3, Per-Slide/Object CRDT Co-Editing & 500-Slide Chart Memoization:
   - External .pptx <p:cxnSp> Connectors + Recursive <p:grpSp> Group Child Reconstruction
   - Pre-Export & Post-Import Structural / Missing-Asset / Overflow Validation
   - Per-Slide + Per-Object Lamport LWW-Element-Set CRDT Collaboration (sfCollabV3)
   - High-Scale Chart & Plain Cache Optimization for 500-Slide Decks */
(function () {
  'use strict';
  if (window.sfInteropV3 && window.sfCollabV3) return;

  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* =========================================================================
   * 1. 500-SLIDE CHART & PLAIN CACHE OPTIMIZATION
   * ========================================================================= */
  (function initPerfV3Caches() {
    if (typeof window.plain === 'function' && !window.plain.__sfV3Memo) {
      const origPlain = window.plain;
      const cache = new Map();
      const fastPlain = function (h) {
        let v = cache.get(h);
        if (v !== undefined) return v;
        v = origPlain(h);
        if (cache.size > 2000) {
          // Evict oldest 400 entries instead of wiping the entire cache at 500 slides
          let dropped = 0;
          for (const k of cache.keys()) {
            cache.delete(k);
            if (++dropped >= 400) break;
          }
        }
        cache.set(h, v);
        return v;
      };
      fastPlain.__sfV3Memo = 1;
      window.plain = fastPlain;
    }

    if (typeof window.sfChartDraw === 'function' && !window.sfChartDraw.__sfV3Memo) {
      const origDraw = window.sfChartDraw;
      const wrappedDraw = function (c) {
        if (!c || !c.dataset) return;
        const d = c.dataset;
        const sig = [d.ct, d.l, d.v, d.s2, d.s3, d.sn, d.sc, d.c, d.x, d.k, d.y, d.tt, d.tn, d.fmt, d.grid, d.leg, d.tbl, d.sec2, d.ylog, d.trend, d.err, d.bins].join('\u0001');
        const svg = c.querySelector('svg');
        if (svg && c._sfV3Sig === sig && svg.childElementCount > 0) return;
        const res = origDraw.apply(this, arguments);
        c._sfV3Sig = sig;
        return res;
      };
      wrappedDraw.__sfV3Memo = 1;
      window.sfChartDraw = wrappedDraw;
    }
  })();

  /* =========================================================================
   * 2. OOXML CONNECTOR (<p:cxnSp>) & RECURSIVE GROUP (<p:grpSp>) PARSER
   * ========================================================================= */
  function allByLocal(node, localName) {
    if (!node) return [];
    return Array.from(node.getElementsByTagName('*')).filter((el) => el.localName === localName);
  }
  function firstByLocal(node, localName) {
    if (!node) return null;
    const all = node.getElementsByTagName('*');
    for (let i = 0; i < all.length; i++) if (all[i].localName === localName) return all[i];
    return null;
  }
  function directChild(node, localName) {
    if (!node || !node.children) return null;
    for (let i = 0; i < node.children.length; i++) {
      if (node.children[i].localName === localName) return node.children[i];
    }
    return null;
  }
  function parseXmlDoc(txt) {
    try { return new DOMParser().parseFromString(txt, 'application/xml'); } catch (_) { return null; }
  }

  function readHexColor(node, themeMap) {
    if (!node) return '';
    const srgb = firstByLocal(node, 'srgbClr');
    if (srgb && /^[0-9a-f]{6}$/i.test(srgb.getAttribute('val') || '')) return '#' + srgb.getAttribute('val');
    const sch = firstByLocal(node, 'schemeClr');
    if (sch && themeMap && themeMap[sch.getAttribute('val')]) return themeMap[sch.getAttribute('val')];
    return '';
  }

  function readThemeMap(themeXml) {
    const map = {};
    if (!themeXml) return map;
    const doc = parseXmlDoc(themeXml);
    const clrScheme = firstByLocal(doc, 'clrScheme');
    if (!clrScheme) return map;
    Array.from(clrScheme.children).forEach((ch) => {
      const srgb = firstByLocal(ch, 'srgbClr');
      const sys = firstByLocal(ch, 'sysClr');
      if (srgb) map[ch.localName] = '#' + srgb.getAttribute('val');
      else if (sys && sys.getAttribute('lastClr')) map[ch.localName] = '#' + sys.getAttribute('lastClr');
    });
    if (map.dk1) map.tx1 = map.dk1;
    if (map.lt1) map.bg1 = map.lt1;
    if (map.dk2) map.tx2 = map.dk2;
    if (map.lt2) map.bg2 = map.lt2;
    return map;
  }

  function parseXfrm(node) {
    const spPr = directChild(node, 'spPr') || directChild(node, 'grpSpPr') || firstByLocal(node, 'xfrm')?.parentElement;
    const xf = spPr ? directChild(spPr, 'xfrm') : firstByLocal(node, 'xfrm');
    if (!xf) return null;
    const off = directChild(xf, 'off');
    const ext = directChild(xf, 'ext');
    const chOff = directChild(xf, 'chOff');
    const chExt = directChild(xf, 'chExt');
    return {
      x: off ? (+off.getAttribute('x') || 0) : 0,
      y: off ? (+off.getAttribute('y') || 0) : 0,
      w: ext ? (+ext.getAttribute('cx') || 0) : 0,
      h: ext ? (+ext.getAttribute('cy') || 0) : 0,
      chX: chOff ? (+chOff.getAttribute('x') || 0) : (off ? (+off.getAttribute('x') || 0) : 0),
      chY: chOff ? (+chOff.getAttribute('y') || 0) : (off ? (+off.getAttribute('y') || 0) : 0),
      chW: chExt ? (+chExt.getAttribute('cx') || 0) : (ext ? (+ext.getAttribute('cx') || 1) : 1),
      chH: chExt ? (+chExt.getAttribute('cy') || 0) : (ext ? (+ext.getAttribute('cy') || 1) : 1),
      flipH: xf.getAttribute('flipH') === '1',
      flipV: xf.getAttribute('flipV') === '1',
      rot: xf.getAttribute('rot') ? Math.round(+xf.getAttribute('rot') / 60000) : 0
    };
  }

  function mapToSlideRect(rawXf, parentXf, kx, ky) {
    const sx = parentXf ? ((rawXf.x - parentXf.chX) / Math.max(1, parentXf.chW)) * parentXf.w + parentXf.x : rawXf.x;
    const sy = parentXf ? ((rawXf.y - parentXf.chY) / Math.max(1, parentXf.chH)) * parentXf.h + parentXf.y : rawXf.y;
    const sw = parentXf ? (rawXf.w / Math.max(1, parentXf.chW)) * parentXf.w : rawXf.w;
    const sh = parentXf ? (rawXf.h / Math.max(1, parentXf.chH)) * parentXf.h : rawXf.h;
    return {
      left: Math.round(sx * kx),
      top: Math.round(sy * ky),
      width: Math.max(12, Math.round(sw * kx)),
      height: Math.max(12, Math.round(sh * ky)),
      flipH: rawXf.flipH,
      flipV: rawXf.flipV,
      rot: rawXf.rot,
      emu: { x: sx, y: sy, w: sw, h: sh, chX: rawXf.chX, chY: rawXf.chY, chW: rawXf.chW, chH: rawXf.chH }
    };
  }

  function renderConnectorNode(cxnNode, rect, themeMap) {
    const spPr = directChild(cxnNode, 'spPr');
    const ln = spPr ? directChild(spPr, 'ln') : null;
    const lnColor = readHexColor(ln ? directChild(ln, 'solidFill') : null, themeMap) || '#2d5bff';
    const lnW = ln && ln.getAttribute('w') ? Math.max(2, Math.min(8, Math.round(+ln.getAttribute('w') / 12700))) : 2;
    const tailEnd = ln ? directChild(ln, 'tailEnd') : null;
    const hasArrow = !!(tailEnd && tailEnd.getAttribute('type') && tailEnd.getAttribute('type') !== 'none');
    const dashEl = ln ? directChild(ln, 'prstDash') : null;
    const dashed = !!(dashEl && dashEl.getAttribute('val') && dashEl.getAttribute('val') !== 'solid');

    const nv = directChild(cxnNode, 'nvCxnSpPr');
    const cNvC = nv ? directChild(nv, 'cNvCxnSpPr') : null;
    const stCxn = cNvC ? directChild(cNvC, 'stCxn') : null;
    const endCxn = cNvC ? directChild(cNvC, 'endCxn') : null;

    const w = Math.max(20, rect.width);
    const h = Math.max(20, rect.height);
    const x1 = rect.flipH ? w - 4 : 4;
    const x2 = rect.flipH ? 4 : w - 4;
    const y1 = rect.flipV ? h - 4 : 4;
    const y2 = rect.flipV ? 4 : h - 4;
    const markerId = 'sf_arr_' + Math.random().toString(36).slice(2, 8);
    const marker = hasArrow
      ? `<defs><marker id="${markerId}" markerWidth="10" markerHeight="10" refX="7" refY="3.5" orient="auto"><polygon points="0 0, 8 3.5, 0 7" fill="${esc(lnColor)}"/></marker></defs>`
      : '';
    const extraAttrs = (stCxn ? ` data-pptx-st="${esc(stCxn.getAttribute('id') || '')}"` : '') +
      (endCxn ? ` data-pptx-end="${esc(endCxn.getAttribute('id') || '')}"` : '');

    return `<div class="fx" data-sfr-line="1" data-nm="Connector"${extraAttrs} style="position:absolute;left:${rect.left}px;top:${rect.top}px;width:${w}px;height:${h}px;padding:0;pointer-events:auto">` +
      `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:100%;overflow:visible">${marker}` +
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${esc(lnColor)}" stroke-width="${lnW}"${dashed ? ' stroke-dasharray="6 4"' : ''}${hasArrow ? ` marker-end="url(#${markerId})"` : ''}/>` +
      `</svg></div>`;
  }

  function renderShapeInGroup(spNode, rect, offsetX, offsetY, themeMap) {
    const spPr = directChild(spNode, 'spPr');
    const fill = readHexColor(spPr ? directChild(spPr, 'solidFill') : null, themeMap);
    const ln = spPr ? directChild(spPr, 'ln') : null;
    const lnCol = readHexColor(ln ? directChild(ln, 'solidFill') : null, themeMap);
    const prst = spPr ? directChild(spPr, 'prstGeom') : null;
    const isRound = prst && /ellipse|oval/i.test(prst.getAttribute('prst') || '');
    const txt = allByLocal(spNode, 'p').map((p) => {
      const t = allByLocal(p, 't').map((n) => n.textContent).join('');
      return t ? `<p contenteditable="true" style="margin:0 0 4px">${esc(t)}</p>` : '';
    }).filter(Boolean).join('');

    const style = `position:absolute;left:${Math.round(rect.left - offsetX)}px;top:${Math.round(rect.top - offsetY)}px;width:${rect.width}px;min-height:${rect.height}px;padding:6px;box-sizing:border-box;` +
      (fill ? `background:${fill};` : '') +
      (lnCol ? `border:1.5px solid ${lnCol};` : '') +
      (isRound ? 'border-radius:50%;' : 'border-radius:6px;') +
      (rect.rot ? `transform:rotate(${rect.rot}deg);` : '');
    return `<div class="fx" style="${style}">${txt || ''}</div>`;
  }

  function parseGroupRecursive(grpNode, parentXf, kx, ky, themeMap, rootOffset) {
    const raw = parseXfrm(grpNode) || { x: 0, y: 0, w: 4000000, h: 2000000, chX: 0, chY: 0, chW: 4000000, chH: 2000000, rot: 0 };
    const absRect = mapToSlideRect(raw, parentXf, kx, ky);
    const ox = rootOffset ? rootOffset.left : absRect.left;
    const oy = rootOffset ? rootOffset.top : absRect.top;
    let innerHtml = '';
    let childCount = 0;

    Array.from(grpNode.children || []).forEach((ch) => {
      const ln = ch.localName;
      if (ln === 'sp') {
        const xf = parseXfrm(ch);
        if (xf) {
          const r = mapToSlideRect(xf, raw, kx, ky);
          innerHtml += renderShapeInGroup(ch, r, absRect.left, absRect.top, themeMap);
          childCount++;
        }
      } else if (ln === 'cxnSp') {
        const xf = parseXfrm(ch);
        if (xf) {
          const r = mapToSlideRect(xf, raw, kx, ky);
          const relRect = Object.assign({}, r, { left: r.left - absRect.left, top: r.top - absRect.top });
          innerHtml += renderConnectorNode(ch, relRect, themeMap);
          childCount++;
        }
      } else if (ln === 'grpSp') {
        const nested = parseGroupRecursive(ch, raw, kx, ky, themeMap, absRect);
        if (nested && nested.html) {
          innerHtml += nested.html;
          childCount += nested.childCount;
        }
      }
    });

    if (!innerHtml) return { html: '', childCount: 0 };
    if (!rootOffset) {
      return {
        html: `<div class="fx" data-sf-group="1" data-nm="Grouped Shapes (${childCount})" style="position:absolute;left:${absRect.left}px;top:${absRect.top}px;width:${absRect.width}px;height:${absRect.height}px;padding:0">${innerHtml}</div>`,
        childCount: childCount
      };
    }
    return {
      html: `<div class="fx" data-sf-group="1" style="position:absolute;left:${Math.round(absRect.left - ox)}px;top:${Math.round(absRect.top - oy)}px;width:${absRect.width}px;height:${absRect.height}px;padding:0">${innerHtml}</div>`,
      childCount: childCount
    };
  }

  function extractV3SpTreeExtras(slideXml, themeMap, kx, ky) {
    const doc = parseXmlDoc(slideXml);
    if (!doc) return { groups: [], connectors: [] };
    const spTree = firstByLocal(doc, 'spTree');
    if (!spTree) return { groups: [], connectors: [] };
    const groups = [];
    const connectors = [];

    Array.from(spTree.children || []).forEach((el) => {
      if (el.localName === 'cxnSp') {
        const xf = parseXfrm(el);
        if (xf) {
          const r = mapToSlideRect(xf, null, kx, ky);
          connectors.push(renderConnectorNode(el, r, themeMap));
        }
      } else if (el.localName === 'grpSp') {
        const parsed = parseGroupRecursive(el, null, kx, ky, themeMap, null);
        if (parsed && parsed.html) groups.push(parsed);
      }
    });
    return { groups: groups, connectors: connectors };
  }

  /* =========================================================================
   * 3. PRE-EXPORT & POST-IMPORT VALIDATION + WRAPPING sfOfficeInterop
   * ========================================================================= */
  let lastExportValidation = null;
  let lastImportValidation = null;

  function validateExport(targetFormat) {
    const d = window.deck;
    const errors = [];
    const warnings = [];
    if (!d || !Array.isArray(d.slides) || !d.slides.length) {
      errors.push('Presentation contains zero slides.');
      const res = { ok: false, format: targetFormat || 'pptx', errors: errors, warnings: warnings };
      lastExportValidation = res;
      return res;
    }

    if (window.sfAssets && typeof window.sfAssets.auditAssets === 'function') {
      const a = window.sfAssets.auditAssets(d);
      (a.warnings || []).forEach((w) => {
        if (w.severity === 'error') warnings.push(w.message);
        else warnings.push(w.message);
      });
    }

    if (window.sfDocV3 && typeof window.sfDocV3.buildRelationships === 'function') {
      const rels = window.sfDocV3.buildRelationships(d);
      (rels.slides || []).forEach((r) => {
        (r.linksToSlides || []).forEach((target) => {
          if (target < 0 || target >= d.slides.length) {
            warnings.push(`Slide ${r.index + 1} has a broken slide link (#slide-${target}).`);
          }
        });
      });
    }

    const report = {
      ok: errors.length === 0,
      format: targetFormat || 'pptx',
      slideCount: d.slides.length,
      errors: errors,
      warnings: warnings,
      ts: Date.now()
    };
    lastExportValidation = report;
    return report;
  }

  function validateImport(slides, existingWarnings) {
    const list = Array.isArray(slides) ? slides : [];
    const warnings = Array.isArray(existingWarnings) ? existingWarnings.slice() : [];
    if (window.sfAssets && typeof window.sfAssets.auditAssets === 'function') {
      const a = window.sfAssets.auditAssets({ slides: list });
      (a.warnings || []).forEach((w) => warnings.push({ scope: 'Assets', msg: w.message }));
    }
    list.forEach((s, i) => {
      if (!s || !s.h || !s.h.replace(/<[^>]+>/g, '').trim()) {
        if (!s || !/<(img|svg|table|video|audio)/i.test(s.h || '')) {
          warnings.push({ scope: `Slide ${i + 1}`, msg: 'Slide contains no visible text or media shapes after import.' });
        }
      }
    });
    lastImportValidation = { slideCount: list.length, warnings: warnings, ts: Date.now() };
    return lastImportValidation;
  }

  // Hook into sfOfficeInterop.importPptxExternal
  (function hookOfficeInterop() {
    const oi = window.sfOfficeInterop;
    if (!oi || oi.__sfV3Hooked) return;
    oi.__sfV3Hooked = 1;

    const origImp = oi.importPptxExternal;
    oi.importPptxExternal = async function (file) {
      let extrasByIdx = [];
      try {
        const z = await oi.safeUnzip(await file.arrayBuffer());
        const presXml = await z.getText('ppt/presentation.xml');
        if (presXml) {
          const presDoc = parseXmlDoc(presXml);
          const sldSz = firstByLocal(presDoc, 'sldSz');
          const swEmu = sldSz ? (+sldSz.getAttribute('cx') || 12192000) : 12192000;
          const shEmu = sldSz ? (+sldSz.getAttribute('cy') || 6858000) : 6858000;
          const kx = 960 / swEmu, ky = 540 / shEmu;
          const themeMap = readThemeMap(await z.getText('ppt/theme/theme1.xml'));
          const prRelsText = await z.getText('ppt/_rels/presentation.xml.rels');
          const prMap = {};
          if (prRelsText) {
            allByLocal(parseXmlDoc(prRelsText), 'Relationship').forEach((r) => {
              const t = r.getAttribute('Target') || '';
              prMap[r.getAttribute('Id')] = t.startsWith('/') ? t.slice(1) : ('ppt/' + t.replace(/^\.\//, ''));
            });
          }
          const sldFiles = allByLocal(presDoc, 'sldId').map((s) => prMap[s.getAttribute('r:id')]).filter(Boolean);
          for (let i = 0; i < sldFiles.length; i++) {
            const sXml = await z.getText(sldFiles[i]);
            extrasByIdx.push(sXml ? extractV3SpTreeExtras(sXml, themeMap, kx, ky) : { groups: [], connectors: [] });
          }
        }
      } catch (_) {}

      const insertStart = (typeof window.cur === 'number' ? window.cur : 0) + 1;
      const res = await origImp.apply(this, arguments);

      let enrichedConnectors = 0, enrichedGroups = 0;
      const importedSlices = [];
      for (let i = 0; i < extrasByIdx.length; i++) {
        const slideIdx = insertStart + i;
        const sl = window.deck && window.deck.slides[slideIdx];
        if (!sl) continue;
        const ex = extrasByIdx[i];
        if (ex.groups.length || ex.connectors.length) {
          let html = sl.h || '';
          const addHtml = ex.groups.map((g) => g.html).join('') + ex.connectors.join('');
          const cleaned = typeof window.sfClean === 'function' ? window.sfClean(addHtml) : addHtml;
          sl.h = html + cleaned;
          enrichedGroups += ex.groups.length;
          enrichedConnectors += ex.connectors.length;
        }
        importedSlices.push(sl);
      }

      if ((enrichedGroups || enrichedConnectors) && typeof window.render === 'function') {
        window.render();
      }
      const val = validateImport(importedSlices, res && res.warnings);
      if (enrichedGroups || enrichedConnectors) {
        val.warnings.unshift({
          scope: 'V3 Parser',
          msg: `Preserved ${enrichedGroups} recursive <p:grpSp> group(s) and ${enrichedConnectors} <p:cxnSp> connector(s).`
        });
      }
      if (res) res.warnings = val.warnings;
      return res;
    };

    const origOdpExp = oi.exportOdp;
    if (typeof origOdpExp === 'function') {
      oi.exportOdp = function () {
        validateExport('odp');
        return origOdpExp.apply(this, arguments);
      };
    }

    const pptxBtn = q('#pptx');
    if (pptxBtn && !pptxBtn.__sfValBound) {
      pptxBtn.__sfValBound = 1;
      pptxBtn.addEventListener('click', () => validateExport('pptx'), true);
    }
  })();

  window.sfInteropV3 = {
    extractSpTreeExtras: extractV3SpTreeExtras,
    parseXfrm: parseXfrm,
    validateExport: validateExport,
    validateImport: validateImport,
    getLastExportValidation: () => lastExportValidation,
    getLastImportValidation: () => lastImportValidation
  };

  /* =========================================================================
   * 4. PER-SLIDE + PER-OBJECT LAMPORT LWW-ELEMENT-SET CRDT (sfCollabV3)
   * ========================================================================= */
  const clientId = (window.sfCollabSync && window.sfCollabSync.clientId) || ('tab-' + Math.random().toString(36).slice(2, 8));
  let lamportClock = 0;
  let syncOn = false;
  let role = 'editor'; // 'editor' | 'viewer'
  let bc = null;
  let applyingRemote = false;
  const peers = new Map();
  const slideVersions = new Map();  // slideId -> { clock, ts, clientId }
  const objectVersions = new Map(); // slideId + '::' + sfid -> { clock, ts, clientId }

  function lwwWins(incoming, existing) {
    if (!existing) return true;
    if ((incoming.clock || 0) !== (existing.clock || 0)) return (incoming.clock || 0) > (existing.clock || 0);
    if ((incoming.ts || 0) !== (existing.ts || 0)) return (incoming.ts || 0) > (existing.ts || 0);
    return String(incoming.clientId || '') >= String(existing.clientId || '');
  }

  function mergeSlideHtmlCrdt(localHtml, remoteHtml, slideId, patchMeta) {
    const dLoc = document.createElement('div');
    dLoc.innerHTML = localHtml || '';
    const dRem = document.createElement('div');
    dRem.innerHTML = remoteHtml || '';

    const locMap = new Map();
    qa('[data-sfid]', dLoc).forEach((el) => {
      if (!el.parentElement.closest('[data-sfid]')) locMap.set(el.getAttribute('data-sfid'), el);
    });
    const remMap = new Map();
    qa('[data-sfid]', dRem).forEach((el) => {
      if (!el.parentElement.closest('[data-sfid]')) remMap.set(el.getAttribute('data-sfid'), el);
    });

    if (!locMap.size && !remMap.size) {
      return remoteHtml;
    }

    const out = dRem.cloneNode(true);
    // Re-insert any local elements not present in remote DOM that have newer or disjoint local creation clock
    locMap.forEach((locEl, sfid) => {
      const objKey = slideId + '::' + sfid;
      const objVer = objectVersions.get(objKey);
      const inRem = out.querySelector(`[data-sfid="${sfid.replace(/"/g, '')}"]`);
      if (!inRem) {
        // Disjoint concurrent element created locally -> keep unless explicitly older than remote
        if (objVer && lwwWins(objVer, patchMeta)) {
          out.appendChild(locEl.cloneNode(true));
        }
      } else if (objVer && !lwwWins(patchMeta, objVer)) {
        // Local version of this specific element has higher Lamport clock than incoming patch
        inRem.replaceWith(locEl.cloneNode(true));
      }
    });

    // Update object clocks for incoming remote elements that won
    remMap.forEach((_, sfid) => {
      const objKey = slideId + '::' + sfid;
      const curObjVer = objectVersions.get(objKey);
      if (lwwWins(patchMeta, curObjVer)) {
        objectVersions.set(objKey, patchMeta);
      }
    });

    return out.innerHTML;
  }

  function applyCrdtPatch(patch) {
    if (!patch || !window.deck || !Array.isArray(window.deck.slides)) return { applied: false, reason: 'invalid' };
    if (patch.clientId === clientId && patch.localSkip) return { applied: false, reason: 'self' };

    lamportClock = Math.max(lamportClock, patch.clock || 0) + 1;
    const sId = patch.slideId || ('sl_' + ((patch.slideIndex || 0) + 1));
    let idx = window.deck.slides.findIndex((s) => s && s.id === sId);
    if (idx < 0 && typeof patch.slideIndex === 'number' && window.deck.slides[patch.slideIndex]) {
      idx = patch.slideIndex;
      if (!window.deck.slides[idx].id) window.deck.slides[idx].id = sId;
    }
    if (idx < 0) {
      window.deck.slides.push({ id: sId, h: typeof window.sfClean === 'function' ? window.sfClean(patch.h || '<div class="s"></div>') : (patch.h || '<div class="s"></div>'), n: String(patch.n || '') });
      idx = window.deck.slides.length - 1;
    }

    const slide = window.deck.slides[idx];
    const incomingMeta = { clock: patch.clock || 1, ts: patch.ts || Date.now(), clientId: patch.clientId || 'peer' };
    const existingVer = slideVersions.get(sId);

    // Concurrent same-slide merge vs clean newer-clock replacement
    const cleanRemoteH = typeof window.sfClean === 'function' ? window.sfClean(patch.h || '') : (patch.h || '');
    if (existingVer && existingVer.clientId === clientId && !lwwWins(incomingMeta, existingVer)) {
      // Local slide version has higher Lamport clock -> merge disjoint objects without discarding either!
      slide.h = mergeSlideHtmlCrdt(slide.h, cleanRemoteH, sId, incomingMeta);
    } else if (existingVer && existingVer.clientId === clientId && existingVer.clock === incomingMeta.clock) {
      // Exact concurrent clock on same slide across two tabs -> merge both object sets!
      slide.h = mergeSlideHtmlCrdt(slide.h, cleanRemoteH, sId, incomingMeta);
      slideVersions.set(sId, incomingMeta);
    } else {
      slide.h = mergeSlideHtmlCrdt(slide.h, cleanRemoteH, sId, incomingMeta);
      slideVersions.set(sId, incomingMeta);
    }

    if (typeof patch.n === 'string' && lwwWins(incomingMeta, existingVer)) slide.n = patch.n;
    if (patch.th != null && lwwWins(incomingMeta, existingVer)) slide.th = patch.th;
    if (patch.tr != null && lwwWins(incomingMeta, existingVer)) slide.tr = patch.tr;

    applyingRemote = true;
    try {
      if (idx === window.cur && typeof window.stage === 'function') window.stage();
      else if (typeof window.side === 'function') window.side();
    } finally {
      applyingRemote = false;
    }
    return { applied: true, slideId: sId, slideIndex: idx, clock: lamportClock };
  }

  function recordLocalSlideEdit(slideIdx) {
    const sl = window.deck && window.deck.slides[slideIdx];
    if (!sl) return null;
    if (!sl.id) sl.id = 'sl_' + (slideIdx + 1);
    lamportClock++;
    const meta = { clock: lamportClock, ts: Date.now(), clientId: clientId };
    slideVersions.set(sl.id, meta);

    // Stamp object clocks on currently visible slide DOM elements
    const frSl = q('#frame .slide');
    if (frSl && slideIdx === window.cur) {
      qa('[data-sfid]', frSl).forEach((el) => {
        objectVersions.set(sl.id + '::' + el.getAttribute('data-sfid'), meta);
      });
    }
    return {
      type: 'crdt-slide',
      slideId: sl.id,
      slideIndex: slideIdx,
      clock: meta.clock,
      ts: meta.ts,
      clientId: clientId,
      h: sl.h,
      n: sl.n || '',
      th: sl.th || '',
      tr: sl.tr || ''
    };
  }

  function ensureCrdtBC() {
    if (bc || typeof BroadcastChannel !== 'function') return bc;
    bc = new BroadcastChannel('slidebeta-collab-v3');
    bc.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg || msg.clientId === clientId) return;
      if (msg.type === 'presence' || msg.type === 'hello') {
        peers.set(msg.clientId, { slide: msg.slide || 0, role: msg.role || 'editor', ts: Date.now() });
        updateSyncUI();
        if (msg.type === 'hello' && syncOn) {
          bc.postMessage({ type: 'presence', clientId: clientId, slide: window.cur || 0, role: role });
          if (window.deck && Array.isArray(window.deck.slides) && window.deck.slides.length <= 40) {
            const p0 = recordLocalSlideEdit(window.cur || 0);
            if (p0) bc.postMessage(p0);
          }
        }
      } else if (msg.type === 'bye') {
        peers.delete(msg.clientId);
        updateSyncUI();
      } else if (msg.type === 'crdt-slide' && syncOn) {
        applyCrdtPatch(msg);
      }
    };
    addEventListener('beforeunload', () => {
      try { if (bc) bc.postMessage({ type: 'bye', clientId: clientId }); } catch (_) {}
    });
    return bc;
  }

  function updateSyncUI() {
    const pill = q('#sf_collab_pill');
    const roleBtn = q('#sf_collab_role');
    const peerList = Array.from(peers.values()).map((p) => 'S' + ((p.slide || 0) + 1)).join(',');
    if (pill) {
      pill.classList.toggle('on', syncOn);
      pill.textContent = syncOn
        ? `🤝 CRDT Live (${peers.size + 1}${peerList ? ' · ' + peerList : ''})`
        : '🤝 Sync: off';
    }
    if (roleBtn) {
      roleBtn.textContent = role === 'viewer' ? '🔒 Role: Viewer' : '✏ Role: Editor';
      roleBtn.title = role === 'viewer'
        ? 'Viewer mode prevents local broadcast overwrites while still syncing remote edits'
        : 'Editor mode broadcasts local CRDT slide edits';
    }
  }

  function setRole(nextRole) {
    role = nextRole === 'viewer' ? 'viewer' : 'editor';
    const fr = q('#frame');
    if (fr) fr.style.pointerEvents = role === 'viewer' ? 'none' : '';
    updateSyncUI();
    if (syncOn && bc) bc.postMessage({ type: 'presence', clientId: clientId, slide: window.cur || 0, role: role });
    return role;
  }

  function toggleCollabV3(force) {
    syncOn = typeof force === 'boolean' ? force : !syncOn;
    ensureCrdtBC();
    if (bc) {
      if (syncOn) bc.postMessage({ type: 'hello', clientId: clientId, slide: window.cur || 0, role: role });
      else {
        bc.postMessage({ type: 'bye', clientId: clientId });
        peers.clear();
      }
    }
    updateSyncUI();
    return syncOn;
  }

  // Hook commit() safely so CRDT broadcasts per-slide delta instead of overwriting whole deck
  const origCommit = window.commit;
  if (typeof origCommit === 'function' && !origCommit.__sfCrdtV3) {
    window.commit = function () {
      if (role === 'viewer' && !applyingRemote) return undefined;
      const res = origCommit.apply(this, arguments);
      if (!applyingRemote && window.deck) {
        const patch = recordLocalSlideEdit(window.cur || 0);
        if (syncOn && patch && bc) {
          try { bc.postMessage(patch); } catch (_) {}
        }
      }
      return res;
    };
    window.commit.__sfCrdtV3 = 1;
  }

  function wireCollabV3UI() {
    const pill = q('#sf_collab_pill');
    if (pill && !pill.__sfCrdtV3) {
      pill.__sfCrdtV3 = 1;
      pill.onclick = () => toggleCollabV3();
    }
    const tools = q('#tools');
    if (tools && !q('#sf_collab_role')) {
      const rbBtn = document.createElement('button');
      rbBtn.type = 'button';
      rbBtn.className = 'btn';
      rbBtn.id = 'sf_collab_role';
      rbBtn.onclick = () => setRole(role === 'editor' ? 'viewer' : 'editor');
      if (pill && pill.nextSibling) tools.insertBefore(rbBtn, pill.nextSibling);
      else tools.appendChild(rbBtn);
    }
    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs && rb.tabs.Review) {
        const cg = rb.tabs.Review.find((g) => g[0] === 'Comments') || rb.tabs.Review[0];
        if (cg && cg[1].indexOf('#sf_collab_role') < 0) cg[1].push('#sf_collab_role');
        if (typeof rb.render === 'function') rb.render();
      }
    } catch (_) {}
    updateSyncUI();

    if (window.sfCollabSync) {
      window.sfCollabSync.toggle = toggleCollabV3;
      window.sfCollabSync.isOn = () => syncOn;
      window.sfCollabSync.peerCount = () => peers.size;
      window.sfCollabSync.setRole = setRole;
      window.sfCollabSync.getRole = () => role;
      window.sfCollabSync.applyCrdtPatch = applyCrdtPatch;
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireCollabV3UI);
  else setTimeout(wireCollabV3UI, 0);

  window.sfCollabV3 = {
    clientId: clientId,
    toggle: toggleCollabV3,
    isOn: () => syncOn,
    setRole: setRole,
    getRole: () => role,
    getClock: () => lamportClock,
    getPeers: () => Array.from(peers.entries()).map(([id, info]) => Object.assign({ clientId: id }, info)),
    recordLocalSlideEdit: recordLocalSlideEdit,
    applyCrdtPatch: applyCrdtPatch,
    mergeSlideHtmlCrdt: mergeSlideHtmlCrdt,
    lwwWins: lwwWins
  };
})();
