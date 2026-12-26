/* Tables as a grid of cells that know their row, column and span, so rows and columns can be added,
   removed and merged without losing the look of the cells that stay. */
import { attrsOf, buildStyle, decodeHtml, findAll, openTag, parseStyle, parseTree } from './html-tree.js';

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cellHtml = (v) => esc(v).replace(/\n/g, '<br>');
const cellText = (h) => decodeHtml(h.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|li)>/gi, '\n').replace(/<[^>]+>/g, '')).trim();

/* the styles the app offers, by name or code; older codes from earlier versions still work */
export const TABLE_STYLES = { bs: 'Basic', ac: 'Accent', a2: 'Accent 2', dk: 'Dark header', gr: 'Light grid', mg: 'Medium grid', mn: 'Minimal', ol: 'Outline', sf: 'Soft', cb: 'Colour tiles', mo: 'Mono' };
export function tableStyleCode(name) {
  const k = String(name).toLowerCase().trim();
  if (TABLE_STYLES[k]) return k;
  const hit = Object.keys(TABLE_STYLES).find((c) => TABLE_STYLES[c].toLowerCase() === k || TABLE_STYLES[c].toLowerCase().replace('colour', 'color') === k);
  if (!hit) throw new Error(`There is no table style "${name}". Use one of: ${Object.entries(TABLE_STYLES).map(([c, n]) => `${c} (${n})`).join(', ')}`);
  return hit;
}
export const TABLE_FLAGS = { headerRow: 'h', bandedRows: 'r', totalRow: 't', firstColumn: 'f', lastColumn: 'l', bandedColumns: 'c' };

export function buildTableHtml(rows, tableStyle = 'ac') {
  const list = rows && rows.length ? rows : [['Header 1', 'Header 2'], ['Row 1', '100']], cols = Math.max(1, ...list.map((r) => r.length));
  const trs = list.map((r, i) => `<tr>${Array.from({ length: cols }, (_, k) => { const t = i ? 'td' : 'th'; return `<${t} contenteditable="true">${cellHtml(r[k])}</${t}>`; }).join('')}</tr>`).join('');
  return `<table class="tbl" data-t6s="${esc(tableStyleCode(tableStyle))}" data-t6o="hr"><tbody>${trs}</tbody></table>`;
}

