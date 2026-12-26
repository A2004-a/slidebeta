/* Changes to one object's HTML, written the way the editor writes them, so the app, its undo and its exports all understand the result. */
import { attrsOf, buildStyle, editOpen, findAll, hasClass, openTag, parseStyle, parseTree, splice, styleOf } from './html-tree.js';
import { escHtml, extractBalancedFxBlocks, findObject, listObjects, rebuildFxTag, replaceElementById, sanitizeSafeUrl, uid } from './slide-dom.js';
import { findShape, shapeSvg } from '../live/shapes.js';

const TEXT = /^(h[1-6]|p|ul|ol|blockquote|pre)$/;
const INHERIT = 'font-size:inherit;line-height:inherit';
const num = (v, d) => { const n = parseFloat(v); return Number.isFinite(n) ? n : d; };
const px = (n) => `${Math.round(n * 10) / 10}px`;

/** A CSS value that stays one value: no way to add another property, a tag or a script. */
export function cssValue(v, what = 'value') {
  const s = String(v == null ? '' : v).trim().replace(/"/g, "'");
  const bare = s.replace(/url\('data:image\/(png|jpe?g|gif|webp|svg\+xml)[^']*'\)/gi, '');
  if (/[;{}<>]|expression|javascript:|\/\*/i.test(bare) || /url\((?!'?https:\/\/)/i.test(bare)) throw new Error(`"${s.slice(0, 60)}" cannot be used as a ${what}. Give one CSS value, for example #1f5fd1 or linear-gradient(135deg,#123456,#abcdef)`);
  return s;
}

// ---------- text ----------
/** Bold, italic, code, strikethrough and links inside one line of Markdown. */
export function inline(s) {
  const keep = [], hold = (h) => `\u0001${keep.push(h) - 1}\u0002`;
  let t = String(s).replace(/`([^`]+)`/g, (_, c) => hold(`<code>${escHtml(c)}</code>`));
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) => { const u = sanitizeSafeUrl(url, false); return u ? hold(anchor(u, escHtml(label))) : m; });
  t = escHtml(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/__([^_]+)__/g, '<b>$1</b>').replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>').replace(/(^|[^\w])_([^_\s][^_]*)_(?!\w)/g, '$1<i>$2</i>').replace(/~~([^~]+)~~/g, '<s>$1</s>');
  return t.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]);
}
export function anchor(url, inner) {
  const go = /^#(?:slide-)?(\d+)$/.exec(url), back = url === '#back', st = 'color:var(--ac,#60a5fa);text-decoration:underline';
  if (go || back) return `<a data-sfl="1" href="#" data-go="${back ? 0 : go[1]}" style="${st}">${inner}</a>`;
  return `<a data-sfl="1" href="${escHtml(url)}"${/^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : ''} style="${st}">${inner}</a>`;
}
const LI = /^(\s*)(?:([-*•])|(\d+)[.)])\s+(.*)$/;

/** Lines become list items; two spaces or a tab start a level inside the item above. */
function listHtml(lines, tag, open, line) {
  const items = lines.filter((l) => l.trim()).map((l) => { const m = LI.exec(l), pad = /^\s*/.exec(l)[0].replace(/\t/g, '  ').length; return { d: Math.min(4, Math.floor(pad / 2)), t: m ? m[4] : l.trim() }; });
  let i = 0;
  const level = (d) => { let h = ''; while (i < items.length && items[i].d >= d) { const it = items[i++]; const kids = i < items.length && items[i].d > it.d ? level(items[i].d) : ''; h += `<li style="${INHERIT};margin:0 0 .3em">${line(it.t)}${kids}</li>`; } return d === (items[0] ? items[0].d : 0) && !open.done ? ((open.done = 1), open.tag + h + `</${tag}>`) : `<${tag} style="margin:0;padding-left:1.15em;${INHERIT}">${h}</${tag}>`; };
  let out = '';
  while (i < items.length) out += level(items[i].d);
  return out || `${open.tag}</${tag}>`;
}
const blockOpen = (tag, edit = true) => `<${tag}${edit ? ' contenteditable="true"' : ''} style="margin:0${/^[uo]l$/.test(tag) ? ';padding-left:1.15em' : ''};${INHERIT}">`;

/** format: plain | bullets | numbers | markdown. Returns block elements that take their size from the box they are in. */
export function textBlocks(text, format = 'plain', tag = 'p') {
  const lines = String(text == null ? '' : text).replace(/\r\n?/g, '\n').split('\n');
  if (format === 'bullets' || format === 'numbers') { const t = format === 'bullets' ? 'ul' : 'ol'; return listHtml(lines, t, { tag: blockOpen(t) }, escHtml); }
  if (format !== 'markdown') return `${blockOpen(tag)}${lines.map(escHtml).join('<br>')}</${tag}>`;
  const out = [];
  for (let i = 0; i < lines.length; ) {
    const m = LI.exec(lines[i]);
    if (m) { const run = [], t = m[2] ? 'ul' : 'ol'; while (i < lines.length && LI.test(lines[i])) run.push(lines[i++]); out.push(listHtml(run, t, { tag: blockOpen(t) }, inline)); continue; }
    const h = /^(#{1,3})\s+(.*)$/.exec(lines[i]);
    if (h) { out.push(`<h${h[1].length} contenteditable="true" style="margin:0 0 .3em;font-size:${[1.6, 1.35, 1.15][h[1].length - 1]}em;line-height:1.2">${inline(h[2])}</h${h[1].length}>`); i++; continue; }
    if (lines[i].trim()) out.push(`${blockOpen('p').replace('margin:0', 'margin:0 0 .5em')}${inline(lines[i].trim())}</p>`);
    i++;
  }
  return out.join('') || `${blockOpen('p')}</p>`;
}

const editable = (n) => attrsOf(n).contenteditable === 'true';
function leaves(root) {
  const out = [];
  const go = (n) => n.kids.forEach((k) => { if (/^(svg|style|script|table)$/.test(k.tag) || hasClass(k, 'chart')) return; if (TEXT.test(k.tag) || editable(k)) out.push(k); else go(k); });
  go(root);
  return out;
}
/* new words in an element that keeps its tag, place and look */
function refill(html, n, text, format) {
  const open = html.slice(n.start, n.openEnd);
  if (/^[uo]l$/.test(n.tag)) return listHtml(String(text).split('\n'), n.tag, { tag: open }, format === 'markdown' ? inline : escHtml);
  const lines = String(text).split('\n');
  return `${open}${(format === 'markdown' ? lines.map(inline) : lines.map(escHtml)).join('<br>')}</${n.tag}>`;
}

/** Replaces the words of an object. Its size, colours, list style and any drawing in it stay. */
export function setText(html, id, text, format) {
  return replaceElementById(html, id, (blk, attrs, st, o) => {
    const tree = parseTree(blk.outerHtml), self = tree.kids[0], list = format === 'bullets' || format === 'numbers' || format === 'markdown';
    if (TEXT.test(self.tag)) {
      if (!format || format === 'plain' || (format === 'markdown' && !/\n/.test(text))) return refill(blk.outerHtml, self, text, format);
      const tag = format === 'numbers' ? 'ol' : format === 'bullets' ? 'ul' : LI.test(String(text).split('\n')[0]) ? (/^\s*\d/.test(text) ? 'ol' : 'ul') : self.tag;
      return refill(rebuildFxTag(attrs, st, '', tag), parseTree(rebuildFxTag(attrs, st, '', tag)).kids[0], text, format === 'markdown' ? 'markdown' : 'plain');
    }
    if (/^(table|img|video|audio)$/.test(self.tag) || findAll(self, (n) => /^(table|img|video|audio)$/.test(n.tag) || hasClass(n, 'chart')).length || hasClass(self, 'chart')) throw new Error(`"${id}" is a ${o.kind || 'table, chart or picture'}, not text. Use the tools for that kind of object`);
    const L = leaves(self), inner = (h) => blk.openTag + h + `</${self.tag}>`;
    if (!L.length) {
      const drawn = findAll(self, (n) => n.tag === 'svg').length;
      if (drawn) return inner(blk.innerHtml + shapeText(text, format, readable(st.color)));
      return inner(list || !editable(self) ? textBlocks(text, format) : String(text).split('\n').map(escHtml).join('<br>'));
    }
    if (L.length === 1 && !(list && L[0].tag !== (format === 'numbers' ? 'ol' : 'ul') && format !== 'markdown') && !(format === 'markdown' && /\n/.test(text))) return splice(blk.outerHtml, [{ start: L[0].start, end: L[0].end, text: refill(blk.outerHtml, L[0], text, format) }]);
    const lines = String(text).split('\n');
    if (L.length > 1 && !list && lines.length === L.length) return splice(blk.outerHtml, L.map((n, i) => ({ start: n.start, end: n.end, text: refill(blk.outerHtml, n, lines[i]) })));
    if (L.every((n) => n.parent === L[0].parent)) {
      const from = L[0].start, to = L[L.length - 1].end, first = L.find((n) => /^p$/.test(n.tag));
      return blk.outerHtml.slice(0, from) + (list || !first ? textBlocks(text, format) : lines.map((l) => refill(blk.outerHtml, first, l)).join('')) + blk.outerHtml.slice(to);
    }
    throw new Error(`"${id}" holds ${L.length} separate texts. Send ${L.length} lines, one for each: ${L.map((n) => JSON.stringify(blk.outerHtml.slice(n.openEnd, n.close).replace(/<[^>]+>/g, ' ').trim().slice(0, 30))).join(', ')}`);
  });
}

/* text on top of a drawn shape */
export function shapeText(text, format, color = '#ffffff', size = 20) {
  return `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;text-align:center;padding:8%;box-sizing:border-box;font-size:${size}px;line-height:1.25;color:${color}">${textBlocks(text, format)}</div>`;
}
/** Black or white, whichever can be read on this colour. */
export function readable(css) {
  const c = toRgb(css);
  return !c || (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) < 165 ? '#ffffff' : '#1f2430';
}
export function toRgb(css) {
  const s = String(css || ''), h = /#([\da-f]{6}|[\da-f]{3})(?![\da-f])/i.exec(s);
  if (h) { const x = h[1].length === 3 ? h[1].replace(/./g, '$&$&') : h[1]; return [0, 2, 4].map((i) => parseInt(x.substr(i, 2), 16)); }
  const m = /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(s);
  return m ? [+m[1], +m[2], +m[3]].map(Math.round) : NAMES[s.trim().toLowerCase()] || null;
}
const NAMES = { white: [255, 255, 255], black: [0, 0, 0], red: [255, 0, 0], green: [0, 128, 0], blue: [0, 0, 255], yellow: [255, 255, 0], orange: [255, 165, 0], purple: [128, 0, 128], gray: [128, 128, 128], grey: [128, 128, 128], navy: [0, 0, 128], teal: [0, 128, 128], pink: [255, 192, 203], gold: [255, 215, 0], silver: [192, 192, 192], brown: [165, 42, 42] };
export const toHex = (css) => { const c = toRgb(css); return c && `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`; };

const SPREAD = { 'font-size': /^(h[1-6]|p|ul|ol|li|blockquote|pre|td|th|table)$/, 'line-height': /^(h[1-6]|p|ul|ol|li|blockquote|pre|td|th|table)$/, 'font-family': /^(h[1-6]|p|ul|ol|li|blockquote|pre|td|th|table)$/, 'font-weight': /^(h[1-6]|p|li|b|strong|td|th)$/, 'font-style': /^(i|em|p|li|h[1-6])$/, color: /^(h[1-6]|p|ul|ol|li|td|th|table)$/, 'letter-spacing': /^(h[1-6]|p|li)$/, 'text-align': /^(h[1-6]|p|ul|ol|li|td|th)$/ };

/** Text styles for a whole object, or only for the words in `match`. Values the parts inside had of their own give way. */
export function formatText(html, id, css, match) {
  const props = Object.entries(css).filter(([, v]) => v != null);
  if (match) return formatWords(html, id, props, match);
  return replaceElementById(html, id, (blk) => {
    const self = parseTree(blk.outerHtml).kids[0], drawn = findAll(self, (n) => n.tag === 'svg' && attrsOf(n).preserveaspectratio === 'none').length > 0;
    const inside = findAll(self, (n) => !within(n, 'svg'));
    /* a drawn shape takes its fill from "color", so text styles go on the text on top of it */
    const hosts = drawn ? self.kids.filter((k) => k.tag !== 'svg') : [self];
    if (drawn && !hosts.length) throw new Error(`"${id}" has no text yet. Add some with update_text first`);
    const edits = inside.filter((n) => !hosts.includes(n)).map((n) => {
      const st = styleOf(n), hit = props.filter(([k]) => (st[k] != null && st[k] !== 'inherit') || (SPREAD[k] && SPREAD[k].test(n.tag) && st[k] !== 'inherit') || (k === 'text-decoration' && /^(u|s|strike|del)$/.test(n.tag)));
      return hit.length ? editOpen(n, (a, s) => hit.forEach(([k]) => { if (SPREAD[k] && SPREAD[k].test(n.tag)) s[k] = 'inherit'; else delete s[k]; })) : null;
    }).filter(Boolean);
    hosts.forEach((h) => edits.push(editOpen(h, (a, s) => props.forEach(([k, v]) => { if (k === 'background-color' && drawn) return; s[k] = v; }))));
    let out = splice(blk.outerHtml, edits);
    if (css['text-decoration'] != null) out = out.replace(/<(\/?)(u|s|strike|del)(?=[\s>])/gi, '<$1span');
    return out;
  });
}
const within = (n, tag) => { for (let p = n; p; p = p.parent) if (p.tag === tag && p !== n) return true; return n.tag === tag; };

function formatWords(html, id, props, match) {
  let hits = 0;
  const words = escHtml(match).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), re = new RegExp(words, 'g');
  const css = buildStyle(Object.fromEntries(props));
  const next = replaceElementById(html, id, (blk) => blk.openTag + blk.innerHtml.replace(/(<svg\b[\s\S]*?<\/svg>|<[^>]*>)|([^<]+)/gi, (m, tag, text) => (tag ? m : text.replace(re, (w) => { hits++; return `<span style="${css}">${w}</span>`; }))) + `</${blk.tag}>`);
  if (next !== null && !hits) throw new Error(`"${match}" does not appear in "${id}" (matching is case-sensitive, inside one run of text)`);
  return next;
}

/** A link on the whole object, or on the words in it. */
export function setLink(html, id, url, { label, match, remove } = {}) {
  if (remove) return replaceElementById(html, id, (blk, a, st) => { ['data-href', 'data-goto', 'data-go', 'data-sfl'].forEach((k) => delete a[k]); return rebuildFxTag(a, st, blk.innerHtml.replace(/<a\b[^>]*>|<\/a>/gi, '')); });
  const safe = /^#(slide-)?\d+$|^#back$/.test(url) ? url : /^#/.test(url) ? '' : sanitizeSafeUrl(url, false);
  if (!safe) throw new Error('That address cannot be used. Use https://, http://, mailto:, tel:, #slide-3 (the first slide is 1) or #back');
  if (label || match) {
    let hit = false;
    const next = replaceElementById(html, id, (blk) => {
      const self = parseTree(blk.outerHtml).kids[0], L = TEXT.test(self.tag) || !leaves(self).length ? [self] : leaves(self);
      if (match) { const w = escHtml(match); return blk.openTag + blk.innerHtml.replace(/(<svg\b[\s\S]*?<\/svg>|<[^>]*>)|([^<]+)/gi, (m, tag, text) => { if (tag || hit || !text.includes(w)) return m; hit = true; return text.replace(w, () => anchor(safe, w)); }) + `</${blk.tag}>`; }
      hit = true;
      return splice(blk.outerHtml, [{ start: L[0].openEnd, end: L[0].close, text: /^[uo]l$/.test(L[0].tag) ? `<li>${anchor(safe, escHtml(label))}</li>` : anchor(safe, escHtml(label)) }]);
    });
    if (next !== null && !hit) throw new Error(`"${match}" does not appear in "${id}"`);
    return next;
  }
  return replaceElementById(html, id, (blk, a, st) => {
    ['data-href', 'data-goto', 'data-go'].forEach((k) => delete a[k]);
    a['data-sfl'] = '1';
    const go = /^#(?:slide-)?(\d+)$/.exec(safe);
    if (go) a['data-goto'] = a['data-go'] = go[1]; else if (safe === '#back') a['data-go'] = '0'; else a['data-href'] = safe;
    return rebuildFxTag(a, st, blk.innerHtml);
  });
}

// ---------- shapes and looks ----------
const PLAIN = { Rectangle: '0', 'Rounded rectangle': '', Oval: '50%' };
export function shapeHtml({ id, shapeType, x, y, w, h, fill, stroke, strokeWidth, text, radius, color, fontSize, format }) {
  const name = findShape(shapeType), paint = cssValue(fill || 'var(--ac)', 'fill'), box = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;`;
  const edge = stroke ? `${strokeWidth || 2}px solid ${cssValue(stroke, 'outline colour')}` : '', ink = color ? cssValue(color, 'text colour') : readable(paint);
  let html;
  if (name in PLAIN) {
    const css = `${box}box-sizing:border-box;padding:10px;display:flex;flex-direction:column;justify-content:center;text-align:center;font-size:${fontSize || 20}px;line-height:1.25;color:${ink};background:${paint};border-radius:${PLAIN[name] || `${radius ?? 14}px`}${edge ? `;border:${edge}` : ''}`;
    html = `<div class="fx ed" data-sfid="${id}" data-box-shape="${escHtml(name)}" data-nm="${escHtml(name)}" style="${escHtml(css)}">${textBlocks(text || '', format)}</div>`;
  } else {
    const flat = /gradient\(/i.test(paint) ? 'var(--ac)' : paint;
    html = `<div class="fx" data-shape="${escHtml(name)}" data-sfid="${id}" data-nm="${escHtml(name)}" style="${escHtml(`${box}color:${flat}`)}">${shapeSvg(name, w, h)}${text ? shapeText(text, format, ink, fontSize) : ''}</div>`;
    if (flat !== paint) html = setLook(html, id, { fill: paint });
    if (stroke) html = setLook(html, id, { stroke, strokeWidth });
  }
  return html;
}

const inkRe = /<(path|polygon|rect|ellipse|circle)\b[^>]*>/gi;
const paintSvg = (svg, fn) => svg.replace(/<defs\b[\s\S]*?<\/defs>|<(path|polygon|rect|ellipse|circle)\b[^>]*>/gi, (t, tag) => (!tag || /\sfill="none"/.test(t) || /fill-opacity/.test(t) ? t : fn(t)));
const put = (tag, k, v) => { const t = tag.replace(new RegExp(`\\s${k}="[^"]*"`), ''); return v == null ? t : t.replace(/\s*(\/?)>$/, ` ${k}="${escHtml(v)}"$1>`); };

export function parseGradient(css) {
  const m = /^(linear|radial)-gradient\((.*)\)$/i.exec(css.trim());
  if (!m) return null;
  const parts = m[2].split(/,(?![^(]*\))/).map((p) => p.trim()), ang = /^(-?[\d.]+)deg$/.exec(parts[0]);
  const body = parts.filter((p) => toRgb(p));
  if (body.length < 2) return null;
  return { t: 'grad', kind: m[1].toLowerCase() === 'radial' ? 'radial' : 'linear', ang: ang ? +ang[1] : 180, stops: body.map((p, i) => [toHex(p), num((/([\d.]+)%\s*$/.exec(p) || [])[1], Math.round((i / (body.length - 1)) * 100)), 1]) };
}

/** Everything the Format shape panel sets: fill, outline, corners, transparency, shadow, glow, soft edges, flip, name, alt text. */
export function setLook(html, id, o) {
  return replaceElementById(html, id, (blk, a, st, obj) => {
    const isPic = /<img\b/i.test(blk.outerHtml), self = parseTree(blk.outerHtml).kids[0], shape = self.kids.find((k) => k.tag === 'svg' && attrsOf(k).preserveaspectratio === 'none');
    let inner = blk.innerHtml;
    const svg = (fn) => { inner = inner.replace(/<svg\b[\s\S]*?<\/svg>/i, fn); };
    if (o.fill != null) {
      const f = cssValue(o.fill, 'fill'), g = parseGradient(f), none = /^(none|transparent)$/i.test(f);
      if (shape) {
        svg((s) => s.replace(/<defs data-ff[\s\S]*?<\/defs>/gi, ''));
        if (g) {
          const gid = uid('g'), t = (g.ang * Math.PI) / 180, p = (n) => `${n.toFixed(1)}%`;
          const def = `${g.kind === 'radial' ? `<radialGradient data-ff id="${gid}">` : `<linearGradient data-ff id="${gid}" x1="${p(50 - Math.sin(t) * 50)}" y1="${p(50 + Math.cos(t) * 50)}" x2="${p(50 + Math.sin(t) * 50)}" y2="${p(50 - Math.cos(t) * 50)}">`}${g.stops.map((s) => `<stop offset="${s[1]}%" stop-color="${s[0]}"/>`).join('')}</${g.kind}Gradient>`;
          svg((s) => paintSvg(s, (tag) => put(tag, 'fill', `url(#${gid})`)).replace(/^<svg\b[^>]*>/, (tag) => `${tag}<defs data-ff="">${def}</defs>`));
        } else { svg((s) => paintSvg(s, (tag) => put(tag, 'fill', none ? 'transparent' : 'currentColor'))); if (!none) st.color = f; }
      } else st.background = none ? 'transparent' : f;
      const hex = toHex(f);
      if (g) a['data-fill'] = JSON.stringify(g); else if (none) a['data-fill'] = '{"t":"none"}'; else if (/^#[\da-f]{3,6}$/i.test(f) && hex) a['data-fill'] = JSON.stringify({ t: 'solid', c: hex, a: 1 }); else delete a['data-fill'];
    }
    if (o.stroke != null || o.strokeWidth != null || o.strokeDash != null) {
      const old = /<svg/i.test(inner) ? { c: (/\sstroke="([^"]+)"/.exec(inner) || [])[1], w: (/stroke-width="([\d.]+)/.exec(inner) || [])[1] } : { c: (/#[\da-f]{3,8}|rgba?\([^)]*\)|var\([^)]*\)/i.exec(st.border || '') || [])[0], w: num(st.border, null) };
      const none = o.stroke === 'none' || o.strokeWidth === 0, c = o.stroke && !none ? cssValue(o.stroke, 'outline colour') : old.c || '#1f2430', w = o.strokeWidth || +old.w || 2, dash = o.strokeDash || 'solid';
      if (shape) svg((s) => paintSvg(s, (t) => { let r = put(put(put(t, 'stroke', none ? 'none' : c), 'stroke-width', none ? null : w), 'vector-effect', none ? null : 'non-scaling-stroke'); r = put(r, 'stroke-dasharray', none || dash === 'solid' ? null : dash === 'dashed' ? `${w * 4} ${w * 3}` : `0 ${w * 2}`); return put(r, 'stroke-linecap', dash === 'dotted' && !none ? 'round' : null); }));
      else { ['border-width', 'border-style', 'border-color'].forEach((k) => delete st[k]); st.border = none ? 'none' : `${w}px ${dash} ${c}`; }
    }
    if (o.cornerRadius != null) { st['border-radius'] = `${o.cornerRadius}px`; if (isPic) st.overflow = 'hidden'; if (a['data-box-shape'] === 'Oval') a['data-box-shape'] = 'Rounded rectangle'; }
    if (o.opacity != null) st.opacity = o.opacity >= 1 ? '' : String(o.opacity);
    if (o.shadow !== undefined || o.glow !== undefined || o.softEdge !== undefined) {
      let fx = {}; try { fx = JSON.parse(a['data-fx3'] || '{}'); } catch { /* start again */ }
      if (o.shadow !== undefined) { ['sd', 'sb', 'sa', 'sc', 'so', 'si'].forEach((k) => delete fx[k]); if (o.shadow) { const s = o.shadow === true ? {} : o.shadow; Object.assign(fx, { sd: s.distance ?? 4, sb: s.blur ?? 14, sa: s.angle ?? 45, sc: toHex(s.color) || '#000000', so: s.opacity ?? 0.35 }); } }
      if (o.glow !== undefined) { delete fx.gs; delete fx.gc; if (o.glow) Object.assign(fx, { gs: o.glow.size ?? 16, gc: toHex(o.glow.color) || '#5b9bd5' }); }
      if (o.softEdge !== undefined) { if (o.softEdge) fx.se = o.softEdge; else delete fx.se; }
      const r = ((fx.sa ?? 45) * Math.PI) / 180, X = (Math.cos(r) * (fx.sd || 0)).toFixed(1), Y = (Math.sin(r) * (fx.sd || 0)).toFixed(1), rgb = toRgb(fx.sc || '#000000'), sc = `rgba(${rgb.join(',')},${fx.so ?? 0.35})`, box = [], flt = [];
      if (fx.sd || fx.sb) { if (shape) flt.push(`drop-shadow(${X}px ${Y}px ${(fx.sb || 0) / 2}px ${sc})`); else box.push(`${X}px ${Y}px ${fx.sb || 0}px ${sc}`); }
      if (fx.gs) { if (shape) flt.push(`drop-shadow(0 0 ${fx.gs / 2}px ${fx.gc})`); else box.push(`0 0 ${fx.gs}px ${fx.gc}`); }
      st['box-shadow'] = box.join(','); if (shape) st.filter = flt.join(' ');
      const m = fx.se ? `linear-gradient(90deg,transparent,#000 ${fx.se}px,#000 calc(100% - ${fx.se}px),transparent),linear-gradient(transparent,#000 ${fx.se}px,#000 calc(100% - ${fx.se}px),transparent)` : '';
      st['-webkit-mask-image'] = st['mask-image'] = m; st['mask-composite'] = m ? 'intersect' : ''; st['-webkit-mask-composite'] = m ? 'source-in' : '';
      if (Object.keys(fx).length) a['data-fx3'] = JSON.stringify(fx); else delete a['data-fx3'];
    }
    if (o.flipHorizontal != null || o.flipVertical != null) {
      const t = st.transform || '', was = /scale\((-?1),\s*(-?1)\)/.exec(t) || [0, 1, 1], fx = o.flipHorizontal != null ? (o.flipHorizontal ? -1 : 1) : +was[1], fy = o.flipVertical != null ? (o.flipVertical ? -1 : 1) : +was[2];
      st.transform = `${t.replace(/scale\([^)]*\)/g, '').trim()}${fx * fy === 1 && fx === 1 ? '' : ` scale(${fx}, ${fy})`}`.trim();
    }
    if (o.name != null) a['data-nm'] = o.name;
    if (o.altText != null) { if (isPic) inner = obj.node.tag === 'img' ? inner : inner.replace(/<img\b[^>]*>/i, (t) => put(t, 'alt', o.altText)); else a['aria-label'] = o.altText; if (obj.node.tag === 'img') a.alt = o.altText; }
    if (o.hidden != null) { if (o.hidden) a['data-sfhide'] = '1'; else delete a['data-sfhide']; }
    return rebuildFxTag(a, st, inner);
  });
}

// ---------- place ----------
const FLOW = 'is part of the slide\'s flowing text, so it has no position of its own. Run the editor command sf_t01_b (Free layout) on this slide first, or change its text and style instead';
/** Moves, sizes or turns an object given in slide coordinates, also inside a group, and takes attached connectors along. */
export function setBox(html, id, { x, y, w, h, rotate }) {
  const next = replaceElementById(html, id, (blk, a, st, o) => {
    if (a['data-lock'] != null) throw new Error(`"${id}" is locked. Call unlock_object first`);
    if (o.inFlow) throw new Error(`"${id}" ${FLOW}`);
    if (x != null) st.left = px((x - o.at.x) / o.at.sx);
    if (y != null) st.top = px((y - o.at.y) / o.at.sy);
    if (w != null) st.width = px(Math.max(8, w) / o.at.sx);
    if (h != null) st.height = px(Math.max(8, h) / o.at.sy);
    if (rotate != null) { delete st.rotate; st.transform = `${String(st.transform || '').replace(/rotate\([^)]*\)/g, '').trim()}${rotate ? ` rotate(${rotate}deg)` : ''}`.trim(); }
    let inner = blk.innerHtml;
    if (a['data-shape'] && (w != null || h != null)) { try { const name = findShape(a['data-shape']); if (!/<defs|stroke-width="(?!4"|2")/.test(inner)) inner = inner.replace(/<svg\b[\s\S]*?<\/svg>/i, (old) => { const fills = /fill="transparent"/.test(old); return fills ? old : shapeSvg(name, num(st.width, 100), num(st.height, 100)); }); } catch { /* a shape from another file keeps its drawing */ } }
    if (hasClass(o.node, 'sfgrp')) inner = inner.replace(/^(<div\b[^>]*class="gi"[^>]*style=")([^"]*)"/, (_, p, css) => { const s = parseStyle(css); s.transform = `scale(${(num(st.width, 1) / (+a['data-w0'] || 1)).toFixed(4)},${(num(st.height, 1) / (+a['data-h0'] || 1)).toFixed(4)})`; s['transform-origin'] = '0 0'; return `${p}${buildStyle(s)}"`; });
    if (a['data-sfr-line'] != null) inner = lineSvg(JSON.parse(a['data-sfr-line'] || '{}'), num(st.width, 1), num(st.height, 1));
    return rebuildFxTag(a, st, inner);
  });
  return next === null ? null : followConnectors(next);
}
export function boxOf(html, id) {
  const o = findObject(html, id);
  if (!o) return null;
  if (o.inFlow) throw new Error(`"${id}" ${FLOW}`);
  const st = styleOf(o.node);
  return { x: o.at.x + num(st.left, 0) * o.at.sx, y: o.at.y + num(st.top, 0) * o.at.sy, w: num(st.width, 100) * o.at.sx, h: num(st.height, 60) * o.at.sy };
}

// ---------- groups ----------
export function group(html, ids) {
  const found = ids.map((id) => { const o = findObject(html, id); if (!o) throw new Error(`Object "${id}" not found on this slide`); if (o.at.group) throw new Error(`"${id}" is already inside the group "${o.at.group.id}"`); return { id, ...boxOf(html, id), blk: o.blk }; }).sort((a, b) => a.blk.start - b.blk.start);
  const L = Math.min(...found.map((f) => f.x)), T = Math.min(...found.map((f) => f.y)), w = Math.max(...found.map((f) => f.x + f.w)) - L, h = Math.max(...found.map((f) => f.y + f.h)) - T, gid = uid('grp');
  let kids = '';
  found.forEach((f) => { const n = findObject(html, f.id).node, e = editOpen(n, (a, s) => { a['data-sfid'] = f.id; s.left = px(f.x - L); s.top = px(f.y - T); }); kids += e.text + html.slice(n.openEnd, n.end); });
  const last = found[found.length - 1].blk, box = `<div class="sfgrp" data-sfid="${gid}" data-nm="Group" data-w0="${Math.round(w)}" data-h0="${Math.round(h)}" style="left:${px(L)};top:${px(T)};width:${px(w)};height:${px(h)}"><div class="gi" style="position:absolute;left:0;top:0;width:${px(w)};height:${px(h)};transform-origin:0 0">${kids}</div></div>`;
  return { html: splice(html, found.map((f) => ({ start: f.blk.start, end: f.blk.end, text: f.blk === last ? box : '' }))), groupId: gid };
}
export function ungroup(html, id) {
  const g = findObject(html, id);
  if (!g) return null;
  if (!hasClass(g.node, 'sfgrp')) throw new Error(`"${id}" is not a group`);
  const parts = listObjects(html).filter((o) => o.at.group && o.at.group.id === id), base = g.at;
  const text = parts.map((o) => { const e = editOpen(o.node, (a, s) => { a['data-sfid'] = o.id; const r = (v, k, off, sc) => { if (s[k] != null || k === 'left' || k === 'top') s[k] = px((num(s[k], 0) * v + off) / sc); }; r(o.at.sx, 'left', o.at.x - base.x, base.sx); r(o.at.sy, 'top', o.at.y - base.y, base.sy); r(o.at.sx, 'width', 0, base.sx); r(o.at.sy, 'height', 0, base.sy); }); return e.text + html.slice(o.node.openEnd, o.node.end); }).join('');
  return { html: html.slice(0, g.node.start) + text + html.slice(g.node.end), ids: parts.map((o) => o.id) };
}

// ---------- lines ----------
function head(t, x, y, a, sz, c) {
  const ca = Math.cos(a), sa = Math.sin(a), bx = x - sz * ca, by = y - sz * sa, qx = -sa * sz * 0.45, qy = ca * sz * 0.45, f = (n) => +n.toFixed(1);
  if (t === 'arrow') return `<polygon points="${f(x)},${f(y)} ${f(bx + qx)},${f(by + qy)} ${f(bx - qx)},${f(by - qy)}" fill="${c}" stroke="${c}" stroke-linejoin="round"/>`;
  if (t === 'open') return `<polyline points="${f(bx + qx)},${f(by + qy)} ${f(x)},${f(y)} ${f(bx - qx)},${f(by - qy)}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (t === 'dot') return `<circle cx="${f(x - ca * sz * 0.35)}" cy="${f(y - sa * sz * 0.35)}" r="${f(sz * 0.35)}" fill="${c}"/>`;
  if (t === 'diamond') { const mx = x - ca * sz * 0.5, my = y - sa * sz * 0.5; return `<polygon points="${f(x)},${f(y)} ${f(mx + qx)},${f(my + qy)} ${f(bx)},${f(by)} ${f(mx - qx)},${f(my - qy)}" fill="${c}"/>`; }
  return '';
}
function lineSvg(m, w, h) {
  const a = m.a || [0, 0.5, 1, 0.5], f = (n) => +n.toFixed(1), x1 = f(a[0] * w), y1 = f(a[1] * h), x2 = f(a[2] * w), y2 = f(a[3] * h), mx = f((x1 + x2) / 2), c = escHtml(m.c || '#2a5bff'), W = m.w || 3;
  const p = m.t === 'e' ? `M${x1} ${y1}H${mx}V${y2}H${x2}` : m.t === 'c' ? `M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}` : `M${x1} ${y1}L${x2} ${y2}`;
  let sa, ea;
  if (m.t === 's' || !m.t) { ea = Math.atan2(y2 - y1, x2 - x1); sa = ea + Math.PI; } else if (x1 !== x2) { ea = x2 > x1 ? 0 : Math.PI; sa = x2 > x1 ? Math.PI : 0; } else { ea = y2 > y1 ? Math.PI / 2 : -Math.PI / 2; sa = ea + Math.PI; }
  const sz = Math.max(11, W * 4), da = m.d === 'dash' ? `${W * 3} ${W * 2}` : m.d === 'dot' ? `1 ${W * 2.2}` : '';
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible;pointer-events:none"><path d="${p}" fill="none" stroke="${c}" stroke-width="${W}" stroke-linejoin="round" stroke-linecap="${m.d === 'dot' ? 'round' : 'butt'}"${da ? ` stroke-dasharray="${da}"` : ''}/>${head(m.h1, x1, y1, sa, sz, c)}${head(m.h2, x2, y2, ea, sz, c)}<path d="${p}" fill="none" stroke="transparent" stroke-width="${Math.max(16, W + 10)}" style="pointer-events:stroke"/></svg>`;
}
function lineBox(p, q) {
  const dx = Math.abs(q.x - p.x), dy = Math.abs(q.y - p.y), w = Math.max(24, Math.round(dx)), h = Math.max(24, Math.round(dy));
  const x = Math.round(dx < 24 ? (p.x + q.x) / 2 - 12 : Math.min(p.x, q.x)), y = Math.round(dy < 24 ? (p.y + q.y) / 2 - 12 : Math.min(p.y, q.y));
  return { x, y, w, h, a: [(p.x - x) / w, (p.y - y) / h, (q.x - x) / w, (q.y - y) / h] };
}
const ports = (b) => ({ t: { x: b.x + b.w / 2, y: b.y }, r: { x: b.x + b.w, y: b.y + b.h / 2 }, b: { x: b.x + b.w / 2, y: b.y + b.h }, l: { x: b.x, y: b.y + b.h / 2 }, c: { x: b.x + b.w / 2, y: b.y + b.h / 2 } });
const SIDE = { top: 't', right: 'r', bottom: 'b', left: 'l', center: 'c' }, HEADS = { none: 'none', arrow: 'arrow', open: 'open', dot: 'dot', diamond: 'diamond' }, TYPE = { straight: 's', elbow: 'e', curved: 'c' }, DASH = { solid: '', dashed: 'dash', dotted: 'dot' };

export function connectorHtml(html, o) {
  const A = o.from && boxOf(html, o.from), B = o.to && boxOf(html, o.to);
  if (o.from && !A) throw new Error(`Object "${o.from}" not found on this slide`);
  if (o.to && !B) throw new Error(`Object "${o.to}" not found on this slide`);
  if (!(A || o.start) || !(B || o.end)) throw new Error('A line needs two ends: from or start, and to or end');
  let sa = SIDE[o.fromSide], sb = SIDE[o.toSide];
  const pa = A ? ports(A) : { c: o.start }, pb = B ? ports(B) : { c: o.end };
  if (!sa || !sb) { let best = Infinity; for (const i of sa ? [sa] : A ? ['t', 'r', 'b', 'l'] : ['c']) for (const k of sb ? [sb] : B ? ['t', 'r', 'b', 'l'] : ['c']) { const d = Math.hypot(pa[i].x - pb[k].x, pa[i].y - pb[k].y); if (d < best) { best = d; [sa, sb] = [i, k]; } } }
  const b = lineBox(pa[sa], pb[sb]), m = { t: TYPE[o.lineType] || (A && B ? 'e' : 's'), c: o.color ? cssValue(o.color, 'line colour') : '#2a5bff', w: o.width || 3, d: DASH[o.dash] || '', h1: HEADS[o.startArrow] || 'none', h2: HEADS[o.endArrow] || (A && B ? 'arrow' : 'none'), a: b.a }, id = uid('ln');
  const attrs = { class: 'fx', 'data-sfr-line': JSON.stringify(m), 'data-sfid': id, 'data-nm': A && B ? 'Connector' : 'Line', ...(A ? { 'data-conn-a': `${o.from}:${sa}` } : {}), ...(B ? { 'data-conn-b': `${o.to}:${sb}` } : {}), 'data-sw': b.w, 'data-sh': b.h, style: `position:absolute;left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;pointer-events:none` };
  return { id, html: `${openTag('div', attrs)}${lineSvg(m, b.w, b.h)}</div>` };
}
/** Redraws every line that is attached to an object, after something moved. */
export function followConnectors(html) {
  let out = html;
  listObjects(html).filter((o) => { const a = attrsOf(o.node); return a['data-sfr-line'] != null && (a['data-conn-a'] || a['data-conn-b']); }).forEach(({ id }) => {
    out = replaceElementById(out, id, (blk, a, st) => {
      const m = JSON.parse(a['data-sfr-line'] || '{}'), q = m.a || [0, 0.5, 1, 0.5], l = num(st.left, 0), t = num(st.top, 0), w = num(st.width, 1), h = num(st.height, 1);
      const end = (ref, d) => { const [oid, side] = String(ref || '').split(':'), box = oid && findObject(out, oid) && !findObject(out, oid).inFlow ? boxOf(out, oid) : null; return box ? ports(box)[side] || ports(box).c : d; };
      const b = lineBox(end(a['data-conn-a'], { x: l + q[0] * w, y: t + q[1] * h }), end(a['data-conn-b'], { x: l + q[2] * w, y: t + q[3] * h }));
      m.a = b.a; Object.assign(st, { left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.h) });
      Object.assign(a, { 'data-sfr-line': JSON.stringify(m), 'data-sw': b.w, 'data-sh': b.h });
      return rebuildFxTag(a, st, lineSvg(m, b.w, b.h));
    });
  });
  return out;
}
export function styleLine(html, id, o) {
  return replaceElementById(html, id, (blk, a, st) => {
    if (a['data-sfr-line'] == null) throw new Error(`"${id}" is not a line`);
    const m = JSON.parse(a['data-sfr-line'] || '{}');
    if (o.color) m.c = cssValue(o.color, 'line colour'); if (o.width) m.w = o.width; if (o.dash) m.d = DASH[o.dash]; if (o.lineType) m.t = TYPE[o.lineType]; if (o.startArrow) m.h1 = HEADS[o.startArrow]; if (o.endArrow) m.h2 = HEADS[o.endArrow];
    a['data-sfr-line'] = JSON.stringify(m);
    return rebuildFxTag(a, st, lineSvg(m, num(st.width, 1), num(st.height, 1)));
  });
}

// ---------- backgrounds ----------
const BG = /<div\b[^>]*data-nm="Background"[^>]*>\s*<\/div>/gi;
export function readBackground(html) {
  const tree = parseTree(String(html || '')), n = tree.kids.find((k) => hasClass(k, 's') && attrsOf(k)['data-nm'] === 'Background') || tree.kids.find((k) => hasClass(k, 's') && styleOf(k).background);
  return n ? styleOf(n).background || '' : '';
}
export function setBackground(html, value) {
  let v = String(value || '').trim();
  if (/^(https:\/\/|data:image\/)/i.test(v)) { if (!sanitizeSafeUrl(v, true)) throw new Error('That picture address cannot be used'); v = `url('${v.replace(/'/g, '%27')}') center/cover`; }
  const tree = parseTree(html), own = tree.kids.filter((k) => hasClass(k, 's') && attrsOf(k)['data-nm'] !== 'Background' && styleOf(k).background);
  const clean = splice(html, own.map((n) => editOpen(n, (a, s) => { delete s.background; }))).replace(BG, '');
  if (/^(|none|theme|reset|transparent)$/i.test(v)) return clean;
  return `<div class="s" data-lock="" data-nm="Background" style="${escHtml(`position:absolute;inset:0;padding:0;background:${cssValue(v, 'background')}`)}"></div>${clean}`;
}

/** Fresh ids for a copied slide, with connectors and groups still pointing at the right copies. */
export function freshIds(html) {
  const map = new Map(listObjects(html).filter((o) => attrsOf(o.node)['data-sfid']).map((o) => [o.id, uid('el')]));
  return html.replace(/\sdata-(sfid|conn-a|conn-b)="([^":]*)(:[a-z])?"/g, (m, k, id, side) => (map.has(id) ? ` data-${k}="${map.get(id)}${side || ''}"` : m));
}
export { extractBalancedFxBlocks, inkRe };
