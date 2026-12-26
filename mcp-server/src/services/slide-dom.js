/* Structured SlideBeta HTML <-> JSON Document Engine Helper (runs in Node cleanly without browser DOM dependency) */
import crypto from 'node:crypto';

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

export function decodeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

export function stripTags(html) {
  return decodeHtml(String(html || '').replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|h[1-6]|tr|div)>/gi, '\n').replace(/<[^>]+>/g, ''))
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
  if (/^https?:\/\//i.test(compact) || /^mailto:/i.test(compact)) return t;
  if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(compact)) return compact;
  if (allowDataImage && /^data:image\/svg\+xml/i.test(compact) && !/<script|on\w+\s*=|javascript:/i.test(t)) return t;
  return '';
}

function parseStyle(styleStr) {
  const map = {};
  String(styleStr || '')
    .split(';')
    .forEach((part) => {
      const idx = part.indexOf(':');
      if (idx > 0) {
        map[part.slice(0, idx).trim().toLowerCase()] = part.slice(idx + 1).trim();
      }
    });
  return map;
}

function buildStyle(map) {
  return Object.entries(map)
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
}

function pxNum(val, fallback) {
  const n = parseFloat(val);
  return Number.isFinite(n) ? n : fallback;
}

function parseAttrMap(tagStr) {
  const attrs = {};
  const re = /([A-Za-z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = re.exec(tagStr)) !== null) {
    attrs[m[1].toLowerCase()] = decodeHtml(m[2] != null ? m[2] : m[3]);
  }
  return attrs;
}

/**
 * Normalizes every slide to Schema V3 and maintains both canonical `s.h` (HTML)
 * and structured `s._v5Meta` / parsed object extraction without losing user content.
 */
export function parseSlideObjects(slide) {
  const h = String((slide && slide.h) || '');
  const objs = [];
  // Match top-level SlideBeta blocks stored as .fx or structured tags; fall back to plain headings/paragraphs
  const blockRe = /<div\b([^>]*\bclass="[^"]*\bfx\b[^"]*"[^>]*)>([\s\S]*?)<\/div>(?=\s*(?:<div\b|$|<[a-z]+[^>]*\bclass="[^"]*\bfx))/gi;
  // Balanced top-level div extraction for reliable nested HTML
  const blocks = extractBalancedFxBlocks(h);

  blocks.forEach((blk, idx) => {
    const attrs = parseAttrMap(blk.openTag);
    const st = parseStyle(attrs.style || '');
    const rotM = /rotate\((-?[\d.]+)deg\)/.exec(st.transform || '');
    const sfid = attrs['data-sfid'] || `el_${idx + 1}`;
    const locked = attrs['data-lock'] === '1';
    const x = pxNum(st.left, 60 + idx * 16);
    const y = pxNum(st.top, 60 + idx * 24);
    const w = pxNum(st.width, 400);
    const hPx = pxNum(st.height, 80);
    const rot = rotM ? parseFloat(rotM[1]) : 0;

    let type = 'text';
    const isChart = /\bchart\b/.test(attrs.class || '') || /<div[^>]*\bclass="[^"]*\bchart\b/i.test(blk.innerHtml);
    const hasTable = /<table\b/i.test(blk.innerHtml);
    const hasImg = /<img\b/i.test(blk.innerHtml);
    const hasShape = !!attrs['data-sfr-shape'] || !!attrs['data-sfr-line'] || (/\bed\b/.test(attrs.class || '') && !stripTags(blk.innerHtml));

    if (isChart || attrs['data-ct']) type = 'chart';
    else if (hasTable) type = 'table';
    else if (hasImg) type = 'image';
    else if (hasShape || attrs['data-shape']) type = 'shape';

    const base = {
      id: sfid,
      type,
      name: attrs['data-nm'] || `${type}_${idx + 1}`,
      x,
      y,
      w,
      h: hPx,
      rotation: rot,
      zIndex: parseInt(st['z-index'] || String(idx + 1), 10) || idx + 1,
      locked,
      groupId: attrs['data-group-id'] || (attrs['data-sf-group'] ? sfid : undefined),
      animation: attrs['data-an']
        ? {
            effect: attrs['data-an'],
            trigger: attrs['data-as'] || 'click',
            delay: parseFloat(attrs['data-ay'] || '0') || 0,
            duration: parseFloat(attrs['data-ad'] || '0.6') || 0.6,
            easing: attrs['data-ae'] || 'ease',
            repeat: attrs['data-arep'] || '1'
          }
        : null,
      style: st
    };

    if (type === 'image') {
      const imgM = /<img\b([^>]*)>/i.exec(blk.innerHtml);
      const iAttrs = imgM ? parseAttrMap(imgM[1]) : {};
      base.src = iAttrs.src || '';
      base.alt = iAttrs.alt || '';
      base.crop = attrs['data-crop'] ? JSON.parse(safeJson(attrs['data-crop'], '{}')) : null;
    } else if (type === 'table') {
      base.rows = parseTableRows(blk.innerHtml);
      base.tableStyle = attrs['data-t6s'] || 'ac';
    } else if (type === 'chart') {
      const chTagM = /<div\b([^>]*\bclass="[^"]*\bchart\b[^"]*"[^>]*)>/i.exec(blk.outerHtml);
      const ca = chTagM ? parseAttrMap(chTagM[1]) : attrs;
      base.chartType = ca['data-ct'] || 'bar';
      base.title = ca['data-tt'] || '';
      base.labels = (ca['data-l'] || 'A|B|C').split('|');
      base.values = (ca['data-v'] || '10|20|30').split('|').map((v) => Number(v) || 0);
      base.series2 = ca['data-s2'] ? ca['data-s2'].split('|').map((v) => Number(v) || 0) : null;
      base.seriesNames = ca['data-sn'] ? ca['data-sn'].split('|') : ['Series 1', 'Series 2'];
      base.numberFormat = ca['data-fmt'] || '';
      base.trendline = ca['data-trend'] || '';
      base.yLog = ca['data-ylog'] === '1';
      base.errorBars = ca['data-err'] || '';
    } else {
      base.text = stripTags(blk.innerHtml);
      base.fontFamily = (st['font-family'] || '').replace(/['"]/g, '').split(',')[0].trim() || '';
      base.fontSize = pxNum(st['font-size'], 18);
      base.color = st.color || '';
      base.fill = st.background || st['background-color'] || '';
      base.stroke = attrs['data-stroke'] || '';
      base.textAlign = st['text-align'] || 'left';
      base.shapeType = attrs['data-sfr-shape'] || (st['border-radius'] === '50%' ? 'circle' : 'rect');
      base.bold = /700|bold/i.test(st['font-weight'] || '') || /<(h[1-3]|b|strong)\b/i.test(blk.innerHtml);
      base.italic = /italic/i.test(st['font-style'] || '');
      base.kind = /<h1\b/i.test(blk.innerHtml) ? 'heading' : 'body';
    }

    objs.push(base);
  });

  // Also capture static headings/paragraphs inside `.s` container that aren't wrapped in `.fx`
  if (!blocks.length) {
    const plainT = stripTags(h);
    if (plainT) {
      objs.push({
        id: 'el_root_1',
        type: 'text',
        name: 'Content',
        kind: /<h[12]\b/i.test(h) ? 'heading' : 'body',
        x: 60,
        y: 60,
        w: 840,
        h: 400,
        rotation: 0,
        zIndex: 1,
        locked: false,
        text: plainT,
        fontSize: /<h1\b/i.test(h) ? 34 : 20
      });
    }
  }

  return { objects: objs, fullText: stripTags(h) };
}

