/* Home and Insert features PowerPoint has: change shape, font options, repeat, clipboard pane, dictate, 3D models, screenshot, slide and section zoom. */
(function () {
  'use strict';
  var P = window.sfP, $ = P.$, esc = P.esc;

  /* ---------- shapes ---------- */
  var SH = sfShapeKit.list, body = sfShapeKit.body, shapeSvg = sfShapeKit.svg, outline = sfShapeKit.outline;
  /* a path as a clip-path polygon, so a text box keeps its text and becomes the shape */
  function clip(d) {
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d);
    if (!/[QACqac]/.test(d) && d.lastIndexOf('M') < 1) return 'polygon(' + (d.match(/-?[\d.]+,-?[\d.]+/g) || []).map(function (q) { return q.split(',').map(function (v) { return v + '%'; }).join(' '); }).join(',') + ')';
    /* every part is traced on its own and closed, then joined back to the first point, so holes stay holes */
    var o = [], first = ''; d.match(/M[^M]*/g).forEach(function (part) { p.setAttribute('d', part); var L = p.getTotalLength(), n = 72, s = '', q; for (var i = 0; i < n; i++) { q = p.getPointAtLength(L * i / n); q = q.x.toFixed(1) + '% ' + q.y.toFixed(1) + '%'; s = s || q; o.push(q); } o.push(s); if (first) o.push(first); first = first || s; }); return 'polygon(' + o.join(',') + ')';
  }
  function setShape(el, k) {
    if (!SH[k]) throw new Error('There is no shape called "' + k + '"');
    if (el.dataset.shape && el.querySelector('svg')) { var s = el.querySelector('svg'), t = document.createElement('template'); t.innerHTML = shapeSvg(k, el.offsetWidth, el.offsetHeight); s.replaceWith(t.content); el.dataset.shape = k; return; }
    el.style.clipPath = ''; el.style.borderRadius = '';
    if (k === 'Rounded rectangle') el.style.borderRadius = '18px'; else if (k === 'Oval') el.style.borderRadius = '50%'; else if (k !== 'Rectangle') el.style.clipPath = outline(k) === 'M0,0H100V100H0Z' ? '' : clip(outline(k));
    el.dataset.boxShape = k;
  }
  var addShape = function (k) { addfx('<div class="fx" data-shape="' + esc(k) + '" style="left:370px;top:170px;width:220px;height:200px;color:var(--ac)">' + shapeSvg(k) + '</div>'); };
  function shapeGrid(title, use) {
    P.dlg('sfp_shapes', title, '<input class="sfd-in" type="search" placeholder="Search shapes" aria-label="Search shapes"><div class="sfp-grid">' + Object.keys(SH).map(function (k) { return '<button type="button" data-a="s" data-k="' + esc(k) + '" title="' + esc(k) + '" aria-label="' + esc(k) + '"><svg viewBox="-4 -4 108 108">' + body(k, 100, 100) + '</svg><span>' + esc(k) + '</span></button>'; }).join('') + '</div>', { s: function (d, b) { d.close(); use(b.dataset.k); } })
      .querySelector('input').oninput = function () { var v = this.value.toLowerCase(); this.nextElementSibling.querySelectorAll('button').forEach(function (b) { b.hidden = b.dataset.k.toLowerCase().indexOf(v) < 0; }); };
  }
  P.cmd('sfp_chshape', 'Change shape', 'Turn the selected shape or text box into another shape and keep its text, size and colours', function () { var el = P.obj('a shape or text box'); shapeGrid('Change shape', function (k) { P.change(function () { setShape(el, k); }); P.say('Changed to ' + k); }); }, 'Home', 'Drawing');
  P.cmd('sfp_shapes_b', 'Shape gallery', 'All shapes: basic, arrows, stars, flowchart, callouts', function () { shapeGrid('Shapes', addShape); }, 'Insert', 'Illustrations');

  /* ---------- font options ---------- */
  P.cmd('sfp_font', 'Font options', 'Underline style and colour, double strikethrough, character spacing, small caps, all caps, offset', function () {
    var el = P.need('some text'), cs = getComputedStyle(el), num = function (id, v, step) { return '<input id="' + id + '" type="number" step="' + step + '" value="' + v + '" style="width:90px">'; };
    P.dlg('sfp_font_d', 'Font options',
      P.row('Underline', P.pick('fo_u', [['', 'None'], ['solid', 'Single'], ['double', 'Double'], ['dotted', 'Dotted'], ['dashed', 'Dashed'], ['wavy', 'Wavy']], /underline/.test(cs.textDecorationLine) ? cs.textDecorationStyle : '')) +
      P.row('Underline colour', '<input id="fo_uc" type="color" value="#1f5fd1">') + P.row('Underline thickness', num('fo_ut', 2, 1)) +
      P.row('Strikethrough', P.pick('fo_s', [['', 'None'], ['solid', 'Single'], ['double', 'Double']], /line-through/.test(cs.textDecorationLine) ? 'solid' : '')) +
      P.row('Letters', P.pick('fo_c', [['', 'Normal'], ['small-caps', 'Small caps'], ['uppercase', 'All caps'], ['lowercase', 'Lower case'], ['capitalize', 'Capitalise each word']], cs.fontVariantCaps === 'small-caps' ? 'small-caps' : cs.textTransform === 'none' ? '' : cs.textTransform)) +
      P.row('Character spacing', num('fo_l', parseFloat(cs.letterSpacing) || 0, .5), 'In pixels; below 0 is tighter') + P.row('Offset', num('fo_o', parseFloat(el.style.top && el.dataset.bo) || 0, 5), 'Percent; above 0 lifts the text, below 0 lowers it'),
      { ok: function (d) {
        var v = function (i) { return d.querySelector('#' + i).value; };
        P.change(function () {
          var u = v('fo_u'), s = v('fo_s'), st = el.style; st.textDecoration = '';
          if (u || s) { st.textDecorationLine = [u && 'underline', s && 'line-through'].filter(Boolean).join(' '); st.textDecorationStyle = u || s; if (u) { st.textDecorationColor = v('fo_uc'); st.textDecorationThickness = Math.max(1, +v('fo_ut') || 2) + 'px'; } }
          st.fontVariantCaps = v('fo_c') === 'small-caps' ? 'small-caps' : ''; st.textTransform = v('fo_c') && v('fo_c') !== 'small-caps' ? v('fo_c') : ''; st.letterSpacing = +v('fo_l') ? +v('fo_l') + 'px' : '';
          var o = +v('fo_o') || 0; el.dataset.bo = o; st.verticalAlign = o ? o + '%' : ''; if (!o) delete el.dataset.bo;
        }); d.close();
      } }, P.btn('ok', 'Apply', true) + P.btn('x', 'Cancel'));
  }, 'Home', 'Font');

  /* ---------- repeat (F4) ---------- */
  var last = null, NO = /undo|redo|repeat|save|open|export|print|present|new deck|agents|json|find/i;
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('#sf_rb .rb button, #sf_rb .g button, #sf_rb .gp button'); if (b && !b.classList.contains('more') && !NO.test(b.dataset.sfm || b.textContent)) last = { t: b.dataset.sfm || b.textContent.trim(), f: b.onclick }; }, true);
  P.cmd('sfp_repeat', 'Repeat', 'Do the last ribbon command again (F4)', function () { if (!last || !last.f) return P.say('Nothing to repeat yet'); last.f.call(this, new MouseEvent('click')); }, 'Home', 'Editing');
  addEventListener('keydown', function (e) { if (e.key === 'F4' && !e.altKey && !$('#pres').classList.contains('on') && !document.querySelector('dialog[open]')) { e.preventDefault(); $('#sfp_repeat').click(); } });

  /* ---------- clipboard pane ---------- */
  var clips = [];
  function keep(c) { if (!c.v || clips.length && clips[0].v === c.v) return; clips = [c].concat(clips.filter(function (x) { return x.v !== c.v; })).slice(0, 24); }
  function copied() { var s = getSelection(), t = String(s || '').trim(); if (t) return keep({ k: 'text', v: t }); if (typeof sel !== 'undefined' && sel && sel.isConnected && sel.classList.contains('fx')) { var c = sel.cloneNode(true); c.classList.remove('sel', 'sfm'); keep({ k: 'object', v: c.outerHTML, n: sel.dataset.shape || (sel.querySelector('img') ? 'Picture' : sel.querySelector('.chart') ? 'Chart' : sel.querySelector('table') ? 'Table' : sel.textContent.trim().slice(0, 60) || 'Shape') }); } }
  ['copy', 'cut'].forEach(function (n) { document.addEventListener(n, function (e) { if (!e.target.closest || !e.target.closest('dialog')) copied(); }, true); });
  addEventListener('keydown', function (e) { if ((e.metaKey || e.ctrlKey) && /^[cx]$/i.test(e.key) && !document.querySelector('dialog[open]')) copied(); }, true);
  P.cmd('sfp_clip', 'Clipboard', 'The last 24 things you copied in SlideBeta', function () {
    copied();
    P.dlg('sfp_clip_d', 'Clipboard', clips.length ? '<div class="sfp-list">' + clips.map(function (c, i) { return '<button type="button" data-a="p" data-i="' + i + '"><b>' + (c.k === 'text' ? 'Text' : 'Object') + '</b><span>' + esc((c.n || c.v).slice(0, 140)) + '</span></button>'; }).join('') + '</div>' : '<p class="sfd-dim">Nothing copied yet. Text and objects you copy appear here.</p>', { p: function (d, b) {
      var c = clips[+b.dataset.i]; d.close();
      if (c.k === 'object') { addfx(sfClean(c.v)); var n = P.slide().lastElementChild; n.removeAttribute('data-sfid'); n.style.left = (parseFloat(n.style.left) || 0) + 20 + 'px'; n.style.top = (parseFloat(n.style.top) || 0) + 20 + 'px'; commit(); }
      else addfx('<div class="fx" contenteditable="true" style="left:220px;top:200px;width:520px;font-size:26px;padding:10px">' + esc(c.v).replace(/\n/g, '<br>') + '</div>');
    }, z: function (d) { clips = []; d.close(); } }, clips.length ? P.btn('z', 'Clear all') : '');
  }, 'Home', 'Clipboard');

  /* ---------- dictate ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
  P.cmd('sfp_dictate', 'Dictate', 'Speak to type into the selected text. Your browser may send the sound to its speech service', function (b) {
    if (rec) { var r = rec; rec = null; r.stop(); return; }
    if (!SR) throw new Error('This browser has no speech recognition. Chrome, Edge and Safari do');
    var el = null; try { el = P.need(); } catch (e) {} el = el && (el.isContentEditable ? el : el.querySelector('[contenteditable]'));
    if (!el) { $('#atx').click(); el = sel; el.textContent = ''; }
    rec = new SR(); rec.continuous = true; rec.lang = navigator.language || 'en-US'; b.textContent = 'Dictating…';
    rec.onresult = function (e) { for (var i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal && el.isConnected) { el.append((el.textContent && !/\s$/.test(el.textContent) ? ' ' : '') + e.results[i][0].transcript.trim()); commit(); } };
    rec.onerror = function (e) { if (e.error !== 'no-speech') { P.say(e.error === 'not-allowed' ? 'Allow the microphone to dictate' : 'Dictation stopped: ' + e.error); rec = null; } };
    rec.onend = function () { if (rec) try { rec.start(); return; } catch (e) {} rec = null; b.textContent = 'Dictate'; sfRibbon.render(); };
    rec.start(); P.say('Listening. Press Dictate again to stop');
  }, 'Home', 'Voice');

  /* ---------- 3D models ---------- */
  /* A mesh is a Float32Array, nine numbers per triangle, fitted to a unit cube. */
  function fit(a) { var lo = [1e30, 1e30, 1e30], hi = [-1e30, -1e30, -1e30], i, k; for (i = 0; i < a.length; i++) { k = i % 3; if (a[i] < lo[k]) lo[k] = a[i]; if (a[i] > hi[k]) hi[k] = a[i]; } var s = 2 / (Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) || 1); for (i = 0; i < a.length; i++) { k = i % 3; a[i] = (a[i] - (lo[k] + hi[k]) / 2) * s; } return a; }
  function readStl(buf) {
    var dv = new DataView(buf), n = buf.byteLength > 84 ? dv.getUint32(80, true) : 0, o, i, j;
    if (84 + n * 50 === buf.byteLength) { o = new Float32Array(n * 9); for (i = 0; i < n; i++) for (j = 0; j < 9; j++) o[i * 9 + j] = dv.getFloat32(84 + i * 50 + 12 + j * 4, true); return zup(o); }
    var m = new TextDecoder().decode(buf).match(/vertex\s+\S+\s+\S+\s+\S+/g) || []; o = new Float32Array(m.length * 3); m.forEach(function (v, q) { v.trim().split(/\s+/).slice(1).forEach(function (x, w) { o[q * 3 + w] = +x; }); }); return zup(o);
  }
  function zup(o) { for (var i = 0; i < o.length; i += 3) { var y = o[i + 1]; o[i + 1] = o[i + 2]; o[i + 2] = -y; } return o; } // STL is z-up
  function readObj(t) { var V = [], o = []; t.split('\n').forEach(function (l) { var p = l.trim().split(/\s+/); if (p[0] === 'v') V.push([+p[1], +p[2], +p[3]]); else if (p[0] === 'f') { var f = p.slice(1).map(function (x) { var i = parseInt(x, 10); return V[i < 0 ? V.length + i : i - 1]; }); for (var k = 1; k + 1 < f.length; k++) if (f[0] && f[k] && f[k + 1]) o.push.apply(o, f[0].concat(f[k], f[k + 1])); } }); return new Float32Array(o); }
  function readGlb(buf) {
    var dv = new DataView(buf); if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('This is not a .glb file');
    var jl = dv.getUint32(12, true), G = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, jl))), bin = 20 + jl + 8, out = [];
    if ((G.extensionsRequired || []).length) throw new Error('This model uses compression SlideBeta cannot read (' + G.extensionsRequired.join(', ') + '). Export it without compression');
    var get = function (i) { var A = G.accessors[i], B = G.bufferViews[A.bufferView], T = { 5120: ['getInt8', 1], 5121: ['getUint8', 1], 5122: ['getInt16', 2], 5123: ['getUint16', 2], 5125: ['getUint32', 4], 5126: ['getFloat32', 4] }[A.componentType], c = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[A.type], st = B.byteStride || T[1] * c, o0 = bin + (B.byteOffset || 0) + (A.byteOffset || 0); return { n: A.count, at: function (r, k) { return dv[T[0]](o0 + r * st + k * T[1], true); } }; };
    var mul = function (a, b) { var o = []; for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
    var local = function (n) { if (n.matrix) return n.matrix; var t = n.translation || [0, 0, 0], q = n.rotation || [0, 0, 0, 1], s = n.scale || [1, 1, 1], x = q[0], y = q[1], z = q[2], w = q[3]; return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, t[0], t[1], t[2], 1]; };
    var walk = function (i, M) { var n = G.nodes[i]; M = mul(M, local(n)); if (n.mesh != null) G.meshes[n.mesh].primitives.forEach(function (p) { if (p.mode != null && p.mode !== 4) return; var v = get(p.attributes.POSITION), ix = p.indices != null ? get(p.indices) : null, c = ix ? ix.n : v.n; for (var k = 0; k < c - c % 3; k++) { var r = ix ? ix.at(k, 0) : k, x = v.at(r, 0), y = v.at(r, 1), z = v.at(r, 2); out.push(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]); } }); (n.children || []).forEach(function (c) { walk(c, M); }); };
    var I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], sc = G.scenes && G.scenes[G.scene || 0]; (sc ? sc.nodes : G.nodes.map(function (_, i) { return i; })).forEach(function (i) { walk(i, I); }); return new Float32Array(out);
  }
  function build(kind) {
    var o = [], quad = function (a, b, c, d) { o.push.apply(o, a.concat(b, c, a, c, d)); }, T = 2 * Math.PI, i, j, n = 40;
    if (kind === 'Cube') [[0, 1, 2], [1, 2, 0], [2, 0, 1]].forEach(function (x) { [-1, 1].forEach(function (s) { var p = function (u, v) { var r = []; r[x[0]] = s; r[x[1]] = u * s; r[x[2]] = v; return r; }; quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)); }); });
    else {
      var f = { Sphere: function (u, v) { var a = u * T, b = v * Math.PI; return [Math.cos(a) * Math.sin(b), Math.cos(b), -Math.sin(a) * Math.sin(b)]; }, Torus: function (u, v) { var a = u * T, b = -v * T, r = .7 + .3 * Math.cos(b); return [r * Math.cos(a), .3 * Math.sin(b), -r * Math.sin(a)]; }, Cylinder: function (u, v) { var a = u * T, r = v < .02 || v > .98 ? 0 : .65; return [r * Math.cos(a), v < .06 ? 1 : v > .94 ? -1 : 1 - 2 * (v - .06) / .88, -r * Math.sin(a)]; }, Cone: function (u, v) { var a = u * T, r = v > .98 ? 0 : Math.min(1, v / .92) * .8; return [r * Math.cos(a), v > .92 ? -1 : 1 - 2 * v / .92, -r * Math.sin(a)]; } }[kind];
      for (i = 0; i < n; i++) for (j = 0; j < 25; j++) quad(f(i / n, j / 25), f(i / n, (j + 1) / 25), f((i + 1) / n, (j + 1) / 25), f((i + 1) / n, j / 25));
    }
    return new Float32Array(o);
  }
  /* merges nearby points until the mesh is small enough to keep inside the slide */
  function simplify(a, max) { for (var g = 64; a.length / 9 > max && g > 5; g = Math.floor(g * .8)) { var o = [], q = function (v) { return Math.round(v * g) / g; }; for (var i = 0; i < a.length; i += 9) { var p = [].map.call(a.subarray(i, i + 9), q), s = function (x, y) { return p[x] === p[y] && p[x + 1] === p[y + 1] && p[x + 2] === p[y + 2]; }; if (!s(0, 3) && !s(3, 6) && !s(0, 6)) o.push.apply(o, p); } a = new Float32Array(o); } return a; }
  var pack = function (a) { var b = new Uint8Array(new Int16Array([].map.call(a, function (v) { return Math.round(Math.max(-1, Math.min(1, v)) * 32767); })).buffer), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); };
  var unpack = function (t) { var s = atob(t), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return Float32Array.from(new Int16Array(b.buffer), function (v) { return v / 32767; }); };
  /* depth-buffered software drawing: no WebGL needed, and the result can be exported */
  function draw(cv, mesh, o) {
    var S = cv.width, cx = cv.getContext('2d'), im = cx.createImageData(S, S), D = im.data, Z = new Float32Array(S * S).fill(-1e9), ca = Math.cos(o.ry), sa = Math.sin(o.ry), cb = Math.cos(o.rx), sb = Math.sin(o.rx), k = S * .3 * o.zoom, c = parseInt(o.color.slice(1), 16), R = c >> 16, G = c >> 8 & 255, B = c & 255, p = new Float32Array(9);
    for (var i = 0; i < mesh.length; i += 9) {
      for (var j = 0; j < 9; j += 3) { var x = mesh[i + j], y = mesh[i + j + 1], z = mesh[i + j + 2], x1 = x * ca + z * sa, z1 = z * ca - x * sa, y1 = y * cb - z1 * sb, z2 = z1 * cb + y * sb, w = 4.5 / (4.5 - z2); p[j] = S / 2 + x1 * k * w; p[j + 1] = S / 2 - y1 * k * w; p[j + 2] = z2; }
      var ax = p[3] - p[0], ay = p[4] - p[1], bx = p[6] - p[0], by = p[7] - p[1], A = ax * by - ay * bx; if (Math.abs(A) < 1e-6) continue;
      var nx = ay * k * (p[8] - p[2]) - k * (p[5] - p[2]) * by, ny = k * (p[5] - p[2]) * bx - ax * k * (p[8] - p[2]), nz = A, L = Math.hypot(nx, ny, nz) || 1; if (nz > 0) { nx = -nx; ny = -ny; nz = -nz; }
      var l = Math.max(0, (nx * .35 + ny * .55 - nz * .75) / L), sh = .32 + .68 * l, hi = Math.pow(l, 18) * 70, r = Math.min(255, R * sh + hi), g = Math.min(255, G * sh + hi), b = Math.min(255, B * sh + hi);
      var X0 = Math.max(0, Math.floor(Math.min(p[0], p[3], p[6]))), X1 = Math.min(S - 1, Math.ceil(Math.max(p[0], p[3], p[6]))), Y0 = Math.max(0, Math.floor(Math.min(p[1], p[4], p[7]))), Y1 = Math.min(S - 1, Math.ceil(Math.max(p[1], p[4], p[7])));
      for (var Yp = Y0; Yp <= Y1; Yp++) for (var Xp = X0; Xp <= X1; Xp++) { var qx = Xp + .5 - p[0], qy = Yp + .5 - p[1], u = (qx * by - qy * bx) / A, v = (ax * qy - ay * qx) / A; if (u < -.001 || v < -.001 || u + v > 1.001) continue; var d = p[2] + u * (p[5] - p[2]) + v * (p[8] - p[2]), m = Yp * S + Xp; if (d > Z[m]) { Z[m] = d; m *= 4; D[m] = r; D[m + 1] = g; D[m + 2] = b; D[m + 3] = 255; } }
    }
    cx.putImageData(im, 0, 0);
  }
  function shot3(mesh, o) { var big = document.createElement('canvas'), c = document.createElement('canvas'); big.width = big.height = 1280; c.width = c.height = 640; draw(big, mesh, o); var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, 640, 640); return c.toDataURL('image/png'); }
  function editor(mesh, o, done, name) {
    var d = P.dlg('sfp_3d', name || '3D model', '<canvas width="420" height="420" class="sfp-3d" tabindex="0" aria-label="Drag or use the arrow keys to turn the model"></canvas><p class="sfd-dim">Drag to turn. Scroll to zoom.</p>' + P.row('Colour', '<input type="color" value="' + o.color + '">') + P.row('View', P.pick('m3v', [['', 'Free'], ['0,0', 'Front'], ['0,3.1416', 'Back'], ['0,-1.5708', 'Left'], ['0,1.5708', 'Right'], ['1.5708,0', 'Top'], ['.5,.7', 'Above, to the side']])), { ok: function () { d.close(); done(o); } }, P.btn('ok', 'Place on slide', true) + P.btn('x', 'Cancel'));
    var cv = d.querySelector('canvas'), raf = 0, light = simplify(mesh, 12000), go = function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; draw(cv, light, o); }); }, g = null; go();
    cv.onpointerdown = function (e) { g = [e.clientX, e.clientY, o.rx, o.ry]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = function (e) { if (g) { o.ry = g[3] + (e.clientX - g[0]) / 110; o.rx = g[2] + (e.clientY - g[1]) / 110; go(); } }; cv.onpointerup = function () { g = null; };
    cv.onwheel = function (e) { e.preventDefault(); o.zoom = Math.max(.3, Math.min(3, o.zoom * Math.exp(-e.deltaY / 500))); go(); };
    cv.onkeydown = function (e) { var k = { ArrowLeft: ['ry', -.1], ArrowRight: ['ry', .1], ArrowUp: ['rx', -.1], ArrowDown: ['rx', .1] }[e.key]; if (k) { e.preventDefault(); o[k[0]] += k[1]; go(); } };
    d.querySelector('input[type=color]').oninput = function () { o.color = this.value; go(); }; d.querySelector('#m3v').onchange = function () { if (this.value) { var v = this.value.split(','); o.rx = +v[0]; o.ry = +v[1]; go(); } };
  }
  var attrs = function (el, mesh, o) { var s = simplify(mesh, 3600); el.dataset.m3 = pack(s); el.dataset.m3v = [o.rx, o.ry, o.zoom].map(function (v) { return v.toFixed(3); }).join(',') + ',' + o.color; el.querySelector('img').src = shot3(mesh, o); };
  function place(mesh, name) { editor(mesh, { rx: .45, ry: .6, zoom: 1, color: '#4f8ef7' }, function (o) { addfx('<div class="fx" data-m3="" data-nm="' + esc(name) + '" style="left:320px;top:110px;width:320px;height:320px"><img alt="3D model: ' + esc(name) + '" style="width:100%;height:100%;object-fit:contain;display:block"></div>'); attrs(sel, mesh, o); commit(); }, name); }
  P.cmd('sfp_3d_b', '3D model', 'Insert a .glb, .obj or .stl model, or a basic solid, and turn it any way', function () {
    P.dlg('sfp_3dm', '3D model', '<div class="sfp-list sfp-row">' + ['Cube', 'Sphere', 'Cylinder', 'Cone', 'Torus'].map(function (k) { return '<button type="button" data-a="k" data-k="' + k + '"><b>' + k + '</b></button>'; }).join('') + '</div><p class="sfd-dim">Files stay on this computer. Colours and textures inside the file are not shown.</p>', {
      k: function (d, b) { d.close(); place(build(b.dataset.k), b.dataset.k); },
      f: async function (d) { var f = await P.file('.glb,.obj,.stl'); if (!f) return; if (f.size > 60e6) throw new Error('That model is over 60 MB'); var m = await model(f); d.close(); place(m, f.name.replace(/\.[^.]+$/, '')); }
    }, P.btn('f', 'Choose a file…', true));
  }, 'Insert', 'Illustrations');
  async function model(f) { var m = /\.glb$/i.test(f.name) ? readGlb(await f.arrayBuffer()) : /\.obj$/i.test(f.name) ? readObj(await f.text()) : /\.stl$/i.test(f.name) ? readStl(await f.arrayBuffer()) : null; if (!m) throw new Error('Use a .glb, .obj or .stl file'); if (m.length < 9) throw new Error('No surfaces were found in that file'); return fit(m); }
  $('#frame').addEventListener('dblclick', function (e) { var el = e.target.closest('[data-m3]'); if (!el || !el.dataset.m3) return; e.preventDefault(); e.stopPropagation(); var v = (el.dataset.m3v || '').split(','), m = unpack(el.dataset.m3); editor(m, { rx: +v[0] || 0, ry: +v[1] || 0, zoom: +v[2] || 1, color: v[3] || '#4f8ef7' }, function (o) { P.change(function () { attrs(el, m, o); }); }, el.dataset.nm); }, true);

  /* ---------- screenshot ---------- */
  P.cmd('sfp_shot', 'Screenshot', 'Put a picture of another window or your screen on the slide', async function () {
    var url;
    if (window.sfNative && sfNative.screenshot) { url = await sfNative.screenshot(); if (!url) return; }
    else {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) throw new Error('This browser cannot take screenshots. Copy one and paste it on the slide instead');
      var st; try { st = await navigator.mediaDevices.getDisplayMedia({ video: true }); } catch (e) { return; }
      var v = document.createElement('video'); v.muted = true; v.srcObject = st; await v.play(); await new Promise(function (r) { setTimeout(r, 350); });
      var c = document.createElement('canvas'), k = Math.min(1, 1920 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); st.getTracks().forEach(function (t) { t.stop(); }); url = c.toDataURL('image/jpeg', .9);
    }
    var im = new Image(); im.src = url; await im.decode(); var w = Math.min(640, im.width), h = Math.round(w * im.height / im.width); if (h > 440) { w = Math.round(w * 440 / h); h = 440; }
    addfx('<div class="fx" style="left:' + Math.round((SFW - w) / 2) + 'px;top:' + Math.round((SFH - h) / 2) + 'px;width:' + w + 'px;height:' + h + 'px"><img src="' + url + '" alt="Screenshot" style="width:100%;height:100%;object-fit:contain;display:block"></div>');
  }, 'Insert', 'Images');

  /* ---------- slide zoom and section zoom ---------- */
  var zid = function (s) { return s.zid || (s.zid = 'z' + Math.random().toString(36).slice(2, 9)); };
  async function zoomIn(items) {
    try { _fc(); } catch (e) {}
    var n = items.length, cols = Math.min(4, Math.ceil(Math.sqrt(n))), w = Math.round((SFW - 120 - (cols - 1) * 18) / Math.max(cols, 2)), h = Math.round(w * SFH / SFW), rows = Math.ceil(n / cols), x0 = (SFW - cols * w - (cols - 1) * 18) / 2, y0 = Math.max(20, (SFH - rows * (h + 18)) / 2), html = '';
    for (var i = 0; i < n; i++) { var s = deck.slides[items[i].from], src = await sfZoom.api.thumb(s); html += '<div class="fx" data-zm="' + zid(s) + '" data-zend="' + zid(deck.slides[items[i].to]) + '" data-goto="' + (items[i].from + 1) + '" data-go="' + (items[i].from + 1) + '" data-nm="Zoom: ' + esc(items[i].name) + '" style="left:' + Math.round(x0 + i % cols * (w + 18)) + 'px;top:' + Math.round(y0 + Math.floor(i / cols) * (h + 18)) + 'px;width:' + w + 'px;height:' + h + 'px"><img src="' + (src || '') + '" alt="Go to ' + esc(items[i].name) + '" style="width:100%;height:100%;object-fit:cover;display:block;border-radius:6px;box-shadow:0 2px 12px #0004"></div>'; }
    P.change(function () { P.slide().insertAdjacentHTML('beforeend', html); }); render(); P.say(n + (n > 1 ? ' zooms' : ' zoom') + ' added. In the show, click one to zoom in; it returns here afterwards');
  }
  function chooser(title, list) { P.dlg('sfp_zoom', title, '<div class="sfp-list">' + list.map(function (x, i) { return '<label><input type="checkbox" value="' + i + '"> <b>' + (x.from + 1) + (x.to > x.from ? '–' + (x.to + 1) : '') + '</b> <span>' + esc(x.name) + '</span></label>'; }).join('') + '</div>', { ok: function (d) { var c = [].map.call(d.querySelectorAll('input:checked'), function (b) { return list[+b.value]; }); if (!c.length) return P.say('Tick at least one'); d.close(); return zoomIn(c); } }, P.btn('ok', 'Insert', true) + P.btn('x', 'Cancel')); }
  P.cmd('sfp_zslide', 'Slide zoom', 'Clickable pictures of slides: the show zooms into one and comes back', function () { var L = deck.slides.map(function (s, i) { return { from: i, to: i, name: P.title(s) }; }).filter(function (x) { return x.from !== cur; }); if (!L.length) throw new Error('Add another slide first'); chooser('Slide zoom', L); }, 'Insert', 'Links');
  P.cmd('sfp_zsec', 'Section zoom', 'Clickable pictures of sections: the show plays the section and comes back', function () { var L = sfSections.list().map(function (s) { return { from: s.from, to: s.to, name: s.n }; }); if (!L.length) throw new Error('Add sections first (right-click a slide in the list)'); chooser('Section zoom', L); }, 'Insert', 'Links');

  window.sfShapes = { list: SH, set: setShape, add: addShape, more: sfShapeKit.more };
  window.sf3D = { read: model, build: build, place: place, pack: pack, unpack: unpack, simplify: simplify, draw: draw, attrs: attrs };
})();
