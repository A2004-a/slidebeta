/* SlideBeta V4 Professional Parity & Smoothness Engine:
   - Home Ribbon Direct Font Family, Numeric Font Size & Text/Highlight Color Swatches
   - Visual 9-Layout Picker (Title, Title & Content, Section, Two Content, Comparison, Blank, Picture & Caption, KPI Hero) with non-destructive content reflow
   - Direct Double-Click Canvas Image Crop Overlay & On-Canvas Corner Radius Adjustment Handle
   - Equal-Spacing Smart Guides (gap measurement pills) during drag
   - Universal Slide Pixel Eyedropper (works without window.EyeDropper)
   - Enriched Object Right-Click Context Menu & Status Bar View Switcher
   - Slideshow Whiteout (W), Glowing Laser Trail, G Live Slide Grid & Docked Presenter View */
(function () {
  'use strict';
  if (window.sfStudioV4) return;
  const V4 = window.sfStudioV4 = {
    openLayoutPicker: () => openLayoutPicker(),
    applyLayout: (...a) => applyLayout(...a),
    layouts: null,
    sampleColorFallback: (...a) => sampleColorFallback(...a),
    openDockedPresenter: () => {},
    openPresGrid: () => {},
    toggleUndoMenu: () => {},
    openColorPopover: () => {}
  };

  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const say = (m) => {
    try { if (window.sfPowerSuite && window.sfPowerSuite.toast) window.sfPowerSuite.toast(m, 2200); } catch (_) {}
    const st = q('#stat'); if (st) st.textContent = m;
  };

  /* =========================================================================
   * 1. HOME RIBBON DIRECT TYPOGRAPHY & COLOR PICKERS (Font, Size, Text/Fill)
   * ========================================================================= */
  const FONT_LIST = [
    'Inter', 'Segoe UI', 'Roboto', 'Poppins', 'Montserrat', 'Georgia',
    'Playfair Display', 'Trebuchet MS', 'Verdana', 'Arial', 'Calibri',
    'Times New Roman', 'Consolas', 'Courier New'
  ];
  const FONT_SIZES = [10, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 44, 48, 56, 64, 72, 84, 96];

  function activeEl() {
    const fr = q('#frame');
    if (!fr) return null;
    if (window.sel && window.sel.isConnected && fr.contains(window.sel)) return window.sel;
    if (window.sfq && window.sfq.cur && window.sfq.cur()) return window.sfq.cur();
    return null;
  }

  function hasRangeSelection() {
    const s = window.getSelection && window.getSelection();
    const fr = q('#frame');
    return !!(s && !s.isCollapsed && fr && fr.contains(s.anchorNode));
  }

  function syncRibbonFontUI() {
    const ffEl = q('#sf_rb_ff');
    const fsEl = q('#sf_rb_fs');
    const el = activeEl();
    if (!el) return;
    const cs = getComputedStyle(el);
    if (ffEl) {
      const fam = (cs.fontFamily || '').replace(/["']/g, '').split(',')[0].trim();
      const match = FONT_LIST.find((f) => f.toLowerCase() === fam.toLowerCase());
      if (match) ffEl.value = match;
      else if (fam) {
        if (!qa('option', ffEl).some((o) => o.value === fam)) {
          const opt = document.createElement('option');
          opt.value = fam; opt.textContent = fam;
          ffEl.appendChild(opt);
        }
        ffEl.value = fam;
      }
    }
    if (fsEl) {
      const px = Math.round(parseFloat(cs.fontSize) || 26);
      if (document.activeElement !== fsEl) fsEl.value = String(px);
    }
    const fcSw = q('#sf_rb_fc_sw');
    if (fcSw && cs.color) fcSw.style.background = cs.color;
  }

  const RECENT_COLORS_KEY = 'sf_v4_recent_colors';
  const STD_COLORS = ['#000000', '#334155', '#64748b', '#94a3b8', '#e2e8f0', '#ffffff', '#dc2626', '#ea580c', '#ca8a04', '#16a34a', '#2563eb', '#7c3aed'];

  function getRecentColors() {
    try { return JSON.parse(localStorage.getItem(RECENT_COLORS_KEY) || '[]').filter((c) => /^#[0-9a-f]{6}$/i.test(c)); } catch (_) { return []; }
  }
  function pushRecentColor(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex || '')) return;
    const h = hex.toLowerCase();
    const list = [h].concat(getRecentColors().filter((x) => x !== h)).slice(0, 6);
    try { localStorage.setItem(RECENT_COLORS_KEY, JSON.stringify(list)); } catch (_) {}
  }
  function rgbToHex(s) {
    const m = /rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/.exec(s || '');
    if (!m) return /^#[0-9a-f]{6}$/i.test(s || '') ? s.toLowerCase() : '#2563eb';
    return '#' + [1, 2, 3].map((i) => Math.max(0, Math.min(255, Math.round(+m[i]))).toString(16).padStart(2, '0')).join('');
  }
  function getThemeSwatches() {
    const sl = q('#frame .slide');
    const cs = sl ? getComputedStyle(sl) : getComputedStyle(document.documentElement);
    const out = ['--fg', '--bg', '--ac', '--ac2'].map((v) => cs.getPropertyValue(v).trim()).map((raw) => {
      const hm = /#[0-9a-f]{6}/i.exec(raw);
      return hm ? hm[0].toLowerCase() : rgbToHex(raw);
    });
    return Array.from(new Set(out.concat(['#1d4ed8', '#0f766e']))).slice(0, 6);
  }
  function closeColorPopover() {
    qa('.sfv4-cp-pop').forEach((p) => p.remove());
  }
  function openColorPopover(anchorBtn, isHighlight, applyFn) {
    const existing = q('.sfv4-cp-pop');
    if (existing && existing.__for === anchorBtn) { closeColorPopover(); return; }
    closeColorPopover();
    const pop = document.createElement('div');
    pop.className = 'sfv4-cp-pop';
    pop.__for = anchorBtn;
    const themeCols = getThemeSwatches();
    const recentCols = getRecentColors();
    const swRow = (cols) => '<div class="sfv4-cp-row">' + cols.map((c) => `<button type="button" class="sfv4-cp-sw" data-hex="${esc(c)}" title="${esc(c)}" style="background:${esc(c)}"></button>`).join('') + '</div>';
    pop.innerHTML =
      '<div class="sfv4-cp-lbl">Theme colors</div>' + swRow(themeCols) +
      '<div class="sfv4-cp-lbl">Standard colors</div>' + swRow(STD_COLORS) +
      (recentCols.length ? '<div class="sfv4-cp-lbl">Recent</div>' + swRow(recentCols) : '') +
      '<div class="sfv4-cp-foot">' +
      (isHighlight ? '<button type="button" class="btn" id="sfv4_cp_none" style="padding:2px 7px;font-size:11px">None</button>' : '') +
      '<input type="text" class="sfv4-cp-hex" id="sfv4_cp_hex" value="' + (isHighlight ? '#ffe066' : '#2563eb') + '" maxlength="7" aria-label="Hex color">' +
      '<input type="color" id="sfv4_cp_nat" value="' + (isHighlight ? '#ffe066' : '#2563eb') + '" style="width:28px;height:26px;padding:0;border:0;background:none;cursor:pointer" aria-label="Custom color picker">' +
      '</div>';
    document.body.appendChild(pop);
    const r = anchorBtn.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left)) + 'px';
    pop.style.top = Math.min(innerHeight - pop.offsetHeight - 8, r.bottom + 6) + 'px';

    const pickHex = (c) => {
      if (c && c !== 'transparent') pushRecentColor(c);
      applyFn(c);
      closeColorPopover();
    };
    qa('.sfv4-cp-sw', pop).forEach((b) => { b.onclick = () => pickHex(b.getAttribute('data-hex')); });
    const noneBtn = q('#sfv4_cp_none', pop);
    if (noneBtn) noneBtn.onclick = () => pickHex('transparent');
    const hexIn = q('#sfv4_cp_hex', pop), natIn = q('#sfv4_cp_nat', pop);
    hexIn.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Enter' && /^#[0-9a-f]{6}$/i.test(hexIn.value.trim())) pickHex(hexIn.value.trim());
      else if (e.key === 'Escape') closeColorPopover();
    };
    natIn.oninput = (e) => { hexIn.value = e.target.value; applyFn(e.target.value); };
    natIn.onchange = (e) => { pushRecentColor(e.target.value); closeColorPopover(); };
    setTimeout(() => {
      const outside = (ev) => {
        if (!pop.contains(ev.target) && ev.target !== anchorBtn && !anchorBtn.contains(ev.target)) {
          closeColorPopover();
          document.removeEventListener('pointerdown', outside, true);
        }
      };
      document.addEventListener('pointerdown', outside, true);
    }, 0);
  }

  function toggleUndoMenu(anchorBtn) {
    const old = q('#sf_undo_pop');
    if (old) { old.remove(); return; }
    const info = window.sfUndoInfo ? window.sfUndoInfo() : { hi: 0, len: 0 };
    const pop = document.createElement('div');
    pop.id = 'sf_undo_pop';
    let html = `<div class="sfv4-cp-lbl">Undo History (${info.len} snapshot${info.len === 1 ? '' : 's'})</div>`;
    if (!info.len) {
      html += '<div style="opacity:.65;padding:6px">No history recorded yet</div>';
    } else {
      const start = Math.max(0, info.len - 10);
      for (let i = info.len - 1; i >= start; i--) {
        const label = i === 0 ? 'Initial state' : `Edit step #${i}`;
        html += `<button type="button" data-idx="${i}" class="${i === info.hi ? 'cur' : ''}"><span>${label}</span><span>${i === info.hi ? '● Current' : (i < info.hi ? 'Undo' : 'Redo')}</span></button>`;
      }
    }
    pop.innerHTML = html;
    document.body.appendChild(pop);
    const r = anchorBtn.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(innerWidth - pop.offsetWidth - 8, r.left)) + 'px';
    pop.style.top = (r.bottom + 6) + 'px';
    qa('button[data-idx]', pop).forEach((b) => {
      b.onclick = () => {
        const idx = parseInt(b.getAttribute('data-idx'), 10);
        pop.remove();
        if (window.sfUndoJump) window.sfUndoJump(idx);
      };
    });
    setTimeout(() => {
      const outside = (ev) => {
        if (!pop.contains(ev.target) && ev.target !== anchorBtn) {
          pop.remove();
          document.removeEventListener('pointerdown', outside, true);
        }
      };
      document.addEventListener('pointerdown', outside, true);
    }, 0);
  }

  function applyFontFamily(fam) {
    if (!fam) return;
    if (hasRangeSelection()) document.execCommand('fontName', false, fam);
    else {
      const el = activeEl();
      if (el) el.style.fontFamily = fam.indexOf(' ') >= 0 ? `'${fam}', sans-serif` : `${fam}, sans-serif`;
      else {
        const sr = q('#frame .s');
        if (sr) sr.style.fontFamily = fam.indexOf(' ') >= 0 ? `'${fam}', sans-serif` : fam;
      }
    }
    if (typeof window.commit === 'function') window.commit();
  }

  function applyFontSize(px) {
    const n = Math.max(8, Math.min(200, +px || 24));
    if (hasRangeSelection()) {
      const s = window.getSelection();
      if (s && s.rangeCount) {
        const rng = s.getRangeAt(0);
        const span = document.createElement('span');
        span.style.fontSize = n + 'px';
        try {
          span.appendChild(rng.extractContents());
          rng.insertNode(span);
          s.removeAllRanges();
          const nr = document.createRange();
          nr.selectNodeContents(span);
          s.addRange(nr);
        } catch (_) {}
      }
    } else {
      const el = activeEl();
      if (el) {
        el.style.fontSize = n + 'px';
        qa('[style*="font-size"]', el).forEach((ch) => { ch.style.fontSize = ''; });
      }
    }
    if (typeof window.commit === 'function') window.commit();
  }

  function mountRibbonTypographyControls(tabName, body) {
    if (tabName !== 'Home' || !body) return;
    const groups = qa('.g', body);
    const fontGroup = groups.find((g) => q('.gl', g)?.textContent === 'Font');
    if (fontGroup && !q('#sf_rb_ff', fontGroup)) {
      const gi = q('.gi', fontGroup);
      if (gi) {
        const wrap = document.createElement('div');
        wrap.className = 'sfv4-rb-font';
        wrap.innerHTML =
          '<select id="sf_rb_ff" class="sfv4-rb-select" title="Font family" aria-label="Font family">' +
          FONT_LIST.map((f) => `<option value="${esc(f)}">${esc(f)}</option>`).join('') +
          '</select>' +
          '<input id="sf_rb_fs" type="text" inputmode="numeric" list="sf_rb_fs_list" class="sfv4-rb-size" value="24" title="Font size (px — type any number &amp; Enter)" aria-label="Font size">' +
          '<datalist id="sf_rb_fs_list">' +
          FONT_SIZES.map((n) => `<option value="${n}"></option>`).join('') +
          '</datalist>' +
          '<button type="button" id="sf_rb_fc" class="sfv4-color-btn" title="Text color palette"><span style="font-weight:800">A</span><span class="sw-bar" id="sf_rb_fc_sw" style="background:#2563eb"></span></button>' +
          '<input type="color" id="sf_rb_fc_in" value="#2563eb" hidden aria-label="Pick text color">' +
          '<button type="button" id="sf_rb_hl" class="sfv4-color-btn" title="Highlight color palette"><span>ab</span><span class="sw-bar" id="sf_rb_hl_sw" style="background:#ffe066"></span></button>' +
          '<input type="color" id="sf_rb_hl_in" value="#ffe066" hidden aria-label="Pick highlight color">';
        gi.insertBefore(wrap, gi.firstChild);

        q('#sf_rb_ff', wrap).onchange = (e) => applyFontFamily(e.target.value);
        const fsIn = q('#sf_rb_fs', wrap);
        fsIn.onchange = (e) => applyFontSize(e.target.value);
        fsIn.onkeydown = (e) => {
          e.stopPropagation();
          if (e.key === 'Enter') { applyFontSize(fsIn.value); fsIn.blur(); }
        };
        const applyTextColor = (c) => {
          q('#sf_rb_fc_sw', wrap).style.background = c;
          if (hasRangeSelection()) document.execCommand('foreColor', false, c);
          else { const el = activeEl(); if (el) el.style.color = c; }
          if (typeof window.commit === 'function') window.commit();
        };
        const applyHiliteColor = (c) => {
          q('#sf_rb_hl_sw', wrap).style.background = c === 'transparent' ? 'repeating-linear-gradient(45deg,#ccc 0 3px,#fff 3px 6px)' : c;
          if (hasRangeSelection()) document.execCommand('hiliteColor', false, c);
          else { const el = activeEl(); if (el) el.style.backgroundColor = c; }
          if (typeof window.commit === 'function') window.commit();
        };
        q('#sf_rb_fc', wrap).onclick = () => openColorPopover(q('#sf_rb_fc', wrap), false, applyTextColor);
        q('#sf_rb_hl', wrap).onclick = () => openColorPopover(q('#sf_rb_hl', wrap), true, applyHiliteColor);
        q('#sf_rb_fc_in', wrap).oninput = (e) => applyTextColor(e.target.value);
        q('#sf_rb_hl_in', wrap).oninput = (e) => applyHiliteColor(e.target.value);
        syncRibbonFontUI();
      }
    }

    const slidesGroup = groups.find((g) => q('.gl', g)?.textContent === 'Slides');
    if (slidesGroup && !q('#sf_v4_ly_rb', slidesGroup)) {
      const gi = q('.gi', slidesGroup);
      if (gi) {
        const b = document.createElement('button');
        b.type = 'button';
        b.id = 'sf_v4_ly_rb';
        b.textContent = '⊞ Layouts';
        b.title = 'Choose from 9 PowerPoint/Google Slides Layouts';
        b.onclick = () => openLayoutPicker();
        gi.appendChild(b);
      }
    }
  }

  /* =========================================================================
   * 2. VISUAL 9-LAYOUT PICKER & NON-DESTRUCTIVE CONTENT REFLOW
   * ========================================================================= */
  const SLIDE_LAYOUTS = [
    {
      id: 'title',
      name: 'Title Slide',
      bars: [{ w: '78%', h: 12, mx: 'auto' }, { w: '54%', h: 6, mx: 'auto' }],
      build: (d) =>
        `<div class="s center"><h1 contenteditable="true" style="margin:0 0 14px">${esc(d.title)}</h1><p contenteditable="true" style="opacity:.82;max-width:720px;font-size:26px">${esc(d.sub)}</p><span class="bar" style="margin:22px auto 0"></span></div>`
    },
    {
      id: 'title_body',
      name: 'Title & Content',
      bars: [{ w: '65%', h: 9 }, { w: '95%', h: 24 }],
      build: (d) =>
        `<div class="s" style="justify-content:flex-start"><h2 contenteditable="true">${esc(d.title)}</h2><ul contenteditable="true" style="font-size:25px;line-height:1.5">${d.bullets.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`
    },
    {
      id: 'section',
      name: 'Section Header',
      bars: [{ w: '35%', h: 5 }, { w: '82%', h: 12 }],
      build: (d) =>
        `<div class="s" style="padding-left:108px"><div style="position:absolute;left:64px;top:140px;bottom:140px;width:10px;border-radius:6px;background:linear-gradient(var(--ac),var(--ac2))"></div><p contenteditable="true" style="text-transform:uppercase;letter-spacing:.12em;font-size:15px;color:var(--ac);font-weight:700;margin:0 0 12px">SECTION</p><h1 contenteditable="true" style="font-size:60px;margin:0 0 14px">${esc(d.title)}</h1><p contenteditable="true" style="opacity:.8;font-size:24px">${esc(d.sub)}</p></div>`
    },
    {
      id: 'two_col',
      name: 'Two Content',
      bars: [{ w: '60%', h: 8 }, { cols: 2, h: 26 }],
      build: (d) => {
        const half = Math.ceil(d.bullets.length / 2);
        const a = d.bullets.slice(0, half);
        const b = d.bullets.slice(half).length ? d.bullets.slice(half) : ['Key supporting point'];
        return `<div class="s" style="justify-content:flex-start"><h2 contenteditable="true">${esc(d.title)}</h2><div class="cols"><div class="card"><ul contenteditable="true">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="card"><ul contenteditable="true">${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div></div>`;
      }
    },
    {
      id: 'compare',
      name: 'Comparison',
      bars: [{ w: '58%', h: 8 }, { cols: 2, h: 26 }],
      build: (d) => {
        const half = Math.ceil(d.bullets.length / 2);
        const a = d.bullets.slice(0, half);
        const b = d.bullets.slice(half).length ? d.bullets.slice(half) : ['Alternative approach'];
        return `<div class="s" style="justify-content:flex-start"><h2 contenteditable="true">${esc(d.title)}</h2><div class="cols"><div><h3 contenteditable="true">Option A</h3><div class="card"><ul contenteditable="true">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div><div><h3 contenteditable="true" style="color:var(--ac2)">Option B</h3><div class="card" style="border-left-color:var(--ac2)"><ul contenteditable="true">${b.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div></div></div>`;
      }
    },
    {
      id: 'title_only',
      name: 'Title Only',
      bars: [{ w: '66%', h: 9 }],
      build: (d) =>
        `<div class="s" style="justify-content:flex-start"><h2 contenteditable="true">${esc(d.title)}</h2></div>`
    },
    {
      id: 'blank',
      name: 'Blank',
      bars: [],
      build: () => `<div class="s"></div>`
    },
    {
      id: 'pic_caption',
      name: 'Picture & Caption',
      bars: [{ cols: 2, h: 32 }],
      build: (d) => {
        const img = d.img
          ? `<img src="${esc(d.img)}" alt="Visual" style="width:100%;height:100%;object-fit:cover;border-radius:12px;display:block">`
          : `<div class="tile" style="height:340px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:20px">Insert Image</div>`;
        return `<div class="s" style="justify-content:center"><div class="cols" style="align-items:center"><div><h2 contenteditable="true">${esc(d.title)}</h2><p contenteditable="true" style="font-size:22px;opacity:.88">${esc(d.sub)}</p></div><div style="height:340px;border-radius:12px;overflow:hidden">${img}</div></div></div>`;
      }
    },
    {
      id: 'kpi_hero',
      name: 'Big Number / KPI',
      bars: [{ w: '42%', h: 16, mx: 'auto' }, { w: '68%', h: 7, mx: 'auto' }],
      build: (d) =>
        `<div class="s center"><div class="big" contenteditable="true">99.4%</div><h2 contenteditable="true" style="margin:12px 0 8px">${esc(d.title)}</h2><p contenteditable="true" style="opacity:.82;max-width:680px;font-size:24px">${esc(d.sub)}</p></div>`
    }
  ];

  function extractSlideContent() {
    const sl = q('#frame .slide');
    if (!sl) return { title: 'Click to add title', sub: 'Click to add subtitle or takeaway', bullets: ['First key point', 'Second supporting point', 'Third action item'], img: '' };
    const h = q('h1,h2,h3', sl);
    const title = (h && h.textContent.trim()) || 'Slide Title';
    const items = qa('li,p', sl).map((x) => x.textContent.trim()).filter(Boolean);
    const sub = items[0] || 'Click to add subtitle or key insight';
    const bullets = items.length ? items.slice(0, 6) : ['Key point one', 'Key point two', 'Key point three'];
    const imgEl = q('img', sl);
    return { title, sub, bullets, img: imgEl ? imgEl.getAttribute('src') || '' : '' };
  }

  function applyLayout(layoutId, asNewSlide) {
    const spec = SLIDE_LAYOUTS.find((l) => l.id === layoutId);
    if (!spec) return false;
    if (typeof window._fc === 'function') window._fc();
    if (typeof window.hpush === 'function') window.hpush(true);
    const data = asNewSlide
      ? { title: 'Click to add title', sub: 'Click to add subtitle', bullets: ['First point', 'Second point', 'Third point'], img: '' }
      : extractSlideContent();
    const html = spec.build(data);
    if (asNewSlide) {
      const th = window.deck.slides[window.cur]?.th;
      window.deck.slides.splice(window.cur + 1, 0, { h: html, ...(th ? { th } : {}) });
      window.go(window.cur + 1);
    } else {
      window.deck.slides[window.cur].h = html;
      window.render();
    }
    if (typeof window.hpush === 'function') window.hpush(true);
    say(`Layout applied: ${spec.name}`);
    return true;
  }

  function openLayoutPicker() {
    let dlg = q('#sfv4_layout_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sfv4_layout_dlg';
      dlg.setAttribute('aria-label', 'Slide Layouts');
      document.body.appendChild(dlg);
    }
    const sl = q('#frame .slide');
    const sc = sl ? getComputedStyle(sl) : null;
    const bgCss = (sc && sc.getPropertyValue('--bg').trim()) || 'linear-gradient(135deg,#0f172a,#1e293b)';
    const acCss = (sc && sc.getPropertyValue('--ac').trim()) || '#60a5fa';
    const fgCss = (sc && sc.getPropertyValue('--fg').trim()) || '#ffffff';
    let insertMode = false;
    dlg.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px">' +
      '<div><b style="font-size:16px">Choose Slide Layout</b><div style="font-size:12px;opacity:.72">Reflow the current slide non-destructively or insert a new structured slide.</div></div>' +
      '<button type="button" class="btn" id="sfv4_ly_x">Close</button></div>' +
      '<div style="display:flex;gap:10px;align-items:center;margin-top:12px">' +
      '<div class="sfv4-seg" role="group" aria-label="Layout apply mode">' +
      '<button type="button" id="sfv4_ly_cur" class="on">Apply to current slide</button>' +
      '<button type="button" id="sfv4_ly_ins">Insert as new slide</button>' +
      '</div></div>' +
      '<div class="sfv4-ly-grid">' +
      SLIDE_LAYOUTS.map((l) => {
        const preview = l.bars.map((b, bi) => {
          const barCol = bi === 0 ? acCss : fgCss;
          if (b.cols) {
            return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:4px"><div class="sfv4-ly-bar" style="height:${b.h}px;background:${esc(fgCss)};opacity:.26"></div><div class="sfv4-ly-bar" style="height:${b.h}px;background:${esc(fgCss)};opacity:.26"></div></div>`;
          }
          return `<div class="sfv4-ly-bar" style="width:${b.w};height:${b.h}px;background:${esc(barCol)};opacity:${bi === 0 ? '.8' : '.38'}${b.mx ? ';margin:0 auto' : ''}"></div>`;
        }).join('');
        return `<button type="button" class="sfv4-ly-card" data-ly="${l.id}"><div class="sfv4-ly-thumb" style="background:${esc(bgCss)};color:${esc(fgCss)}">${preview || '<span style="opacity:.55;font-size:11px;margin:auto">Empty canvas</span>'}</div><b style="font-size:12.5px">${esc(l.name)}</b></button>`;
      }).join('') +
      '</div>';
    q('#sfv4_ly_x', dlg).onclick = () => dlg.close();
    const curBtn = q('#sfv4_ly_cur', dlg), insBtn = q('#sfv4_ly_ins', dlg);
    curBtn.onclick = () => { insertMode = false; curBtn.classList.add('on'); insBtn.classList.remove('on'); };
    insBtn.onclick = () => { insertMode = true; insBtn.classList.add('on'); curBtn.classList.remove('on'); };
    qa('.sfv4-ly-card', dlg).forEach((btn) => {
      btn.onclick = () => {
        dlg.close();
        applyLayout(btn.getAttribute('data-ly'), insertMode);
      };
    });
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  /* =========================================================================
   * 3. CORNER RADIUS HANDLE (#sfv4_rad) + DIRECT DBL-CLICK IMAGE CROP (#sfv4_crop)
   * ========================================================================= */
  let cropTarget = null;

  function initCornerRadiusAndCrop() {
    const box = q('#stagebox');
    const ov = q('#sfq_ov');
    const fr = q('#frame');
    if (!box || !fr) return;

    if (ov && !q('#sfv4_rad', ov)) {
      const rh = document.createElement('div');
      rh.id = 'sfv4_rad';
      rh.title = 'Drag horizontally to adjust corner radius';
      ov.appendChild(rh);

      rh.addEventListener('pointerdown', (ev) => {
        const el = activeEl();
        if (!el) return;
        ev.preventDefault();
        ev.stopPropagation();
        const x0 = ev.clientX;
        const r0 = parseFloat(getComputedStyle(el).borderRadius) || parseFloat(el.style.borderRadius) || 0;
        const tip = q('#sfq_tip');
        let raf = 0, lastX = x0;
        function applyR() {
          raf = 0;
          const next = Math.max(0, Math.min(180, Math.round(r0 + (lastX - x0) * 0.7)));
          el.style.borderRadius = next + 'px';
          rh.style.left = Math.min(36, Math.max(10, 12 + next * 0.35)) + 'px';
          if (tip) {
            const b = box.getBoundingClientRect();
            tip.style.display = 'block';
            tip.textContent = 'Radius: ' + next + 'px';
            tip.style.left = (lastX - b.left + 12) + 'px';
            tip.style.top = (ev.clientY - b.top + 12) + 'px';
          }
        }
        const mv = (m) => { lastX = m.clientX; if (!raf) raf = requestAnimationFrame(applyR); };
        const up = () => {
          removeEventListener('pointermove', mv);
          removeEventListener('pointerup', up);
          if (raf) { cancelAnimationFrame(raf); applyR(); }
          if (tip) tip.style.display = 'none';
          if (typeof window.commit === 'function') window.commit();
        };
        addEventListener('pointermove', mv);
        addEventListener('pointerup', up);
      });

      const syncRadHandle = () => {
        const el = activeEl();
        if (!el || el.classList.contains('s') || el.tagName === 'TABLE' || q('table,svg.sf-chart', el) || el.offsetWidth < 36) {
          rh.style.display = 'none';
          return;
        }
        const curR = parseFloat(el.style.borderRadius) || 0;
        rh.style.display = 'block';
        rh.style.left = Math.min(36, Math.max(10, 12 + curR * 0.35)) + 'px';
        rh.style.top = '12px';
      };
      if (window.sfq && typeof window.sfq.place === 'function') {
        const origPlace = window.sfq.place;
        window.sfq.place = function () {
          const r = origPlace.apply(this, arguments);
          syncRadHandle();
          return r;
        };
      }
    }

    // Double-Click Direct On-Canvas Image Crop
    if (!q('#sfv4_crop', box)) {
      const cr = document.createElement('div');
      cr.id = 'sfv4_crop';
      cr.innerHTML =
        '<div class="cbar t" data-c="t"></div>' +
        '<div class="cbar b" data-c="b"></div>' +
        '<div class="cbar l" data-c="l"></div>' +
        '<div class="cbar r" data-c="r"></div>' +
        '<div class="cbar-hint"><span id="sfv4_crop_lbl">Crop</span><button type="button" id="sfv4_crop_rst">Reset</button><button type="button" id="sfv4_crop_ok">Done</button></div>';
      box.appendChild(cr);

      function getCropInsets(img) {
        const m = /inset\(([^)]+)\)/.exec(img.style.clipPath || '');
        if (!m) return { t: 0, r: 0, b: 0, l: 0 };
        const p = m[1].split(/\s+/).map((x) => parseFloat(x) || 0);
        return { t: p[0] || 0, r: p[1] || 0, b: p[2] || 0, l: p[3] || 0 };
      }

      function applyCropInsets(img, ins) {
        const t = Math.max(0, Math.min(45, Math.round(ins.t)));
        const r = Math.max(0, Math.min(45, Math.round(ins.r)));
        const b = Math.max(0, Math.min(45, Math.round(ins.b)));
        const l = Math.max(0, Math.min(45, Math.round(ins.l)));
        img.style.clipPath = `inset(${t}% ${r}% ${b}% ${l}%)`;
        const lbl = q('#sfv4_crop_lbl', cr);
        if (lbl) lbl.textContent = `Crop ${t}% ${r}% ${b}% ${l}%`;
        placeCropBox();
      }

      function placeCropBox() {
        if (!cropTarget || !cropTarget.isConnected) { exitCrop(false); return; }
        const b = box.getBoundingClientRect();
        const ir = cropTarget.getBoundingClientRect();
        const ins = getCropInsets(cropTarget);
        const left = ir.left - b.left + (ir.width * ins.l / 100);
        const top = ir.top - b.top + (ir.height * ins.t / 100);
        const w = Math.max(20, ir.width * (100 - ins.l - ins.r) / 100);
        const h = Math.max(20, ir.height * (100 - ins.t - ins.b) / 100);
        cr.style.left = Math.round(left) + 'px';
        cr.style.top = Math.round(top) + 'px';
        cr.style.width = Math.round(w) + 'px';
        cr.style.height = Math.round(h) + 'px';
      }

      function startCrop(imgOrFx) {
        const img = imgOrFx && imgOrFx.tagName === 'IMG' ? imgOrFx : (imgOrFx && q('img', imgOrFx));
        if (!img || !fr.contains(img)) return false;
        cropTarget = img;
        cr.classList.add('on');
        placeCropBox();
        return true;
      }

      function exitCrop(save) {
        if (!cropTarget) return;
        cr.classList.remove('on');
        cropTarget = null;
        if (save && typeof window.commit === 'function') window.commit();
      }

      qa('.cbar', cr).forEach((bar) => {
        bar.addEventListener('pointerdown', (e) => {
          if (!cropTarget) return;
          e.preventDefault();
          e.stopPropagation();
          const side = bar.getAttribute('data-c');
          const ins0 = getCropInsets(cropTarget);
          const ir = cropTarget.getBoundingClientRect();
          const x0 = e.clientX, y0 = e.clientY;
          const mv = (m) => {
            const dxPct = ((m.clientX - x0) / Math.max(20, ir.width)) * 100;
            const dyPct = ((m.clientY - y0) / Math.max(20, ir.height)) * 100;
            const next = { ...ins0 };
            if (side === 't') next.t = ins0.t + dyPct;
            else if (side === 'b') next.b = ins0.b - dyPct;
            else if (side === 'l') next.l = ins0.l + dxPct;
            else if (side === 'r') next.r = ins0.r - dxPct;
            applyCropInsets(cropTarget, next);
          };
          const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
          addEventListener('pointermove', mv);
          addEventListener('pointerup', up);
        });
      });

      q('#sfv4_crop_rst', cr).onclick = () => { if (cropTarget) { cropTarget.style.removeProperty('clip-path'); placeCropBox(); } };
      q('#sfv4_crop_ok', cr).onclick = () => exitCrop(true);

      fr.addEventListener('dblclick', (e) => {
        const fx = e.target.closest && e.target.closest('.fx');
        const img = fx && q('img', fx);
        if (img) {
          e.preventDefault();
          e.stopPropagation();
          startCrop(img);
        }
      });

      document.addEventListener('pointerdown', (e) => {
        if (cropTarget && !cr.contains(e.target) && e.target !== cropTarget) exitCrop(true);
      }, true);
      document.addEventListener('keydown', (e) => {
        if (!cropTarget) return;
        if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); exitCrop(e.key === 'Enter'); }
      }, true);

      window.sfStudioV4StartCrop = startCrop;
    }
  }

  /* =========================================================================
   * 4. EQUAL-SPACING SMART GUIDES DURING DRAG
   * ========================================================================= */
  function initEqualSpacingGuides() {
    const fr = q('#frame');
    if (!fr) return;
    let gapEls = [];
    function clearGaps() { gapEls.forEach((g) => g.remove()); gapEls = []; }
    function drawGap(x, y, len, horiz, pxVal) {
      const d = document.createElement('div');
      d.className = 'sfv4_gap ' + (horiz ? 'h' : 'v');
      if (horiz) { d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.width = Math.max(4, len) + 'px'; }
      else { d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.height = Math.max(4, len) + 'px'; }
      d.innerHTML = `<span>${horiz ? '↔' : '↕'} ${Math.round(pxVal)}</span>`;
      document.body.appendChild(d);
      gapEls.push(d);
    }

    let dragging = false, raf = 0;
    document.addEventListener('pointerdown', (e) => {
      const ov = q('#sfq_ov');
      if (e.target && ov && ov.contains(e.target) && e.target.dataset.e) dragging = true;
    }, true);
    document.addEventListener('pointerup', () => { dragging = false; clearGaps(); }, true);
    document.addEventListener('pointermove', () => {
      if (!(dragging || document.body.classList.contains('sfq-body')) || !window.sfq5 || !window.sfq5.P || !window.sfq5.P.snap || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        clearGaps();
        const el = activeEl();
        const sl = q('#frame .slide');
        if (!el || !sl) return;
        const sr = sl.getBoundingClientRect();
        const k = sr.width / (window.SFW || 960);
        const items = qa('.fx', sl).filter((o) => o !== el && o.offsetWidth > 0).map((o) => ({
          el: o,
          l: parseFloat(o.style.left) || o.offsetLeft,
          t: parseFloat(o.style.top) || o.offsetTop,
          w: o.offsetWidth,
          h: o.offsetHeight
        }));
        if (items.length < 2) return;
        const gl = parseFloat(el.style.left) || el.offsetLeft;
        const gt = parseFloat(el.style.top) || el.offsetTop;
        const gw = el.offsetWidth, gh = el.offsetHeight;
        // Find equal horizontal gap across same vertical band
        const rowPeers = items.filter((o) => !(o.t + o.h < gt || o.t > gt + gh)).sort((a, b) => a.l - b.l);
        if (rowPeers.length >= 2) {
          for (let i = 0; i < rowPeers.length - 1; i++) {
            const A = rowPeers[i], B = rowPeers[i + 1];
            const gapAB = B.l - (A.l + A.w);
            if (gapAB > 4 && gapAB < 260 && Math.abs((gl - (B.l + B.w)) - gapAB) < 4) {
              drawGap(sr.left + (A.l + A.w) * k, sr.top + (gt + gh / 2) * k, gapAB * k, true, gapAB);
              drawGap(sr.left + (B.l + B.w) * k, sr.top + (gt + gh / 2) * k, gapAB * k, true, gapAB);
              break;
            }
          }
        }
      });
    }, false);
  }

  /* =========================================================================
   * 5. UNIVERSAL SLIDE PIXEL EYEDROPPER (FALLBACK WITHOUT window.EyeDropper)
   * ========================================================================= */
  async function sampleColorFallback() {
    const fr = q('#frame');
    if (!fr) return null;
    let loupe = q('#sfv4_eye_loupe');
    if (!loupe) {
      loupe = document.createElement('div');
      loupe.id = 'sfv4_eye_loupe';
      loupe.innerHTML = '<i></i><span>#FFFFFF</span>';
      document.body.appendChild(loupe);
    }
    let ctx = null, cvW = 960, cvH = 540;
    try {
      if (window.sfCanvasZoom && window.sfCanvasZoom.renderHiDpi) {
        const snap = await window.sfCanvasZoom.renderHiDpi(window.cur || 0, 1, false);
        const im = new Image();
        im.src = URL.createObjectURL(snap.blob);
        await new Promise((ok) => { im.onload = ok; im.onerror = ok; });
        const cv = document.createElement('canvas');
        cv.width = snap.width; cv.height = snap.height;
        ctx = cv.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(im, 0, 0);
        URL.revokeObjectURL(im.src);
      }
    } catch (_) {}

    function colorAt(cx, cy) {
      const sl = q('#frame .slide');
      if (ctx && sl) {
        const sr = sl.getBoundingClientRect();
        const x = Math.max(0, Math.min(cvW - 1, Math.round((cx - sr.left) / sr.width * cvW)));
        const y = Math.max(0, Math.min(cvH - 1, Math.round((cy - sr.top) / sr.height * cvH)));
        const d = ctx.getImageData(x, y, 1, 1).data;
        if (d[3] > 0) return '#' + [d[0], d[1], d[2]].map((v) => ('0' + v.toString(16)).slice(-2)).join('').toUpperCase();
      }
      const under = document.elementFromPoint(cx, cy);
      if (under) {
        const rgb = getComputedStyle(under).backgroundColor;
        const m = /(\d+),\s*(\d+),\s*(\d+)/.exec(rgb || '');
        if (m) return '#' + [1, 2, 3].map((i) => ('0' + (+m[i]).toString(16)).slice(-2)).join('').toUpperCase();
      }
      return '#3B5BFF';
    }

    return new Promise((resolve) => {
      document.body.style.cursor = 'crosshair';
      loupe.style.display = 'flex';
      const mv = (e) => {
        const hex = colorAt(e.clientX, e.clientY);
        loupe.style.left = (e.clientX + 16) + 'px';
        loupe.style.top = (e.clientY + 16) + 'px';
        q('i', loupe).style.background = hex;
        q('span', loupe).textContent = hex;
      };
      const done = (hex) => {
        removeEventListener('pointermove', mv, true);
        removeEventListener('pointerdown', pickClick, true);
        removeEventListener('keydown', escKey, true);
        document.body.style.cursor = '';
        loupe.style.display = 'none';
        resolve(hex);
      };
      const pickClick = (e) => {
        e.preventDefault(); e.stopPropagation();
        done(colorAt(e.clientX, e.clientY));
      };
      const escKey = (e) => { if (e.key === 'Escape') { e.preventDefault(); done(null); } };
      addEventListener('pointermove', mv, true);
      addEventListener('pointerdown', pickClick, true);
      addEventListener('keydown', escKey, true);
    });
  }

  function wireUniversalEyedropper() {
    qa('#t2 button').forEach((btn) => {
      if (btn.textContent.trim() === 'Eyedropper' && !btn.__sfv4Eye) {
        btn.__sfv4Eye = 1;
        btn.onclick = async () => {
          const el = activeEl();
          let hex = null;
          if (window.EyeDropper) {
            try { hex = (await new window.EyeDropper().open()).sRGBHex; } catch (_) { hex = null; }
          }
          if (!hex) hex = await sampleColorFallback();
          if (!hex) return;
          if (hasRangeSelection()) document.execCommand('foreColor', false, hex);
          else if (el) {
            if (el.dataset.shape) el.style.color = hex;
            else el.style.backgroundColor = hex;
          }
          if (typeof window.commit === 'function') window.commit();
          say('Sampled ' + hex);
        };
      }
    });
  }

  /* =========================================================================
   * 6. CONTEXT MENU PARITY & STATUS BAR VIEW SWITCHER
   * ========================================================================= */
  function enrichContextMenuAndStatusBar() {
    const cm = q('#sfq_cm');
    if (cm && !cm.__sfv4Hook) {
      cm.__sfv4Hook = 1;
      new MutationObserver(() => {
        if (!cm.classList.contains('on') || q('[data-sfv4cm]', cm)) return;
        const el = activeEl();
        if (!el) return;
        const addBtn = (label, shortcut, fn) => {
          const b = document.createElement('button');
          b.type = 'button'; b.setAttribute('role', 'menuitem'); b.setAttribute('data-sfv4cm', '1');
          b.innerHTML = `<span>${esc(label)}</span><small>${esc(shortcut || '')}</small>`;
          b.onclick = () => { cm.classList.remove('on'); fn(); };
          cm.appendChild(b);
        };
        const hr = document.createElement('hr'); hr.setAttribute('data-sfv4cm', '1'); cm.appendChild(hr);
        const img = q('img', el);
        if (img) addBtn('Crop image', 'Dbl-click', () => window.sfStudioV4StartCrop && window.sfStudioV4StartCrop(img));
        addBtn('Format painter (Copy style)', '', () => {
          const cs = getComputedStyle(el);
          window.__sfV4CopiedStyle = { background: el.style.background || cs.backgroundColor, color: el.style.color || cs.color, borderRadius: el.style.borderRadius, border: el.style.border, boxShadow: el.style.boxShadow, fontFamily: el.style.fontFamily };
          say('Style copied — right-click target to Paste style');
        });
        if (window.__sfV4CopiedStyle) {
          addBtn('Paste style', '', () => {
            Object.assign(el.style, window.__sfV4CopiedStyle);
            if (typeof window.commit === 'function') window.commit();
          });
        }
        addBtn('Change slide layout…', '', openLayoutPicker);
      }).observe(cm, { attributes: true, attributeFilter: ['class'] });
    }

    // Collapsible Left Slide Rail Toggle inside #sf_s10
    const s10 = q('#sf_s10');
    if (s10 && !q('#sf_side_tog', s10)) {
      const rt = document.createElement('button');
      rt.type = 'button';
      rt.id = 'sf_side_tog';
      const setSideMin = (min) => {
        document.body.classList.toggle('sf-side-min', min);
        rt.textContent = min ? '▤ Slides' : '◧ Slides';
        rt.title = min ? 'Show slide thumbnail rail' : 'Collapse slide thumbnail rail';
        rt.setAttribute('aria-pressed', min ? 'false' : 'true');
        try { localStorage.setItem('sf_side_min', min ? '1' : '0'); } catch (_) {}
        requestAnimationFrame(() => { if (typeof window.sfFitNow === 'function') window.sfFitNow(); });
      };
      rt.onclick = () => setSideMin(!document.body.classList.contains('sf-side-min'));
      s10.insertBefore(rt, s10.firstChild);
      let savedMin = false;
      try { savedMin = localStorage.getItem('sf_side_min') === '1'; } catch (_) {}
      setSideMin(savedMin);
    }

    // Status Bar Quick View Switcher inside #sf_s10
    if (s10 && !q('#sfv4_views', s10)) {
      const vw = document.createElement('div');
      vw.id = 'sfv4_views';
      vw.setAttribute('role', 'group');
      vw.setAttribute('aria-label', 'Presentation views');
      vw.innerHTML =
        '<button type="button" data-vw="normal" class="on" title="Normal View">Normal</button>' +
        '<button type="button" data-vw="sorter" title="Slide Sorter">Sorter</button>' +
        '<button type="button" data-vw="master" title="Slide Master">Master</button>' +
        '<button type="button" data-vw="reading" title="Reading View">Reading</button>' +
        '<button type="button" data-vw="present" title="Start Slideshow (F5)">Present</button>';
      const z = q('#sf_s07_zoom', s10);
      if (z) s10.insertBefore(vw, z);
      else s10.appendChild(vw);

      const syncNormal = () => {
        const srtOpen = !!(q('#srt') && q('#srt').hasAttribute('open'));
        if (!srtOpen && !(q('#pres')?.classList.contains('on'))) {
          qa('button', vw).forEach((x) => x.classList.toggle('on', x.getAttribute('data-vw') === 'normal'));
        }
      };
      const srtEl = q('#srt');
      if (srtEl && !srtEl.__sfVwObs) {
        srtEl.__sfVwObs = 1;
        new MutationObserver(syncNormal).observe(srtEl, { attributes: true, attributeFilter: ['open'] });
        srtEl.addEventListener('close', syncNormal);
      }

      qa('button', vw).forEach((b) => {
        b.onclick = () => {
          const m = b.getAttribute('data-vw');
          qa('button', vw).forEach((x) => x.classList.toggle('on', x === b));
          if (m === 'sorter') q('#srb')?.click();
          else if (m === 'master') q('#sfM')?.click();
          else if (m === 'reading') window.sfViewsPro?.openReading?.();
          else if (m === 'present') q('#play')?.click();
          else {
            const srt = q('#srt'); if (srt?.open) srt.close();
            syncNormal();
          }
        };
      });
    }
  }

  /* =========================================================================
   * 7. SLIDESHOW PRO: WHITEOUT (W), LASER TRAIL, SLIDE GRID (G) & DOCKED PRESENTER
   * ========================================================================= */
  function initSlideshowUpgrades() {
    const pres = q('#pres');
    if (!pres) return;

    if (!q('#sfv4_white_curtain', pres)) {
      const wc = document.createElement('div');
      wc.id = 'sfv4_white_curtain';
      pres.appendChild(wc);
    }

    // Smooth Glowing Laser Trail
    if (!q('#sfv4_lz_trail', pres)) {
      const cv = document.createElement('canvas');
      cv.id = 'sfv4_lz_trail';
      pres.appendChild(cv);
      const pts = [];
      let raf = 0;
      const drawTrail = () => {
        raf = 0;
        if (!pres.classList.contains('on') || !pres.classList.contains('lz')) return;
        if (cv.width !== pres.clientWidth || cv.height !== pres.clientHeight) {
          cv.width = pres.clientWidth; cv.height = pres.clientHeight;
        }
        const ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, cv.width, cv.height);
        const now = performance.now();
        while (pts.length && now - pts[0].t > 380) pts.shift();
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1], p1 = pts[i];
          const alpha = Math.max(0, 1 - (now - p1.t) / 380);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(255,30,66,${(alpha * 0.7).toFixed(2)})`;
          ctx.lineWidth = Math.max(2, alpha * 6);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        if (pts.length) raf = requestAnimationFrame(drawTrail);
      };
      pres.addEventListener('mousemove', (e) => {
        if (!pres.classList.contains('lz')) return;
        pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (pts.length > 26) pts.shift();
        if (!raf) raf = requestAnimationFrame(drawTrail);
      });
    }

    // Live Slide Navigator Grid (G key in slideshow)
    let grid = q('#sfv4_pres_grid', pres);
    if (!grid) {
      grid = document.createElement('div');
      grid.id = 'sfv4_pres_grid';
      grid.innerHTML =
        '<div class="pg-hd"><b style="font-size:17px">All Slides — Click to Jump (G / Esc to close)</b><button type="button" class="btn" id="sfv4_pg_x" style="color:#fff;border-color:#475569">Close</button></div>' +
        '<div class="pg-cards"></div>';
      pres.appendChild(grid);
      grid.onclick = (e) => e.stopPropagation();
      q('#sfv4_pg_x', grid).onclick = () => grid.classList.remove('on');
    }

    function openPresGrid() {
      const wrap = q('.pg-cards', grid);
      const sw = window.SFW || 960, sh = window.SFH || 540;
      const k = 220 / sw;
      wrap.innerHTML = '';
      (window.deck?.slides || []).forEach((s, idx) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'pg-card' + (idx === window.pi ? ' cur' : '');
        const pl = typeof window.plain === 'function' ? window.plain(s.h) : s.h;
        card.innerHTML = `<div class="pg-th"><div class="slide" data-th="${esc(s.th || window.deck.theme || 'white')}" style="width:${sw}px;height:${sh}px;transform:scale(${k.toFixed(3)})">${pl}</div></div><div style="margin-top:5px;font-size:12px;font-weight:600">Slide ${idx + 1}</div>`;
        card.onclick = (ev) => {
          ev.stopPropagation();
          grid.classList.remove('on');
          if (typeof window.pi !== 'undefined') window.pi = idx;
          if (typeof window.show === 'function') window.show();
        };
        wrap.appendChild(card);
      });
      grid.classList.add('on');
    }

    // Add Grid & Presenter Dock quick buttons inside #pctl if present
    const pctl = q('#pctl', pres);
    if (pctl && !q('#sfv4_pc_g', pctl)) {
      const gbtn = document.createElement('button');
      gbtn.id = 'sfv4_pc_g'; gbtn.textContent = '▦ Slides (G)';
      gbtn.onclick = (e) => { e.stopPropagation(); openPresGrid(); };
      const pbtn = document.createElement('button');
      pbtn.id = 'sfv4_pc_pv'; pbtn.textContent = 'Presenter';
      pbtn.onclick = (e) => { e.stopPropagation(); openDockedPresenter(); };
      pctl.append(gbtn, pbtn);
    }

    window.addEventListener('keydown', (e) => {
      if (!pres.classList.contains('on')) return;
      const k = (e.key || '').toLowerCase();
      if (k === 'w') {
        e.preventDefault(); e.stopImmediatePropagation();
        pres.classList.remove('blk');
        pres.classList.toggle('wht');
      } else if (k === 'g') {
        e.preventDefault(); e.stopImmediatePropagation();
        if (grid.classList.contains('on')) grid.classList.remove('on');
        else openPresGrid();
      } else if (k === 'escape' && grid.classList.contains('on')) {
        e.preventDefault(); e.stopImmediatePropagation();
        grid.classList.remove('on');
      }
    }, true);

    // Inline Docked Presenter View (Popup-Free)
    let dock = q('#sfv4_pres_dock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'sfv4_pres_dock';
      dock.setAttribute('aria-label', 'Presenter View');
      dock.innerHTML =
        '<div class="sfv4-pd-top">' +
        '<b>Presenter View</b>' +
        '<span id="sfv4_pd_slide" style="font-weight:700;color:#60a5fa"></span>' +
        '<span id="sfv4_pd_timer" style="font:700 18px ui-monospace,monospace;margin-left:10px">00:00</span>' +
        '<button type="button" class="btn" id="sfv4_pd_rst" style="padding:3px 8px">Reset timer</button>' +
        '<span style="flex:1"></span>' +
        '<button type="button" class="btn" id="sfv4_pd_prev">◀ Prev</button>' +
        '<button type="button" class="btn p" id="sfv4_pd_next">Next ▶</button>' +
        '<button type="button" class="btn" id="sfv4_pd_blk">Black (B)</button>' +
        '<button type="button" class="btn" id="sfv4_pd_wht">White (W)</button>' +
        '<button type="button" class="btn" id="sfv4_pd_close">Exit Presenter</button>' +
        '</div>' +
        '<div class="sfv4-pd-body">' +
        '<div class="sfv4-pd-stage"><div><small style="opacity:.7">CURRENT SLIDE</small><div class="sfv4-pd-box" id="sfv4_pd_cur"></div></div></div>' +
        '<div class="sfv4-pd-side">' +
        '<div><small style="opacity:.7">NEXT SLIDE</small><div class="sfv4-pd-box" id="sfv4_pd_nxt"></div></div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between"><small style="opacity:.7">SPEAKER NOTES</small><span><button type="button" class="btn" id="sfv4_pd_nf_m">A−</button> <button type="button" class="btn" id="sfv4_pd_nf_p">A+</button></span></div>' +
        '<div class="sfv4-pd-notes" id="sfv4_pd_notes" style="font-size:18px"></div>' +
        '</div></div>';
      document.body.appendChild(dock);
    }

    let pdStart = 0, pdTimer = 0, pdNoteFs = 18;
    function renderMini(targetId, idx) {
      const box = q('#' + targetId, dock);
      if (!box) return;
      const slides = window.deck?.slides || [];
      if (idx < 0 || idx >= slides.length) {
        box.innerHTML = '<div style="display:grid;place-items:center;height:100%;opacity:.6">End of presentation</div>';
        return;
      }
      const sw = window.SFW || 960, sh = window.SFH || 540;
      const s = slides[idx];
      const pl = typeof window.plain === 'function' ? window.plain(s.h) : s.h;
      const w = box.clientWidth || 480;
      const k = w / sw;
      box.innerHTML = `<div class="slide" data-th="${esc(s.th || window.deck.theme || 'white')}" style="width:${sw}px;height:${sh}px;transform:scale(${k.toFixed(4)})">${pl}</div>`;
    }

    function refreshDockedPresenter() {
      if (!dock.classList.contains('on')) return;
      const idx = typeof window.pi === 'number' ? window.pi : (window.cur || 0);
      const total = (window.deck?.slides || []).length;
      q('#sfv4_pd_slide', dock).textContent = `Slide ${idx + 1} / ${total}`;
      q('#sfv4_pd_notes', dock).textContent = window.deck?.slides?.[idx]?.n || '(No speaker notes for this slide)';
      renderMini('sfv4_pd_cur', idx);
      renderMini('sfv4_pd_nxt', idx + 1);
    }

    function closeDockedPresenter() {
      dock.classList.remove('on');
      clearInterval(pdTimer); pdTimer = 0;
    }

    function openDockedPresenter() {
      if (typeof window.pi === 'undefined' || !pres.classList.contains('on')) {
        window.pi = window.cur || 0;
      }
      pdStart = Date.now();
      dock.classList.add('on');
      clearInterval(pdTimer);
      pdTimer = setInterval(() => {
        if (!dock.classList.contains('on')) { clearInterval(pdTimer); pdTimer = 0; return; }
        const sec = Math.floor((Date.now() - pdStart) / 1000);
        q('#sfv4_pd_timer', dock).textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
      }, 1000);
      refreshDockedPresenter();
      requestAnimationFrame(refreshDockedPresenter);
    }

    q('#sfv4_pd_close', dock).onclick = closeDockedPresenter;
    q('#sfv4_pd_rst', dock).onclick = () => { pdStart = Date.now(); q('#sfv4_pd_timer', dock).textContent = '00:00'; };
    q('#sfv4_pd_prev', dock).onclick = () => { window.pi = Math.max(0, (window.pi || 0) - 1); if (pres.classList.contains('on') && typeof window.show === 'function') window.show(); refreshDockedPresenter(); };
    q('#sfv4_pd_next', dock).onclick = () => { const mx = (window.deck?.slides?.length || 1) - 1; window.pi = Math.min(mx, (window.pi || 0) + 1); if (pres.classList.contains('on') && typeof window.show === 'function') window.show(); refreshDockedPresenter(); };
    q('#sfv4_pd_blk', dock).onclick = () => pres.classList.toggle('blk');
    q('#sfv4_pd_wht', dock).onclick = () => pres.classList.toggle('wht');
    q('#sfv4_pd_nf_m', dock).onclick = () => { pdNoteFs = Math.max(12, pdNoteFs - 2); q('#sfv4_pd_notes', dock).style.fontSize = pdNoteFs + 'px'; };
    q('#sfv4_pd_nf_p', dock).onclick = () => { pdNoteFs = Math.min(36, pdNoteFs + 2); q('#sfv4_pd_notes', dock).style.fontSize = pdNoteFs + 'px'; };
    addEventListener('resize', refreshDockedPresenter);
    document.addEventListener('keydown', (e) => {
      if (!dock.classList.contains('on')) return;
      if (e.key === 'Escape') { e.preventDefault(); closeDockedPresenter(); }
      else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); q('#sfv4_pd_next', dock).click(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); q('#sfv4_pd_prev', dock).click(); }
    }, true);

    V4.openDockedPresenter = openDockedPresenter;
    V4.openPresGrid = openPresGrid;
    V4.toggleUndoMenu = toggleUndoMenu;
    V4.openColorPopover = openColorPopover;
    V4.layouts = SLIDE_LAYOUTS;
  }

  /* =========================================================================
   * 8. WIRE HOOKS & RIBBON AFTER RENDER
   * ========================================================================= */
  window.sfRibbonAfterRender = function (tab, body) {
    mountRibbonTypographyControls(tab, body);
    if (tab === 'Slide Show') {
      const startGrp = qa('.g', body).find((g) => q('.gl', g)?.textContent === 'Start');
      const gi = startGrp && q('.gi', startGrp);
      if (gi && !q('#sf_v4_dp_rb', gi)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.id = 'sf_v4_dp_rb';
        b.textContent = 'Docked Presenter';
        b.title = 'Open inline dual-pane Presenter View (no popup required)';
        b.onclick = () => V4.openDockedPresenter();
        gi.appendChild(b);
      }
    }
  };

  function boot() {
    initCornerRadiusAndCrop();
    initEqualSpacingGuides();
    wireUniversalEyedropper();
    enrichContextMenuAndStatusBar();
    initSlideshowUpgrades();

    const oldPick = window.pick;
    if (typeof oldPick === 'function' && !oldPick.__sfv4) {
      window.pick = function () {
        const r = oldPick.apply(this, arguments);
        syncRibbonFontUI();
        return r;
      };
      window.pick.__sfv4 = 1;
    }

    const rb = window.sfRibbon;
    if (rb && typeof rb.render === 'function') {
      const b = q('#sf_rb .rb');
      if (b && rb.state?.tab === 'Home') mountRibbonTypographyControls('Home', b);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
})();
