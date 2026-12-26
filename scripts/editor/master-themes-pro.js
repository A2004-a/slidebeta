/* SlideBeta Milestone 4: Live Slide Master Inheritance (w/ Override Protection), Multiple Masters, Custom Theme Bundles & Content-Aware Layout Recommendations */
(function () {
  'use strict';
  if (window.sfMasterInherit) return;

  var CT_KEY = 'slidebeta-custom-themes';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(m) {
    var s = document.getElementById('stat'); if (s) s.textContent = m;
    if (window.sfPowerSuite && window.sfPowerSuite.toast) window.sfPowerSuite.toast(m, 2200);
  }

  /* =========================================================
     1. LIVE SLIDE MASTER INHERITANCE & OVERRIDE TRACKING
     ========================================================= */
  function findLayout(layId) {
    var m = window.deck && window.deck.master;
    if (!m || !Array.isArray(m.layouts) || !layId) return null;
    for (var i = 0; i < m.layouts.length; i++) if (m.layouts[i].id === layId) return m.layouts[i];
    return null;
  }

  function applyRect(el, rect) {
    if (!el || !rect) return;
    el.style.position = 'absolute';
    el.style.margin = '0';
    el.style.maxWidth = 'none';
    el.style.left = Math.round(rect[0]) + 'px';
    el.style.top = Math.round(rect[1]) + 'px';
    el.style.width = Math.round(rect[2]) + 'px';
    el.style.height = Math.round(rect[3]) + 'px';
  }

  function autoTagPlaceholders(root) {
    var tEl = root.querySelector('[data-ph="t"]') || root.querySelector('h1,h2');
    if (tEl && !tEl.hasAttribute('data-ph')) tEl.setAttribute('data-ph', 't');
    var bEl = root.querySelector('[data-ph="b"]') || [...root.querySelectorAll('.s > ul, .s > ol, .s > p, .fx, .card')].find(function (x) { return x !== tEl && !x.contains(tEl); });
    if (bEl && !bEl.hasAttribute('data-ph')) bEl.setAttribute('data-ph', 'b');
    var b2El = root.querySelector('[data-ph="b2"]') || [...root.querySelectorAll('.s > ul, .s > ol, .s > p, .fx, .card')].find(function (x) { return x !== tEl && x !== bEl && !x.contains(tEl); });
    if (b2El && !b2El.hasAttribute('data-ph')) b2El.setAttribute('data-ph', 'b2');
  }

  function syncSlideFromLayout(slideObj, layObj, forceResetOverrides) {
    if (!slideObj || !layObj || !layObj.ph) return false;
    var wrap = document.createElement('div');
    wrap.innerHTML = slideObj.h || '<div class="s"></div>';
    var inner = wrap.querySelector('.s');
    if (inner && inner.style.display !== 'block') inner.style.display = 'block';
    autoTagPlaceholders(wrap);
    var changed = false;
    ['t', 'b', 'b2'].forEach(function (phKey) {
      var rect = layObj.ph[phKey];
      var el = wrap.querySelector('[data-ph="' + phKey + '"]');
      if (!el || !rect) return;
      if (forceResetOverrides) el.removeAttribute('data-ov');
      if (el.getAttribute('data-ov') === '1') return; /* Preserve intentional slide override */
      applyRect(el, rect);
      changed = true;
    });
    if (changed) slideObj.h = wrap.innerHTML;
    return changed;
  }

  function propagateMasterToSlides(targetLayId, forceReset) {
    if (!window.deck || !Array.isArray(window.deck.slides)) return 0;
    var count = 0;
    window.deck.slides.forEach(function (sl) {
      if (!sl || !sl.lay) return;
      if (targetLayId && sl.lay !== targetLayId) return;
      var L = findLayout(sl.lay);
      if (L && syncSlideFromLayout(sl, L, forceReset)) count++;
    });
    return count;
  }

  /* Mark direct canvas drag/resize edits on placeholder boxes as intentional slide overrides */
  document.addEventListener('pointerup', function (e) {
    var el = window.sel;
    if (el && el.hasAttribute && el.hasAttribute('data-ph') && e.target && e.target.closest && e.target.closest('#frame,#sfq_ov,#hd')) {
      el.setAttribute('data-ov', '1');
    }
  }, true);

  /* Wrap sfq1 drag end & sfSlideMaster close/pick so Master inheritance propagates seamlessly */
  if (window.sfSlideMaster) {
    var _origOpen = window.sfSlideMaster.open;
    var _origPick = window.sfSlideMaster.pick;

    function ensureMultipleMastersBar() {
      var dlg = document.getElementById('sfm_d');
      if (!dlg || dlg.querySelector('#sfm_multi_wrap')) return;
      var tb = dlg.querySelector('.tb');
      if (!tb) return;
      if (!Array.isArray(window.deck.masters) || !window.deck.masters.length) {
        window.deck.masters = [Object.assign({ id: 'm1', name: 'Master 1' }, window.deck.master || window.sfSlideMaster.ensure())];
      }
      var wrap = document.createElement('span');
      wrap.id = 'sfm_multi_wrap';
      wrap.style.cssText = 'display:inline-flex;gap:4px;align-items:center;margin-left:8px';
      wrap.innerHTML = '<select id="sfm_master_sel" aria-label="Active Slide Master"></select><button type="button" id="sfm_add_m">+ Master</button>';
      tb.insertBefore(wrap, tb.querySelector('span[style*="flex:1"]'));
      var sel = wrap.querySelector('#sfm_master_sel');
      function rebuildSel() {
        var ms = window.deck.masters || [];
        var curId = (window.deck.master && window.deck.master.id) || ms[0].id;
        sel.innerHTML = ms.map(function (m, i) { return '<option value="' + esc(m.id) + '"' + (m.id === curId ? ' selected' : '') + '>' + esc(m.name || ('Master ' + (i + 1))) + '</option>'; }).join('');
      }
      rebuildSel();
      sel.onchange = function () {
        var found = (window.deck.masters || []).find(function (m) { return m.id === sel.value; });
        if (!found) return;
        window.deck.master = found;
        dlg.close();
        _origOpen();
      };
      wrap.querySelector('#sfm_add_m').onclick = function () {
        var ms = window.deck.masters || [];
        var nm = JSON.parse(JSON.stringify(window.deck.master || window.sfSlideMaster.ensure()));
        nm.id = 'm_' + Date.now().toString(36);
        nm.name = 'Master ' + (ms.length + 1);
        ms.push(nm);
        window.deck.masters = ms;
        window.deck.master = nm;
        rebuildSel();
        dlg.close();
        _origOpen();
      };
      var closeBtn = dlg.querySelector('[data-a="x"]');
      if (closeBtn && !closeBtn._sfInheritHooked) {
        closeBtn._sfInheritHooked = true;
        closeBtn.addEventListener('click', function () {
          setTimeout(function () {
            propagateMasterToSlides(null, false);
            if (typeof window.render === 'function') window.render();
            if (typeof window.hpush === 'function') window.hpush(true);
          }, 15);
        });
      }
    }

    window.sfSlideMaster.open = function () {
      var r = _origOpen.apply(this, arguments);
      ensureMultipleMastersBar();
      return r;
    };
    window.sfSlideMaster.pick = function () {
      var r = _origPick.apply(this, arguments);
      setTimeout(function () {
        var d = document.querySelectorAll('dialog[open]');
        var topD = d[d.length - 1];
        if (!topD || !/Apply layout/.test(topD.textContent)) return;
        topD.addEventListener('click', function () {
          setTimeout(function () {
            var sl = window.deck && window.deck.slides[window.cur];
            if (sl && sl.lay) {
              var L = findLayout(sl.lay);
              if (L) syncSlideFromLayout(sl, L, false);
              if (typeof window.render === 'function') window.render();
            }
          }, 20);
        });
      }, 20);
      return r;
    };
  }

  /* Hook text-paste-actions resetActiveSlide so Reset Slide clears data-ov & snaps to Slide Master layout */
  if (window.sfTextActions && typeof window.sfTextActions.resetActiveSlide === 'function') {
    var _origReset = window.sfTextActions.resetActiveSlide;
    window.sfTextActions.resetActiveSlide = function () {
      var sl = window.deck && window.deck.slides[window.cur];
      var layObj = sl && sl.lay ? findLayout(sl.lay) : null;
      var out = _origReset.apply(this, arguments);
      if (sl && layObj) {
        syncSlideFromLayout(sl, layObj, true);
        if (typeof window.render === 'function') window.render();
      }
      return out;
    };
  }

  /* =========================================================
     2. CUSTOM THEMES: SAVE, EXPORT, IMPORT & GALLERY
     ========================================================= */
  function loadCustomThemes() {
    try { return JSON.parse(localStorage.getItem(CT_KEY) || '[]') || []; } catch (_) { return []; }
  }
  function saveCustomThemes(list) {
    try { localStorage.setItem(CT_KEY, JSON.stringify(list.slice(0, 30))); return true; } catch (_) { return false; }
  }

  function snapshotCurrentTheme(customName) {
    var c = (window.deck && window.deck.cfg) || {};
    var cs = getComputedStyle(document.querySelector('#frame .slide') || document.body);
    return {
      id: 'ct_' + Date.now().toString(36),
      name: String(customName || (window.deck && window.deck.name ? window.deck.name + ' Theme' : 'Custom Theme')).slice(0, 60),
      b1: c.b1 || '#0f172a',
      b2: c.b2 || '#1d4ed8',
      bm: c.bm || 'g',
      ang: c.ang == null ? 135 : c.ang,
      fg: c.fg || cs.getPropertyValue('--fg').trim() || '#f8fafc',
      ac: c.ac || cs.getPropertyValue('--ac').trim() || '#38bdf8',
      ac2: c.ac2 || cs.getPropertyValue('--ac2').trim() || '#a78bfa',
      hf: c.hf || 'Georgia,serif',
      bf: c.bf || 'system-ui,sans-serif'
    };
  }

  function applyThemeBundle(th) {
    if (!th || typeof th !== 'object') return false;
    var hx = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
    if (typeof window.hpush === 'function') window.hpush(true);
    window.deck.cfg = {
      b1: hx.test(th.b1 || '') ? th.b1 : '#0f172a',
      b2: hx.test(th.b2 || '') ? th.b2 : '#1d4ed8',
      bm: th.bm === 's' ? 's' : 'g',
      ang: isFinite(+th.ang) ? Math.max(0, Math.min(360, +th.ang)) : 135,
      fg: hx.test(th.fg || '') ? th.fg : '#f8fafc',
      ac: hx.test(th.ac || '') ? th.ac : '#38bdf8',
      ac2: hx.test(th.ac2 || '') ? th.ac2 : '#a78bfa',
      hf: String(th.hf || 'Georgia,serif').replace(/[<>;"']/g, ''),
      bf: String(th.bf || 'system-ui,sans-serif').replace(/[<>;"']/g, '')
    };
    window.deck.theme = 'custom';
    window.deck.slides.forEach(function (s) { delete s.th; });
    if (typeof window.applyCfg === 'function') window.applyCfg();
    if (typeof window.render === 'function') window.render();
    if (typeof window.hpush === 'function') window.hpush(true);
    return true;
  }

  function openThemeHub() {
    var old = document.getElementById('sf_theme_hub');
    if (old) old.remove();
    var dlg = document.createElement('dialog');
    dlg.id = 'sf_theme_hub';
    dlg.setAttribute('aria-label', 'Custom Themes Manager');
    dlg.style.cssText = 'width:min(540px,94vw);max-height:84vh;border:1px solid #334155;border-radius:14px;background:var(--ub,#111827);color:var(--uf,#f8fafc);padding:16px;font:13px system-ui';
    dlg.innerHTML = '<h3 style="margin:0 0 8px">Custom Themes (Save / Export / Import)</h3>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
      '<button type="button" class="btn p" id="sf_ct_save">Save current theme</button>' +
      '<button type="button" class="btn" id="sf_ct_exp">Export .sf-theme.json</button>' +
      '<button type="button" class="btn" id="sf_ct_imp">Import theme file</button>' +
      '</div><div id="sf_ct_list" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;max-height:46vh;overflow:auto"></div>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:12px"><button type="button" class="btn" id="sf_ct_x">Close</button></div>';
    document.body.appendChild(dlg);
    function paint() {
      var box = dlg.querySelector('#sf_ct_list');
      var list = loadCustomThemes();
      box.innerHTML = list.length ? list.map(function (t, i) {
        var bg = t.bm === 's' ? t.b1 : ('linear-gradient(' + t.ang + 'deg,' + t.b1 + ',' + t.b2 + ')');
        return '<div data-i="' + i + '" style="border:1px solid #475569;border-radius:10px;padding:8px;cursor:pointer;background:' + bg + ';color:' + t.fg + '">' +
          '<div style="font-weight:700;font-size:13px">' + esc(t.name) + '</div>' +
          '<div style="display:flex;gap:4px;margin:6px 0"><span style="width:16px;height:16px;border-radius:4px;background:' + t.ac + ';display:inline-block"></span><span style="width:16px;height:16px;border-radius:4px;background:' + t.ac2 + ';display:inline-block"></span></div>' +
          '<button type="button" class="btn" data-ap="' + i + '" style="padding:2px 8px;font-size:11px">Apply</button> <button type="button" class="btn" data-rm="' + i + '" style="padding:2px 8px;font-size:11px">Del</button>' +
          '</div>';
      }).join('') : '<div style="opacity:.7">No custom themes saved yet. Click "Save current theme" above.</div>';
    }
    paint();
    dlg.querySelector('#sf_ct_save').onclick = async function () {
      var name = (await sfPrompt('Theme name:', 'My Corporate Theme'));
      if (!name) return;
      var list = loadCustomThemes();
      list.unshift(snapshotCurrentTheme(name));
      saveCustomThemes(list);
      paint();
      say('Custom theme saved');
    };
    dlg.querySelector('#sf_ct_exp').onclick = function () {
      var t = snapshotCurrentTheme();
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(t, null, 2)], { type: 'application/json' }));
      a.download = t.name.toLowerCase().replace(/[^\w-]+/g, '-') + '.sf-theme.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000);
    };
    dlg.querySelector('#sf_ct_imp').onclick = function () {
      var f = document.createElement('input');
      f.type = 'file'; f.accept = '.json,application/json';
      f.onchange = function () {
        if (!f.files[0]) return;
        f.files[0].text().then(function (txt) {
          var o = JSON.parse(txt);
          if (!o || typeof o !== 'object' || !o.b1) throw new Error('Invalid theme JSON');
          applyThemeBundle(o);
          var list = loadCustomThemes();
          list.unshift(snapshotCurrentTheme(o.name || 'Imported Theme'));
          saveCustomThemes(list);
          paint();
          say('Imported & applied theme: ' + (o.name || 'Custom'));
        }).catch(function () { alert('Not a valid .sf-theme.json file.'); });
      };
      f.click();
    };
    dlg.querySelector('#sf_ct_list').onclick = function (e) {
      var ap = e.target.getAttribute('data-ap'), rm = e.target.getAttribute('data-rm');
      var list = loadCustomThemes();
      if (ap != null && list[+ap]) { applyThemeBundle(list[+ap]); say('Theme applied'); }
      if (rm != null) { list.splice(+rm, 1); saveCustomThemes(list); paint(); }
    };
    dlg.querySelector('#sf_ct_x').onclick = function () { dlg.close(); dlg.remove(); };
    dlg.showModal();
  }

  /* =========================================================
     3. CONTENT-AWARE NON-DESTRUCTIVE LAYOUT SUGGESTIONS (2.4)
     ========================================================= */
  function analyzeSlideContent(slideHtml) {
    var d = document.createElement('div');
    d.innerHTML = slideHtml || '';
    var h = d.querySelector('h1,h2,h3');
    var title = h ? h.textContent.trim() : 'Slide Title';
    var items = [...d.querySelectorAll('li,p')].map(function (n) { return n.textContent.trim(); }).filter(function (x) { return x && x !== title; });
    if (!items.length) {
      var raw = (d.textContent || '').replace(title, '').trim();
      if (raw) items = raw.split(/[.!?\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
    }
    var mediaEl = d.querySelector('img,svg,.chart,table,video');
    var mediaHtml = mediaEl ? mediaEl.outerHTML : '';
    return { title: title, items: items.length ? items : ['Key point 1', 'Key point 2', 'Key point 3'], mediaHtml: mediaHtml };
  }

  function buildSuggestedLayouts(slideHtml) {
    var data = analyzeSlideContent(slideHtml);
    var li = function (arr) { return arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); };
    var out = [];
    out.push({
      id: 'title_content', name: 'Title & Content',
      h: '<div class="s" style="padding-top:52px;justify-content:flex-start"><h2 contenteditable="true" data-ph="t" style="margin:0 0 18px">' + esc(data.title) + '</h2><ul contenteditable="true" data-ph="b" style="font-size:24px;line-height:1.55">' + li(data.items) + '</ul></div>'
    });
    var mid = Math.ceil(data.items.length / 2);
    out.push({
      id: 'two_col', name: 'Two-Column Layout',
      h: '<div class="s" style="padding-top:48px;justify-content:flex-start"><h2 contenteditable="true" data-ph="t" style="margin:0 0 16px">' + esc(data.title) + '</h2><div class="cols" style="gap:16px"><div class="card" data-ph="b" style="padding:18px;border-radius:12px"><ul contenteditable="true">' + li(data.items.slice(0, mid)) + '</ul></div><div class="card" data-ph="b2" style="padding:18px;border-radius:12px"><ul contenteditable="true">' + li(data.items.slice(mid).length ? data.items.slice(mid) : ['Supporting detail']) + '</ul></div></div></div>'
    });
    var c3 = [data.items.slice(0, 1), data.items.slice(1, 2), data.items.slice(2)];
    out.push({
      id: 'three_col', name: 'Three-Column Grid',
      h: '<div class="s" style="padding-top:48px;justify-content:flex-start"><h2 contenteditable="true" data-ph="t" style="margin:0 0 16px">' + esc(data.title) + '</h2><div class="cols" style="gap:12px">' + c3.map(function (a, i) { return '<div class="card" style="padding:16px;border-radius:12px"><b contenteditable="true">Pillar ' + (i + 1) + '</b><p contenteditable="true" style="margin:8px 0 0;font-size:15px">' + esc(a.join(' ') || 'Add detail') + '</p></div>'; }).join('') + '</div></div>'
    });
    out.push({
      id: 'timeline', name: 'Timeline / Process Flow',
      h: '<div class="s" style="padding-top:48px;justify-content:flex-start"><h2 contenteditable="true" data-ph="t" style="margin:0 0 24px">' + esc(data.title) + '</h2><div class="cols" style="gap:10px;align-items:stretch">' + data.items.slice(0, 4).map(function (it, i) { return '<div class="card" style="padding:14px;border-top:4px solid var(--ac,#38bdf8);border-radius:10px"><div style="font-size:11px;font-weight:700;opacity:.7">STEP ' + (i + 1) + '</div><p contenteditable="true" style="margin:8px 0 0;font-size:15px">' + esc(it) + '</p></div>'; }).join('') + '</div></div>'
    });
    if (data.mediaHtml) {
      out.push({
        id: 'media_split', name: 'Image & Narrative Split',
        h: '<div class="s" style="padding-top:48px;justify-content:flex-start"><h2 contenteditable="true" data-ph="t" style="margin:0 0 16px">' + esc(data.title) + '</h2><div class="cols" style="gap:16px"><div class="card" data-ph="b" style="padding:16px;border-radius:12px"><ul contenteditable="true">' + li(data.items) + '</ul></div><div class="card" data-ph="b2" style="padding:10px;border-radius:12px;display:flex;align-items:center;justify-content:center;overflow:hidden">' + data.mediaHtml + '</div></div></div>'
      });
    } else {
      out.push({
        id: 'comparison', name: 'Comparison Split',
        h: '<div class="s" style="padding-top:48px;justify-content:flex-start"><h2 contenteditable="true" data-ph="t" style="margin:0 0 16px">' + esc(data.title) + '</h2><div class="cols" style="gap:16px"><div class="card" style="padding:18px;border:2px solid var(--ac);border-radius:12px"><h3 contenteditable="true" style="margin:0 0 8px">Option A</h3><ul contenteditable="true">' + li(data.items.slice(0, mid)) + '</ul></div><div class="card" style="padding:18px;border:2px solid var(--ac2);border-radius:12px"><h3 contenteditable="true" style="margin:0 0 8px">Option B</h3><ul contenteditable="true">' + li(data.items.slice(mid).length ? data.items.slice(mid) : ['Alternative approach']) + '</ul></div></div></div>'
      });
    }
    return out;
  }

  function openLayoutSuggestions() {
    var sl = window.deck && window.deck.slides[window.cur];
    if (!sl) return;
    var old = document.getElementById('sf_suggest_lay_dlg');
    if (old) old.remove();
    var recs = buildSuggestedLayouts(sl.h);
    var dlg = document.createElement('dialog');
    dlg.id = 'sf_suggest_lay_dlg';
    dlg.setAttribute('aria-label', 'Smart Layout Suggestions');
    dlg.style.cssText = 'width:min(760px,94vw);max-height:86vh;border:1px solid #334155;border-radius:14px;background:var(--ub,#111827);color:var(--uf,#f8fafc);padding:16px;font:13px system-ui';
    dlg.innerHTML = '<h3 style="margin:0 0 6px">Layout Suggestions (Non-Destructive Preview)</h3>' +
      '<p style="margin:0 0 12px;font-size:12px;opacity:.78">Click a layout preview below to arrange your current slide content cleanly. Undo (Ctrl+Z) restores the original at any time.</p>' +
      '<div id="sf_lay_rec_grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;max-height:56vh;overflow:auto"></div>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:12px"><button type="button" class="btn" id="sf_rec_x">Close</button></div>';
    document.body.appendChild(dlg);
    var g = dlg.querySelector('#sf_lay_rec_grid');
    recs.forEach(function (rec) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'btn';
      card.style.cssText = 'display:flex;flex-direction:column;gap:6px;padding:8px;text-align:left;cursor:pointer';
      card.innerHTML = '<div style="width:190px;height:107px;position:relative;overflow:hidden;border-radius:8px;border:1px solid #475569;pointer-events:none"><div class="slide" data-th="' + esc(sl.th || window.deck.theme || 'white') + '" style="width:960px;height:540px;transform:scale(0.198);transform-origin:0 0">' + rec.h + '</div></div><b>' + esc(rec.name) + '</b>';
      card.onclick = function () {
        if (typeof window.hpush === 'function') window.hpush(true);
        sl.h = rec.h;
        if (typeof window.render === 'function') window.render();
        if (typeof window.hpush === 'function') window.hpush(true);
        dlg.close(); dlg.remove();
        say('Applied layout: ' + rec.name);
      };
      g.appendChild(card);
    });
    dlg.querySelector('#sf_rec_x').onclick = function () { dlg.close(); dlg.remove(); };
    dlg.showModal();
  }

  /* =========================================================
     4. MOUNT CONTROLS IN RIBBON DESIGN TAB
     ========================================================= */
  function mountDesignControls() {
    var tools = document.getElementById('tools');
    if (tools && !document.getElementById('sf_custom_th_btn')) {
      var b1 = document.createElement('button');
      b1.type = 'button'; b1.className = 'btn'; b1.id = 'sf_custom_th_btn'; b1.textContent = 'Custom themes';
      b1.onclick = openThemeHub;
      tools.appendChild(b1);

      var b2 = document.createElement('button');
      b2.type = 'button'; b2.className = 'btn'; b2.id = 'sf_suggest_lay_btn'; b2.textContent = 'Suggest layout';
      b2.onclick = openLayoutSuggestions;
      tools.appendChild(b2);
    }
    var rb = window.sfRibbon;
    if (rb && rb.tabs && rb.tabs.Design) {
      var gTh = rb.tabs.Design.find(function (g) { return g[0] === 'Themes'; });
      if (gTh && !gTh[1].includes('#sf_custom_th_btn')) gTh[1].push('#sf_custom_th_btn');
      var gDes = rb.tabs.Design.find(function (g) { return g[0] === 'Designer'; });
      if (gDes && !gDes[1].includes('#sf_suggest_lay_btn')) gDes[1].push('#sf_suggest_lay_btn');
      if (typeof rb.render === 'function') rb.render();
    }
  }

  window.sfMasterInherit = {
    propagate: propagateMasterToSlides,
    syncSlide: syncSlideFromLayout
  };
  window.sfThemeHub = {
    open: openThemeHub,
    snapshot: snapshotCurrentTheme,
    apply: applyThemeBundle,
    list: loadCustomThemes,
    saveList: saveCustomThemes
  };
  window.sfLayoutSuggest = {
    open: openLayoutSuggestions,
    build: buildSuggestedLayouts
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountDesignControls);
  else mountDesignControls();
})();
