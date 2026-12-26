import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { deckJson } from '../live/json.js';
import { BUILTIN_THEMES, SLIDE_LAYOUTS, ANIMATION_EFFECTS, findEffect, findTheme, findTransition } from './deck-catalogs.js';
import { buildZip, readZipEntries, buildPptxBuffer, buildPdfBuffer, buildSlideSvgString } from './zip-ooxml.js';
import {
  uid,
  escHtml,
  stripTags,
  sanitizeRichText,
  sanitizeSafeUrl,
  parseSlideObjects,
  replaceElementById,
  rebuildFxTag,
  listObjects,
  stampIds,
  buildChartSvgHtml,
  readChart,
  writeSeries,
  buildTableHtml
} from './slide-dom.js';
import { attrsOf, editOpen, findAll, parseTree, splice, styleOf } from './html-tree.js';
import { Grid, TABLE_FLAGS, tableStyleCode } from './table-edit.js';
import * as edit from './slide-edit.js';
import { findIcons, icons } from '../live/shapes.js';

const HINT = 'Click to add content', TITLE_HINT = 'Slide Title';
const round = (b) => b && Object.fromEntries(Object.entries(b).map(([k, v]) => [k, Math.round(v)]));
export const CHART_TYPES = ['bar', 'hbar', 'line', 'area', 'pie', 'donut', 'gauge', 'radar', 'funnel', 'scatter', 'bubble', 'histogram', 'waterfall', 'combo', 'heatmap', 'treemap', 'sunburst', 'box', 'stock'];

export class PresentationService {
  constructor(dataDir, opts = {}) {
    this.dataDir = dataDir;
    this.decksDir = path.join(dataDir, 'decks');
    this.exportsDir = path.join(dataDir, 'exports');
    fs.mkdirSync(this.decksDir, { recursive: true });
    fs.mkdirSync(this.exportsDir, { recursive: true });
    this.activeFile = path.join(this.decksDir, '.active.json');
    this.revision = 1;
    this.lastExport = null;
    this.undoStack = [];
    this.redoStack = [];
    this.maxHistory = 30;
    this.historyLabels = [];
    this.onChange = typeof opts.onChange === 'function' ? opts.onChange : () => {};
    this.deck = this.loadActiveOrDefault();
    this.settled = JSON.stringify(this.deck);
  }