export class Grid {
  constructor(html) {
    this.html = html;
    this.table = findAll(parseTree(html), (n) => n.tag === 'table')[0];
    if (!this.table) throw new Error('This object is not a table');
    this.cells = []; this.rowAttrs = []; this.cols = 0;
    const taken = [];
    findAll(this.table, (n) => n.tag === 'tr').forEach((tr, r) => {
      this.rowAttrs.push({ ...attrsOf(tr) });
      let c = 0;
      tr.kids.filter((n) => /^t[dh]$/.test(n.tag)).forEach((n) => {
        while (taken[r]?.[c]) c++;
        const a = { ...attrsOf(n) }, cell = { r, c, rs: Math.max(1, +a.rowspan || 1), cs: Math.max(1, +a.colspan || 1), tag: n.tag, attrs: a, html: html.slice(n.openEnd, n.close) };
        delete a.rowspan; delete a.colspan;
        for (let i = r; i < r + cell.rs; i++) for (let k = c; k < c + cell.cs; k++) (taken[i] = taken[i] || [])[k] = 1;
        this.cells.push(cell); c += cell.cs; this.cols = Math.max(this.cols, c);
      });
    });
    this.colTags = findAll(this.table, (n) => n.tag === 'col').map((n) => n.open);
  }
  get rows() { return this.rowAttrs.length; }
  at(r, c) { return this.cells.find((x) => r >= x.r && r < x.r + x.rs && c >= x.c && c < x.c + x.cs); }
  need(r, c) {
    const x = this.at(r, c);
    if (!x) throw new Error(`There is no cell at row ${r}, column ${c}. The table has ${this.rows} rows and ${this.cols} columns, counted from 0`);
    return x;
  }
  values() { return this.rowAttrs.map((_, r) => Array.from({ length: this.cols }, (_, c) => { const x = this.at(r, c); return x && x.r === r && x.c === c ? cellText(x.html) : ''; })); }
  set(cell, value) { cell.html = cellHtml(value); }
  /* a new cell looks like its neighbour but does not copy values the user set for that one cell */
  blank(r, c, like) { const a = { contenteditable: 'true' }; if (like) { const st = like.attrs.style; if (st) a.style = st; if (like.attrs['data-t6r']) a['data-t6r'] = like.attrs['data-t6r']; } return { r, c, rs: 1, cs: 1, tag: like ? like.tag : 'td', attrs: a, html: '' }; }
  addRow(at, values = []) {
    const n = Math.max(0, Math.min(this.rows, at == null ? this.rows : at)), copy = Math.max(0, Math.min(this.rows - 1, n === 0 ? 0 : n - 1 || 1));
    const like = Array.from({ length: this.cols }, (_, c) => this.at(copy, c)), header = this.cells.some((x) => x.tag === 'th' && x.r === 0);
    this.cells.forEach((x) => { if (x.r >= n) x.r++; else if (x.r + x.rs > n) x.rs++; });
    this.rowAttrs.splice(n, 0, { ...(this.rowAttrs[copy] || {}) });
    for (let c = 0; c < this.cols; c++) if (!this.at(n, c)) { const x = this.blank(n, c, like[c]); x.tag = n === 0 && header ? 'th' : 'td'; x.html = cellHtml(values[c]); this.cells.push(x); }
    if (n === 0 && header) this.cells.forEach((x) => { if (x.r === 1) x.tag = 'td'; });
  }
  addColumn(at, values = []) {
    const n = Math.max(0, Math.min(this.cols, at == null ? this.cols : at)), copy = Math.max(0, n - 1), like = this.rowAttrs.map((_, r) => this.at(r, copy));
    this.cells.forEach((x) => { if (x.c >= n) x.c++; else if (x.c + x.cs > n) x.cs++; });
    this.cols++; this.colTags = [];
    for (let r = 0; r < this.rows; r++) if (!this.at(r, n)) { const x = this.blank(r, n, like[r]); x.html = cellHtml(values[r]); this.cells.push(x); }
  }
  deleteRow(n) {
    if (this.rows <= 1) throw new Error('Cannot delete the last remaining row');
    if (!(n >= 0 && n < this.rows)) throw new Error(`There is no row ${n}; the table has ${this.rows} rows, counted from 0`);
    this.cells.forEach((x) => { if (x.r > n) x.r--; else if (x.r + x.rs > n) x.rs--; });
    this.cells = this.cells.filter((x) => x.rs > 0); this.rowAttrs.splice(n, 1);
  }
  deleteColumn(n) {
    if (this.cols <= 1) throw new Error('Cannot delete the last remaining column');
    if (!(n >= 0 && n < this.cols)) throw new Error(`There is no column ${n}; the table has ${this.cols} columns, counted from 0`);
    this.cells.forEach((x) => { if (x.c > n) x.c--; else if (x.c + x.cs > n) x.cs--; });
    this.cells = this.cells.filter((x) => x.cs > 0); this.cols--; this.colTags.splice(n, 1);
  }
  merge(r1, c1, r2, c2) {
    [r1, r2] = [Math.min(r1, r2), Math.max(r1, r2)]; [c1, c2] = [Math.min(c1, c2), Math.max(c1, c2)];
    this.need(r1, c1); this.need(r2, c2);
    for (let again = true; again; ) { /* grow until no merged cell is cut in half */
      again = false;
      this.cells.forEach((x) => { if (x.r > r2 || x.c > c2 || x.r + x.rs <= r1 || x.c + x.cs <= c1) return; const b = [Math.min(r1, x.r), Math.min(c1, x.c), Math.max(r2, x.r + x.rs - 1), Math.max(c2, x.c + x.cs - 1)]; if (b[0] !== r1 || b[1] !== c1 || b[2] !== r2 || b[3] !== c2) { [r1, c1, r2, c2] = b; again = true; } });
    }
    const inside = this.cells.filter((x) => x.r >= r1 && x.r <= r2 && x.c >= c1 && x.c <= c2).sort((a, b) => a.r - b.r || a.c - b.c), keep = inside[0];
    if (inside.length < 2) throw new Error('Choose at least two cells to merge');
    keep.html = inside.filter((x) => cellText(x.html)).map((x) => x.html).join('<br>'); keep.rs = r2 - r1 + 1; keep.cs = c2 - c1 + 1;
    this.cells = this.cells.filter((x) => x === keep || !inside.includes(x));
    return { startRow: r1, startCol: c1, endRow: r2, endCol: c2 };
  }
  split(r, c) {
    const x = this.need(r, c);
    if (x.rs === 1 && x.cs === 1) throw new Error('That cell is not merged');
    const { rs, cs } = x; x.rs = x.cs = 1;
    for (let i = x.r; i < x.r + rs; i++) for (let k = x.c; k < x.c + cs; k++) if (!this.at(i, k)) this.cells.push(this.blank(i, k, x));
  }
  style(cell, css) { const st = parseStyle(cell.attrs.style); Object.entries(css).forEach(([k, v]) => { if (v != null) st[k] = v; }); cell.attrs.style = buildStyle(st); }
  tableHtml(change) {
    const a = { ...attrsOf(this.table) }; if (change) change(a);
    const rows = this.rowAttrs.map((ra, r) => openTag('tr', ra) + this.cells.filter((x) => x.r === r).sort((p, q) => p.c - q.c).map((x) => `${openTag(x.tag, { ...(x.rs > 1 ? { rowspan: x.rs } : {}), ...(x.cs > 1 ? { colspan: x.cs } : {}), ...x.attrs })}${x.html}</${x.tag}>`).join('') + '</tr>').join('');
    return `${openTag('table', a)}${this.colTags.length === this.cols ? `<colgroup>${this.colTags.join('')}</colgroup>` : ''}<tbody>${rows}</tbody></table>`;
  }
  toHtml(change) { return this.html.slice(0, this.table.start) + this.tableHtml(change) + this.html.slice(this.table.end); }
}

export function readTable(html) {
  try {
    const g = new Grid(html), a = attrsOf(g.table), o = a['data-t6o'] != null ? a['data-t6o'] : g.cells.some((x) => x.tag === 'th') ? 'h' : '';
    return { rows: g.values(), style: a['data-t6s'] || '', options: Object.keys(TABLE_FLAGS).filter((k) => o.includes(TABLE_FLAGS[k])), merged: g.cells.filter((x) => x.rs * x.cs > 1).map((x) => ({ startRow: x.r, startCol: x.c, endRow: x.r + x.rs - 1, endCol: x.c + x.cs - 1 })) };
  } catch { return { rows: [], style: '', options: [], merged: [] }; }
}
