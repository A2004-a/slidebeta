import zlib from 'node:zlib';
import { BUILTIN_THEMES } from './deck-catalogs.js';
import { readBackground, toHex, toRgb } from './slide-edit.js';
import { kit } from '../live/shapes.js';

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function buildZip(entries) {
  const parts = [];
  const central = [];
  let offset = 0;
  let centralSize = 0;

  for (const [name, data] of entries) {
    const nameBuf = Buffer.from(name, 'utf8');
    const rawBuf = Buffer.isBuffer(data) ? data : Buffer.from(String(data), 'utf8');
    const compBuf = zlib.deflateRawSync(rawBuf);
    const useComp = compBuf.length < rawBuf.length;
    const payload = useComp ? compBuf : rawBuf;
    const method = useComp ? 8 : 0;
    const crc = crc32(rawBuf);

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(method, 8);
    lfh.writeUInt16LE(0x21, 12);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(payload.length, 18);
    lfh.writeUInt32LE(rawBuf.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);

    parts.push(lfh, nameBuf, payload);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(method, 10);
    cdh.writeUInt16LE(0x21, 14);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(payload.length, 20);
    cdh.writeUInt32LE(rawBuf.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt32LE(offset, 42);

    central.push(cdh, nameBuf);
    offset += 30 + nameBuf.length + payload.length;
    centralSize += 46 + nameBuf.length;
  }

  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...parts, ...central, eocd]);
}

export function readZipEntries(buf) {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  let eocdOff = -1;
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65558); i--) {
    if (b.readUInt32LE(i) === 0x06054b50) {
      eocdOff = i;
      break;
    }
  }
  if (eocdOff < 0) throw new Error('Invalid ZIP archive: EOCD record missing');
  const cdCount = b.readUInt16LE(eocdOff + 10);
  let cdOff = b.readUInt32LE(eocdOff + 16);
  const out = {};

  for (let idx = 0; idx < cdCount && cdOff + 46 <= b.length; idx++) {
    if (b.readUInt32LE(cdOff) !== 0x02014b50) break;
    const method = b.readUInt16LE(cdOff + 10);
    const compSize = b.readUInt32LE(cdOff + 20);
    const nameLen = b.readUInt16LE(cdOff + 28);
    const extraLen = b.readUInt16LE(cdOff + 30);
    const commentLen = b.readUInt16LE(cdOff + 32);
    const lfhOff = b.readUInt32LE(cdOff + 42);
    const name = b.subarray(cdOff + 46, cdOff + 46 + nameLen).toString('utf8');
    cdOff += 46 + nameLen + extraLen + commentLen;

    if (lfhOff + 30 <= b.length && b.readUInt32LE(lfhOff) === 0x04034b50) {
      const lfhNameLen = b.readUInt16LE(lfhOff + 26);
      const lfhExtraLen = b.readUInt16LE(lfhOff + 28);
      const dataStart = lfhOff + 30 + lfhNameLen + lfhExtraLen;
      const compData = b.subarray(dataStart, dataStart + compSize);
      if (method === 0) out[name] = compData;
      else if (method === 8) out[name] = zlib.inflateRawSync(compData);
    }
  }
  return out;
}

function xe(s) {
  return String(s == null ? '' : s).replace(/[<>&"']/g, (c) => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    '"': '&quot;',
    "'": '&apos;'
  }[c]));
}

