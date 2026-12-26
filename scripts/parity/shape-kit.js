/* Every shape the app can draw: outlines in a 100 x 100 box, by the name shown in the gallery.
   Runs in the editor (window.sfShapeKit) and in the MCP server, so an agent draws exactly the same shapes. */
(function (root) {
  'use strict';
  var ring = function (n, r, a0) { var o = []; for (var i = 0; i < n; i++) { var a = (a0 == null ? -90 : a0) * Math.PI / 180 + i * 2 * Math.PI / n, k = typeof r === 'function' ? r(i) : r; o.push((50 + k * Math.cos(a)).toFixed(1) + ',' + (50 + k * Math.sin(a)).toFixed(1)); } return 'M' + o.join('L') + 'Z'; };
  var star = function (n, inner) { return ring(n * 2, function (i) { return i % 2 ? inner : 50; }); };
  var pts = function (s) { return 'M' + s.split(' ').join('L') + 'Z'; };
  var SH = {
    Rectangle: 'M0,0H100V100H0Z', 'Rounded rectangle': 'M14,0H86Q100,0 100,14V86Q100,100 86,100H14Q0,100 0,86V14Q0,0 14,0Z', Oval: 'M50,0A50,50 0 1 1 49.9,0Z',
    'Snipped corner': pts('0,0 80,0 100,20 100,100 0,100'), 'Snipped corners': pts('18,0 82,0 100,18 100,82 82,100 18,100 0,82 0,18'), 'One round corner': 'M0,0H70Q100,0 100,30V100H0Z',
    Heptagon: ring(7, 50), Octagon: ring(8, 52, -67.5), Decagon: ring(10, 50), Dodecagon: ring(12, 50),
    '4-point star': star(4, 19), '6-point star': star(6, 29), '8-point star': star(8, 36), '12-point star': star(12, 40), '16-point star': star(16, 42), Explosion: ring(22, function (i) { return i % 2 ? 28 + (i * 7) % 9 : 42 + (i * 5) % 9; }),
    'Left arrow': pts('0,50 40,10 40,35 100,35 100,65 40,65 40,90'), 'Up arrow': pts('50,0 90,40 65,40 65,100 35,100 35,40 10,40'), 'Down arrow': pts('50,100 90,60 65,60 65,0 35,0 35,60 10,60'),
    'Left-right arrow': pts('0,50 25,15 25,35 75,35 75,15 100,50 75,85 75,65 25,65 25,85'), 'Up-down arrow': pts('50,0 85,25 65,25 65,75 85,75 50,100 15,75 35,75 35,25 15,25'), 'Four-way arrow': pts('50,0 66,20 57,20 57,43 80,43 80,34 100,50 80,66 80,57 57,57 57,80 66,80 50,100 34,80 43,80 43,57 20,57 20,66 0,50 20,34 20,43 43,43 43,20 34,20'),
    'Notched arrow': pts('0,30 60,30 60,8 100,50 60,92 60,70 0,70 14,50'), 'Pentagon arrow': pts('0,0 70,0 100,50 70,100 0,100'), 'Bent arrow': 'M0,100V45Q0,25 22,25H66V6L100,37L66,68V50H26V100Z',
    Heart: 'M50,96C18,68 0,52 0,28C0,8 14,0 27,0C38,0 46,6 50,15C54,6 62,0 73,0C86,0 100,8 100,28C100,52 82,68 50,96Z', Cloud: 'M25,88C8,88 0,76 2,63C-2,48 10,38 20,40C22,20 42,10 56,20C68,10 88,18 88,38C102,44 102,68 90,74C90,88 76,92 68,86C56,96 38,98 25,88Z',
    Teardrop: 'M50,0H100V50A50,50 0 1 1 50,0Z', Moon: 'M70,0A50,50 0 1 0 70,100A62,62 0 0 1 70,0Z', Lightning: pts('42,0 72,32 58,36 88,62 72,66 100,100 46,72 60,66 28,48 46,42 0,14'), Sun: ring(24, function (i) { return [50, 50, 34][i % 3]; }),
    Cross: pts('33,0 67,0 67,33 100,33 100,67 67,67 67,100 33,100 33,67 0,67 0,33 33,33'), 'L-shape': pts('0,0 40,0 40,60 100,60 100,100 0,100'), 'Diagonal stripe': pts('0,60 60,0 100,0 0,100'), 'Half frame': pts('0,0 100,0 78,22 22,22 22,78 0,100'), 'Pie shape': 'M50,50V0A50,50 0 1 0 100,50Z', Chord: 'M15,15A50,50 0 1 0 85,85Z',
    'Speech bubble': 'M10,0H90Q100,0 100,10V60Q100,70 90,70H44L22,100L26,70H10Q0,70 0,60V10Q0,0 10,0Z', 'Oval bubble': 'M50,0C78,0 100,16 100,38C100,60 78,76 50,76C44,76 38,75 33,74L14,100L18,68C6,61 0,50 0,38C0,16 22,0 50,0Z',
    'Flow: document': 'M0,0H100V84C70,70 40,110 0,90Z', 'Flow: data': pts('20,0 100,0 80,100 0,100'), 'Flow: terminator': 'M22,0H78Q100,0 100,50Q100,100 78,100H22Q0,100 0,50Q0,0 22,0Z', 'Flow: preparation': pts('18,0 82,0 100,50 82,100 18,100 0,50'), 'Flow: manual input': pts('0,22 100,0 100,100 0,100'), 'Flow: delay': 'M0,0H50A50,50 0 0 1 50,100H0Z', 'Flow: stored data': 'M16,0H100Q84,50 100,100H16Q0,100 0,50Q0,0 16,0Z', 'Flow: off-page': pts('0,0 100,0 100,72 50,100 0,72'),
    Ribbon: pts('0,20 22,20 22,0 78,0 78,20 100,20 88,50 100,80 78,80 78,100 22,100 22,80 0,80 12,50'), Wave: 'M0,16C32,-14 66,42 100,12V84C66,114 32,58 0,88Z'
  };
  var BASIC = {Triangle:'50,0 100,100 0,100','Right triangle':'0,0 100,100 0,100',Diamond:'50,0 100,50 50,100 0,50',Pentagon:'50,0 100,38 82,100 18,100 0,38',Hexagon:'25,0 75,0 100,50 75,100 25,100 0,50',Trapezoid:'20,0 80,0 100,100 0,100',Parallelogram:'20,0 100,0 80,100 0,100',Star:'50,0 61,35 98,35 68,57 79,91 50,70 21,91 32,57 2,35 39,35',Arrow:'0,35 60,35 60,10 100,50 60,90 60,65 0,65',Chevron:'0,0 60,0 100,50 60,100 0,100 40,50',Plus:'35,0 65,0 65,35 100,35 100,65 65,65 65,100 35,100 35,65 0,65 0,35 35,35'};
  Object.keys(BASIC).forEach(function (k) { if (!SH[k]) SH[k] = pts(BASIC[k]); });
  /* shapes drawn by preset-shapes.js are kept by their PowerPoint name and drawn for the size they get */
  var MORE = {}, draw = null, outline = function (k) { return SH[k][0] === '<' ? (/ d="([^"]*)"/.exec(SH[k]) || [])[1] : SH[k]; };
  function body(k, w, h) {
    if (!MORE[k]) return '<path d="' + SH[k] + '" fill="currentColor"/>'; var s = draw(MORE[k], w || 220, h || 200), open = /^<path[^>]*data-ns="1"[^>]*\/><path[^>]*fill="none"[^>]*\/>$/.test(s); if (open) s = s.slice(s.indexOf('/>') + 2);
    return s.replace(/ data-ns="1"/g, '').replace(/fill="none"/g, 'fill="none" stroke="' + (open || /callout/.test(k) ? 'currentColor" stroke-width="4"' : '#000" stroke-opacity=".45" stroke-width="2"') + ' vector-effect="non-scaling-stroke"');
  }
  var shapeSvg = function (k, w, h) { return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%;display:block;pointer-events:none;overflow:visible">' + body(k, w, h) + '</svg>'; };
  root.sfShapeKit = { list: SH, basic: BASIC, svg: shapeSvg, body: body, outline: outline, more: function (G, f) { draw = f; Object.keys(G).forEach(function (k) { if (SH[k]) return; MORE[k] = G[k]; SH[k] = f(G[k], 220, 200); }); } };
})(typeof window !== 'undefined' ? window : globalThis);
