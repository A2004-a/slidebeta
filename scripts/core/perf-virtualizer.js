;
/* Milestone 8: High-Scale Slide & Sorter Virtualizer (500+ slide smooth editing, O(1) nav & bounded DOM) */
(() => {
  try {
    if (window.sfVirt) return;
    const THRESH = 40;
    const HYDRATE_BUFFER = 8;
    const MAX_HYDRATED = 36;
    const q = (s, r) => (r || document).querySelector(s);

    const st = document.createElement('style');
    st.textContent = `
      #side .item.sf-vph{min-height:84px;position:relative;display:flex;align-items:center;justify-content:center;border:1px solid var(--ul,#334155);border-radius:8px;background:var(--ub,#1e293b);cursor:pointer}
      #side .item.sf-vph.on{outline:2px solid var(--up,#6366f1);outline-offset:1px}
      #side .item.sf-vph::after{content:attr(data-num);font:700 14px system-ui;opacity:.55}
      #srtg .tc.sf-svph{min-height:110px}
    `;
    document.head.appendChild(st);

    let lastCount = -1;
    let lastDeckRef = null;
    const hydrated = new Map();
    let scrollRaf = 0;

    function slideSig(s) {
      if (!s) return '';
      return (s.h ? s.h.length : 0) + ':' + (s.h ? s.h.slice(0, 48) + s.h.slice(-32) : '') + '|' + (s.th || '') + '|' + (s.bg || '');
    }

    function saOf(s) {
      const th = (s && s.th) || (window.deck && deck.theme) || '';
      const bg = (s && s.bg) || '';
      return (th ? ` data-th="${String(th).replace(/"/g, '&quot;')}"` : '') + (bg ? ` style="${String(bg).replace(/"/g, '&quot;')}"` : '');
    }

    function safePlain(h) {
      try { if (typeof window.plain === 'function') return window.plain(h); } catch (_) {}
      return h || '';
    }

    function safeFt(i) {
      try { if (typeof window.ft === 'function') return window.ft(i); } catch (_) {}
      return '';
    }

    function hydrateItem(el, i, s) {
      if (!el || !s) return;
      const sig = slideSig(s);
      if (!el.classList.contains('sf-vph') && el._vSig === sig) return;
      el._vSig = sig;
      el.classList.remove('sf-vph');
      el.innerHTML = `<small>${i + 1}</small><div class="th"><div class="slide"${saOf(s)}>${safePlain(s.h || '')}${safeFt(i)}</div></div>`;
      hydrated.set(i, el);
    }

    function dehydrateItem(el, i) {
      if (!el || el.classList.contains('sf-vph')) return;
      el.classList.add('sf-vph');
      el.textContent = '';
      el._vSig = '';
      hydrated.delete(i);
    }

    function visibleRange(container, items, approxH) {
      if (!container || !items.length) return [0, Math.min(items.length - 1, 20)];
      const top = container.scrollTop || 0;
      const h = container.clientHeight || 600;
      const start = Math.max(0, Math.floor(top / approxH) - HYDRATE_BUFFER);
      const end = Math.min(items.length - 1, Math.ceil((top + h) / approxH) + HYDRATE_BUFFER);
      return [start, end];
    }

    function syncWindow(forceCur) {
      const slideEl = q('#side');
      if (!slideEl || !window.deck || !Array.isArray(deck.slides)) return;
      const items = slideEl.children;
      const itemList = [];
      for (let k = 0; k < items.length; k++) {
        if (items[k].classList.contains('item')) itemList.push(items[k]);
      }
      if (itemList.length !== deck.slides.length) return;
      const activeIdx = typeof window.cur === 'number' ? window.cur : 0;
      const [vs, ve] = visibleRange(slideEl, itemList, 96);

      if (hydrated.size > MAX_HYDRATED) {
        for (const [idx, el] of Array.from(hydrated.entries())) {
          if (idx !== activeIdx && (idx < vs - 2 || idx > ve + 2)) dehydrateItem(el, idx);
          if (hydrated.size <= MAX_HYDRATED - 6) break;
        }
      }
      if (forceCur && itemList[activeIdx]) {
        itemList[activeIdx]._vSig = '';
        hydrateItem(itemList[activeIdx], activeIdx, deck.slides[activeIdx]);
      }
      for (let i = vs; i <= ve; i++) {
        if (itemList[i]) hydrateItem(itemList[i], i, deck.slides[i]);
      }
      try { if (typeof window.fit === 'function') window.fit(); } catch (_) {}
    }

    function renderSide() {
      const slideEl = q('#side');
      if (!slideEl || !window.deck || !Array.isArray(deck.slides) || deck.slides.length <= THRESH) {
        lastCount = window.deck && deck.slides ? deck.slides.length : -1;
        hydrated.clear();
        return false;
      }
      const N = deck.slides.length;
      const activeIdx = typeof window.cur === 'number' ? window.cur : 0;
      const existingItems = slideEl.querySelectorAll('.item');
      if (lastDeckRef === deck && lastCount === N && existingItems.length === N) {
        const prevOn = slideEl.querySelector('.item.on');
        if (prevOn && +prevOn.dataset.i !== activeIdx) prevOn.classList.remove('on');
        const curItem = existingItems[activeIdx];
        if (curItem) {
          curItem.classList.add('on');
          curItem._vSig = '';
          hydrateItem(curItem, activeIdx, deck.slides[activeIdx]);
        }
        try { if (typeof window.fit === 'function') window.fit(); } catch (_) {}
        return true;
      }
      lastCount = N;
      lastDeckRef = deck;
      hydrated.clear();
      const frag = document.createDocumentFragment();
      for (let i = 0; i < N; i++) {
        const el = document.createElement('div');
        el.className = 'item sf-vph' + (i === activeIdx ? ' on' : '');
        el.dataset.i = String(i);
        el.dataset.num = String(i + 1);
        el.draggable = true;
        el.setAttribute('role', 'button');
        el.tabIndex = 0;
        el.setAttribute('aria-label', 'Slide ' + (i + 1));
        frag.appendChild(el);
      }
      slideEl.textContent = '';
      slideEl.appendChild(frag);
      syncWindow(true);
      return true;
    }

    function bindListeners() {
      const slideEl = q('#side');
      if (slideEl && !slideEl._sfVirtBound) {
        slideEl._sfVirtBound = 1;
        slideEl.addEventListener('scroll', () => {
          if (!window.deck || !deck.slides || deck.slides.length <= THRESH) return;
          if (scrollRaf) return;
          scrollRaf = requestAnimationFrame(() => { scrollRaf = 0; syncWindow(false); });
        }, { passive: true });
      }
      // Virtualize Slide Sorter modal (#srb -> #srtg) when N > THRESH
      document.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest && e.target.closest('#srb');
        if (!btn || !window.deck || !deck.slides || deck.slides.length <= THRESH) return;
        const srt = q('#srt'), srtg = q('#srtg');
        if (!srt || !srtg) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        const frag = document.createDocumentFragment();
        for (let i = 0; i < deck.slides.length; i++) {
          const b = document.createElement('button');
          b.className = 'tc sf-svph';
          b.dataset.i = String(i);
          b.innerHTML = `<div class="th"></div><div style="margin-top:4px">${i + 1}</div>`;
          frag.appendChild(b);
        }
        srtg.textContent = '';
        srtg.appendChild(frag);
        const hydrateSorter = () => {
          if (!srt.open || !window.deck || !deck.slides) return;
          const cards = srtg.children;
          for (let i = 0; i < cards.length; i++) {
            const card = cards[i], rc = card.getBoundingClientRect();
            if (rc.bottom >= -200 && rc.top <= (innerHeight + 300) && card.classList.contains('sf-svph')) {
              const s = deck.slides[i];
              card.classList.remove('sf-svph');
              const th = card.querySelector('.th');
              if (th && s) th.innerHTML = `<div class="slide"${saOf(s)}>${safePlain(s.h || '')}${safeFt(i)}</div>`;
            }
          }
          try { if (typeof window.fit === 'function') window.fit(); } catch (_) {}
        };
        if (!srt._sfVirtBound) {
          srt._sfVirtBound = 1;
          let srtRaf = 0;
          const clearSorter = () => {
            if (window.deck && deck.slides && deck.slides.length > THRESH) {
              srtg.textContent = '';
            }
          };
          const origClose = srt.close.bind(srt);
          srt.close = function () {
            clearSorter();
            return origClose.apply(this, arguments);
          };
          srt.addEventListener('scroll', () => {
            if (srtRaf || !window.deck || deck.slides.length <= THRESH) return;
            srtRaf = requestAnimationFrame(() => { srtRaf = 0; hydrateSorter(); });
          }, { passive: true });
          srt.addEventListener('close', clearSorter);
        }
        srt.showModal();
        hydrateSorter();
      }, true);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindListeners);
    else bindListeners();

    window.sfVirt = {
      threshold: THRESH,
      hydratedCount: () => hydrated.size,
      renderSide,
      syncWindow,
      isVirtualized: () => !!(window.deck && deck.slides && deck.slides.length > THRESH),
      forceRebuild: () => { lastCount = -1; if (typeof window.side === 'function') window.side(); }
    };
  } catch (err) {
    console.warn('sfVirt init:', err);
  }
})();
