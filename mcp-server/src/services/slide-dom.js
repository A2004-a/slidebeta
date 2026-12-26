/* Structured SlideBeta HTML <-> JSON Document Engine Helper (runs in Node cleanly without browser DOM dependency) */
import crypto from 'node:crypto';
import { attrsOf, buildStyle, decodeHtml, findAll, hasClass, openTag, parseStyle, parseTree, styleOf } from './html-tree.js';
import { readTable } from './table-edit.js';
export { decodeHtml };

export function uid(prefix = 'el') {
  return `${prefix}_${Date.now().toString(36).slice(-4)}${crypto.randomBytes(3).toString('hex')}`;
}

export function escHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

export function stripTags(html) {
  return decodeHtml(String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|h[1-6]|tr|div)>/gi, '\n').replace(/<[^>]+>/g, ''))
    .replace(/[ \t]*\n[ \t]*/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function sanitizeRichText(s) {
  return String(s == null ? '' : s).replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+\s*=/gi, ' data-blocked=');
}

export function sanitizeSafeUrl(raw, allowDataImage = true) {
  const t = String(raw == null ? '' : raw).trim();
  const compact = t.replace(/[\s\u0000-\u001f]+/g, '');
  if (!compact) return '';
  if (/^#/i.test(compact)) return t;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(compact)) return t;
  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(compact)) return compact;
  if (allowDataImage && /^data:image\/svg\+xml/i.test(compact) && !/<script|on\w+\s*=|javascript:/i.test(t)) return t;
  return '';
}

function pxNum(val, fallback) {
  const n = parseFloat(val);
  return Number.isFinite(n) ? n : fallback;
}

const TEXT_TAG = /^(h[1-6]|p|ul|ol|blockquote|pre)$/;
const isBackground = (n) => attrsOf(n)['data-nm'] === 'Background' && hasClass(n, 's');

/**
 * Every object on a slide in drawing order: free objects, groups and what is inside them, lines, and the headings,
 * lists, tables and pictures of a template's flowing text. Objects without an id of their own are called el_1, el_2 …
 */
export function listObjects(html) {
  const tree = parseTree(String(html || '')), out = [], taken = new Set();
  const add = (node, kind, at, inFlow) => { const id = attrsOf(node)['data-sfid']; const o = { node, kind, inFlow: !!inFlow, at, id }; if (id) { if (taken.has(id)) o.id = ''; else taken.add(id); } out.push(o); return o; };
  const visit = (kids, at, flow) => kids.forEach((n) => {
    if (/^(style|script|svg|br)$/.test(n.tag) || isBackground(n)) return;
    const a = attrsOf(n);
    if (hasClass(n, 'sfgrp')) {
      const g = add(n, 'group', at), st = styleOf(n), inner = n.kids.find((k) => hasClass(k, 'gi'));
      const w0 = +a['data-w0'] || pxNum(st.width, 1), h0 = +a['data-h0'] || pxNum(st.height, 1);
      if (inner) visit(inner.kids, { group: g, x: at.x + pxNum(st.left, 0) * at.sx, y: at.y + pxNum(st.top, 0) * at.sy, sx: at.sx * pxNum(st.width, w0) / w0, sy: at.sy * pxNum(st.height, h0) / h0 }, false);
    } else if (hasClass(n, 'fx') || a['data-sfr-line'] != null || (hasClass(n, 'chart') && a['data-ct'])) add(n, '', at, flow && !/absolute/.test(styleOf(n).position || '') && !hasClass(n, 'fx'));
    else if (/^(table|img|video|audio)$/.test(n.tag) || TEXT_TAG.test(n.tag) || a.contenteditable === 'true') add(n, '', at, true);
    else if (n.kids.length) visit(n.kids, at, true);
    else if (/\S/.test(stripTags(html.slice(n.openEnd, n.close)))) add(n, '', at, true);
  });
  visit(tree.kids, { group: null, x: 0, y: 0, sx: 1, sy: 1 }, false);
  out.forEach((o, i) => { if (o.id) return; let k = i + 1; while (taken.has(`el_${k}`)) k++; o.id = `el_${k}`; taken.add(o.id); });
  return out;
}

/** Writes the shown ids into the slide, so el_3 stays el_3 after el_2 has been deleted. */
export function stampIds(html) {
  return listObjects(html).filter((o) => attrsOf(o.node)['data-sfid'] !== o.id).reverse().reduce((h, o) => {
    const open = o.node.open.replace(/\sdata-sfid="[^"]*"/, '');
    return h.slice(0, o.node.start) + open.replace(/^<[a-zA-Z][\w:-]*/, (t) => `${t} data-sfid="${escHtml(o.id)}"`) + h.slice(o.node.openEnd);
  }, html);
}

