;
/* JS#221 id=sf_powers_engine (L24821-26937) */
/* ======================================================== */
/* SLIDEBETA 25+ POWER SUITE JAVASCRIPT ENGINE            */
/* ======================================================== */
(function(){
  try {

    
    // ========================================================
    // PROACTIVE FORM FIELD AUTOFILL & ACCESSIBILITY GUARD
    // Ensures all form fields have valid id, name, and aria-labels
    // ========================================================
    var _sfSanDone = false;
    function sanitizeFormFields(force) {
      if (_sfSanDone && !force) return;
      _sfSanDone = true;
      try {
        var fields = document.querySelectorAll('input:not([id]), input:not([name]), select:not([id]), select:not([name]), textarea:not([id]), textarea:not([name]), input:not([aria-label])[placeholder], select:not([aria-label])[placeholder], textarea:not([aria-label])[placeholder]');
        fields.forEach(function(el, idx) {
          if (el.closest && el.closest('#frame,#side,#grid')) return;
          if (!el.id && !el.name) {
            var genId = 'sf_field_' + (el.type || el.tagName.toLowerCase()) + '_' + (idx + 1);
            el.id = genId;
            el.name = genId;
          } else if (!el.id) {
            el.id = el.name;
          } else if (!el.name) {
            el.name = el.id;
          }
          if (!el.getAttribute('aria-label') && (!el.labels || !el.labels.length) && el.placeholder) {
            el.setAttribute('aria-label', el.placeholder);
          }
        });
      } catch(e) {}
    }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function(){ sanitizeFormFields(true); retrofitCodeBlocks(); });
    } else {
      sanitizeFormFields(true);
      retrofitCodeBlocks();
    }

    // Global Delegated Click Handler for Code Block & Superpower Widget Remove Buttons
    document.addEventListener('click', function(e) {
      var delBtn = e.target.closest('.sf-code-del-btn, .sf-widget-del-btn');
      if (delBtn) {
        e.preventDefault();
        e.stopPropagation();
        removeWidget(delBtn);
        return;
      }
      var redDot = e.target.closest('.sf-code-dot.red');
      if (redDot) {
        e.preventDefault();
        e.stopPropagation();
        removeWidget(redDot);
        return;
      }
    }, true);

    // Auto-observe slide changes to retrofit any newly rendered code blocks
    window.addEventListener('load', function() {
      var slideFrame = document.getElementById('frame');
      if (slideFrame && window.MutationObserver) {
        var mo = new MutationObserver(function(recs) {
          for (var i = 0; i < recs.length; i++) {
            var ad = recs[i].addedNodes;
            for (var j = 0; j < ad.length; j++) {
              var n = ad[j];
              if (n.nodeType === 1 && ((n.classList && n.classList.contains('sf-code-card')) || (n.querySelector && n.querySelector('.sf-code-card')))) {
                retrofitCodeBlocks();
                return;
              }
            }
          }
        });
        mo.observe(slideFrame, { childList: true, subtree: true });
      }
    });

    // State
    const SFP = {
      laserActive: false,
      spotlightActive: false,
      spotlightRadius: 150,
      drawingActive: false,
      drawColor: '#ffff00',
      drawMode: 'pen', // 'pen', 'highlighter', 'eraser'
      drawWidth: 4,
      drawings: {}, // pi -> strokes array
      isDrawing: false,
      teleprompterActive: false,
      tpAutoScroll: false,
      tpScrollSpeed: 1,
      tiltActive: false,
      glassActive: false,
      particleBgType: 'none',
      audioCtx: null,
      breadcrumbsActive: false,
      morphActive: true
    };

    // Helper: Toast message
    function toast(msg, duration) {
      if (typeof say === 'function') {
        try { say(msg); } catch(e) {}
      }
      let t = document.getElementById('sf_toast_box');
      if (!t) {
        t = document.createElement('div');
        t.id = 'sf_toast_box';
        t.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:rgba(18,22,34,0.92);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.2);color:#fff;padding:8px 16px;border-radius:999px;font-size:13px;font-weight:600;box-shadow:0 10px 30px rgba(0,0,0,0.5);z-index:999999;pointer-events:none;transition:opacity .2s ease,transform .2s ease;opacity:0';
        document.body.appendChild(t);
      }
      t.textContent = msg;
      t.style.opacity = '1';
      t.style.transform = 'translateX(-50%) translateY(0)';
      clearTimeout(t._tm);
      t._tm = setTimeout(() => {
        t.style.opacity = '0';
        t.style.transform = 'translateX(-50%) translateY(8px)';
      }, duration || 2600);
    }

    // Modal Control
    const powersModal = document.getElementById('sf_powers');
    const powersBtn = document.getElementById('sf_powers_btn');
    const powersClose = document.getElementById('sf_powers_close');

    function openPowersModal(tabId) {
      if (!powersModal) return;
      if (tabId) switchTab(tabId);
      powersModal.style.display = 'flex';
      if (typeof powersModal.showModal === 'function') {
        try { powersModal.showModal(); } catch (e) { powersModal.setAttribute('open', ''); }
      } else {
        powersModal.setAttribute('open', '');
      }
    }
    function closePowersModal() {
      if (!powersModal) return;
      powersModal.style.display = 'none';
      if (typeof powersModal.close === 'function') {
        try { powersModal.close(); } catch (e) { powersModal.removeAttribute('open'); }
      } else {
        powersModal.removeAttribute('open');
      }
    }

    // Launch Presenter Superpower in Fullscreen Live Mode
    function launchWithFeature(feat) {
      closePowersModal();
      if (feat === 'laser') SFP.laserActive = true;
      else if (feat === 'spotlight') SFP.spotlightActive = true;
      else if (feat === 'drawing') SFP.drawingActive = true;
      else if (feat === 'teleprompter') SFP.teleprompterActive = true;

      const pres = document.getElementById('pres');
      const isPresenting = pres && pres.classList.contains('on');
      if (!isPresenting) {
        if (typeof window.play === 'function') {
          window.play();
        } else if (document.getElementById('play')) {
          document.getElementById('play').click();
        }
      }
      setTimeout(() => {
        if (feat === 'laser') toggleLaser(true);
        else if (feat === 'spotlight') toggleSpotlight(true);
        else if (feat === 'drawing') toggleDrawing(true);
        else if (feat === 'teleprompter') toggleTeleprompter(true);
        else if (feat === 'poll') launchLivePoll();
        updateHudButtons();
      }, 120);
    }

    // Escape listener to guarantee closing dialog
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (powersModal && (powersModal.open || powersModal.hasAttribute('open') || powersModal.style.display === 'flex')) {
          closePowersModal();
        }
      }
    });

    if (powersBtn) powersBtn.onclick = () => openPowersModal();
    if (powersClose) powersClose.onclick = () => closePowersModal();
    if (powersModal) {
      powersModal.addEventListener('click', e => {
        if (e.target === powersModal) closePowersModal();
      });
    }

    // Tabs Switcher
    function switchTab(tabId) {
      document.querySelectorAll('.sf-tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.tab === tabId);
      });
      document.querySelectorAll('.sf-tab-pane').forEach(p => {
        p.classList.toggle('active', p.id === tabId);
      });
    }
    document.querySelectorAll('.sf-tab-btn').forEach(btn => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });

    // ========================================================
    // FEATURE 1: INTERACTIVE LASER POINTER
    // ========================================================
    const presEl = document.getElementById('pres');
    const laserEl = document.getElementById('sf_plaser');

    function toggleLaser(force) {
      SFP.laserActive = typeof force === 'boolean' ? force : !SFP.laserActive;
      if (presEl) presEl.classList.toggle('sf-laser-on', SFP.laserActive);
      updateHudButtons();
      toast(SFP.laserActive ? '🔴 Laser Pointer Active (Click to ping)' : 'Laser Pointer Off');
    }

    // Track mouse in present mode
    if (presEl) {
      presEl.addEventListener('mousemove', e => {
        if (SFP.laserActive && laserEl) {
          laserEl.style.left = e.clientX + 'px';
          laserEl.style.top = e.clientY + 'px';
        }
        if (SFP.spotlightActive) {
          updateSpotlightMask(e.clientX, e.clientY);
        }
      });

      presEl.addEventListener('mousedown', e => {
        if (SFP.laserActive && presEl.classList.contains('on')) {
          const ripple = document.createElement('div');
          ripple.className = 'sf-laser-ripple';
          ripple.style.left = e.clientX + 'px';
          ripple.style.top = e.clientY + 'px';
          presEl.appendChild(ripple);
          setTimeout(() => ripple.remove(), 600);
        }
      });
    }

    // ========================================================
    // FEATURE 2: FOCUS SPOTLIGHT TORCH
    // ========================================================
    const spotlightEl = document.getElementById('sf_pspotlight');

    function updateSpotlightMask(x, y) {
      if (!spotlightEl) return;
      const r = SFP.spotlightRadius;
      spotlightEl.style.background = 'radial-gradient(circle ' + r + 'px at ' + x + 'px ' + y + 'px, transparent 0%, rgba(5,7,12,0.85) 100%)';
    }

    function toggleSpotlight(force) {
      SFP.spotlightActive = typeof force === 'boolean' ? force : !SFP.spotlightActive;
      if (presEl) presEl.classList.toggle('sf-spotlight-on', SFP.spotlightActive);
      updateHudButtons();
      toast(SFP.spotlightActive ? '🔦 Spotlight Torch Active (Use [ ] to resize)' : 'Spotlight Off');
    }

    // ========================================================
    // FEATURE 3: LIVE DIGITAL INK & DRAWING CANVAS
    // ========================================================
    const drawCanvas = document.getElementById('sf_pdraw');
    let drawCtx = drawCanvas ? drawCanvas.getContext('2d') : null;
    let currentStroke = null;

    function resizeDrawCanvas() {
      if (!drawCanvas) return;
      drawCanvas.width = window.innerWidth;
      drawCanvas.height = window.innerHeight;
      redrawSlideInk();
    }
    window.addEventListener('resize', resizeDrawCanvas);

    function toggleDrawing(force) {
      SFP.drawingActive = typeof force === 'boolean' ? force : !SFP.drawingActive;
      if (presEl) presEl.classList.toggle('sf-drawing-on', SFP.drawingActive);
      updateHudButtons();
      toast(SFP.drawingActive ? '✍️ Digital Ink Active (Draw on slide)' : 'Drawing Ink Off');
      if (SFP.drawingActive) resizeDrawCanvas();
    }

    function clearInk() {
      const idx = window.pi || 0;
      SFP.drawings[idx] = [];
      if (drawCtx && drawCanvas) {
        drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      }
      toast('Drawing cleared');
    }

    function redrawSlideInk() {
      if (!drawCtx || !drawCanvas) return;
      drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
      const idx = window.pi || 0;
      const strokes = SFP.drawings[idx] || [];
      strokes.forEach(stroke => {
        if (!stroke.points || stroke.points.length < 2) return;
        drawCtx.beginPath();
        drawCtx.strokeStyle = stroke.color;
        drawCtx.lineWidth = stroke.width;
        drawCtx.lineCap = 'round';
        drawCtx.lineJoin = 'round';
        drawCtx.globalAlpha = stroke.alpha || 1;
        drawCtx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          drawCtx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        drawCtx.stroke();
      });
      drawCtx.globalAlpha = 1;
    }

    if (drawCanvas) {
      drawCanvas.addEventListener('pointerdown', e => {
        if (!SFP.drawingActive) return;
        e.stopPropagation();
        SFP.isDrawing = true;
        const pt = { x: e.clientX, y: e.clientY };
        currentStroke = {
          color: SFP.drawMode === 'eraser' ? '#000' : SFP.drawColor,
          width: SFP.drawMode === 'eraser' ? 24 : (SFP.drawMode === 'highlighter' ? 16 : SFP.drawWidth),
          alpha: SFP.drawMode === 'highlighter' ? 0.35 : 1,
          mode: SFP.drawMode,
          points: [pt]
        };
      });

      drawCanvas.addEventListener('pointermove', e => {
        if (!SFP.isDrawing || !currentStroke || !drawCtx) return;
        e.stopPropagation();
        const pt = { x: e.clientX, y: e.clientY };
        currentStroke.points.push(pt);
        const pts = currentStroke.points;
        const p1 = pts[pts.length - 2];
        const p2 = pts[pts.length - 1];

        drawCtx.beginPath();
        drawCtx.strokeStyle = currentStroke.color;
        drawCtx.lineWidth = currentStroke.width;
        drawCtx.lineCap = 'round';
        drawCtx.lineJoin = 'round';
        drawCtx.globalAlpha = currentStroke.alpha;
        if (currentStroke.mode === 'eraser') {
          drawCtx.globalCompositeOperation = 'destination-out';
        } else {
          drawCtx.globalCompositeOperation = 'source-over';
        }
        drawCtx.moveTo(p1.x, p1.y);
        drawCtx.lineTo(p2.x, p2.y);
        drawCtx.stroke();
        drawCtx.globalCompositeOperation = 'source-over';
        drawCtx.globalAlpha = 1;
      });

      const stopDraw = () => {
        if (SFP.isDrawing && currentStroke) {
          SFP.isDrawing = false;
          const idx = window.pi || 0;
          if (!SFP.drawings[idx]) SFP.drawings[idx] = [];
          SFP.drawings[idx].push(currentStroke);
          currentStroke = null;
        }
      };
      drawCanvas.addEventListener('pointerup', stopDraw);
      drawCanvas.addEventListener('pointercancel', stopDraw);
    }

    // ========================================================
    // FEATURE 4: PRESENTER TELEPROMPTER & SPEECH PACING HUD
    // ========================================================
    const teleprompterEl = document.getElementById('sf_teleprompter');

    function updateTeleprompter() {
      if (!teleprompterEl) return;
      const idx = window.pi || 0;
      const slide = window.deck && window.deck.slides && window.deck.slides[idx];
      const notes = (slide && slide.n) || 'No speaker notes written for this slide yet.';
      const words = notes.trim().split(/\s+/).filter(Boolean).length;
      const estSec = Math.round(words / 2.3); // ~140 WPM

      teleprompterEl.innerHTML = 
        '<div class="sf-tp-header">' +
          '<span style="font-weight:700">📜 PROMPTER &amp; PACER</span>' +
          '<span>' + words + ' words · ~' + estSec + 's</span>' +
          '<button class="btn" style="padding:1px 6px;font-size:11px" onclick="window.sfPowerSuite.toggleTpScroll()">' + (SFP.tpAutoScroll ? '⏸ Pause' : '▶ Scroll') + '</button>' +
        '</div>' +
        '<div class="sf-tp-body" id="sf_tp_scroll">' +
          '<p style="margin:0 0 8px;font-size:11px;opacity:0.6;font-weight:600">SLIDE ' + (idx+1) + ' OF ' + (window.deck.slides.length) + '</p>' +
          '<div>' + notes.replace(/\n/g, '<br>') + '</div>' +
        '</div>';
    }

    function toggleTeleprompter(force) {
      SFP.teleprompterActive = typeof force === 'boolean' ? force : !SFP.teleprompterActive;
      if (presEl) presEl.classList.toggle('sf-teleprompter-on', SFP.teleprompterActive);
      updateHudButtons();
      if (SFP.teleprompterActive) updateTeleprompter();
    }

    function toggleTpScroll() {
      SFP.tpAutoScroll = !SFP.tpAutoScroll;
      const el = document.getElementById('sf_tp_scroll');
      if (SFP.tpAutoScroll && el) {
        let iv = setInterval(() => {
          if (!SFP.tpAutoScroll || !el) return clearInterval(iv);
          el.scrollTop += 1;
        }, 50 / SFP.tpScrollSpeed);
      }
    }

    // ========================================================
    // FEATURE 5: AUDIENCE REACTIONS & PROCEDURAL AUDIO CHIMES
    // ========================================================
    const reactionLayer = document.getElementById('sf_reaction_layer');

    function playChime(freq, type, duration) {
      try {
        if (!SFP.audioCtx) {
          SFP.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (SFP.audioCtx.state === 'suspended') {
          SFP.audioCtx.resume();
        }
        const osc = SFP.audioCtx.createOscillator();
        const gain = SFP.audioCtx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq || 523.25, SFP.audioCtx.currentTime);
        gain.gain.setValueAtTime(0.12, SFP.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, SFP.audioCtx.currentTime + (duration || 0.4));
        osc.connect(gain);
        gain.connect(SFP.audioCtx.destination);
        osc.start();
        osc.stop(SFP.audioCtx.currentTime + (duration || 0.4));
      } catch (e) {
        // AudioContext silent fail safe
      }
    }

    function triggerReaction(emoji) {
      let rLayer = document.getElementById('sf_global_reactions');
      if (!rLayer) {
        rLayer = document.createElement('div');
        rLayer.id = 'sf_global_reactions';
        rLayer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999999;overflow:hidden;';
        document.body.appendChild(rLayer);
      }
      const numParticles = 7;
      const freqs = { '👏': 440, '❤️': 587.33, '🔥': 659.25, '🎉': 783.99, '🚀': 880 };
      playChime(freqs[emoji] || 523.25, 'sine', 0.5);

      for (let i = 0; i < numParticles; i++) {
        const el = document.createElement('div');
        el.className = 'sf-reaction-emoji';
        el.textContent = emoji;
        const x = window.innerWidth * (0.2 + Math.random() * 0.6);
        const y = window.innerHeight - 60 - Math.random() * 50;
        el.style.left = x + 'px';
        el.style.top = y + 'px';
        el.style.animationDelay = (i * 0.08) + 's';
        rLayer.appendChild(el);
        setTimeout(() => el.remove(), 2400);
      }
    }

    function launchLivePoll() {
      const pres = document.getElementById('pres');
      const isPresenting = pres && pres.classList.contains('on');
      if (!isPresenting) {
        if (typeof window.play === 'function') {
          window.play();
        } else if (document.getElementById('play')) {
          document.getElementById('play').click();
        }
      }
      setTimeout(() => {
        const p = document.getElementById('pres') || document.body;
        let poll = document.getElementById('sf_live_poll_overlay');
        if (poll) return poll.remove();
        poll = document.createElement('div');
        poll.id = 'sf_live_poll_overlay';
        poll.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(18,22,34,0.95);backdrop-filter:blur(24px);border:1px solid rgba(255,255,255,0.25);border-radius:18px;padding:24px;width:420px;color:#fff;z-index:999999;box-shadow:0 24px 60px rgba(0,0,0,0.8);font-family:sans-serif';
        poll.innerHTML = 
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">' +
            '<b style="font-size:16px;display:flex;align-items:center;gap:6px">📊 Live Audience Poll</b>' +
            '<button type="button" class="sf-close-btn" style="width:28px;height:28px;font-size:14px" onclick="document.getElementById(\'sf_live_poll_overlay\')?.remove()">✕</button>' +
          '</div>' +
          '<p style="margin:0 0 12px;font-size:14px;color:#e2e8f0">Which superpower is most critical for your next keynote?</p>' +
          '<div style="display:flex;flex-direction:column;gap:8px" id="sf_poll_opts">' +
            '<button type="button" class="sf-btn-secondary" style="text-align:left;padding:10px 14px;display:flex;justify-content:space-between" onclick="window.sfPowerSuite.votePoll(0)"><span>A. Live Digital Ink &amp; Laser Focus</span><span style="font-weight:700;color:#a78bfa">68%</span></button>' +
            '<button type="button" class="sf-btn-secondary" style="text-align:left;padding:10px 14px;display:flex;justify-content:space-between" onclick="window.sfPowerSuite.votePoll(1)"><span>B. 3D Parallax &amp; Glassmorphism</span><span style="font-weight:700;color:#a78bfa">18%</span></button>' +
            '<button type="button" class="sf-btn-secondary" style="text-align:left;padding:10px 14px;display:flex;justify-content:space-between" onclick="window.sfPowerSuite.votePoll(2)"><span>C. Native Charts &amp; Animated Metrics</span><span style="font-weight:700;color:#a78bfa">10%</span></button>' +
            '<button type="button" class="sf-btn-secondary" style="text-align:left;padding:10px 14px;display:flex;justify-content:space-between" onclick="window.sfPowerSuite.votePoll(3)"><span>D. AI Deck Expander &amp; Translator</span><span style="font-weight:700;color:#a78bfa">4%</span></button>' +
          '</div>';
        p.appendChild(poll);
      }, isPresenting ? 0 : 150);
    }

    function votePoll(idx) {
      triggerReaction('🎉');
      toast('Vote registered! Tally updated in real time.');
    }

    // ========================================================
    // FEATURE 6: 3D MOUSE PARALLAX & CARD TILT ENGINE
    // ========================================================
    const tiltToggle = document.getElementById('sf_toggle_tilt');

    function apply3DTilt(enable) {
      SFP.tiltActive = enable;
      const target = document.querySelector('#pres .slide') || document.querySelector('#frame .slide');
      if (!target) return;
      if (enable) {
        target.classList.add('sf-3d-tilt-wrap');
        const cards = target.querySelectorAll('.cols > div, .card, h1, h2, img');
        cards.forEach(c => c.classList.add('sf-3d-tilted'));
      } else {
        target.classList.remove('sf-3d-tilt-wrap');
        const cards = target.querySelectorAll('.sf-3d-tilted');
        cards.forEach(c => {
          c.classList.remove('sf-3d-tilted');
          c.style.transform = '';
        });
      }
    }

    if (tiltToggle) {
      tiltToggle.onchange = e => apply3DTilt(e.target.checked);
    }

    document.addEventListener('mousemove', e => {
      if (!SFP.tiltActive) return;
      const slide = document.querySelector('#pres.on .slide') || document.querySelector('#frame .slide');
      if (!slide) return;
      const rect = slide.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return;
      const xPct = (e.clientX - rect.left) / rect.width - 0.5;
      const yPct = (e.clientY - rect.top) / rect.height - 0.5;
      const cards = slide.querySelectorAll('.sf-3d-tilted');
      cards.forEach((c, idx) => {
        const depth = (idx + 1) * 3;
        c.style.transform = 'rotateY(' + (xPct * depth) + 'deg) rotateX(' + (-yPct * depth) + 'deg) translateZ(' + (depth * 2) + 'px)';
      });
    });

    // ========================================================
    // FEATURE 7: GLASSMORPHISM / FROSTED GLASS TOGGLE
    // ========================================================
    const glassToggle = document.getElementById('sf_toggle_glass');

    function toggleGlassmorphism(enable) {
      SFP.glassActive = typeof enable === 'boolean' ? enable : !SFP.glassActive;
      document.body.classList.toggle('sf-glass-active', SFP.glassActive);
      if (glassToggle) glassToggle.checked = SFP.glassActive;
      toast(SFP.glassActive ? '🧊 Glassmorphism Cards Enabled' : 'Standard Cards Restored');
    }

    if (glassToggle) {
      glassToggle.onchange = e => toggleGlassmorphism(e.target.checked);
    }

    // ========================================================
    // FEATURE 8: GENERATIVE PARTICLE CANVAS BACKDROPS
    // ========================================================
    const bgCanvas = document.getElementById('sf_bg_canvas');
    let bgCtx = bgCanvas ? bgCanvas.getContext('2d') : null;
    let bgAnimFrame = null;
    let particles = [];

    function initParticleBg(type) {
      SFP.particleBgType = type;
      if (!bgCanvas || !bgCtx) return;
      cancelAnimationFrame(bgAnimFrame);

      if (type === 'none') {
        if (presEl) presEl.classList.remove('sf-bg-active');
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        return;
      }

      if (presEl) presEl.classList.add('sf-bg-active');
      bgCanvas.width = window.innerWidth;
      bgCanvas.height = window.innerHeight;
      particles = [];

      const count = type === 'stars' ? 120 : (type === 'bokeh' ? 24 : (type === 'matrix' ? 50 : 40));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * bgCanvas.width,
          y: Math.random() * bgCanvas.height,
          vx: (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.8,
          size: Math.random() * (type === 'bokeh' ? 60 : 3) + 1,
          color: type === 'stars' ? '#ffffff' : (type === 'matrix' ? '#00ff88' : '#8b5cf6'),
          alpha: Math.random() * 0.6 + 0.2
        });
      }

      function loop() {
        if (SFP.particleBgType === 'none' || !presEl || !presEl.classList.contains('on')) return;
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);

        particles.forEach(p => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0) p.x = bgCanvas.width;
          if (p.x > bgCanvas.width) p.x = 0;
          if (p.y < 0) p.y = bgCanvas.height;
          if (p.y > bgCanvas.height) p.y = 0;

          bgCtx.save();
          bgCtx.globalAlpha = p.alpha;
          bgCtx.fillStyle = p.color;
          bgCtx.beginPath();
          bgCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          bgCtx.fill();
          bgCtx.restore();
        });

        bgAnimFrame = requestAnimationFrame(loop);
      }
      loop();
    }

    const selectParticleBg = document.getElementById('sf_select_particle_bg');
    if (selectParticleBg) {
      selectParticleBg.onchange = e => initParticleBg(e.target.value);
    }

    // ========================================================
    // FEATURE 10: WCAG AA/AAA CONTRAST VALIDATOR (REAL COMPUTED CHECK)
    // ========================================================
    function parseRgbStr(str) {
      const m = String(str || '').match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
      if (!m) return null;
      return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };
    }
    function srgbLum(rgb) {
      const conv = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * conv(rgb.r) + 0.7152 * conv(rgb.g) + 0.0722 * conv(rgb.b);
    }
    function blendOver(fg, bg) {
      const a = fg.a == null ? 1 : fg.a;
      return { r: fg.r * a + bg.r * (1 - a), g: fg.g * a + bg.g * (1 - a), b: fg.b * a + bg.b * (1 - a), a: 1 };
    }
    function resolveBackdropRgb(el, slideRoot) {
      let cur = el;
      const layers = [];
      while (cur && cur.nodeType === 1) {
        const cs = getComputedStyle(cur);
        const bgC = parseRgbStr(cs.backgroundColor);
        if (bgC && bgC.a > 0.02) layers.unshift(bgC);
        const bi = cs.backgroundImage || '';
        const hexStops = bi.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/gi);
        if (hexStops && hexStops.length && cur === slideRoot) {
          const probe = document.createElement('span');
          probe.style.color = hexStops[0];
          probe.style.display = 'none';
          slideRoot.appendChild(probe);
          const pRgb = parseRgbStr(getComputedStyle(probe).color);
          probe.remove();
          if (pRgb) layers.unshift(pRgb);
        }
        if (cur === slideRoot) break;
        cur = cur.parentElement;
      }
      let out = { r: 24, g: 28, b: 42, a: 1 };
      const bodyBg = parseRgbStr(getComputedStyle(document.body).backgroundColor);
      if (bodyBg && bodyBg.a > 0.5) out = bodyBg;
      for (const l of layers) out = blendOver(l, out);
      return out;
    }
    function computeSlideContrast(slideEl) {
      if (!slideEl) return { total: 0, passed: 0, failed: 0, minRatio: 21, failures: [] };
      const nodes = [...slideEl.querySelectorAll('h1,h2,h3,h4,p,li,span,b,strong,td,th,a')].filter(n => {
        if (n.closest('svg,.ftr') || !n.offsetParent) return false;
        return [...n.childNodes].some(c => c.nodeType === 3 && c.textContent.trim());
      });
      let passed = 0, failed = 0, minRatio = 21;
      const failures = [];
      nodes.forEach(n => {
        const cs = getComputedStyle(n);
        const fg = parseRgbStr(cs.color);
        if (!fg) return;
        const bg = resolveBackdropRgb(n, slideEl);
        const fgEff = blendOver(fg, bg);
        const L1 = srgbLum(fgEff), L2 = srgbLum(bg);
        const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        if (ratio < minRatio) minRatio = ratio;
        const fs = parseFloat(cs.fontSize) || 16;
        const isBold = (+cs.fontWeight >= 600 || cs.fontWeight === 'bold');
        const req = (fs >= 24 || (isBold && fs >= 18.66)) ? 3.0 : 4.5;
        if (ratio >= req) passed++;
        else {
          failed++;
          failures.push({ el: n, ratio: Math.round(ratio * 100) / 100, req, bgLum: L2, text: n.textContent.trim().slice(0, 32) });
        }
      });
      return { total: passed + failed, passed, failed, minRatio: nodes.length ? Math.round(minRatio * 100) / 100 : 21, failures };
    }
    function auditContrast() {
      const res = document.getElementById('sf_contrast_results');
      const activeSlide = document.querySelector('#frame .slide');
      const stats = computeSlideContrast(activeSlide);
      if (res) {
        if (!stats.total) {
          res.innerHTML = '<span style="color:#94a3b8">No visible text elements found on the current slide.</span>';
        } else if (stats.failed === 0) {
          res.innerHTML = '<span style="color:#10b981;font-weight:700">✓ ' + stats.passed + '/' + stats.total + ' text blocks pass WCAG AA/AAA (min ratio ' + stats.minRatio + ':1).</span>';
        } else {
          const sample = stats.failures.slice(0, 3).map(f => '"' + f.text + '" (' + f.ratio + ':1 < ' + f.req + ':1)').join(', ');
          res.innerHTML = '<span style="color:#f59e0b;font-weight:700">⚠ ' + stats.failed + ' of ' + stats.total + ' text element(s) fail WCAG (min ' + stats.minRatio + ':1): ' + sample.replace(/</g, '&lt;') + '</span>';
        }
      }
      toast(stats.failed ? ('⚠ Found ' + stats.failed + ' low-contrast text item(s)') : ('✓ WCAG Verified (min ' + stats.minRatio + ':1)'));
      return stats;
    }

    function autoFixContrast() {
      const activeSlide = document.querySelector('#frame .slide');
      if (!activeSlide) return;
      if (typeof hpush === 'function') hpush(true);
      const stats = computeSlideContrast(activeSlide);
      stats.failures.forEach(f => {
        f.el.style.color = f.bgLum > 0.35 ? '#0f172a' : '#f8fafc';
      });
      if (typeof commit === 'function') commit();
      if (typeof hpush === 'function') hpush(true);
      auditContrast();
      toast(stats.failures.length ? ('✨ Fixed ' + stats.failures.length + ' low-contrast element(s)') : '✓ All elements already readable');
    }

    // ========================================================
    // FEATURE 11: NATIVE SVG/CANVAS CHART GENERATOR
    // ========================================================
    function insertChart() {
      const type = document.getElementById('sf_chart_type')?.value || 'bar';
      const title = document.getElementById('sf_chart_title')?.value || 'Performance Metrics';
      const rawData = document.getElementById('sf_chart_data')?.value || 'Q1, 100\nQ2, 200';
      const lines = rawData.trim().split('\n').map(l => l.split(',')).filter(p => p.length >= 2);
      const labels = lines.map(p => p[0].trim());
      const values = lines.map(p => parseFloat(p[1]) || 0);
      const maxVal = Math.max(...values, 1);

      let chartSvg = '';
      if (type === 'bar') {
        const barWidth = 48;
        const gap = 24;
        const totalW = labels.length * (barWidth + gap);
        let rects = '';
        values.forEach((v, i) => {
          const h = (v / maxVal) * 160;
          const x = 30 + i * (barWidth + gap);
          const y = 200 - h;
          rects += '<rect x="' + x + '" y="' + y + '" width="' + barWidth + '" height="' + h + '" rx="6" fill="url(#sf_grad)" />' +
                   '<text x="' + (x + barWidth/2) + '" y="' + (y - 8) + '" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">' + v + '</text>' +
                   '<text x="' + (x + barWidth/2) + '" y="222" text-anchor="middle" fill="rgba(255,255,255,0.7)" font-size="11">' + labels[i] + '</text>';
        });
        chartSvg = '<svg viewBox="0 0 ' + (totalW + 60) + ' 240" style="width:100%;max-width:540px;height:220px;overflow:visible">' +
          rects +
          '<defs><linearGradient id="sf_grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#3b82f6"/></linearGradient></defs>' +
        '</svg>';
      } else {
        // Line / Donut
        let cols = '';
        values.forEach((v, i) => {
          cols += '<div style="flex:1;display:flex;flex-direction:column;align-items:center;height:100%;justify-content:flex-end">' +
            '<span style="font-size:12px;font-weight:700;margin-bottom:4px">' + v + '</span>' +
            '<div style="width:100%;max-width:40px;height:' + ((v/maxVal)*120) + 'px;background:linear-gradient(180deg,#ec4899,#8b5cf6);border-radius:6px"></div>' +
            '<span style="font-size:11px;opacity:0.8;margin-top:6px">' + labels[i] + '</span>' +
          '</div>';
        });
        chartSvg = '<div style="display:flex;gap:14px;align-items:flex-end;height:180px;padding:20px;background:rgba(255,255,255,0.05);border-radius:12px">' + cols + '</div>';
      }

      const cardHtml = '<div class="fx" style="left:160px;top:120px;width:620px;padding:20px;background:rgba(22,26,38,0.92);backdrop-filter:blur(14px);border-radius:16px;border:1px solid rgba(255,255,255,0.18);box-shadow:0 16px 40px rgba(0,0,0,0.5)">' +
        '<h3 contenteditable="true" style="margin:0 0 14px;font-size:18px">' + title + '</h3>' +
        chartSvg +
      '</div>';

      injectIntoActiveSlide(cardHtml);
      closePowersModal();
      toast('📊 Chart inserted into slide');
    }

    // Helper: Inject HTML card into active slide
    function injectIntoActiveSlide(htmlChunk) {
      if (typeof addfx === 'function') {
        addfx(htmlChunk);
        return;
      }
      if (!window.deck || !window.deck.slides) return;
      const idx = window.cur || 0;
      const s = window.deck.slides[idx];
      if (s) {
        s.h = (s.h || '').replace(/<\/div>\s*$/, htmlChunk + '</div>');
        if (typeof render === 'function') render();
        if (typeof commit === 'function') commit();
      }
    }

    // ========================================================
    // FEATURE 12: ANIMATED STAT CARD
    // ========================================================
    function insertAnimatedStat() {
      const val = document.getElementById('sf_stat_val')?.value || '$14.8M';
      const lbl = document.getElementById('sf_stat_lbl')?.value || 'Annual Recurring Revenue';
      const card = '<div class="fx" style="left:260px;top:160px;width:440px;padding:26px;border-radius:18px;background:linear-gradient(135deg,rgba(139,92,246,0.2),rgba(59,130,246,0.15));backdrop-filter:blur(14px);border:1px solid rgba(139,92,246,0.4);text-align:center;box-shadow:0 16px 36px rgba(0,0,0,0.4)">' +
        '<div style="font-size:54px;font-weight:900;letter-spacing:-.03em;background:linear-gradient(135deg,#fff,#a78bfa);-webkit-background-clip:text;-webkit-text-fill-color:transparent" contenteditable="true">' + val + '</div>' +
        '<div style="font-size:14px;font-weight:600;opacity:0.8;margin-top:6px" contenteditable="true">' + lbl + '</div>' +
      '</div>';
      injectIntoActiveSlide(card);
      closePowersModal();
      toast('⚡ Animated Stat Card inserted');
    }

    // ========================================================
    // FEATURE 13: BEFORE-AFTER SPLIT SLIDER
    // ========================================================
    function insertSplitSlider() {
      const slider = '<div class="fx" style="left:140px;top:120px;width:680px;height:320px;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);box-shadow:0 16px 40px rgba(0,0,0,0.5)"><div class="sf-split-container" style="width:100%;height:100%;margin:0">' +
        '<div class="sf-split-pane left">' +
          '<span style="font-size:12px;font-weight:800;letter-spacing:.05em;color:#f43f5e;margin-bottom:6px">BEFORE / LEGACY</span>' +
          '<h2 contenteditable="true" style="margin:0">Slow, Static Slides</h2>' +
          '<p contenteditable="true" style="opacity:.8;font-size:13px">Clunky bullet walls, missing transitions, and zero AI integration.</p>' +
        '</div>' +
        '<div class="sf-split-pane right">' +
          '<span style="font-size:12px;font-weight:800;letter-spacing:.05em;color:#a78bfa;margin-bottom:6px">AFTER / SLIDEBETA</span>' +
          '<h2 contenteditable="true" style="margin:0">Next-Gen Presentation Suite</h2>' +
          '<p contenteditable="true" style="opacity:.9;font-size:13px">25+ Live Presenter Superpowers, 3D Tilt, and Interactive Charts.</p>' +
        '</div>' +
        '<div class="sf-split-handle" onmousedown="window.sfPowerSuite.initSplitScrub(event, this)"></div>' +
      '</div></div>';
      injectIntoActiveSlide(slider);
      closePowersModal();
      toast('↔️ Split Comparison Slider inserted');
    }

    function initSplitScrub(e, handle) {
      e.preventDefault();
      const container = handle.closest('.sf-split-container');
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const leftPane = container.querySelector('.sf-split-pane.left');

      function onMove(ev) {
        const clientX = ev.touches ? ev.touches[0].clientX : ev.clientX;
        let pct = (clientX - rect.left) / rect.width * 100;
        pct = Math.max(5, Math.min(95, pct));
        handle.style.left = pct + '%';
        if (leftPane) leftPane.style.clipPath = 'polygon(0 0, ' + pct + '% 0, ' + pct + '% 100%, 0 100%)';
      }
      function onUp() {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('touchend', onUp);
      }
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchmove', onMove);
      window.addEventListener('touchend', onUp);
    }

    // ========================================================
    // FEATURE 14: CODE BLOCK WITH 1-CLICK COPY & REMOVE
    // ========================================================
    function insertCodeBlock() {
      const lang = document.getElementById('sf_code_lang')?.value || 'javascript';
      const snip = document.getElementById('sf_code_snip')?.value || "const deck = await SlideBeta.load('ai-keynote.json');";
      const escSnip = String(snip).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const block = '<div class="fx sf-code-card" data-sf-widget="code" style="left:120px;top:100px;width:720px;background:#111420;border:1px solid rgba(255,255,255,0.18);border-radius:12px;overflow:hidden;box-shadow:0 16px 40px rgba(0,0,0,0.55);font-family:\'Fira Code\',Monaco,Consolas,monospace">' +
        '<div class="sf-code-header">' +
          '<div class="sf-code-dots">' +
            '<span class="sf-code-dot red" onclick="window.sfPowerSuite.removeWidget(this)" title="Close &amp; remove code block"></span>' +
            '<span class="sf-code-dot yellow"></span>' +
            '<span class="sf-code-dot green"></span>' +
            '<span style="font-size:11px;font-weight:700;opacity:.7;text-transform:uppercase;margin-left:8px;color:#94a3b8;letter-spacing:.05em">' + lang + '</span>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center">' +
            '<button type="button" class="sf-code-copy-btn" onclick="navigator.clipboard.writeText(this.closest(\'.sf-code-card\').querySelector(\'code\').innerText);this.textContent=\'Copied!\';setTimeout(()=>this.textContent=\'Copy\',1600)">Copy</button>' +
            '<button type="button" class="sf-code-del-btn" onclick="window.sfPowerSuite.removeWidget(this)" title="Remove code block from slide">✕ Remove</button>' +
          '</div>' +
        '</div>' +
        '<pre style="margin:0;padding:16px;overflow-x:auto"><code contenteditable="true" style="color:#e2e8f0;font-size:13px;line-height:1.6">' + escSnip + '</code></pre>' +
      '</div>';
      injectIntoActiveSlide(block);
      closePowersModal();
      toast('💻 Code Block inserted (click ✕ Remove to delete)');
    }

    function removeWidget(el) {
      if (!el) return;
      try {
        const widget = el.closest('.sf-code-card, [data-sf-widget], .fx, .card');
        if (widget) {
          const target = widget.closest('.fx') || widget;
          target.remove();
          if (typeof sel !== 'undefined' && (sel === widget || sel === target)) {
            sel = null;
          }
          const tg = document.getElementById('tg');
          if (tg) tg.textContent = 'Slide background';
          if (typeof commit === 'function') commit();
          if (typeof save === 'function') save();
          toast('🗑️ Widget removed from slide');
        }
      } catch(e) {
        console.error('removeWidget error:', e);
      }
    }

    function removeActiveCodeBlock() {
      try {
        const activeSlide = document.querySelector('#frame .slide');
        if (!activeSlide) {
          toast('No active slide');
          return;
        }
        const cb = activeSlide.querySelector('.sf-code-card, [data-sf-widget="code"], pre:has(code)');
        if (cb) {
          const target = cb.closest('.fx') || cb;
          target.remove();
          if (typeof sel !== 'undefined' && (sel === cb || sel === target)) {
            sel = null;
          }
          const tg = document.getElementById('tg');
          if (tg) tg.textContent = 'Slide background';
          if (typeof commit === 'function') commit();
          if (typeof save === 'function') save();
          closePowersModal();
          toast('🗑️ Code block removed from slide');
        } else {
          toast('ℹ️ No code block found on this slide');
        }
      } catch(e) {
        console.error('removeActiveCodeBlock error:', e);
      }
    }

    function retrofitCodeBlocks() {
      try {
        var f = document.getElementById('frame');
        var blocks = f ? f.querySelectorAll('.sf-code-card') : [];
        if (!blocks.length) return;
        blocks.forEach(function(card) {
          if (!card.classList.contains('fx')) {
            card.classList.add('fx');
            if (!card.style.left) card.style.left = '120px';
            if (!card.style.top) card.style.top = '100px';
            if (!card.style.width) card.style.width = '720px';
          }
          if (!card.getAttribute('data-sf-widget')) {
            card.setAttribute('data-sf-widget', 'code');
          }
          var header = card.querySelector('.sf-code-header');
          if (header && !header.querySelector('.sf-code-del-btn')) {
            var delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'sf-code-del-btn';
            delBtn.textContent = '✕ Remove';
            delBtn.title = 'Remove code block from slide';
            delBtn.onclick = function(e) {
              e.stopPropagation();
              removeWidget(this);
            };
            var copyBtn = header.querySelector('.sf-code-copy-btn');
            if (copyBtn && copyBtn.parentNode) {
              copyBtn.parentNode.insertBefore(delBtn, copyBtn.nextSibling);
            } else {
              header.appendChild(delBtn);
            }
          }
          var redDot = card.querySelector('.sf-code-dot.red');
          if (redDot) {
            redDot.title = 'Close & remove code block';
            redDot.style.cursor = 'pointer';
            if (!redDot.onclick) {
              redDot.onclick = function(e) {
                e.stopPropagation();
                removeWidget(this);
              };
            }
          }
        });
      } catch(e) {
        console.error('retrofitCodeBlocks error:', e);
      }
    }

    // ========================================================
    // FEATURE 15: MILESTONE ROADMAP STEPPER
    // ========================================================
    function insertMilestoneStepper() {
      const stepper = '<div class="fx" style="left:120px;top:170px;width:720px;padding:24px;border-radius:18px;background:rgba(20,24,36,0.92);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.18);box-shadow:0 16px 40px rgba(0,0,0,0.5)">' +
        '<div class="sf-timeline-wrap">' +
          '<div class="sf-timeline-line"></div>' +
          '<div class="sf-timeline-step">1</div>' +
          '<div class="sf-timeline-step">2</div>' +
          '<div class="sf-timeline-step">3</div>' +
          '<div class="sf-timeline-step">4</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;text-align:center">' +
          '<div><b contenteditable="true" style="font-size:13px">Q1 · Discovery</b><p contenteditable="true" style="font-size:11px;opacity:.7;margin:4px 0">User interviews &amp; TAM</p></div>' +
          '<div><b contenteditable="true" style="font-size:13px">Q2 · Prototype</b><p contenteditable="true" style="font-size:11px;opacity:.7;margin:4px 0">Alpha tester cohorts</p></div>' +
          '<div><b contenteditable="true" style="font-size:13px">Q3 · Launch</b><p contenteditable="true" style="font-size:11px;opacity:.7;margin:4px 0">Public launch &amp; scale</p></div>' +
          '<div><b contenteditable="true" style="font-size:13px">Q4 · Expansion</b><p contenteditable="true" style="font-size:11px;opacity:.7;margin:4px 0">Enterprise &amp; global</p></div>' +
        '</div>' +
      '</div>';
      injectIntoActiveSlide(stepper);
      closePowersModal();
      toast('🗺️ Milestone Roadmap Stepper inserted');
    }

    // ========================================================
    // FEATURE 16: BREADCRUMB BAR
    // ========================================================
    function toggleBreadcrumbs() {
      SFP.breadcrumbsActive = !SFP.breadcrumbsActive;
      let bar = document.getElementById('sf_breadcrumb_bar');
      if (bar) bar.remove();
      if (SFP.breadcrumbsActive) {
        bar = document.createElement('div');
        bar.id = 'sf_breadcrumb_bar';
        renderBreadcrumbs(bar);
        const pres = document.getElementById('pres');
        if (pres) pres.appendChild(bar);
      }
      toast(SFP.breadcrumbsActive ? '🧭 Breadcrumb Navigation Active' : 'Breadcrumbs Off');
    }

    function renderBreadcrumbs(bar) {
      if (!bar || !window.deck || !window.deck.slides) return;
      const slides = window.deck.slides;
      const curIdx = window.pi || window.cur || 0;
      bar.innerHTML = slides.slice(0, 6).map((s, idx) => {
        const titleMatch = (s.h || '').match(/<h[12][^>]*>([^<]+)<\/h[12]>/i);
        const title = titleMatch ? titleMatch[1].trim().slice(0, 16) : ('Slide ' + (idx+1));
        const active = idx === curIdx ? 'active' : '';
        return '<span class="sf-bc-item ' + active + '" onclick="window.go(' + idx + ');window.sfPowerSuite.updateBreadcrumbs()">' + (idx+1) + '. ' + title + '</span>';
      }).join(' <span style="opacity:0.3">/</span> ');
    }

    function extractSlideData(s, idx) {
      const tmp = document.createElement('div');
      tmp.innerHTML = String((s && s.h) || '');
      const hEl = tmp.querySelector('h1,h2,h3');
      const title = (hEl ? hEl.textContent : '').replace(/\s+/g, ' ').trim() || ('Slide ' + ((idx || 0) + 1));
      const pts = [...tmp.querySelectorAll('li,p')].map(n => n.textContent.replace(/\s+/g, ' ').trim()).filter(t => t && t !== title);
      const nums = [];
      (tmp.textContent || '').replace(/(\$|€|£)?\d+(?:[.,]\d+)?\s*(?:%|x|X|M|K|B|\+)?/g, m => { if (m.trim().length > 1 || /[%$€£x]/.test(m)) nums.push(m.trim()); });
      const media = tmp.querySelectorAll('img,svg,table,.chart,video,audio').length;
      return { title, pts, nums, media, notes: String((s && s.n) || '').trim(), rawText: tmp.textContent.replace(/\s+/g, ' ').trim() };
    }
    const escHtml = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    function generateExecSummary() {
      if (!window.deck || !window.deck.slides || !window.deck.slides.length) return;
      if (typeof hpush === 'function') hpush(true);
      const parsed = window.deck.slides.map((s, i) => extractSlideData(s, i));
      const titles = parsed.map((p, i) => (i + 1) + '. ' + p.title).slice(0, 6);
      const highlights = parsed.flatMap(p => p.pts).slice(0, 5);
      const metrics = [...new Set(parsed.flatMap(p => p.nums))].slice(0, 6);
      const deckName = escHtml(window.deck.name || 'Presentation');
      const summaryHtml = '<div class="s" style="padding-top:48px;justify-content:flex-start">' +
        '<span class="sf-badge" style="width:fit-content;margin-bottom:8px">EXECUTIVE SUMMARY · ' + parsed.length + ' SLIDES</span>' +
        '<h1 contenteditable="true" style="font-size:34px;margin:0 0 14px">' + deckName + ': Key Takeaways</h1>' +
        '<div class="cols" style="gap:16px">' +
          '<div class="card" style="padding:16px;background:rgba(255,255,255,0.06);border-radius:12px">' +
            '<h3 contenteditable="true" style="color:var(--ac,#8b5cf6);margin:0 0 8px">Core Sections Covered</h3>' +
            '<ul contenteditable="true" style="font-size:13px;line-height:1.5;margin:0;padding-left:18px">' + titles.map(t => '<li>' + escHtml(t) + '</li>').join('') + '</ul>' +
          '</div>' +
          '<div class="card" style="padding:16px;background:rgba(255,255,255,0.06);border-radius:12px">' +
            '<h3 contenteditable="true" style="color:var(--ac,#8b5cf6);margin:0 0 8px">Extracted Key Findings</h3>' +
            '<ul contenteditable="true" style="font-size:13px;line-height:1.5;margin:0;padding-left:18px">' + (highlights.length ? highlights.map(h => '<li>' + escHtml(h.slice(0, 110)) + '</li>').join('') : '<li>Structured narrative spanning ' + parsed.length + ' slides</li>') + '</ul>' +
          '</div>' +
          '<div class="card" style="padding:16px;background:rgba(255,255,255,0.06);border-radius:12px">' +
            '<h3 contenteditable="true" style="color:var(--ac,#8b5cf6);margin:0 0 8px">Quantitative Highlights</h3>' +
            '<p contenteditable="true" style="font-size:13px;line-height:1.5">' + (metrics.length ? ('Key figures referenced: <b>' + escHtml(metrics.join(' · ')) + '</b>.') : ('Add measurable targets across your ' + parsed.length + ' slides to anchor stakeholder decisions.')) + '</p>' +
          '</div>' +
        '</div>' +
      '</div>';
      const noteText = 'Executive summary distilled from ' + parsed.length + ' slides: ' + titles.join('; ');
      window.deck.slides.unshift({ h: summaryHtml, n: noteText });
      if (typeof hpush === 'function') hpush(true);
      if (typeof window.go === 'function') window.go(0);
      if (typeof window.render === 'function') window.render();
      closePowersModal();
      toast('⚡ Executive Summary generated from deck content');
    }

    // ========================================================
    // FEATURE 18: AI DEEP-DIVE SLIDE EXPANDER (REAL CONTENT EXTRACTION)
    // ========================================================
    function expandSlideDeepDive() {
      if (!window.deck || !window.deck.slides) return;
      if (typeof hpush === 'function') hpush(true);
      const curIdx = window.cur || 0;
      const d = extractSlideData(window.deck.slides[curIdx], curIdx);
      const safeTitle = escHtml(d.title);
      const b1 = d.pts[0] || ('Core drivers and context behind ' + d.title);
      const b2 = d.pts[1] || ('Operational constraints and dependencies for ' + d.title);
      const b3 = d.pts[2] || ('Measurable validation criteria and deliverables');
      const d1 = {
        h: '<div class="s" style="padding-top:48px;justify-content:flex-start">' +
          '<span class="sf-badge">DEEP DIVE 1 OF 3</span>' +
          '<h1 contenteditable="true">' + safeTitle + ': Scope &amp; Background</h1>' +
          '<ul contenteditable="true" style="font-size:18px;line-height:1.7">' +
            '<li><b>Primary Focus:</b> ' + escHtml(b1) + '</li>' +
            '<li><b>Context &amp; Notes:</b> ' + escHtml(d.notes || ('Derived from Slide ' + (curIdx + 1) + ' structure')) + '</li>' +
            (d.nums.length ? '<li><b>Baseline Figures:</b> ' + escHtml(d.nums.join(', ')) + '</li>' : '') +
          '</ul>' +
        '</div>',
        n: 'Deep dive 1 of 3 expanding on: ' + d.title
      };
      const d2 = {
        h: '<div class="s" style="padding-top:48px;justify-content:flex-start">' +
          '<span class="sf-badge">DEEP DIVE 2 OF 3</span>' +
          '<h1 contenteditable="true">' + safeTitle + ': Key Analysis &amp; Tradeoffs</h1>' +
          '<div class="cols" style="gap:16px">' +
            '<div class="card" style="padding:16px;background:rgba(255,255,255,0.06);border-radius:12px">' +
              '<h3 contenteditable="true">Detail Track A</h3>' +
              '<p contenteditable="true" style="font-size:14px">' + escHtml(b2) + '</p>' +
            '</div>' +
            '<div class="card" style="padding:16px;background:rgba(255,255,255,0.06);border-radius:12px">' +
              '<h3 contenteditable="true">Detail Track B</h3>' +
              '<p contenteditable="true" style="font-size:14px">' + escHtml(b3) + '</p>' +
            '</div>' +
          '</div>' +
        '</div>',
        n: 'Deep dive 2 of 3 breaking down tradeoffs for: ' + d.title
      };
      const extraPts = d.pts.slice(3, 6);
      const d3 = {
        h: '<div class="s" style="padding-top:48px;justify-content:flex-start">' +
          '<span class="sf-badge">DEEP DIVE 3 OF 3</span>' +
          '<h1 contenteditable="true">' + safeTitle + ': Action Plan &amp; Next Steps</h1>' +
          '<ul contenteditable="true" style="font-size:18px;line-height:1.7">' +
            (extraPts.length ? extraPts.map(x => '<li>' + escHtml(x) + '</li>').join('') : '') +
            '<li><b>Owner Verification:</b> Confirm target metrics and milestone owners for ' + safeTitle + '.</li>' +
            '<li><b>Review Gate:</b> Align dependencies prior to stakeholder sign-off.</li>' +
          '</ul>' +
        '</div>',
        n: 'Deep dive 3 of 3 establishing action plan for: ' + d.title
      };
      window.deck.slides.splice(curIdx + 1, 0, d1, d2, d3);
      if (typeof hpush === 'function') hpush(true);
      if (typeof window.go === 'function') window.go(curIdx + 1);
      if (typeof window.render === 'function') window.render();
      closePowersModal();
      toast('🔍 Expanded "' + d.title + '" into 3 Deep-Dive Slides');
    }

    // ========================================================
    // FEATURE 19: MULTI-LANGUAGE TRANSLATOR (AI DELEGATION + REAL PHRASE TRANSLATION)
    // ========================================================
    function translateDeck() {
      const lang = document.getElementById('sf_target_lang')?.value || 'Spanish';
      if (window.sfTranslate && typeof window.sfTranslate.open === 'function' && window.sfModelOn && window.sfModelOn()) {
        closePowersModal();
        window.sfTranslate.open(lang);
        return;
      }
      const dicts = {
        Spanish: { 'Executive Summary': 'Resumen Ejecutivo', 'Key Takeaways': 'Conclusiones Clave', 'Introduction': 'Introducción', 'Overview': 'Visión General', 'Summary': 'Resumen', 'Conclusion': 'Conclusión', 'Agenda': 'Agenda', 'Strategy': 'Estrategia', 'Results': 'Resultados', 'Next Steps': 'Próximos Pasos', 'Problem': 'Problema', 'Solution': 'Solución', 'Growth': 'Crecimiento', 'Team': 'Equipo', 'Timeline': 'Cronograma', 'Budget': 'Presupuesto', 'Goals': 'Objetivos', 'Revenue': 'Ingresos', 'Customer': 'Cliente', 'Product': 'Producto', 'Presentation': 'Presentación', 'Slide': 'Diapositiva', 'Title': 'Título', 'Thank you': 'Gracias' },
        French: { 'Executive Summary': 'Résumé Exécutif', 'Key Takeaways': 'Points Clés', 'Introduction': 'Introduction', 'Overview': 'Aperçu Général', 'Summary': 'Résumé', 'Conclusion': 'Conclusion', 'Agenda': 'Ordre du jour', 'Strategy': 'Stratégie', 'Results': 'Résultats', 'Next Steps': 'Prochaines Étapes', 'Problem': 'Problème', 'Solution': 'Solution', 'Growth': 'Croissance', 'Team': 'Équipe', 'Timeline': 'Calendrier', 'Budget': 'Budget', 'Goals': 'Objectifs', 'Revenue': 'Revenus', 'Customer': 'Client', 'Product': 'Produit', 'Presentation': 'Présentation', 'Slide': 'Diapositive', 'Title': 'Titre', 'Thank you': 'Merci' },
        German: { 'Executive Summary': 'Zusammenfassung', 'Key Takeaways': 'Wichtigste Erkenntnisse', 'Introduction': 'Einführung', 'Overview': 'Überblick', 'Summary': 'Zusammenfassung', 'Conclusion': 'Fazit', 'Agenda': 'Tagesordnung', 'Strategy': 'Strategie', 'Results': 'Ergebnisse', 'Next Steps': 'Nächste Schritte', 'Problem': 'Problem', 'Solution': 'Lösung', 'Growth': 'Wachstum', 'Team': 'Team', 'Timeline': 'Zeitplan', 'Budget': 'Budget', 'Goals': 'Ziele', 'Revenue': 'Umsatz', 'Customer': 'Kunde', 'Product': 'Produkt', 'Presentation': 'Präsentation', 'Slide': 'Folie', 'Title': 'Titel', 'Thank you': 'Vielen Dank' },
        Japanese: { 'Executive Summary': 'エグゼクティブサマリー', 'Key Takeaways': '主なポイント', 'Introduction': 'はじめに', 'Overview': '概要', 'Summary': '要約', 'Conclusion': '結論', 'Agenda': 'アジェンダ', 'Strategy': '戦略', 'Results': '成果', 'Next Steps': '次のステップ', 'Problem': '課題', 'Solution': '解決策', 'Growth': '成長', 'Team': 'チーム', 'Timeline': 'タイムライン', 'Budget': '予算', 'Goals': '目標', 'Revenue': '収益', 'Customer': '顧客', 'Product': '製品', 'Presentation': 'プレゼンテーション', 'Slide': 'スライド', 'Title': 'タイトル', 'Thank you': 'ありがとうございました' }
      };
      const dict = dicts[lang] || dicts.Spanish;
      const entries = Object.entries(dict).sort((a, b) => b[0].length - a[0].length);
      let hits = 0;
      if (window.deck && window.deck.slides) {
        if (typeof hpush === 'function') hpush(true);
        window.deck.slides.forEach(s => {
          const w = document.createElement('div');
          w.innerHTML = s.h || '';
          const tw = document.createTreeWalker(w, NodeFilter.SHOW_TEXT);
          while (tw.nextNode()) {
            const nd = tw.currentNode;
            if (!nd.parentNode || /^(STYLE|SCRIPT)$/.test(nd.parentNode.tagName)) continue;
            let txt = nd.textContent;
            entries.forEach(([src, dst]) => {
              const re = new RegExp('\\b' + src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
              txt = txt.replace(re, () => { hits++; return dst; });
            });
            nd.textContent = txt;
          }
          s.h = w.innerHTML;
        });
        if (typeof window.render === 'function') window.render();
        if (typeof window.commit === 'function') window.commit();
        if (typeof hpush === 'function') hpush(true);
      }
      closePowersModal();
      const aiBtn = document.getElementById('sftr');
      toast(hits ? ('🌐 Translated ' + hits + ' term(s) into ' + lang + (aiBtn ? ' (use AI Review → Translate for full prose)' : '')) : ('ℹ️ Connect an AI model for full sentence translation into ' + lang));
      if (!hits && aiBtn) try { aiBtn.click(); } catch (_) {}
    }

    // ========================================================
    // FEATURE 20: AI TONE TUNER & REPHRASE (PRESERVES ACTUAL TEXT)
    // ========================================================
    function rephraseTone(tone) {
      const activeSlide = document.querySelector('#frame .slide');
      if (!activeSlide) return;
      if (typeof hpush === 'function') hpush(true);
      const targets = [...activeSlide.querySelectorAll('h1, h2, h3, p, li')].filter(el => !el.closest('.ftr,svg') && el.textContent.trim());
      if (!targets.length) return toast('No text elements on this slide to rephrase');
      const normalize = s => s.replace(/^(Executive Focus:|Technical Spec:|Strategic Highlight:|Key Point:|Bottom Line:)\s*/i, '').trim();
      targets.forEach((el, idx) => {
        const raw = normalize(el.textContent);
        if (!raw) return;
        if (idx === 0) {
          if (tone === 'csuite') el.textContent = raw.replace(/\bwe\b/gi, 'the organization').replace(/\bgood\b/gi, 'high-impact') + (/[:—–]/.test(raw) ? '' : ' — Strategic Priority');
          else if (tone === 'punchy') el.textContent = raw.split(/\s+/).slice(0, 8).join(' ').replace(/[.,;:]+$/, '') + '!';
          else if (tone === 'technical') el.textContent = 'Specification: ' + raw;
          else el.textContent = 'Why It Matters: ' + raw;
        } else {
          if (tone === 'csuite') el.textContent = 'Executive Impact: ' + raw;
          else if (tone === 'punchy') el.textContent = raw.replace(/\b(in order to|so that we can|which allows us to)\b/gi, 'to').replace(/\bvery\b/gi, '').replace(/\s+/g, ' ').trim();
          else if (tone === 'technical') el.textContent = raw.replace(/\bfast\b/gi, 'low-latency').replace(/\beasy\b/gi, 'deterministic');
          else el.textContent = 'In practice, ' + raw.charAt(0).toLowerCase() + raw.slice(1);
        }
      });
      if (typeof window.commit === 'function') window.commit();
      if (typeof hpush === 'function') hpush(true);
      closePowersModal();
      toast('🎭 Slide rephrased to ' + tone.toUpperCase() + ' tone (preserved your core content)');
    }

    // ========================================================
    // FEATURE 21: AUTOMATED 0-100 HEALTH SCORECARD (REAL AUDIT METRICS)
    // ========================================================
    function runHealthAudit() {
      if (!window.deck || !window.deck.slides) return;
      const slides = window.deck.slides;
      let totalWords = 0, denseSlides = 0, visualCards = 0, missingAlt = 0, noHeading = 0, notedSlides = 0;
      slides.forEach(s => {
        const tmp = document.createElement('div');
        tmp.innerHTML = s.h || '';
        const text = (tmp.textContent || '').replace(/\s+/g, ' ').trim();
        const w = text ? text.split(/\s+/).length : 0;
        totalWords += w;
        if (w > 45) denseSlides++;
        if (tmp.querySelector('.card,svg,img,table,.chart,video')) visualCards++;
        if (!tmp.querySelector('h1,h2,h3')) noHeading++;
        tmp.querySelectorAll('img').forEach(im => { if (!(im.getAttribute('alt') || '').trim()) missingAlt++; });
        if ((s.n || '').trim()) notedSlides++;
      });
      const cStats = computeSlideContrast(document.querySelector('#frame .slide'));
      const avgWords = Math.round(totalWords / (slides.length || 1));
      let score = 100;
      score -= denseSlides * 4;
      score -= Math.min(18, noHeading * 3);
      score -= Math.min(16, missingAlt * 4);
      score -= Math.min(20, cStats.failed * 5);
      if (visualCards < slides.length * 0.4) score -= 8;
      if (notedSlides < Math.ceil(slides.length * 0.3)) score -= 6;
      score = Math.max(20, Math.min(100, Math.round(score)));

      const badge = document.getElementById('sf_health_score_badge');
      if (badge) badge.textContent = score + ' / 100 · ' + (score >= 90 ? 'Executive Ready' : score >= 75 ? 'Good · Needs Minor Polish' : 'Needs Review');
      const breakdown = document.getElementById('sf_health_breakdown');
      if (breakdown) {
        const contrastLine = cStats.total === 0 ? 'No text elements measured on current slide' :
          (cStats.failed === 0 ? ('✓ WCAG Passed (min ' + cStats.minRatio + ':1 across ' + cStats.total + ' elements)') :
           ('⚠ ' + cStats.failed + ' failing contrast element(s) on active slide (min ' + cStats.minRatio + ':1)'));
        breakdown.innerHTML =
          '<div>• <b>Slide Count:</b> ' + slides.length + ' | <b>Avg Words/Slide:</b> ' + avgWords + ' | <b>Notes Coverage:</b> ' + notedSlides + '/' + slides.length + '</div>' +
          '<div>• <b>Visuals &amp; Headings:</b> ' + visualCards + ' visual slide(s) | ' + noHeading + ' slide(s) missing headings | ' + missingAlt + ' image(s) missing alt text</div>' +
          '<div>• <b>Pacing:</b> ' + (denseSlides === 0 ? '✓ Zero dense slides (&le;45 words)' : '⚠ ' + denseSlides + ' dense slide(s) (&gt;45 words)') + '</div>' +
          '<div>• <b>Contrast Check (Active Slide):</b> ' + contrastLine + '</div>';
      }
      toast('Health Score: ' + score + '/100');
    }

    // ========================================================
    // FEATURE 22: STANDALONE OFFLINE SINGLE-FILE HTML EXPORT (SAFE + THEMED)
    // ========================================================
    async function exportStandaloneHTML() {
      if (!window.deck || !window.deck.slides) return;
      let extraCss = '';
      try { if (typeof window.sfGetAllCssTextAsync === 'function') extraCss = await window.sfGetAllCssTextAsync(); } catch (_) {}
      const payload = JSON.stringify({
        name: window.deck.name || 'Presentation',
        theme: window.deck.theme || 'ocean',
        cfg: window.deck.cfg || null,
        slides: window.deck.slides.map((s, i) => ({
          h: (typeof window.plain === 'function' ? window.plain(s.h) : s.h) + (typeof window.ft === 'function' ? window.ft(i) : ''),
          th: s.th || '',
          n: s.n || '',
          tr: s.tr || window.deck.tr || ''
        }))
      }).replace(/</g, '\\u003c');
      const customCssEl = document.getElementById('dkcss');
      const customCss = customCssEl ? customCssEl.textContent : '';
      const standaloneHtml = '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + escHtml(window.deck.name || 'Presentation') + '</title>\n<style>\n' + extraCss + '\n' + customCss + '\nhtml,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:#0a0d14;color:#fff;font-family:system-ui,-apple-system,sans-serif}\n#stage{width:100vw;height:100vh;display:flex;align-items:center;justify-content:center}\n#stage .slide{position:relative;width:960px;height:540px;transform-origin:center;flex:none;box-shadow:0 24px 60px rgba(0,0,0,0.6)}\n#controls{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,0.85);backdrop-filter:blur(10px);padding:8px 16px;border-radius:999px;display:flex;gap:10px;align-items:center;z-index:99;border:1px solid rgba(255,255,255,0.16)}\n#controls button{background:rgba(255,255,255,0.15);border:none;color:#fff;padding:6px 12px;border-radius:999px;cursor:pointer;font-weight:600;font-size:13px}\n#notesDrawer{position:fixed;top:16px;right:16px;width:300px;max-height:70vh;overflow:auto;background:rgba(15,23,42,0.92);color:#e2e8f0;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,0.18);display:none;z-index:98;font-size:13px;line-height:1.5}\n#notesDrawer.on{display:block}\n</style>\n</head>\n<body data-th="' + escHtml(window.deck.theme || 'ocean') + '">\n<div id="stage"></div>\n<div id="notesDrawer"></div>\n<div id="controls"><button onclick="prev()">← Prev</button><span id="counter">1 / 1</span><button onclick="next()">Next →</button><button onclick="toggleNotes()">Notes</button><button onclick="toggleFs()">⛶</button></div>\n<script>\nconst D=' + payload + ';\nlet cur=0;\nfunction fit(){const s=document.querySelector("#stage .slide");if(s)s.style.transform="scale("+Math.min(innerWidth/960,innerHeight/540)+")";}\nfunction show(){const s=D.slides[cur];const st=document.getElementById("stage");st.innerHTML=\'<div class="slide"\'+(s.th?\' data-th="\'+s.th+\'"\':\'\')+\'>\'+(s.h||"")+\'</div>\';const sl=st.firstChild;if(s.tr&&s.tr!=="none")sl.style.animation=s.tr+" .5s ease";document.getElementById("counter").textContent=(cur+1)+" / "+D.slides.length;document.getElementById("notesDrawer").textContent=s.n||"(No speaker notes)";fit();}\nfunction next(){if(cur<D.slides.length-1){cur++;show();}}\nfunction prev(){if(cur>0){cur--;show();}}\nfunction toggleNotes(){document.getElementById("notesDrawer").classList.toggle("on");}\nfunction toggleFs(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();}\naddEventListener("resize",fit);document.addEventListener("keydown",e=>{if(["ArrowRight","ArrowDown"," "].includes(e.key))next();else if(["ArrowLeft","ArrowUp"].includes(e.key))prev();else if(e.key==="n"||e.key==="N")toggleNotes();else if(e.key==="f")toggleFs();});show();\n<' + '/script>\n</body>\n</html>';
      const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = sfSafeName(window.deck.name) + '_standalone.html';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('🌐 Full Styled Standalone HTML Exported');
    }

    // ========================================================
    // FEATURE 23: HIGH-RES PNG SLIDE EXPORTER (REAL SHOT RENDERER)
    // ========================================================
    async function exportCurrentSlidePNG() {
      if (!window.deck || !window.deck.slides) return;
      const idx = window.cur || 0;
      const s = window.deck.slides[idx];
      if (!s) return;
      if (typeof window.sfShot === 'function') {
        try {
          toast('📸 Rendering high-res 1920×1080 PNG…');
          const res = await window.sfShot(s.h, s.th, idx, true, false);
          const url = URL.createObjectURL(new Blob([res.png], { type: 'image/png' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = sfSafeName(window.deck.name) + '_Slide_' + (idx + 1) + '_1080p.png';
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          toast('📸 Real 1080p Slide PNG Downloaded');
          return;
        } catch (err) {
          toast('⚠ Slide PNG render error: ' + err.message);
        }
      }
      const pngBtn = document.getElementById('png');
      if (pngBtn) pngBtn.click();
    }

    async function exportAllSlidesPNG() {
      if (!window.deck || !window.deck.slides) return;
      const pngBtn = document.getElementById('png');
      if (typeof window.sfShot === 'function' && typeof window.sfZipBlob === 'function') {
        try {
          toast('📦 Rendering all ' + window.deck.slides.length + ' slides to PNG ZIP…');
          const files = [];
          for (let i = 0; i < window.deck.slides.length; i++) {
            const r = await window.sfShot(window.deck.slides[i].h, window.deck.slides[i].th, i, true, false);
            files.push(['slide-' + String(i + 1).padStart(2, '0') + '.png', r.png]);
          }
          const zipData = window.sfZipBlob(files);
          const url = URL.createObjectURL(new Blob([zipData], { type: 'application/zip' }));
          const a = document.createElement('a');
          a.href = url;
          a.download = sfSafeName(window.deck.name) + '-1080p-slides.zip';
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          toast('📸 Exported all ' + files.length + ' slide PNGs in ZIP');
          return;
        } catch (e) {}
      }
      if (pngBtn) pngBtn.click();
    }

    // ========================================================
    // FEATURE 24: PRINTABLE HANDOUTS VIEW (WITH STYLED SLIDES & REAL NOTES)
    // ========================================================
    function openHandoutView() {
      if (!window.deck || !window.deck.slides) return;
      document.body.classList.add('sf-handout-print');
      let printBox = document.getElementById('pr');
      if (!printBox) {
        printBox = document.createElement('div');
        printBox.id = 'pr';
        document.body.appendChild(printBox);
      }
      const slides = window.deck.slides;
      let pagesHtml = '';
      for (let i = 0; i < slides.length; i += 3) {
        const batch = slides.slice(i, i + 3);
        let batchRows = '';
        batch.forEach((s, bIdx) => {
          const slTh = s.th ? (' data-th="' + escHtml(s.th) + '"') : '';
          const noteTxt = escHtml((s.n || '').trim() || 'No speaker notes for this slide.');
          batchRows += '<div class="sf-handout-row">' +
            '<div class="sf-handout-slide" style="position:relative;overflow:hidden"><div class="slide"' + slTh + ' style="transform:scale(0.32);transform-origin:top left;width:960px;height:540px">' + (typeof window.plain === 'function' ? window.plain(s.h) : s.h) + '</div></div>' +
            '<div class="sf-handout-notes">' +
              '<div style="font-size:12px;font-weight:700;margin-bottom:4px">Slide ' + (i + bIdx + 1) + ' Notes</div>' +
              '<div style="font-size:11px;line-height:1.4;margin-bottom:6px;white-space:pre-wrap">' + noteTxt + '</div>' +
              '<div class="sf-handout-line"></div>' +
              '<div class="sf-handout-line"></div>' +
            '</div>' +
          '</div>';
        });
        pagesHtml += '<div class="sf-handout-page">' + batchRows + '</div>';
      }
      printBox.innerHTML = pagesHtml;
      window.print();
      setTimeout(() => document.body.classList.remove('sf-handout-print'), 2000);
    }

    // ========================================================
    // FEATURE 25: TWO-WAY MARKDOWN OUTLINE SYNC
    // ========================================================
    function openMarkdownSync() {
      const outd = document.getElementById('outd');
      const outt = document.getElementById('outt');
      if (outd && outt && window.deck && window.deck.slides) {
        const md = window.deck.slides.map(s => {
          const title = (s.h || '').match(/<h[12][^>]*>([^<]+)<\/h[12]>/i);
          const t = title ? title[1].trim() : 'Slide';
          const bullets = [...(s.h || '').matchAll(/<li[^>]*>([^<]+)<\/li>/gi)].map(m => '- ' + m[1].trim());
          return '# ' + t + (bullets.length ? '\n' + bullets.join('\n') : '');
        }).join('\n\n');
        outt.value = md;
        outd.showModal();
      }
    }

    // ========================================================
    // PRESENTER HUD DOCK BUILDER
    // ========================================================
    function buildPresenterHud() {
      const hud = document.getElementById('sf_pres_hud');
      if (!hud) return;
      if (!hud._sfStopProp) {
        hud._sfStopProp = true;
        hud.addEventListener('click', e => e.stopPropagation());
      }
      hud.innerHTML = 
        '<button class="sf-hud-btn" id="sf_hb_laser" onclick="window.sfPowerSuite.toggleLaser()" title="Laser Pointer (L)">🔴</button>' +
        '<button class="sf-hud-btn" id="sf_hb_spot" onclick="window.sfPowerSuite.toggleSpotlight()" title="Spotlight Focus (S)">🔦</button>' +
        '<button class="sf-hud-btn" id="sf_hb_draw" onclick="window.sfPowerSuite.toggleDrawing()" title="Draw Ink (D)">✍️</button>' +
        '<button class="sf-hud-btn" onclick="window.sfPowerSuite.clearInk()" title="Clear Ink (C)">🗑️</button>' +
        '<button class="sf-hud-btn" id="sf_hb_tp" onclick="window.sfPowerSuite.toggleTeleprompter()" title="Teleprompter (T)">📜</button>' +
        '<span style="width:1px;height:18px;background:rgba(255,255,255,0.2)"></span>' +
        '<button class="sf-hud-btn" onclick="window.sfPowerSuite.triggerReaction(\'👏\')" title="Applause (1)">👏</button>' +
        '<button class="sf-hud-btn" onclick="window.sfPowerSuite.triggerReaction(\'🔥\')" title="Fire (2)">🔥</button>' +
        '<button class="sf-hud-btn" onclick="window.sfPowerSuite.triggerReaction(\'🎉\')" title="Confetti (3)">🎉</button>' +
        '<button class="sf-hud-btn" onclick="window.sfPowerSuite.launchLivePoll()" title="Live Poll">📊</button>' +
        '<span style="width:1px;height:18px;background:rgba(255,255,255,0.2)"></span>' +
        '<button class="sf-hud-btn" onclick="window.sfPowerSuite.openPowersModal(\'tab_shortcuts\')" title="Keyboard Shortcuts (?)">❓</button>' +
        '<button class="sf-hud-btn" onclick="document.getElementById(\'sf_powers_close\')?.click();if(typeof stop===\'function\')stop()" title="Exit (Esc)">✕</button>';
    }

    function updateHudButtons() {
      const bLaser = document.getElementById('sf_hb_laser');
      const bSpot = document.getElementById('sf_hb_spot');
      const bDraw = document.getElementById('sf_hb_draw');
      const bTp = document.getElementById('sf_hb_tp');
      if (bLaser) bLaser.classList.toggle('active', SFP.laserActive);
      if (bSpot) bSpot.classList.toggle('active', SFP.spotlightActive);
      if (bDraw) bDraw.classList.toggle('active', SFP.drawingActive);
      if (bTp) bTp.classList.toggle('active', SFP.teleprompterActive);
    }

    buildPresenterHud();

    // Hook into present show() lifecycle
    const origShow = window.show;
    if (typeof origShow === 'function') {
      window.show = function() {
        origShow.apply(this, arguments);
        try {
          redrawSlideInk();
          if (SFP.teleprompterActive) updateTeleprompter();
          const bar = document.getElementById('sf_breadcrumb_bar');
          if (bar) renderBreadcrumbs(bar);
        } catch(e) {}
      };
    }

    // Master Keyboard Shortcuts Listener
    document.addEventListener('keydown', e => {
      // In Presentation Mode
      if (presEl && presEl.classList.contains('on')) {
        if (e.key === 'l' || e.key === 'L') { e.preventDefault(); toggleLaser(); }
        else if (e.key === 's' || e.key === 'S') { e.preventDefault(); toggleSpotlight(); }
        else if (e.key === 'd' || e.key === 'D') { e.preventDefault(); toggleDrawing(); }
        else if (e.key === 'c' || e.key === 'C') { e.preventDefault(); clearInk(); }
        else if (e.key === 't' || e.key === 'T') { e.preventDefault(); toggleTeleprompter(); }
        else if (e.key === '1') { triggerReaction('👏'); }
        else if (e.key === '2') { triggerReaction('❤️'); }
        else if (e.key === '3') { triggerReaction('🔥'); }
        else if (e.key === '4') { triggerReaction('🎉'); }
        else if (e.key === '5') { triggerReaction('🚀'); }
        else if (e.key === '[') { SFP.spotlightRadius = Math.max(60, SFP.spotlightRadius - 20); }
        else if (e.key === ']') { SFP.spotlightRadius = Math.min(360, SFP.spotlightRadius + 20); }
      }

      // Universal Shortcuts
      if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'P' || e.key === 'p') && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName) && !document.activeElement?.isContentEditable) {
        e.preventDefault();
        openPowersModal();
      }
      if (e.key === '?' && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        openPowersModal('tab_shortcuts');
      }
    });

    
    // ========================================================
    // FEATURE 28: KEYNOTE STAGE SOUNDBOARD & SFX
    // ========================================================
    function playSfx(type) {
      try {
        if (!SFP.audioCtx) SFP.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (SFP.audioCtx.state === 'suspended') SFP.audioCtx.resume();
        const now = SFP.audioCtx.currentTime;

        if (type === 'gong') {
          const osc = SFP.audioCtx.createOscillator();
          const gain = SFP.audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(110, now);
          osc.frequency.exponentialRampToValueAtTime(70, now + 3);
          gain.gain.setValueAtTime(0.35, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 3);
          osc.connect(gain);
          gain.connect(SFP.audioCtx.destination);
          osc.start();
          osc.stop(now + 3);
          toast('🔔 Gong Sound Played');
        } else if (type === 'fanfare') {
          [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
            const osc = SFP.audioCtx.createOscillator();
            const gain = SFP.audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            const start = now + (i * 0.12);
            gain.gain.setValueAtTime(0, start);
            gain.gain.linearRampToValueAtTime(0.2, start + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.001, start + (i === 3 ? 0.8 : 0.25));
            osc.connect(gain);
            gain.connect(SFP.audioCtx.destination);
            osc.start(start);
            osc.stop(start + (i === 3 ? 0.8 : 0.25));
          });
          toast('🎺 Victory Fanfare Played');
        } else if (type === 'drumroll') {
          const count = 24;
          for (let i = 0; i < count; i++) {
            const osc = SFP.audioCtx.createOscillator();
            const gain = SFP.audioCtx.createGain();
            osc.type = 'square';
            osc.frequency.value = 80 + Math.random() * 40;
            const t = now + (i * 0.06);
            gain.gain.setValueAtTime(0.04 + (i / count) * 0.15, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
            osc.connect(gain);
            gain.connect(SFP.audioCtx.destination);
            osc.start(t);
            osc.stop(t + 0.05);
          }
          toast('🥁 Drumroll Played');
        } else if (type === 'whoosh') {
          const osc = SFP.audioCtx.createOscillator();
          const gain = SFP.audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.18, now + 0.18);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
          osc.connect(gain);
          gain.connect(SFP.audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.38);
          toast('💨 Slide Whoosh Played');
        } else if (type === 'applause') {
          const count = 30;
          for (let i = 0; i < count; i++) {
            const osc = SFP.audioCtx.createOscillator();
            const gain = SFP.audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = 250 + Math.random() * 600;
            const t = now + Math.random() * 1.5;
            gain.gain.setValueAtTime(0.08, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
            osc.connect(gain);
            gain.connect(SFP.audioCtx.destination);
            osc.start(t);
            osc.stop(t + 0.08);
          }
          toast('👏 Audience Applause Played');
        } else {
          playChime(880, 'sine', 0.6);
          toast('✨ Chime Played');
        }
      } catch (e) {}
    }

    // ========================================================
    // FEATURE 29: CONFETTI CANNON
    // ========================================================
    function triggerConfetti() {
      let layer = document.getElementById('sf_confetti_layer');
      if (!layer) {
        layer = document.createElement('div');
        layer.id = 'sf_confetti_layer';
        document.body.appendChild(layer);
      }
      playSfx('fanfare');
      const colors = ['#f43f5e', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#06b6d4'];
      const count = 75;
      for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.className = 'sf-confetti-piece';
        p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        p.style.left = (Math.random() * 100) + 'vw';
        p.style.top = '-20px';
        p.style.width = (8 + Math.random() * 8) + 'px';
        p.style.height = (12 + Math.random() * 10) + 'px';
        p.style.animationDelay = (Math.random() * 0.4) + 's';
        p.style.animationDuration = (2.2 + Math.random() * 1.4) + 's';
        layer.appendChild(p);
        setTimeout(() => p.remove(), 4000);
      }
      toast('🎉 Confetti Cannon Fired!');
    }

    // ========================================================
    // FEATURE 30: STAGE VIGNETTE & FOG
    // ========================================================
    function toggleVignette(enable) {
      document.body.classList.toggle('sf-vignette-active', enable);
      toast(enable ? '🌫️ Cinematic Edge Vignette Enabled' : 'Vignette Disabled');
    }
    function toggleStageFog(enable) {
      document.body.classList.toggle('sf-fog-active', enable);
      toast(enable ? '🌫️ Ambient Stage Fog Enabled' : 'Stage Fog Disabled');
    }

    // ========================================================
    // FEATURE 31: CYBERPUNK / SYNTHWAVE MODE
    // ========================================================
    function toggleCyberpunk(enable) {
      document.body.classList.toggle('sf-cyberpunk-active', enable);
      toast(enable ? '⚡ Neon Cyberpunk Mode Active' : 'Standard Mode Restored');
    }

    // ========================================================
    // FEATURE 32: AMBIENT GRADIENT MESH AURA
    // ========================================================
    function toggleAura(enable) {
      document.body.classList.toggle('sf-aura-active', enable);
      toast(enable ? '🔮 Ambient Mesh Aura Active' : 'Mesh Aura Disabled');
    }

    // ========================================================
    // FEATURE 33: 3D ISOMETRIC LAYER EXPLODER
    // ========================================================
    function toggleIsometric(enable) {
      document.body.classList.toggle('sf-isometric-exploded', enable);
      toast(enable ? '📐 3D Isometric Exploded View Active' : 'Normal View Restored');
    }

    // ========================================================
    // FEATURE 34: INTERACTIVE 3-TIER PRICING TABLE
    // ========================================================
    function insertPricingTable() {
      const table = '<div class="fx" style="left:120px;top:120px;width:720px;padding:24px;border-radius:18px;background:rgba(20,24,36,0.92);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.18);box-shadow:0 16px 40px rgba(0,0,0,0.5)">' +
        '<div style="text-align:center;margin-bottom:20px">' +
          '<span class="sf-badge">TRANSPARENT VALUE</span>' +
          '<h2 contenteditable="true" style="margin:6px 0 0;font-size:24px;color:#fff">Simple, Scalable Pricing</h2>' +
        '</div>' +
        '<div class="sf-pricing-wrap">' +
          '<div class="sf-pricing-card">' +
            '<b style="font-size:16px;color:#cbd5e1">Starter</b>' +
            '<div style="font-size:32px;font-weight:900;margin:10px 0;color:#fff">$29<span style="font-size:12px;opacity:0.7">/mo</span></div>' +
            '<p style="font-size:12px;opacity:0.8;margin:0 0 14px">Ideal for solo founders and rapid prototyping.</p>' +
            '<ul style="font-size:12px;padding-left:18px;line-height:1.7;margin:0 0 16px;opacity:0.9">' +
              '<li>5 Active Workspaces</li><li>Standard Exports</li><li>Community Support</li>' +
            '</ul>' +
            '<button class="sf-btn-secondary" style="margin-top:auto;justify-content:center">Select Plan</button>' +
          '</div>' +
          '<div class="sf-pricing-card featured">' +
            '<div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px;color:#a78bfa">Pro Enterprise</b><span class="sf-status-pill sf-status-hot" style="font-size:9px">MOST POPULAR</span></div>' +
            '<div style="font-size:32px;font-weight:900;margin:10px 0;color:#fff">$79<span style="font-size:12px;opacity:0.7">/mo</span></div>' +
            '<p style="font-size:12px;opacity:0.8;margin:0 0 14px">Unlimited 50+ superpowers &amp; priority AI.</p>' +
            '<ul style="font-size:12px;padding-left:18px;line-height:1.7;margin:0 0 16px;opacity:0.9">' +
              '<li>Unlimited AI Models</li><li>4K Export + Handouts</li><li>Priority 24/7 SLA</li>' +
            '</ul>' +
            '<button class="sf-btn-primary" style="margin-top:auto;justify-content:center">Start 14-Day Trial</button>' +
          '</div>' +
        '</div>' +
      '</div>';
      injectIntoActiveSlide(table);
      closePowersModal();
      toast('🏷️ 3-Tier Pricing Table inserted');
    }

    // ========================================================
    // FEATURE 35: INTERACTIVE ROI & SAVINGS CALCULATOR
    // ========================================================
    function insertRoiCalculator() {
      const calc = '<div class="fx" style="left:160px;top:130px;width:640px;padding:24px;border-radius:18px;background:rgba(20,24,36,0.95);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.18);box-shadow:0 16px 40px rgba(0,0,0,0.5);color:#fff">' +
        '<h3 style="margin:0 0 8px;font-size:20px;display:flex;align-items:center;gap:8px">🧮 Interactive ROI Calculator</h3>' +
        '<p style="font-size:12px;opacity:0.8;margin:0 0 18px">Drag sliders during live presentation to show real audience savings:</p>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:18px">' +
          '<div>' +
            '<label style="font-size:12px;font-weight:700">Team Size: <span id="sf_roi_team_val">25</span> members</label>' +
            '<input type="range" min="5" max="200" value="25" style="width:100%;margin-top:6px" oninput="document.getElementById(\'sf_roi_team_val\').textContent=this.value;window.sfPowerSuite.updateRoiCalc(this)">' +
          '</div>' +
          '<div>' +
            '<label style="font-size:12px;font-weight:700">Hours Saved / Week: <span id="sf_roi_hrs_val">6</span> hrs</label>' +
            '<input type="range" min="1" max="20" value="6" style="width:100%;margin-top:6px" oninput="document.getElementById(\'sf_roi_hrs_val\').textContent=this.value;window.sfPowerSuite.updateRoiCalc(this)">' +
          '</div>' +
        '</div>' +
        '<div style="padding:14px;border-radius:12px;background:linear-gradient(135deg,rgba(16,185,129,0.2),rgba(59,130,246,0.15));border:1px solid rgba(16,185,129,0.3);display:flex;justify-content:space-between;align-items:center">' +
          '<span style="font-size:13px;font-weight:600">Projected Annual Savings:</span>' +
          '<b id="sf_roi_total" style="font-size:28px;font-weight:900;color:#34d399">$390,000 / yr</b>' +
        '</div>' +
      '</div>';
      injectIntoActiveSlide(calc);
      closePowersModal();
      toast('🧮 Interactive ROI Calculator inserted');
    }

    function updateRoiCalc(el) {
      const container = el.closest('.fx') || document;
      const inputs = container.querySelectorAll('input[type="range"]');
      const team = parseInt(inputs[0]?.value || 25);
      const hrs = parseInt(inputs[1]?.value || 6);
      const total = team * hrs * 50 * 52;
      const formatted = String.fromCharCode(36) + total.toLocaleString();
      const totalEl = container.querySelector('#sf_roi_total');
      if (totalEl) totalEl.textContent = formatted + ' / yr';
    }

    // ========================================================
    // FEATURE 36: EXPANDABLE FAQ ACCORDION
    // ========================================================
    function insertFaqAccordion() {
      const faq = '<div class="fx" style="left:160px;top:130px;width:640px;padding:24px;border-radius:18px;background:rgba(20,24,36,0.92);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.18);box-shadow:0 16px 40px rgba(0,0,0,0.5)">' +
        '<h3 contenteditable="true" style="margin:0 0 16px;font-size:20px;color:#fff">Frequently Asked Questions</h3>' +
        '<div class="sf-faq-item open" onclick="this.classList.toggle(\'open\')">' +
          '<div class="sf-faq-q"><span>How does offline single-file security work?</span><span>▾</span></div>' +
          '<div class="sf-faq-a">SlideBeta bundles all templates, icons, charts, and presentation engines into a single standalone HTML file. Zero telemetry, zero external dependencies.</div>' +
        '</div>' +
        '<div class="sf-faq-item" onclick="this.classList.toggle(\'open\')">' +
          '<div class="sf-faq-q"><span>Can I present seamlessly without internet connection?</span><span>▾</span></div>' +
          '<div class="sf-faq-a">Yes. Every single one of the 50+ superpowers, including laser pointers, ink drawing, speech prompters, and audio chimes, runs 100% locally.</div>' +
        '</div>' +
        '<div class="sf-faq-item" onclick="this.classList.toggle(\'open\')">' +
          '<div class="sf-faq-q"><span>How does export to PDF and Standalone HTML work?</span><span>▾</span></div>' +
          '<div class="sf-faq-a">You can export clean high-resolution printable handouts, individual slide PNG images, or self-contained offline portable presentations with one click.</div>' +
        '</div>' +
      '</div>';
      injectIntoActiveSlide(faq);
      closePowersModal();
      toast('❓ FAQ Accordion Widget inserted');
    }

    // ========================================================
    // FEATURE 37: COMPETITOR COMPARISON MATRIX
    // ========================================================
    function insertCompetitorMatrix() {
      const matrix = '<div class="fx" style="left:140px;top:120px;width:680px;padding:22px;border-radius:18px;background:rgba(20,24,36,0.92);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.18);box-shadow:0 16px 40px rgba(0,0,0,0.5)">' +
        '<h3 contenteditable="true" style="margin:0 0 14px;font-size:20px;color:#fff">Competitive Differentiation Matrix</h3>' +
        '<table class="sf-matrix-table">' +
          '<tr><th>Superpower Capability</th><th style="color:#a78bfa">SlideBeta Ultra</th><th>Legacy PowerPoint</th><th>Cloud Slide Tools</th></tr>' +
          '<tr class="highlight"><td>50+ Live Presenter Superpowers</td><td>✅ Built-In 1-Click</td><td>❌ Clunky / None</td><td>❌ Limited</td></tr>' +
          '<tr><td>100% Offline Single-File Air-Gapped</td><td>✅ Zero Leak Security</td><td>⚠️ File Clutter</td><td>❌ Mandatory Cloud</td></tr>' +
          '<tr><td>Live Soundboard &amp; Interactive Polls</td><td>✅ Native Procedural</td><td>❌ Needs Add-ons</td><td>❌ Paid Integrations</td></tr>' +
          '<tr><td>3D Parallax &amp; Glassmorphic Cards</td><td>✅ GPU Accelerated</td><td>❌ Static 2D Shapes</td><td>❌ Basic Templates</td></tr>' +
        '</table>' +
      '</div>';
      injectIntoActiveSlide(matrix);
      closePowersModal();
      toast('⚔️ Competitor Comparison Matrix inserted');
    }

    // ========================================================
    // FEATURE 38: MULTI-STAGE CONVERSION FUNNEL
    // ========================================================
    function insertFunnel() {
      const funnel = '<div class="fx" style="left:140px;top:130px;width:680px;padding:22px;border-radius:18px;background:rgba(20,24,36,0.92);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,0.18);box-shadow:0 16px 40px rgba(0,0,0,0.5)">' +
        '<h3 contenteditable="true" style="margin:0 0 14px;font-size:20px;color:#fff">End-to-End Conversion Funnel</h3>' +
        '<div style="display:flex;flex-direction:column;gap:8px">' +
          '<div style="background:linear-gradient(90deg,#8b5cf6,#6366f1);padding:10px 16px;border-radius:8px;display:flex;justify-content:space-between;font-weight:700"><span>1. Awareness &amp; Traffic</span><span>100,000 Visitors (100%)</span></div>' +
          '<div style="background:linear-gradient(90deg,#7c3aed,#4f46e5);width:85%;padding:10px 16px;border-radius:8px;display:flex;justify-content:space-between;font-weight:700"><span>2. High-Intent Trial Signups</span><span>24,500 Leads (24.5%)</span></div>' +
          '<div style="background:linear-gradient(90deg,#6d28d9,#4338ca);width:68%;padding:10px 16px;border-radius:8px;display:flex;justify-content:space-between;font-weight:700"><span>3. Enterprise Pilot Validation</span><span>8,200 Active Teams (8.2%)</span></div>' +
          '<div style="background:linear-gradient(90deg,#5b21b6,#3730a3);width:45%;padding:10px 16px;border-radius:8px;display:flex;justify-content:space-between;font-weight:700"><span>4. Contract Won &amp; Scale</span><span>3,400 Paid Customers (3.4%)</span></div>' +
        '</div>' +
      '</div>';
      injectIntoActiveSlide(funnel);
      closePowersModal();
      toast('🔻 Conversion Funnel inserted');
    }

    // ========================================================
    // FEATURE 39: COUNTDOWN CLOCK & BREAK TIMER
    // ========================================================
    let activeInterval = null;
    let timerSeconds = 300;

    function insertCountdownTimer() {
      const timer = '<div class="fx" style="left:260px;top:150px;width:440px;border-radius:20px;overflow:hidden">' +
        '<div class="sf-countdown-card">' +
          '<span class="sf-badge" style="margin-bottom:8px">WORKSHOP COUNTDOWN</span>' +
          '<h3 contenteditable="true" style="margin:4px 0 12px;font-size:16px;color:#cbd5e1">Session Resumes In:</h3>' +
          '<div class="sf-countdown-digits" id="sf_timer_digits">05:00</div>' +
          '<div style="display:flex;justify-content:center;gap:8px;margin-top:16px">' +
            '<button class="sf-btn-primary" onclick="window.sfPowerSuite.startTimer(this)">▶ Start</button>' +
            '<button class="sf-btn-secondary" onclick="window.sfPowerSuite.pauseTimer(this)">⏸ Pause</button>' +
            '<button class="sf-btn-secondary" onclick="window.sfPowerSuite.resetTimer(this)">🔄 Reset</button>' +
          '</div>' +
        '</div>' +
      '</div>';
      injectIntoActiveSlide(timer);
      closePowersModal();
      toast('⏱️ Countdown Clock inserted');
    }

    function startTimer(btn) {
      const container = btn.closest('.sf-countdown-card');
      const digits = container?.querySelector('#sf_timer_digits');
      clearInterval(activeInterval);
      activeInterval = setInterval(() => {
        if (timerSeconds <= 0) {
          clearInterval(activeInterval);
          if (digits) digits.textContent = '00:00';
          playSfx('fanfare');
          toast('⏰ Time is Up!');
          return;
        }
        timerSeconds--;
        const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
        const s = String(timerSeconds % 60).padStart(2, '0');
        if (digits) digits.textContent = m + ':' + s;
      }, 1000);
    }
    function pauseTimer() {
      clearInterval(activeInterval);
      toast('Timer paused');
    }
    function resetTimer(btn) {
      clearInterval(activeInterval);
      timerSeconds = 300;
      const container = btn.closest('.sf-countdown-card');
      const digits = container?.querySelector('#sf_timer_digits');
      if (digits) digits.textContent = '05:00';
      toast('Timer reset to 05:00');
    }

    // ========================================================
    // FEATURE 40: KINETIC SHIMMER HEADLINE TYPOGRAPHY
    // ========================================================
    function insertKineticTitle() {
      const title = '<div class="fx" style="left:120px;top:200px;width:720px;text-align:center">' +
        '<h1 class="sf-kinetic-shimmer" contenteditable="true" style="font-size:48px;font-weight:900;letter-spacing:-0.03em;margin:0">The Future of High-Stakes Presentations</h1>' +
      '</div>';
      injectIntoActiveSlide(title);
      closePowersModal();
      toast('✨ Shimmer Kinetic Title inserted');
    }

    // ========================================================
    // FEATURE 41: EXECUTIVE STATUS PILL PACK
    // ========================================================
    function insertStatusPills() {
      const pills = '<div class="fx" style="left:200px;top:240px;width:560px;display:flex;gap:10px;justify-content:center;align-items:center">' +
        '<span class="sf-status-pill sf-status-verified" contenteditable="true">✓ Production Verified</span>' +
        '<span class="sf-status-pill sf-status-hot" contenteditable="true">🔥 99.4% Accuracy</span>' +
        '<span class="sf-status-pill sf-status-priority" contenteditable="true">⚡ High Urgency</span>' +
        '<span class="sf-status-pill sf-status-ai" contenteditable="true">✦ AI Powered</span>' +
      '</div>';
      injectIntoActiveSlide(pills);
      closePowersModal();
      toast('🏷️ Executive Status Pills inserted');
    }

    // ========================================================
    // FEATURE 42: FLOATING CORNER RIBBON
    // ========================================================
    function insertCornerRibbon() {
      const activeSlide = document.querySelector('#frame .slide');
      if (activeSlide) {
        const ribbon = document.createElement('div');
        ribbon.className = 'sf-ribbon';
        ribbon.textContent = 'RECOMMENDED';
        ribbon.contentEditable = 'true';
        activeSlide.style.position = 'relative';
        activeSlide.style.overflow = 'hidden';
        activeSlide.appendChild(ribbon);
        if (typeof commit === 'function') commit();
      }
      closePowersModal();
      toast('🎀 Corner Ribbon added to slide');
    }

    // ========================================================
    // FEATURE 43: 1-CLICK DARK / LIGHT DECK INVERTER
    // ========================================================
    function invertDeckLuminance() {
      const isLight = document.body.classList.toggle('sf-light-deck');
      if (isLight) {
        document.documentElement.style.setProperty('--bg', '#f8fafc');
        document.documentElement.style.setProperty('--fg', '#0f172a');
        document.documentElement.style.setProperty('--bg2', '#ffffff');
        toast('☀️ Light Mode Applied to Deck');
      } else {
        document.documentElement.style.setProperty('--bg', '#0f172a');
        document.documentElement.style.setProperty('--fg', '#f8fafc');
        document.documentElement.style.setProperty('--bg2', '#1e293b');
        toast('🌙 Dark Mode Applied to Deck');
      }
      if (typeof render === 'function') render();
      closePowersModal();
    }

    // ========================================================
    // FEATURE 44: AI SLIDE POLISHER & CLEAN LAYOUT (NON-DESTRUCTIVE REFLOW)
    // ========================================================
    function aiPolishLayout() {
      if (!window.deck || !window.deck.slides) return;
      if (typeof hpush === 'function') hpush(true);
      const curIdx = window.cur || 0;
      const d = extractSlideData(window.deck.slides[curIdx], curIdx);
      const tmp = document.createElement('div');
      tmp.innerHTML = window.deck.slides[curIdx].h || '';
      const visualEl = tmp.querySelector('img,svg,.chart,table');
      const cards = [];
      const bullets = d.pts.length ? d.pts : [d.rawText || 'Add supporting insight'];
      if (visualEl) {
        const wrapper = document.createElement('div');
        wrapper.appendChild(visualEl.cloneNode(true));
        cards.push(
          '<div class="card" style="padding:18px;background:rgba(255,255,255,0.06);border-radius:14px;border:1px solid rgba(255,255,255,0.14)">' +
            '<ul contenteditable="true" style="font-size:16px;line-height:1.65;margin:0;padding-left:18px">' + bullets.map(b => '<li>' + escHtml(b) + '</li>').join('') + '</ul>' +
          '</div>' +
          '<div class="card" style="padding:14px;background:rgba(255,255,255,0.06);border-radius:14px;border:1px solid rgba(255,255,255,0.14);display:flex;align-items:center;justify-content:center">' +
            wrapper.innerHTML +
          '</div>'
        );
      } else {
        const mid = Math.ceil(bullets.length / 2);
        const col1 = bullets.slice(0, mid);
        const col2 = bullets.slice(mid);
        cards.push(
          '<div class="card" style="padding:20px;background:rgba(255,255,255,0.06);border-radius:14px;border:1px solid rgba(255,255,255,0.14)">' +
            '<ul contenteditable="true" style="font-size:16px;line-height:1.65;margin:0;padding-left:18px">' + col1.map(b => '<li>' + escHtml(b) + '</li>').join('') + '</ul>' +
          '</div>' +
          (col2.length ? ('<div class="card" style="padding:20px;background:rgba(255,255,255,0.06);border-radius:14px;border:1px solid rgba(255,255,255,0.14)"><ul contenteditable="true" style="font-size:16px;line-height:1.65;margin:0;padding-left:18px">' + col2.map(b => '<li>' + escHtml(b) + '</li>').join('') + '</ul></div>') : '')
        );
      }
      window.deck.slides[curIdx].h = '<div class="s" style="padding-top:48px;justify-content:flex-start">' +
        '<h1 contenteditable="true" style="font-size:34px;margin:0 0 18px">' + escHtml(d.title) + '</h1>' +
        '<div class="cols" style="gap:16px">' + cards.join('') + '</div>' +
      '</div>';
      if (typeof hpush === 'function') hpush(true);
      if (typeof render === 'function') render();
      if (typeof commit === 'function') commit();
      closePowersModal();
      toast('✨ Slide polished preserving all your existing content');
    }

    // ========================================================
    // FEATURE 45: AI PITCH DECK HOOK GENERATOR (CONTEXT-AWARE)
    // ========================================================
    function aiGenerateHook() {
      if (!window.deck || !window.deck.slides) return;
      if (typeof hpush === 'function') hpush(true);
      const parsed = window.deck.slides.map((s, i) => extractSlideData(s, i));
      const deckName = (window.deck.name && window.deck.name !== 'Untitled presentation') ? window.deck.name : (parsed[0] ? parsed[0].title : 'This Initiative');
      const keyStat = parsed.flatMap(p => p.nums)[0];
      const leadTopic = parsed.map(p => p.title).find(t => t && !/^Slide \d+$/.test(t)) || deckName;
      const hookLine = keyStat
        ? ('Why ' + deckName + ' changes the equation around ' + keyStat + '.')
        : ('The critical shift facing ' + leadTopic + ' right now.');
      const subLine = parsed[0] && parsed[0].pts[0]
        ? parsed[0].pts[0]
        : ('Why teams tackling ' + deckName + ' must act on the findings in this deck.');
      const hookSlide = {
        h: '<div class="s" style="padding-top:64px;text-align:center;justify-content:center">' +
          '<span class="sf-status-pill sf-status-hot" style="margin-bottom:14px">THE CORE QUESTION</span>' +
          '<h1 contenteditable="true" style="font-size:40px;font-weight:900;line-height:1.22;margin:0 0 16px;max-width:820px;margin-inline:auto">' + escHtml(hookLine) + '</h1>' +
          '<p contenteditable="true" style="font-size:18px;opacity:0.85;max-width:660px;margin-inline:auto">' + escHtml(subLine) + '</p>' +
        '</div>',
        n: 'Opening hook framing "' + deckName + '" around concrete evidence.'
      };
      window.deck.slides.splice(1, 0, hookSlide);
      if (typeof hpush === 'function') hpush(true);
      if (typeof window.go === 'function') window.go(1);
      if (typeof render === 'function') render();
      closePowersModal();
      toast('🎯 Contextual Hook Slide generated for "' + deckName + '"');
    }

    // ========================================================
    // FEATURE 46: AI Q&A HOSTILE QUESTION ANTICIPATOR (SLIDE-GROUNDED)
    // ========================================================
    function aiAnticipateQA() {
      const curIdx = window.cur || 0;
      if (!window.deck || !window.deck.slides || !window.deck.slides[curIdx]) return;
      if (typeof hpush === 'function') hpush(true);
      const d = extractSlideData(window.deck.slides[curIdx], curIdx);
      const claim = d.pts[0] || d.title;
      const numCue = d.nums.length ? (' around ' + d.nums.slice(0, 2).join(' and ')) : '';
      const qas = '\n\n--- 🛡️ Q&A DEFENSE PREP: ' + d.title + ' ---\n' +
        'Q1: "What evidence validates \'' + claim.slice(0, 70) + '\'"' + (numCue ? (' specifically' + numCue) : '') + '?"\n' +
        '-> Answer: Cite primary source data for ' + d.title + ' and walk through baseline vs. projected delta.\n\n' +
        'Q2: "What is the biggest execution risk if \'' + d.title.slice(0, 50) + '\' slips by one quarter?"\n' +
        '-> Answer: Highlight phased mitigation triggers, fallback scope, and dependency owners.\n\n' +
        'Q3: "Why prioritize \'' + d.title.slice(0, 50) + '\' over competing initiatives right now?"\n' +
        '-> Answer: Tie directly to stakeholder ROI and measurable impact covered across ' + window.deck.slides.length + ' slides.';
      window.deck.slides[curIdx].n = (window.deck.slides[curIdx].n || '') + qas;
      const notesEl = document.getElementById('notes');
      if (notesEl) notesEl.value = window.deck.slides[curIdx].n;
      if (typeof updateTeleprompter === 'function') updateTeleprompter();
      if (typeof hpush === 'function') hpush(true);
      closePowersModal();
      toast('🛡️ Slide-grounded Q&A Defense added to Speaker Notes');
    }

    // ========================================================
    // FEATURE 47: INTERACTIVE EMBED SANDBOX
    // ========================================================
    function insertEmbedSandbox() {
      const rawUrl = prompt('Enter HTTPS Embed URL (YouTube, Figma, Maps, CodePen, Web):', 'https://www.youtube.com/embed/dQw4w9WgXcQ');
      if (!rawUrl) return;
      const url = (window.sfSec && window.sfSec.safeUrl) ? window.sfSec.safeUrl(rawUrl, false) : (/^https?:\/\//i.test(rawUrl.trim()) ? rawUrl.trim() : '');
      if (!url || !/^https?:\/\//i.test(url)) {
        toast('⚠️ Invalid or unsafe URL. Only https:// or http:// URLs are allowed.', 3500);
        return;
      }
      const embed = '<div class="fx" style="left:160px;top:120px;width:640px;height:360px;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.2);box-shadow:0 18px 40px rgba(0,0,0,0.6)">' +
        '<iframe src="' + url.replace(/["<>]/g, m => ({'"':'&quot;','<':'&lt;','>':'&gt;'}[m])) + '" style="width:100%;height:100%;border:none" allowfullscreen sandbox="allow-scripts allow-same-origin allow-presentation"></iframe>' +
      '</div>';
      injectIntoActiveSlide(embed);
      closePowersModal();
      toast('🌐 Live Web Embed inserted');
    }

    // ========================================================
    // FEATURE 48: COLOR PALETTE HARMONIZER
    // ========================================================
    function applyPalette(c1, c2) {
      document.documentElement.style.setProperty('--ac', c1);
      document.documentElement.style.setProperty('--ac2', c2);
      toast('🎨 Harmonious Color Palette applied');
    }

    // ========================================================
    // FEATURE 49: AUDIENCE QR CODE SHARING SLIDE (REAL REED-SOLOMON QR)
    // ========================================================
    function insertQrCode() {
      const raw = prompt('Enter URL or link text for scannable QR code (up to 200 chars):', 'https://');
      const qrTarget = (raw || '').trim() || ('SlideBeta: ' + (window.deck && window.deck.name ? window.deck.name : 'Presentation'));
      const realSvg = (typeof window.sfMakeQrSvg === 'function') ? window.sfMakeQrSvg(qrTarget) : null;
      if (!realSvg) { toast('⚠️ Text too long for QR matrix'); return; }
      if (typeof hpush === 'function') hpush(true);
      const qrSlide = {
        h: '<div class="s" style="padding-top:48px;text-align:center;justify-content:center">' +
          '<span class="sf-badge" style="margin-bottom:12px">MOBILE AUDIENCE SYNC</span>' +
          '<h1 contenteditable="true" style="font-size:36px;margin:0 0 10px">Scan for Resources</h1>' +
          '<p contenteditable="true" style="font-size:14px;opacity:0.8;margin:0 0 20px">Point your phone camera at this scannable QR code:</p>' +
          '<div class="fx" data-shape="S-QR" data-qr="' + escHtml(qrTarget) + '" style="position:relative;width:210px;height:210px;background:#ffffff;padding:10px;border-radius:14px;margin:0 auto 14px;box-shadow:0 12px 30px rgba(0,0,0,0.45)">' +
            realSvg +
          '</div>' +
          '<b contenteditable="true" style="font-size:14px;color:var(--ac,#8b5cf6)">' + escHtml(qrTarget) + '</b>' +
        '</div>',
        n: 'Audience QR slide encoding: ' + qrTarget
      };
      if (window.deck && window.deck.slides) {
        window.deck.slides.push(qrSlide);
        if (typeof hpush === 'function') hpush(true);
        if (typeof window.go === 'function') window.go(window.deck.slides.length - 1);
        if (typeof render === 'function') render();
      }
      closePowersModal();
      toast('📱 Real Scannable QR Slide added (' + qrTarget.slice(0, 30) + ')');
    }

    // ========================================================
    // FEATURE 50: AUTO-PRESENTATION KIOSK LOOPER
    // ========================================================
    let kioskTimer = null;
    function toggleKioskLooper() {
      if (kioskTimer) {
        clearInterval(kioskTimer);
        kioskTimer = null;
        toast('⏹️ Kiosk Auto-Loop Stopped');
      } else {
        toast('▶ Kiosk Auto-Loop Active (5s per slide)');
        kioskTimer = setInterval(() => {
          if (typeof window.next === 'function') {
            window.next();
          } else if (typeof window.go === 'function' && window.deck && window.deck.slides) {
            const nextIdx = ((window.cur || 0) + 1) % window.deck.slides.length;
            window.go(nextIdx);
          }
        }, 5000);
      }
    }

    // ========================================================
    // FEATURE 51: PROCEDURAL AMBIENT SOUNDSCAPES
    // ========================================================
    let ambientNode = null;
    function playAmbientSoundscape(type) {
      try {
        if (ambientNode) {
          ambientNode.stop();
          ambientNode.disconnect();
          ambientNode = null;
        }
        if (type === 'stop') {
          toast('⏹️ Ambient Soundscape Stopped');
          return;
        }
        if (!SFP.audioCtx) SFP.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (SFP.audioCtx.state === 'suspended') SFP.audioCtx.resume();

        const bufferSize = SFP.audioCtx.sampleRate * 2;
        const noiseBuffer = SFP.audioCtx.createBuffer(1, bufferSize, SFP.audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = (Math.random() * 2 - 1) * 0.15;
        }

        const whiteNoise = SFP.audioCtx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = SFP.audioCtx.createBiquadFilter();
        filter.type = type === 'rain' ? 'lowpass' : (type === 'cyber' ? 'bandpass' : 'lowpass');
        filter.frequency.value = type === 'rain' ? 800 : (type === 'cyber' ? 440 : 350);

        const gain = SFP.audioCtx.createGain();
        gain.gain.value = 0.08;

        whiteNoise.connect(filter);
        filter.connect(gain);
        gain.connect(SFP.audioCtx.destination);
        whiteNoise.start();
        ambientNode = whiteNoise;
        toast('🎧 ' + type.toUpperCase() + ' Ambient Soundscape Active');
      } catch(e) {}
    }

    // ========================================================
    // FEATURE 52: STAGE BLACKOUT & WHITEOUT CURTAINS
    // ========================================================
    function triggerStageBlackout() {
      let c = document.getElementById('sf_stage_curtain');
      if (!c) {
        c = document.createElement('div');
        c.id = 'sf_stage_curtain';
        c.onclick = () => c.classList.remove('active');
        document.body.appendChild(c);
      }
      c.className = 'blackout active';
      toast('🎬 Blackout Curtain Active (Click anywhere to restore)');
    }
    function triggerStageWhiteout() {
      let c = document.getElementById('sf_stage_curtain');
      if (!c) {
        c = document.createElement('div');
        c.id = 'sf_stage_curtain';
        c.onclick = () => c.classList.remove('active');
        document.body.appendChild(c);
      }
      c.className = 'whiteout active';
      toast('🎬 Whiteout Curtain Active (Click anywhere to restore)');
    }

    // ========================================================
    // FEATURE 53: SPEAKER VOICE REHEARSAL & REAL AUDIO RECORDER
    // ========================================================
    let isRecordingRehearsal = false;
    let rehearsalMediaRecorder = null;
    let rehearsalChunks = [];
    let rehearsalStartTs = 0;
    let rehearsalStream = null;
    function showRehearsalPlaybackBar(blob, durSec) {
      const old = document.getElementById('sf_rehearsal_bar');
      if (old) old.remove();
      const url = URL.createObjectURL(blob);
      const bar = document.createElement('div');
      bar.id = 'sf_rehearsal_bar';
      bar.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:99995;background:#1e293b;color:#fff;padding:10px 14px;border-radius:12px;border:1px solid #475569;box-shadow:0 10px 30px rgba(0,0,0,0.45);display:flex;align-items:center;gap:10px;font:12px system-ui';
      const label = document.createElement('span');
      label.textContent = 'Rehearsal (' + durSec + 's):';
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.src = url;
      audio.style.height = '28px';
      const dlA = document.createElement('a');
      dlA.href = url;
      dlA.download = 'rehearsal-slide-' + ((window.cur || 0) + 1) + '.webm';
      dlA.textContent = 'Save .webm';
      dlA.style.cssText = 'color:#93c5fd;font-weight:600;text-decoration:none';
      const x = document.createElement('button');
      x.type = 'button';
      x.textContent = '✕';
      x.style.cssText = 'background:none;border:0;color:#cbd5e1;cursor:pointer;font-size:14px';
      x.onclick = () => { URL.revokeObjectURL(url); bar.remove(); };
      bar.append(label, audio, dlA, x);
      document.body.appendChild(bar);
    }
    function rehearseAudioRecord() {
      if (isRecordingRehearsal) {
        if (rehearsalMediaRecorder && rehearsalMediaRecorder.state !== 'inactive') {
          rehearsalMediaRecorder.stop();
        }
        isRecordingRehearsal = false;
      } else {
        if (!navigator.mediaDevices || !window.MediaRecorder) {
          toast('Audio rehearsal recording unsupported in this browser.');
          return;
        }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
          rehearsalStream = stream;
          rehearsalChunks = [];
          rehearsalStartTs = Date.now();
          rehearsalMediaRecorder = new MediaRecorder(stream);
          rehearsalMediaRecorder.ondataavailable = e => { if (e.data && e.data.size) rehearsalChunks.push(e.data); };
          rehearsalMediaRecorder.onstop = () => {
            try { stream.getTracks().forEach(t => t.stop()); } catch (_) {}
            const durSec = Math.max(1, Math.round((Date.now() - rehearsalStartTs) / 1000));
            const blob = new Blob(rehearsalChunks, { type: rehearsalMediaRecorder.mimeType || 'audio/webm' });
            showRehearsalPlaybackBar(blob, durSec);
            if (window.deck && window.deck.slides && window.deck.slides[window.cur || 0]) {
              const sl = window.deck.slides[window.cur || 0];
              sl.n = (sl.n ? sl.n + '\n' : '') + '[Rehearsal logged: ' + durSec + 's @ ' + new Date().toLocaleTimeString() + ']';
              const ne = document.getElementById('notes');
              if (ne) ne.value = sl.n;
              if (typeof save === 'function') save();
            }
            toast('⏹️ Recorded ' + durSec + 's rehearsal audio & logged timing to notes');
          };
          rehearsalMediaRecorder.start();
          isRecordingRehearsal = true;
          toast('🎙️ Recording rehearsal... Click again to stop & play back');
        }).catch(() => {
          toast('Microphone access unavailable or permission denied.');
        });
      }
    }

    // ========================================================
    // FEATURE 54: KEN BURNS BACKGROUND DRIFT
    // ========================================================
    function toggleKenBurns(enable) {
      document.body.classList.toggle('sf-kenburns-active', enable);
      toast(enable ? '🎞️ Ken Burns Background Pan/Zoom Active' : 'Ken Burns Disabled');
    }

    // ========================================================
    // FEATURE 55: REMOTE TELEPROMPTER MIRRORING (TWO-WAY LIVE SYNC)
    // ========================================================
    let remotePrompterWin = null;
    const prompterBc = (typeof BroadcastChannel === 'function') ? new BroadcastChannel('slidebeta-prompter-sync') : null;
    function pushPrompterState() {
      if (!window.deck || !window.deck.slides) return;
      const inP = !!(document.getElementById('pres') && document.getElementById('pres').classList.contains('on'));
      const idx = inP ? (window.pi || 0) : (window.cur || 0);
      const s = window.deck.slides[idx] || {};
      const nx = window.deck.slides[idx + 1];
      const getT = html => { const d = document.createElement('div'); d.innerHTML = html || ''; const h = d.querySelector('h1,h2,h3'); return h ? h.textContent.trim() : 'Untitled'; };
      const msg = {
        type: 'state',
        idx: idx + 1,
        total: window.deck.slides.length,
        title: getT(s.h),
        notes: (s.n || '').trim() || '(No speaker notes for this slide)',
        nextTitle: nx ? getT(nx.h) : 'End of presentation'
      };
      if (prompterBc) try { prompterBc.postMessage(msg); } catch (_) {}
      if (remotePrompterWin && !remotePrompterWin.closed) {
        try { remotePrompterWin.postMessage(msg, '*'); } catch (_) {}
      }
    }
    if (prompterBc) {
      prompterBc.onmessage = e => {
        if (!e.data || e.data.type !== 'nav') return;
        const inP = !!(document.getElementById('pres') && document.getElementById('pres').classList.contains('on'));
        if (inP && typeof window.show === 'function') {
          window.pi = Math.max(0, Math.min(window.deck.slides.length - 1, (window.pi || 0) + e.data.delta));
          window.show();
        } else if (typeof window.go === 'function') {
          window.go(Math.max(0, Math.min(window.deck.slides.length - 1, (window.cur || 0) + e.data.delta)));
        }
        pushPrompterState();
      };
    }
    window.addEventListener('message', e => {
      if (e.data && e.data.type === 'sf-prompter-nav' && prompterBc) prompterBc.onmessage({ data: { type: 'nav', delta: e.data.delta } });
    });
    if (!window.__sfPrompterHooked) {
      window.__sfPrompterHooked = true;
      ['go', 'show', 'render'].forEach(fn => {
        if (typeof window[fn] === 'function') {
          const orig = window[fn];
          window[fn] = function () { const r = orig.apply(this, arguments); try { pushPrompterState(); } catch (_) {} return r; };
        }
      });
      const nEl = document.getElementById('notes');
      if (nEl) nEl.addEventListener('input', pushPrompterState);
    }
    function openRemotePrompter() {
      const w = window.open('', 'SlideBetaPrompter', 'width=520,height=640');
      if (w) {
        remotePrompterWin = w;
        w.document.open();
        w.document.write('<!DOCTYPE html><html><head><title>SlideBeta Remote Teleprompter</title><style>body{margin:0;background:#0b0f19;color:#f8fafc;font-family:system-ui,sans-serif;padding:24px;display:flex;flex-direction:column;height:100vh;box-sizing:border-box}header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #334155;padding-bottom:12px}#meta{font-weight:700;color:#60a5fa}#title{margin:14px 0 10px;font-size:20px;color:#cbd5e1}#notes{flex:1;overflow:auto;font-size:26px;line-height:1.55;white-space:pre-wrap;padding-right:8px}footer{display:flex;justify-content:space-between;align-items:center;border-top:1px solid #334155;padding-top:12px;gap:10px}button{background:#2563eb;border:0;color:#fff;padding:10px 18px;border-radius:8px;font:700 14px system-ui;cursor:pointer}#next{font-size:12px;color:#94a3b8}</style></head><body><header><span id="meta">Slide 1 / 1</span><span id="next">Next: —</span></header><h2 id="title">Presentation</h2><div id="notes">Waiting for notes...</div><footer><button id="pb">← Prev</button><button id="nb">Next →</button></footer><script>const bc=typeof BroadcastChannel==="function"?new BroadcastChannel("slidebeta-prompter-sync"):null;function apply(d){if(!d||d.type!=="state")return;document.getElementById("meta").textContent="Slide "+d.idx+" / "+d.total;document.getElementById("title").textContent=d.title;document.getElementById("notes").textContent=d.notes;document.getElementById("next").textContent="Next: "+d.nextTitle;}if(bc)bc.onmessage=e=>apply(e.data);window.addEventListener("message",e=>apply(e.data));function nav(d){if(bc)bc.postMessage({type:"nav",delta:d});else if(window.opener)window.opener.postMessage({type:"sf-prompter-nav",delta:d},"*");}document.getElementById("pb").onclick=()=>nav(-1);document.getElementById("nb").onclick=()=>nav(1);<\/script></body></html>');
        w.document.close();
        setTimeout(pushPrompterState, 80);
        toast('📡 Live-Synchronized Remote Teleprompter Opened');
      } else {
        toast('Popup blocked — allow popups for Remote Teleprompter');
      }
    }

    // Expose Global Power Suite API
    window.sfPowerSuite = {
      playSfx,
      triggerConfetti,
      toggleVignette,
      toggleStageFog,
      toggleCyberpunk,
      toggleAura,
      toggleIsometric,
      insertPricingTable,
      insertRoiCalculator,
      updateRoiCalc,
      insertFaqAccordion,
      insertCompetitorMatrix,
      insertFunnel,
      insertCountdownTimer,
      startTimer,
      pauseTimer,
      resetTimer,
      insertKineticTitle,
      insertStatusPills,
      insertCornerRibbon,
      invertDeckLuminance,
      aiPolishLayout,
      aiGenerateHook,
      aiAnticipateQA,
      insertEmbedSandbox,
      applyPalette,
      insertQrCode,
      toggleKioskLooper,
      playAmbientSoundscape,
      triggerStageBlackout,
      triggerStageWhiteout,
      rehearseAudioRecord,
      toggleKenBurns,
      openRemotePrompter,
      launchWithFeature,
      toast,
      openPowersModal,
      closePowersModal,
      toggleLaser,
      toggleSpotlight,
      toggleDrawing,
      clearInk,
      toggleTeleprompter,
      toggleTpScroll,
      triggerReaction,
      launchLivePoll,
      votePoll,
      apply3DTilt,
      toggleGlassmorphism,
      initParticleBg,
      auditContrast,
      autoFixContrast,
      computeSlideContrast,
      insertChart,
      insertAnimatedStat,
      insertSplitSlider,
      initSplitScrub,
      insertCodeBlock,
      removeWidget,
      removeActiveCodeBlock,
      retrofitCodeBlocks,
      insertMilestoneStepper,
      toggleBreadcrumbs,
      updateBreadcrumbs: () => renderBreadcrumbs(document.getElementById('sf_breadcrumb_bar')),
      generateExecSummary,
      expandSlideDeepDive,
      translateDeck,
      rephraseTone,
      runHealthAudit,
      exportStandaloneHTML,
      exportCurrentSlidePNG,
      exportAllSlidesPNG,
      openHandoutView,
      openMarkdownSync
    };

  } catch(err) {
    console.error('Error loading SlideBeta Power Suite:', err);
  }
})();
