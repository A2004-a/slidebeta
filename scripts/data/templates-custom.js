;
/* JS#222 id=sf_custom_tpl_controller (L27303-28029) */
(function() {
  const STORAGE_KEY = 'slidebeta_custom_templates';

  // Starter templates provided if user has no saved templates yet
  const STARTER_TEMPLATES = [
    {
      id: 'sf_tpl_starter_hero_ai',
      name: 'Technology Hero',
      category: 'Technology',
      type: 'slide',
      created: 1729800000000,
      updated: 1729800000000,
      description: 'Futuristic dark hero layout with luminous gradient orbs and proposal badges',
      theme: 'saffron',
      slide: {
        h: '<div class="s" style="padding:56px 64px;background:#0d1117;color:#fff;justify-content:center"><span class="orb" style="width:420px;height:420px;right:-80px;top:-80px;background:radial-gradient(circle,#f59e0b 0%,rgba(99,102,241,0.2) 60%,transparent 70%)"></span><div style="font-size:13px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:#f59e0b;margin-bottom:12px">PROPOSAL & STRATEGY</div><h1 contenteditable="true" style="font-size:46px;line-height:1.15;max-width:760px;margin-bottom:14px;font-weight:800">AI: Revolutionizing the Future</h1><p contenteditable="true" style="font-size:18px;opacity:0.85;max-width:680px;margin-bottom:28px">Autonomous Intelligence & Transformative Digital Infrastructure</p><div style="display:flex;gap:12px"><span style="display:inline-block;padding:6px 14px;border-radius:20px;background:rgba(245,158,11,0.15);border:1px solid #f59e0b;color:#f59e0b;font-size:13px;font-weight:600">Enterprise Ready</span><span style="display:inline-block;padding:6px 14px;border-radius:20px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);color:#fff;font-size:13px">Q4 Deployment</span></div></div>',
        n: 'Executive opening hero slide focusing on strategic transformation and architecture.',
        th: 'saffron'
      }
    },
    {
      id: 'sf_tpl_starter_proposal_deck',
      name: 'Executive Proposal & Strategy Deck',
      category: 'Business & Proposals',
      type: 'deck',
      created: 1729800100000,
      updated: 1729800100000,
      description: 'Complete 3-slide executive presentation: Title hero, Executive briefing, and Milestones roadmap',
      theme: 'saffron',
      deck: {
        name: 'Executive Proposal & Strategy',
        theme: 'saffron',
        slides: [
          {
            h: '<div class="s" style="padding:56px 64px;background:#0d1117;color:#fff;justify-content:center"><span class="orb" style="width:380px;height:380px;right:-60px;top:-60px;background:radial-gradient(circle,#f59e0b 0%,transparent 70%)"></span><div style="font-size:13px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:#f59e0b;margin-bottom:10px">EXECUTIVE BRIEFING</div><h1 contenteditable="true" style="font-size:44px;font-weight:800;line-height:1.15;margin-bottom:14px">Strategic Growth & Transformation</h1><p contenteditable="true" style="font-size:17px;opacity:0.85;max-width:640px">Prepared for Stakeholders & Executive Board · Valid through Year-End</p></div>',
            n: 'Opening statement outlining growth milestones.',
            th: 'saffron'
          },
          {
            h: '<div class="s" style="padding:48px 56px;background:#111827;color:#fff"><h2 contenteditable="true" style="font-size:32px;font-weight:800;margin-bottom:20px;color:#f59e0b">Executive Summary & Key Pillars</h2><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:18px"><div class="fx" style="padding:20px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1)"><div style="font-size:24px;margin-bottom:8px">🚀</div><b contenteditable="true" style="font-size:17px;display:block;margin-bottom:6px">Innovation</b><p contenteditable="true" style="font-size:13px;opacity:0.8;line-height:1.4">Modernize capabilities with state of the art models and automated workflows.</p></div><div class="fx" style="padding:20px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1)"><div style="font-size:24px;margin-bottom:8px">⚡</div><b contenteditable="true" style="font-size:17px;display:block;margin-bottom:6px">Efficiency</b><p contenteditable="true" style="font-size:13px;opacity:0.8;line-height:1.4">Eliminate operational bottlenecks and reduce turnaround cycles by 40%.</p></div><div class="fx" style="padding:20px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.1)"><div style="font-size:24px;margin-bottom:8px">🛡️</div><b contenteditable="true" style="font-size:17px;display:block;margin-bottom:6px">Reliability</b><p contenteditable="true" style="font-size:13px;opacity:0.8;line-height:1.4">Enterprise-grade security controls and zero-downtime execution guarantees.</p></div></div></div>',
            n: 'Presents three core pillars to the decision makers.',
            th: 'saffron'
          },
          {
            h: '<div class="s" style="padding:48px 56px;background:#0d1117;color:#fff"><h2 contenteditable="true" style="font-size:32px;font-weight:800;margin-bottom:20px;color:#f59e0b">Implementation Roadmap</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:20px"><div style="padding:20px;border-radius:12px;border-left:4px solid #f59e0b;background:rgba(255,255,255,0.03)"><b contenteditable="true" style="font-size:16px;color:#f59e0b">Phase 1: Architecture & Prototyping</b><p contenteditable="true" style="font-size:13px;opacity:0.8;margin-top:6px">Discovery, baseline benchmarking, and high-fidelity proof of concept validation.</p></div><div style="padding:20px;border-radius:12px;border-left:4px solid #6366f1;background:rgba(255,255,255,0.03)"><b contenteditable="true" style="font-size:16px;color:#6366f1">Phase 2: Production Rollout & Scale</b><p contenteditable="true" style="font-size:13px;opacity:0.8;margin-top:6px">Seamless integration with production infrastructure and stakeholder sign-off.</p></div></div></div>',
            n: 'Detailed rollout phases and milestones.',
            th: 'saffron'
          }
        ]
      }
    }
  ];

  // Helper functions
  function getStoredTemplates() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(STARTER_TEMPLATES));
        return [...STARTER_TEMPLATES];
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
      return [...STARTER_TEMPLATES];
    } catch (e) {
      console.warn('Could not read custom templates from localStorage', e);
      return [...STARTER_TEMPLATES];
    }
  }

  function saveStoredTemplates(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.error('Could not save custom templates to localStorage', e);
    }
  }

  function showToast(msg) {
    try {
      if (typeof window.toast === 'function') {
        window.toast([msg]);
      } else {
        const d = document.createElement('div');
        d.textContent = msg;
        d.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1f2937;color:#fff;padding:10px 18px;border-radius:8px;z-index:9999;box-shadow:0 8px 24px rgba(0,0,0,0.5);font-size:13px;font-weight:600';
        document.body.appendChild(d);
        setTimeout(() => d.remove(), 2500);
      }
    } catch (_) {}
  }

  function plainHtml(h) {
    if (!h) return '';
    return String(h).replace(/ contenteditable="true"/g, '');
  }

  function extractSlideHeading(slideHtml) {
    try {
      const d = document.createElement('div');
      d.innerHTML = slideHtml || '';
      const h = d.querySelector('h1, h2, h3, .tt, b');
      if (h) {
        const txt = h.textContent.replace(/\s+/g, ' ').trim();
        if (txt) return txt.slice(0, 70);
      }
    } catch (_) {}
    return '';
  }

  // Synchronize custom templates with memory T, category dropdowns, and counter badges
  window.sfSyncCustomTemplates = function() {
    const templates = getStoredTemplates();
    
    // Update all count badges
    document.querySelectorAll('.sf_tpl_c').forEach(el => {
      el.textContent = String(templates.length);
    });

    // Sync into global T
    if (typeof T !== 'undefined') {
      // Remove previous custom keys
      Object.keys(T).forEach(k => {
        if (k.startsWith('__c_')) delete T[k];
      });

      // Insert active custom templates
      templates.forEach(tpl => {
        if (tpl.type === 'slide' && tpl.slide) {
          const k = '__c_' + tpl.id;
          T[k] = {
            n: tpl.name,
            c: '⭐ My Saved Templates',
            h: tpl.slide.h,
            sn: tpl.slide.n || '',
            th: tpl.slide.th || tpl.theme || '',
            isCustom: true,
            customId: tpl.id,
            tplType: 'slide'
          };
        } else if (tpl.type === 'deck' && tpl.deck && Array.isArray(tpl.deck.slides)) {
          const subKeys = tpl.deck.slides.map((s, idx) => {
            const subK = '__c_' + tpl.id + '_s' + idx;
            T[subK] = {
              n: tpl.name + ' - Slide ' + (idx + 1),
              c: '⭐ My Saved Templates',
              h: s.h,
              sn: s.n || '',
              th: s.th || tpl.deck.theme || '',
              isCustom: true,
              customId: tpl.id
            };
            return subK;
          });

          const mainK = '__c_' + tpl.id;
          T[mainK] = {
            n: tpl.name + ' · Full deck · ' + tpl.deck.slides.length + ' slides',
            c: '⭐ My Saved Templates',
            deck: subKeys,
            deckTheme: tpl.deck.theme || tpl.theme || '',
            gn: tpl.deck.slides.map(s => s.n || ''),
            isCustom: true,
            customId: tpl.id,
            tplType: 'deck'
          };
        }
      });

      // Invalidate gallery count/search caches and refresh if open
      window.__sfGalleryVer = (window.__sfGalleryVer || 0) + 1;
      window.__sfGridDirty = true;
      if (typeof window.buildGridNow === 'function') {
        const gal = document.getElementById('gal');
        if (gal && gal.classList.contains('on')) {
          window.buildGridNow();
        }
      }
    }
  };

  // Open Save as Template Dialog
  window.sfOpenSaveTemplateDialog = function(preferredScope) {
    if (typeof commit === 'function') {
      try { commit(); } catch (_) {}
    }

    const d = document.getElementById('sf_save_tpl_dialog');
    if (!d) return;

    const curIdx = window.cur || 0;
    const slides = (window.deck && window.deck.slides) || [];
    const totalSlides = slides.length || 1;
    const curSlide = slides[curIdx] || { h: '<div class="s"></div>' };

    // Update badges
    const curNumEl = document.getElementById('sf_cur_slide_badge');
    if (curNumEl) curNumEl.textContent = 'Slide ' + (curIdx + 1) + ' of ' + totalSlides;

    const deckBadgeEl = document.getElementById('sf_cur_deck_badge');
    if (deckBadgeEl) deckBadgeEl.textContent = 'Full Deck · ' + totalSlides + ' Slide' + (totalSlides > 1 ? 's' : '');

    // Set Scope
    const isDeck = preferredScope === 'deck';
    const scopeSlideRadio = document.getElementById('sf_scope_slide');
    const scopeDeckRadio = document.getElementById('sf_scope_deck');
    const scopeSlideCard = document.getElementById('sf_scope_slide_card');
    const scopeDeckCard = document.getElementById('sf_scope_deck_card');

    if (isDeck) {
      scopeDeckRadio.checked = true;
      scopeDeckCard.classList.add('active');
      scopeSlideCard.classList.remove('active');
    } else {
      scopeSlideRadio.checked = true;
      scopeSlideCard.classList.add('active');
      scopeDeckCard.classList.remove('active');
    }

    // Default Name
    const nameIn = document.getElementById('sf_tpl_name_in');
    const heading = extractSlideHeading(curSlide.h);
    const deckName = (window.deck && window.deck.name) || 'Custom Presentation';

    if (isDeck) {
      nameIn.value = deckName;
    } else {
      nameIn.value = heading || (deckName + ' - Slide ' + (curIdx + 1));
    }

    // Render Preview
    updateSavePreview();

    d.showModal();
    setTimeout(() => nameIn.focus(), 50);
  };

  function updateSavePreview() {
    const frame = document.getElementById('sf_save_preview_frame');
    const slide = document.getElementById('sf_save_preview_slide');
    const caption = document.getElementById('sf_save_preview_caption');
    if (!frame || !slide) return;

    const isDeck = document.getElementById('sf_scope_deck')?.checked;
    const curIdx = window.cur || 0;
    const slides = (window.deck && window.deck.slides) || [];
    const targetSlide = isDeck ? (slides[0] || { h: '' }) : (slides[curIdx] || { h: '' });

    const w = frame.clientWidth || 320;
    const k = w / 960;
    slide.style.transform = 'scale(' + k + ')';
    slide.innerHTML = plainHtml(targetSlide.h || '<div class="s"></div>');

    if (caption) {
      if (isDeck) {
        caption.innerHTML = 'Previewing first slide of <b>' + slides.length + '-slide deck</b>';
      } else {
        caption.innerHTML = 'Previewing <b>Slide ' + (curIdx + 1) + '</b> layout & visual elements';
      }
    }
  }

  // Open Manage Templates Dialog
  window.sfOpenManageTemplatesDialog = function() {
    const d = document.getElementById('sf_manage_tpl_dialog');
    if (!d) return;

    renderManageGrid('');
    d.showModal();
  };

  function renderManageGrid(searchTerm) {
    const grid = document.getElementById('sf_mgr_grid');
    const empty = document.getElementById('sf_mgr_empty');
    if (!grid) return;

    const templates = getStoredTemplates();
    const typeFilter = document.getElementById('sf_mgr_filter')?.value || '';
    const q = (searchTerm || '').toLowerCase().trim();

    const filtered = templates.filter(t => {
      if (typeFilter && t.type !== typeFilter) return false;
      if (!q) return true;
      return (t.name && t.name.toLowerCase().includes(q)) ||
             (t.category && t.category.toLowerCase().includes(q)) ||
             (t.description && t.description.toLowerCase().includes(q));
    });

    if (filtered.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.style.display = 'block';
      return;
    }

    if (empty) empty.style.display = 'none';

    grid.innerHTML = filtered.map(t => {
      const isDeck = t.type === 'deck';
      const badgeClass = isDeck ? 'sf-badge-deck' : 'sf-badge-slide';
      const badgeText = isDeck ? ('Full Deck (' + (t.deck?.slides?.length || 0) + ' slides)') : 'Single Slide';
      const createdStr = t.created ? new Date(t.created).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '';
      const previewHtml = isDeck ? (t.deck?.slides?.[0]?.h || '') : (t.slide?.h || '');

      return '<div class="sf-tpl-card" data-id="' + t.id + '">' +
        '<div class="sf-tpl-thumb" title="Click to insert this template">' +
          '<div class="slide" data-html="' + encodeURIComponent(plainHtml(previewHtml)) + '"></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center">' +
          '<span class="sf-badge-pill ' + badgeClass + '">' + badgeText + '</span>' +
          '<span style="font-size:11px;opacity:0.6">' + createdStr + '</span>' +
        '</div>' +
        '<div>' +
          '<b style="font-size:14px;display:block;line-height:1.25" title="' + (t.name || '') + '">' + (t.name || 'Untitled Template') + '</b>' +
          '<span style="font-size:12px;opacity:0.75">' + (t.category || '⭐ My Templates') + '</span>' +
        '</div>' +
        (t.description ? '<p style="font-size:11px;opacity:0.65;margin:0;line-height:1.3;display:-webkit-box;display:box;-webkit-line-clamp:2;line-clamp:2;-webkit-box-orient:vertical;box-orient:vertical;overflow:hidden">' + t.description + '</p>' : '') +
        '<div style="display:flex;gap:6px;margin-top:auto;padding-top:6px;border-top:1px solid var(--ul,#2b3244)">' +
          '<button class="btn p sf-mgr-insert-btn" style="flex:1;font-size:12px;padding:4px 8px">' + (isDeck ? '▶ Use Deck' : '+ Insert') + '</button>' +
          '<button class="btn sf-mgr-export-btn" title="Export .json" style="padding:4px 8px">💾</button>' +
          '<button class="btn sf-mgr-del-btn" title="Delete template" style="padding:4px 8px;color:#ef4444">🗑</button>' +
        '</div>' +
      '</div>';
    }).join('');

    // Scale thumbnails
    requestAnimationFrame(() => {
      grid.querySelectorAll('.sf-tpl-thumb').forEach(thumb => {
        const slide = thumb.querySelector('.slide');
        if (slide) {
          const w = thumb.clientWidth || 220;
          const k = w / 960;
          slide.style.transform = 'scale(' + k + ')';
          const enc = slide.dataset.html;
          if (enc) slide.innerHTML = decodeURIComponent(enc);
        }
      });
    });
  }

  // Export template as downloadable JSON file
  window.sfExportCustomTemplate = function(tplId) {
    const list = getStoredTemplates();
    const tpl = list.find(x => x.id === tplId);
    if (!tpl) {
      showToast('Template not found');
      return;
    }

    const safeName = (tpl.name || 'template').toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
    const blob = new Blob([JSON.stringify(tpl, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName + '.sf-template.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('💾 Exported ' + tpl.name);
  };

  // Import template file
  window.sfImportCustomTemplateFile = function(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const data = JSON.parse(e.target.result);
        if (!data || (!data.slide && !data.deck)) {
          alert('Invalid SlideBeta template file.');
          return;
        }

        // Generate fresh unique ID
        data.id = 'sf_tpl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
        data.created = Date.now();
        data.updated = Date.now();

        const list = getStoredTemplates();
        list.unshift(data);
        saveStoredTemplates(list);
        window.sfSyncCustomTemplates();

        showToast('✅ Imported template: ' + (data.name || 'New Template'));

        const mgr = document.getElementById('sf_manage_tpl_dialog');
        if (mgr && mgr.open) {
          renderManageGrid(document.getElementById('sf_mgr_search')?.value || '');
        }
      } catch (err) {
        alert('Could not read template file: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  // Insert or apply template
  window.sfApplyTemplateById = async function(tplId) {
    const list = getStoredTemplates();
    const tpl = list.find(x => x.id === tplId);
    if (!tpl) return;

    const cur = window.cur || 0;
    const deck = window.deck;
    if (!deck || !deck.slides) return;

    if (tpl.type === 'slide' && tpl.slide) {
      const newSlide = {
        h: tpl.slide.h,
        ...(tpl.slide.n ? { n: tpl.slide.n } : {}),
        ...(tpl.slide.th ? { th: tpl.slide.th } : {})
      };
      deck.slides.splice(cur + 1, 0, newSlide);
      if (typeof window.go === 'function') window.go(cur + 1);
      if (typeof window.render === 'function') window.render();
      showToast('⭐ Inserted template: ' + tpl.name);
    } else if (tpl.type === 'deck' && tpl.deck && Array.isArray(tpl.deck.slides)) {
      const ask = (await sfConfirm('Apply template "' + tpl.name + '"?\nIt has ' + tpl.deck.slides.length + ' slides. Replace the whole presentation, or add them after slide ' + (cur + 1) + '?', 'Replace', 'Add')); if (ask === null) return;
      if (ask) {
        // Replace
        deck.slides = tpl.deck.slides.map(s => ({ ...s }));
        if (tpl.deck.theme) deck.theme = tpl.deck.theme;
        if (typeof window.go === 'function') window.go(0);
        if (typeof window.render === 'function') window.render();
        showToast('⭐ Replaced presentation with template: ' + tpl.name);
      } else {
        // Add
        const newSlides = tpl.deck.slides.map(s => ({ ...s }));
        deck.slides.splice(cur + 1, 0, ...newSlides);
        if (typeof window.go === 'function') window.go(cur + 1);
        if (typeof window.render === 'function') window.render();
        showToast('⭐ Added ' + newSlides.length + ' slides from template');
      }
    }

    // Close manager if open
    document.getElementById('sf_manage_tpl_dialog')?.close();
    document.getElementById('gal')?.classList.remove('on');
  };

  // Event Listeners setup
  function initListeners() {
    // Top Nav buttons
    document.getElementById('sf_save_tpl_btn')?.addEventListener('click', () => {
      window.sfOpenSaveTemplateDialog();
    });
    document.getElementById('sf_manage_tpl_btn')?.addEventListener('click', () => {
      window.sfOpenManageTemplatesDialog();
    });

    // Gallery buttons
    document.getElementById('sf_gal_custom_btn')?.addEventListener('click', () => {
      const gc = document.getElementById('gc');
      if (gc) {
        gc.value = '__custom';
        if (typeof filt === 'function') filt();
      }
    });
    document.getElementById('sf_gal_save_btn')?.addEventListener('click', () => {
      document.getElementById('gal')?.classList.remove('on');
      window.sfOpenSaveTemplateDialog('slide');
    });

    // Save Dialog Controls
    const scopeRadios = document.querySelectorAll('input[name="sf_save_scope"]');
    scopeRadios.forEach(radio => {
      radio.addEventListener('change', () => {
        const isDeck = radio.value === 'deck';
        document.getElementById('sf_scope_slide_card')?.classList.toggle('active', !isDeck);
        document.getElementById('sf_scope_deck_card')?.classList.toggle('active', isDeck);

        const nameIn = document.getElementById('sf_tpl_name_in');
        const curIdx = window.cur || 0;
        const curSlide = window.deck?.slides?.[curIdx];
        if (isDeck) {
          nameIn.value = window.deck?.name || 'Custom Presentation';
        } else {
          nameIn.value = extractSlideHeading(curSlide?.h) || ((window.deck?.name || 'Presentation') + ' - Slide ' + (curIdx + 1));
        }
        updateSavePreview();
      });
    });

    // Category Selector
    const catSel = document.getElementById('sf_tpl_cat_sel');
    const customCatIn = document.getElementById('sf_tpl_custom_cat_in');
    catSel?.addEventListener('change', () => {
      if (catSel.value === '__new') {
        customCatIn.style.display = 'block';
        customCatIn.focus();
      } else {
        customCatIn.style.display = 'none';
      }
    });

    // Dialog close buttons
    document.getElementById('sf_save_tpl_close')?.addEventListener('click', () => {
      document.getElementById('sf_save_tpl_dialog')?.close();
    });
    document.getElementById('sf_save_cancel_btn')?.addEventListener('click', () => {
      document.getElementById('sf_save_tpl_dialog')?.close();
    });
    document.getElementById('sf_manage_tpl_close')?.addEventListener('click', () => {
      document.getElementById('sf_manage_tpl_dialog')?.close();
    });
    document.getElementById('sf_mgr_footer_close')?.addEventListener('click', () => {
      document.getElementById('sf_manage_tpl_dialog')?.close();
    });

    // Save Confirm button
    document.getElementById('sf_save_confirm_btn')?.addEventListener('click', () => {
      const nameIn = document.getElementById('sf_tpl_name_in');
      const name = (nameIn?.value || '').trim() || 'Untitled Template';
      const isDeck = document.getElementById('sf_scope_deck')?.checked;
      const desc = document.getElementById('sf_tpl_desc_in')?.value?.trim() || '';
      
      let category = catSel?.value || '⭐ My Templates';
      if (category === '__new') {
        category = customCatIn?.value?.trim() || 'Custom';
      }

      const curIdx = window.cur || 0;
      const slides = (window.deck && window.deck.slides) || [];
      const curSlide = slides[curIdx] || { h: '<div class="s"></div>' };

      const tplId = 'sf_tpl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const newTpl = {
        id: tplId,
        name: name,
        category: category,
        type: isDeck ? 'deck' : 'slide',
        created: Date.now(),
        updated: Date.now(),
        description: desc,
        theme: curSlide.th || window.deck?.theme || 'saffron'
      };

      if (isDeck) {
        newTpl.deck = {
          name: window.deck?.name || name,
          theme: window.deck?.theme || 'saffron',
          tr: window.deck?.tr || '',
          num: !!window.deck?.num,
          foot: window.deck?.foot || '',
          slides: slides.map(s => ({
            h: s.h,
            n: s.n || '',
            th: s.th || window.deck?.theme || '',
            tr: s.tr || ''
          }))
        };
      } else {
        newTpl.slide = {
          h: curSlide.h,
          n: curSlide.n || '',
          th: curSlide.th || window.deck?.theme || '',
          tr: curSlide.tr || ''
        };
      }

      const list = getStoredTemplates();
      list.unshift(newTpl);
      saveStoredTemplates(list);
      window.sfSyncCustomTemplates();

      document.getElementById('sf_save_tpl_dialog')?.close();
      showToast('⭐ Template "' + name + '" saved to My Templates!');
    });

    // Export button inside Save Dialog
    document.getElementById('sf_export_tpl_btn')?.addEventListener('click', () => {
      const nameIn = document.getElementById('sf_tpl_name_in');
      const name = (nameIn?.value || '').trim() || 'Untitled Template';
      const isDeck = document.getElementById('sf_scope_deck')?.checked;
      const desc = document.getElementById('sf_tpl_desc_in')?.value?.trim() || '';
      const curIdx = window.cur || 0;
      const slides = (window.deck && window.deck.slides) || [];
      const curSlide = slides[curIdx] || { h: '<div class="s"></div>' };

      const tpl = {
        id: 'sf_tpl_' + Date.now(),
        name: name,
        category: '⭐ My Templates',
        type: isDeck ? 'deck' : 'slide',
        created: Date.now(),
        updated: Date.now(),
        description: desc,
        theme: curSlide.th || window.deck?.theme || 'saffron'
      };

      if (isDeck) {
        tpl.deck = {
          name: window.deck?.name || name,
          theme: window.deck?.theme || 'saffron',
          slides: slides.map(s => ({ h: s.h, n: s.n || '', th: s.th || '' }))
        };
      } else {
        tpl.slide = { h: curSlide.h, n: curSlide.n || '', th: curSlide.th || '' };
      }

      const safeName = name.toLowerCase().replace(/[^a-z0-9_-]+/g, '_');
      const blob = new Blob([JSON.stringify(tpl, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = safeName + '.sf-template.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('💾 Exported ' + name + ' as file');
    });

    // Import file button
    const fileInput = document.getElementById('sf_tpl_import_file');
    document.getElementById('sf_mgr_import_btn')?.addEventListener('click', () => {
      fileInput?.click();
    });
    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) {
        window.sfImportCustomTemplateFile(file);
        e.target.value = '';
      }
    });

    // Save current from Manager
    document.getElementById('sf_mgr_save_current_btn')?.addEventListener('click', () => {
      document.getElementById('sf_manage_tpl_dialog')?.close();
      window.sfOpenSaveTemplateDialog();
    });
    document.getElementById('sf_mgr_empty_save_btn')?.addEventListener('click', () => {
      document.getElementById('sf_manage_tpl_dialog')?.close();
      window.sfOpenSaveTemplateDialog();
    });

    // Search and filter in Manager
    const mgrSearch = document.getElementById('sf_mgr_search');
    const mgrFilter = document.getElementById('sf_mgr_filter');
    mgrSearch?.addEventListener('input', () => {
      renderManageGrid(mgrSearch.value);
    });
    mgrFilter?.addEventListener('change', () => {
      renderManageGrid(mgrSearch?.value || '');
    });

    // Manager card button clicks (delegated)
    document.getElementById('sf_mgr_grid')?.addEventListener('click', async (e) => {
      const card = e.target.closest('.sf-tpl-card');
      if (!card) return;
      const tplId = card.dataset.id;

      if (e.target.closest('.sf-mgr-insert-btn') || e.target.closest('.sf-tpl-thumb')) {
        window.sfApplyTemplateById(tplId);
      } else if (e.target.closest('.sf-mgr-export-btn')) {
        window.sfExportCustomTemplate(tplId);
      } else if (e.target.closest('.sf-mgr-del-btn')) {
        const list = getStoredTemplates();
        const tpl = list.find(x => x.id === tplId);
        if ((await sfConfirm('Delete template "' + (tpl?.name || 'this template') + '"?'))) {
          const updated = list.filter(x => x.id !== tplId);
          saveStoredTemplates(updated);
          window.sfSyncCustomTemplates();
          renderManageGrid(mgrSearch?.value || '');
          showToast('🗑 Template deleted');
        }
      }
    });

    // Add Toolbar Button right after Duplicate button
    try {
      const dupBtn = document.getElementById('dup');
      if (dupBtn && !document.getElementById('sf_tb_save_tpl')) {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.id = 'sf_tb_save_tpl';
        btn.title = 'Save this slide or presentation as a reusable template';
        btn.innerHTML = '⭐ Save as template';
        btn.onclick = () => window.sfOpenSaveTemplateDialog();
        dupBtn.after(btn);
      }
    } catch (_) {}

    // Add to secondary toolbar t2 if available
    try {
      const t2 = document.getElementById('t2');
      if (t2 && !document.getElementById('sf_t2_save_tpl')) {
        const b1 = document.createElement('button');
        b1.className = 'btn';
        b1.id = 'sf_t2_save_tpl';
        b1.textContent = '⭐ Save as template';
        b1.onclick = () => window.sfOpenSaveTemplateDialog();
        t2.appendChild(b1);

        const b2 = document.createElement('button');
        b2.className = 'btn';
        b2.id = 'sf_t2_manage_tpl';
        b2.textContent = '📚 My templates';
        b2.onclick = () => window.sfOpenManageTemplatesDialog();
        t2.appendChild(b2);
      }
    } catch (_) {}

    // Keyboard Shortcuts
    window.addEventListener('keydown', (e) => {
      // Alt + Shift + S => Save as template
      if (e.altKey && e.shiftKey && (e.key === 'S' || e.key === 's')) {
        e.preventDefault();
        window.sfOpenSaveTemplateDialog();
      }
      // Alt + Shift + T => My templates
      if (e.altKey && e.shiftKey && (e.key === 'T' || e.key === 't')) {
        e.preventDefault();
        window.sfOpenManageTemplatesDialog();
      }
    });

    // Initial sync
    window.sfSyncCustomTemplates();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initListeners);
  } else {
    initListeners();
  }
})();
