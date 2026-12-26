/* Import text from Word, PDF, text and Markdown files and turn it into editable slides. Files are read on this device. */
(() => {
  try {
    if (window.sfDocIngest) return;
    const q = (s, r) => (r || document).querySelector(s);
    const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const toast = (m) => { try { if (window.sfToast) return window.sfToast(m); const st = q('#stat'); if (st) st.textContent = m; } catch (_) {} };

    // ---- 1. LOCAL DOCX EXTRACTOR ----
    async function extractDocxText(arrayBuffer) {
      if (!window.sfOfficeInterop || !sfOfficeInterop.safeUnzip) throw new Error('ZIP reader unavailable');
      const z = await sfOfficeInterop.safeUnzip(arrayBuffer);
      const xmlStr = await z.getText('word/document.xml');
      if (!xmlStr) throw new Error('Invalid .docx file: missing word/document.xml');
      const doc = new DOMParser().parseFromString(xmlStr, 'application/xml');
      const all = (n, l) => [].filter.call(n.getElementsByTagName('*'), (x) => x.localName === l);
      const paragraphs = [];
      const sections = [];
      let curSec = null;
      all(doc, 'p').forEach((p) => {
        const text = all(p, 't').map((t) => t.textContent).join('').replace(/\s+/g, ' ').trim();
        if (!text) return;
        const pStyle = all(p, 'pStyle')[0];
        const sty = (pStyle && pStyle.getAttribute('w:val')) || (pStyle && pStyle.getAttribute('val')) || '';
        const isHead = /heading\s*[1-3]|title/i.test(sty);
        paragraphs.push({ text, heading: isHead });
        if (isHead || !curSec) {
          curSec = { title: isHead ? text : 'Overview', points: isHead ? [] : [text] };
          sections.push(curSec);
        } else {
          curSec.points.push(text);
        }
      });
      const fullText = paragraphs.map((p) => p.text).join('\n');
      const words = (fullText.match(/\S+/g) || []).length;
      return {
        kind: 'docx',
        title: (paragraphs.find((p) => p.heading) || paragraphs[0] || {}).text || 'Imported Document',
        sections,
        paragraphs: paragraphs.map((p) => p.text),
        wordCount: words,
        pages: Math.max(1, Math.ceil(words / 250)),
        fullText,
        scannedOrEmpty: words === 0
      };
    }

    // ---- 2. LOCAL PDF TEXT EXTRACTOR (Uncompressed + FlateDecode DecompressionStream) ----
    async function inflatePdfStream(u8) {
      for (const fmt of ['deflate', 'deflate-raw']) {
        try {
          if (typeof DecompressionStream !== 'function') break;
          const ab = await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream(fmt))).arrayBuffer();
          return new Uint8Array(ab);
        } catch (_) {}
      }
      return u8;
    }

    function decodePdfString(raw) {
      return raw
        .replace(/\\n/g, '\n').replace(/\\r/g, ' ').replace(/\\t/g, ' ')
        .replace(/\\\(/g, '(').replace(/\\\)/g, ')').replace(/\\\\/g, '\\')
        .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
    }

    function extractTextOps(streamLatin1) {
      const out = [];
      const btRe = /BT([\s\S]*?)ET/g;
      let bm;
      const pushLine = (s) => {
        const clean = s.replace(/\s+/g, ' ').trim();
        if (clean) out.push(clean);
      };
      while ((bm = btRe.exec(streamLatin1)) !== null) {
        const blk = bm[1];
        const parts = [];
        // Match literal strings (...) followed by Tj or inside [...] TJ
        const litRe = /\(((?:\\.|[^\\()])*)\)/g;
        let lm;
        while ((lm = litRe.exec(blk)) !== null) {
          parts.push(decodePdfString(lm[1]));
        }
        if (parts.length) pushLine(parts.join(' '));
      }
      return out;
    }

    async function extractPdfText(arrayBuffer) {
      const u8 = new Uint8Array(arrayBuffer);
      const latin1 = new TextDecoder('latin1').decode(u8);
      if (!/^%PDF-/i.test(latin1.slice(0, 16))) throw new Error('Not a valid %PDF header.');
      const streamRe = /(<<[\s\S]*?>>)\s*stream\r?\n/g;
      let m;
      const chunks = [];
      let streamCount = 0;
      while ((m = streamRe.exec(latin1)) !== null) {
        streamCount++;
        const dict = m[1];
        const startIdx = streamRe.lastIndex;
        const endIdx = latin1.indexOf('endstream', startIdx);
        if (endIdx < 0) break;
        let rawSlice = u8.subarray(startIdx, endIdx);
        // Trim trailing CR/LF before endstream
        while (rawSlice.length && (rawSlice[rawSlice.length - 1] === 10 || rawSlice[rawSlice.length - 1] === 13)) {
          rawSlice = rawSlice.subarray(0, rawSlice.length - 1);
        }
        const isFlate = /\/FlateDecode\b/i.test(dict);
        const decodedBytes = isFlate ? await inflatePdfStream(rawSlice) : rawSlice;
        const txt = new TextDecoder('latin1').decode(decodedBytes);
        const ops = extractTextOps(txt);
        if (ops.length) chunks.push(...ops);
        streamRe.lastIndex = endIdx + 9;
      }
      const lines = chunks.map((s) => s.replace(/[^\x20-\x7E\u00A0-\uFFFF]/g, ' ').replace(/\s+/g, ' ').trim()).filter((s) => s.length > 1);
      const fullText = lines.join('\n');
      const words = (fullText.match(/\S+/g) || []).length;
      const sections = [];
      const chunkSz = Math.max(2, Math.ceil(lines.length / Math.min(8, Math.max(1, Math.ceil(lines.length / 4)))));
      for (let i = 0; i < lines.length; i += chunkSz) {
        const grp = lines.slice(i, i + chunkSz);
        sections.push({ title: grp[0].slice(0, 64), points: grp.slice(1).length ? grp.slice(1) : [grp[0]] });
      }
      return {
        kind: 'pdf',
        title: (lines[0] || 'Imported PDF Document').slice(0, 64),
        sections,
        paragraphs: lines,
        wordCount: words,
        pages: Math.max(1, (latin1.match(/\/Type\s*\/Page\b/g) || []).length || 1),
        fullText,
        scannedOrEmpty: words === 0
      };
    }

    function parsePlainTextDoc(text, title) {
      const lines = String(text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const sections = [];
      let curSec = null;
      lines.forEach((l) => {
        const isH = /^#{1,3}\s+/.test(l) || (l.length < 60 && !/[.,;]$/.test(l) && /^[A-Z0-9]/.test(l) && (!curSec || curSec.points.length >= 3));
        const clean = l.replace(/^#{1,3}\s+/, '').replace(/^[-*•]\s+/, '');
        if (isH) {
          curSec = { title: clean, points: [] };
          sections.push(curSec);
        } else {
          if (!curSec) { curSec = { title: title || 'Overview', points: [] }; sections.push(curSec); }
          curSec.points.push(clean);
        }
      });
      const words = (lines.join(' ').match(/\S+/g) || []).length;
      return { kind: 'text', title: title || (sections[0] && sections[0].title) || 'Document Brief', sections, paragraphs: lines, wordCount: words, pages: 1, fullText: lines.join('\n'), scannedOrEmpty: words === 0 };
    }

    function buildSlidesFromDoc(docInfo, targetSlides) {
      const limit = Math.max(2, Math.min(20, +targetSlides || 6));
      const secs = (docInfo.sections || []).slice(0, Math.max(1, limit - 1));
      const built = [];
      // Cover slide
      built.push({
        h: `<div class="fx" style="left:70px;top:150px;width:820px"><h1 contenteditable="true" style="font-size:44px;margin:0 0 14px">${esc(docInfo.title || 'Presentation')}</h1><p contenteditable="true" style="font-size:20px;opacity:.78">${docInfo.wordCount} words · ${docInfo.pages} source page(s)</p></div>`,
        n: `Opening slide generated from ${docInfo.kind.toUpperCase()} source (${docInfo.wordCount} words).`
      });
      // Section slides
      secs.forEach((sec) => {
        const pts = (sec.points || []).slice(0, 5).map((p) => `<li contenteditable="true" style="margin:6px 0">${esc(p.slice(0, 180))}</li>`).join('');
        built.push({
          h: `<div class="fx" style="left:60px;top:44px;width:840px"><h2 contenteditable="true" style="font-size:32px;margin:0">${esc(sec.title.slice(0, 80))}</h2></div>` +
            `<div class="fx" style="left:60px;top:126px;width:840px"><ul style="font-size:21px;line-height:1.45">${pts || `<li contenteditable="true">${esc(sec.title)}</li>`}</ul></div>`,
          n: (sec.points || []).join(' ')
        });
      });
      try { if (typeof hpush === 'function') hpush(); } catch (_) {}
      deck.slides.splice(cur + 1, 0, ...built);
      if (deck.name === 'Untitled presentation') deck.name = (docInfo.title || 'Document Deck').slice(0, 50);
      if (window.sfDoc && sfDoc.ensureIds) sfDoc.ensureIds(deck);
      go(cur + 1);
      save();
      toast(`Generated ${built.length} editable slide(s) from ${docInfo.kind.toUpperCase()}`);
      return built.length;
    }

    // ---- 3. IMPORT WINDOW ----
    let ingDlg = null;
    function openIngestDialog() {
      if (!ingDlg) {
        ingDlg = document.createElement('dialog');
        ingDlg.id = 'sf_ingest_dlg';
        ingDlg.style.cssText = 'width:min(760px,95vw);max-height:88vh;padding:16px;border-radius:14px;border:1px solid var(--ul,#8885);background:var(--panel,#111827);color:inherit;overflow:auto';
        document.body.appendChild(ingDlg);
      }
      let currentDoc = null;
      ingDlg.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--ul,#8883);padding-bottom:8px;margin-bottom:10px">' +
        '<b>Slides from a document</b>' +
        '<button type="button" class="btn" id="sfi_x">Close</button></div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px">' +
        '<button type="button" class="btn p" id="sfi_pick">Choose .pdf / .docx / .txt…</button>' +
        '<input type="file" id="sfi_file" accept=".pdf,.docx,.txt,.md" hidden>' +
        '<label style="font-size:12.5px">Slides: <input type="number" id="sfi_n" value="6" min="2" max="20" style="width:52px"></label>' +
                '</div>' +
        '<textarea id="sfi_txt" rows="7" placeholder="Or paste text here. Start a slide title with #." style="width:100%;box-sizing:border-box;border:1px solid var(--ul,#8885);border-radius:8px;padding:8px;background:var(--ui,#1f2937);color:inherit"></textarea>' +
        '<div id="sfi_meta" style="font-size:12px;margin:8px 0;opacity:.85">Files are read on this device and are not uploaded.</div>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end">' +
        '<button type="button" class="btn p" id="sfi_build">Make slides</button>' +
        '</div>';

      const fIn = q('#sfi_file', ingDlg), ta = q('#sfi_txt', ingDlg), meta = q('#sfi_meta', ingDlg);
      ta.addEventListener('keydown', (e) => e.stopPropagation());
      q('#sfi_pick', ingDlg).onclick = () => fIn.click();
      q('#sfi_x', ingDlg).onclick = () => ingDlg.close();
      fIn.onchange = async () => {
        const f = fIn.files && fIn.files[0];
        if (!f) return;
        fIn.value = '';
        meta.textContent = 'Extracting text locally…';
        try {
          if (/\.docx$/i.test(f.name)) currentDoc = await extractDocxText(await f.arrayBuffer());
          else if (/\.pdf$/i.test(f.name)) currentDoc = await extractPdfText(await f.arrayBuffer());
          else currentDoc = parsePlainTextDoc(await f.text(), f.name.replace(/\.[^.]+$/, ''));
          ta.value = currentDoc.fullText;
          meta.textContent = currentDoc.scannedOrEmpty
            ? 'No embedded text stream found (PDF may be image/scanned). Paste key text above.'
            : `Extracted ${currentDoc.wordCount} words across ${currentDoc.sections.length} section(s) from ${f.name}.`;
        } catch (err) {
          meta.textContent = 'Extraction error: ' + err.message;
        }
      };
      q('#sfi_build', ingDlg).onclick = () => {
        const info = (currentDoc && ta.value === currentDoc.fullText) ? currentDoc : parsePlainTextDoc(ta.value, 'Imported text');
        if (!info.paragraphs.length) { meta.textContent = 'Choose a document or paste text first.'; return; }
        buildSlidesFromDoc(info, +q('#sfi_n', ingDlg).value || 6);
        ingDlg.close();
      };
      if (!ingDlg.open) ingDlg.showModal();
    }

    // Wire button cleanly into #tools + Ribbon Insert -> Slides
    const tools = q('#tools');
    if (tools && !q('#sfi_btn')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.id = 'sfi_btn';
      b.textContent = 'From document';
      b.title = 'Turn a Word, PDF, text or Markdown file into slides';
      b.onclick = openIngestDialog;
      tools.appendChild(b);
    }
    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs) {
        const ig = rb.tabs.Insert && rb.tabs.Insert.find((g) => g[0] === 'Slides');
        if (ig && ig[1].indexOf('#sfi_btn') < 0) ig[1].push('#sfi_btn');
        rb.render && rb.render();
      }
    } catch (_) {}

    window.sfDocIngest = {
      extractDocxText,
      extractPdfText,
      parsePlainTextDoc,
      buildSlidesFromDoc,
      openDialog: openIngestDialog
    };
  } catch (err) {
    console.warn('sfDocIngest init:', err);
  }
})();
