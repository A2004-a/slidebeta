/* Reads slide HTML into a tree that remembers where every element sits in the text.
   Edits are made by replacing exact ranges, so everything an edit does not touch stays byte for byte the same. */
const VOID = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;
const TAG = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g;

const NAMED = { lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', amp: '&' };
export function decodeHtml(s) {
  return String(s == null ? '' : s).replace(/&(?:(lt|gt|quot|apos|nbsp|amp)|#(\d+)|#x([\da-f]+));/gi, (m, n, d, x) => (n ? NAMED[n.toLowerCase()] : codePoint(d ? +d : parseInt(x, 16), m)));
}
const codePoint = (n, m) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m);

export function parseAttrs(tag) {
  const out = {};
  const re = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+)))?/g;
  const body = tag.replace(/^<[a-zA-Z][\w:-]*/, '').replace(/\/?>$/, '');
  for (let m; (m = re.exec(body)); ) out[m[1].toLowerCase()] = decodeHtml(m[2] ?? m[3] ?? m[4] ?? '');
  return out;
}

/** Splits CSS on the semicolons that are not inside quotes or brackets, so data: pictures survive. */
export function parseStyle(css) {
  const map = {};
  let depth = 0, quote = '', from = 0;
  const text = `${css || ''};`;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === '\\') i++; else if (c === quote) quote = ''; continue; }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')') depth = Math.max(0, depth - 1);
    else if (c === ';' && !depth) {
      const part = text.slice(from, i), k = part.indexOf(':');
      if (k > 0) map[part.slice(0, k).trim().toLowerCase()] = part.slice(k + 1).trim();
      from = i + 1;
    }
  }
  return map;
}
export const buildStyle = (map) => Object.entries(map).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `${k}:${v}`).join(';');

export function parseTree(html) {
  const root = { tag: '', kids: [], parent: null, start: 0, openEnd: 0, close: html.length, end: html.length };
  let at = root;
  TAG.lastIndex = 0;
  for (let m; (m = TAG.exec(html)); ) {
    if (!m[2]) continue;
    const tag = m[2].toLowerCase();
    if (m[1]) {
      let n = at;
      while (n !== root && n.tag !== tag) n = n.parent;
      if (n === root) continue;
      while (at !== n) { at.close = at.end = m.index; at = at.parent; }
      n.close = m.index; n.end = TAG.lastIndex; at = n.parent;
      continue;
    }
    const node = { tag, kids: [], parent: at, start: m.index, openEnd: TAG.lastIndex, close: TAG.lastIndex, end: TAG.lastIndex, open: m[0] };
    at.kids.push(node);
    if (!VOID.test(tag) && !/\/>$/.test(m[0])) { node.close = node.end = html.length; at = node; }
  }
  return root;
}

export const attrsOf = (n) => n.attrs || (n.attrs = n.open ? parseAttrs(n.open) : {});
export const styleOf = (n) => parseStyle(attrsOf(n).style);
export const hasClass = (n, c) => (` ${attrsOf(n).class || ''} `).includes(` ${c} `);
export function walk(n, fn) { for (const k of n.kids) if (fn(k) !== false) walk(k, fn); }
export function findAll(n, test) { const out = []; walk(n, (k) => { if (test(k)) out.push(k); }); return out; }

/** Applies [{start, end, text}] to the string, last one first. */
export function splice(html, edits) {
  return edits.slice().sort((a, b) => b.start - a.start || b.end - a.end).reduce((h, e) => h.slice(0, e.start) + e.text + h.slice(e.end), html);
}

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function openTag(tag, attrs) {
  return `<${tag}${Object.entries(attrs).filter(([k, v]) => v != null && !(v === '' && /^(class|style|alt-x)$/.test(k))).map(([k, v]) => (v === '' ? ` ${k}` : ` ${k}="${escAttr(v)}"`)).join('')}>`;
}
/** An edit that changes the attributes of a node; fn gets (attrs, style) and may change both. */
export function editOpen(node, fn) {
  const attrs = { ...attrsOf(node) }, style = parseStyle(attrs.style);
  fn(attrs, style);
  attrs.style = buildStyle(style);
  const shut = /\/>$/.test(node.open) && !VOID.test(node.tag);
  return { start: node.start, end: node.openEnd, text: openTag(node.tag, attrs).replace(/>$/, shut ? '/>' : '>') };
}
