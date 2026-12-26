/* SlideBeta V3 Timeline Scrubber, Design Intelligence & Power-User Productivity Suite:
   - Continuous Web Animations Timeline Scrubber (0..maxDur) + Animation Painter
   - Non-destructive Design Intelligence (Overflow, Overlap, Contrast, Font Pairings, Palettes)
   - Global Replace Font & Color, Customizable QAT, Custom Shortcuts, Recent Decks & Export Presets */
(function () {
  'use strict';
  if (window.sfTimelineV3 && window.sfDesignIntel && window.sfProductivityV3) return;

  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* =========================================================================
   * 1. INTERACTIVE ANIMATION TIMELINE SCRUBBER + ANIMATION PAINTER
   * ========================================================================= */
  let scrubCur = 0;
  let painterCopied = null;
  let painterArmed = false;

  function computeTimelineStats(sl) {
    if (!sl) return { rows: [], maxDur: 1 };
    if (window.sfAnim && typeof window.sfAnim.plan === 'function') {
      const rows = window.sfAnim.plan(sl) || [];
      let t = 0;
      const off = [0];
      rows.forEach((r) => {
        if (r.step >= off.length) off[r.step] = t + 0.5;
        t = Math.max(t, (off[r.step] || 0) + (r.end || 0));
      });
      return { rows: rows, maxDur: Math.max(1, Math.round(t * 100) / 100), off: off };
    }
    const els = qa('[data-an]', sl);
    let maxD = 1;
    els.forEach((el, idx) => {
      const st = (+el.dataset.ay || 0) + idx * 0.35;
      const dur = (+el.dataset.ad || 0.6) + (+el.dataset.amd || 0);
      maxD = Math.max(maxD, st + dur);
    });
    return { rows: els, maxDur: Math.round(maxD * 100) / 100, off: [0] };
  }

  function seekTimeline(tSec) {
    const sl = q('#frame .slide');
    if (!sl) return { t: 0, maxDur: 1, animated: 0 };
    const stats = computeTimelineStats(sl);
    const maxD = stats.maxDur || 1;
    const t = Math.max(0, Math.min(maxD, +tSec || 0));
    scrubCur = t;

    let count = 0;
    const rows = stats.rows || [];
    if (rows.length && rows[0].el) {
      rows.forEach((r) => {
        const el = r.el;
        if (!el || !el.dataset.an) return;
        const stepOff = (stats.off && stats.off[r.step]) || 0;
        const delay = stepOff + (r.begin || 0);
        const dur = Math.max(0.1, r.eDur || 0.6);
        el.style.animation = `an${el.dataset.an} ${dur}s ${el.dataset.ae || 'ease'} ${delay}s both`;
        el.style.animationPlayState = 'paused';
        count++;
      });
    } else {
      qa('[data-an]', sl).forEach((el, idx) => {
        const dur = Math.max(0.1, +el.dataset.ad || 0.6);
        const delay = (+el.dataset.ay || 0) + idx * 0.35;
        el.style.animation = `an${el.dataset.an} ${dur}s ${el.dataset.ae || 'ease'} ${delay}s both`;
        el.style.animationPlayState = 'paused';
        count++;
      });
    }

    try {
      const anims = typeof sl.getAnimations === 'function' ? sl.getAnimations({ subtree: true }) : [];
      anims.forEach((a) => {
        try {
          a.pause();
          a.currentTime = t * 1000;
        } catch (_) {}
      });
    } catch (_) {}

    updateScrubberUI(t, maxD);
    return { t: t, maxDur: maxD, animated: count };
  }

  function updateScrubberUI(t, maxD) {
    const inp = q('#sf_tl_scrub');
    const lbl = q('#sf_tl_time');
    if (inp) {
      inp.max = String(Math.max(1, maxD));
      inp.value = String(t);
    }
    if (lbl) lbl.textContent = t.toFixed(2) + 's / ' + maxD.toFixed(2) + 's';
    // Move visual cursor line inside .tr timeline tracks
    qa('#sfa_tl .tr').forEach((tr) => {
      let ph = q('.sf-tl-playhead', tr);
      if (!ph) {
        ph = document.createElement('i');
        ph.className = 'sf-tl-playhead';
        ph.style.cssText = 'position:absolute;top:0;bottom:0;width:2px;background:#ef4444;pointer-events:none;z-index:4';
        tr.style.position = 'relative';
        tr.appendChild(ph);
      }
      ph.style.left = Math.max(0, Math.min(100, (t / Math.max(0.1, maxD)) * 100)).toFixed(2) + '%';
    });
  }

  function copyAnimFromSelected() {
    const curEl = window.sel && q('#frame .slide') && q('#frame .slide').contains(window.sel) ? window.sel : null;
    if (!curEl) return false;
    if (window.sfAnimClock && typeof window.sfAnimClock.copyAnim === 'function') {
      painterCopied = window.sfAnimClock.copyAnim(curEl);
    } else {
      painterCopied = {
        an: curEl.dataset.an || '',
        as: curEl.dataset.as || '',
        ay: curEl.dataset.ay || '',
        ad: curEl.dataset.ad || '',
        ae: curEl.dataset.ae || '',
        arep: curEl.dataset.arep || '',
        anl: curEl.dataset.anl || ''
      };
    }
    painterArmed = true;
    const btn = q('#sf_tl_painter');
    if (btn) btn.style.outline = '2px solid #f59e0b';
    return true;
  }

  function pasteAnimToElement(targetEl) {
    if (!targetEl || !painterCopied) return false;
    if (window.sfAnimClock && typeof window.sfAnimClock.pasteAnim === 'function') {
      window.sfAnimClock.pasteAnim(targetEl);
    } else {
      ['an', 'as', 'ay', 'ad', 'ae', 'arep', 'anl'].forEach((k) => {
        if (painterCopied[k]) targetEl.dataset[k] = painterCopied[k];
        else delete targetEl.dataset[k];
      });
      if (typeof window.commit === 'function') window.commit();
    }
    painterArmed = false;
    const btn = q('#sf_tl_painter');
    if (btn) btn.style.outline = '';
    return true;
  }

  function ensureTimelineScrubber() {
    const tl = q('#sfa_tl');
    if (!tl) return;
    if (!q('#sfa_scrubber_bar', tl)) {
      const bar = document.createElement('div');
      bar.id = 'sfa_scrubber_bar';
      bar.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 8px;margin-top:6px;border-radius:8px;background:rgba(15,23,42,0.08);border:1px solid var(--ul,#475569);font-size:12px';
      bar.innerHTML =
        '<b style="font-size:11px;white-space:nowrap">Playhead Scrub</b>' +
        '<button type="button" id="sf_tl_reset" title="Jump to 0.00s" style="padding:2px 6px;font-size:11px">⏮ 0s</button>' +
        '<input type="range" id="sf_tl_scrub" min="0" max="5" step="0.05" value="0" aria-label="Animation timeline scrubber" style="flex:1;accent-color:#ef4444;cursor:pointer">' +
        '<span id="sf_tl_time" style="font-variant-numeric:tabular-nums;min-width:86px;text-align:right;font-size:11px">0.00s / 1.00s</span>' +
        '<button type="button" id="sf_tl_painter" title="Copy animation from selected element & apply to next clicked item" style="padding:2px 8px;font-size:11px">Anim Painter</button>';
      tl.appendChild(bar);
      q('#sf_tl_scrub', bar).oninput = (e) => seekTimeline(parseFloat(e.target.value));
      q('#sf_tl_reset', bar).onclick = () => {
        if (window.sfAnimClock && window.sfAnimClock.cancel) window.sfAnimClock.cancel();
        seekTimeline(0);
      };
      q('#sf_tl_painter', bar).onclick = () => {
        if (!copyAnimFromSelected()) alert('Select an animated object on the slide first.');
      };
    }
    const stats = computeTimelineStats(q('#frame .slide'));
    updateScrubberUI(scrubCur, stats.maxDur);
  }

  function initTimelineObserver() {
    const tl = q('#sfa_tl');
    if (tl && !tl.__sfScrubObs) {
      tl.__sfScrubObs = 1;
      const mo = new MutationObserver(() => {
        if (!q('#sfa_scrubber_bar', tl)) ensureTimelineScrubber();
      });
      mo.observe(tl, { childList: true });
      ensureTimelineScrubber();
    }
    const fr = q('#frame');
    if (fr && !fr.__sfPaintClick) {
      fr.__sfPaintClick = 1;
      fr.addEventListener('click', (e) => {
        if (!painterArmed) return;
        const target = e.target.closest && e.target.closest('.fx,.card,.tile,h1,h2,p,img,svg,.chart,table');
        if (target && fr.contains(target)) {
          pasteAnimToElement(target);
        }
      }, true);
    }
  }

  window.sfTimelineV3 = {
    seek: seekTimeline,
    getDuration: () => computeTimelineStats(q('#frame .slide')).maxDur,
    copyPainter: copyAnimFromSelected,
    pastePainter: pasteAnimToElement,
    ensureUI: ensureTimelineScrubber
  };

  /* =========================================================================
   * 2. DESIGN INTELLIGENCE ENGINE (Overflow, Overlap, Contrast, Pairings)
   * ========================================================================= */
  const cvx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  function parseRgbStr(s) { /* any CSS colour, including color-mix() and oklch() */
    if (!s || !cvx) return null;
    cvx.clearRect(0, 0, 1, 1); cvx.fillStyle = 'rgba(0,0,0,0)'; cvx.fillStyle = s; cvx.fillRect(0, 0, 1, 1);
    const d = cvx.getImageData(0, 0, 1, 1).data;
    return { r: d[0], g: d[1], b: d[2], a: d[3] / 255 };
  }

  function relLum(rgb) {
    const c = [rgb.r, rgb.g, rgb.b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function contrastRatio(c1, c2) {
    const l1 = relLum(c1), l2 = relLum(c2);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  /* Colours behind an element: one for a flat fill, every stop for a gradient, null over a picture (it cannot be judged by colour). */
  function findEffectiveBg(el) {
    const over = [];
    for (let c = el; c && c.nodeType === 1; c = c.parentElement) {
      const cs = getComputedStyle(c);
      if (/url\(/.test(cs.backgroundImage)) return null;
      const stops = cs.webkitBackgroundClip === 'text' ? null : cs.backgroundImage.match(/(?:rgba?|hsla?|color|oklch|oklab|lab|lch)\([^()]*\)|#[0-9a-f]{3,8}\b/gi);
      let L = stops ? stops.map(parseRgbStr) : null;
      if (!L || L.some((x) => x.a < 1)) { const b = parseRgbStr(cs.backgroundColor); if (b && b.a) { if (b.a === 1 || !L) L = [b]; } else if (!L) L = null; }
      if (L) { over.push(L); if (L.every((x) => x.a === 1)) break; }
      if (c.classList.contains('slide')) break;
    }
    const mix = (t, b) => ({ r: t.r * t.a + b.r * (1 - t.a), g: t.g * t.a + b.g * (1 - t.a), b: t.b * t.a + b.b * (1 - t.a), a: 1 });
    let base = [{ r: 255, g: 255, b: 255, a: 1 }];
    over.reverse().forEach((L) => { base = L.every((x) => x.a === 1) ? L : base.flatMap((b) => L.map((t) => mix(t, b))).slice(0, 24); });
    return base;
  }

  function scanSlideDesign(slideIndex) {
    const idx = slideIndex == null ? (window.cur || 0) : slideIndex;
    const issues = [];
    const frSlide = q('#frame .slide');
    let sl = null;
    let tempHost = null;

    if (idx === (window.cur || 0) && frSlide) {
      sl = frSlide;
    } else if (window.deck && window.deck.slides[idx]) {
      tempHost = document.createElement('div');
      tempHost.style.cssText = 'position:fixed;left:-99999px;top:0;width:960px;height:540px;pointer-events:none';
      sl = document.createElement('div');
      sl.className = 'slide';
      if (window.deck.slides[idx].th) sl.dataset.th = window.deck.slides[idx].th;
      sl.innerHTML = window.deck.slides[idx].h || '';
      tempHost.appendChild(sl);
      document.body.appendChild(tempHost);
    }
    if (!sl) return { slide: idx, issues: [], fonts: [], colors: [] };

    const slRect = sl.getBoundingClientRect();
    const scaleX = (slRect.width || 960) / (window.SFW || 960);
    const scaleY = (slRect.height || 540) / (window.SFH || 540);
    const nodes = qa('.fx,.card,.tile,h1,h2,h3,p,ul,ol,table,.chart,img', sl).filter((el) => !el.closest('.ftr,.sfm,svg'));

    const boxes = [];
    const fontSet = new Set();

    nodes.forEach((el) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return;
      const label = (el.getAttribute('data-nm') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 28);
      const ff = (cs.fontFamily || '').split(',')[0].replace(/["']/g, '').trim();
      if (ff && (el.textContent || '').trim()) fontSet.add(ff);

      // 1. Text Overflow
      if (el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 8 && (el.textContent || '').trim().length > 10) {
        issues.push({
          type: 'overflow',
          severity: 'warning',
          label: label,
          sfid: el.getAttribute('data-sfid') || '',
          message: `Text overflows container (${el.scrollHeight}px vs ${el.clientHeight}px) on "${label}"`
        });
      }

      // 2. Stage Bounds Overflow
      const r = el.getBoundingClientRect();
      const x = (r.left - slRect.left) / scaleX;
      const y = (r.top - slRect.top) / scaleY;
      const w = r.width / scaleX;
      const h = r.height / scaleY;
      if (w > 4 && h > 4) {
        if (x < -12 || y < -12 || x + w > (window.SFW || 960) + 12 || y + h > (window.SFH || 540) + 12) {
          issues.push({
            type: 'out_of_bounds',
            severity: 'warning',
            label: label,
            sfid: el.getAttribute('data-sfid') || '',
            message: `"${label}" extends outside the 960×540 canvas`
          });
        }
        // Only track non-nested top-level siblings for overlap check
        if (!nodes.some((other) => other !== el && other.contains(el))) {
          let X = x, Y = y, W = w, H = h;
          const plainBox = !el.querySelector('img,svg,table,video,canvas,iframe') && !cs.backgroundImage.includes('(') && !(parseRgbStr(cs.backgroundColor) || {}).a && !parseFloat(cs.borderTopWidth);
          if (plainBox) { /* text spans less than its box, so use the lines themselves */
            const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), rg = document.createRange(), L = [];
            for (let n = w.nextNode(); n; n = w.nextNode()) if (n.nodeValue.trim()) { rg.selectNodeContents(n); [].forEach.call(rg.getClientRects(), (z) => { if (z.width && z.height) L.push(z); }); }
            if (!L.length) return;
            const l = Math.min(...L.map((z) => z.left)), t = Math.min(...L.map((z) => z.top));
            X = (l - slRect.left) / scaleX; Y = (t - slRect.top) / scaleY; W = (Math.max(...L.map((z) => z.right)) - l) / scaleX; H = (Math.max(...L.map((z) => z.bottom)) - t) / scaleY;
          }
          boxes.push({ el: el, label: label, x: X, y: Y, w: W, h: H, sfid: el.getAttribute('data-sfid') || '' });
        }
      }

      // 3. Contrast Check
      if ((el.textContent || '').trim() && !el.closest('[data-sf-decor="1"]')) {
        const fg = parseRgbStr(cs.color);
        const bg = findEffectiveBg(el);
        if (fg && bg) {
          const ratio = Math.min.apply(null, bg.map((b) => contrastRatio(fg, b)));
          const minRatio = parseFloat(cs.fontSize) >= 24 ? 3.0 : 4.5;
          if (ratio < minRatio) {
            issues.push({
              type: 'contrast',
              severity: 'warning',
              label: label,
              sfid: el.getAttribute('data-sfid') || '',
              message: `Low text contrast (${ratio.toFixed(1)}:1 < ${minRatio}:1) on "${label}"`
            });
          }
        }
      }
    });

    // 4. Significant Sibling Bounding Overlap
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        if (a.el.hasAttribute('data-conn-from') || b.el.hasAttribute('data-conn-from')) continue;
        const ix = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
        const iy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
        const inter = ix * iy;
        const smaller = Math.min(a.w * a.h, b.w * b.h);
        if (smaller > 400 && inter / smaller > 0.25) {
          issues.push({
            type: 'overlap',
            severity: 'warning',
            label: a.label + ' ↔ ' + b.label,
            sfid: a.sfid,
            message: `Significant overlap (${Math.round((inter / smaller) * 100)}%) between "${a.label}" and "${b.label}"`
          });
        }
      }
    }

    // 5. Font Consistency (> 3 font families on one slide)
    const fonts = Array.from(fontSet);
    if (fonts.length > 3) {
      issues.push({
        type: 'fonts',
        severity: 'info',
        label: fonts.join(', '),
        message: `Uses ${fonts.length} different font families (${fonts.slice(0, 4).join(', ')}). Consider pairing at most 2.`
      });
    }

    if (tempHost) tempHost.remove();
    return { slide: idx, issues: issues, fonts: fonts };
  }

  const FONT_PAIRINGS = [
    { name: 'Editorial Serif + Sans', heading: 'Georgia', body: 'Trebuchet MS' },
    { name: 'Executive Crisp', heading: 'Arial Black', body: 'Verdana' },
    { name: 'Academic Classic', heading: 'Palatino Linotype', body: 'Georgia' },
    { name: 'Technical Monospace', heading: 'Trebuchet MS', body: 'Courier New' },
    { name: 'Modern Minimal', heading: 'Verdana', body: 'Trebuchet MS' }
  ];

  const PALETTE_PRESETS = [
    { name: 'Midnight Indigo', bg: 'linear-gradient(135deg,#0f172a,#1e293b)', fg: '#f8fafc', ac: '#60a5fa', ac2: '#34d399' },
    { name: 'Academic Ivory', bg: '#fffdf7', fg: '#1e293b', ac: '#1d4ed8', ac2: '#0f766e' },
    { name: 'Emerald Deep', bg: 'linear-gradient(135deg,#064e3b,#047857)', fg: '#ecfdf5', ac: '#6ee7b7', ac2: '#fde047' },
    { name: 'Coral Modern', bg: '#fff5f5', fg: '#3b0a18', ac: '#e11d48', ac2: '#f59e0b' },
    { name: 'Slate Cyber', bg: 'linear-gradient(135deg,#111827,#312e81)', fg: '#eef2ff', ac: '#38bdf8', ac2: '#f472b6' }
  ];

  function applyFontPairing(headingFont, bodyFont, wholeDeck) {
    const applyToDom = (root) => {
      qa('h1,h2,h3,[data-ph="t"]', root).forEach((el) => { el.style.fontFamily = `'${headingFont}', sans-serif`; });
      qa('p,li,td,th,.fx:not(h1):not(h2)', root).forEach((el) => {
        if (!el.querySelector('h1,h2')) el.style.fontFamily = `'${bodyFont}', sans-serif`;
      });
    };
    const run = () => {
      if (wholeDeck && window.deck) {
        window.deck.slides.forEach((s) => {
          const d = document.createElement('div');
          d.innerHTML = s.h;
          applyToDom(d);
          s.h = d.innerHTML;
        });
        if (typeof window.render === 'function') window.render();
      } else {
        const sl = q('#frame .slide');
        if (sl) { applyToDom(sl); if (typeof window.commit === 'function') window.commit(); }
      }
    };
    if (window.sfCmd && window.sfCmd.group) window.sfCmd.group('Apply font pairing', run);
    else run();
  }

  function applyColorPalette(pal, wholeDeck) {
    const applySlide = (root) => {
      const s = root.querySelector('.s') || root;
      if (s && s.style) {
        s.style.background = pal.bg;
        s.style.color = pal.fg;
        s.style.setProperty('--bg', pal.bg);
        s.style.setProperty('--fg', pal.fg);
        s.style.setProperty('--ac', pal.ac);
        s.style.setProperty('--ac2', pal.ac2);
      }
    };
    const run = () => {
      if (wholeDeck && window.deck) {
        window.deck.slides.forEach((sl) => {
          const d = document.createElement('div');
          d.innerHTML = sl.h;
          applySlide(d);
          sl.h = d.innerHTML;
        });
        if (typeof window.render === 'function') window.render();
      } else {
        const sl = q('#frame .slide');
        if (sl) { applySlide(sl); if (typeof window.commit === 'function') window.commit(); }
      }
    };
    if (window.sfCmd && window.sfCmd.group) window.sfCmd.group('Apply palette suggestion', run);
    else run();
  }

  function fixOverflowOnSlide(sfid) {
    const sl = q('#frame .slide');
    if (!sl || !sfid) return false;
    const el = sl.querySelector(`[data-sfid="${sfid.replace(/"/g, '')}"]`);
    if (!el) return false;
    const curFz = parseFloat(getComputedStyle(el).fontSize) || 18;
    el.style.fontSize = Math.max(11, Math.round(curFz * 0.84)) + 'px';
    if (typeof window.commit === 'function') window.commit();
    return true;
  }

  function openDesignIntelDialog() {
    let dlg = q('#sf_intel_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_intel_dlg';
      dlg.style.cssText = 'max-width:740px;width:92vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.55);font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    function draw() {
      const scan = scanSlideDesign(window.cur || 0);
      const issHtml = scan.issues.length
        ? scan.issues.map((iss) =>
            `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 10px;border-radius:8px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);margin-bottom:6px">` +
              `<span><b>[${esc(iss.type.toUpperCase())}]</b> ${esc(iss.message)}</span>` +
              (iss.type === 'overflow' && iss.sfid ? `<button type="button" class="btn sf-di-fix" data-sfid="${esc(iss.sfid)}" style="font-size:11px;white-space:nowrap">Auto-fit text</button>` : '') +
            `</div>`).join('')
        : '<div style="padding:10px;border-radius:8px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.35);color:inherit">No overflow, overlap, contrast, or font consistency issues detected on this slide.</div>';

      dlg.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">' +
          `<h3 style="margin:0;font-size:16px">Design Intelligence Advisor (Slide ${(window.cur || 0) + 1})</h3>` +
          '<button type="button" class="btn" id="sf_di_close">Close</button>' +
        '</div>' +
        '<h4 style="margin:6px 0">Slide Health & Accessibility Scan</h4>' + issHtml +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">' +
          '<div><h4 style="margin:4px 0 6px">Curated Font Pairings</h4>' +
            FONT_PAIRINGS.map((p, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border:1px solid var(--ul);border-radius:8px;margin-bottom:5px"><div><b>${esc(p.name)}</b><div style="font-size:11px;opacity:.75">${esc(p.heading)} + ${esc(p.body)}</div></div><button type="button" class="btn sf-di-font" data-i="${i}" style="font-size:11px">Apply</button></div>`).join('') +
          '</div>' +
          '<div><h4 style="margin:4px 0 6px">Color Palette Suggestions</h4>' +
            PALETTE_PRESETS.map((p, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border:1px solid var(--ul);border-radius:8px;margin-bottom:5px"><div style="display:flex;align-items:center;gap:7px"><span style="display:inline-block;width:20px;height:20px;border-radius:5px;background:${esc(p.bg)};border:2px solid ${esc(p.ac)}"></span><span><b>${esc(p.name)}</b></span></div><button type="button" class="btn sf-di-pal" data-i="${i}" style="font-size:11px">Apply</button></div>`).join('') +
          '</div>' +
        '</div>' +
        '<label style="display:inline-flex;align-items:center;gap:6px;margin-top:10px;font-size:12px"><input type="checkbox" id="sf_di_all"> Apply chosen pairing/palette to all slides</label>';

      q('#sf_di_close', dlg).onclick = () => dlg.close();
      qa('.sf-di-fix', dlg).forEach((b) => { b.onclick = () => { fixOverflowOnSlide(b.getAttribute('data-sfid')); draw(); }; });
      qa('.sf-di-font', dlg).forEach((b) => {
        b.onclick = () => {
          const p = FONT_PAIRINGS[parseInt(b.getAttribute('data-i'), 10)];
          if (p) { applyFontPairing(p.heading, p.body, q('#sf_di_all', dlg).checked); draw(); }
        };
      });
      qa('.sf-di-pal', dlg).forEach((b) => {
        b.onclick = () => {
          const p = PALETTE_PRESETS[parseInt(b.getAttribute('data-i'), 10)];
          if (p) { applyColorPalette(p, q('#sf_di_all', dlg).checked); draw(); }
        };
      });
    }
    draw();
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  window.sfDesignIntel = {
    scanSlide: scanSlideDesign,
    scanDeck: () => (window.deck?.slides || []).map((_, i) => scanSlideDesign(i)),
    applyFontPairing: applyFontPairing,
    applyColorPalette: applyColorPalette,
    open: openDesignIntelDialog,
    FONT_PAIRINGS: FONT_PAIRINGS,
    PALETTE_PRESETS: PALETTE_PRESETS
  };

  /* =========================================================================
   * 3. PRODUCTIVITY SUITE (Global Replace, Recent Decks, QAT, Shortcuts, Export Presets)
   * ========================================================================= */
  function rgbToHexStr(r, g, b) {
    return '#' + [r, g, b].map((n) => Math.max(0, Math.min(255, +n | 0)).toString(16).padStart(2, '0')).join('');
  }

  function hexToRgbTuple(hex) {
    const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec((hex || '').trim());
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
  }

  function collectDeckFontsAndColors() {
    const fonts = new Set(['Georgia', 'Trebuchet MS', 'Arial Black', 'Courier New', 'Palatino Linotype', 'Verdana']);
    const colors = new Set();
    const fontRe = /font-family\s*:\s*['"]?([^;'"]+)/gi;
    const hexRe = /#[0-9a-f]{6}\b/gi;
    const rgbRe = /rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/gi;
    (window.deck?.slides || []).forEach((s) => {
      const h = s.h || '';
      let m;
      fontRe.lastIndex = 0;
      while ((m = fontRe.exec(h)) !== null) {
        const clean = m[1].split(',')[0].replace(/['"]/g, '').trim();
        if (clean) fonts.add(clean);
      }
      hexRe.lastIndex = 0;
      while ((m = hexRe.exec(h)) !== null) colors.add(m[0].toLowerCase());
      rgbRe.lastIndex = 0;
      while ((m = rgbRe.exec(h)) !== null) colors.add(rgbToHexStr(m[1], m[2], m[3]));
    });
    return { fonts: Array.from(fonts), colors: Array.from(colors) };
  }

  function replaceFontGlobally(fromFont, toFont) {
    if (!fromFont || !toFont || !window.deck) return { slidesUpdated: 0, elementsUpdated: 0 };
    const needle = fromFont.toLowerCase();
    let slidesUpdated = 0, elementsUpdated = 0;
    const run = () => {
      window.deck.slides.forEach((s) => {
        const d = document.createElement('div');
        d.innerHTML = s.h || '';
        let touched = false;
        qa('[style*="font-family"]', d).forEach((el) => {
          if (el.style.fontFamily.toLowerCase().indexOf(needle) !== -1) {
            el.style.fontFamily = `'${toFont}', sans-serif`;
            elementsUpdated++;
            touched = true;
          }
        });
        qa('font[face]', d).forEach((el) => {
          if ((el.getAttribute('face') || '').toLowerCase() === needle) {
            el.setAttribute('face', toFont);
            elementsUpdated++;
            touched = true;
          }
        });
        if (touched) { s.h = d.innerHTML; slidesUpdated++; }
      });
      if (slidesUpdated && typeof window.render === 'function') window.render();
    };
    if (window.sfCmd && window.sfCmd.group) window.sfCmd.group('Global replace font', run);
    else run();
    return { slidesUpdated: slidesUpdated, elementsUpdated: elementsUpdated };
  }

  function replaceColorGlobally(fromHex, toHex) {
    const rgb = hexToRgbTuple(fromHex);
    if (!rgb || !/^#[0-9a-f]{6}$/i.test(toHex || '') || !window.deck) {
      return { slidesUpdated: 0, replacements: 0 };
    }
    const cleanFrom = rgbToHexStr(rgb[0], rgb[1], rgb[2]);
    const hexRe = new RegExp(cleanFrom, 'gi');
    const rgbRe = new RegExp(`rgb\\(\\s*${rgb[0]}\\s*,\\s*${rgb[1]}\\s*,\\s*${rgb[2]}\\s*\\)`, 'gi');
    const cleanTo = toHex.toLowerCase();
    let slidesUpdated = 0, replacements = 0;
    const run = () => {
      window.deck.slides.forEach((s) => {
        let count = 0;
        let nextH = (s.h || '').replace(hexRe, () => { count++; return cleanTo; });
        nextH = nextH.replace(rgbRe, () => { count++; return cleanTo; });
        if (count > 0) {
          s.h = nextH;
          replacements += count;
          slidesUpdated++;
        }
      });
      if (slidesUpdated && typeof window.render === 'function') window.render();
    };
    if (window.sfCmd && window.sfCmd.group) window.sfCmd.group('Global replace color', run);
    else run();
    return { slidesUpdated: slidesUpdated, replacements: replacements };
  }

  function openGlobalReplaceDialog() {
    let dlg = q('#sf_greplace_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_greplace_dlg';
      dlg.style.cssText = 'max-width:520px;width:92vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.55);font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    const info = collectDeckFontsAndColors();
    const fontOpts = info.fonts.map((f) => `<option value="${esc(f)}">${esc(f)}</option>`).join('');
    dlg.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0;font-size:16px">Global Font & Color Replace</h3><button type="button" class="btn" id="sf_gr_close">Close</button></div>' +
      '<div style="padding:10px;border:1px solid var(--ul);border-radius:10px;margin-bottom:10px">' +
        '<b>Replace Font Across Entire Deck</b>' +
        '<div style="display:flex;gap:8px;margin-top:8px;align-items:center"><select id="sf_gr_f1" class="btn" style="flex:1">' + fontOpts + '</select><span>→</span><select id="sf_gr_f2" class="btn" style="flex:1">' + fontOpts + '</select><button type="button" class="btn p" id="sf_gr_fgo">Replace</button></div>' +
      '</div>' +
      '<div style="padding:10px;border:1px solid var(--ul);border-radius:10px">' +
        '<b>Replace Hex Color Across Entire Deck</b>' +
        '<div style="font-size:11px;opacity:.75;margin:4px 0">Detected hex colors: ' + (info.colors.slice(0, 8).map((c) => `<code>${esc(c)}</code>`).join(' ') || 'none yet') + '</div>' +
        '<div style="display:flex;gap:8px;margin-top:8px;align-items:center"><input type="text" id="sf_gr_c1" value="' + esc(info.colors[0] || '#2d5bff') + '" style="width:96px;padding:4px 6px"><input type="color" id="sf_gr_c2" value="#10b981"><button type="button" class="btn p" id="sf_gr_cgo">Replace Color</button></div>' +
      '</div>' +
      '<div id="sf_gr_msg" style="margin-top:8px;font-size:12px;color:inherit"></div>';

    q('#sf_gr_close', dlg).onclick = () => dlg.close();
    q('#sf_gr_fgo', dlg).onclick = () => {
      const res = replaceFontGlobally(q('#sf_gr_f1', dlg).value, q('#sf_gr_f2', dlg).value);
      q('#sf_gr_msg', dlg).textContent = `Updated ${res.elementsUpdated} element(s) across ${res.slidesUpdated} slide(s).`;
    };
    q('#sf_gr_cgo', dlg).onclick = () => {
      const res = replaceColorGlobally(q('#sf_gr_c1', dlg).value.trim(), q('#sf_gr_c2', dlg).value);
      q('#sf_gr_msg', dlg).textContent = `Replaced ${res.replacements} occurrence(s) across ${res.slidesUpdated} slide(s).`;
    };
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  /* ---- Recent Presentations ---- */
  const RECENT_KEY = 'sf-recent-decks-v3';
  function getRecentDecks() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') || []; } catch (_) { return []; }
  }
  function saveCurrentToRecent() {
    if (!window.deck || !Array.isArray(window.deck.slides)) return getRecentDecks();
    const list = getRecentDecks().filter((x) => x && x.name !== window.deck.name);
    const json = window.sfDocV3 ? JSON.stringify(window.sfDocV3.serialize(window.deck)) : JSON.stringify(window.deck);
    if (json.length <= 280000) {
      list.unshift({ id: 'rec_' + Date.now(), name: window.deck.name || 'Untitled presentation', theme: window.deck.theme || 'white', count: window.deck.slides.length, ts: Date.now(), json: json });
      try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 8))); } catch (_) {}
    }
    return list;
  }
  window.sfRecentDecks = { list: () => getRecentDecks(), open: (it) => { const d = JSON.parse(it.json); if (window.sfDocV3) window.sfDocV3.migrate(d); try { hpush(true); } catch (_) {} window.deck = d; window.cur = 0; render(); } };
  function openRecentDialog() {
    saveCurrentToRecent();
    let dlg = q('#sf_recent_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_recent_dlg';
      dlg.style.cssText = 'max-width:560px;width:92vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.55);font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    function draw() {
      const list = getRecentDecks();
      dlg.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0;font-size:16px">Recent Presentations</h3><button type="button" class="btn" id="sf_rec_close">Close</button></div>' +
        (list.length ? list.map((it, idx) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--ul);border-radius:8px;margin-bottom:6px"><div><b>${esc(it.name)}</b><div style="font-size:11px;opacity:.75">${it.count} slides · ${esc(it.theme)} · ${new Date(it.ts).toLocaleString()}</div></div><button type="button" class="btn p sf-rec-open" data-i="${idx}">Open</button></div>`).join('') : '<div style="opacity:.7">No recent snapshots stored yet.</div>');
      q('#sf_rec_close', dlg).onclick = () => dlg.close();
      qa('.sf-rec-open', dlg).forEach((b) => {
        b.onclick = () => {
          const item = list[parseInt(b.getAttribute('data-i'), 10)];
          if (item && item.json) {
            const parsed = JSON.parse(item.json);
            if (window.sfDocV3) window.sfDocV3.migrate(parsed);
            try { hpush(true); } catch (_) {} /* Undo brings the open deck back */
            window.deck = parsed;
            window.cur = 0;
            if (typeof window.render === 'function') window.render();
            dlg.close();
          }
        };
      });
    }
    draw();
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  /* ---- Customizable Quick Access Toolbar (QAT) ---- */
  const QAT_KEY = 'sf-qat-v3';
  const QAT_CATALOG = [
    { id: '#sv', label: 'Save' },
    { id: '#un', label: 'Undo' },
    { id: '#re', label: 'Redo' },
    { id: '#add', label: '+ Slide' },
    { id: '#sfv_assets_btn', label: 'Assets' },
    { id: '#sfv_eq_btn', label: 'Equation' },
    { id: '#sfv_intel_btn', label: 'Design Intel' },
    { id: '#sfv_greplace_btn', label: 'Global Replace' },
    { id: '#play', label: 'Present' }
  ];
  function getQatIds() {
    try {
      const saved = JSON.parse(localStorage.getItem(QAT_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) return saved;
    } catch (_) {}
    return ['#un', '#re', '#sv'];
  }
  function setQatIds(ids) {
    try { localStorage.setItem(QAT_KEY, JSON.stringify(ids)); } catch (_) {}
    renderQatBar();
  }
  function renderQatBar() {
    const hdr = q('header');
    if (!hdr) return;
    let bar = q('#sf_qat_bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'sf_qat_bar';
      bar.style.cssText = 'display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:99px;background:rgba(148,163,184,0.14);margin-left:6px';
      const anchor = q('#name', hdr) || hdr.firstElementChild;
      if (anchor && anchor.nextSibling) hdr.insertBefore(bar, anchor.nextSibling);
      else hdr.appendChild(bar);
    }
    const ids = getQatIds();
    bar.innerHTML = ids.map((sel) => {
      const meta = QAT_CATALOG.find((x) => x.id === sel);
      return meta ? `<button type="button" class="btn sf-qat-btn" data-target="${esc(sel)}" style="font-size:11px;padding:2px 7px;border-radius:99px">${esc(meta.label)}</button>` : '';
    }).join('') + '<button type="button" class="btn" id="sf_qat_cfg" title="Customize Quick Access Toolbar" style="font-size:11px;padding:2px 6px;border-radius:99px">⚙</button>';
    qa('.sf-qat-btn', bar).forEach((b) => {
      b.onclick = () => { const t = q(b.getAttribute('data-target')); if (t && t.click) t.click(); };
    });
    q('#sf_qat_cfg', bar).onclick = openQatCustomizer;
  }
  function openQatCustomizer() {
    let dlg = q('#sf_qat_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_qat_dlg';
      dlg.style.cssText = 'max-width:420px;width:90vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    const curSet = new Set(getQatIds());
    dlg.innerHTML = '<h3 style="margin:0 0 10px;font-size:15px">Customize Quick Access Toolbar</h3>' +
      QAT_CATALOG.map((item) => `<label style="display:flex;align-items:center;gap:8px;padding:4px 0"><input type="checkbox" class="sf-qat-chk" value="${esc(item.id)}"${curSet.has(item.id) ? ' checked' : ''}> ${esc(item.label)}</label>`).join('') +
      '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button type="button" class="btn" id="sf_qat_x">Cancel</button><button type="button" class="btn p" id="sf_qat_save">Save QAT</button></div>';
    q('#sf_qat_x', dlg).onclick = () => dlg.close();
    q('#sf_qat_save', dlg).onclick = () => {
      const next = qa('.sf-qat-chk:checked', dlg).map((c) => c.value);
      setQatIds(next.length ? next : ['#sv', '#un', '#re']);
      dlg.close();
    };
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  /* ---- Custom Keyboard Shortcuts ---- */
  const KEYS_STORE = 'sf-custom-keys-v3';
  const SHORTCUT_ACTIONS = {
    openSelection: { label: 'Open Selection Pane Pro', def: 'Alt+F10', fn: () => window.sfSelectionV3 && window.sfSelectionV3.open() },
    openAssets: { label: 'Open Asset Manager', def: 'Alt+Shift+A', fn: () => window.sfAssets && window.sfAssets.openDialog() },
    openDesignIntel: { label: 'Open Design Intelligence', def: 'Alt+Shift+D', fn: () => openDesignIntelDialog() },
    openGlobalReplace: { label: 'Open Global Font/Color Replace', def: 'Ctrl+Shift+H', fn: () => openGlobalReplaceDialog() },
    openEquation: { label: 'Insert Equation (LaTeX)', def: 'Alt+Shift+E', fn: () => window.sfMathV3 && window.sfMathV3.open() },
    zoomFit: { label: 'Zoom Fit to Window', def: 'Ctrl+0', fn: () => window.sfCanvasZoom && window.sfCanvasZoom.fit() },
    newSlide: { label: 'Insert New Slide', def: 'Ctrl+M', fn: () => { const b = q('#add'); if (b) b.click(); } }
  };
  function getShortcutMap() {
    const out = {};
    Object.keys(SHORTCUT_ACTIONS).forEach((k) => { out[k] = SHORTCUT_ACTIONS[k].def; });
    try {
      const saved = JSON.parse(localStorage.getItem(KEYS_STORE) || 'null');
      if (saved && typeof saved === 'object') Object.assign(out, saved);
    } catch (_) {}
    return out;
  }
  function comboFromEvent(e) {
    const parts = [];
    if (e.ctrlKey || e.metaKey) parts.push('Ctrl');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    const k = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (!/^(Control|Alt|Shift|Meta)$/.test(e.key)) parts.push(k);
    return parts.join('+');
  }
  function initShortcutListener() {
    if (document.__sfKeysV3) return;
    document.__sfKeysV3 = 1;
    document.addEventListener('keydown', (e) => {
      const ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
      const combo = comboFromEvent(e);
      if (!combo || combo.indexOf('+') < 0) return;
      const map = getShortcutMap();
      for (const act of Object.keys(map)) {
        if (map[act] && map[act].toLowerCase() === combo.toLowerCase() && SHORTCUT_ACTIONS[act]) {
          e.preventDefault();
          SHORTCUT_ACTIONS[act].fn();
          return;
        }
      }
    });
  }
  function openShortcutsDialog() {
    let dlg = q('#sf_keys_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_keys_dlg';
      dlg.style.cssText = 'max-width:520px;width:92vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    const map = getShortcutMap();
    dlg.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0;font-size:15px">Custom Keyboard Shortcuts</h3><button type="button" class="btn" id="sf_keys_x">Close</button></div>' +
      '<div style="display:grid;gap:7px">' + Object.keys(SHORTCUT_ACTIONS).map((k) => `<label style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span>${esc(SHORTCUT_ACTIONS[k].label)}</span><input type="text" class="sf-key-inp" data-act="${k}" value="${esc(map[k] || '')}" style="width:140px;padding:4px 8px;border-radius:6px;border:1px solid var(--ul);background:var(--ub);color:var(--uf)"></label>`).join('') + '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button type="button" class="btn" id="sf_keys_reset">Reset Defaults</button><button type="button" class="btn p" id="sf_keys_save">Save Shortcuts</button></div>';
    q('#sf_keys_x', dlg).onclick = () => dlg.close();
    qa('.sf-key-inp', dlg).forEach((inp) => inp.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (/^(Tab|Backspace|Delete)$/.test(e.key)) return;
      e.preventDefault();
      const c = comboFromEvent(e);
      if (c && !/(Control|Alt|Shift|Meta)\+?$/.test(c)) inp.value = c;
    }));
    q('#sf_keys_reset', dlg).onclick = () => {
      try { localStorage.removeItem(KEYS_STORE); } catch (_) {}
      dlg.close();
      openShortcutsDialog();
    };
    q('#sf_keys_save', dlg).onclick = () => {
      const next = {};
      qa('.sf-key-inp', dlg).forEach((inp) => { next[inp.getAttribute('data-act')] = inp.value.trim(); });
      try { localStorage.setItem(KEYS_STORE, JSON.stringify(next)); } catch (_) {}
      dlg.close();
    };
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  /* ---- Export Presets Dialog ---- */
  function openExportPresetsDialog() {
    let dlg = q('#sf_exp_presets_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_exp_presets_dlg';
      dlg.style.cssText = 'max-width:480px;width:90vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    dlg.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3 style="margin:0;font-size:15px">Export Presets</h3><button type="button" class="btn" id="sf_ep_x">Close</button></div>' +
      '<div style="display:grid;gap:8px">' +
        '<button type="button" class="btn p" id="sf_ep_2x">Conference Hi-DPI PNG (2× · 1920×1080)</button>' +
        '<button type="button" class="btn" id="sf_ep_4x">🔬 4K Academic Ultra-Sharp PNG (4× · 3840×2160)</button>' +
        '<button type="button" class="btn" id="sf_ep_pptx">Editable PowerPoint (.pptx)</button>' +
        '<button type="button" class="btn" id="sf_ep_odp">OpenDocument Presentation (.odp)</button>' +
        '<button type="button" class="btn" id="sf_ep_pdf">Portable PDF Print Handout</button>' +
      '</div>';
    q('#sf_ep_x', dlg).onclick = () => dlg.close();
    q('#sf_ep_2x', dlg).onclick = async () => { dlg.close(); if (window.sfCanvasZoom) await window.sfCanvasZoom.exportHiDpi(2); };
    q('#sf_ep_4x', dlg).onclick = async () => { dlg.close(); if (window.sfCanvasZoom) await window.sfCanvasZoom.exportHiDpi(4); };
    q('#sf_ep_pptx', dlg).onclick = () => { dlg.close(); const b = q('#pptx'); if (b) b.click(); };
    q('#sf_ep_odp', dlg).onclick = () => { dlg.close(); if (window.sfOfficeInterop && window.sfOfficeInterop.exportOdp) window.sfOfficeInterop.exportOdp(); };
    q('#sf_ep_pdf', dlg).onclick = () => { dlg.close(); const b = q('#pdf'); if (b) b.click(); };
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  function wireProductivityUI() {
    initTimelineObserver();
    initShortcutListener();
    renderQatBar();
    saveCurrentToRecent();

    const tools = q('#tools');
    function addBtn(id, txt, title, fn) {
      if (!tools || q('#' + id)) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.id = id; b.textContent = txt; b.title = title; b.onclick = fn;
      tools.appendChild(b);
    }
    addBtn('sfv_intel_btn', 'Design Intel', 'Scan slide overflow, overlap, contrast & font pairings', openDesignIntelDialog);
    addBtn('sfv_greplace_btn', 'Font/Color Replace', 'Replace font family or hex color across entire deck', openGlobalReplaceDialog);
    addBtn('sfv_recent_btn', 'Recent', 'Recent presentations history', openRecentDialog);
    addBtn('sfv_keys_btn', '⌨ Shortcuts', 'Customize keyboard shortcuts', openShortcutsDialog);
    addBtn('sfv_expre_btn', 'Export Presets', 'Export presets (2x/4x Hi-DPI PNG, PPTX, ODP, PDF)', openExportPresetsDialog);

    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs) {
        if (rb.tabs.File) {
          const fg = rb.tabs.File[0];
          ['#sfv_recent_btn', '#sfv_expre_btn'].forEach((id) => { if (fg && fg[1].indexOf(id) < 0) fg[1].push(id); });
        }
        if (rb.tabs.Home) {
          const hg = rb.tabs.Home.find((g) => /edit/i.test(g[0])) || rb.tabs.Home[rb.tabs.Home.length - 1];
          if (hg && hg[1].indexOf('#sfv_greplace_btn') < 0) hg[1].push('#sfv_greplace_btn');
        }
        if (rb.tabs.Design) {
          const dg = rb.tabs.Design.find((g) => /designer/i.test(g[0])) || rb.tabs.Design[0];
          if (dg && dg[1].indexOf('#sfv_intel_btn') < 0) dg[1].push('#sfv_intel_btn');
        }
        if (rb.tabs.View) {
          const vg = rb.tabs.View[rb.tabs.View.length - 1];
          if (vg && vg[1].indexOf('#sfv_keys_btn') < 0) vg[1].push('#sfv_keys_btn');
        }
        if (typeof rb.render === 'function') rb.render();
      }
    } catch (_) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireProductivityUI);
  else setTimeout(wireProductivityUI, 0);

  window.sfProductivityV3 = {
    replaceFont: replaceFontGlobally,
    replaceColor: replaceColorGlobally,
    openGlobalReplace: openGlobalReplaceDialog,
    getRecentDecks: getRecentDecks,
    saveRecent: saveCurrentToRecent,
    openRecent: openRecentDialog,
    getQat: getQatIds,
    setQat: setQatIds,
    openQat: openQatCustomizer,
    getShortcuts: getShortcutMap,
    openShortcuts: openShortcutsDialog,
    openExportPresets: openExportPresetsDialog
  };
})();
