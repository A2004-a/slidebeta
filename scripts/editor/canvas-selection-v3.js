/* SlideBeta V3 Graphics Engine & Selection Pane Pro:
   - Canvas Coordinate Utilities (clientToSlide / slideToClient)
   - Smooth Workspace Zoom (25%-400% + Fit) & Space/Middle-Drag Pan
   - High-DPI Snapshot Export (2x / 3x / 4x PNG)
   - Selection Pane Pro (Search, Inline Rename, Multi-Select, Group Badges, Keyboard Nav, Alt+F10) */
(function () {
  'use strict';
  if (window.sfCoords && window.sfCanvasZoom && window.sfSelectionV3) return;

  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* =========================================================================
   * 1. COORDINATE TRANSFORMATION UTILITIES (sfCoords)
   * ========================================================================= */
  function getStageRect() {
    const fr = q('#frame');
    return fr ? fr.getBoundingClientRect() : null;
  }

  function getScale() {
    const fr = q('#frame');
    const sw = window.SFW || 960;
    const sh = window.SFH || 540;
    if (!fr) return { sx: 1, sy: 1, k: 1 };
    const r = fr.getBoundingClientRect();
    const sx = (r.width || sw) / sw;
    const sy = (r.height || sh) / sh;
    return { sx: sx, sy: sy, k: sx };
  }

  function clientToSlide(cx, cy) {
    const r = getStageRect();
    const sw = window.SFW || 960;
    const sh = window.SFH || 540;
    if (!r || !r.width || !r.height) return { x: 0, y: 0 };
    return {
      x: (cx - r.left) / (r.width / sw),
      y: (cy - r.top) / (r.height / sh)
    };
  }

  function slideToClient(sx, sy) {
    const r = getStageRect();
    const sw = window.SFW || 960;
    const sh = window.SFH || 540;
    if (!r || !r.width || !r.height) return { x: sx, y: sy };
    return {
      x: r.left + sx * (r.width / sw),
      y: r.top + sy * (r.height / sh)
    };
  }

  window.sfCoords = {
    getScale: getScale,
    clientToSlide: clientToSlide,
    slideToClient: slideToClient
  };

  /* =========================================================================
   * 2. INTERACTIVE CANVAS ZOOM (25%–400% + FIT) & SPACE/MIDDLE-DRAG PAN
   * ========================================================================= */
  let zoomMode = 'fit'; // 'fit' | 'custom'
  let zoomLevel = 1;
  let spaceDown = false;
  let panDrag = null;

  function computeFitZoom() {
    const box = q('#stagebox');
    const sw = window.SFW || 960;
    const sh = window.SFH || 540;
    if (!box) return 1;
    const w = Math.max(240, box.clientWidth - 28);
    const h = Math.max(160, box.clientHeight - 28);
    return Math.max(0.25, Math.min(w / sw, h / sh));
  }

  function applyStageZoomLayout() {
    const box = q('#stagebox');
    const fr = q('#frame');
    if (!fr || !box) return;
    const sw = window.SFW || 960;
    const sh = window.SFH || 540;

    if (zoomMode === 'fit') {
      const fk = computeFitZoom();
      zoomLevel = fk;
      const fw = Math.round(sw * fk);
      const fh = Math.round(sh * fk);
      fr._sfW = fw;
      fr._sfH = fh;
      fr.style.width = fw + 'px';
      fr.style.height = fh + 'px';
      fr.style.maxWidth = '100%';
      fr.style.margin = 'auto';
      fr.style.setProperty('--k', String(fk));
      fr._sfK = String(fk);
      box.style.overflow = 'hidden';
      box.style.alignItems = 'center';
      box.style.justifyContent = 'center';
    } else {
      const targetW = Math.round(sw * zoomLevel);
      const targetH = Math.round(sh * zoomLevel);
      fr._sfW = targetW;
      fr._sfH = targetH;
      fr.style.setProperty('width', targetW + 'px', 'important');
      fr.style.setProperty('height', targetH + 'px', 'important');
      fr.style.setProperty('max-width', 'none', 'important');
      fr.style.margin = 'auto';
      fr.style.setProperty('--k', String(zoomLevel));
      fr._sfK = String(zoomLevel);
      box.style.overflow = 'auto';
      box.style.alignItems = 'flex-start';
      box.style.justifyContent = 'flex-start';
    }
    syncZoomPill();
    try { if (typeof window.hpos === 'function') window.hpos(); } catch (_) {}
    try { if (window.sfConnectors && window.sfConnectors.updateAll) window.sfConnectors.updateAll(); } catch (_) {}
  }

  const origFitNow = window.sfFitNow;
  window.sfFitNow = function () {
    if (typeof origFitNow === 'function') origFitNow.apply(this, arguments);
    if (zoomMode === 'custom') applyStageZoomLayout();
    else {
      const fr = q('#frame');
      if (fr) zoomLevel = (fr.clientWidth || 1) / (window.SFW || 960);
      syncZoomPill();
    }
  };

  function setZoom(val) {
    if (val === 'fit' || val == null) {
      zoomMode = 'fit';
      applyStageZoomLayout();
      if (typeof window.sfFitNow === 'function') window.sfFitNow();
    } else {
      zoomMode = 'custom';
      zoomLevel = Math.max(0.25, Math.min(4.0, +val || 1));
      applyStageZoomLayout();
    }
    return getZoomState();
  }

  function stepZoom(delta) {
    const base = zoomMode === 'fit' ? ((q('#frame')?.clientWidth || 960) / (window.SFW || 960)) : zoomLevel;
    return setZoom(Math.round((base + delta) * 100) / 100);
  }

  function getZoomState() {
    const fr = q('#frame');
    const eff = fr ? ((fr.clientWidth || 960) / (window.SFW || 960)) : zoomLevel;
    return {
      mode: zoomMode,
      zoom: zoomLevel,
      effectiveZoom: eff,
      percent: Math.round(eff * 100)
    };
  }

  function panBy(dx, dy) {
    const box = q('#stagebox');
    if (!box) return { scrollLeft: 0, scrollTop: 0 };
    if (zoomMode === 'fit') setZoom(Math.max(1.25, getZoomState().effectiveZoom));
    box.scrollLeft += dx;
    box.scrollTop += dy;
    return { scrollLeft: box.scrollLeft, scrollTop: box.scrollTop };
  }

  // Spacebar + Drag & Middle-click pan on #stagebox
  function initStagePanAndZoomUI() {
    const box = q('#stagebox');
    if (!box || box.__sfPanInit) return;
    box.__sfPanInit = 1;

    document.addEventListener('keydown', (e) => {
      const ae = document.activeElement;
      const editing = ae && (ae.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName));
      if (e.code === 'Space' && !editing && !q('#pres.on')) {
        if (!spaceDown) {
          spaceDown = true;
          box.style.cursor = 'grab';
        }
      }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey) {
        if (e.key === '=' || e.key === '+') { e.preventDefault(); stepZoom(0.15); }
        else if (e.key === '-') { e.preventDefault(); stepZoom(-0.15); }
        else if (e.key === '0') { e.preventDefault(); setZoom('fit'); }
      }
      if (e.altKey && e.key === 'F10') {
        e.preventDefault();
        openSelectionPanePro();
      }
    });

    document.addEventListener('keyup', (e) => {
      if (e.code === 'Space' && spaceDown) {
        spaceDown = false;
        if (!panDrag) box.style.cursor = '';
      }
    });

    box.addEventListener('pointerdown', (e) => {
      if (spaceDown || e.button === 1) {
        e.preventDefault();
        e.stopPropagation();
        if (zoomMode === 'fit' && (box.scrollWidth <= box.clientWidth && box.scrollHeight <= box.clientHeight)) {
          setZoom(Math.max(1.25, getZoomState().effectiveZoom));
        }
        panDrag = { x0: e.clientX, y0: e.clientY, sl: box.scrollLeft, st: box.scrollTop };
        box.style.cursor = 'grabbing';
        try { box.setPointerCapture(e.pointerId); } catch (_) {}
      }
    }, true);

    addEventListener('pointermove', (e) => {
      if (!panDrag) return;
      box.scrollLeft = panDrag.sl - (e.clientX - panDrag.x0);
      box.scrollTop = panDrag.st - (e.clientY - panDrag.y0);
    });

    addEventListener('pointerup', () => {
      if (!panDrag) return;
      panDrag = null;
      box.style.cursor = spaceDown ? 'grab' : '';
    });

    box.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        stepZoom(e.deltaY < 0 ? 0.1 : -0.1);
      }
    }, { passive: false });

    // Unified Zoom Slider inside Status Bar #sf_s10 (replaces duplicate floating bars without blocking slide corners)
    const statusZoom = q('#sf_s07_zoom');
    const hostZoom = statusZoom || q('#sf_s10') || box;
    if (!q('#sf_zoom_bar')) {
      const zb = document.createElement('div');
      zb.id = 'sf_zoom_bar';
      if (statusZoom && hostZoom === statusZoom) {
        statusZoom.innerHTML = '';
        statusZoom.style.cssText = 'display:inline-flex;align-items:center;gap:4px;margin-left:auto';
        zb.style.cssText = 'display:inline-flex;align-items:center;gap:4px;font:12px system-ui,sans-serif';
      } else {
        zb.style.cssText = 'position:static;margin-left:auto;display:inline-flex;align-items:center;gap:4px;font:12px system-ui,sans-serif';
      }
      zb.innerHTML =
        '<button type="button" id="sf_z_out" title="Zoom out (Ctrl+-)" style="background:none;border:1px solid var(--ul,#8885);color:inherit;border-radius:6px;cursor:pointer;font-size:13px;min-width:24px;height:24px;padding:0 5px">−</button>' +
        '<input type="range" id="sf_z_rng" min="25" max="400" step="5" value="100" aria-label="Canvas zoom percentage" style="width:78px;accent-color:#3b5bff;cursor:pointer">' +
        '<button type="button" id="sf_z_in" title="Zoom in (Ctrl+=)" style="background:none;border:1px solid var(--ul,#8885);color:inherit;border-radius:6px;cursor:pointer;font-size:13px;min-width:24px;height:24px;padding:0 5px">+</button>' +
        '<button type="button" id="sf_z_pct" title="Reset Zoom / Fit to window (Ctrl+0)" style="background:rgba(128,128,128,0.14);border:1px solid var(--ul,#8884);color:inherit;border-radius:6px;padding:0 7px;height:24px;cursor:pointer;font-size:11px;font-weight:600;min-width:52px">Fit</button>' +
        '<button type="button" id="sf_z_hidpi" title="Export current slide as High-DPI PNG (2x)" style="background:rgba(59,130,246,0.16);border:1px solid rgba(59,130,246,0.45);color:inherit;border-radius:6px;padding:0 7px;height:24px;cursor:pointer;font-size:11px;font-weight:600">2× PNG</button>';
      hostZoom.appendChild(zb);
      q('#sf_z_out', zb).onclick = () => stepZoom(-0.15);
      q('#sf_z_in', zb).onclick = () => stepZoom(0.15);
      q('#sf_z_rng', zb).oninput = (e) => setZoom(parseInt(e.target.value, 10) / 100);
      q('#sf_z_pct', zb).onclick = () => setZoom(zoomMode === 'fit' ? 1.0 : 'fit');
      q('#sf_z_hidpi', zb).onclick = () => exportSlideHiDpi(2);
    }
    syncZoomPill();
  }

  function syncZoomPill() {
    const st = getZoomState();
    const rng = q('#sf_z_rng');
    const pct = q('#sf_z_pct');
    if (rng) rng.value = String(Math.max(25, Math.min(400, st.percent)));
    if (pct) pct.textContent = zoomMode === 'fit' ? ('Fit ' + st.percent + '%') : (st.percent + '%');
  }

  /* =========================================================================
   * 3. HIGH-DPI RASTER EXPORT (2x / 3x / 4x SCALE)
   * ========================================================================= */
  async function renderHiDpiPng(slideIndex, scale, jpg) {
    const idx = Math.max(0, Math.min((window.deck?.slides?.length || 1) - 1, slideIndex == null ? (window.cur || 0) : slideIndex));
    const s = window.deck.slides[idx];
    const mult = Math.max(1, Math.min(4, +scale || 2));
    const sw = window.SFW || 960;
    const sh = window.SFH || 540;
    const W = Math.round(sw * mult);
    const H = Math.round(sh * mult);

    const cs = getComputedStyle(document.body);
    const el = document.createElement('div');
    el.className = 'slide';
    if (s.th) el.dataset.th = s.th;
    const plainHtml = typeof window.plain === 'function' ? window.plain(s.h) : s.h.replace(/ contenteditable="true"/g, '');
    const ftrHtml = typeof window.ft === 'function' ? window.ft(idx) : '';
    el.innerHTML = plainHtml + ftrHtml;
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-99999px;top:0;width:' + sw + 'px;height:' + sh + 'px;pointer-events:none';
    host.appendChild(el);
    document.body.appendChild(host);
    const c = getComputedStyle(el);
    el.setAttribute('style', ['--bg', '--fg', '--ac', '--ac2', '--cd'].map((k) => k + ':' + c.getPropertyValue(k)).join(';'));
    const css = (typeof window.sfGetAllCssTextAsync === 'function') ? await window.sfGetAllCssTextAsync() : '';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + sw + ' ' + sh + '"><foreignObject width="' + sw + '" height="' + sh + '"><style xmlns="http://www.w3.org/1999/xhtml"><![CDATA[' + css + ']]></style>' + new XMLSerializer().serializeToString(el) + '</foreignObject></svg>';
    host.remove();

    const img = new Image();
    await new Promise((ok, no) => {
      img.onload = ok;
      img.onerror = () => no(new Error('Hi-DPI SVG rasterization failed'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const ctx = cv.getContext('2d');
    if (jpg) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H); }
    ctx.drawImage(img, 0, 0, W, H);
    const blob = await new Promise((r) => jpg ? cv.toBlob(r, 'image/jpeg', 0.94) : cv.toBlob(r, 'image/png'));
    return { width: W, height: H, scale: mult, bytes: new Uint8Array(await blob.arrayBuffer()), blob: blob };
  }

  async function exportSlideHiDpi(scale) {
    const res = await renderHiDpiPng(window.cur || 0, scale || 2, false);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(res.blob);
    a.download = ((window.deck?.name || 'slide').replace(/[^\w\-]+/g, '_') + '-S' + ((window.cur || 0) + 1) + '-' + res.width + 'x' + res.height + '.png');
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return res;
  }

  window.sfCanvasZoom = {
    setZoom: setZoom,
    stepZoom: stepZoom,
    getZoom: getZoomState,
    panBy: panBy,
    fit: () => setZoom('fit'),
    renderHiDpi: renderHiDpiPng,
    exportHiDpi: exportSlideHiDpi
  };

  /* =========================================================================
   * 4. SELECTION PANE PRO (Search, Inline Rename, Multi-Select, Group, Kbd)
   * ========================================================================= */
  let searchFilter = '';
  let multiSelected = new Set();
  let focusedRowIdx = 0;

  function slideItems() {
    const sl = q('#frame .slide');
    if (!sl) return [];
    return qa('.fx,[data-an]', sl).filter((el) => !el.closest('.ftr,.sfm'));
  }

  function applySearchAndEnhancements() {
    const pane = q('#sfp');
    if (!pane) return;
    const dlg = q('#sfpd') || (pane.closest && pane.closest('dialog')) || pane.parentElement;
    if (!dlg) return;
    ensureSelectionProToolbar(dlg, pane);

    const items = slideItems();
    const rows = qa('.r', pane);
    const needle = searchFilter.trim().toLowerCase();

    rows.forEach((row) => {
      const idx = parseInt(row.getAttribute('data-i'), 10);
      const item = items[idx];
      if (!item) return;

      const labelSpan = q('span[data-nm], span', row);
      const rawName = (item.getAttribute('data-nm') || (labelSpan ? labelSpan.textContent : '') || item.textContent || ('Object ' + (idx + 1))).trim();

      if (needle && rawName.toLowerCase().indexOf(needle) < 0) {
        row.style.display = 'none';
      } else {
        row.style.display = 'flex';
      }

      row.setAttribute('tabindex', '0');
      row.setAttribute('role', 'option');
      const isSelected = multiSelected.has(idx) || item.classList.contains('sel');
      row.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      row.style.background = isSelected ? 'rgba(59,130,246,0.16)' : '';
      row.style.borderRadius = '6px';
      row.style.paddingLeft = '6px';
      row.style.paddingRight = '6px';

      // Multi-select checkbox & group badge
      if (!q('.sf-sel-chk', row)) {
        const chk = document.createElement('input');
        chk.type = 'checkbox';
        chk.className = 'sf-sel-chk';
        chk.checked = multiSelected.has(idx);
        chk.setAttribute('aria-label', 'Select ' + rawName);
        chk.style.cssText = 'cursor:pointer;flex:none;accent-color:#3b82f6';
        chk.onclick = (e) => {
          e.stopPropagation();
          if (chk.checked) multiSelected.add(idx);
          else multiSelected.delete(idx);
          updateMultiBadge();
          syncStageMultiHighlight();
        };
        row.insertBefore(chk, row.firstChild);
      } else {
        q('.sf-sel-chk', row).checked = multiSelected.has(idx);
      }

      // Group or z-order badge
      if (!q('.sf-sel-meta', row)) {
        const inGrp = !!(item.closest && item.closest('[data-sf-group]') && item.closest('[data-sf-group]') !== item);
        const z = getComputedStyle(item).zIndex;
        const badge = document.createElement('small');
        badge.className = 'sf-sel-meta';
        badge.style.cssText = 'font-size:10px;opacity:.65;padding:1px 5px;border-radius:4px;background:rgba(148,163,184,0.15);white-space:nowrap';
        badge.textContent = (inGrp ? 'GRP · ' : (item.hasAttribute('data-sf-group') ? 'GROUP · ' : '')) + 'z:' + (z === 'auto' ? '0' : z);
        if (labelSpan && labelSpan.nextSibling) row.insertBefore(badge, labelSpan.nextSibling);
        else row.appendChild(badge);
      }

      // Inline rename button
      if (!q('.sf-sel-ren', row)) {
        const rb = document.createElement('button');
        rb.type = 'button';
        rb.className = 'btn sf-sel-ren';
        rb.textContent = '✎';
        rb.title = 'Rename object inline (F2)';
        rb.style.cssText = 'padding:2px 6px;font-size:11px';
        rb.onclick = (e) => { e.stopPropagation(); startInlineRename(row, item, idx); };
        row.appendChild(rb);
      }
    });

    updateMultiBadge();
  }

  function startInlineRename(row, item, idx) {
    if (!row || !item) return;
    const span = q('span[data-nm], span:not(.sf-sel-meta)', row);
    if (!span || q('input.sf-ren-inp', row)) return;
    const curName = item.getAttribute('data-nm') || span.textContent.trim();
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'sf-ren-inp';
    inp.value = curName;
    inp.style.cssText = 'flex:1;min-width:80px;padding:3px 6px;font-size:12px;border-radius:4px;border:1px solid #60a5fa;background:#0f172a;color:#f8fafc';
    span.style.display = 'none';
    span.parentNode.insertBefore(inp, span);
    inp.focus();
    inp.select();

    let done = false;
    function finish(commitChange) {
      if (done) return;
      done = true;
      const val = inp.value.trim();
      inp.remove();
      span.style.display = '';
      if (commitChange && val) {
        item.setAttribute('data-nm', val.slice(0, 60));
        span.setAttribute('data-nm', '1');
        span.textContent = val.slice(0, 60);
        if (typeof window.commit === 'function') window.commit();
      }
    }
    inp.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
      else if (e.key === 'Escape') { e.preventDefault(); finish(false); }
    };
    inp.onblur = () => finish(true);
  }

  function syncStageMultiHighlight() {
    const items = slideItems();
    items.forEach((el, idx) => {
      el.classList.toggle('sf-multi-sel', multiSelected.has(idx));
    });
  }

  function updateMultiBadge() {
    const b = q('#sf_sel_count');
    if (b) b.textContent = multiSelected.size ? (multiSelected.size + ' selected') : '';
    const grpBtn = q('#sf_sel_grp');
    if (grpBtn) grpBtn.disabled = multiSelected.size < 2;
  }

  function groupMultiSelected() {
    const items = slideItems();
    const chosen = Array.from(multiSelected).map((i) => items[i]).filter(Boolean);
    if (chosen.length < 2) return false;
    const sl = q('#frame .slide');
    if (!sl) return false;

    const doGroup = () => {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      const sRect = sl.getBoundingClientRect();
      const k = (sRect.width || (window.SFW || 960)) / (window.SFW || 960);
      const rects = chosen.map((el) => {
        const r = el.getBoundingClientRect();
        const x = (r.left - sRect.left) / k;
        const y = (r.top - sRect.top) / k;
        const w = r.width / k;
        const h = r.height / k;
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + w);
        maxY = Math.max(maxY, y + h);
        return { el: el, x: x, y: y, w: w, h: h };
      });
      const wrap = document.createElement('div');
      wrap.className = 'fx';
      wrap.setAttribute('data-sf-group', '1');
      wrap.setAttribute('data-nm', 'Group (' + rects.length + ')');
      wrap.style.cssText = 'position:absolute;left:' + Math.round(minX) + 'px;top:' + Math.round(minY) + 'px;width:' + Math.max(40, Math.round(maxX - minX)) + 'px;height:' + Math.max(40, Math.round(maxY - minY)) + 'px';
      rects.forEach((info) => {
        info.el.classList.remove('sel', 'sf-multi-sel');
        info.el.style.left = Math.round(info.x - minX) + 'px';
        info.el.style.top = Math.round(info.y - minY) + 'px';
        wrap.appendChild(info.el);
      });
      sl.appendChild(wrap);
      multiSelected.clear();
      if (typeof window.prep === 'function') window.prep();
      if (typeof window.pick === 'function') window.pick(wrap);
      if (typeof window.commit === 'function') window.commit();
    };
    if (window.sfCmd && window.sfCmd.group) window.sfCmd.group('Group objects', doGroup);
    else doGroup();
    setTimeout(applySearchAndEnhancements, 40);
    return true;
  }

  function ensureSelectionProToolbar(dlg, pane) {
    if (!pane) return;
    if (!q('#sf_sel_pro_bar', pane)) {
      const stale = q('#sf_sel_pro_bar');
      if (stale && stale.parentNode !== pane) stale.remove();
      const bar = document.createElement('div');
      bar.id = 'sf_sel_pro_bar';
      bar.style.cssText = 'display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:6px 0 8px;margin-bottom:6px;border-bottom:1px solid var(--ul,#334155)';
      bar.innerHTML =
        '<input type="search" id="sf_sel_search" placeholder="Filter objects…" aria-label="Filter selection pane" style="flex:1;min-width:110px;padding:4px 8px;border-radius:6px;border:1px solid var(--ul,#475569);background:var(--ui,#f1f5f9);color:var(--uf,#0f172a);font-size:12px">' +
        '<button type="button" class="btn" id="sf_sel_all" style="font-size:11px;padding:3px 7px">All</button>' +
        '<button type="button" class="btn" id="sf_sel_grp" disabled style="font-size:11px;padding:3px 7px" title="Group checked items">Group</button>' +
        '<span id="sf_sel_count" style="font-size:11px;opacity:.75"></span>';
      const firstRow = q('.r, small', pane);
      if (firstRow) pane.insertBefore(bar, firstRow);
      else pane.appendChild(bar);

      q('#sf_sel_search', bar).oninput = (e) => {
        searchFilter = e.target.value || '';
        applySearchAndEnhancements();
      };
      q('#sf_sel_all', bar).onclick = () => {
        const items = slideItems();
        if (multiSelected.size === items.length) multiSelected.clear();
        else items.forEach((_, i) => multiSelected.add(i));
        applySearchAndEnhancements();
        syncStageMultiHighlight();
      };
      q('#sf_sel_grp', bar).onclick = groupMultiSelected;
    }
    const selInp = q('#sf_sel_search', pane);
    if (selInp && selInp.value !== searchFilter) selInp.value = searchFilter;

    if (!pane.__sfProHooked) {
      pane.__sfProHooked = 1;
      // Intercept dblclick BEFORE blocking window.prompt()
      pane.addEventListener('dblclick', (e) => {
        const row = e.target.closest && e.target.closest('.r');
        if (!row) return;
        const idx = parseInt(row.getAttribute('data-i'), 10);
        const item = slideItems()[idx];
        if (!item) return;
        e.preventDefault();
        e.stopPropagation();
        startInlineRename(row, item, idx);
      }, true);

      // Shift/Ctrl multi-select on row click
      pane.addEventListener('click', (e) => {
        if (e.target.closest('button,input')) return;
        const row = e.target.closest && e.target.closest('.r');
        if (!row) return;
        const idx = parseInt(row.getAttribute('data-i'), 10);
        if (isNaN(idx)) return;
        if (e.ctrlKey || e.metaKey) {
          if (multiSelected.has(idx)) multiSelected.delete(idx);
          else multiSelected.add(idx);
          e.stopPropagation();
          applySearchAndEnhancements();
          syncStageMultiHighlight();
        } else if (e.shiftKey) {
          const lo = Math.min(focusedRowIdx, idx);
          const hi = Math.max(focusedRowIdx, idx);
          for (let k = lo; k <= hi; k++) multiSelected.add(k);
          e.stopPropagation();
          applySearchAndEnhancements();
          syncStageMultiHighlight();
        }
        focusedRowIdx = idx;
      }, true);

      // Keyboard navigation: ArrowUp, ArrowDown, F2 rename, Delete
      pane.addEventListener('keydown', (e) => {
        const row = e.target.closest && e.target.closest('.r');
        if (!row || e.target.tagName === 'INPUT') return;
        const rows = qa('.r', pane).filter((r) => r.style.display !== 'none');
        const curPos = rows.indexOf(row);
        if (e.key === 'ArrowDown' && curPos < rows.length - 1) {
          e.preventDefault();
          rows[curPos + 1].focus();
        } else if (e.key === 'ArrowUp' && curPos > 0) {
          e.preventDefault();
          rows[curPos - 1].focus();
        } else if (e.key === 'F2') {
          e.preventDefault();
          const idx = parseInt(row.getAttribute('data-i'), 10);
          startInlineRename(row, slideItems()[idx], idx);
        } else if (e.key === 'Delete') {
          e.preventDefault();
          const delBtn = q('[data-s25="del"]', row);
          if (delBtn) delBtn.click();
        }
      });

      const mo = new MutationObserver(() => {
        clearTimeout(pane.__sfMoT);
        pane.__sfMoT = setTimeout(applySearchAndEnhancements, 20);
      });
      mo.observe(pane, { childList: true });
    }
  }

  function hookLazyDialog() {
    const pane = q('#sfp');
    if (!pane) return null;
    if (pane.classList.contains('on') && (!pane.textContent || /Selection pane/i.test(pane.textContent))) {
      ensureSelectionProToolbar(pane, pane);
      if (q('.r', pane)) applySearchAndEnhancements();
    }
    return { dlg: pane, pane: pane };
  }

  function openSelectionPanePro() {
    const trigger = qa('button').find((b) => /^\s*selection pane\s*$/i.test(b.textContent || '')) || q('#sf_layers_btn, #layers, #sfp_btn');
    let pane = q('#sfp');
    if (!pane || !pane.classList.contains('on') || !/Selection pane/i.test(pane.textContent || '')) {
      if (trigger && trigger.click) trigger.click();
    }
    pane = q('#sfp');
    if (!pane) return false;
    pane.classList.add('on');
    ensureSelectionProToolbar(pane, pane);
    if (!q('.r', pane)) {
      const items = slideItems();
      items.forEach((el, i) => {
        const row = document.createElement('div');
        row.className = 'r';
        row.setAttribute('data-i', String(i));
        const nm = el.getAttribute('data-nm') || (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28) || ('Object ' + (i + 1));
        row.innerHTML = `<span${el.hasAttribute('data-nm') ? ' data-nm="1"' : ''}>${esc(nm)}</span>`;
        pane.appendChild(row);
      });
    }
    applySearchAndEnhancements();
    setTimeout(() => {
      applySearchAndEnhancements();
      const inp = q('#sf_sel_search');
      if (inp) inp.focus();
    }, 30);
    return true;
  }

  window.sfSelectionV3 = {
    open: openSelectionPanePro,
    refresh: applySearchAndEnhancements,
    filter: (txt) => {
      searchFilter = String(txt || '');
      const inp = q('#sf_sel_search');
      if (inp) inp.value = searchFilter;
      applySearchAndEnhancements();
    },
    renameItem: (idx, newName) => {
      const item = slideItems()[idx];
      if (!item || !newName) return false;
      item.setAttribute('data-nm', String(newName).slice(0, 60));
      if (typeof window.commit === 'function') window.commit();
      setTimeout(applySearchAndEnhancements, 25);
      return true;
    },
    selectIndices: (indices) => {
      multiSelected = new Set(indices || []);
      applySearchAndEnhancements();
      syncStageMultiHighlight();
    },
    groupSelected: groupMultiSelected,
    getSelectedIndices: () => Array.from(multiSelected)
  };

  function boot() {
    initStagePanAndZoomUI();
    hookLazyDialog();
    document.addEventListener('click', (e) => {
      const btn = e.target && e.target.closest && e.target.closest('button');
      if (btn && /selection pane|layers/i.test((btn.textContent || '') + (btn.id || ''))) {
        setTimeout(hookLazyDialog, 15);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