  safeSlug(name) {
    const clean = String(name || 'presentation')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 64);
    return clean || 'presentation';
  }

  deckPathForId(deckId) {
    const slug = this.safeSlug(deckId);
    const full = path.resolve(this.decksDir, `${slug}.slidebeta.json`);
    if (!full.startsWith(path.resolve(this.decksDir))) throw new Error('Invalid presentation identifier');
    return full;
  }

  newDefaultDeck(name = 'Untitled presentation', theme = 'white') {
    const th = findTheme(theme) || 'white';
    return {
      schemaVersion: 3,
      app: 'slidebeta',
      id: this.safeSlug(name) + '_' + Date.now().toString(36),
      name: String(name).slice(0, 120),
      theme: th,
      tr: '',
      num: false,
      foot: '',
      customThemes: {},
      masters: [{ id: 'main', name: 'Main Master', layouts: Object.keys(SLIDE_LAYOUTS) }],
      layouts: Object.entries(SLIDE_LAYOUTS).map(([id, v]) => ({ id, ...v })),
      meta: {
        createdAt: Date.now(),
        updatedAt: Date.now(),
        generator: 'SlideBeta v0.0.1 MCP',
        author: '',
        description: ''
      },
      slides: [
        {
          id: 'sl_1',
          layoutId: 'title',
          h: `<div class="fx" data-sfid="el_title_1" data-ph="t" data-nm="Title" style="left:80px;top:160px;width:800px;height:100px;font-size:42px;font-weight:700;text-align:center"><h1 contenteditable="true">${escHtml(name)}</h1></div>` +
             `<div class="fx" data-sfid="el_sub_1" data-ph="b" data-nm="Subtitle" style="left:140px;top:270px;width:680px;height:60px;font-size:20px;text-align:center;opacity:0.85"><p contenteditable="true">Created with SlideBeta</p></div>`,
          n: ''
        }
      ],
      ts: Date.now()
    };
  }

  normalizeDeck(d) {
    if (!d || typeof d !== 'object') return this.newDefaultDeck();
    if (!Array.isArray(d.slides) || !d.slides.length) {
      d.slides = [{ id: 'sl_1', layoutId: 'blank', h: '<div class="s"></div>', n: '' }];
    }
    d.schemaVersion = 3;
    d.app = 'slidebeta';
    if (!d.id) d.id = this.safeSlug(d.name || 'deck');
    if (!d.theme) d.theme = 'white';
    if (!d.meta) d.meta = { createdAt: Date.now(), updatedAt: Date.now(), generator: 'SlideBeta v0.0.1 MCP' };
    d.meta.updatedAt = Date.now();
    if (!d.customThemes || typeof d.customThemes !== 'object') d.customThemes = {};
    this.upgradeDeck(d);
    d.slides.forEach((s, idx) => {
      if (!s.id) s.id = `sl_${idx + 1}_${crypto.randomBytes(2).toString('hex')}`;
      if (typeof s.h !== 'string') s.h = '<div class="s"></div>';
      if (s.n == null) s.n = '';
    });
    d.ts = Date.now();
    return d;
  }

  /* earlier versions kept backgrounds, sections and custom colours in fields the editor never read */
  upgradeDeck(d) {
    d.slides.forEach((s) => {
      if (!s || typeof s !== 'object' || !s.bgColor) return;
      try { s.h = edit.setBackground(String(s.h || ''), s.bgColor); } catch { /* not a colour that can be shown */ }
      delete s.bgColor;
    });
    (Array.isArray(d.sections) ? d.sections : []).forEach((x, i) => {
      if (!x || !/^sec_/.test(x.id || '') || typeof x.startIndex !== 'number') return;
      const s = d.slides[x.startIndex];
      if (s && !s.sec) Object.assign(s, { sec: x.title, secid: x.id, secc: i % 8 });
      x.moved = 1;
    });
    if (Array.isArray(d.sections)) { d.sections = d.sections.filter((x) => !x.moved); if (!d.sections.length) delete d.sections; }
    if (Array.isArray(d.sec) && (!d.sec.length || d.sec.every((x) => x && x.moved))) delete d.sec;
    const o = d.themeOverrides;
    delete d.themeOverrides;
    if (d.theme && !BUILTIN_THEMES[d.theme] && d.customThemes[d.theme]) { d.cfg = { ...(d.cfg || {}), ...this.themeConfig(d.customThemes[d.theme]) }; d.theme = 'custom'; }
    if (o && Object.keys(o).length) try { this.colourDeck(d, o); } catch { /* colours that cannot be shown */ }
  }

  loadActiveOrDefault() {
    try {
      if (fs.existsSync(this.activeFile)) {
        const parsed = JSON.parse(fs.readFileSync(this.activeFile, 'utf8'));
        return this.normalizeDeck(parsed);
      }
    } catch {
      // fall through cleanly
    }
    const fresh = this.newDefaultDeck('SlideBeta Deck', 'white');
    this.persistActive(fresh, false);
    return fresh;
  }

  recordUndoSnapshot(label = 'edit') {
    /* the deck as it was after the last save: most tools have already changed this.deck by the time they save it */
    const snap = this.settled;
    if (!snap || (this.step && this.step.recorded)) return;
    if (this.step) this.step.recorded = true;
    if (this.undoStack.length && this.undoStack[this.undoStack.length - 1].snap === snap) return;
    this.undoStack.push({ label, ts: new Date().toISOString(), revision: this.revision, snap });
    if (this.undoStack.length > this.maxHistory) this.undoStack.shift();
    this.redoStack.length = 0;
  }

  persistActive(deck = this.deck, notify = true, changedUri = 'presentation://current', skipHistory = false) {
    if (notify && !skipHistory && this.deck) {
      this.recordUndoSnapshot(changedUri);
    }
    this.deck = this.normalizeDeck(deck);
    this.revision++;
    const tmp = `${this.activeFile}.tmp`;
    this.settled = JSON.stringify(this.deck);
    fs.writeFileSync(tmp, this.settled, 'utf8');
    fs.renameSync(tmp, this.activeFile);
    this.diskTime = fs.statSync(this.activeFile).mtimeMs;
    if (notify) this.onChange({ revision: this.revision, changedUri, deck: this.deck });
  }

  /** Everything saved while one tool runs is one undo step, also for batch_execute. */
  beginStep() { this.step = { recorded: false }; }
  endStep(failed) { if (failed && this.step && this.step.recorded) this.undoStack.pop(); this.step = null; }

  captureSnapshot() {
    return JSON.stringify(this.deck);
  }

  restoreSnapshot(snapJson) {
    if (!snapJson) return;
    this.deck = JSON.parse(snapJson);
    this.persistActive(this.deck, false);
  }

  resolveSlideIndex(slideRef) {
    const slides = this.deck.slides;
    if (typeof slideRef === 'number' && Number.isInteger(slideRef)) {
      // Allow 0-based index, validate range
      if (slideRef >= 0 && slideRef < slides.length) return slideRef;
      // Also support 1-based convenience ONLY if out of 0-based? Better: require 0-based index strictly OR string slide_id!
      throw new Error(`Slide index ${slideRef} out of bounds (0..${slides.length - 1})`);
    }
    if (typeof slideRef === 'string') {
      if (/^\d+$/.test(slideRef)) {
        const idx = parseInt(slideRef, 10);
        if (idx >= 0 && idx < slides.length) return idx;
      }
      const byId = slides.findIndex((s) => s.id === slideRef);
      if (byId >= 0) return byId;
    }
    throw new Error(`Slide "${slideRef}" not found`);
  }

  /** Runs one change on a slide's HTML and saves it as one undo step. fn returns the new HTML, or null when the object is not there. */
  /* A new object takes the place of the layout's unused "Click to add content" box, as in PowerPoint. */
  place(html, block) {
    const box = (o) => ({ x: o.x, y: o.y, r: o.x + o.w, b: o.y + o.h }), N = parseSlideObjects({ h: block }).objects.map(box)[0];
    if (!N) return html + block;
    return parseSlideObjects({ h: html }).objects.filter((o) => o.text === HINT && !o.inFlow).map((o) => [o.id, box(o)])
      .filter(([, o]) => N.x < o.r && N.r > o.x && N.y < o.b && N.b > o.y).reduce((h, [id]) => replaceElementById(h, id, () => null) ?? h, html) + block;
  }

  editSlide(slideRef, fn, objectId) {
    const idx = this.resolveSlideIndex(slideRef), s = this.deck.slides[idx], next = fn(s.h, s);
    if (next == null) {
      const L = parseSlideObjects(s).objects;
      throw new Error(`Object "${objectId}" not found on slide ${idx}. ${L.length ? `It has: ${L.slice(0, 12).map((o) => `${o.id} (${o.type}${o.text ? ` "${o.text.slice(0, 20).replace(/\n/g, ' ')}"` : ''})`).join(', ')}${L.length > 12 ? ', …' : ''}` : 'The slide has no objects'}`);
    }
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return s;
  }

  // ==================== A. PRESENTATION MANAGEMENT ====================
  createPresentation({ name = 'Untitled Presentation', theme = 'white', author = '', description = '' } = {}) {
    const d = this.newDefaultDeck(name, theme);
    d.meta.author = String(author || '');
    d.meta.description = String(description || '');
    this.persistActive(d, true, 'presentation://current');
    this.savePresentation({ fileName: d.id });
    return this.getPresentationInfo();
  }

  listPresentations() {
    const files = fs.readdirSync(this.decksDir).filter((f) => f.endsWith('.slidebeta.json') || f.endsWith('.json') && !f.startsWith('.'));
    const items = files.map((f) => {
      try {
        const p = path.join(this.decksDir, f);
        const st = fs.statSync(p);
        const parsed = JSON.parse(fs.readFileSync(p, 'utf8'));
        return {
          deckId: f.replace(/\.slide(?:beta|forge)\.json$/i, '').replace(/\.json$/i, ''),
          name: parsed.name || f,
          theme: parsed.theme || 'white',
          slideCount: Array.isArray(parsed.slides) ? parsed.slides.length : 0,
          updatedAt: st.mtime.toISOString(),
          sizeBytes: st.size
        };
      } catch {
        return { deckId: f.replace(/\.slide(?:beta|forge)\.json$/i, '').replace(/\.json$/i, ''), name: f, corrupt: true };
      }
    });
    return { activeDeckId: this.deck.id, activeName: this.deck.name, count: items.length, presentations: items };
  }

  deletePresentation({ deckId }) {
    const file = this.deckPathForId(deckId);
    if (!fs.existsSync(file)) throw new Error(`Presentation "${deckId}" does not exist in library`);
    fs.unlinkSync(file);
    return { deleted: true, deckId };
  }

  openPresentation({ deckId }) {
    const target = this.deckPathForId(deckId);
    const legacy = path.resolve(this.decksDir, `${this.safeSlug(deckId)}.slide` + 'forge.json');
    const resolved = fs.existsSync(target) ? target : (fs.existsSync(legacy) ? legacy : null);
    if (!resolved) throw new Error(`Presentation "${deckId}" does not exist in library`);
    const parsed = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    this.persistActive(parsed, true, 'presentation://current');
    return this.getPresentationInfo();
  }

  savePresentation({ fileName } = {}) {
    const targetId = fileName ? this.safeSlug(fileName) : this.safeSlug(this.deck.id || this.deck.name);
    this.deck.id = targetId;
    this.persistActive(this.deck, false);
    const outPath = this.deckPathForId(targetId);
    const tmp = `${outPath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.deck, null, 2), 'utf8');
    fs.renameSync(tmp, outPath);
    return {
      saved: true,
      deckId: targetId,
      name: this.deck.name,
      slideCount: this.deck.slides.length,
      revision: this.revision,
      schemaVersion: this.deck.schemaVersion
    };
  }

  closePresentation() {
    const prevName = this.deck.name;
    this.deck = this.newDefaultDeck('Untitled presentation', 'white');
    this.persistActive(this.deck, true, 'presentation://current');
    return { closed: true, previousName: prevName, activeDeckId: this.deck.id };
  }

  duplicatePresentation({ newName, newId } = {}) {
    const copy = JSON.parse(JSON.stringify(this.deck));
    copy.name = newName || `${this.deck.name} (Copy)`;
    copy.id = this.safeSlug(newId || copy.name + '_' + Date.now().toString(36));
    const outPath = this.deckPathForId(copy.id);
    fs.writeFileSync(outPath, JSON.stringify(this.normalizeDeck(copy), null, 2), 'utf8');
    return { duplicated: true, deckId: copy.id, name: copy.name, slideCount: copy.slides.length };
  }

  slideSize() {
    const z = this.deck.cfg && this.deck.cfg.size;
    return z && z.w > 0 && z.h > 0 ? { width: z.w, height: z.h } : { width: 960, height: 540 };
  }

  slideTitle(s, i) {
    const { objects, fullText } = parseSlideObjects(s), t = objects.find((o) => o.kind === 'heading' && o.text);
    return ((t && t.text) || fullText).split('\n')[0].slice(0, 80) || `Slide ${i + 1}`;
  }

  getPresentationInfo() {
    return {
      deckId: this.deck.id,
      schemaVersion: this.deck.schemaVersion,
      revision: this.revision,
      name: this.deck.name,
      theme: this.deck.theme,
      transition: this.deck.tr || 'none',
      slideCount: this.deck.slides.length,
      sections: this.getSlideSections().sections,
      meta: this.deck.meta,
      dimensions: this.slideSize(),
      slides: this.deck.slides.map((s, i) => ({
        index: i,
        id: s.id,
        layoutId: s.layoutId || 'custom',
        title: this.slideTitle(s, i),
        hasNotes: !!(s.n && s.n.trim()),
        ...(s.hide ? { hidden: true } : {})
      }))
    };
  }

  importPresentation({ format = 'json', content, dataBase64, name = 'Imported Presentation' } = {}) {
    if (format === 'json' || format === 'slidebeta' || format === 'legacy') {
      const parsed = typeof content === 'string' ? deckJson.parse(content) : { ok: true, value: content };
      if (!parsed.ok) throw new Error(`${parsed.error.message} (line ${parsed.error.line}, column ${parsed.error.column})`);
      const check = deckJson.validate(parsed.value);
      if (!check.ok) throw new Error(`Invalid SlideBeta JSON: ${check.errors.slice(0, 8).map((e) => `${e.path}: ${e.message}`).join('; ')}`);
      const raw = check.kind === 'project' ? parsed.value : { ...this.newDefaultDeck(name), ...deckJson.fromOutline(parsed.value, { chart: (chartType, labels, values, title) => `<div class="chart" data-ct="${chartType}" data-l="${escHtml(labels.join('|'))}" data-v="${values.join('|')}" style="width:100%;height:100%">${buildChartSvgHtml({ chartType, labels, values, title })}</div>` }) };
      this.persistActive(raw, true, 'presentation://current');
      return this.getPresentationInfo();
    }
    if (format === 'markdown') {
      const blocks = String(content || '').split(/^#\s+/m).filter(Boolean);
      const d = this.newDefaultDeck(name, 'white');
      d.slides = blocks.map((blk, i) => {
        const lines = blk.split('\n').map((l) => l.trim()).filter(Boolean);
        const title = lines[0] || `Slide ${i + 1}`;
        const body = lines.slice(1).map((l) => `<li>${escHtml(l.replace(/^[-*•]\s*/, ''))}</li>`).join('');
        return {
          id: `sl_${i + 1}`,
          layoutId: 'title_content',
          h: `<div class="fx" data-sfid="${uid('t')}" style="left:60px;top:36px;width:840px;height:64px;font-size:32px;font-weight:700"><h2 contenteditable="true">${escHtml(title)}</h2></div>` +
             `<div class="fx" data-sfid="${uid('b')}" style="left:60px;top:120px;width:840px;height:360px;font-size:20px"><ul contenteditable="true">${body}</ul></div>`,
          n: ''
        };
      });
      this.persistActive(d, true, 'presentation://current');
      return this.getPresentationInfo();
    }
    if (format === 'pptx' && dataBase64) {
      const buf = Buffer.from(dataBase64, 'base64');
      const entries = readZipEntries(buf);
      const slideNames = Object.keys(entries)
        .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
        .sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));
      if (!slideNames.length) throw new Error('No slides found in PPTX archive');
      const d = this.newDefaultDeck(name, 'white');
      d.slides = slideNames.map((sn, i) => {
        const xml = entries[sn].toString('utf8');
        const texts = Array.from(xml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/gi)).map((m) => stripTags(m[1])).filter(Boolean);
        const title = texts[0] || `Imported Slide ${i + 1}`;
        const body = texts.slice(1).map((t) => `<p contenteditable="true">${escHtml(t)}</p>`).join('');
        return {
          id: `sl_${i + 1}`,
          layoutId: 'title_content',
          h: `<div class="fx" data-sfid="${uid('t')}" style="left:60px;top:40px;width:840px;height:70px;font-size:30px;font-weight:700"><h2 contenteditable="true">${escHtml(title)}</h2></div>` +
             `<div class="fx" data-sfid="${uid('b')}" style="left:60px;top:130px;width:840px;height:340px;font-size:18px">${body}</div>`,
          n: ''
        };
      });
      this.persistActive(d, true, 'presentation://current');
      return this.getPresentationInfo();
    }
    throw new Error(`Unsupported import format "${format}" (use json, markdown, or pptx base64)`);
  }

  exportPresentation({ format = 'pptx', slideIndex = 0, includeBase64 = false } = {}) {
    if (format === 'pptx') return this.exportToPptx({ includeBase64 });
    if (format === 'pdf') return this.exportToPdf({ includeBase64 });
    if (format === 'svg' || format === 'image' || format === 'png') return this.exportSlideToImage({ slideRef: slideIndex, format, includeBase64 });
    if (format === 'json') {
      const jsonStr = JSON.stringify(this.deck, null, 2);
      const file = path.join(this.exportsDir, `${this.safeSlug(this.deck.name)}.slidebeta.json`);
      const id = 'exp_' + Date.now().toString(36);
      fs.writeFileSync(file, jsonStr, 'utf8');
      this.lastExport = { id, format: 'json', path: file, bytes: Buffer.byteLength(jsonStr), ts: new Date().toISOString(), status: 'completed' };
      return includeBase64 ? { ...this.lastExport, dataBase64: Buffer.from(jsonStr).toString('base64') } : this.lastExport;
    }
    throw new Error(`Unsupported export format: ${format}`);
  }

  // ==================== B. SLIDE MANAGEMENT ====================
  createSlide({ title = '', body = '', layout = 'title_content', notes = '', insertAt, background = '' } = {}) {
    if (!SLIDE_LAYOUTS[layout]) throw new Error(`Unknown layout "${layout}". Available: ${Object.keys(SLIDE_LAYOUTS).join(', ')}`);
    /* a blank slide given a title or text still shows them */
    const own = SLIDE_LAYOUTS[layout].placeholders, std = SLIDE_LAYOUTS.title_content.placeholders;
    const ph = { ...own, ...(!own.t && title ? { t: std.t } : {}), ...(!own.b && body ? { b: std.b } : {}) };
    const ids = {};
    let html = '';
    if (ph.t) {
      const [x, y, w, h] = ph.t, tag = layout === 'title' ? 'h1' : 'h2';
      ids.title = uid('t');
      html += `<div class="fx" data-sfid="${ids.title}" data-ph="t" data-nm="Title" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:${layout === 'title' ? 40 : 30}px;font-weight:700"><${tag} contenteditable="true">${escHtml(title || TITLE_HINT)}</${tag}></div>`;
    }
    const cols = ['b', 'b2', 'b3'].filter((k) => ph[k]), parts = cols.length > 1 ? String(body).split(/\n[ \t]*---+[ \t]*\n/) : [String(body)];
    if (parts.length > Math.max(1, cols.length)) throw new Error(`The layout "${layout}" has ${cols.length} columns and the body has ${parts.length} parts`);
    cols.forEach((k, i) => {
      const [x, y, w, h] = ph[k], text = (parts[i] || '').trim(), id = uid('b');
      ids[i ? `body${i + 1}` : 'body'] = id;
      const inner = !text ? `<p contenteditable="true">${HINT}</p>` : text.includes('\n') ? `<ul contenteditable="true">${text.split('\n').filter((l) => l.trim()).map((l) => `<li>${escHtml(l.replace(/^\s*[-*•]\s*/, ''))}</li>`).join('')}</ul>` : `<p contenteditable="true">${escHtml(text)}</p>`;
      html += `<div class="fx" data-sfid="${id}" data-ph="${k}" data-nm="${i ? `Content ${i + 1}` : 'Content'}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:19px">${inner}</div>`;
    });
    if (!html) html = '<div class="s"></div>';
    const slide = {
      id: `sl_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`,
      layoutId: layout,
      h: html,
      n: String(notes || '')
    };
    if (background) slide.h = edit.setBackground(slide.h, background);
    const idx = typeof insertAt === 'number' && insertAt >= 0 && insertAt <= this.deck.slides.length
      ? insertAt
      : this.deck.slides.length;
    this.deck.slides.splice(idx, 0, slide);
    this.persistActive(this.deck, true, `presentation://current/slides/${slide.id}`);
    const empty = cols.filter((k, i) => !(parts[i] || '').trim()).length;
    return { index: idx, slideId: slide.id, layoutId: layout, slideCount: this.deck.slides.length, objectIds: ids, ...(empty ? { hint: `${empty} box${empty > 1 ? 'es' : ''} still say${empty > 1 ? '' : 's'} "${HINT}". Fill with update_text, or put a chart, picture or table there` } : {}) };
  }

  deleteSlide({ slideRef }) {
    if (this.deck.slides.length <= 1) throw new Error('Cannot delete the only remaining slide in a presentation');
    const idx = this.resolveSlideIndex(slideRef);
    const [removed] = this.deck.slides.splice(idx, 1);
    this.persistActive(this.deck, true, 'presentation://current/slides');
    return { deletedSlideId: removed.id, deletedIndex: idx, slideCount: this.deck.slides.length };
  }

  duplicateSlide({ slideRef }) {
    const idx = this.resolveSlideIndex(slideRef);
    const copy = JSON.parse(JSON.stringify(this.deck.slides[idx]));
    copy.id = `sl_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
    copy.h = edit.freshIds(copy.h);
    ['sec', 'secid', 'secc', 'cm'].forEach((k) => delete copy[k]);
    this.deck.slides.splice(idx + 1, 0, copy);
    this.persistActive(this.deck, true, 'presentation://current/slides');
    return { index: idx + 1, slideId: copy.id, slideCount: this.deck.slides.length };
  }

  moveSlide({ slideRef, toIndex }) {
    const fromIdx = this.resolveSlideIndex(slideRef);
    const target = Math.max(0, Math.min(this.deck.slides.length - 1, toIndex | 0));
    const [item] = this.deck.slides.splice(fromIdx, 1);
    this.deck.slides.splice(target, 0, item);
    this.persistActive(this.deck, true, 'presentation://current/slides');
    return { slideId: item.id, fromIndex: fromIdx, toIndex: target };
  }

  reorderSlides({ order }) {
    if (!Array.isArray(order) || order.length !== this.deck.slides.length) {
      throw new Error(`order must contain all ${this.deck.slides.length} slide indices or IDs`);
    }
    const next = order.map((ref) => this.deck.slides[this.resolveSlideIndex(ref)]);
    const seen = new Set(next.map((s) => s.id));
    if (seen.size !== this.deck.slides.length) throw new Error('order contains duplicate slides');
    this.deck.slides = next;
    this.persistActive(this.deck, true, 'presentation://current/slides');
    return { reordered: true, slideOrder: this.deck.slides.map((s) => s.id) };
  }

  getSlide({ slideRef }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const parsed = parseSlideObjects(s);
    return {
      index: idx,
      id: s.id,
      layoutId: s.layoutId || 'custom',
      themeOverride: s.th || null,
      background: edit.readBackground(s.h) || null,
      transition: s.tr || null,
      hidden: !!s.hide,
      comments: (s.cm || []).length,
      notes: s.n || '',
      objects: parsed.objects,
      text: parsed.fullText
    };
  }

  getAllSlides() {
    return {
      slideCount: this.deck.slides.length,
      slides: this.deck.slides.map((_, i) => this.getSlide({ slideRef: i }))
    };
  }

  updateSlide({ slideRef, title, notes, hidden, themeOverride, background, transition }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = { ...s };
    if (typeof notes === 'string') next.n = notes;
    if (typeof hidden === 'boolean') { if (hidden) next.hide = 1; else delete next.hide; }
    if (typeof themeOverride === 'string') { if (!themeOverride) delete next.th; else next.th = findTheme(themeOverride, true); }
    if (typeof transition === 'string') { if (!transition) delete next.tr; else next.tr = findTransition(transition); }
    if (typeof background === 'string') next.h = edit.setBackground(next.h, background);
    if (typeof title === 'string') {
      const L = parseSlideObjects(next).objects.filter((o) => typeof o.text === 'string' && !o.groupId), t = L.find((o) => o.kind === 'heading') || L.find((o) => /title/i.test(o.name));
      if (t) next.h = edit.setText(next.h, t.id, title);
      else next.h += `<div class="fx" data-sfid="${uid('t')}" data-ph="t" data-nm="Title" style="left:60px;top:36px;width:840px;height:64px;font-size:32px;font-weight:700">${edit.textBlocks(title, 'plain', 'h2')}</div>`;
    }
    Object.keys(s).forEach((k) => { if (!(k in next)) delete s[k]; });
    Object.assign(s, next);
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return this.getSlide({ slideRef: idx });
  }

  /* moves the title and the content boxes into the places of the layout; nothing is removed */
  changeSlideLayout({ slideRef, layout }) {
    if (!SLIDE_LAYOUTS[layout]) throw new Error(`Unknown layout "${layout}". Available: ${Object.keys(SLIDE_LAYOUTS).join(', ')}`);
    const ph = SLIDE_LAYOUTS[layout].placeholders, moved = [];
    const s = this.editSlide(slideRef, (h, sl) => {
      const L = parseSlideObjects(sl).objects.filter((o) => !o.inFlow && !o.groupId && !o.locked), title = L.find((o) => o.kind === 'heading') || L.find((o) => o.type === 'text');
      const rest = L.filter((o) => o !== title && (/^(text|chart|table|image)$/.test(o.type)) && o.w * o.h > 4000);
      const put = (o, p) => { if (o && p) { h = edit.setBox(h, o.id, { x: p[0], y: p[1], w: p[2], h: p[3] }); moved.push(o.id); } };
      put(title, ph.t); put(rest[0], ph.b); put(rest[1], ph.b2); put(rest[2], ph.b3);
      if (!L.length && parseSlideObjects(sl).objects.length) throw new Error('This slide is flowing text from a template. With the window open, use the editor command sf_t03_b (Change layout), which rearranges it');
      if (rest.length < 2 && ph.b2 && !rest.some((o) => o.name === 'Content 2')) h += this.placeholder(ph.b2, 'Content 2');
      if (rest.length < 3 && ph.b3 && !rest.some((o) => o.name === 'Content 3')) h += this.placeholder(ph.b3, 'Content 3');
      sl.layoutId = layout;
      return h;
    });
    return { slideId: s.id, layoutId: layout, moved };
  }

  placeholder([x, y, w, h], name) {
    return `<div class="fx" data-sfid="${uid('b')}" data-ph="b" data-nm="${name}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:20px;line-height:1.4">${edit.textBlocks('Click to add content')}</div>`;
  }

  setSlideBackground({ slideRef, background, applyToAll = false }) {
    if (typeof background !== 'string' || !background.trim()) throw new Error('Give a colour, a gradient, a picture address, or "none"');
    const targets = applyToAll ? this.deck.slides : [this.deck.slides[this.resolveSlideIndex(slideRef)]], done = targets.map((s) => edit.setBackground(s.h, background));
    targets.forEach((s, i) => { s.h = done[i]; });
    this.persistActive(this.deck, true, applyToAll ? 'presentation://current/slides' : `presentation://current/slides/${targets[0].id}`);
    return applyToAll ? { updatedSlides: targets.length, background } : { slideId: targets[0].id, background };
  }

  /* a section is a mark on its first slide, as in the editor */
  addSlideSection({ title, startSlideIndex = 0 }) {
    const idx = this.resolveSlideIndex(startSlideIndex), s = this.deck.slides[idx], n = this.deck.slides.filter((x) => x.sec).length;
    if (s.sec) throw new Error(`Slide ${idx} already starts the section "${s.sec}". Use update_slide_section to rename it`);
    Object.assign(s, { sec: String(title || 'New section').slice(0, 40), secid: uid('sec'), secc: n % 8 });
    this.persistActive(this.deck, true, 'presentation://current/metadata');
    return { id: s.secid, title: s.sec, startIndex: idx };
  }

  updateSlideSection({ sectionId, title, remove }) {
    const s = this.deck.slides.find((x) => x.sec && (x.secid === sectionId || x.sec === sectionId));
    if (!s) throw new Error(`There is no section "${sectionId}". Sections: ${this.getSlideSections().sections.map((x) => `${x.id} (${x.title})`).join(', ') || 'none'}`);
    if (remove) ['sec', 'secid', 'secc'].forEach((k) => delete s[k]); else if (title) s.sec = String(title).slice(0, 40);
    this.persistActive(this.deck, true, 'presentation://current/metadata');
    return this.getSlideSections();
  }

  getSlideSections() {
    const out = [];
    this.deck.slides.forEach((s, i) => { if (s.sec) out.push({ id: s.secid || `s${i}`, title: s.sec, startIndex: i, endIndex: i }); else if (out.length) out[out.length - 1].endIndex = i; });
    return { sections: out };
  }

  // ==================== C. TEXT MANAGEMENT ====================
  addTextBox({ slideRef, text, x = 80, y = 140, w = 680, h = 100, fontSize = 22, fontFamily = '', color = '', bold = false, italic = false, align = 'left', isHeading = false, format } = {}) {
    const id = uid('txt');
    const css = [`left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:${fontSize}px;line-height:1.35;text-align:${align}`, fontFamily ? `font-family:'${edit.cssValue(fontFamily, 'font').replace(/'/g, '')}',sans-serif` : '', color ? `color:${edit.cssValue(color, 'text colour')}` : '', bold || isHeading ? 'font-weight:700' : '', italic ? 'font-style:italic' : ''].filter(Boolean).join(';');
    let box = `<div class="fx" data-sfid="${id}" data-nm="${isHeading ? 'Heading' : 'Text box'}" style="${escHtml(css)}">${edit.textBlocks(text, format, isHeading ? 'h2' : 'p')}</div>`;
    const own = Object.fromEntries([['color', color], ['font-family', fontFamily && `'${fontFamily.replace(/'/g, '')}',sans-serif`], ['font-weight', bold || isHeading ? '700' : ''], ['font-style', italic ? 'italic' : '']].filter(([, v]) => v));
    if (Object.keys(own).length) box = edit.formatText(box, id, own);
    const s = this.editSlide(slideRef, (html) => this.place(html, box));
    return { slideId: s.id, objectId: id, type: 'text', text };
  }

  updateText({ slideRef, objectId, text, format }) {
    const s = this.editSlide(slideRef, (h) => edit.setText(h, objectId, text == null ? '' : String(text), format), objectId);
    return { slideId: s.id, objectId, text };
  }

  deleteText({ slideRef, objectId }) {
    return this.deleteObject({ slideRef, objectId });
  }

  formatText({ slideRef, objectId, bold, italic, underline, strikethrough, fontFamily, fontSize, color, highlight, align, verticalAlign, lineHeight, letterSpacing, textTransform, match }) {
    const css = {};
    if (typeof bold === 'boolean') css['font-weight'] = bold ? '700' : '400';
    if (typeof italic === 'boolean') css['font-style'] = italic ? 'italic' : 'normal';
    if (fontFamily) css['font-family'] = `'${edit.cssValue(fontFamily, 'font').replace(/'/g, '')}',sans-serif`;
    if (fontSize) css['font-size'] = `${fontSize}px`;
    if (color) css.color = edit.cssValue(color, 'text colour');
    if (highlight) css['background-color'] = edit.cssValue(highlight, 'highlight');
    if (align) css['text-align'] = align;
    if (lineHeight) css['line-height'] = String(lineHeight);
    if (letterSpacing != null) css['letter-spacing'] = edit.cssValue(/^-?[\d.]+$/.test(String(letterSpacing)) ? `${letterSpacing}px` : letterSpacing, 'letter spacing');
    if (textTransform) css['text-transform'] = textTransform;
    const s = this.editSlide(slideRef, (h) => {
      if (typeof underline === 'boolean' || typeof strikethrough === 'boolean') {
        const o = listObjects(h).find((x) => x.id === objectId), src = o ? h.slice(o.node.start, o.node.end) : '', was = o ? styleOf(o.node)['text-decoration'] || '' : '';
        const on = [(underline ?? (/underline/.test(was) || (!match && /<u[\s>]/i.test(src)))) && 'underline', (strikethrough ?? (/line-through/.test(was) || (!match && /<(s|strike|del)[\s>]/i.test(src)))) && 'line-through'].filter(Boolean);
        css['text-decoration'] = on.join(' ') || 'none';
      }
      let out = Object.keys(css).length ? edit.formatText(h, objectId, css, match) : h;
      if (out != null && verticalAlign) out = replaceElementById(out, objectId, (blk, a, st) => { Object.assign(st, { display: 'flex', 'flex-direction': 'column', 'justify-content': { top: 'flex-start', middle: 'center', bottom: 'flex-end' }[verticalAlign] }); return rebuildFxTag(a, st, blk.innerHtml); });
      return out;
    }, objectId);
    return { slideId: s.id, objectId, applied: Object.keys(css).concat(verticalAlign ? 'vertical-align' : []) };
  }

  changeFont({ slideRef, objectId, fontFamily }) {
    return this.formatText({ slideRef, objectId, fontFamily });
  }

  changeFontSize({ slideRef, objectId, fontSize }) {
    return this.formatText({ slideRef, objectId, fontSize });
  }

  changeTextColor({ slideRef, objectId, color }) {
    return this.formatText({ slideRef, objectId, color });
  }

  setTextAlignment({ slideRef, objectId, align }) {
    return this.formatText({ slideRef, objectId, align });
  }

  setParagraphSpacing({ slideRef, objectId, lineHeight = 1.4, marginBottomPx = 10 }) {
    const s = this.editSlide(slideRef, (h) => {
      const next = edit.formatText(h, objectId, { 'line-height': String(lineHeight) });
      return next && replaceElementById(next, objectId, (blk) => { const self = parseTree(blk.outerHtml).kids[0], L = findAll(self, (n) => /^(p|li|h[1-6])$/.test(n.tag)); return splice(blk.outerHtml, (L.length ? L : [self]).map((n) => editOpen(n, (a, st) => { st['margin-bottom'] = `${marginBottomPx}px`; }))); });
    }, objectId);
    return { slideId: s.id, objectId, lineHeight, marginBottomPx };
  }

  addHyperlink({ slideRef, objectId, url, label, match, remove }) {
    const go = /^#(?:slide-)?(\d+)$/.exec(url || '');
    if (go && +go[1] > this.deck.slides.length) throw new Error(`There is no slide ${go[1]}; the deck has ${this.deck.slides.length} (slide links count from 1)`);
    const s = this.editSlide(slideRef, (h) => edit.setLink(h, objectId, url, { label, match, remove }), objectId);
    return { slideId: s.id, objectId, url: remove ? null : url };
  }

  getSlideText({ slideRef }) {
    const sl = this.getSlide({ slideRef });
    return {
      slideId: sl.id,
      index: sl.index,
      fullText: sl.text,
      textBlocks: sl.objects.filter((o) => o.type === 'text').map((o) => ({ id: o.id, name: o.name, text: o.text }))
    };
  }

  // ==================== D. OBJECT & SHAPE MANAGEMENT ====================
  addShape({ slideRef, shapeType = 'Rectangle', x = 200, y = 160, w = 240, h = 140, fill, stroke = '', strokeWidth, text = '', radius, color, fontSize, format } = {}) {
    const id = uid('shp'), html = edit.shapeHtml({ id, shapeType, x, y, w, h, fill, stroke, strokeWidth, text, radius, color, fontSize, format });
    const s = this.editSlide(slideRef, (old) => this.place(old, html));
    return { slideId: s.id, objectId: id, shapeType: (/data-(?:box-)?shape="([^"]*)"/.exec(html) || [])[1] };
  }

  updateShape({ slideRef, objectId, fill, stroke, strokeWidth, radius, text }) {
    const s = this.editSlide(slideRef, (h) => {
      const look = { fill, stroke, strokeWidth, cornerRadius: radius };
      let out = Object.values(look).some((v) => v != null) ? edit.setLook(h, objectId, look) : h;
      if (out != null && typeof text === 'string') out = edit.setText(out, objectId, text);
      return out;
    }, objectId);
    return { slideId: s.id, objectId, updated: true };
  }

  styleObject({ slideRef, objectId, objectIds, ...look }) {
    const ids = objectIds && objectIds.length ? objectIds : [objectId].filter(Boolean);
    if (!ids.length) throw new Error('Give objectId or objectIds');
    let at = '';
    const s = this.editSlide(slideRef, (h) => ids.reduce((x, id) => { if (x == null) return x; at = id; return edit.setLook(x, id, look); }, h), at || ids[0]);
    return { slideId: s.id, objectIds: ids, applied: Object.keys(look).filter((k) => look[k] !== undefined) };
  }

  addConnector({ slideRef, ...o }) {
    let id;
    const s = this.editSlide(slideRef, (h) => { const r = edit.connectorHtml(h, o); id = r.id; return stampIds(h) + r.html; });
    return { slideId: s.id, objectId: id };
  }

  styleConnector({ slideRef, objectId, ...o }) {
    const s = this.editSlide(slideRef, (h) => edit.styleLine(h, objectId, o), objectId);
    return { slideId: s.id, objectId };
  }

  searchIcons({ query = '', limit = 40 }) {
    const L = findIcons(query);
    return { total: L.length, icons: L.slice(0, limit).map((i) => i[0]) };
  }

  insertIcon({ slideRef, name, x = 420, y = 200, size = 120, color }) {
    const hit = icons.find((i) => i[0] === String(name).toLowerCase()) || findIcons(name)[0];
    if (!hit) throw new Error(`There is no icon "${name}". Search with list_icons`);
    const id = uid('ico'), css = `left:${x}px;top:${y}px;width:${size}px;height:${size}px${color ? `;color:${edit.cssValue(color, 'icon colour')}` : ''}`;
    const s = this.editSlide(slideRef, (h) => `${h}<div class="fx sficon" data-sfid="${id}" data-nm="${escHtml(hit[0])} icon" role="img" aria-label="${escHtml(hit[0])} icon" style="${escHtml(css)}"><svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${hit[2]}</svg></div>`);
    return { slideId: s.id, objectId: id, icon: hit[0] };
  }

  insertMediaFile({ slideRef, src, path: file, kind, x, y, w, autoplay, loop, muted }) {
    const url = file ? this.readMedia(file) : src;
    const type = kind || (/^data:audio|\.(mp3|wav|m4a|ogg|aac)(\?|$)/i.test(url || '') ? 'audio' : 'video');
    if (!/^https:\/\/\S+$/i.test(url || '') && !/^data:(video|audio)\//i.test(url || '')) throw new Error('Give the path of a video or sound file on this computer, or an https:// address of the file itself');
    const id = uid('med'), W = w || (type === 'video' ? 560 : 440), left = x ?? Math.round((960 - W) / 2), top = y ?? (type === 'video' ? 110 : 230), h = type === 'video' ? Math.round((W * 9) / 16) : 54;
    const s = this.editSlide(slideRef, (html) => this.place(html, `<div class="fx" data-shape="S-Media" data-sfid="${id}" data-nm="${type === 'video' ? 'Video' : 'Sound'}" style="left:${left}px;top:${top}px;width:${W}px;height:${h}px"><${type} controls playsinline${autoplay || loop ? ` data-media="${escHtml(JSON.stringify({ autoplay: !!autoplay, loop: !!loop, vol: muted ? 0 : 1, start: 0, end: 0 }))}"` : ''}${loop ? ' loop' : ''}${muted ? ' muted' : ''} src="${escHtml(url)}" style="width:100%;${type === 'video' ? 'height:100%;' : ''}display:block;border-radius:12px"></${type}></div>`));
    return { slideId: s.id, objectId: id, kind: type };
  }

  /* a picture, video or sound on this computer, as a data: address */
  readMedia(file, only) {
    const full = path.resolve(String(file)), ext = path.extname(full).slice(1).toLowerCase();
    const mime = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4', ogg: 'audio/ogg', aac: 'audio/aac' }[ext];
    if (!path.isAbsolute(String(file))) throw new Error('Give the full path of the file');
    if (!mime || (only && !mime.startsWith(only))) throw new Error(only === 'image' ? 'Use a .png, .jpg, .gif, .webp or .svg picture' : 'Use a .mp4, .webm, .mov, .mp3, .wav, .m4a or .ogg file');
    if (!fs.existsSync(full)) throw new Error(`There is no file at ${full}`);
    const size = fs.statSync(full).size, max = only === 'image' ? 15e6 : 40e6;
    if (size > max) throw new Error(`That file is ${Math.round(size / 1e6)} MB; the most that fits in a deck is ${max / 1e6} MB`);
    return `data:${mime};base64,${fs.readFileSync(full).toString('base64')}`;
  }

  // ---------- comments ----------
  addComment({ slideRef, text, author = 'Agent', x, y }) {
    const idx = this.resolveSlideIndex(slideRef), s = this.deck.slides[idx], t = String(text || '').trim();
    if (!t) throw new Error('The comment is empty');
    let ts = Date.now();
    while ((s.cm || []).some((c) => c.ts === ts)) ts++;
    (s.cm = s.cm || []).push({ a: String(author).slice(0, 30), t: t.slice(0, 1000), ts, ...(x != null && y != null ? { x: Math.round((x / 960) * 1000) / 10, y: Math.round((y / 540) * 1000) / 10 } : {}) });
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { commentId: `${s.id}:${ts}`, slideIndex: idx };
  }

  listComments({ slideRef, includeResolved = true } = {}) {
    const only = slideRef == null ? null : this.resolveSlideIndex(slideRef), out = [];
    this.deck.slides.forEach((s, i) => { if (only == null || only === i) (s.cm || []).forEach((c) => { if (c && typeof c === 'object' && (includeResolved || !c.done)) out.push({ commentId: `${s.id}:${c.ts}`, slideIndex: i, author: c.a || '', text: c.t, resolved: !!c.done, ...(c.r && c.r.length ? { replies: c.r.map((r) => ({ author: r.a, text: r.t })) } : {}) }); }); });
    return { count: out.length, comments: out };
  }

  updateComment({ commentId, reply, resolved, remove, author = 'Agent' }) {
    const k = String(commentId).lastIndexOf(':'), s = this.deck.slides.find((x) => x.id === commentId.slice(0, k)), c = s && (s.cm || []).find((x) => String(x.ts) === commentId.slice(k + 1));
    if (!c) throw new Error(`There is no comment "${commentId}". See list_comments`);
    if (remove) { s.cm = s.cm.filter((x) => x !== c); if (!s.cm.length) delete s.cm; }
    if (reply) (c.r = c.r || []).push({ a: String(author).slice(0, 30), t: String(reply).slice(0, 1000), ts: Date.now() });
    if (typeof resolved === 'boolean') { if (resolved) c.done = true; else delete c.done; }
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { commentId, removed: !!remove, resolved: !!c.done, replies: (c.r || []).length };
  }

  deleteObject({ slideRef, objectId }) {
    const s = this.editSlide(slideRef, (h) => replaceElementById(h, objectId, () => null), objectId);
    return { deletedObjectId: objectId, slideId: s.id };
  }

  moveObject({ slideRef, objectId, x, y }) {
    return this.resizeObject({ slideRef, objectId, x, y });
  }

  resizeObject({ slideRef, objectId, x, y, w, h }) {
    const s = this.editSlide(slideRef, (html) => edit.setBox(html, objectId, { x, y, w, h }), objectId);
    return { slideId: s.id, objectId, ...round(edit.boxOf(s.h, objectId)) };
  }

  rotateObject({ slideRef, objectId, degrees }) {
    const deg = ((Number(degrees) % 360) + 360) % 360, s = this.editSlide(slideRef, (h) => edit.setBox(h, objectId, { rotate: deg }), objectId);
    return { slideId: s.id, objectId, rotation: deg };
  }

  duplicateObject({ slideRef, objectId, offsetX = 24, offsetY = 24 }) {
    const r = this.copyObject(slideRef, objectId, slideRef, offsetX, offsetY);
    return { slideId: r.slide.id, newObjectId: r.id };
  }

  /* one object, with everything in it, under new ids */
  copyObject(fromRef, objectId, toRef, dx, dy) {
    const src = this.deck.slides[this.resolveSlideIndex(fromRef)], hit = listObjects(src.h).find((o) => o.id === objectId);
    if (!hit) this.editSlide(fromRef, () => null, objectId);
    const box = edit.boxOf(src.h, objectId);
    let html = edit.freshIds(src.h.slice(hit.node.start, hit.node.end)).replace(/\sdata-conn-[ab]="[^"]*"/g, '');
    const id = uid('el'), node = parseTree(html).kids[0], e = editOpen(node, (a, st) => { a['data-sfid'] = id; delete a['data-lock']; st.left = `${Math.round(box.x + dx)}px`; st.top = `${Math.round(box.y + dy)}px`; });
    html = e.text + html.slice(node.openEnd);
    return { id, slide: this.editSlide(toRef, (h) => h + html) };
  }

  groupObjects({ slideRef, objectIds }) {
    const ids = [...new Set(objectIds || [])];
    if (ids.length < 2) throw new Error('At least 2 objectIds required to group');
    let groupId;
    const s = this.editSlide(slideRef, (h) => { const r = edit.group(stampIds(h), ids); groupId = r.groupId; return r.html; });
    return { slideId: s.id, groupId, members: ids };
  }

  ungroupObjects({ slideRef, groupId, objectIds }) {
    let ids = [];
    const s = this.editSlide(slideRef, (h) => {
      const list = listObjects(h), id = groupId || (list.find((o) => o.at.group && (objectIds || []).includes(o.id)) || { at: {} }).at.group?.id || (objectIds || [])[0];
      const r = edit.ungroup(stampIds(h), id);
      if (r) ids = r.ids;
      return r && r.html;
    }, groupId || (objectIds || [])[0]);
    return { slideId: s.id, ungroupedCount: ids.length, objectIds: ids };
  }

  alignObjects({ slideRef, objectIds, alignment = 'left', relativeTo = 'selection' }) {
    const L = this.placed(slideRef, objectIds), size = this.slideSize(), page = relativeTo === 'slide' || L.length === 1;
    const x0 = page ? 0 : Math.min(...L.map((o) => o.x)), x1 = page ? size.width : Math.max(...L.map((o) => o.x + o.w)), y0 = page ? 0 : Math.min(...L.map((o) => o.y)), y1 = page ? size.height : Math.max(...L.map((o) => o.y + o.h));
    const to = { left: () => ({ x: x0 }), center: (o) => ({ x: (x0 + x1 - o.w) / 2 }), right: (o) => ({ x: x1 - o.w }), top: () => ({ y: y0 }), middle: (o) => ({ y: (y0 + y1 - o.h) / 2 }), bottom: (o) => ({ y: y1 - o.h }) }[alignment];
    if (!to) throw new Error('alignment is one of left, center, right, top, middle, bottom');
    const s = this.editSlide(slideRef, (h) => L.reduce((x, o) => edit.setBox(x, o.id, to(o)), h));
    return { slideId: s.id, alignedCount: L.length, alignment, relativeTo: page ? 'slide' : 'selection' };
  }

  /* objects that can be arranged: free, unlocked, not inside a group unless named */
  placed(slideRef, ids) {
    const { objects } = parseSlideObjects(this.deck.slides[this.resolveSlideIndex(slideRef)]), gone = (ids || []).filter((id) => !objects.some((o) => o.id === id));
    if (gone.length) throw new Error(`Not on this slide: ${gone.join(', ')}`);
    const L = objects.filter((o) => (ids ? ids.includes(o.id) : !o.groupId && !o.locked && !o.inFlow));
    if (!L.length) throw new Error('No matching objects found');
    return L;
  }

  distributeObjects({ slideRef, objectIds, axis = 'horizontal' }) {
    const L = this.placed(slideRef, objectIds), [p, z] = axis === 'horizontal' ? ['x', 'w'] : ['y', 'h'];
    if (L.length < 3) throw new Error('Need at least 3 objects to distribute spacing');
    L.sort((a, b) => a[p] - b[p]);
    const last = L[L.length - 1], gap = (last[p] + last[z] - L[0][p] - L.reduce((n, o) => n + o[z], 0)) / (L.length - 1);
    let at = L[0][p];
    const s = this.editSlide(slideRef, (h) => L.reduce((x, o) => { const r = edit.setBox(x, o.id, { [p]: at }); at += o[z] + gap; return r; }, h));
    return { slideId: s.id, distributedCount: L.length, axis, gap: Math.round(gap * 10) / 10 };
  }

  reorderObjects({ slideRef, objectId, zIndex, to }) {
    const s = this.editSlide(slideRef, (html) => {
      if (to == null) return replaceElementById(html, objectId, (blk, a, st) => { st['z-index'] = String(zIndex ?? 1); return rebuildFxTag(a, st, blk.innerHtml); });
      /* the way the editor does it: later in the slide is in front */
      const h = stampIds(html), o = listObjects(h).find((x) => x.id === objectId);
      if (!o) return null;
      const peers = listObjects(h).filter((x) => x.node.parent === o.node.parent && !x.inFlow), i = peers.findIndex((x) => x.id === objectId), j = { front: peers.length - 1, back: 0, forward: Math.min(peers.length - 1, i + 1), backward: Math.max(0, i - 1) }[to];
      if (i < 0 || i === j) return h;
      const e = editOpen(o.node, (a, st) => { delete st['z-index']; }), text = e.text + h.slice(o.node.openEnd, o.node.end), t = peers[j].node;
      return splice(h, [{ start: o.node.start, end: o.node.end, text: '' }, { start: j > i ? t.end : t.start, end: j > i ? t.end : t.start, text }]);
    }, objectId);
    return { slideId: s.id, objectId, ...(to ? { to } : { zIndex }) };
  }

  getSlideObjects({ slideRef }) {
    const sl = this.getSlide({ slideRef });
    return { slideId: sl.id, index: sl.index, count: sl.objects.length, objects: sl.objects };
  }

  lockObject({ slideRef, objectId }) {
    return this.setObjectLock(slideRef, objectId, true);
  }

  unlockObject({ slideRef, objectId }) {
    return this.setObjectLock(slideRef, objectId, false);
  }

  /** Writes the ids shown to the agent into the slide. Says whether anything changed; not an undo step. */
  nameObjects(slideRef) {
    const s = this.deck.slides[this.resolveSlideIndex(slideRef)], h = stampIds(s.h);
    if (h === s.h) return false;
    s.h = h;
    return true;
  }

  setObjectLock(slideRef, objectId, locked) {
    const s = this.editSlide(slideRef, (h) => replaceElementById(h, objectId, (blk, a, st) => { if (locked) a['data-lock'] = '1'; else delete a['data-lock']; return rebuildFxTag(a, st, blk.innerHtml); }), objectId);
    return { slideId: s.id, objectId, locked };
  }

  // ==================== E. IMAGE MANAGEMENT ====================
  insertImage({ slideRef, src, path: file, alt = '', x = 240, y = 130, w = 360, h = 240, fit = 'contain' } = {}) {
    const safe = file ? this.readMedia(file, 'image') : sanitizeSafeUrl(src, true);
    if (!safe) throw new Error('Give path (a picture on this computer) or src (https://, http:// or a base64 data:image address)');
    const id = uid('img');
    const s = this.editSlide(slideRef, (html) => this.place(html, `<div class="fx" data-sfid="${id}" data-nm="${escHtml(alt || 'Picture')}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:0;overflow:hidden"><img src="${escHtml(safe)}" alt="${escHtml(alt)}" style="width:100%;height:100%;object-fit:${fit};display:block"></div>`));
    return { slideId: s.id, objectId: id, alt, ...(alt ? {} : { hint: 'Add alt text so people using a screen reader know what the picture shows' }) };
  }

  /* changes the <img> itself and keeps its frame, crop and effects */
  editImage(slideRef, objectId, fn) {
    return this.editSlide(slideRef, (h) => replaceElementById(h, objectId, (blk) => {
      const im = findAll(parseTree(blk.outerHtml), (n) => n.tag === 'img')[0];
      if (!im) throw new Error(`"${objectId}" is not a picture`);
      return splice(blk.outerHtml, [editOpen(im, fn)]);
    }), objectId);
  }

  replaceImage({ slideRef, objectId, src, path: file, alt }) {
    const safe = file ? this.readMedia(file, 'image') : sanitizeSafeUrl(src, true);
    if (!safe) throw new Error('Give path (a picture on this computer) or src (https://, http:// or a base64 data:image address)');
    const s = this.editImage(slideRef, objectId, (a) => { a.src = safe; delete a.srcset; if (alt != null) a.alt = alt; });
    return { slideId: s.id, objectId, replaced: true };
  }

  /* The frame shrinks to the part that is kept, which stays where it was, as in PowerPoint. The whole picture is still there. */
  cropImage({ slideRef, objectId, top = 0, right = 0, bottom = 0, left = 0 }) {
    if (top + bottom >= 95 || left + right >= 95) throw new Error('That would crop the whole picture away. The values are percent cut from each side');
    const o = this.getSlide({ slideRef }).objects.find((x) => x.id === objectId);
    if (o && o.type === 'image' && !o.inFlow) {
      const p = o.frameCrop || { t: 0, r: 0, b: 0, l: 0 }, W = o.w / (1 - (p.l + p.r) / 100), H = o.h / (1 - (p.t + p.b) / 100), kw = 1 - (left + right) / 100, kh = 1 - (top + bottom) / 100, r2 = (n) => Math.round(n * 100) / 100;
      const x = o.x - W * p.l / 100 + W * left / 100, y = o.y - H * p.t / 100 + H * top / 100;
      const s = this.editSlide(slideRef, (html) => {
        const out = replaceElementById(html, objectId, (blk) => {
          const im = findAll(parseTree(blk.outerHtml), (n) => n.tag === 'img')[0];
          return splice(blk.outerHtml, [editOpen(im, (a, st) => {
            let f = {}; try { f = JSON.parse(a['data-sfrf'] || '{}'); } catch { /* start again */ }
            ['ct', 'cr', 'cb', 'cl'].forEach((k) => delete f[k]);
            if (Object.keys(f).length) a['data-sfrf'] = JSON.stringify(f); else delete a['data-sfrf'];
            st['clip-path'] = '';
            if (kw === 1 && kh === 1) { delete a['data-crop']; Object.assign(st, { position: '', left: '', top: '', 'max-width': '', width: '100%', height: '100%' }); return; }
            a['data-crop'] = [top, right, bottom, left].join(' ');
            Object.assign(st, { position: 'absolute', 'max-width': 'none', width: `${r2(100 / kw)}%`, height: `${r2(100 / kh)}%`, left: `${r2(-left / kw)}%`, top: `${r2(-top / kh)}%` });
          })]);
        });
        return out == null ? out : edit.setBox(out, objectId, { x: r2(x), y: r2(y), w: r2(W * kw), h: r2(H * kh) });
      }, objectId);
      return { slideId: s.id, objectId, crop: { top, right, bottom, left }, bounds: { x: r2(x), y: r2(y), w: r2(W * kw), h: r2(H * kh) } };
    }
    const s = this.editImage(slideRef, objectId, (a, st) => {
      let f = {}; try { f = JSON.parse(a['data-sfrf'] || '{}'); } catch { /* start again */ }
      a['data-sfrf'] = JSON.stringify({ ...f, ct: top, cr: right, cb: bottom, cl: left });
      st['clip-path'] = top || right || bottom || left ? `inset(${top}% ${right}% ${bottom}% ${left}%)` : '';
    });
    return { slideId: s.id, objectId, crop: { top, right, bottom, left } };
  }

  /* the picture adjustments of the editor's Picture panel */
  adjustImage({ slideRef, objectId, brightness, contrast, saturation, grayscale, sepia, blur, opacity, fit, zoom, panX, panY }) {
    const map = { b: brightness, c: contrast, s: saturation, g: grayscale, se: sepia, bl: blur, o: opacity, z: zoom, px: panX, py: panY }, D = { b: 100, c: 100, s: 100, g: 0, se: 0, bl: 0, o: 100, z: 100, px: 50, py: 50 };
    const s = this.editImage(slideRef, objectId, (a, st) => {
      let f = {}; try { f = JSON.parse(a['data-sfrf'] || '{}'); } catch { /* start again */ }
      Object.entries(map).forEach(([k, v]) => { if (v != null) f[k] = v; });
      a['data-sfrf'] = JSON.stringify(f);
      const v = { ...D, ...f };
      st.filter = [v.b !== 100 && `brightness(${v.b}%)`, v.c !== 100 && `contrast(${v.c}%)`, v.s !== 100 && `saturate(${v.s}%)`, v.g && `grayscale(${v.g}%)`, v.se && `sepia(${v.se}%)`, v.bl && `blur(${v.bl}px)`].filter(Boolean).join(' ');
      st.opacity = v.o < 100 ? String(v.o / 100) : ''; st['object-position'] = `${v.px}% ${v.py}%`; st['transform-origin'] = `${v.px}% ${v.py}%`;
      st.transform = [v.fl && 'scaleX(-1)', v.z !== 100 && `scale(${v.z / 100})`].filter(Boolean).join(' ');
      if (fit) st['object-fit'] = fit;
    });
    return { slideId: s.id, objectId, adjusted: true };
  }

  resizeImage({ slideRef, objectId, w, h }) {
    return this.resizeObject({ slideRef, objectId, w, h });
  }

  moveImage({ slideRef, objectId, x, y }) {
    return this.moveObject({ slideRef, objectId, x, y });
  }

  deleteImage({ slideRef, objectId }) {
    return this.deleteObject({ slideRef, objectId });
  }

  getImageMetadata({ slideRef, objectId }) {
    const sl = this.getSlide({ slideRef });
    const img = sl.objects.find((o) => o.id === objectId && o.type === 'image');
    if (!img) throw new Error(`Image "${objectId}" not found on slide ${sl.index}`);
    return {
      id: img.id,
      alt: img.alt,
      isEmbedded: /^data:/i.test(img.src || ''),
      byteLength: (img.src || '').length,
      bounds: { x: img.x, y: img.y, w: img.w, h: img.h },
      crop: img.crop
    };
  }

  // ==================== F. TABLE ENGINE ====================
  createTable({ slideRef, rows = [['Metric', 'Value'], ['Revenue', '$1.2M'], ['Growth', '+24%']], x = 80, y = 130, w = 780, h = 240, tableStyle = 'ac', fontSize = 18 } = {}) {
    const id = uid('tbl'), table = buildTableHtml(rows, tableStyle).replace('<table ', `<table style="width:100%;height:100%;font-size:${fontSize}px" `);
    const s = this.editSlide(slideRef, (html) => this.place(html, `<div class="fx" data-sfid="${id}" data-nm="Table" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:0;font-size:${fontSize}px">${table}</div>`));
    return { slideId: s.id, objectId: id, rowCount: rows.length, colCount: Math.max(...rows.map((r) => r.length)) };
  }

  /** fn changes the grid of cells; what it returns is added to the answer. */
  editTable(slideRef, objectId, fn, change) {
    let g, extra;
    const s = this.editSlide(slideRef, (h) => replaceElementById(h, objectId, (blk) => { g = new Grid(blk.outerHtml); extra = fn(g); return g.toHtml(change); }), objectId);
    return { slideId: s.id, objectId, rowCount: g.rows, colCount: g.cols, ...(extra || {}) };
  }

  updateTable({ slideRef, objectId, rows, tableStyle }) {
    const cols = Math.max(1, ...rows.map((r) => r.length)), code = tableStyle && tableStyleCode(tableStyle);
    return this.editTable(slideRef, objectId, (g) => {
      while (g.rows < rows.length) g.addRow();
      while (g.rows > rows.length) g.deleteRow(g.rows - 1);
      while (g.cols < cols) g.addColumn();
      while (g.cols > cols) g.deleteColumn(g.cols - 1);
      const now = g.values();
      g.cells.forEach((c) => { const v = String(rows[c.r][c.c] ?? ''); if (now[c.r][c.c] !== v) g.set(c, v); });
    }, (a) => { if (code) a['data-t6s'] = code; });
  }

  addTableRow({ slideRef, objectId, values = [], atIndex }) {
    return this.editTable(slideRef, objectId, (g) => g.addRow(atIndex, values));
  }

  deleteTableRow({ slideRef, objectId, rowIndex }) {
    return this.editTable(slideRef, objectId, (g) => g.deleteRow(rowIndex));
  }

  addTableColumn({ slideRef, objectId, header = '', values = [], atIndex }) {
    return this.editTable(slideRef, objectId, (g) => g.addColumn(atIndex, [header, ...values]));
  }

  deleteTableColumn({ slideRef, objectId, colIndex }) {
    return this.editTable(slideRef, objectId, (g) => g.deleteColumn(colIndex));
  }

  mergeTableCells({ slideRef, objectId, startRow = 0, startCol = 0, endRow = 0, endCol = 1, split = false }) {
    return this.editTable(slideRef, objectId, (g) => (split ? (g.split(startRow, startCol), { split: { row: startRow, col: startCol } }) : { merged: g.merge(startRow, startCol, endRow, endCol) }));
  }

  updateCell({ slideRef, objectId, rowIndex, colIndex, value, fill, color, bold, italic, align, fontSize }) {
    return this.editTable(slideRef, objectId, (g) => {
      const c = g.need(rowIndex, colIndex);
      if (value != null) g.set(c, value);
      g.style(c, { background: fill && edit.cssValue(fill, 'fill'), color: color && edit.cssValue(color, 'text colour'), 'font-weight': bold == null ? null : bold ? '700' : '400', 'font-style': italic == null ? null : italic ? 'italic' : 'normal', 'text-align': align, 'font-size': fontSize && `${fontSize}px` });
    });
  }

  formatTable({ slideRef, objectId, tableStyle, borderColor = '', borderWidth, headerBg = '', headerColor = '', fontSize, columnWidths, ...flags }) {
    const code = tableStyle && tableStyleCode(tableStyle), line = (borderColor || borderWidth != null) && (borderWidth === 0 ? 'none' : `${borderWidth || 1}px solid ${edit.cssValue(borderColor || 'currentColor', 'border colour')}`), set = Object.keys(TABLE_FLAGS).filter((k) => typeof flags[k] === 'boolean');
    return this.editTable(slideRef, objectId, (g) => {
      const css = line ? { 'border-top': line, 'border-right': line, 'border-bottom': line, 'border-left': line } : {};
      if (line) g.cells.forEach((c) => { ['border', 'border-width', 'border-style', 'border-color'].forEach((k) => g.style(c, { [k]: '' })); g.style(c, css); });
      if (headerBg || headerColor) g.cells.filter((c) => c.r === 0).forEach((c) => g.style(c, { background: headerBg && edit.cssValue(headerBg, 'fill'), color: headerColor ? edit.cssValue(headerColor, 'text colour') : headerBg && edit.readable(headerBg) }));
      if (fontSize) g.cells.forEach((c) => g.style(c, { 'font-size': `${fontSize}px` }));
      if (columnWidths) { if (columnWidths.length !== g.cols) throw new Error(`The table has ${g.cols} columns, so give ${g.cols} widths`); const sum = columnWidths.reduce((x, y) => x + y, 0); g.colTags = columnWidths.map((w) => `<col style="width:${((w / sum) * 100).toFixed(2)}%">`); }
    }, (a) => {
      if (code) a['data-t6s'] = code;
      if (code || set.length) { let o = a['data-t6o'] != null ? a['data-t6o'] : 'hr'; set.forEach((k) => { o = o.replace(TABLE_FLAGS[k], '') + (flags[k] ? TABLE_FLAGS[k] : ''); }); a['data-t6o'] = o; a['data-t6s'] = a['data-t6s'] || 'bs'; }
    });
  }

  // ==================== G. CHART ENGINE ====================
  createChart({ slideRef, chartType = 'bar', title = 'Chart', labels = ['Q1', 'Q2', 'Q3', 'Q4'], values = [25, 48, 72, 95], series2 = null, moreSeries = [], stacking = 'none', seriesNames = ['Series 1', 'Series 2'], numberFormat = '', trendline = '', yLog = false, errorBars = '', x = 140, y = 110, w = 680, h = 360, operationId, ...look } = {}) {
    if (!Array.isArray(labels) || !Array.isArray(values) || !values.length) {
      throw new Error('Chart requires non-empty labels and numeric values arrays');
    }
    const idx = this.resolveSlideIndex(slideRef);
    const id = uid('ch');
    if (labels.length !== values.length) throw new Error(`There are ${labels.length} labels but ${values.length} values`);
    if (moreSeries && moreSeries.length && !(series2 && series2.length)) throw new Error('moreSeries holds series 3 and up: give series2 first');
    const extra = {};
    writeSeries(extra, { series2, moreSeries, stacking });
    const obj = { chartType, title, labels, values, series2, moreSeries, stacking, seriesNames, numberFormat, trendline, yLog, errorBars };
    const attrs = [
      `class="fx chart"`,
      `data-sfid="${id}"`,
      `data-ct="${escHtml(chartType)}"`,
      `data-tt="${escHtml(title)}"`,
      `data-l="${escHtml(labels.map((l) => String(l).replace(/\|/g, '/')).join('|'))}"`,
      `data-v="${escHtml(values.join('|'))}"`,
      ...Object.entries(extra).map(([k, v]) => `${k}="${escHtml(v)}"`),
      seriesNames ? `data-sn="${escHtml(seriesNames.join('|'))}"` : '',
      numberFormat ? `data-fmt="${escHtml(numberFormat)}"` : '',
      trendline ? `data-trend="${escHtml(trendline)}"` : '',
      yLog ? `data-ylog="1"` : '',
      errorBars ? `data-err="${escHtml(errorBars)}"` : '',
      `data-nm="${escHtml(title || 'Chart')}"`,
      `style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"`
    ].filter(Boolean).join(' ');
    let html = `<div ${attrs}>${buildChartSvgHtml(obj)}</div>`;
    if (Object.keys(look).length) html = this.patchChart(html, id, this.chartChange(look));
    this.deck.slides[idx].h = this.place(this.deck.slides[idx].h, html);
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[idx].id}`);
    return { slideId: this.deck.slides[idx].id, objectId: id, chartType, title, pointCount: values.length };
  }

  mutateChart(slideRef, objectId, patchFn) {
    const s = this.editSlide(slideRef, (h) => this.patchChart(h, objectId, patchFn), objectId);
    return { slideId: s.id, objectId };
  }

  patchChart(html, objectId, patchFn) {
    return replaceElementById(html, objectId, (blk) => {
      const n = findAll(parseTree(blk.outerHtml), (k) => attrsOf(k)['data-ct'] != null)[0];
      if (!n) throw new Error(`Object "${objectId}" is not a chart`);
      let body = '';
      const e = editOpen(n, (a) => {
        const o = readChart(a);
        patchFn(o, a);
        if (o.labels.length !== o.values.length) throw new Error(`There are ${o.labels.length} labels but ${o.values.length} values`);
        const say = (k, v) => { if (v) a[k] = v; else delete a[k]; };
        a['data-ct'] = o.chartType; say('data-tt', o.title); a['data-l'] = o.labels.map((l) => String(l).replace(/\|/g, '/')).join('|'); a['data-v'] = o.values.join('|');
        writeSeries(a, o);
        if (o.namesSet) a['data-sn'] = o.seriesNames.join('|');
        say('data-fmt', o.numberFormat); say('data-trend', o.trendline); say('data-ylog', o.yLog ? '1' : ''); say('data-err', o.errorBars);
        body = buildChartSvgHtml(o);
      });
      return splice(blk.outerHtml, [{ start: n.start, end: n.openEnd, text: e.text }, { start: n.openEnd, end: n.close, text: body }]);
    });
  }

  updateChart({ slideRef, objectId, operationId, ...change }) {
    return this.mutateChart(slideRef, objectId, this.chartChange(change));
  }

  /** Turns the options of the chart tools into one change of a chart's data and attributes. */
  chartChange({ title, chartType, labels, values, series2, moreSeries, stacking, seriesNames, numberFormat, trendline, yLog, errorBars, pointColors, seriesColors, legend, gridlines, dataTable, dataLabels, xAxisTitle, yAxisTitle, secondAxis }) {
    if (chartType && !CHART_TYPES.includes(chartType)) throw new Error(`There is no chart type "${chartType}". Use one of: ${CHART_TYPES.join(', ')}`);
    return (o, a) => {
      if (title != null) o.title = title;
      if (chartType) o.chartType = chartType;
      if (labels) o.labels = labels;
      if (values) o.values = values;
      if (series2 !== undefined) o.series2 = series2;
      if (moreSeries !== undefined) o.moreSeries = moreSeries || [];
      if (stacking) o.stacking = stacking;
      if (seriesNames) {
        o.seriesNames = seriesNames;
        o.namesSet = true;
      }
      if (o.moreSeries.length && !(o.series2 && o.series2.length)) o.moreSeries = [];
      if (numberFormat != null) o.numberFormat = numberFormat;
      if (trendline != null) o.trendline = trendline;
      if (typeof yLog === 'boolean') o.yLog = yLog;
      if (errorBars != null) o.errorBars = errorBars;
      const colours = (k, L) => { if (!L) return; if (L.length) a[k] = L.map((c) => { const x = edit.toHex(c); if (!x) throw new Error(`"${c}" is not a colour; use #1f5fd1`); return x; }).join('|'); else delete a[k]; };
      colours('data-c', pointColors); colours('data-sc', seriesColors);
      const flag = (k, v, on, off) => { if (typeof v !== 'boolean') return; const x = v ? on : off; if (x == null) delete a[k]; else a[k] = x; };
      flag('data-leg', legend, '1', '0'); flag('data-grid', gridlines, '1', '0'); flag('data-tbl', dataTable, '1', null); flag('data-sec2', secondAxis, '1', null);
      const look = (k, set) => { let x = {}; try { x = JSON.parse(a[k] || '{}') || {}; } catch { /* start again */ } Object.entries(set).forEach(([p, v]) => { if (v === undefined) return; if (v === null || v === '') delete x[p]; else x[p] = v; }); if (Object.keys(x).length) a[k] = JSON.stringify(x); else delete a[k]; };
      look('data-k', { xt: xAxisTitle, yt: yAxisTitle });
      look('data-x', { v: dataLabels == null ? undefined : dataLabels ? null : 0 });
    };
  }

  deleteChart({ slideRef, objectId }) {
    return this.deleteObject({ slideRef, objectId });
  }

  updateChartData({ slideRef, objectId, labels, values, series2, moreSeries, seriesNames }) {
    return this.updateChart({ slideRef, objectId, labels, values, series2, moreSeries, seriesNames });
  }

  changeChartType({ slideRef, objectId, chartType }) {
    return this.updateChart({ slideRef, objectId, chartType });
  }

  formatChart(args) {
    return this.updateChart(args);
  }

  getChartData({ slideRef, objectId }) {
    const sl = this.getSlide({ slideRef });
    const ch = sl.objects.find((o) => o.id === objectId && o.type === 'chart');
    if (!ch) throw new Error(`Chart "${objectId}" not found on slide ${sl.index}`);
    return ch;
  }

  // ==================== H. DESIGN & THEMES ====================
  /* The editor has one theme of the user's own, "custom", whose colours and fonts live in deck.cfg.
     Themes an agent makes are kept by name in customThemes and copied there when they are used. */
  listThemes() {
    const cfg = this.deck.cfg || {}, lib = Object.entries(this.deck.customThemes || {}).map(([id, t]) => ({ id, ...t, builtIn: false }));
    return { activeTheme: this.deck.theme, ...(this.deck.theme === 'custom' ? { customColors: { bg: cfg.b2 && cfg.bm !== 's' ? `linear-gradient(${cfg.ang ?? 135}deg,${cfg.b1},${cfg.b2})` : cfg.b1, fg: cfg.fg, ac: cfg.ac, ac2: cfg.ac2, basedOn: cfg.nm } } : {}), fonts: { heading: cfg.hf || null, body: cfg.bf || null }, themes: [...Object.entries(BUILTIN_THEMES).map(([id, t]) => ({ id, ...t, builtIn: true })), ...lib] };
  }

  themeConfig({ name, bg, fg, ac, ac2 }) {
    const out = { ...(name ? { nm: String(name) } : {}) }, hex = (k, v) => { if (v == null || v === '') return; const c = edit.toHex(v); if (!c) throw new Error(`"${v}" is not a colour; use #1f5fd1`); out[k] = c; };
    const g = bg && edit.parseGradient(bg);
    if (g) Object.assign(out, { b1: g.stops[0][0], b2: g.stops[g.stops.length - 1][0], bm: 'g', ang: g.ang }); else if (bg) { hex('b1', bg); out.bm = 's'; }
    hex('fg', fg); hex('ac', ac); hex('ac2', ac2);
    return out;
  }

  colourDeck(d, { ac, ac2, fg, bg, headingFont, bodyFont }) {
    const set = {};
    if (ac || ac2 || fg || bg) {
      if (d.theme !== 'custom') Object.assign(set, this.themeConfig(BUILTIN_THEMES[d.theme] || BUILTIN_THEMES.white));
      Object.assign(set, this.themeConfig({ ac, ac2, fg, bg }));
      d.theme = 'custom';
    }
    const font = (k, f) => { if (f) set[k] = `'${edit.cssValue(f, 'font').replace(/'/g, '').split(',')[0].trim()}',sans-serif`; };
    font('hf', headingFont); font('bf', bodyFont);
    d.cfg = { ...(d.cfg || {}), ...set };
  }

  applyTheme({ themeId, clearSlideThemes = false }) {
    const d = this.deck, own = (d.customThemes || {})[themeId], id = own ? 'custom' : themeId === 'custom' && d.cfg ? 'custom' : findTheme(themeId, true), cfg = { ...(d.cfg || {}) };
    if (own) Object.assign(cfg, this.themeConfig(own)); else if (id !== 'custom') ['b1', 'b2', 'bm', 'ang', 'fg', 'ac', 'ac2', 'nm', 'hc', 'hcu', 'pt'].forEach((k) => delete cfg[k]);
    d.theme = id;
    if (Object.keys(cfg).length) d.cfg = cfg; else delete d.cfg;
    const over = d.slides.filter((s) => s.th).length;
    if (clearSlideThemes) d.slides.forEach((s) => delete s.th);
    this.persistActive(d, true, 'presentation://current/theme');
    return { appliedTheme: own ? themeId : id, ...(over && !clearSlideThemes ? { note: `${over} slide(s) have a theme of their own and keep it; pass clearSlideThemes: true to change them too` } : {}) };
  }

  createTheme({ id, name, bg, fg, ac, ac2, apply = false }) {
    const themeId = this.safeSlug(id || name).toLowerCase(), theme = { name: name || themeId, bg: bg || '#0f172a', fg: fg || '#f8fafc', ac: ac || '#38bdf8', ac2: ac2 || '#a78bfa' };
    if (BUILTIN_THEMES[themeId] || themeId === 'custom') throw new Error(`"${themeId}" is a built-in theme; choose another name`);
    this.themeConfig(theme);
    this.deck.customThemes[themeId] = theme;
    if (apply) return { themeId, theme, ...this.applyTheme({ themeId }) };
    this.persistActive(this.deck, true, 'presentation://current/theme');
    return { themeId, theme, hint: `Use apply_theme with themeId "${themeId}" to see it` };
  }

  updateTheme({ themeId, name, bg, fg, ac, ac2 }) {
    const old = this.deck.customThemes[themeId];
    if (!old) throw new Error(BUILTIN_THEMES[themeId] ? `"${themeId}" is built in and cannot be changed. Use set_theme_colors to change the colours of this deck` : `There is no theme "${themeId}". Themes made here: ${Object.keys(this.deck.customThemes).join(', ') || 'none'}`);
    const theme = { ...old, ...Object.fromEntries(Object.entries({ name, bg, fg, ac, ac2 }).filter(([, v]) => v)) };
    this.themeConfig(theme);
    const inUse = this.deck.theme === 'custom' && this.deck.cfg && this.deck.cfg.nm === old.name;
    this.deck.customThemes[themeId] = theme;
    if (inUse) this.deck.cfg = { ...this.deck.cfg, ...this.themeConfig(theme) };
    this.persistActive(this.deck, true, 'presentation://current/theme');
    return { themeId, theme, shownInDeck: inUse };
  }

  setThemeColors(colors) {
    const d = { ...this.deck };
    this.colourDeck(d, colors);
    if (d.cfg) delete d.cfg.nm;
    this.persistActive(d, true, 'presentation://current/theme');
    return { theme: this.deck.theme, colors: this.listThemes().customColors };
  }

  setThemeFonts({ headingFont, bodyFont }) {
    if (!headingFont && !bodyFont) throw new Error('Give headingFont, bodyFont or both');
    this.colourDeck(this.deck, { headingFont, bodyFont });
    this.persistActive(this.deck, true, 'presentation://current/theme');
    return { headingFont: this.deck.cfg.hf, bodyFont: this.deck.cfg.bf };
  }

  getSlideLayouts() {
    return { layouts: Object.entries(SLIDE_LAYOUTS).map(([id, v]) => ({ id, ...v })) };
  }

  applySlideLayout({ slideRef, layout }) {
    return this.changeSlideLayout({ slideRef, layout });
  }

  // ==================== I. ANIMATIONS & TRANSITIONS ====================
  addAnimation({ slideRef, objectId, effect = 'fd', trigger = 'click', delay = 0, duration = 0.6, repeat = '1' } = {}) {
    effect = findEffect(effect);
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      attrs['data-an'] = effect;
      attrs['data-as'] = trigger;
      attrs['data-ay'] = String(delay);
      attrs['data-ad'] = String(duration);
      attrs['data-arep'] = String(repeat);
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, effect, trigger, delay, duration, repeat };
  }

  updateAnimation({ slideRef, objectId, effect, trigger, delay, duration, repeat }) {
    const idx = this.resolveSlideIndex(slideRef);
    const sl = this.getSlide({ slideRef: idx });
    const obj = sl.objects.find((o) => o.id === objectId);
    if (!obj) throw new Error(`Object "${objectId}" not found`);
    const curA = obj.animation || { effect: 'fd', trigger: 'click', delay: 0, duration: 0.6, repeat: '1' };
    return this.addAnimation({
      slideRef: idx,
      objectId,
      effect: effect || curA.effect,
      trigger: trigger || curA.trigger,
      delay: delay != null ? delay : curA.delay,
      duration: duration != null ? duration : curA.duration,
      repeat: repeat != null ? repeat : curA.repeat
    });
  }

  deleteAnimation({ slideRef, objectId }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      ['data-an', 'data-as', 'data-ay', 'data-ad', 'data-arep', 'data-anl'].forEach((k) => delete attrs[k]);
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Object "${objectId}" not found`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, animationRemoved: true };
  }

  /* The show plays effects in slide order, as the Animation pane does, so the animated objects trade places. */
  reorderAnimations({ slideRef, objectOrder }) {
    const idx = this.resolveSlideIndex(slideRef), have = parseSlideObjects(this.deck.slides[idx]).objects.filter((o) => o.animation).map((o) => o.id), gone = objectOrder.filter((id) => !have.includes(id));
    if (gone.length) throw new Error(`Not animated on this slide: ${gone.join(', ')}. Animated: ${have.join(', ') || 'none'}`);
    const order = [...new Set([...objectOrder, ...have])];
    this.editSlide(idx, (html) => {
      const h = stampIds(html), at = Object.fromEntries(listObjects(h).map((o) => [o.id, o]));
      if (new Set(have.map((id) => at[id].node.parent)).size > 1) throw new Error('These objects are in different groups or parts of the slide, so their order cannot be changed. Set delays with set_animation_timing instead');
      return splice(h, have.map((id, i) => ({ start: at[id].node.start, end: at[id].node.end, text: h.slice(at[order[i]].node.start, at[order[i]].node.end) })));
    });
    return this.getAnimationSequence({ slideRef: idx });
  }

  setAnimationTiming({ slideRef, objectId, trigger, delay, duration, repeat }) {
    return this.updateAnimation({ slideRef, objectId, trigger, delay, duration, repeat });
  }

  addTransition({ slideRef, transition = 'fd', duration = 0.55, applyToAll = false } = {}) {
    transition = findTransition(transition);
    if (applyToAll) {
      this.deck.tr = transition === 'none' ? '' : transition;
      this.deck.trDur = duration;
      this.deck.slides.forEach((s) => { delete s.tr; delete s.trDur; });
      this.persistActive(this.deck, true, 'presentation://current/slides');
      return { appliedToAll: true, transition, duration };
    }
    const idx = this.resolveSlideIndex(slideRef);
    this.deck.slides[idx].tr = transition;
    this.deck.slides[idx].trDur = duration;
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[idx].id}`);
    return { slideId: this.deck.slides[idx].id, transition, duration };
  }

  updateTransition(args) {
    return this.addTransition(args);
  }

  previewAnimation({ slideRef }) {
    const seq = this.getAnimationSequence({ slideRef });
    return {
      slideId: seq.slideId,
      totalDurationSec: seq.totalDurationSec,
      steps: seq.sequence
    };
  }

  getAnimationSequence({ slideRef }) {
    const sl = this.getSlide({ slideRef });
    let t = 0;
    const sequence = sl.objects
      .filter((o) => o.animation)
      .map((o, i) => {
        const a = o.animation;
        const startAt = a.trigger === 'with' ? Math.max(0, t - 0.5) : a.trigger === 'after' ? t : t + 0.25;
        const endAt = startAt + a.delay + a.duration;
        t = Math.max(t, endAt);
        return {
          order: i + 1,
          objectId: o.id,
          name: o.name,
          effect: a.effect,
          label: ANIMATION_EFFECTS[a.effect]?.label || a.effect,
          trigger: a.trigger,
          startSec: Number((startAt + a.delay).toFixed(2)),
          durationSec: a.duration,
          endSec: Number(endAt.toFixed(2)),
          repeat: a.repeat
        };
      });
    return { slideId: sl.id, totalDurationSec: Number(t.toFixed(2)), sequence };
  }

  // ==================== J. EXPORT & VALIDATION ====================
  exportToPptx({ includeBase64 = false, fileName } = {}) {
    const parsedSlides = this.deck.slides.map((s) => parseSlideObjects(s));
    const buf = buildPptxBuffer(this.deck, parsedSlides);
    const outName = this.safeSlug(fileName || this.deck.name || 'presentation') + '.pptx';
    fs.writeFileSync(path.join(this.exportsDir, outName), buf);
    const id = 'exp_' + Date.now().toString(36);
    this.lastExport = { id, format: 'pptx', fileName: outName, path: path.join(this.exportsDir, outName), bytes: buf.length, slideCount: this.deck.slides.length, ts: new Date().toISOString(), status: 'completed' };
    return includeBase64 ? { ...this.lastExport, dataBase64: buf.toString('base64') } : this.lastExport;
  }

  exportToPdf({ includeBase64 = false, fileName } = {}) {
    const parsedSlides = this.deck.slides.map((s) => parseSlideObjects(s));
    const buf = buildPdfBuffer(this.deck, parsedSlides);
    const outName = this.safeSlug(fileName || this.deck.name || 'presentation') + '.pdf';
    fs.writeFileSync(path.join(this.exportsDir, outName), buf);
    const id = 'exp_' + Date.now().toString(36);
    this.lastExport = { id, format: 'pdf', fileName: outName, path: path.join(this.exportsDir, outName), bytes: buf.length, slideCount: this.deck.slides.length, ts: new Date().toISOString(), status: 'completed' };
    return includeBase64 ? { ...this.lastExport, dataBase64: buf.toString('base64') } : this.lastExport;
  }

  exportSlideToImage({ slideRef = 0, format = 'svg', includeBase64 = false } = {}) {
    const idx = this.resolveSlideIndex(slideRef);
    const rawSlide = this.deck.slides[idx];
    const parsed = parseSlideObjects(rawSlide);
    const svg = buildSlideSvgString(rawSlide, parsed, this.deck);
    const outName = `${this.safeSlug(this.deck.name)}_slide_${idx + 1}.svg`;
    fs.writeFileSync(path.join(this.exportsDir, outName), svg, 'utf8');
    const id = 'exp_' + Date.now().toString(36);
    this.lastExport = { id, format: 'svg', fileName: outName, path: path.join(this.exportsDir, outName), slideIndex: idx, bytes: Buffer.byteLength(svg), ts: new Date().toISOString(), status: 'completed', ...(format === 'png' ? { note: 'Saved as SVG. For real PNG pictures use capture_slides or export_from_editor with SlideBeta open.' } : {}) };
    return includeBase64
      ? { ...this.lastExport, svg, dataBase64: Buffer.from(svg).toString('base64') }
      : { ...this.lastExport, svgPreview: svg.slice(0, 240) };
  }

  validatePresentation() {
    const issues = [], size = this.slideSize();
    this.deck.slides.forEach((s, i) => {
      const parsed = parseSlideObjects(s);
      if (!parsed.objects.length && !parsed.fullText) {
        issues.push({ slideIndex: i, slideId: s.id, severity: 'warning', code: 'EMPTY_SLIDE', message: `Slide ${i + 1} has no visible content` });
      }
      parsed.objects.forEach((o) => {
        if (o.inFlow || o.groupId || o.type === 'line') return;
        if (o.x < -1 || o.y < -1 || o.x + o.w > size.width + 20 || o.y + o.h > size.height + 20) {
          issues.push({ slideIndex: i, slideId: s.id, objectId: o.id, severity: 'warning', code: 'OUT_OF_BOUNDS', message: `Object "${o.name}" extends past the ${size.width}x${size.height} slide` });
        }
        if (o.type === 'image' && /^blob:/i.test(o.src || '')) {
          issues.push({ slideIndex: i, slideId: s.id, objectId: o.id, severity: 'error', code: 'BROKEN_IMAGE_BLOB', message: `Image "${o.name}" uses ephemeral blob: URL` });
        }
      });
    });
    return {
      valid: !issues.some((x) => x.severity === 'error'),
      slideCount: this.deck.slides.length,
      errorCount: issues.filter((x) => x.severity === 'error').length,
      warningCount: issues.filter((x) => x.severity === 'warning').length,
      issues
    };
  }

  inspectPresentation() {
    const info = this.getPresentationInfo();
    const val = this.validatePresentation();
    return {
      ...info,
      validation: val,
      notesCount: this.deck.slides.filter((s) => s.n && s.n.trim()).length,
      objectTotals: this.deck.slides.reduce((acc, s) => acc + parseSlideObjects(s).objects.length, 0)
    };
  }

  getExportStatus() {
    return this.lastExport || { status: 'idle', message: 'No export executed in this session yet' };
  }

  // ==================== K. PRODUCTIVITY, BATCH, HEALTH & HISTORY ====================
  findAndReplace({ find, replace = '', matchCase = false, wholeWord = false, includeNotes = true, dryRun = false } = {}) {
    if (!find || typeof find !== 'string') throw new Error('find text is required');
    const escaped = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pat = wholeWord ? `\\b${escaped}\\b` : escaped;
    const re = new RegExp(pat, matchCase ? 'g' : 'gi');
    let totalMatches = 0;
    const slideHits = [];
    const nextSlides = this.deck.slides.map((s, i) => {
      let count = 0;
      const newH = String(s.h || '').replace(/(>[^<]*<)/g, (seg) => seg.replace(re, () => { count++; return replace; }));
      let newN = String(s.n || '');
      if (includeNotes && newN) {
        newN = newN.replace(re, () => { count++; return replace; });
      }
      if (count > 0) {
        totalMatches += count;
        slideHits.push({ index: i, id: s.id, matches: count });
      }
      return { ...s, h: dryRun ? s.h : newH, n: dryRun ? s.n : newN };
    });
    if (!dryRun && totalMatches > 0) {
      this.deck.slides = nextSlides;
      this.persistActive(this.deck, true, 'presentation://current');
    }
    return { find, replace, dryRun: !!dryRun, totalMatches, slidesAffected: slideHits.length, slideHits };
  }

  getDeckHealth() {
    const val = this.validatePresentation();
    const checks = [];
    let score = 100;
    const slides = this.deck.slides;
    let missingNotes = 0, denseSlides = 0, missingTitles = 0, placeholders = 0, totalWords = 0;

    slides.forEach((s, i) => {
      const parsed = parseSlideObjects(s);
      const text = parsed.fullText || '';
      const words = text.split(/\s+/).filter(Boolean).length;
      totalWords += words;
      if (!s.n || !s.n.trim()) {
        missingNotes++;
        checks.push({ slideIndex: i, slideId: s.id, severity: 'info', code: 'MISSING_NOTES', message: `Slide ${i + 1} has no speaker notes.` });
      }
      if (words > 85) {
        denseSlides++;
        checks.push({ slideIndex: i, slideId: s.id, severity: 'warning', code: 'DENSE_SLIDE', message: `Slide ${i + 1} has ${words} words (target <= 85).` });
      }
      const unused = parsed.objects.filter((o) => o.text === HINT || (o.text === TITLE_HINT && o.kind === 'heading'));
      if (unused.length) {
        placeholders += unused.length;
        checks.push({ slideIndex: i, slideId: s.id, severity: 'warning', code: 'UNFILLED_PLACEHOLDER', objectIds: unused.map((o) => o.id), message: `Slide ${i + 1} still shows "${unused[0].text}". Fill it in or delete it.` });
      }
      if (!words || !(/<h[1-3]\b[^>]*>(?:\s|<[^>]*>)*[^\s<]/i.test(s.h) || parsed.objects.some((o) => o.text && (o.kind === 'heading' || o.name === 'Title' || o.fontSize >= 26)))) {
        missingTitles++;
        checks.push({ slideIndex: i, slideId: s.id, severity: 'warning', code: 'MISSING_TITLE', message: `Slide ${i + 1} has no heading/title.` });
      }
    });

    score -= val.errorCount * 20;
    score -= val.warningCount * 5;
    score -= Math.min(20, missingNotes * 2);
    score -= denseSlides * 6;
    score -= missingTitles * 5 + placeholders * 5;
    score = Math.max(0, Math.min(100, Math.round(score)));
    const grade = score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : 'D';
    return {
      score,
      grade,
      slideCount: slides.length,
      totalWords,
      estimatedTalkMinutes: Number((Math.max(totalWords, slides.reduce((a, s) => a + ((s.n || '').split(/\s+/).filter(Boolean).length), 0)) / 130).toFixed(1)),
      missingNotes,
      denseSlides,
      missingTitles,
      unfilledPlaceholders: placeholders,
      validation: val,
      issues: [...val.issues, ...checks]
    };
  }

  getChangeHistory() {
    return {
      revision: this.revision,
      undoCount: this.undoStack.length,
      redoCount: this.redoStack.length,
      canUndo: this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0,
      recentUndo: this.undoStack.slice(-10).reverse().map((u) => ({ label: u.label, revision: u.revision, ts: u.ts }))
    };
  }

  undoLastChange() {
    if (!this.undoStack.length) {
      return { undone: false, message: 'Nothing to undo', ...this.getChangeHistory() };
    }
    const prev = this.undoStack.pop();
    this.redoStack.push({ label: prev.label, ts: new Date().toISOString(), revision: this.revision, snap: JSON.stringify(this.deck) });
    this.deck = JSON.parse(prev.snap);
    this.persistActive(this.deck, true, 'presentation://current', true);
    return { undone: true, restoredRevision: prev.revision, label: prev.label, ...this.getChangeHistory() };
  }

  redoLastChange() {
    if (!this.redoStack.length) {
      return { redone: false, message: 'Nothing to redo', ...this.getChangeHistory() };
    }
    const next = this.redoStack.pop();
    this.undoStack.push({ label: next.label, ts: new Date().toISOString(), revision: this.revision, snap: JSON.stringify(this.deck) });
    this.deck = JSON.parse(next.snap);
    this.persistActive(this.deck, true, 'presentation://current', true);
    return { redone: true, restoredRevision: next.revision, label: next.label, ...this.getChangeHistory() };
  }

  cloneObjectToSlide({ sourceSlideRef, objectId, targetSlideRef, dx = 24, dy = 24 }) {
    const r = this.copyObject(sourceSlideRef, objectId, targetSlideRef, dx, dy);
    return { cloned: true, newObjectId: r.id, targetSlideIndex: this.resolveSlideIndex(targetSlideRef), targetSlideId: r.slide.id };
  }

  exportDeckMarkdown({ includeNotes = true } = {}) {
    const lines = [`# ${this.deck.name}`, '', `_Theme: ${this.deck.theme} · Slides: ${this.deck.slides.length}_`, ''];
    this.deck.slides.forEach((s, i) => {
      const parsed = parseSlideObjects(s);
      const textLines = (parsed.fullText || '').split('\n').map((l) => l.trim()).filter(Boolean);
      const title = textLines[0] || `Slide ${i + 1}`;
      lines.push(`## Slide ${i + 1}: ${title}`, '');
      textLines.slice(1).forEach((l) => lines.push(`- ${l}`));
      if (!textLines.length) lines.push('_(empty slide)_');
      if (includeNotes && s.n && s.n.trim()) {
        lines.push('', `> **Speaker notes:** ${s.n.trim().replace(/\n+/g, ' ')}`);
      }
      lines.push('');
    });
    const markdown = lines.join('\n');
    const outName = this.safeSlug(this.deck.name || 'presentation') + '.md';
    fs.writeFileSync(path.join(this.exportsDir, outName), markdown, 'utf8');
    this.lastExport = { id: 'exp_' + Date.now().toString(36), format: 'markdown', fileName: outName, bytes: Buffer.byteLength(markdown), ts: new Date().toISOString(), status: 'completed' };
    return { ...this.lastExport, markdown };
  }

  // ==================== RESOURCES ====================
  readResourcePayload(uri) {
    const u = String(uri || '');
    if (u === 'presentation://current') {
      return {
        revision: this.revision,
        deckId: this.deck.id,
        name: this.deck.name,
        theme: this.deck.theme,
        slideCount: this.deck.slides.length,
        slides: this.getAllSlides().slides
      };
    }
    if (u === 'presentation://current/metadata') return this.getPresentationInfo();
    if (u === 'presentation://current/slides') return this.getAllSlides();
    if (u === 'presentation://current/health') return this.getDeckHealth();
    if (u === 'presentation://current/history') return this.getChangeHistory();
    if (u === 'presentation://current/outline') {
      return {
        name: this.deck.name,
        slides: this.deck.slides.map((s, i) => ({
          index: i,
          id: s.id,
          lines: parseSlideObjects(s).fullText.split('\n').filter(Boolean)
        }))
      };
    }
    if (u === 'presentation://current/theme') return this.listThemes();
    if (u === 'presentation://current/objects') {
      return {
        slides: this.deck.slides.map((s, i) => ({
          index: i,
          id: s.id,
          objects: parseSlideObjects(s).objects
        }))
      };
    }
    if (u === 'presentation://current/notes') {
      return {
        notes: this.deck.slides.map((s, i) => ({
          index: i,
          slideId: s.id,
          notes: s.n || ''
        }))
      };
    }
    const slideM = /^presentation:\/\/current\/slides\/([^/]+)$/.exec(u);
    if (slideM) {
      return this.getSlide({ slideRef: decodeURIComponent(slideM[1]) });
    }
    throw new Error(`Resource URI not found: ${u}`);
  }
}
