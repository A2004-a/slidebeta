;
/* Milestone 6: Table Drag Resize & Cell Clipboard, Outline/Reading/Notes Page Views, Precision X/Y/W/H Bar, Grammar Checker, Document Inspector & Multi-Tab Live Collab Sync */
(() => {
  try {
    if (window.sfViewsPro) return;
    const q = (s, r) => (r || document).querySelector(s);
    const qa = (s, r) => [].slice.call((r || document).querySelectorAll(s));
    const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const toast = (m) => { try { if (window.sfToast) return window.sfToast(m); const st = q('#stat'); if (st) st.textContent = m; } catch (_) {} };
    const fr = q('#frame');

    const style = document.createElement('style');
    style.textContent = `
      .sfv-modal{width:min(940px,96vw);max-height:90vh;padding:16px;border-radius:14px;border:1px solid var(--ul,#8884);background:var(--panel,#111827);color:inherit;overflow:auto}
      .sfv-modal::backdrop{background:rgba(0,0,0,.55)}
      .sfv-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;border-bottom:1px solid var(--ul,#8883);padding-bottom:10px;margin-bottom:12px}
      .sfv-out-card{border:1px solid var(--ul,#8884);border-radius:10px;padding:10px;margin-bottom:10px;background:rgba(127,127,127,.06)}
      .sfv-out-card input,.sfv-out-card textarea,#sfv_np_notes{width:100%;box-sizing:border-box;border:1px solid var(--ul,#8885);border-radius:8px;padding:6px 8px;background:var(--ui,#1f2937);color:inherit;font:inherit;margin-top:4px}
      .sfv-read{position:fixed;inset:0;z-index:100060;background:#090d16;color:#f8fafc;display:none;flex-direction:column}
      .sfv-read.on{display:flex}
      .sfv-read-bar{display:flex;align-items:center;justify-content:space-between;padding:10px 18px;border-bottom:1px solid #334155;background:#0f172a}
      .sfv-read-stage{flex:1;display:flex;align-items:center;justify-content:center;padding:20px;overflow:hidden;position:relative}
      .sfv-read-frame{width:960px;height:540px;transform-origin:center center;box-shadow:0 20px 60px rgba(0,0,0,.6);border-radius:8px;overflow:hidden;position:relative}
      .sfv-np-stage{width:480px;height:270px;overflow:hidden;position:relative;border:1px solid var(--ul,#8885);border-radius:8px;margin:0 auto 12px;background:#000}
      .sfv-np-stage .slide{width:960px;height:540px;transform:scale(.5);transform-origin:0 0;pointer-events:none}
      #sf_posbar{position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:9996;display:none;align-items:center;gap:6px;flex-wrap:wrap;padding:6px 10px;border-radius:10px;background:var(--panel,#111827);border:1px solid var(--ul,#8885);box-shadow:0 8px 24px rgba(0,0,0,.35);font:12px system-ui}
      #sf_posbar.on{display:flex}
      #sf_posbar input[type=number]{width:56px;padding:3px 5px;border:1px solid var(--ul,#8885);border-radius:6px;background:var(--ui,#1f2937);color:inherit;font:12px system-ui}
      #sf_collab_pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:99px;border:1px solid var(--ul,#8884);font:11.5px system-ui;cursor:pointer;background:rgba(37,99,235,.12)}
      #sf_collab_pill.on{border-color:#22c55e;background:rgba(34,197,94,.16)}
    `;
    document.head.appendChild(style);

    // =========================================================================
    // 1. TABLE DRAG RESIZE (COLUMN & ROW BORDERS) + MULTI-CELL COPY/PASTE
    // =========================================================================
    (function initTablePro() {
      if (!fr) return;
      let hoverEdge = null; // { kind: 'col'|'row', tbl, td, tr, idx, span }
      let dragResize = null;
      let clipGrid = null; // [['a','b'], ['c','d']]

      function colGroupOf(t) {
        for (let i = 0; i < t.children.length; i++) if (t.children[i].tagName === 'COLGROUP') return t.children[i];
        return null;
      }

      function ensureColGroup(t) {
        let cg = colGroupOf(t);
        const rows = qa('tr', t);
        let maxC = 0;
        rows.forEach((tr) => {
          let c = 0;
          qa('td,th', tr).forEach((cell) => { c += cell.colSpan || 1; });
          if (c > maxC) maxC = c;
        });
        if (!maxC) maxC = 1;
        if (cg && cg.children.length === maxC) return cg;
        const tw = t.getBoundingClientRect().width || 1;
        const widths = [];
        for (let c = 0; c < maxC; c++) {
          let cell = null;
          for (let r = 0; r < rows.length; r++) {
            const candidate = rows[r].cells[c];
            if (candidate && (candidate.colSpan || 1) === 1) { cell = candidate; break; }
          }
          widths.push(cell ? Math.max(4, (cell.getBoundingClientRect().width / tw) * 100) : (100 / maxC));
        }
        const sum = widths.reduce((a, b) => a + b, 0) || 100;
        if (!cg) { cg = document.createElement('colgroup'); t.insertBefore(cg, t.firstChild); }
        else cg.innerHTML = '';
        widths.forEach((p) => {
          const col = document.createElement('col');
          col.style.width = ((p / sum) * 100).toFixed(3) + '%';
          cg.appendChild(col);
        });
        t.style.tableLayout = 'fixed';
        return cg;
      }

      function cellColIndex(td) {
        const g = window.sfT6 && window.sfT6.grid ? window.sfT6.grid(td.closest('table')) : null;
        if (g) {
          for (let r = 0; r < g.length; r++) {
            for (let c = 0; c < g[r].length; c++) {
              if (g[r][c] === td) return c + (td.colSpan || 1) - 1;
            }
          }
        }
        let col = 0;
        const sibs = qa('td,th', td.parentElement);
        for (const s of sibs) {
          if (s === td) break;
          col += s.colSpan || 1;
        }
        return col + (td.colSpan || 1) - 1;
      }

      function detectEdge(e) {
        const td = e.target && e.target.closest && e.target.closest('#frame .slide table td, #frame .slide table th');
        if (!td) return null;
        const tbl = td.closest('table');
        if (!tbl) return null;
        const r = td.getBoundingClientRect();
        if (Math.abs(e.clientX - r.right) <= 6) {
          return { kind: 'col', tbl, td, idx: cellColIndex(td), cursorEl: td };
        }
        if (Math.abs(e.clientX - r.left) <= 6 && td.previousElementSibling) {
          const prev = td.previousElementSibling;
          return { kind: 'col', tbl, td: prev, idx: cellColIndex(prev), cursorEl: td };
        }
        if (Math.abs(e.clientY - r.bottom) <= 6) {
          return { kind: 'row', tbl, td, tr: td.parentElement, cursorEl: td };
        }
        if (Math.abs(e.clientY - r.top) <= 6 && td.parentElement && td.parentElement.previousElementSibling) {
          return { kind: 'row', tbl, td, tr: td.parentElement.previousElementSibling, cursorEl: td };
        }
        return null;
      }

      document.addEventListener('pointermove', (e) => {
        if (dragResize) {
          e.preventDefault();
          const scale = (fr.clientWidth / (window.SFW || 960)) || 1;
          if (dragResize.kind === 'col') {
            const dxSlide = (e.clientX - dragResize.x0) / scale;
            const cg = dragResize.cg;
            const tw = dragResize.twSlide || 400;
            const dp = (dxSlide / tw) * 100;
            const c = dragResize.idx;
            if (c < cg.children.length - 1) {
              const p1 = Math.max(5, dragResize.w1 + dp);
              const p2 = Math.max(5, dragResize.w2 - (p1 - dragResize.w1));
              cg.children[c].style.width = p1.toFixed(3) + '%';
              cg.children[c + 1].style.width = p2.toFixed(3) + '%';
            } else {
              const wrap = dragResize.tbl.closest('.fx') || dragResize.tbl;
              wrap.style.width = Math.max(120, Math.round(dragResize.tblW0 + dxSlide)) + 'px';
            }
          } else if (dragResize.kind === 'row') {
            const dySlide = (e.clientY - dragResize.y0) / scale;
            dragResize.tr.style.height = Math.max(22, Math.round(dragResize.h0 + dySlide)) + 'px';
          }
          return;
        }
        const edge = detectEdge(e);
        if (hoverEdge && hoverEdge.cursorEl && (!edge || edge.cursorEl !== hoverEdge.cursorEl)) {
          hoverEdge.cursorEl.style.cursor = '';
        }
        hoverEdge = edge;
        if (edge) {
          edge.cursorEl.style.cursor = edge.kind === 'col' ? 'col-resize' : 'row-resize';
        }
      }, true);

      document.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || q('#pres.on')) return;
        const edge = detectEdge(e) || hoverEdge;
        if (!edge) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        try { if (typeof hpush === 'function') hpush(); } catch (_) {}
        const scale = (fr.clientWidth / (window.SFW || 960)) || 1;
        if (edge.kind === 'col') {
          const cg = ensureColGroup(edge.tbl);
          const idx = Math.min(edge.idx, cg.children.length - 1);
          const w1 = parseFloat(cg.children[idx].style.width) || (100 / cg.children.length);
          const w2 = idx + 1 < cg.children.length ? (parseFloat(cg.children[idx + 1].style.width) || (100 / cg.children.length)) : 0;
          dragResize = {
            kind: 'col',
            tbl: edge.tbl,
            cg,
            idx,
            w1,
            w2,
            x0: e.clientX,
            twSlide: (edge.tbl.getBoundingClientRect().width / scale) || 400,
            tblW0: ((edge.tbl.closest('.fx') || edge.tbl).offsetWidth || edge.tbl.getBoundingClientRect().width / scale)
          };
        } else {
          const h0 = edge.tr.getBoundingClientRect().height / scale;
          dragResize = { kind: 'row', tbl: edge.tbl, tr: edge.tr, h0, y0: e.clientY };
        }
      }, true);

      addEventListener('pointerup', () => {
        if (!dragResize) return;
        dragResize = null;
        try { commit(); } catch (_) {}
        try { if (window.sfT6 && window.sfT6.cell && window.sfT6.cell()) window.sfT6.setCell(window.sfT6.cell()); } catch (_) {}
      }, true);

      function copyTableCells() {
        const cur = window.sfT6 && window.sfT6.cell && window.sfT6.cell();
        if (!cur || !cur.isConnected) return false;
        const tbl = cur.closest('table');
        const selCells = qa('.sfr_s', tbl);
        if (!selCells.length) return false;
        const rowMap = new Map();
        selCells.forEach((cell) => {
          const rIdx = cell.parentElement.rowIndex;
          if (!rowMap.has(rIdx)) rowMap.set(rIdx, []);
          rowMap.get(rIdx).push(cell);
        });
        const sortedRows = Array.from(rowMap.keys()).sort((a, b) => a - b);
        clipGrid = sortedRows.map((rIdx) => rowMap.get(rIdx).map((c) => (c.innerText || c.textContent || '').trim()));
        const tsv = clipGrid.map((r) => r.join('\t')).join('\n');
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tsv).catch(() => {}); } catch (_) {}
        toast('Copied ' + selCells.length + ' cell(s)');
        return true;
      }

      function pasteTableCells(rawText) {
        const cur = window.sfT6 && window.sfT6.cell && window.sfT6.cell();
        if (!cur || !cur.isConnected) return false;
        let matrix = clipGrid;
        if (rawText && typeof rawText === 'string') {
          matrix = rawText.replace(/\r/g, '').split('\n').filter((l, idx, a) => idx < a.length - 1 || l !== '').map((l) => l.split('\t'));
        }
        if (!matrix || !matrix.length) return false;
        const tbl = cur.closest('table');
        try { if (typeof hpush === 'function') hpush(); } catch (_) {}
        const r0 = cur.parentElement.rowIndex;
        const c0 = cur.cellIndex;
        matrix.forEach((rowVals, dr) => {
          while (!tbl.rows[r0 + dr]) {
            const last = tbl.rows[tbl.rows.length - 1];
            const nr = last.cloneNode(true);
            qa('td,th', nr).forEach((c) => { c.textContent = ''; });
            last.parentNode.appendChild(nr);
          }
          const tr = tbl.rows[r0 + dr];
          rowVals.forEach((val, dc) => {
            while (!tr.cells[c0 + dc]) {
              qa('tr', tbl).forEach((r) => {
                const like = r.cells[r.cells.length - 1];
                const nc = document.createElement(like ? like.tagName.toLowerCase() : 'td');
                if (like && like.getAttribute('style')) nc.setAttribute('style', like.getAttribute('style'));
                r.appendChild(nc);
              });
            }
            const target = tr.cells[c0 + dc];
            target.textContent = val;
            target.classList.add('sfr_s');
          });
        });
        try { if (window.sfT6 && window.sfT6.restyle) window.sfT6.restyle(tbl); } catch (_) {}
        try { commit(); } catch (_) {}
        toast('Pasted ' + matrix.length + '×' + (matrix[0] || []).length + ' cell grid');
        return true;
      }

      document.addEventListener('keydown', (e) => {
        if (!(e.ctrlKey || e.metaKey) || e.altKey || q('#pres.on')) return;
        const activeCell = window.sfT6 && window.sfT6.cell && window.sfT6.cell();
        if (!activeCell || !activeCell.isConnected) return;
        const tbl = activeCell.closest('table');
        const selCells = tbl ? qa('.sfr_s', tbl) : [];
        const s = getSelection();
        const hasPartialTextSel = s && !s.isCollapsed && s.toString().length > 0 && selCells.length <= 1;
        if (hasPartialTextSel) return;
        const k = e.key.toLowerCase();
        if (k === 'c' && selCells.length >= 1) {
          e.preventDefault();
          copyTableCells();
        } else if (k === 'v' && clipGrid && selCells.length >= 1) {
          e.preventDefault();
          pasteTableCells();
        }
      });

      // Add Copy Cells / Paste Cells buttons inside #sft6_bar Layout tab
      try {
        const t6 = window.sfT6;
        if (t6 && t6.bar) {
          const layPanel = t6.bar.querySelectorAll('.t6p')[1];
          if (layPanel) {
            const g = document.createElement('div');
            g.className = 'g';
            g.innerHTML = '<div class="gi"><button type="button" id="sft6_cp" title="Copy selected cells">⧉ Cells</button><button type="button" id="sft6_ps" title="Paste copied cell grid">Paste cells</button></div><div class="gl">Cell clipboard</div>';
            layPanel.appendChild(g);
            q('#sft6_cp', g).onclick = copyTableCells;
            q('#sft6_ps', g).onclick = () => pasteTableCells();
          }
        }
      } catch (_) {}

      window.sfTablePro = { copyCells: copyTableCells, pasteCells: pasteTableCells, resizeCol: (tbl, colIdx, widthPct) => {
        if (!tbl) return;
        const cg = ensureColGroup(tbl);
        if (!cg.children[colIdx]) return;
        const p = Math.max(5, Math.min(90, +widthPct || 25));
        const rest = 100 - p, others = cg.children.length - 1;
        for (let i = 0; i < cg.children.length; i++) {
          cg.children[i].style.width = (i === colIdx ? p : rest / Math.max(1, others)).toFixed(3) + '%';
        }
        try { commit(); } catch (_) {}
      } };
    })();

    // =========================================================================
    // 2. OUTLINE VIEW (TWO-WAY EDITABLE), READING VIEW, NOTES PAGE VIEW
    // =========================================================================
    /* Body text of a slide, one line each; nested bullets are indented by two spaces. Charts, tables, diagrams and other boxes are left out. */
    const OUT_SKIP = '.chart,svg,table,pre,code,[data-pi],[data-lite],[data-sf-smart],[data-conn-from],[data-sf-decor]';
    function outlineBody(d) {
      const h = d.querySelector('h1, h2, h3');
      const lists = qa('ul, ol', d).filter((l) => !l.closest(OUT_SKIP) && !l.parentElement.closest('ul, ol'));
      const paras = qa('p', d).filter((p) => !p.closest(OUT_SKIP) && !p.closest('li') && p.textContent.trim());
      return { h, lists, paras };
    }
    function listLines(list, depth, out) {
      [].forEach.call(list.children, (li) => {
        if (li.matches('ul, ol')) return listLines(li, depth + 1, out);
        const own = li.cloneNode(true); qa('ul, ol', own).forEach((x) => x.remove());
        const t = own.textContent.replace(/\s+/g, ' ').trim(); if (t) out.push('  '.repeat(depth) + t);
        [].forEach.call(li.children, (c) => { if (c.matches('ul, ol')) listLines(c, depth + 1, out); });
      });
      return out;
    }
    function extractSlideOutline(slideHtml) {
      const d = document.createElement('div');
      d.innerHTML = slideHtml || '';
      const b = outlineBody(d), items = [];
      b.paras.forEach((p) => { const c = p.cloneNode(true); qa('br', c).forEach((x) => x.replaceWith('\n')); c.textContent.split('\n').forEach((t) => { if (t.trim()) items.push(t.trim()); }); });
      b.lists.forEach((l) => listLines(l, 0, items));
      return { title: b.h ? b.h.textContent.trim() : '', bulletsText: items.join('\n') };
    }
    const nestList = (lines) => {
      const L = lines.map((l) => ({ d: Math.min(4, Math.floor(/^\s*/.exec(l.replace(/\t/g, '  '))[0].length / 2)), t: l.trim() }));
      let out = '', depth = 0;
      L.forEach((x, i) => {
        const d = Math.min(x.d, i ? depth + 1 : 0);
        if (i) { if (d > depth) out += '<ul>'; else { out += '</li>'; for (let k = depth; k > d; k--) out += '</ul></li>'; } }
        depth = d; out += `<li>${esc(x.t)}`;
      });
      out += L.length ? '</li>' : ''; for (let k = depth; k > 0; k--) out += '</ul></li>';
      return out;
    };

    /* Changes only the part that differs, so editing a title never touches bullets, charts or formatting. */
    function applyOutlineToSlide(idx, newTitle, newBullets) {
      const sl = deck && deck.slides && deck.slides[idx];
      if (!sl) return;
      const was = extractSlideOutline(sl.h), text = String(newBullets == null ? '' : newBullets).replace(/\r/g, '');
      const titleNew = String(newTitle || '').trim() !== was.title, bodyNew = text.trimEnd() !== was.bulletsText;
      if (!titleNew && !bodyNew) return;
      try { if (typeof hpush === 'function') hpush(); } catch (_) {}
      const d = document.createElement('div');
      d.innerHTML = sl.h || '';
      const b = outlineBody(d);
      if (titleNew) {
        if (b.h) b.h.textContent = newTitle;
        else {
          const div = document.createElement('div');
          div.className = 'fx';
          div.style.cssText = 'left:60px;top:40px;width:840px';
          div.innerHTML = `<h1 contenteditable="true">${esc(newTitle)}</h1>`;
          d.prepend(div);
        }
      }
      if (bodyNew) {
        const lines = text.split('\n').filter((l) => l.trim());
        const parts = b.paras.map((p) => { const c = p.cloneNode(true); qa('br', c).forEach((x) => x.replaceWith('\n')); return c.textContent.split('\n').filter((t) => t.trim()).length; });
        if (b.lists.length) {
          /* the first lines belong to the paragraphs above the list, the rest to the list */
          let at = 0; b.paras.forEach((p, i) => { const L = lines.slice(at, at + parts[i]); at += parts[i]; if (L.length) { const now = L.map((t) => t.trim()).join('\n'); const c = p.cloneNode(true); qa('br', c).forEach((x) => x.replaceWith('\n')); if (c.textContent.trim() !== now) p.innerHTML = L.map((t) => esc(t.trim())).join('<br>'); } else p.remove(); });
          b.lists[0].innerHTML = nestList(lines.slice(at)); b.lists.slice(1).forEach((l) => l.remove());
        } else if (b.paras.length) {
          b.paras.forEach((p, i) => { if (i < b.paras.length - 1 && i < lines.length) p.textContent = lines[i].trim(); else if (i < lines.length) p.innerHTML = lines.slice(i).map((t) => esc(t.trim())).join('<br>'); else p.remove(); });
        } else if (lines.length) {
          const box = document.createElement('div');
          box.className = 'fx';
          box.style.cssText = 'left:60px;top:140px;width:840px';
          box.innerHTML = `<ul contenteditable="true">${nestList(lines)}</ul>`;
          d.appendChild(box);
        }
      }
      sl.h = d.innerHTML;
      if (idx === cur) render(); else side();
      save();
    }

    let outDlg = null;
    function openOutline() {
      if (!outDlg) {
        outDlg = document.createElement('dialog');
        outDlg.id = 'sfv_outline';
        outDlg.className = 'sfv-modal';
        outDlg.setAttribute('aria-label', 'Outline view');
        document.body.appendChild(outDlg);
      }
      function paint() {
        outDlg.innerHTML = '<div class="sfv-hd"><b>Outline View (Two-Way Live Sync)</b><div style="display:flex;gap:8px"><button type="button" class="btn" id="sfv_out_add">+ Add slide</button><button type="button" class="btn p" id="sfv_out_close">Close</button></div></div><div id="sfv_out_list"></div>';
        const list = q('#sfv_out_list', outDlg);
        (deck.slides || []).forEach((s, i) => {
          const info = extractSlideOutline(s.h);
          const card = document.createElement('div');
          card.className = 'sfv-out-card';
          card.dataset.slide = i;
          card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>Slide ${i + 1}</b><button type="button" class="btn" data-go="${i}">Jump to slide</button></div>` +
            `<label style="font-size:12px">Title<input type="text" class="sfv-ot" value="${esc(info.title)}"></label>` +
            `<label style="font-size:12px;display:block;margin-top:6px">Body / Bullets<textarea rows="2" class="sfv-ob">${esc(info.bulletsText)}</textarea></label>` +
            `<label style="font-size:12px;display:block;margin-top:6px">Speaker Notes<textarea rows="1" class="sfv-on">${esc(s.n || '')}</textarea></label>`;
          const ti = q('.sfv-ot', card), bi = q('.sfv-ob', card), ni = q('.sfv-on', card);
          [ti, bi, ni].forEach((inp) => inp.addEventListener('keydown', (e) => e.stopPropagation()));
          const syncText = () => applyOutlineToSlide(i, ti.value, bi.value);
          ti.onchange = syncText;
          bi.onchange = syncText;
          ni.onchange = () => {
            s.n = ni.value;
            if (i === cur) { const ne = q('#notes'); if (ne) ne.value = s.n; }
            save();
          };
          q('[data-go]', card).onclick = () => { outDlg.close(); go(i); };
          list.appendChild(card);
        });
        q('#sfv_out_add', outDlg).onclick = () => {
          try { if (typeof hpush === 'function') hpush(); } catch (_) {}
          deck.slides.push({ h: '<div class="fx" style="left:60px;top:40px;width:840px"><h1 contenteditable="true">New Slide</h1></div><div class="fx" style="left:60px;top:140px;width:840px"><ul contenteditable="true"><li>Key point</li></ul></div>', n: '' });
          if (window.sfDoc && sfDoc.ensureIds) sfDoc.ensureIds(deck);
          save(); render(); paint();
        };
        q('#sfv_out_close', outDlg).onclick = () => outDlg.close();
      }
      paint();
      if (!outDlg.open) outDlg.showModal();
    }

    // Reading View
    let readEl = null, readIdx = 0;
    function openReading() {
      if (!readEl) {
        readEl = document.createElement('div');
        readEl.id = 'sfv_read';
        readEl.className = 'sfv-read';
        readEl.innerHTML =
          '<div class="sfv-read-bar"><b>Reading View</b><div style="display:flex;align-items:center;gap:10px"><button type="button" class="btn" id="sfv_r_prev">◀ Prev</button><span id="sfv_r_pos">1 / 1</span><button type="button" class="btn" id="sfv_r_next">Next ▶</button><button type="button" class="btn p" id="sfv_r_exit">Normal view</button></div></div>' +
          '<div class="sfv-read-stage"><div class="sfv-read-frame" id="sfv_r_box"></div></div>';
        document.body.appendChild(readEl);
        q('#sfv_r_prev', readEl).onclick = () => showRead(readIdx - 1);
        q('#sfv_r_next', readEl).onclick = () => showRead(readIdx + 1);
        q('#sfv_r_exit', readEl).onclick = closeReading;
        addEventListener('resize', () => { if (readEl.classList.contains('on')) scaleRead(); });
        addEventListener('keydown', (e) => {
          if (!readEl.classList.contains('on')) return;
          if (e.key === 'Escape') { e.preventDefault(); closeReading(); }
          else if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); showRead(readIdx + 1); }
          else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); showRead(readIdx - 1); }
        });
      }
      readIdx = typeof cur === 'number' ? cur : 0;
      readEl.classList.add('on');
      showRead(readIdx);
    }
    function scaleRead() {
      const box = q('#sfv_r_box', readEl);
      const st = q('.sfv-read-stage', readEl);
      if (!box || !st) return;
      const sc = Math.min((st.clientWidth - 40) / 960, (st.clientHeight - 40) / 540);
      box.style.transform = `scale(${Math.max(0.25, sc)})`;
    }
    function showRead(i) {
      if (!deck || !deck.slides || !deck.slides.length) return;
      readIdx = Math.max(0, Math.min(deck.slides.length - 1, i));
      const s = deck.slides[readIdx];
      q('#sfv_r_pos', readEl).textContent = `${readIdx + 1} / ${deck.slides.length}`;
      const box = q('#sfv_r_box', readEl);
      const html = (typeof plain === 'function' ? plain(s.h || '') : (s.h || '')).replace(/\sid="[^"]*"/gi, '');
      box.innerHTML = `<div class="slide" data-th="${esc(s.th || deck.theme || '')}" style="width:960px;height:540px;position:relative;${esc(s.bg || '')}">${html}</div>`;
      qa('.chart', box).forEach((c) => { try { window.sfChartDraw && sfChartDraw(c); } catch (_) {} });
      scaleRead();
    }
    function closeReading() {
      if (readEl) readEl.classList.remove('on');
      if (typeof go === 'function' && readIdx !== cur) go(readIdx);
    }

    // Notes Page View
    let npDlg = null, npIdx = 0;
    function openNotesPage() {
      if (!npDlg) {
        npDlg = document.createElement('dialog');
        npDlg.id = 'sfv_notes';
        npDlg.className = 'sfv-modal';
        npDlg.setAttribute('aria-label', 'Notes Page View');
        document.body.appendChild(npDlg);
      }
      npIdx = typeof cur === 'number' ? cur : 0;
      function paintNP() {
        const total = (deck && deck.slides ? deck.slides.length : 1);
        npIdx = Math.max(0, Math.min(total - 1, npIdx));
        const s = deck.slides[npIdx] || { h: '', n: '' };
        const html = (typeof plain === 'function' ? plain(s.h || '') : (s.h || '')).replace(/\sid="[^"]*"/gi, '');
        npDlg.innerHTML =
          `<div class="sfv-hd"><b>Notes Page View</b><div style="display:flex;align-items:center;gap:8px"><button type="button" class="btn" id="sfv_np_prev">◀ Prev</button><span id="sfv_np_pos">${npIdx + 1} / ${total}</span><button type="button" class="btn" id="sfv_np_next">Next ▶</button><button type="button" class="btn p" id="sfv_np_close">Close</button></div></div>` +
          `<div class="sfv-np-stage"><div class="slide" data-th="${esc(s.th || deck.theme || '')}" style="${esc(s.bg || '')}">${html}</div></div>` +
          `<label style="display:block;font-size:13px;font-weight:600">Speaker Notes (Slide ${npIdx + 1})<textarea id="sfv_np_notes" rows="7" placeholder="Enter speaker notes for this slide...">${esc(s.n || '')}</textarea></label>` +
          `<div id="sfv_np_wc" style="font-size:12px;opacity:.7;margin-top:6px"></div>`;
        qa('.chart', npDlg).forEach((c) => { try { window.sfChartDraw && sfChartDraw(c); } catch (_) {} });
        const ta = q('#sfv_np_notes', npDlg), wc = q('#sfv_np_wc', npDlg);
        const updWC = () => {
          const words = (ta.value.trim().match(/\S+/g) || []).length;
          wc.textContent = `${words} word(s) · ~${Math.max(1, Math.ceil(words / 130))} min speaking time`;
        };
        updWC();
        ta.addEventListener('keydown', (e) => e.stopPropagation());
        ta.oninput = () => {
          s.n = ta.value;
          if (npIdx === cur) { const ne = q('#notes'); if (ne) ne.value = s.n; }
          updWC();
          save();
        };
        q('#sfv_np_prev', npDlg).onclick = () => { npIdx--; paintNP(); };
        q('#sfv_np_next', npDlg).onclick = () => { npIdx++; paintNP(); };
        q('#sfv_np_close', npDlg).onclick = () => npDlg.close();
      }
      paintNP();
      if (!npDlg.open) npDlg.showModal();
    }

    // =========================================================================
    // 3. PRECISION X / Y / W / H / ROTATION NUMERIC BAR (#sf_posbar)
    // =========================================================================
    const posBar = document.createElement('div');
    posBar.id = 'sf_posbar';
    posBar.setAttribute('aria-label', 'Precision geometry');
    posBar.innerHTML =
      '<b style="font-size:11.5px">Pos</b>' +
      '<label>X <input type="number" id="sfp_x" step="1"></label>' +
      '<label>Y <input type="number" id="sfp_y" step="1"></label>' +
      '<label>W <input type="number" id="sfp_w" step="1" min="8"></label>' +
      '<label>H <input type="number" id="sfp_h" step="1" min="8"></label>' +
      '<label>Rot° <input type="number" id="sfp_rot" step="5" min="-360" max="360"></label>' +
      '<label title="Lock aspect ratio"><input type="checkbox" id="sfp_ar"> Lock AR</label>' +
      '<button type="button" class="btn" id="sfp_xclose" title="Close precision bar">✕</button>';
    document.body.appendChild(posBar);

    const pX = q('#sfp_x', posBar), pY = q('#sfp_y', posBar), pW = q('#sfp_w', posBar), pH = q('#sfp_h', posBar), pR = q('#sfp_rot', posBar), pAR = q('#sfp_ar', posBar);
    function rotOf(el) {
      const m = /rotate\(([-\d.]+)deg\)/.exec(el.style.transform || '');
      return m ? parseFloat(m[1]) : 0;
    }
    function curSelEl() {
      const s = (typeof window.sel !== 'undefined' && window.sel && window.sel.isConnected)
        ? window.sel
        : (typeof sel !== 'undefined' && sel && sel.isConnected ? sel : null);
      if (s && fr && fr.contains(s)) return s;
      return fr ? fr.querySelector('.fx.sel, .sel') : null;
    }
    function syncPosBar() {
      if (!posBar.classList.contains('on')) return;
      const el = curSelEl();
      const dis = !el;
      [pX, pY, pW, pH, pR, pAR].forEach((i) => { i.disabled = dis; });
      if (!el) return;
      if (document.activeElement !== pX) pX.value = Math.round(parseFloat(el.style.left) || el.offsetLeft || 0);
      if (document.activeElement !== pY) pY.value = Math.round(parseFloat(el.style.top) || el.offsetTop || 0);
      if (document.activeElement !== pW) pW.value = Math.round(parseFloat(el.style.width) || el.offsetWidth || 0);
      if (document.activeElement !== pH) pH.value = Math.round(parseFloat(el.style.height) || el.offsetHeight || 0);
      if (document.activeElement !== pR) pR.value = Math.round(rotOf(el));
      pAR.checked = el.dataset.lockAr === '1';
    }
    [pX, pY, pW, pH, pR].forEach((inp) => inp.addEventListener('keydown', (e) => e.stopPropagation()));
    function editGeom(fn) {
      const el = curSelEl(); if (!el) return;
      try { if (typeof hpush === 'function') hpush(); } catch (_) {}
      fn(el);
      try { if (window.sfConnectors && sfConnectors.updateAll) sfConnectors.updateAll(); } catch (_) {}
      try { if (window.sfq && sfq.place) sfq.place(); } catch (_) {}
      try { commit(); } catch (_) {}
      syncPosBar();
    }
    pX.onchange = () => editGeom((el) => { el.style.left = (+pX.value || 0) + 'px'; });
    pY.onchange = () => editGeom((el) => { el.style.top = (+pY.value || 0) + 'px'; });
    pW.onchange = () => editGeom((el) => {
      const oldW = parseFloat(el.style.width) || el.offsetWidth || 1;
      const oldH = parseFloat(el.style.height) || el.offsetHeight || 1;
      const nw = Math.max(8, +pW.value || oldW);
      el.style.width = nw + 'px';
      if (pAR.checked) { const nh = Math.round(nw * (oldH / oldW)); el.style.height = nh + 'px'; pH.value = nh; }
    });
    pH.onchange = () => editGeom((el) => {
      const oldW = parseFloat(el.style.width) || el.offsetWidth || 1;
      const oldH = parseFloat(el.style.height) || el.offsetHeight || 1;
      const nh = Math.max(8, +pH.value || oldH);
      el.style.height = nh + 'px';
      if (pAR.checked) { const nw = Math.round(nh * (oldW / oldH)); el.style.width = nw + 'px'; pW.value = nw; }
    });
    pR.onchange = () => editGeom((el) => {
      const a = +pR.value || 0;
      el.style.transform = ((el.style.transform || '').replace(/rotate\([^)]*\)/, '').trim() + (a ? ` rotate(${a}deg)` : '')).trim();
    });
    pAR.onchange = () => {
      const el = curSelEl(); if (!el) return;
      if (pAR.checked) el.dataset.lockAr = '1'; else el.removeAttribute('data-lock-ar');
      try { commit(); } catch (_) {}
    };
    q('#sfp_xclose', posBar).onclick = () => posBar.classList.remove('on');
    function togglePosBar(force) {
      const on = typeof force === 'boolean' ? force : !posBar.classList.contains('on');
      posBar.classList.toggle('on', on);
      if (on) syncPosBar();
    }
    if (fr) ['click', 'pointerup'].forEach((ev) => fr.addEventListener(ev, () => setTimeout(syncPosBar, 25), true));

    // =========================================================================
    // 4. OFFLINE RULE-BASED GRAMMAR CHECKER (window.sfGrammar)
    // =========================================================================
    const GRAMMAR_RULES = [
      { id: 'repeat', name: 'Repeated word', re: /\b([a-z]{2,})\s+\1\b/gi, msg: 'Duplicate word detected', fix: (m, w) => w },
      { id: 'dblspace', name: 'Extra spaces', re: /([A-Za-z0-9,]) {2,}([A-Za-z0-9])/g, msg: 'Multiple consecutive spaces', fix: (m, a, b) => `${a} ${b}` },
      { id: 'punctspace', name: 'Missing space after punctuation', re: /([,;!?])([A-Za-z])/g, msg: 'Insert space after punctuation', fix: (m, p, c) => `${p} ${c}` },
      { id: 'wordy1', name: 'Concise phrasing', re: /\bin order to\b/gi, msg: 'Consider "to" instead of "in order to"', fix: () => 'to' },
      { id: 'wordy2', name: 'Concise phrasing', re: /\bdue to the fact that\b/gi, msg: 'Consider "because"', fix: () => 'because' },
      { id: 'wordy3', name: 'Concise phrasing', re: /\bat this point in time\b/gi, msg: 'Consider "now"', fix: () => 'now' },
      { id: 'passive', name: 'Passive voice', re: /\b(is|are|was|were|be|been)\s+([a-z]{3,}ed)\b/gi, msg: 'Passive construction — active voice may be stronger', fix: null }
    ];

    function scanDeckGrammar() {
      const issues = [];
      (deck.slides || []).forEach((s, si) => {
        const d = document.createElement('div');
        d.innerHTML = s.h || '';
        const walker = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
        let node, pathIdx = 0;
        while ((node = walker.nextNode())) {
          const idx = pathIdx++;
          const val = node.nodeValue || '';
          if (!val.trim()) continue;
          GRAMMAR_RULES.forEach((rule) => {
            const re = new RegExp(rule.re.source, rule.re.flags);
            const nonG = new RegExp(rule.re.source, rule.re.flags.replace('g', ''));
            let m;
            while ((m = re.exec(val)) !== null) {
              if (!m[0]) { re.lastIndex++; continue; }
              issues.push({
                slide: si,
                nodeIndex: idx,
                ruleId: rule.id,
                ruleName: rule.name,
                match: m[0],
                msg: rule.msg,
                canFix: typeof rule.fix === 'function',
                replacement: typeof rule.fix === 'function' ? m[0].replace(nonG, rule.fix) : null
              });
            }
          });
        }
      });
      return issues;
    }

    function applyGrammarFix(issue) {
      const sl = deck && deck.slides && deck.slides[issue.slide];
      if (!sl || !issue.canFix) return false;
      const rule = GRAMMAR_RULES.find((r) => r.id === issue.ruleId);
      if (!rule || !rule.fix) return false;
      try { if (typeof hpush === 'function') hpush(); } catch (_) {}
      const d = document.createElement('div');
      d.innerHTML = sl.h || '';
      const walker = document.createTreeWalker(d, NodeFilter.SHOW_TEXT);
      let node, idx = 0, fixed = false;
      while ((node = walker.nextNode())) {
        if (idx === issue.nodeIndex) {
          const updated = node.nodeValue.replace(rule.re, rule.fix);
          if (updated !== node.nodeValue) {
            node.nodeValue = updated;
            fixed = true;
          }
          break;
        }
        idx++;
      }
      if (fixed) {
        sl.h = d.innerHTML;
        if (issue.slide === cur) render(); else side();
        save();
      }
      return fixed;
    }

    let gramDlg = null;
    function openGrammar() {
      if (!gramDlg) {
        gramDlg = document.createElement('dialog');
        gramDlg.id = 'sfv_gram';
        gramDlg.className = 'sfv-modal';
        gramDlg.setAttribute('aria-label', 'Grammar & style checker');
        document.body.appendChild(gramDlg);
      }
      function paint() {
        const list = scanDeckGrammar();
        const fixable = list.filter((x) => x.canFix);
        gramDlg.innerHTML =
          `<div class="sfv-hd"><b>Grammar & Style Checker (${list.length} found)</b><div style="display:flex;gap:8px">${fixable.length ? '<button type="button" class="btn p" id="sfv_gr_all">Fix all auto-fixable (' + fixable.length + ')</button>' : ''}<button type="button" class="btn" id="sfv_gr_close">Close</button></div></div>` +
          (list.length
            ? list.slice(0, 60).map((it, i) =>
              `<div class="sfv-out-card" style="display:flex;justify-content:space-between;align-items:center;gap:10px">` +
              `<div><b>Slide ${it.slide + 1} · ${esc(it.ruleName)}</b><div style="font-size:12.5px;opacity:.85">"<code>${esc(it.match)}</code>" — ${esc(it.msg)}${it.replacement ? ` → <b>"${esc(it.replacement)}"</b>` : ''}</div></div>` +
              `<div style="display:flex;gap:6px"><button type="button" class="btn" data-gjump="${it.slide}">Go</button>${it.canFix ? `<button type="button" class="btn p" data-gfix="${i}">Fix</button>` : ''}</div></div>`).join('')
            : '<p style="opacity:.8">No grammar or spacing issues detected across the deck.</p>');
        q('#sfv_gr_close', gramDlg).onclick = () => gramDlg.close();
        const allBtn = q('#sfv_gr_all', gramDlg);
        if (allBtn) {
          allBtn.onclick = () => {
            fixable.slice().reverse().forEach((it) => applyGrammarFix(it));
            toast('Applied grammar & style fixes');
            paint();
          };
        }
        qa('[data-gjump]', gramDlg).forEach((b) => { b.onclick = () => { gramDlg.close(); go(+b.dataset.gjump); }; });
        qa('[data-gfix]', gramDlg).forEach((b) => {
          b.onclick = () => {
            applyGrammarFix(list[+b.dataset.gfix]);
            paint();
          };
        });
      }
      paint();
      if (!gramDlg.open) gramDlg.showModal();
    }

    // =========================================================================
    // 5. DOCUMENT INSPECTOR (window.sfDocInspect)
    // =========================================================================
    function inspectDeck() {
      const notes = [], comments = [], hidden = [], extImgs = [];
      (deck.slides || []).forEach((s, i) => {
        if (s.n && s.n.trim()) notes.push(i);
        if ((s.cm && s.cm.length) || (s.cmt && s.cmt.length)) comments.push(i);
        if (s.hide) hidden.push(i);
        if (/https?:\/\//i.test(s.h || '')) extImgs.push(i);
      });
      let authorMeta = '';
      try { authorMeta = localStorage.getItem('slidebeta-author') || ''; } catch (_) {}
      const hasMeta = !!(deck.foot || deck.brand || deck.logo || authorMeta);
      let persistedKeys = 0;
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (/^(sf_key|apiKey|gemini|openai|anthropic|groq)/i.test(k) && localStorage.getItem(k)) persistedKeys++;
        }
      } catch (_) {}
      return { notes, comments, hidden, extImgs, hasMeta, authorMeta, persistedKeys };
    }

    function scrubDeck(opts) {
      opts = opts || {};
      try { if (typeof hpush === 'function') hpush(); } catch (_) {}
      let count = 0;
      if (opts.hidden) {
        const before = deck.slides.length;
        deck.slides = deck.slides.filter((s) => !s.hide);
        if (!deck.slides.length) deck.slides = [{ h: '<div class="fx" style="left:60px;top:40px;width:840px"><h1 contenteditable="true">Slide 1</h1></div>', n: '' }];
        count += before - deck.slides.length;
        if (cur >= deck.slides.length) cur = Math.max(0, deck.slides.length - 1);
      }
      (deck.slides || []).forEach((s) => {
        if (opts.notes && s.n) { s.n = ''; count++; }
        if (opts.comments && (s.cm || s.cmt)) { delete s.cm; delete s.cmt; count++; }
      });
      if (opts.meta) {
        delete deck.foot; delete deck.brand; delete deck.logo;
        try { localStorage.removeItem('slidebeta-author'); } catch (_) {}
        count++;
      }
      if (opts.keys && window.sfScrubChatSecrets) { window.sfScrubChatSecrets(); count++; }
      render();
      save();
      return count;
    }

    let inspDlg = null;
    function openDocInspector() {
      if (!inspDlg) {
        inspDlg = document.createElement('dialog');
        inspDlg.id = 'sfv_insp';
        inspDlg.className = 'sfv-modal';
        inspDlg.setAttribute('aria-label', 'Document Inspector');
        document.body.appendChild(inspDlg);
      }
      function paint() {
        const info = inspectDeck();
        inspDlg.innerHTML =
          '<div class="sfv-hd"><b>Document Inspector</b><button type="button" class="btn p" id="sfv_in_close">Close</button></div>' +
          '<p style="font-size:13px;opacity:.85">Check your presentation for private speaker notes, review comments, hidden slides, author/footer metadata, or persisted API keys before sharing.</p>' +
          `<div class="sfv-out-card" style="display:flex;justify-content:space-between;align-items:center"><div><b>Speaker notes</b><div>${info.notes.length} slide(s) contain speaker notes</div></div><button type="button" class="btn" id="sfv_rm_notes" ${info.notes.length ? '' : 'disabled'}>Remove notes</button></div>` +
          `<div class="sfv-out-card" style="display:flex;justify-content:space-between;align-items:center"><div><b>Review comments</b><div>${info.comments.length} slide(s) have comment threads</div></div><button type="button" class="btn" id="sfv_rm_cm" ${info.comments.length ? '' : 'disabled'}>Remove comments</button></div>` +
          `<div class="sfv-out-card" style="display:flex;justify-content:space-between;align-items:center"><div><b>Author / Footer / Brand metadata</b><div>${info.hasMeta ? 'Metadata present' + (info.authorMeta ? ' (' + esc(info.authorMeta) + ')' : '') : 'Clean'}</div></div><button type="button" class="btn" id="sfv_rm_meta" ${info.hasMeta ? '' : 'disabled'}>Scrub metadata</button></div>` +
          `<div class="sfv-out-card" style="display:flex;justify-content:space-between;align-items:center"><div><b>Hidden slides</b><div>${info.hidden.length} hidden slide(s)</div></div><button type="button" class="btn" id="sfv_rm_hid" ${info.hidden.length ? '' : 'disabled'}>Delete hidden slides</button></div>` +
          `<div class="sfv-out-card" style="display:flex;justify-content:space-between;align-items:center"><div><b>API Keys in storage</b><div>${info.persistedKeys} key entry(s) in localStorage</div></div><button type="button" class="btn" id="sfv_rm_keys" ${info.persistedKeys ? '' : 'disabled'}>Wipe saved keys</button></div>`;
        q('#sfv_in_close', inspDlg).onclick = () => inspDlg.close();
        q('#sfv_rm_notes', inspDlg).onclick = () => { scrubDeck({ notes: true }); paint(); toast('Speaker notes scrubbed'); };
        q('#sfv_rm_cm', inspDlg).onclick = () => { scrubDeck({ comments: true }); paint(); toast('Comments scrubbed'); };
        q('#sfv_rm_meta', inspDlg).onclick = () => { scrubDeck({ meta: true }); paint(); toast('Metadata scrubbed'); };
        q('#sfv_rm_hid', inspDlg).onclick = () => { scrubDeck({ hidden: true }); paint(); toast('Hidden slides removed'); };
        q('#sfv_rm_keys', inspDlg).onclick = () => { scrubDeck({ keys: true }); paint(); toast('Saved keys wiped'); };
      }
      paint();
      if (!inspDlg.open) inspDlg.showModal();
    }

    // =========================================================================
    // 6. MULTI-TAB LIVE COLLABORATION SYNC (BroadcastChannel)
    // =========================================================================
    const clientId = 'tab-' + Math.random().toString(36).slice(2, 8);
    let syncOn = false, applyingRemote = false, bc = null;
    const peers = new Map();
    const collabPill = document.createElement('button');
    collabPill.type = 'button';
    collabPill.id = 'sf_collab_pill';
    collabPill.title = 'Live multi-tab sync over BroadcastChannel (same browser origin)';
    collabPill.textContent = 'Sync: off';

    function updatePill() {
      const n = peers.size;
      collabPill.classList.toggle('on', syncOn);
      collabPill.textContent = syncOn ? `Live (${n + 1} tab${n ? 's' : ''})` : 'Sync: off';
    }
    function ensureBC() {
      if (bc || typeof BroadcastChannel !== 'function') return bc;
      bc = new BroadcastChannel('slidebeta-collab-v1');
      bc.onmessage = (ev) => {
        const d = ev.data;
        if (!d || d.sender === clientId) return;
        if (d.type === 'hello' || d.type === 'ping') {
          peers.set(d.sender, { ts: Date.now(), slide: d.slide || 0 });
          updatePill();
          if (d.type === 'hello' && syncOn) bc.postMessage({ type: 'ping', sender: clientId, slide: cur });
        } else if (d.type === 'bye') {
          peers.delete(d.sender);
          updatePill();
        } else if (d.type === 'deck' && syncOn && d.payload) {
          applyingRemote = true;
          try {
            const incoming = JSON.parse(d.payload);
            if (Array.isArray(incoming.slides) && incoming.slides.length) {
              deck.slides = incoming.slides;
              if (incoming.theme) deck.theme = incoming.theme;
              if (typeof cur === 'number' && cur >= deck.slides.length) cur = deck.slides.length - 1;
              render();
              save();
            }
          } catch (_) {}
          applyingRemote = false;
        }
      };
      addEventListener('beforeunload', () => { try { bc && bc.postMessage({ type: 'bye', sender: clientId }); } catch (_) {} });
      return bc;
    }
    function toggleCollabSync(force) {
      syncOn = typeof force === 'boolean' ? force : !syncOn;
      ensureBC();
      if (bc) {
        if (syncOn) {
          bc.postMessage({ type: 'hello', sender: clientId, slide: cur });
          bc.postMessage({ type: 'deck', sender: clientId, ts: Date.now(), payload: JSON.stringify({ slides: deck.slides, theme: deck.theme }) });
        } else {
          bc.postMessage({ type: 'bye', sender: clientId });
          peers.clear();
        }
      }
      updatePill();
      toast(syncOn ? 'Live multi-tab sync enabled' : 'Live sync off');
    }
    collabPill.onclick = () => toggleCollabSync();
    const origCommit = window.commit;
    if (typeof origCommit === 'function' && !origCommit.__sfCollab) {
      window.commit = function () {
        const res = origCommit.apply(this, arguments);
        if (syncOn && !applyingRemote && bc) {
          try { bc.postMessage({ type: 'deck', sender: clientId, ts: Date.now(), payload: JSON.stringify({ slides: deck.slides, theme: deck.theme }) }); } catch (_) {}
        }
        return res;
      };
      window.commit.__sfCollab = 1;
    }

    // =========================================================================
    // 7. WIRE INTO TOOLBARS (#tools) & RIBBON (View & Review & Home)
    // =========================================================================
    const tools = q('#tools');
    function mkTool(id, label, title, fn) {
      if (q('#' + id) || !tools) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn'; b.id = id; b.textContent = label; b.title = title; b.onclick = fn;
      tools.appendChild(b);
    }
    mkTool('sfv_out_btn', 'Outline view', 'Edit slide titles, bullets and speaker notes in an interactive outline', openOutline);
    mkTool('sfv_read_btn', 'Reading view', 'Full-window reading preview with slide navigation', openReading);
    mkTool('sfv_np_btn', 'Notes page', 'View and edit speaker notes paired with slide preview', openNotesPage);
    mkTool('sfv_pos_btn', 'X/Y/W/H', 'Toggle precision position, size and rotation bar', () => togglePosBar());
    mkTool('sfv_gram_btn', 'Grammar', 'Run rule-based grammar and style check with 1-click fixes', openGrammar);
    mkTool('sfv_insp_btn', 'Doc Inspector', 'Inspect and scrub notes, comments, metadata and hidden slides', openDocInspector);
    if (tools) tools.appendChild(collabPill);

    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs) {
        if (rb.tabs.View) {
          const vg = rb.tabs.View.find((g) => g[0] === 'Views');
          if (vg) {
            ['#sfv_out_btn', '#sfv_read_btn', '#sfv_np_btn'].forEach((id) => { if (vg[1].indexOf(id) < 0) vg[1].push(id); });
          }
          const sg = rb.tabs.View.find((g) => g[0] === 'Show');
          if (sg && sg[1].indexOf('#sfv_pos_btn') < 0) sg[1].push('#sfv_pos_btn');
        }
        if (rb.tabs.Review) {
          const pg = rb.tabs.Review.find((g) => g[0] === 'Proofing');
          if (pg && pg[1].indexOf('#sfv_gram_btn') < 0) pg[1].push('#sfv_gram_btn');
          const dg = rb.tabs.Review.find((g) => g[0] === 'Deck');
          if (dg && dg[1].indexOf('#sfv_insp_btn') < 0) dg[1].push('#sfv_insp_btn');
          const cg = rb.tabs.Review.find((g) => g[0] === 'Comments');
          if (cg && cg[1].indexOf('#sf_collab_pill') < 0) cg[1].push('#sf_collab_pill');
        }
        rb.render && rb.render();
      }
    } catch (_) {}

    window.sfViewsPro = {
      openOutline,
      openReading,
      closeReading,
      openNotesPage,
      togglePosBar,
      syncPosBar,
      scanGrammar: scanDeckGrammar,
      openGrammar,
      inspectDeck,
      scrubDeck,
      openDocInspector,
      toggleCollabSync,
      extractSlideOutline,
      applyOutlineToSlide
    };
    window.sfGrammar = { scan: scanDeckGrammar, fix: applyGrammarFix, open: openGrammar };
    window.sfDocInspect = { scan: inspectDeck, scrub: scrubDeck, open: openDocInspector };
    window.sfCollabSync = { toggle: toggleCollabSync, isOn: () => syncOn, clientId, peerCount: () => peers.size };
  } catch (err) {
    console.warn('sfViewsPro init:', err);
  }
})();
