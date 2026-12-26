/* PDF in one step: each slide is drawn exactly as on screen, with invisible text on top so the PDF can be searched, selected and read aloud.
   window.sfPdf.build(slides?) returns a Blob; window.sfPdf.save() downloads it. */
(function () {
  'use strict';
  var K = .75, enc = new TextEncoder(); // canvas px -> points
  /* PDF built-in fonts only know Windows-1252, so the text layer is written in UTF-16 with a font that carries no glyphs */
  var hex = function (s) { var o = ''; for (var i = 0; i < s.length; i++) o += s.charCodeAt(i).toString(16).padStart(4, '0'); return o; };
  var str = function (s) { return '<FEFF' + hex(s) + '>'; };
  async function build(only, progress) {
    try { _fc(); } catch (e) {}
    var all = deck.slides.map(function (s, i) { return i; }), L = only || all.filter(function (i) { return !deck.slides[i].hide; });
    if (!L.length) L = all;
    var W = SFW * K, H = SFH * K, parts = [], at = 0, xref = [], put = function (x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); at += b.length; };
    var obj = function (n, body, data) { xref[n] = at; put(n + ' 0 obj\n' + body); if (data) { put('\nstream\n'); put(data); put('\nendstream'); } put('\nendobj\n'); };
    put('%PDF-1.7\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    var FIRST = 9, page = function (k) { return FIRST + k * 3; };
    obj(1, '<</Type/Catalog/Pages 2 0 R/MarkInfo<</Marked false>>/ViewerPreferences<</DisplayDocTitle true>>/PageMode/UseNone/Outlines ' + (FIRST + L.length * 3) + ' 0 R>>');
    obj(2, '<</Type/Pages/Count ' + L.length + '/Kids[' + L.map(function (_, k) { return page(k) + ' 0 R'; }).join(' ') + ']>>');
    obj(3, '<</Title' + str(deck.name || 'Presentation') + '/Producer(SlideBeta)>>');
    obj(4, '<</Type/Font/Subtype/Type0/BaseFont/Invisible/Encoding/Identity-H/DescendantFonts[5 0 R]/ToUnicode 7 0 R>>');
    obj(5, '<</Type/Font/Subtype/CIDFontType2/BaseFont/Invisible/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor 6 0 R/DW 500>>');
    obj(6, '<</Type/FontDescriptor/FontName/Invisible/Flags 4/FontBBox[0 -200 1000 800]/ItalicAngle 0/Ascent 800/Descent -200/CapHeight 700/StemV 80>>');
    var cm = enc.encode('/CIDInit/ProcSet findresource begin 12 dict begin begincmap/CIDSystemInfo<</Registry(Adobe)/Ordering(UCS)/Supplement 0>>def/CMapName/Adobe-Identity-UCS def/CMapType 2 def\n1 begincodespacerange<0000><FFFF>endcodespacerange\n100 beginbfrange\n' + Array.from({ length: 100 }, function (_, i) { return i; }).map(function (i) { var h = i.toString(16).padStart(2, '0'); return '<' + h + '00><' + h + 'FF><' + h + '00>'; }).join('\n') + '\nendbfrange\n100 beginbfrange\n' + Array.from({ length: 100 }, function (_, i) { var h = (i + 100).toString(16).padStart(2, '0'); return '<' + h + '00><' + h + 'FF><' + h + '00>'; }).join('\n') + '\nendbfrange\n56 beginbfrange\n' + Array.from({ length: 56 }, function (_, i) { var h = (i + 200).toString(16).padStart(2, '0'); return '<' + h + '00><' + h + 'FF><' + h + '00>'; }).join('\n') + '\nendbfrange\nendcmap CMapName currentdict/CMap defineresource pop end end');
    obj(7, '<</Length ' + cm.length + '>>', cm);
    obj(8, '<</Type/ExtGState/ca 1>>');
    var titles = [];
    for (var k = 0; k < L.length; k++) {
      if (progress) progress(k + 1, L.length);
      var i = L[k], sl = deck.slides[i], r = await sfShot(sl.h, sl.th, i, true, true), p = page(k), t = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /I Do Q\nBT 3 Tr\n';
      r.items.forEach(function (o) {
        var lines = o.P.map(function (q) { return q.map(function (x) { return x.t; }).join('').trim(); }).filter(Boolean), step = lines.length ? o.h / lines.length : 0;
        lines.forEach(function (s, n) { var fs = Math.max(4, o.fs * K), natural = s.length * fs * .5, room = Math.max(8, o.w * K); t += '/F ' + fs.toFixed(1) + ' Tf ' + Math.min(160, Math.max(20, room / natural * 100)).toFixed(0) + ' Tz 1 0 0 1 ' + (o.x * K).toFixed(1) + ' ' + (H - (o.y + n * step + Math.min(step || o.fs, o.fs * 1.2)) * K).toFixed(1) + ' Tm <' + hex(s) + '> Tj\n'; });
      });
      t = enc.encode(t + 'ET');
      var h = /<h[1-3]\b[^>]*>([\s\S]*?)<\/h[1-3]>/i.exec(sl.h), d = document.createElement('template'); d.innerHTML = h ? h[1] : ''; titles.push(d.content.textContent.trim().slice(0, 100) || 'Slide ' + (i + 1));
      obj(p, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 ' + W + ' ' + H + ']/Resources<</Font<</F 4 0 R>>/XObject<</I ' + (p + 1) + ' 0 R>>>>/Contents ' + (p + 2) + ' 0 R>>');
      obj(p + 1, '<</Type/XObject/Subtype/Image/Width ' + SFW * 2 + '/Height ' + SFH * 2 + '/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ' + r.png.length + '>>', r.png);
      obj(p + 2, '<</Length ' + t.length + '>>', t);
    }
    var o0 = FIRST + L.length * 3;
    obj(o0, '<</Type/Outlines/First ' + (o0 + 1) + ' 0 R/Last ' + (o0 + L.length) + ' 0 R/Count ' + L.length + '>>');
    titles.forEach(function (t, k) { obj(o0 + 1 + k, '<</Title' + str(t) + '/Parent ' + o0 + ' 0 R/Dest[' + page(k) + ' 0 R/Fit]' + (k ? '/Prev ' + (o0 + k) + ' 0 R' : '') + (k < L.length - 1 ? '/Next ' + (o0 + 2 + k) + ' 0 R' : '') + '>>'); });
    var n = o0 + 1 + L.length, x = at;
    put('xref\n0 ' + n + '\n0000000000 65535 f \n' + xref.slice(1).map(function (v) { return String(v).padStart(10, '0') + ' 00000 n \n'; }).join('') + 'trailer<</Size ' + n + '/Root 1 0 R/Info 3 0 R>>\nstartxref\n' + x + '\n%%EOF');
    return new Blob(parts, { type: 'application/pdf' });
  }
  async function save() {
    var b = document.getElementById('sf_pdf_direct'), say = window.sfToast || function () {};
    if (b) b.disabled = true;
    try {
      var blob = await build(null, function (k, n) { if (n > 3) say('Making the PDF: slide ' + k + ' of ' + n); }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = (typeof sfSafeName === 'function' ? sfSafeName(deck.name) : 'presentation') + '.pdf'; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 8000); say('PDF saved');
    } catch (e) { alert('Could not make the PDF: ' + (e && e.message || e)); } finally { if (b) b.disabled = false; }
  }
  window.sfPdf = { build: build, save: save };
  var pr = document.getElementById('pdf');
  if (pr) {
    pr.textContent = 'Print';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.id = 'sf_pdf_direct'; b.textContent = 'PDF (.pdf)'; b.title = 'Save a PDF that looks exactly like the slides, with searchable text'; b.onclick = save; pr.before(b);
    try { var g = sfRibbon.tabs.File.find(function (x) { return x[0] === 'Export'; }); g[1].splice(1, 1, '#sf_pdf_direct', '#pdf'); } catch (e) {}
  }
})();