function safeJson(s, fb) {
  try {
    return JSON.stringify(JSON.parse(s));
  } catch {
    return fb;
  }
}

export function extractBalancedFxBlocks(html) {
  const res = [];
  const startRe = /<div\b[^>]*\bclass="[^"]*\b(?:fx|chart)\b[^"]*"[^>]*>/gi;
  let m;
  let searchPos = 0;
  while ((m = startRe.exec(html)) !== null) {
    if (m.index < searchPos) continue;
    const startIdx = m.index;
    const openEnd = startIdx + m[0].length;
    let depth = 1;
    const tagRe = /<div\b[^>]*>|<\/div>/gi;
    tagRe.lastIndex = openEnd;
    let tm;
    let endIdx = html.length;
    while ((tm = tagRe.exec(html)) !== null) {
      if (tm[0].startsWith('</')) depth--;
      else depth++;
      if (depth === 0) {
        endIdx = tm.index + tm[0].length;
        break;
      }
    }
    res.push({
      start: startIdx,
      end: endIdx,
      openTag: m[0],
      innerHtml: html.slice(openEnd, endIdx - 6),
      outerHtml: html.slice(startIdx, endIdx)
    });
    searchPos = endIdx;
  }
  return res;
}

function parseTableRows(tblHtml) {
  const rows = [];
  const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let m;
  while ((m = trRe.exec(tblHtml)) !== null) {
    const cells = [];
    const tdRe = /<(td|th)\b[^>]*>([\s\S]*?)<\/\1>/gi;
    let cm;
    while ((cm = tdRe.exec(m[1])) !== null) {
      cells.push(stripTags(cm[2]));
    }
    rows.push(cells);
  }
  return rows;
}

export function replaceElementById(html, id, mutatorFn) {
  const blocks = extractBalancedFxBlocks(html);
  for (const blk of blocks) {
    const attrs = parseAttrMap(blk.openTag);
    if (attrs['data-sfid'] === id || (!attrs['data-sfid'] && `el_${blocks.indexOf(blk) + 1}` === id)) {
      const updated = mutatorFn(blk, attrs, parseStyle(attrs.style || ''));
      if (updated === null) {
        return html.slice(0, blk.start) + html.slice(blk.end);
      }
      return html.slice(0, blk.start) + updated + html.slice(blk.end);
    }
  }
  return null;
}

export function rebuildFxTag(attrs, styleMap, innerHtml) {
  attrs.style = buildStyle(styleMap);
  const attrStr = Object.entries(attrs)
    .filter(([, v]) => v !== '' && v != null)
    .map(([k, v]) => `${k}="${escHtml(v)}"`)
    .join(' ');
  return `<div ${attrStr}>${innerHtml}</div>`;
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
  return `<svg viewBox="0 0 480 280" style="width:100%;height:100%">${body}</svg>`;
}

export function buildTableHtml(rows, tableStyle = 'ac') {
  const safeRows = rows && rows.length ? rows : [['Header 1', 'Header 2'], ['Row 1', '100']];
  const trs = safeRows
    .map((r, rIdx) => {
      const tag = rIdx === 0 ? 'th' : 'td';
      return `<tr>${r.map((c) => `<${tag} contenteditable="true">${escHtml(c)}</${tag}>`).join('')}</tr>`;
    })
    .join('');
  return `<table class="tbl" data-t6s="${escHtml(tableStyle)}" data-t6o="hr">${trs}</table>`;
}
