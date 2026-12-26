/* SlideBeta Home & Insert Text Parity: Paste Special, Font/Paragraph Ribbon Extensions, Action Buttons & Sticky Format Painter */
(function () {
  'use strict';
  if (window.sfTextActions) return;

  var say = function (m) {
    var s = document.getElementById('stat');
    if (s) s.textContent = m;
    if (window.sfPowerSuite && window.sfPowerSuite.toast) window.sfPowerSuite.toast(m, 2200);
  };

  function hasSelectionInFrame() {
    var g = getSelection(), f = document.getElementById('frame');
    return !!(g && !g.isCollapsed && f && f.contains(g.anchorNode));
  }

  function applyExecOrStyle(cmd, val, styleProp, toggleA, toggleB) {
    var curEl = window.sel;
    if (hasSelectionInFrame() || (document.activeElement && document.activeElement.isContentEditable && document.getElementById('frame').contains(document.activeElement))) {
      if (typeof hpush === 'function') hpush(true);
      document.execCommand(cmd, false, val == null ? null : val);
      if (typeof commit === 'function') commit();
      return true;
    }
    if (!curEl || !curEl.isConnected) {
      say('Select text or a slide element first.');
      return false;
    }
    if (typeof hpush === 'function') hpush(true);
    if (styleProp === 'textDecorationLine') {
      var line = curEl.style.textDecorationLine || '';
      if (line.indexOf(toggleA) >= 0) curEl.style.textDecorationLine = line.replace(toggleA, '').trim() || 'none';
      else curEl.style.textDecorationLine = (line && line !== 'none' ? line + ' ' : '') + toggleA;
    } else if (styleProp === 'verticalAlign') {
      curEl.style.verticalAlign = curEl.style.verticalAlign === toggleA ? (toggleB || 'baseline') : toggleA;
      if (curEl.style.verticalAlign === toggleA && toggleA !== 'baseline') curEl.style.fontSize = '0.78em';
    } else if (styleProp) {
      curEl.style[styleProp] = (curEl.style[styleProp] === toggleA && toggleB !== undefined) ? toggleB : toggleA;
    }
    if (typeof commit === 'function') commit();
    return true;
  }

  function indentParagraph(delta) {
    var g = getSelection(), f = document.getElementById('frame');
    var node = g && g.anchorNode ? (g.anchorNode.nodeType === 1 ? g.anchorNode : g.anchorNode.parentElement) : null;
    var block = (node && f && f.contains(node) && node.closest('li,p,h1,h2,h3,.fx')) || window.sel;
    if (!block || !f.contains(block)) { say('Click inside a paragraph or select a text box first.'); return; }
    if (typeof hpush === 'function') hpush(true);
    if (g && f.contains(g.anchorNode)) {
      document.execCommand(delta > 0 ? 'indent' : 'outdent', false, null);
    } else {
      var curPad = parseFloat(getComputedStyle(block).paddingLeft) || 0;
      block.style.paddingLeft = Math.max(0, Math.min(240, curPad + delta * 24)) + 'px';
    }
    if (typeof commit === 'function') commit();
  }

  function cycleTextDirection() {
    var t = window.sel;
    if (!t || !t.isConnected) { say('Select a text box first.'); return; }
    if (typeof hpush === 'function') hpush(true);
    var wm = t.style.writingMode || '';
    if (!wm || wm === 'horizontal-tb') {
      t.style.writingMode = 'vertical-rl';
      t.style.textOrientation = 'mixed';
      say('Text direction: Vertical (Top to Bottom)');
    } else if (wm === 'vertical-rl') {
      t.style.writingMode = 'vertical-lr';
      say('Text direction: Vertical (Left to Right)');
    } else {
      t.style.writingMode = 'horizontal-tb';
      t.style.textOrientation = '';
      t.dir = t.dir === 'rtl' ? 'ltr' : (t.dataset.sfRtl === '1' ? 'ltr' : 'rtl');
      if (t.dir === 'rtl') { t.dataset.sfRtl = '1'; say('Text direction: Right-to-Left'); }
      else { delete t.dataset.sfRtl; say('Text direction: Horizontal (Standard)'); }
    }
    if (typeof commit === 'function') commit();
  }

  /* ---- Paste Special Dialog & Execution ---- */
  function createPasteSpecialDialog() {
    if (document.getElementById('sf_paste_special')) return;
    var dlg = document.createElement('dialog');
    dlg.id = 'sf_paste_special';
    dlg.setAttribute('aria-label', 'Paste Special');
    dlg.innerHTML = '<h3 style="margin:0 0 8px">Paste Special</h3>' +
      '<p style="margin:0 0 12px;font-size:12px;opacity:.78">Choose how clipboard content should be inserted onto the active slide:</p>' +
      '<div style="display:grid;gap:8px;margin-bottom:14px">' +
      '<button type="button" class="btn" id="sf_ps_txt" style="text-align:left"><b>Unformatted Plain Text</b><br><small style="opacity:.7">Strips foreign HTML/fonts; matches current slide styling</small></button>' +
      '<button type="button" class="btn" id="sf_ps_sty" style="text-align:left"><b>Paste Formatting / Style Only</b><br><small style="opacity:.7">Applies copied element appearance to selected target</small></button>' +
      '<button type="button" class="btn" id="sf_ps_keep" style="text-align:left"><b>Keep Source Object / HTML</b><br><small style="opacity:.7">Duplicates copied canvas item or sanitized clipboard snippet</small></button>' +
      '<button type="button" class="btn" id="sf_ps_img" style="text-align:left"><b>Paste as Picture (PNG)</b><br><small style="opacity:.7">Rasterizes copied item or clipboard image into a locked PNG image box</small></button>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end"><button type="button" class="btn" id="sf_ps_x">Cancel</button></div>';
    document.body.appendChild(dlg);
    document.getElementById('sf_ps_x').onclick = function () { dlg.close(); };
    document.getElementById('sf_ps_txt').onclick = async function () {
      dlg.close();
      var txt = '';
      try { txt = await navigator.clipboard.readText(); } catch (_) {}
      if (!txt && window.sfq3 && window.__sfLastCopiedHtml) {
        var tmp = document.createElement('div');
        tmp.innerHTML = window.__sfLastCopiedHtml;
        txt = tmp.textContent.trim();
      }
      if (!txt) { txt = (await sfPrompt('Enter plain text to paste (clipboard read blocked or empty):', '')) || ''; }
      if (!txt) return;
      if (typeof hpush === 'function') hpush(true);
      if (hasSelectionInFrame() || (document.activeElement && document.activeElement.isContentEditable && document.getElementById('frame').contains(document.activeElement))) {
        document.execCommand('insertText', false, txt);
        if (typeof commit === 'function') commit();
      } else if (typeof addfx === 'function') {
        var esc = txt.replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]); });
        addfx('<div class="fx" contenteditable="true" style="left:180px;top:160px;width:540px;font-size:24px;padding:14px">' + esc + '</div>');
      }
      if (typeof hpush === 'function') hpush(true);
      say('Pasted as plain unformatted text');
    };
    document.getElementById('sf_ps_sty').onclick = function () {
      dlg.close();
      pastePainterStyle();
    };
    document.getElementById('sf_ps_keep').onclick = async function () {
      dlg.close();
      if (window.sfq3 && window.sfq3.paste && window.sfq3.paste()) {
        say('Pasted object keeping source formatting');
        return;
      }
      var clipTxt = '';
      try { clipTxt = await navigator.clipboard.readText(); } catch (_) {}
      if (!clipTxt) return say('No copied slide element or text in clipboard');
      var clean = typeof window.sfClean === 'function' ? window.sfClean(clipTxt) : clipTxt.replace(/</g, '&lt;');
      if (typeof addfx === 'function') addfx('<div class="fx" contenteditable="true" style="left:180px;top:160px;width:520px;font-size:22px;padding:14px">' + clean + '</div>');
    };
    document.getElementById('sf_ps_img').onclick = async function () {
      dlg.close();
      try {
        if (navigator.clipboard && navigator.clipboard.read) {
          var items = await navigator.clipboard.read();
          for (var i = 0; i < items.length; i++) {
            var imgType = items[i].types.find(function (t) { return /^image\//.test(t); });
            if (imgType) {
              var blob = await items[i].getType(imgType);
              var rd = new FileReader();
              rd.onload = function () {
                if (typeof addfx === 'function') addfx('<div class="fx" style="left:240px;top:130px;width:420px;height:280px"><img src="' + rd.result + '" alt="Pasted picture" style="width:100%;height:100%;object-fit:contain;border-radius:8px;pointer-events:none;display:block"></div>');
              };
              rd.readAsDataURL(blob);
              return;
            }
          }
        }
      } catch (_) {}
      var src = window.sel && document.getElementById('frame').contains(window.sel) ? window.sel : null;
      if (!src) return say('Select a slide element or copy an image first');
      if (typeof window.sfShot === 'function') {
        var r = src.getBoundingClientRect(), sr = document.querySelector('#frame .slide').getBoundingClientRect();
        var k = sr.width / (window.SFW || 960);
        var w = Math.max(40, Math.round(r.width / k)), h = Math.max(40, Math.round(r.height / k));
        var boxHtml = '<div class="s" style="background:transparent"></div>' + src.cloneNode(true).outerHTML;
        var res = await window.sfShot(src.outerHTML, (window.deck.slides[window.cur] || {}).th || '', null, true, false);
        var u = URL.createObjectURL(new Blob([res.png], { type: 'image/png' }));
        var fr = new FileReader();
        fr.onload = function () {
          URL.revokeObjectURL(u);
          if (typeof addfx === 'function') addfx('<div class="fx" style="left:200px;top:130px;width:460px;height:260px"><img src="' + fr.result + '" alt="Pasted slide picture" style="width:100%;height:100%;object-fit:contain;pointer-events:none;display:block"></div>');
        };
        fr.readAsDataURL(new Blob([res.png], { type: 'image/png' }));
      }
    };
  }

  function openPasteSpecial() {
    createPasteSpecialDialog();
    var d = document.getElementById('sf_paste_special');
    if (d && !d.open) d.showModal();
  }

  /* ---- Upgraded Format Painter (with Double-Click Sticky Lock & Shape Support) ---- */
  var fpState = { active: false, sticky: false, props: null };
  var FP_KEYS = ['color', 'backgroundColor', 'backgroundImage', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'textDecorationLine', 'letterSpacing', 'textShadow', 'border', 'borderRadius', 'boxShadow', 'opacity', 'padding'];

  function copyPainterStyle(sticky) {
    var t = window.sel;
    if (!t || !t.isConnected) { say('Select an object or text box first.'); return false; }
    var cs = getComputedStyle(t);
    var map = {};
    FP_KEYS.forEach(function (p) {
      map[p] = t.style[p] || cs[p];
    });
    if (t.dataset && t.dataset.shape) map.__shapeColor = t.style.color || cs.color;
    fpState = { active: true, sticky: !!sticky, props: map };
    var btn = document.getElementById('sf_fp_btn') || document.getElementById('sfpaint');
    if (btn) {
      btn.classList.add('p');
      btn.textContent = sticky ? 'Format painter (locked)' : 'Format painter (ready)';
    }
    document.body.classList.add('sf-fp-active');
    say(sticky ? 'Format Painter locked — click multiple objects (Esc to stop)' : 'Format Painter copied — click a target object');
    return true;
  }

  function pastePainterStyle(target) {
    var t = target || window.sel;
    if (!fpState.props || !t || !t.isConnected) {
      if (!fpState.props) say('Copy formatting with Format Painter first.');
      return false;
    }
    if (typeof hpush === 'function') hpush(true);
    var m = fpState.props;
    FP_KEYS.forEach(function (p) {
      if (m[p] !== undefined && !(p === 'backgroundImage' && m[p] === 'none' && t.dataset.shape)) {
        try { t.style[p] = m[p]; } catch (_) {}
      }
    });
    if (t.dataset && t.dataset.shape && m.__shapeColor) t.style.color = m.__shapeColor;
    if (typeof commit === 'function') commit();
    if (typeof hpush === 'function') hpush(true);
    if (!fpState.sticky) stopFormatPainter();
    say('Formatting applied');
    return true;
  }

  function stopFormatPainter() {
    fpState.active = false;
    fpState.sticky = false;
    var btn = document.getElementById('sf_fp_btn') || document.getElementById('sfpaint');
    if (btn) { btn.classList.remove('p'); btn.textContent = 'Format painter'; }
    document.body.classList.remove('sf-fp-active');
  }

  document.addEventListener('click', function (e) {
    if (!fpState.active || !fpState.props) return;
    var f = document.getElementById('frame');
    if (!f || !f.contains(e.target)) return;
    var hit = e.target.closest('.fx,[data-sfr-shape],[data-sfr-line],[data-sfo],.card,.tile,h1,h2,h3,p');
    if (hit && f.contains(hit)) {
      pastePainterStyle(hit);
    }
  }, false);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && fpState.active) stopFormatPainter();
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'v') {
      var ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) return;
      e.preventDefault();
      openPasteSpecial();
    }
  });

  /* ---- Reset Slide Geometry & Theme Overrides ---- */
  function resetActiveSlide() {
    if (!window.deck || !window.deck.slides) return;
    var idx = window.cur || 0;
    var s = window.deck.slides[idx];
    if (!s) return;
    if (typeof hpush === 'function') hpush(true);
    var d = document.createElement('div');
    d.innerHTML = s.h || '';
    d.querySelectorAll('[data-sfo],[style*="position:"]').forEach(function (el) {
      if (el.classList.contains('s')) return;
      el.removeAttribute('data-ov');
      if (el.hasAttribute('data-sfo')) {
        ['fontFamily', 'fontSize', 'color', 'letterSpacing', 'textShadow', 'background'].forEach(function (p) { el.style.removeProperty(p); });
      }
    });
    var sl = d.querySelector('.s');
    if (sl) {
      sl.style.removeProperty('background');
      sl.style.removeProperty('color');
      sl.style.removeProperty('--ac');
      sl.style.removeProperty('--ac2');
    }
    delete s.th;
    if (s.flow && window.sfChangeLayout && typeof window.sfChangeLayout.reset === 'function') {
      s.h = d.innerHTML;
      if (typeof render === 'function') render();
      window.sfChangeLayout.reset();
    } else {
      s.h = d.innerHTML;
      if (typeof render === 'function') render();
    }
    if (typeof hpush === 'function') hpush(true);
    say('Slide reset to clean theme/layout styling');
  }

  /* ---- Interactive Action Buttons (PowerPoint Insert -> Action) ---- */
  function openActionButtonsDialog() {
    var old = document.getElementById('sf_actbtn_dlg');
    if (old) old.remove();
    var dlg = document.createElement('dialog');
    dlg.id = 'sf_actbtn_dlg';
    dlg.setAttribute('aria-label', 'Insert Action Button');
    dlg.innerHTML = '<h3 style="margin:0 0 8px">Insert Interactive Action Button</h3>' +
      '<p style="margin:0 0 10px;font-size:12px;opacity:.78">Action buttons navigate slides or open safe URLs during Slideshow presentation:</p>' +
      '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px">' +
      '<button type="button" class="btn" data-act="prev">◀ Previous</button>' +
      '<button type="button" class="btn" data-act="next">Next ▶</button>' +
      '<button type="button" class="btn" data-act="first">⏮ First Slide</button>' +
      '<button type="button" class="btn" data-act="last">⏭ Last Slide</button>' +
      '<button type="button" class="btn" data-act="end">⏹ End Show</button>' +
      '<button type="button" class="btn" data-act="url">Open URL…</button>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end"><button type="button" class="btn" id="sf_ab_x">Close</button></div>';
    document.body.appendChild(dlg);
    dlg.querySelector('#sf_ab_x').onclick = function () { dlg.close(); dlg.remove(); };
    dlg.addEventListener('click', async function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var act = b.dataset.act, extraUrl = '';
      if (act === 'url') {
        var raw = (await sfPrompt('Enter HTTPS URL to open when clicked in Slideshow:', 'https://'));
        if (!raw) return;
        extraUrl = (window.sfSec && window.sfSec.safeUrl) ? window.sfSec.safeUrl(raw, false) : (/^https?:\/\//i.test(raw.trim()) ? raw.trim() : '');
        if (!extraUrl || !/^https?:\/\//i.test(extraUrl)) { say('Only valid https:// or http:// URLs are permitted.'); return; }
      }
      var labels = { prev: '◀ Back', next: 'Next ▶', first: '⏮ Home', last: '⏭ End', end: '⏹ Exit Show', url: 'Learn More' };
      if (typeof hpush === 'function') hpush(true);
      if (typeof addfx === 'function') {
        var uAttr = extraUrl ? (' data-sf-url="' + extraUrl.replace(/["<>]/g, '') + '"') : '';
        addfx('<div class="fx" data-sf-action="' + act + '"' + uAttr + ' contenteditable="true" style="left:720px;top:450px;width:180px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:var(--ac,#2d5bff);color:#fff;font:700 15px system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,0.28);cursor:pointer">' + labels[act] + '</div>');
      }
      if (typeof hpush === 'function') hpush(true);
      dlg.close(); dlg.remove();
      say('Action button inserted (interactive in Present mode)');
    });
    dlg.showModal();
  }

  /* Slideshow runtime execution for Action Buttons */
  var presEl = document.getElementById('pres');
  if (presEl) {
    presEl.addEventListener('click', function (e) {
      var ab = e.target.closest && e.target.closest('[data-sf-action]');
      if (!ab) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      var act = ab.getAttribute('data-sf-action');
      if (act === 'next') {
        if (window.pi < window.deck.slides.length - 1) { window.pi++; window.show(); }
      } else if (act === 'prev') {
        window.pi = Math.max(0, (window.pi || 0) - 1); window.show();
      } else if (act === 'first') {
        window.pi = 0; window.show();
      } else if (act === 'last') {
        window.pi = Math.max(0, window.deck.slides.length - 1); window.show();
      } else if (act === 'end') {
        if (typeof window.stop === 'function') window.stop();
      } else if (act === 'url') {
        var u = ab.getAttribute('data-sf-url') || '';
        if (/^https?:\/\//i.test(u)) window.open(u, '_blank', 'noopener,noreferrer');
      }
    }, true);
  }

  /* ---- Inject Controls into Format Toolbar & Ribbon ---- */
  function mountControls() {
    var fmt = document.getElementById('fmt');
    if (fmt && !document.getElementById('sf_tx_strike')) {
      var addBtn = function (id, txt, title, fn) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.id = id; b.textContent = txt; b.title = title;
        b.onmousedown = function (e) { e.preventDefault(); };
        b.onclick = fn;
        fmt.appendChild(b);
        return b;
      };
      addBtn('sf_tx_strike', 'S̶', 'Strikethrough', function () { applyExecOrStyle('strikeThrough', null, 'textDecorationLine', 'line-through'); });
      addBtn('sf_tx_sub', 'x₂', 'Subscript', function () { applyExecOrStyle('subscript', null, 'verticalAlign', 'sub', 'baseline'); });
      addBtn('sf_tx_sup', 'x²', 'Superscript', function () { applyExecOrStyle('superscript', null, 'verticalAlign', 'super', 'baseline'); });
      addBtn('sf_tx_just', '▤', 'Justify text', function () { applyExecOrStyle('justifyFull', null, 'textAlign', 'justify'); });
      addBtn('sf_tx_ind_p', '⇥+', 'Increase indent', function () { indentParagraph(1); });
      addBtn('sf_tx_ind_m', '⇤−', 'Decrease indent', function () { indentParagraph(-1); });
      addBtn('sf_tx_dir', '↕Dir', 'Cycle text direction (Horizontal / Vertical / RTL)', cycleTextDirection);
    }

    var tools = document.getElementById('tools');
    if (tools && !document.getElementById('sf_paste_sp_btn')) {
      var bPS = document.createElement('button');
      bPS.type = 'button'; bPS.className = 'btn'; bPS.id = 'sf_paste_sp_btn';
      bPS.textContent = 'Paste special…'; bPS.title = 'Paste unformatted, style, or image (Ctrl+Shift+V)';
      bPS.onclick = openPasteSpecial;
      tools.appendChild(bPS);

      var bReset = document.createElement('button');
      bReset.type = 'button'; bReset.className = 'btn'; bReset.id = 'sf_reset_slide';
      bReset.textContent = 'Reset slide'; bReset.title = 'Reset slide formatting and overrides cleanly';
      bReset.onclick = resetActiveSlide;
      tools.appendChild(bReset);

      var bAct = document.createElement('button');
      bAct.type = 'button'; bAct.className = 'btn'; bAct.id = 'sf_act_btn';
      bAct.textContent = '▶ Action button'; bAct.title = 'Insert interactive slideshow Action Button';
      bAct.onclick = openActionButtonsDialog;
      tools.appendChild(bAct);
    }

    var paintBtn = document.getElementById('sfpaint');
    if (paintBtn && !paintBtn._sfUpgraded) {
      paintBtn._sfUpgraded = true;
      paintBtn.onclick = function () {
        if (fpState.active) stopFormatPainter();
        else copyPainterStyle(false);
      };
      paintBtn.ondblclick = function () { copyPainterStyle(true); };
    }

    /* Update Ribbon dynamically */
    var rb = window.sfRibbon;
    if (rb && rb.tabs) {
      var pushUnique = function (arr, item) {
        var key = Array.isArray(item) ? item[0] : item;
        if (!arr.some(function (x) { return (Array.isArray(x) ? x[0] : x) === key; })) arr.push(item);
      };
      if (rb.tabs.Home) {
        var gClip = rb.tabs.Home.find(function (g) { return g[0] === 'Clipboard'; });
        if (gClip) pushUnique(gClip[1], '#sf_paste_sp_btn');
        var gSld = rb.tabs.Home.find(function (g) { return g[0] === 'Slides'; });
        if (gSld) pushUnique(gSld[1], '#sf_reset_slide');
        var gFont = rb.tabs.Home.find(function (g) { return g[0] === 'Font'; });
        if (gFont) ['#sf_tx_strike', '#sf_tx_sub', '#sf_tx_sup'].forEach(function (id) { pushUnique(gFont[1], id); });
        var gPara = rb.tabs.Home.find(function (g) { return g[0] === 'Paragraph'; });
        if (gPara) ['#sf_tx_just', '#sf_tx_ind_p', '#sf_tx_ind_m', '#sf_tx_dir'].forEach(function (id) { pushUnique(gPara[1], id); });
      }
      if (rb.tabs.Insert) {
        var gLnk = rb.tabs.Insert.find(function (g) { return g[0] === 'Links'; });
        if (gLnk) pushUnique(gLnk[1], '#sf_act_btn');
      }
      if (typeof rb.render === 'function') rb.render();
    }
  }

  window.sfTextActions = {
    openPasteSpecial: openPasteSpecial,
    resetActiveSlide: resetActiveSlide,
    openActionButtons: openActionButtonsDialog,
    copyStyle: copyPainterStyle,
    pasteStyle: pastePainterStyle,
    stopPainter: stopFormatPainter,
    cycleDirection: cycleTextDirection,
    strike: function () { return applyExecOrStyle('strikeThrough', null, 'textDecorationLine', 'line-through'); },
    subscript: function () { return applyExecOrStyle('subscript', null, 'verticalAlign', 'sub', 'baseline'); },
    superscript: function () { return applyExecOrStyle('superscript', null, 'verticalAlign', 'super', 'baseline'); },
    justify: function () { return applyExecOrStyle('justifyFull', null, 'textAlign', 'justify'); },
    indent: indentParagraph
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountControls);
  else mountControls();
})();