const isChart = (n) => (hasClass(n, 'chart') && attrsOf(n)['data-ct'] != null) || attrsOf(n)['data-ct'] != null;
const chartNode = (n) => (isChart(n) ? n : findAll(n, isChart)[0]);

function kindOf(node, attrs) {
  if (hasClass(node, 'sfgrp')) return 'group';
  if (attrs['data-sfr-line'] != null) return 'line';
  if (chartNode(node)) return 'chart';
  const has = (re) => re.test(node.tag) || findAll(node, (k) => re.test(k.tag)).length > 0;
  if (has(/^table$/)) return 'table';
  if (has(/^(video|audio|iframe)$/)) return 'media';
  if (has(/^img$/)) return 'image';
  if (hasClass(node, 'sficon')) return 'icon';
  return '';
}

const spin = (st) => { const m = /rotate\((-?[\d.]+)deg\)/.exec(st.transform || '') || /^(-?[\d.]+)deg$/.exec(st.rotate || ''); return m ? parseFloat(m[1]) : 0; };

function describe(html, o, idx) {
  const { node, at } = o, attrs = attrsOf(node), st = styleOf(node), inner = html.slice(node.openEnd, node.close), text = stripTags(inner.replace(/<svg\b[\s\S]*?<\/svg>/gi, ''));
  let type = kindOf(node, attrs);
  if (!type) type = attrs['data-shape'] || attrs['data-sfr-shape'] || attrs['data-box-shape'] || (hasClass(node, 'ed') && !text) ? 'shape' : 'text';
  const size = pxNum(st['font-size'], 0), px = (v, d) => (o.inFlow ? null : v == null ? d : Math.round(v * 10) / 10);
  const base = {
    id: o.id, type, name: attrs['data-nm'] || (type === 'text' && text ? text.split('\n')[0].slice(0, 40) : `${type}_${idx + 1}`),
    x: px(at.x + pxNum(st.left, 60) * at.sx), y: px(at.y + pxNum(st.top, 60) * at.sy), w: px(pxNum(st.width, 400) * at.sx), h: px(pxNum(st.height, type === 'text' ? Math.max(1, text.split('\n').length) * (size || 20) * 1.4 : 80) * at.sy),
    rotation: spin(st), zIndex: parseInt(st['z-index'] || String(idx + 1), 10) || idx + 1, locked: attrs['data-lock'] != null,
    groupId: at.group ? at.group.id : undefined,
    animation: attrs['data-an'] ? { effect: attrs['data-an'], trigger: attrs['data-as'] || 'click', delay: parseFloat(attrs['data-ay'] || '0') || 0, duration: parseFloat(attrs['data-ad'] || '0.6') || 0.6, easing: attrs['data-ae'] || 'ease', repeat: attrs['data-arep'] || '1' } : null,
    style: st
  };
  if (o.inFlow) base.inFlow = true;
  if (attrs['data-sfhide'] != null) base.hidden = true;
  const link = readLink(attrs) || (node.kids.length === 1 && node.kids[0].tag === 'a' ? readLink(attrsOf(node.kids[0])) : '');
  if (link) base.link = link;
  const inn = parseTree(inner);
  if (type === 'image') {
    const im = node.tag === 'img' ? attrs : attrsOf(findAll(inn, (k) => k.tag === 'img')[0] || {}), crop = readCrop(im, st);
    const fc = /^[\d.]+( [\d.]+){3}$/.test(im['data-crop'] || '') ? im['data-crop'].split(' ').map(Number) : null;
    Object.assign(base, { src: im.src || '', alt: im.alt || '', crop, ...(fc ? { frameCrop: { t: fc[0], r: fc[1], b: fc[2], l: fc[3] }, crop: { top: fc[0], right: fc[1], bottom: fc[2], left: fc[3] } } : {}) });
  } else if (type === 'media') {
    const m = /^(video|audio|iframe)$/.test(node.tag) ? node : findAll(inn, (k) => /^(video|audio|iframe)$/.test(k.tag))[0], src = attrsOf(m).src || '';
    Object.assign(base, { mediaType: m.tag, src: src.length > 200 ? `${src.slice(0, 60)}… (${src.length} characters)` : src });
  } else if (type === 'table') {
    const t = readTable(html.slice(node.start, node.end));
    Object.assign(base, { rows: t.rows, tableStyle: t.style, tableOptions: t.options });
    if (t.merged.length) base.merged = t.merged;
  } else if (type === 'chart') Object.assign(base, readChart(attrsOf(chartNode(node))));
  else if (type === 'line') {
    let m = {}; try { m = JSON.parse(attrs['data-sfr-line'] || '{}'); } catch { /* an old line without data */ }
    const p = m.a || [0, 0.5, 1, 0.5];
    Object.assign(base, { lineType: { e: 'elbow', c: 'curved' }[m.t] || 'straight', color: m.c || '', width: m.w || 3, dash: { dash: 'dashed', dot: 'dotted' }[m.d] || 'solid', startArrow: m.h1 || 'none', endArrow: m.h2 || 'none',
      start: { x: Math.round(base.x + p[0] * base.w), y: Math.round(base.y + p[1] * base.h) }, end: { x: Math.round(base.x + p[2] * base.w), y: Math.round(base.y + p[3] * base.h) }, from: (attrs['data-conn-a'] || '').split(':')[0] || undefined, to: (attrs['data-conn-b'] || '').split(':')[0] || undefined });
  } else if (type !== 'group') {
    const drawn = /<svg\b/i.test(inner), leaf = findAll(inn, (k) => TEXT_TAG.test(k.tag))[0], ls = drawn && leaf ? styleOf(leaf) : st;
    Object.assign(base, {
      text, fontFamily: (st['font-family'] || '').replace(/['"]/g, '').split(',')[0].trim() || '', fontSize: size || (leaf && pxNum(styleOf(leaf)['font-size'], 0)) || 18, color: drawn ? ls.color || '' : st.color || '', fill: drawn ? st.color || '' : st.background || st['background-color'] || '',
      stroke: attrs['data-stroke'] || (/#[\da-f]{3,8}|rgba?\([^)]*\)/i.exec(st.border || st['border-color'] || '') || [''])[0], textAlign: st['text-align'] || ls['text-align'] || 'left',
      shapeType: attrs['data-shape'] || attrs['data-box-shape'] || attrs['data-sfr-shape'] || (st['border-radius'] === '50%' ? 'Oval' : pxNum(st['border-radius'], 0) > 0 ? 'Rounded rectangle' : 'Rectangle'),
      bold: /700|800|900|bold/i.test(st['font-weight'] || '') || /<(h[1-3]|b|strong)\b/i.test(inner) || /^h[1-3]$/.test(node.tag), italic: /italic/i.test(st['font-style'] || ''), kind: /^h[1-3]$/.test(node.tag) || attrs['data-ph'] === 't' || /<h[12]\b/i.test(inner) ? 'heading' : 'body'
    });
  }
  return base;
}

export function readLink(a) {
  const n = a['data-go'] != null ? a['data-go'] : a['data-goto'];
  return n != null ? (n === '0' ? '#back' : `#slide-${n}`) : a['data-href'] || (a.href && a.href !== '#' ? a.href : '');
}
function readCrop(im, st) {
  const m = /inset\(([\d.]+)%\s+([\d.]+)%\s+([\d.]+)%\s+([\d.]+)%/.exec(parseStyle(im.style)['clip-path'] || st['clip-path'] || '');
  return m ? { top: +m[1], right: +m[2], bottom: +m[3], left: +m[4] } : null;
}
export function readChart(ca) {
  const num = (s) => s.split('|').map((v) => Number(v) || 0), json = (k) => { try { return JSON.parse(ca[k] || '{}') || {}; } catch { return {}; } };
  const out = {
    chartType: ca['data-ct'] || 'bar', title: ca['data-tt'] || '', labels: (ca['data-l'] || 'A|B|C').split('|'), values: num(ca['data-v'] || '10|20|30'), series2: ca['data-s2'] ? num(ca['data-s2']) : null, moreSeries: readMoreSeries(ca), stacking: readStacking(ca),
    seriesNames: ca['data-sn'] ? ca['data-sn'].split('|') : ['Series 1', 'Series 2'], numberFormat: ca['data-fmt'] || '', trendline: ca['data-trend'] || '', yLog: ca['data-ylog'] === '1', errorBars: ca['data-err'] || ''
  };
  const colors = (ca['data-c'] || '').split('|').filter(Boolean), sc = (ca['data-sc'] || '').split('|').filter(Boolean), k = json('data-k');
  if (colors.length) out.pointColors = colors; if (sc.length) out.seriesColors = sc; if (k.xt) out.xAxisTitle = k.xt; if (k.yt) out.yAxisTitle = k.yt;
  if (ca['data-leg'] === '0') out.legend = false; if (ca['data-grid'] === '0') out.gridlines = false; if (ca['data-tbl'] === '1') out.dataTable = true; if (ca['data-sec2'] === '1') out.secondAxis = true; if (json('data-x').v === 0) out.dataLabels = false;
  return out;
}

export function parseSlideObjects(slide) {
  const h = String((slide && slide.h) || ''), list = listObjects(h);
  const objects = list.map((o, i) => describe(h, o, i));
  objects.forEach((g) => { if (g.type === 'group') g.members = objects.filter((o) => o.groupId === g.id).map((o) => o.id); });
  return { objects, fullText: stripTags(h.replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, '')) };
}

/* the block an edit works on: exact text ranges of one object */
const asBlock = (html, n) => ({ start: n.start, end: n.end, tag: n.tag, node: n, openTag: n.open, innerHtml: html.slice(n.openEnd, n.close), outerHtml: html.slice(n.start, n.end) });
/** Free objects, groups and lines; the parts inside a group are not listed on their own. */
export const extractBalancedFxBlocks = (html) => listObjects(html).filter((o) => !o.at.group && !o.inFlow).map((o) => ({ ...asBlock(html, o.node), id: o.id }));
export function findObject(html, id) {
  const o = listObjects(html).find((x) => x.id === id);
  return o ? { ...o, blk: asBlock(html, o.node) } : null;
}

const TAG_OF = Symbol('tag');
export function replaceElementById(html, id, mutatorFn) {
  const text = stampIds(html), o = listObjects(text).find((x) => x.id === id);
  if (!o) return null;
  const attrs = { ...attrsOf(o.node), [TAG_OF]: o.node.tag };
  const updated = mutatorFn(asBlock(text, o.node), attrs, parseStyle(attrs.style || ''), o);
  return text.slice(0, o.node.start) + (updated === null ? '' : updated) + text.slice(o.node.end);
}
export function rebuildFxTag(attrs, styleMap, innerHtml, tag = attrs[TAG_OF] || 'div') {
  attrs.style = buildStyle(styleMap);
  return openTag(tag, attrs) + (tag === 'img' ? '' : `${innerHtml}</${tag}>`);
}

/** Series 3 to 12 of a chart live in data-s3 … data-s12. */
export function readMoreSeries(attrs) {
  const out = [];
  for (let k = 3; k <= 12 && attrs[`data-s${k}`] != null; k++) out.push(attrs[`data-s${k}`].split('|').map((v) => Number(v) || 0));
  return out;
}

const chartLook = (attrs) => {
  try {
    return JSON.parse(attrs['data-y'] || '{}') || {};
  } catch {
    return {};
  }
};

export function readStacking(attrs) {
  const mode = chartLook(attrs).mode;
  return mode === 'stack' ? 'stacked' : mode === 'pct' ? 'percent' : 'none';
}

/** Writes series 2 to 12 and the stacking mode back, and drops the ones that are gone. */
export function writeSeries(attrs, { series2, moreSeries, stacking }) {
  const all = series2 && series2.length ? [series2, ...(moreSeries || [])] : [];
  for (let k = 2; k <= 12; k++) {
    if (all[k - 2]) attrs[`data-s${k}`] = all[k - 2].join('|');
    else delete attrs[`data-s${k}`];
  }
  const look = chartLook(attrs);
  if (stacking === 'stacked') look.mode = 'stack';
  else if (stacking === 'percent') look.mode = 'pct';
  else delete look.mode;
  if (Object.keys(look).length) attrs['data-y'] = JSON.stringify(look);
  else delete attrs['data-y'];
}

export function buildChartSvgHtml(obj) {
  const labels = obj.labels || ['Q1', 'Q2', 'Q3', 'Q4'];
  const vals = obj.values || [25, 48, 72, 95];
  const ct = obj.chartType || 'bar';
  const maxV = Math.max(1, ...vals.map((v) => Math.abs(v)));
  const colors = ['#2d5bff', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6'];
  let body = '';
  if (obj.title) {
    body += `<text x="240" y="20" text-anchor="middle" style="fill:currentColor;font:700 13px system-ui">${escHtml(obj.title)}</text>`;
  }
  const n = Math.max(1, vals.length);
  const plotW = 400;
  const colW = plotW / n;
  if (ct === 'line' || ct === 'area') {
    const pts = vals.map((v, i) => [56 + (i + 0.5) * colW, 236 - (Math.max(0, v) / maxV) * 180]);
    const pathD = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    body += `<path d="${pathD}" fill="none" style="stroke:#2d5bff;stroke-width:2.5"/>`;
    pts.forEach(([x, y], i) => {
      body += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" style="fill:${colors[i % colors.length]};stroke:#fff;stroke-width:1.5"/>`;
    });
  } else {
    const bw = Math.min(40, colW * 0.6);
    vals.forEach((v, i) => {
      const cx = 56 + (i + 0.5) * colW;
      const bh = Math.max(4, (Math.abs(v) / maxV) * 180);
      const y = 236 - bh;
      body += `<rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="3" style="fill:${colors[i % colors.length]}"/>`;
      body += `<text x="${cx.toFixed(1)}" y="254" text-anchor="middle" style="fill:currentColor;font:10px system-ui">${escHtml(labels[i] || `S${i + 1}`)}</text>`;
    });
  }
  return `<svg data-lite="1" viewBox="0 0 480 280" style="width:100%;height:100%">${body}</svg>`;
}

export { buildTableHtml } from './table-edit.js';