function cleanHex(c, fallback = '1E293B') {
  const m = /#?([0-9a-f]{6})\b/i.exec(String(c || ''));
  if (m) return m[1].toUpperCase();
  const rgb = /rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(String(c || ''));
  if (rgb) {
    return [rgb[1], rgb[2], rgb[3]]
      .map((n) => Math.max(0, Math.min(255, +n | 0)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }
  return fallback;
}

const TRANS_XML = {
  fd: '<p:transition spd="med"><p:fade/></p:transition>',
  sl: '<p:transition spd="med"><p:push dir="l"/></p:transition>',
  tpush: '<p:transition spd="med"><p:push dir="l"/></p:transition>',
  zm: '<p:transition spd="med"><p:zoom/></p:transition>',
  wp: '<p:transition spd="med"><p:wipe dir="l"/></p:transition>',
  tsplit: '<p:transition spd="med"><p:split/></p:transition>',
  trev: '<p:transition spd="med"><p:reveal/></p:transition>',
  tflash: '<p:transition spd="fast"><p:flash/></p:transition>',
  mo: '<p:transition spd="slow"><p:fade/></p:transition>'
};

const hex6 = (c, d) => (toHex(c) || d).slice(1).toUpperCase();
/* background, text and two accents of the theme a slide shows */
function paletteOf(deck, slide) {
  const own = slide && slide.th && BUILTIN_THEMES[slide.th], c = deck.cfg || {};
  const t = own || (deck.theme === 'custom' ? { bg: c.b1 || '#0f172a', fg: c.fg || '#f8fafc', ac: c.ac || '#38bdf8', ac2: c.ac2 || '#a78bfa' } : BUILTIN_THEMES[deck.theme] || BUILTIN_THEMES.white);
  const bg = (slide && readBackground(slide.h)) || t.bg;
  return [hex6(bg, '#ffffff'), hex6(t.fg, '#1f2430'), hex6(t.ac, '#1f5fd1'), hex6(t.ac2, '#c2500f')];
}
const PRST = { Oval: 'ellipse', 'Rounded rectangle': 'roundRect', Diamond: 'diamond', Triangle: 'triangle', Hexagon: 'hexagon', Star: 'star5', Heart: 'heart', Arrow: 'rightArrow', Chevron: 'chevron', Cloud: 'cloud', Plus: 'mathPlus', Cube: 'cube', Can: 'can', 'Right triangle': 'rtTriangle', Pentagon: 'pentagon', Octagon: 'octagon', Parallelogram: 'parallelogram', Trapezoid: 'trapezoid', Donut: 'donut' };
/* what these simple exporters can draw; a group's parts are listed on their own */
const drawn = (ps) => ps.objects.filter((o) => o.type !== 'group' && !o.hidden).map((o, i, all) => {
  if (!o.inFlow) return o;
  const before = all.slice(0, i).filter((p) => p.inFlow).reduce((y, p) => y + (p.type === 'text' ? Math.max(1, (p.text || '').split('\n').length) * (p.kind === 'heading' ? 46 : 28) + 12 : 220), 56);
  return { ...o, x: 60, y: before, w: 840, h: o.type === 'text' ? Math.max(1, (o.text || '').split('\n').length) * (o.kind === 'heading' ? 46 : 28) : 200, fontSize: o.kind === 'heading' ? 34 : 20 };
});

function buildChartXml(chartObj, chartIdx) {
  const ct = chartObj.chartType || 'bar';
  const labels = chartObj.labels && chartObj.labels.length ? chartObj.labels : ['Q1', 'Q2', 'Q3', 'Q4'];
  const values = chartObj.values && chartObj.values.length ? chartObj.values : [25, 48, 72, 95];
  const s2 = chartObj.series2 && chartObj.series2.length ? chartObj.series2 : null;
  const group = s2 && { stacked: 'stacked', percent: 'percentStacked' }[chartObj.stacking];
  const tagMap = {
    line: `<c:lineChart><c:grouping val="${group || 'standard'}"/>`,
    area: `<c:areaChart><c:grouping val="${group || 'standard'}"/>`,
    pie: '<c:pieChart>',
    donut: '<c:doughnutChart>',
    scatter: '<c:scatterChart><c:scatterStyle val="lineMarker"/>',
    radar: '<c:radarChart><c:radarStyle val="marker"/>'
  };
  const closeMap = {
    line: '</c:lineChart>',
    area: '</c:areaChart>',
    pie: '</c:pieChart>',
    donut: '</c:doughnutChart>',
    scatter: '</c:scatterChart>',
    radar: '</c:radarChart>'
  };
  const openTag = tagMap[ct] || `<c:barChart><c:barDir val="${ct === 'hbar' ? 'bar' : 'col'}"/><c:grouping val="${group || 'clustered'}"/>`;
  const closeTag = closeMap[ct] || '</c:barChart>';

  const mkPts = (arr, isNum) =>
    arr
      .map((v, i) => `<c:pt idx="${i}"><c:v>${isNum ? (Number(v) || 0) : xe(v)}</c:v></c:pt>`)
      .join('');

  const buildSer = (serIdx, serName, vals) => {
    const col = ['2D5BFF', '14B8A6', 'F59E0B', 'EF4444', '8B5CF6', '10B981', 'EC4899', '64748B', '0EA5E9', 'EAB308', '3B82F6', 'F97316'][serIdx % 12];
    const xTag = ct === 'scatter' ? 'xVal' : 'cat';
    const yTag = ct === 'scatter' ? 'yVal' : 'val';
    const xRef = ct === 'scatter'
      ? `<c:numRef><c:f>Sheet1!$A$2:$A$${labels.length + 1}</c:f><c:numCache><c:ptCount val="${labels.length}"/>${mkPts(labels.map((l, idx) => Number(l) || idx + 1), true)}</c:numCache></c:numRef>`
      : `<c:strRef><c:f>Sheet1!$A$2:$A$${labels.length + 1}</c:f><c:strCache><c:ptCount val="${labels.length}"/>${mkPts(labels, false)}</c:strCache></c:strRef>`;
    const yRef = `<c:numRef><c:f>Sheet1!$${String.fromCharCode(66 + serIdx)}$2:$${String.fromCharCode(66 + serIdx)}$${vals.length + 1}</c:f><c:numCache><c:formatCode>${xe(chartObj.numberFormat === 'sci' ? '0.00E+00' : 'General')}</c:formatCode><c:ptCount val="${vals.length}"/>${mkPts(vals, true)}</c:numCache></c:numRef>`;
    const trendXml = chartObj.trendline === 'linear' && serIdx === 0
      ? '<c:trendline><c:trendlineType val="linear"/><c:dispRSqr val="1"/><c:dispEq val="1"/></c:trendline>'
      : '';
    return `<c:ser><c:idx val="${serIdx}"/><c:order val="${serIdx}"/><c:tx><c:v>${xe(serName)}</c:v></c:tx><c:spPr><a:solidFill><a:srgbClr val="${col}"/></a:solidFill></c:spPr><c:${xTag}>${xRef}</c:${xTag}><c:${yTag}>${yRef}</c:${yTag}>${trendXml}</c:ser>`;
  };

  let sers = buildSer(0, (chartObj.seriesNames && chartObj.seriesNames[0]) || 'Series 1', values);
  if (s2) sers += buildSer(1, (chartObj.seriesNames && chartObj.seriesNames[1]) || 'Series 2', s2);
  if (s2) (chartObj.moreSeries || []).forEach((v, i) => { sers += buildSer(i + 2, (chartObj.seriesNames && chartObj.seriesNames[i + 2]) || `Series ${i + 3}`, v); });
  if (group && openTag.startsWith('<c:barChart>')) sers += '<c:gapWidth val="60"/><c:overlap val="100"/>';

  const isRadial = ct === 'pie' || ct === 'donut';
  const axesXml = isRadial
    ? ''
    : '<c:axId val="5001"/><c:axId val="5002"/>' + closeTag +
      '<c:catAx><c:axId val="5001"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:crossAx val="5002"/></c:catAx>' +
      `<c:valAx><c:axId val="5002"/><c:scaling><c:orientation val="minMax"/>${chartObj.yLog ? '<c:logBase val="10"/>' : ''}</c:scaling><c:delete val="0"/><c:axPos val="l"/><c:crossAx val="5001"/></c:valAx>`;

  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<c:chart>' +
    (chartObj.title ? `<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>${xe(chartObj.title)}</a:t></a:r></a:p></c:rich></c:tx></c:title>` : '') +
    '<c:plotArea><c:layout/>' +
    openTag + sers + (isRadial ? closeTag : axesXml) +
    '</c:plotArea><c:legend><c:legendPos val="b"/></c:legend></c:chart></c:chartSpace>';
}

export function buildPptxBuffer(deck, parsedSlides) {
  const E = 12700;
  const SW = 960;
  const SH = 540;
  const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const PR = 'application/vnd.openxmlformats-officedocument.presentationml.';
  const relsXml = (items) =>
    H + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${items.map(([i, t, g]) => `<Relationship Id="${i}" Type="${R}/${t}" Target="${g}"/>`).join('')}</Relationships>`;

  const themePal = paletteOf(deck);
  const files = [];
  const ctOverrides = [];
  const presRels = [];
  const sldIds = [];
  let mediaCounter = 0;
  let chartCounter = 0;
  const mediaExtSet = new Set();

  parsedSlides.forEach((ps, sIdx) => {
    const n = sIdx + 1;
    const rawSlide = deck.slides[sIdx] || {};
    const slidePal = paletteOf(deck, rawSlide);
    const bgHex = slidePal[0];
    const fgHex = cleanHex(slidePal[1], 'F8FAFC');

    const sRels = [['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']];
    let spId = 2;
    let shapesXml = '';

    for (const obj of drawn(ps)) {
      const id = spId++;
      const x = Math.round((obj.x || 40) * E);
      const y = Math.round((obj.y || 40) * E);
      const w = Math.max(20 * E, Math.round((obj.w || 300) * E));
      const h = Math.max(20 * E, Math.round((obj.h || 60) * E));
      const rotAttr = obj.rotation ? ` rot="${Math.round(obj.rotation * 60000)}"` : '';

      if (obj.type === 'line') {
        const p = obj.start, q = obj.end, end = (n, h) => (h && h !== 'none' ? `<a:${n} type="${{ arrow: 'triangle', open: 'arrow', dot: 'oval', diamond: 'diamond' }[h]}"/>` : '');
        shapesXml += `<p:cxnSp><p:nvCxnSpPr><p:cNvPr id="${id}" name="${xe(obj.name || 'Line')}"/><p:cNvCxnSpPr/><p:nvPr/></p:nvCxnSpPr><p:spPr><a:xfrm${q.x < p.x ? ' flipH="1"' : ''}${q.y < p.y ? ' flipV="1"' : ''}><a:off x="${Math.round(Math.min(p.x, q.x) * E)}" y="${Math.round(Math.min(p.y, q.y) * E)}"/><a:ext cx="${Math.round(Math.abs(q.x - p.x) * E)}" cy="${Math.round(Math.abs(q.y - p.y) * E)}"/></a:xfrm><a:prstGeom prst="${{ elbow: 'bentConnector3', curved: 'curvedConnector3' }[obj.lineType] || 'line'}"><a:avLst/></a:prstGeom><a:ln w="${Math.round(obj.width * 12700)}"><a:solidFill><a:srgbClr val="${hex6(obj.color, '#' + slidePal[2])}"/></a:solidFill>${obj.dash === 'solid' ? '' : `<a:prstDash val="${obj.dash === 'dashed' ? 'dash' : 'sysDot'}"/>`}${end('headEnd', obj.startArrow)}${end('tailEnd', obj.endArrow)}</a:ln></p:spPr></p:cxnSp>`;
      } else if (obj.type === 'icon' || obj.type === 'media' || (obj.type === 'image' && !/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(obj.src || ''))) {
        /* needs the window's exporter */
      } else if (obj.type === 'image' && obj.src && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(obj.src)) {
        mediaCounter++;
        const extM = /^data:image\/(png|jpe?g|gif|webp);base64,(.+)$/i.exec(obj.src);
        const ext = extM[1].toLowerCase() === 'jpeg' ? 'jpg' : extM[1].toLowerCase();
        mediaExtSet.add(ext);
        const rId = 'rId' + (sRels.length + 1);
        const mediaPath = `ppt/media/image${mediaCounter}.${ext}`;
        files.push([mediaPath, Buffer.from(extM[2], 'base64')]);
        sRels.push([rId, 'image', `../media/image${mediaCounter}.${ext}`]);
        shapesXml += `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${xe(obj.name || 'Image')}"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm${rotAttr}><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>`;
      } else if (obj.type === 'table' && Array.isArray(obj.rows) && obj.rows.length) {
        const cols = Math.max(1, ...obj.rows.map((r) => r.length));
        const colW = Math.round(w / cols);
        const rowH = Math.round(h / obj.rows.length);
        const gridCols = Array.from({ length: cols }, () => `<a:gridCol w="${colW}"/>`).join('');
        const trs = obj.rows
          .map((row) => `<a:tr h="${rowH}">${Array.from({ length: cols }, (_, ci) => `<a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="1200"/><a:t>${xe(row[ci] ?? '')}</a:t></a:r></a:p></a:txBody><a:tcPr/></a:tc>`).join('')}</a:tr>`)
          .join('');
        shapesXml += `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="Table ${id}"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp="1"/></p:cNvGraphicFramePr><p:nvPr/></p:nvGraphicFramePr><p:xfrm${rotAttr}><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"/><a:tblGrid>${gridCols}</a:tblGrid>${trs}</a:tbl></a:graphicData></a:graphic></p:graphicFrame>`;
      } else if (obj.type === 'chart') {
        chartCounter++;
        const rId = 'rId' + (sRels.length + 1);
        const chPath = `ppt/charts/chart${chartCounter}.xml`;
        files.push([chPath, Buffer.from(buildChartXml(obj, chartCounter), 'utf8')]);
        ctOverrides.push(`<Override PartName="/${chPath}" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`);
        sRels.push([rId, 'chart', `../charts/chart${chartCounter}.xml`]);
        shapesXml += `<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="${id}" name="${xe(obj.title || 'Chart ' + chartCounter)}"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm${rotAttr}><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="${R}" r:id="${rId}"/></a:graphicData></a:graphic></p:graphicFrame>`;
      } else {
        const prst = PRST[obj.shapeType] || 'rect';
        const fillXml = obj.fill && !/transparent|none/.test(obj.fill) ? `<a:solidFill><a:srgbClr val="${hex6(obj.fill, '#' + slidePal[/--ac2/.test(obj.fill) ? 3 : 2])}"/></a:solidFill>` : '<a:noFill/>';
        const lnXml = obj.stroke ? `<a:ln w="19050"><a:solidFill><a:srgbClr val="${cleanHex(obj.stroke, fgHex)}"/></a:solidFill></a:ln>` : '';
        const textLines = (obj.text || '').split('\n');
        const sz = Math.round(Math.max(10, Math.min(72, obj.fontSize || (obj.kind === 'heading' ? 32 : 18))) * 100);
        const txtCol = hex6(obj.color, '#' + (obj.type === 'shape' && obj.fill && !obj.color ? 'FFFFFF' : fgHex));
        const algn = { center: 'ctr', right: 'r', justify: 'just' }[obj.textAlign] || 'l';
        const psXml = textLines
          .map((line) => `<a:p><a:pPr algn="${algn}"/><a:r><a:rPr lang="en-US" sz="${sz}" b="${obj.bold ? 1 : 0}" i="${obj.italic ? 1 : 0}"><a:solidFill><a:srgbClr val="${txtCol}"/></a:solidFill><a:latin typeface="${xe(obj.fontFamily || 'Calibri')}"/></a:rPr><a:t>${xe(line)}</a:t></a:r></a:p>`)
          .join('');
        shapesXml += `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${xe(obj.name || obj.id || 'Shape')}"/><p:cNvSpPr txBox="${obj.type === 'text' ? 1 : 0}"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm${rotAttr}><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="${prst}"><a:avLst/></a:prstGeom>${fillXml}${lnXml}</p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${psXml}</p:txBody></p:sp>`;
      }
    }

    const noteTxt = (rawSlide.n || '').trim();
    if (noteTxt) {
      const nrId = 'rId' + (sRels.length + 1);
      sRels.push([nrId, 'notesSlide', `../notesSlides/notesSlide${n}.xml`]);
      files.push([
        `ppt/notesSlides/notesSlide${n}.xml`,
        Buffer.from(
          H + `<p:notes ${NS}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/><p:sp><p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${noteTxt.split('\n').map((l) => `<a:p><a:r><a:t>${xe(l)}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp></p:spTree></p:cSld></p:notes>`,
          'utf8'
        )
      ]);
      ctOverrides.push(`<Override PartName="/ppt/notesSlides/notesSlide${n}.xml" ContentType="${PR}notesSlide+xml"/>`);
    }

    const trCode = rawSlide.tr || deck.tr || '';
    const trXml = TRANS_XML[trCode] || '';
    const slideXml =
      H +
      `<p:sld ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="${bgHex}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>${shapesXml}</p:spTree></p:cSld>${trXml}</p:sld>`;

    files.push([`ppt/slides/slide${n}.xml`, Buffer.from(slideXml, 'utf8')]);
    files.push([`ppt/slides/_rels/slide${n}.xml.rels`, Buffer.from(relsXml(sRels), 'utf8')]);
    ctOverrides.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="${PR}slide+xml"/>`);
    presRels.push([`rId${n + 1}`, 'slide', `slides/slide${n}.xml`]);
    sldIds.push(`<p:sldId id="${256 + sIdx}" r:id="rId${n + 1}"/>`);
  });

  const mediaDefaults = [...mediaExtSet].map((ext) => `<Default Extension="${ext}" ContentType="image/${ext === 'jpg' ? 'jpeg' : ext}"/>`).join('');
  files.push([
    '[Content_Types].xml',
    Buffer.from(
      H +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${mediaDefaults}<Override PartName="/ppt/presentation.xml" ContentType="${PR}presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${PR}slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${PR}slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>${ctOverrides.join('')}</Types>`,
      'utf8'
    )
  ]);
  files.push(['_rels/.rels', Buffer.from(relsXml([['rId1', 'officeDocument', 'ppt/presentation.xml']]), 'utf8')]);
  files.push([
    'ppt/presentation.xml',
    Buffer.from(
      H +
        `<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${sldIds.join('')}</p:sldIdLst><p:sldSz cx="${SW * E}" cy="${SH * E}"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`,
      'utf8'
    )
  ]);
  files.push([
    'ppt/_rels/presentation.xml.rels',
    Buffer.from(relsXml([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ...presRels, [`rId${parsedSlides.length + 2}`, 'theme', 'theme/theme1.xml']]), 'utf8')
  ]);
  files.push([
    'ppt/slideMasters/slideMaster1.xml',
    Buffer.from(
      H +
        `<p:sldMaster ${NS}><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>`,
      'utf8'
    )
  ]);
  files.push(['ppt/slideMasters/_rels/slideMaster1.xml.rels', Buffer.from(relsXml([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']]), 'utf8')]);
  files.push(['ppt/slideLayouts/slideLayout1.xml', Buffer.from(H + `<p:sldLayout ${NS} type="blank"><p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld></p:sldLayout>`, 'utf8')]);
  files.push(['ppt/slideLayouts/_rels/slideLayout1.xml.rels', Buffer.from(relsXml([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']]), 'utf8')]);
  files.push([
    'ppt/theme/theme1.xml',
    Buffer.from(
      H +
        `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${xe(deck.theme || 'SlideBeta')}"><a:themeElements><a:clrScheme name="SF"><a:dk1><a:srgbClr val="0F172A"/></a:dk1><a:lt1><a:srgbClr val="F8FAFC"/></a:lt1><a:dk2><a:srgbClr val="1E293B"/></a:dk2><a:lt2><a:srgbClr val="E2E8F0"/></a:lt2><a:accent1><a:srgbClr val="${themePal[2]}"/></a:accent1><a:accent2><a:srgbClr val="${themePal[3]}"/></a:accent2><a:accent3><a:srgbClr val="F59E0B"/></a:accent3><a:accent4><a:srgbClr val="EF4444"/></a:accent4><a:accent5><a:srgbClr val="8B5CF6"/></a:accent5><a:accent6><a:srgbClr val="10B981"/></a:accent6><a:hlink><a:srgbClr val="2D5BFF"/></a:hlink><a:folHlink><a:srgbClr val="7C4DFF"/></a:folHlink></a:clrScheme><a:fontScheme name="SF"><a:majorFont><a:latin typeface="Georgia"/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/></a:minorFont></a:fontScheme><a:fmtScheme name="SF"><a:fillStyleLst><a:noFill/></a:fillStyleLst><a:lnStyleLst><a:ln w="6350"/></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:noFill/></a:bgFillStyleLst></a:fmtScheme></a:themeElements></a:theme>`,
      'utf8'
    )
  ]);

  return buildZip(files);
}

export function buildPdfBuffer(deck, parsedSlides) {
  // Real multi-page PDF 1.4 with FlateDecode compressed content streams (landscape 960x540 pt)
  const pdfEsc = (s) => String(s || '').replace(/[^\x20-\x7e]/g, '?').replace(/([()\\])/g, '\\$1');
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };

  addObj('<< /Type /Catalog /Pages 2 0 R >>');
  addObj('<< /Type /Pages /Kids [] /Count 0 >>'); // placeholder
  const fontObj = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const fontBoldObj = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  const pageIds = [];
  parsedSlides.forEach((ps, sIdx) => {
    const pal = paletteOf(deck, deck.slides[sIdx]), rg = (c, d) => `${(toRgb(c) || toRgb(`#${d}`)).map((v) => (v / 255).toFixed(3)).join(' ')} rg`;
    let stream = `${rg('', pal[0])} 0 0 960 540 re f\n`;
    for (const obj of drawn(ps)) {
      const x = Math.round(obj.x || 40);
      const w = Math.round(obj.w || 300);
      const h = Math.round(obj.h || 60);
      const yTop = Math.round(540 - (obj.y || 40) - 20);
      if (obj.type === 'shape' || obj.type === 'chart' || obj.type === 'table') {
        if (obj.type === 'shape' ? obj.fill && !/transparent|none/.test(obj.fill) : false) stream += `${rg(obj.fill, pal[2])} ${x} ${Math.max(10, 540 - (obj.y || 40) - h)} ${w} ${h} re f\n`;
      }
      const lines = (obj.text || (obj.type === 'chart' ? [obj.title || 'Chart', ...obj.labels.map((l, k) => `${l}: ${obj.values[k]}`)].join('\n') : obj.type === 'table' ? obj.rows.map((r) => r.join('   |   ')).join('\n') : ''))
        .split('\n')
        .filter(Boolean)
        .slice(0, 20);
      const fSize = Math.max(10, Math.min(34, obj.fontSize || (obj.kind === 'heading' ? 24 : 14)));
      const fRef = obj.kind === 'heading' || obj.bold ? '/F2' : '/F1';
      stream += `${rg(obj.color, obj.type === 'shape' && obj.fill ? 'FFFFFF' : pal[1])}\n`;
      lines.forEach((ln, li) => {
        const ty = Math.max(18, yTop - li * (fSize + 4));
        stream += `BT ${fRef} ${fSize} Tf ${x + 8} ${ty} Td (${pdfEsc(ln.slice(0, 96))}) Tj ET\n`;
      });
    }
    const rawSlide = deck.slides[sIdx] || {};
    stream += `${rg('', pal[1])}\n`;
    stream += `BT /F1 10 Tf 24 14 Td (${pdfEsc((deck.name || 'Presentation') + ' - Slide ' + (sIdx + 1))}) Tj ET\n`;
    if (rawSlide.n) {
      stream += `BT /F1 9 Tf 24 28 Td (Notes: ${pdfEsc(rawSlide.n.replace(/\s+/g, ' ').slice(0, 110))}) Tj ET\n`;
    }
    const comp = zlib.deflateSync(Buffer.from(stream, 'utf8'));
    const contentId = addObj(`<< /Length ${comp.length} /Filter /FlateDecode >>\nstream\n${comp.toString('latin1')}\nendstream`);
    const pageId = addObj(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 960 540] /Resources << /Font << /F1 ${fontObj} 0 R /F2 ${fontBoldObj} 0 R >> >> /Contents ${contentId} 0 R >>`);
    pageIds.push(pageId);
  });

  objects[1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let out = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((body, idx) => {
    offsets.push(Buffer.byteLength(out, 'latin1'));
    out += `${idx + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefOff = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    out += String(offsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOff}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}

export function buildSlideSvgString(slideObj, slideParsed, deck) {
  const pal = paletteOf(typeof deck === 'string' ? { theme: deck } : deck || {}, slideObj);
  const bg = '#' + pal[0], solid = (c, d) => toHex(c) || (/--ac2/.test(c) ? '#' + pal[3] : /--ac/.test(c) ? '#' + pal[2] : /transparent|none/.test(c) ? 'none' : d);
  const fg = '#' + pal[1];
  let inner = `<rect width="960" height="540" fill="${xe(bg)}"/>`;

  for (const obj of drawn(slideParsed)) {
    if (obj.type === 'line') { inner += `<line x1="${obj.start.x}" y1="${obj.start.y}" x2="${obj.end.x}" y2="${obj.end.y}" stroke="${solid(obj.color, '#' + pal[2])}" stroke-width="${obj.width}"/>`; continue; }
    const x = obj.x || 40;
    const y = obj.y || 40;
    const w = obj.w || 300;
    const h = obj.h || 60;
    const tf = obj.rotation ? ` transform="rotate(${obj.rotation} ${x + w / 2} ${y + h / 2})"` : '';
    inner += `<g${tf}>`;
    if (obj.fill || obj.stroke) {
      const fill = solid(obj.fill || 'none', '#' + pal[2]);
      const stroke = solid(obj.stroke || 'none', 'none');
      if (obj.type === 'shape' && kit.list[obj.shapeType] && !/^(Rectangle|Rounded rectangle|Oval)$/.test(obj.shapeType)) {
        inner += `<g color="${fill}">${kit.svg(obj.shapeType, w, h).replace(/^<svg\b[^>]*?viewBox="([^"]*)"[^>]*>/, (_, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="none">`)}</g>`;
      } else if (obj.shapeType === 'Oval') {
        inner += `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${xe(fill)}" stroke="${xe(stroke)}" stroke-width="2"/>`;
      } else {
        inner += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${obj.shapeType === 'Rounded rectangle' ? 12 : 0}" fill="${xe(fill)}" stroke="${xe(stroke)}" stroke-width="2"/>`;
      }
    }
    if (obj.type === 'image' && obj.src) {
      inner += `<image href="${xe(obj.src)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
    } else if (obj.type === 'chart') {
      const vals = obj.values && obj.values.length ? obj.values : [20, 45, 70, 90];
      const maxV = Math.max(1, ...vals.map((v) => Math.abs(v)));
      const bw = Math.max(12, (w - 40) / vals.length - 10);
      inner += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="rgba(148,163,184,0.35)"/>`;
      if (obj.title) inner += `<text x="${x + 14}" y="${y + 22}" fill="${fg}" font-family="system-ui" font-size="14" font-weight="700">${xe(obj.title)}</text>`;
      vals.forEach((v, idx) => {
        const bh = Math.max(6, (Math.abs(v) / maxV) * (h - 60));
        const bx = x + 20 + idx * (bw + 10);
        const by = y + h - 24 - bh;
        inner += `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="#${pal[2]}"/>`;
      });
    } else if (obj.type === 'table') {
      const rh = h / obj.rows.length, cw = w / Math.max(1, ...obj.rows.map((r) => r.length));
      obj.rows.forEach((r, i) => r.forEach((c, k) => { inner += `<rect x="${x + k * cw}" y="${y + i * rh}" width="${cw}" height="${rh}" fill="${i ? 'none' : '#' + pal[2]}" stroke="rgba(148,163,184,0.5)"/><text x="${x + k * cw + 10}" y="${y + i * rh + rh / 2 + 5}" fill="${i ? fg : '#ffffff'}" font-family="system-ui" font-size="15">${xe(c)}</text>`; }));
    } else if (obj.text) {
      const fz = obj.fontSize || (obj.kind === 'heading' ? 30 : 18);
      const col = solid(obj.color || '', obj.type === 'shape' && obj.fill ? '#ffffff' : fg);
      const lines = obj.text.split('\n');
      lines.forEach((ln, li) => {
        inner += `<text x="${x + 10}" y="${y + fz + 8 + li * (fz + 6)}" fill="${xe(col)}" font-family="${xe(obj.fontFamily || 'system-ui')}" font-size="${fz}" font-weight="${obj.bold ? 700 : 400}">${xe(ln)}</text>`;
      });
    }
    inner += '</g>';
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">${inner}</svg>`;
}
