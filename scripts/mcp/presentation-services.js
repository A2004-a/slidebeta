/* SlideBeta V5 Application Service Layer (UI-independent Service Facade over Document Engine)
   Prevents external MCP/Agent integrations from reaching into raw ribbon/toolbar buttons. */
(function () {
  'use strict';
  if (window.sfAppServices) return;

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function ensureDeck() {
    if (!window.deck || !Array.isArray(window.deck.slides)) {
      window.deck = { schemaVersion: 3, name: 'Untitled presentation', theme: 'ocean', slides: [{ id: 'sl_1', h: '<div class="s"></div>', n: '' }] };
    }
    if (window.sfDocV3 && typeof window.sfDocV3.migrate === 'function') {
      window.sfDocV3.migrate(window.deck, { skipScan: true });
    }
    return window.deck;
  }

  function applyDeckState(incomingDeck, keepIndex) {
    if (!incomingDeck || !Array.isArray(incomingDeck.slides) || !incomingDeck.slides.length) {
      throw new Error('Invalid deck state');
    }
    incomingDeck.slides.forEach((s) => {
      if (s && typeof s.h === 'string' && typeof window.sfClean === 'function') {
        s.h = window.sfClean(s.h);
      }
    });
    if (window.sfDocV3 && typeof window.sfDocV3.migrate === 'function') {
      window.sfDocV3.migrate(incomingDeck, { skipScan: true });
    }
    window.deck = incomingDeck;
    window.cur = keepIndex ? Math.max(0, Math.min(incomingDeck.slides.length - 1, window.cur || 0)) : 0;
    if (typeof window.render === 'function') window.render();
    if (typeof window.flushSave === 'function') window.flushSave();
    return window.deck;
  }

  function getDeckSnapshot() {
    const d = ensureDeck();
    if (window.sfDocV3 && typeof window.sfDocV3.serialize === 'function') {
      return window.sfDocV3.serialize(d);
    }
    return JSON.parse(JSON.stringify(d));
  }

  function getPresentationInfo() {
    const d = ensureDeck();
    return {
      deckId: d.id || 'active',
      schemaVersion: d.schemaVersion || 3,
      name: d.name || 'Untitled presentation',
      theme: d.theme || 'ocean',
      slideCount: d.slides.length,
      currentSlideIndex: window.cur || 0,
      slides: d.slides.map((s, i) => ({
        index: i,
        id: s.id || ('sl_' + (i + 1)),
        layoutId: s.layoutId || 'custom',
        hasNotes: !!(s.n && s.n.trim())
      }))
    };
  }

  function createSlide({ title, body, notes, layoutId } = {}) {
    const d = ensureDeck();
    const run = () => {
      let h = '<div class="s">';
      if (title) h += `<h2 contenteditable="true" data-ph="t">${esc(title)}</h2>`;
      if (body) h += `<div data-ph="b"><p contenteditable="true">${esc(body)}</p></div>`;
      h += '</div>';
      const cleaned = typeof window.sfClean === 'function' ? window.sfClean(h) : h;
      d.slides.push({ id: 'sl_' + Date.now().toString(36), layoutId: layoutId || 'title_content', h: cleaned, n: String(notes || '') });
      window.cur = d.slides.length - 1;
      if (typeof window.render === 'function') window.render();
    };
    if (window.sfCmd && window.sfCmd.group) window.sfCmd.group('Service: createSlide', run);
    else run();
    return { index: window.cur, slideId: d.slides[window.cur].id };
  }

  function validatePresentation() {
    const d = ensureDeck();
    const report = {
      schemaVersion: d.schemaVersion || 3,
      slideCount: d.slides.length,
      assets: window.sfAssets && window.sfAssets.auditAssets ? window.sfAssets.auditAssets(d) : null,
      activeSlideDesign: window.sfDesignIntel && window.sfDesignIntel.scanSlide ? window.sfDesignIntel.scanSlide(window.cur || 0) : null,
      exportCheck: window.sfInteropV3 && window.sfInteropV3.validateExport ? window.sfInteropV3.validateExport('pptx') : null
    };
    return report;
  }

  window.sfAppServices = {
    getDeckSnapshot,
    applyDeckState,
    getPresentationInfo,
    createSlide,
    validatePresentation
  };
})();
