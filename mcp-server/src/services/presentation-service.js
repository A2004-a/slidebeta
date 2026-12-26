import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { BUILTIN_THEMES, SLIDE_LAYOUTS, ANIMATION_EFFECTS, TRANSITION_EFFECTS } from './deck-catalogs.js';
import { buildZip, readZipEntries, buildPptxBuffer, buildPdfBuffer, buildSlideSvgString } from './zip-ooxml.js';
import {
  uid,
  escHtml,
  stripTags,
  sanitizeRichText,
  sanitizeSafeUrl,
  parseSlideObjects,
  extractBalancedFxBlocks,
  replaceElementById,
  rebuildFxTag,
  buildChartSvgHtml,
  buildTableHtml
} from './slide-dom.js';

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

  newDefaultDeck(name = 'Untitled presentation', theme = 'ocean') {
    const th = BUILTIN_THEMES[theme] ? theme : 'ocean';
    return {
      schemaVersion: 3,
      app: 'slidebeta',
      id: this.safeSlug(name) + '_' + Date.now().toString(36),
      name: String(name).slice(0, 120),
      theme: th,
      tr: '',
      num: false,
      foot: '',
      sections: [],
      sec: [],
      customThemes: {},
      themeOverrides: {},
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
    if (!d.theme) d.theme = 'ocean';
    if (!d.meta) d.meta = { createdAt: Date.now(), updatedAt: Date.now(), generator: 'SlideBeta v0.0.1 MCP' };
    d.meta.updatedAt = Date.now();
    if (!Array.isArray(d.sections)) d.sections = Array.isArray(d.sec) ? d.sec : [];
    d.sec = d.sections;
    if (!d.customThemes || typeof d.customThemes !== 'object') d.customThemes = {};
    if (!d.themeOverrides || typeof d.themeOverrides !== 'object') d.themeOverrides = {};
    d.slides.forEach((s, idx) => {
      if (!s.id) s.id = `sl_${idx + 1}_${crypto.randomBytes(2).toString('hex')}`;
      if (typeof s.h !== 'string') s.h = '<div class="s"></div>';
      if (s.n == null) s.n = '';
    });
    d.ts = Date.now();
    return d;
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
    const fresh = this.newDefaultDeck('SlideBeta Deck', 'ocean');
    this.persistActive(fresh, false);
    return fresh;
  }

  recordUndoSnapshot(label = 'edit') {
    if (!this.deck) return;
    const snap = JSON.stringify(this.deck);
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
    fs.writeFileSync(tmp, JSON.stringify(this.deck, null, 2), 'utf8');
    fs.renameSync(tmp, this.activeFile);
    if (notify) this.onChange({ revision: this.revision, changedUri, deck: this.deck });
  }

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

  // ==================== A. PRESENTATION MANAGEMENT ====================
  createPresentation({ name = 'Untitled Presentation', theme = 'ocean', author = '', description = '' } = {}) {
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
          theme: parsed.theme || 'ocean',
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
    this.deck = this.newDefaultDeck('Untitled presentation', 'ocean');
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

  getPresentationInfo() {
    return {
      deckId: this.deck.id,
      schemaVersion: this.deck.schemaVersion,
      revision: this.revision,
      name: this.deck.name,
      theme: this.deck.theme,
      transition: this.deck.tr || 'none',
      slideCount: this.deck.slides.length,
      sections: this.deck.sections || [],
      meta: this.deck.meta,
      dimensions: { width: 960, height: 540 },
      slides: this.deck.slides.map((s, i) => ({
        index: i,
        id: s.id,
        layoutId: s.layoutId || 'custom',
        title: (parseSlideObjects(s).fullText.split('\n')[0] || `Slide ${i + 1}`).slice(0, 80),
        hasNotes: !!(s.n && s.n.trim())
      }))
    };
  }

  importPresentation({ format = 'json', content, dataBase64, name = 'Imported Presentation' } = {}) {
    if (format === 'json' || format === 'slidebeta' || format === 'legacy') {
      const raw = typeof content === 'string' ? JSON.parse(content) : content;
      if (!raw || !Array.isArray(raw.slides)) throw new Error('Invalid SlideBeta JSON payload');
      this.persistActive(raw, true, 'presentation://current');
      return this.getPresentationInfo();
    }
    if (format === 'markdown') {
      const blocks = String(content || '').split(/^#\s+/m).filter(Boolean);
      const d = this.newDefaultDeck(name, 'ocean');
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
      const d = this.newDefaultDeck(name, 'ocean');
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
    if (format === 'svg' || format === 'image' || format === 'png') return this.exportSlideToImage({ slideIndex, format: format === 'png' ? 'svg' : format, includeBase64 });
    if (format === 'json') {
      const jsonStr = JSON.stringify(this.deck, null, 2);
      const id = 'exp_' + Date.now().toString(36);
      fs.writeFileSync(path.join(this.exportsDir, `${this.safeSlug(this.deck.name)}.slidebeta.json`), jsonStr, 'utf8');
      this.lastExport = { id, format: 'json', bytes: Buffer.byteLength(jsonStr), ts: new Date().toISOString(), status: 'completed' };
      return includeBase64 ? { ...this.lastExport, dataBase64: Buffer.from(jsonStr).toString('base64') } : this.lastExport;
    }
    throw new Error(`Unsupported export format: ${format}`);
  }

  // ==================== B. SLIDE MANAGEMENT ====================
  createSlide({ title = '', body = '', layout = 'title_content', notes = '', insertAt, background = '' } = {}) {
    const lay = SLIDE_LAYOUTS[layout] ? layout : 'title_content';
    const ph = SLIDE_LAYOUTS[lay].placeholders;
    let html = '';
    if (ph.t) {
      const [x, y, w, h] = ph.t;
      const tag = lay === 'title' ? 'h1' : 'h2';
      html += `<div class="fx" data-sfid="${uid('t')}" data-ph="t" data-nm="Title" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:${lay === 'title' ? 40 : 30}px;font-weight:700"><${tag} contenteditable="true">${escHtml(title || 'Slide Title')}</${tag}></div>`;
    }
    if (ph.b && (body || lay !== 'blank')) {
      const [x, y, w, h] = ph.b;
      const inner = body
        ? (body.includes('\n') ? `<ul contenteditable="true">${body.split('\n').map((l) => `<li>${escHtml(l.replace(/^[-*•]\s*/, ''))}</li>`).join('')}</ul>` : `<p contenteditable="true">${escHtml(body)}</p>`)
        : '<p contenteditable="true">Click to add content</p>';
      html += `<div class="fx" data-sfid="${uid('b')}" data-ph="b" data-nm="Content" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;font-size:19px">${inner}</div>`;
    }
    if (!html) html = '<div class="s"></div>';
    const slide = {
      id: `sl_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`,
      layoutId: lay,
      h: html,
      n: String(notes || '')
    };
    if (background) slide.bgColor = String(background);
    const idx = typeof insertAt === 'number' && insertAt >= 0 && insertAt <= this.deck.slides.length
      ? insertAt
      : this.deck.slides.length;
    this.deck.slides.splice(idx, 0, slide);
    this.persistActive(this.deck, true, `presentation://current/slides/${slide.id}`);
    return { index: idx, slideId: slide.id, layoutId: lay, slideCount: this.deck.slides.length };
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
    // Reassign object IDs inside copied HTML
    const blocks = extractBalancedFxBlocks(copy.h);
    let h = copy.h;
    for (let i = blocks.length - 1; i >= 0; i--) {
      const m = /data-sfid="([^"]*)"/.exec(blocks[i].openTag);
      if (m) {
        const nextOpen = blocks[i].openTag.replace(m[0], `data-sfid="${uid('el')}"`);
        h = h.slice(0, blocks[i].start) + nextOpen + h.slice(blocks[i].start + blocks[i].openTag.length);
      }
    }
    copy.h = h;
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
      background: s.bgColor || s.bg || null,
      transition: s.tr || null,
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

  updateSlide({ slideRef, title, notes, hidden, themeOverride, background }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    if (typeof notes === 'string') s.n = notes;
    if (typeof hidden === 'boolean') s.hide = hidden ? 1 : 0;
    if (typeof themeOverride === 'string') s.th = BUILTIN_THEMES[themeOverride] ? themeOverride : '';
    if (typeof background === 'string') s.bgColor = background;
    if (typeof title === 'string') {
      const parsed = parseSlideObjects(s);
      const tObj = parsed.objects.find((o) => o.kind === 'heading' || /title/i.test(o.name)) || parsed.objects[0];
      if (tObj) this.updateText({ slideRef: idx, objectId: tObj.id, text: title });
      else s.h = `<div class="fx" data-sfid="${uid('t')}" data-ph="t" style="left:60px;top:36px;width:840px;height:64px;font-size:32px;font-weight:700"><h2 contenteditable="true">${escHtml(title)}</h2></div>` + s.h;
    }
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return this.getSlide({ slideRef: idx });
  }

  changeSlideLayout({ slideRef, layout }) {
    if (!SLIDE_LAYOUTS[layout]) throw new Error(`Unknown layout "${layout}". Available: ${Object.keys(SLIDE_LAYOUTS).join(', ')}`);
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    s.layoutId = layout;
    const ph = SLIDE_LAYOUTS[layout].placeholders;
    const blocks = extractBalancedFxBlocks(s.h);
    if (ph.t && blocks[0]) {
      const updated = replaceElementById(s.h, parseSlideObjects(s).objects[0].id, (blk, attrs, st) => {
        st.left = ph.t[0] + 'px';
        st.top = ph.t[1] + 'px';
        st.width = ph.t[2] + 'px';
        st.height = ph.t[3] + 'px';
        return rebuildFxTag(attrs, st, blk.innerHtml);
      });
      if (updated) s.h = updated;
    }
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, layoutId: layout };
  }

  setSlideBackground({ slideRef, background, applyToAll = false }) {
    const bgVal = String(background || '').trim();
    if (!bgVal) throw new Error('background color or gradient string required');
    if (applyToAll) {
      this.deck.slides.forEach((s) => { s.bgColor = bgVal; });
      this.persistActive(this.deck, true, 'presentation://current/slides');
      return { updatedSlides: this.deck.slides.length, background: bgVal };
    }
    const idx = this.resolveSlideIndex(slideRef);
    this.deck.slides[idx].bgColor = bgVal;
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[idx].id}`);
    return { slideId: this.deck.slides[idx].id, background: bgVal };
  }

  addSlideSection({ title, startSlideIndex = 0 }) {
    const idx = this.resolveSlideIndex(startSlideIndex);
    const sec = { id: uid('sec'), title: String(title || 'New Section').slice(0, 64), startIndex: idx };
    this.deck.sections.push(sec);
    this.deck.sections.sort((a, b) => a.startIndex - b.startIndex);
    this.persistActive(this.deck, true, 'presentation://current/metadata');
    return sec;
  }

  getSlideSections() {
    return { sections: this.deck.sections || [] };
  }

  // ==================== C. TEXT MANAGEMENT ====================
  addTextBox({ slideRef, text, x = 80, y = 140, w = 680, h = 100, fontSize = 22, fontFamily = '', color = '', bold = false, italic = false, align = 'left', isHeading = false } = {}) {
    const idx = this.resolveSlideIndex(slideRef);
    const id = uid('txt');
    const style = [
      `left:${x}px`,
      `top:${y}px`,
      `width:${w}px`,
      `height:${h}px`,
      `font-size:${fontSize}px`,
      `text-align:${align}`,
      fontFamily ? `font-family:'${escHtml(fontFamily)}', sans-serif` : '',
      color ? `color:${escHtml(color)}` : '',
      bold ? 'font-weight:700' : '',
      italic ? 'font-style:italic' : ''
    ].filter(Boolean).join(';');
    const tag = isHeading ? 'h2' : 'p';
    const boxHtml = `<div class="fx" data-sfid="${id}" data-nm="${isHeading ? 'Heading' : 'Text Box'}" style="${style}"><${tag} contenteditable="true">${escHtml(text || '')}</${tag}></div>`;
    this.deck.slides[idx].h += boxHtml;
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[idx].id}`);
    return { slideId: this.deck.slides[idx].id, objectId: id, type: 'text', text };
  }

  updateText({ slideRef, objectId, text }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      const tag = /<h1\b/i.test(blk.innerHtml) ? 'h1' : /<h2\b/i.test(blk.innerHtml) ? 'h2' : 'p';
      return rebuildFxTag(attrs, st, `<${tag} contenteditable="true">${escHtml(text || '')}</${tag}>`);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, text };
  }

  deleteText({ slideRef, objectId }) {
    return this.deleteObject({ slideRef, objectId });
  }

  formatText({ slideRef, objectId, bold, italic, underline, strikethrough, fontFamily, fontSize, color, highlight, align, lineHeight, letterSpacing }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      if (typeof bold === 'boolean') st['font-weight'] = bold ? '700' : '400';
      if (typeof italic === 'boolean') st['font-style'] = italic ? 'italic' : 'normal';
      if (underline || strikethrough) {
        const parts = [];
        if (underline) parts.push('underline');
        if (strikethrough) parts.push('line-through');
        st['text-decoration'] = parts.join(' ') || 'none';
      }
      if (fontFamily) st['font-family'] = `'${fontFamily}', sans-serif`;
      if (fontSize) st['font-size'] = `${fontSize}px`;
      if (color) st.color = color;
      if (highlight) st['background-color'] = highlight;
      if (align) st['text-align'] = align;
      if (lineHeight) st['line-height'] = String(lineHeight);
      if (letterSpacing) st['letter-spacing'] = String(letterSpacing);
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, formatted: true };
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
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      st['line-height'] = String(lineHeight);
      st['margin-bottom'] = `${marginBottomPx}px`;
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, lineHeight, marginBottomPx };
  }

  addHyperlink({ slideRef, objectId, url, label }) {
    const safe = sanitizeSafeUrl(url, false);
    if (!safe) throw new Error('Invalid or unsafe URL for hyperlink (must be https://, http://, mailto:, or #slide-N)');
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      const linkTxt = escHtml(label || stripTags(blk.innerHtml) || safe);
      return rebuildFxTag(attrs, st, `<a href="${escHtml(safe)}" target="_blank" rel="noopener noreferrer" style="color:inherit;text-decoration:underline">${linkTxt}</a>`);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, url: safe };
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
  addShape({ slideRef, shapeType = 'rect', x = 200, y = 160, w = 240, h = 140, fill = '#2d5bff', stroke = '', text = '', radius = 14 } = {}) {
    const idx = this.resolveSlideIndex(slideRef);
    const id = uid('shp');
    const br = shapeType === 'circle' || shapeType === 'ellipse' ? '50%' : `${radius}px`;
    const style = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${fill};border-radius:${br};padding:14px;${stroke ? `border:2px solid ${stroke};` : ''}`;
    const html = `<div class="fx ed" data-sfid="${id}" data-sfr-shape="${escHtml(shapeType)}" data-nm="${escHtml(shapeType)}" style="${style}">${text ? `<p contenteditable="true" style="margin:0">${escHtml(text)}</p>` : ''}</div>`;
    this.deck.slides[idx].h += html;
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[idx].id}`);
    return { slideId: this.deck.slides[idx].id, objectId: id, shapeType };
  }

  updateShape({ slideRef, objectId, fill, stroke, radius, text }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      if (fill) st.background = fill;
      if (stroke) st.border = `2px solid ${stroke}`;
      if (radius != null) st['border-radius'] = `${radius}px`;
      const inner = typeof text === 'string' ? `<p contenteditable="true" style="margin:0">${escHtml(text)}</p>` : blk.innerHtml;
      return rebuildFxTag(attrs, st, inner);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, updated: true };
  }

  deleteObject({ slideRef, objectId }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, () => null);
    if (next === null) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { deletedObjectId: objectId, slideId: s.id };
  }

  moveObject({ slideRef, objectId, x, y }) {
    return this.resizeObject({ slideRef, objectId, x, y });
  }

  resizeObject({ slideRef, objectId, x, y, w, h }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      if (attrs['data-lock'] === '1') throw new Error(`Object "${objectId}" is locked; unlock before moving/resizing`);
      if (x != null) st.left = `${x}px`;
      if (y != null) st.top = `${y}px`;
      if (w != null) st.width = `${Math.max(20, w)}px`;
      if (h != null) st.height = `${Math.max(20, h)}px`;
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, x, y, w, h };
  }

  rotateObject({ slideRef, objectId, degrees }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const deg = ((Number(degrees) % 360) + 360) % 360;
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      const cleanTf = String(st.transform || '').replace(/rotate\([^)]*\)/g, '').trim();
      st.transform = `${cleanTf} rotate(${deg}deg)`.trim();
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, rotation: deg };
  }

  duplicateObject({ slideRef, objectId, offsetX = 24, offsetY = 24 }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const blocks = extractBalancedFxBlocks(s.h);
    const hit = blocks.find((b, i) => (new RegExp(`data-sfid="${objectId}"`).test(b.openTag)) || (`el_${i + 1}` === objectId));
    if (!hit) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    const newId = uid('dup');
    const obj = parseSlideObjects(s).objects.find((o) => o.id === objectId);
    const cloneHtml = hit.outerHtml
      .replace(/data-sfid="[^"]*"/, `data-sfid="${newId}"`)
      .replace(/left:\s*[\d.-]+px/, `left:${Math.round((obj?.x || 60) + offsetX)}px`)
      .replace(/top:\s*[\d.-]+px/, `top:${Math.round((obj?.y || 60) + offsetY)}px`);
    s.h += cloneHtml;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, newObjectId: newId };
  }

  groupObjects({ slideRef, objectIds }) {
    if (!Array.isArray(objectIds) || objectIds.length < 2) throw new Error('At least 2 objectIds required to group');
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const groupId = uid('grp');
    objectIds.forEach((oid) => {
      const next = replaceElementById(s.h, oid, (blk, attrs, st) => {
        attrs['data-group-id'] = groupId;
        attrs['data-sf-group'] = '1';
        return rebuildFxTag(attrs, st, blk.innerHtml);
      });
      if (next) s.h = next;
    });
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, groupId, members: objectIds };
  }

  ungroupObjects({ slideRef, groupId, objectIds }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const objs = parseSlideObjects(s).objects;
    const targets = Array.isArray(objectIds) && objectIds.length
      ? objectIds
      : objs.filter((o) => o.groupId === groupId).map((o) => o.id);
    targets.forEach((oid) => {
      const next = replaceElementById(s.h, oid, (blk, attrs, st) => {
        delete attrs['data-group-id'];
        delete attrs['data-sf-group'];
        return rebuildFxTag(attrs, st, blk.innerHtml);
      });
      if (next) s.h = next;
    });
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, ungroupedCount: targets.length };
  }

  alignObjects({ slideRef, objectIds, alignment = 'left' }) {
    const idx = this.resolveSlideIndex(slideRef);
    const sl = this.getSlide({ slideRef: idx });
    const targets = sl.objects.filter((o) => !objectIds || objectIds.includes(o.id));
    if (!targets.length) throw new Error('No matching objects found');
    const minX = Math.min(...targets.map((o) => o.x));
    const maxR = Math.max(...targets.map((o) => o.x + o.w));
    const midX = (minX + maxR) / 2;
    const minY = Math.min(...targets.map((o) => o.y));
    const maxB = Math.max(...targets.map((o) => o.y + o.h));
    const midY = (minY + maxB) / 2;

    targets.forEach((o) => {
      if (alignment === 'left') this.moveObject({ slideRef: idx, objectId: o.id, x: Math.round(minX) });
      else if (alignment === 'center') this.moveObject({ slideRef: idx, objectId: o.id, x: Math.round(midX - o.w / 2) });
      else if (alignment === 'right') this.moveObject({ slideRef: idx, objectId: o.id, x: Math.round(maxR - o.w) });
      else if (alignment === 'top') this.moveObject({ slideRef: idx, objectId: o.id, y: Math.round(minY) });
      else if (alignment === 'middle') this.moveObject({ slideRef: idx, objectId: o.id, y: Math.round(midY - o.h / 2) });
      else if (alignment === 'bottom') this.moveObject({ slideRef: idx, objectId: o.id, y: Math.round(maxB - o.h) });
    });
    return { slideId: sl.id, alignedCount: targets.length, alignment };
  }

  distributeObjects({ slideRef, objectIds, axis = 'horizontal' }) {
    const idx = this.resolveSlideIndex(slideRef);
    const sl = this.getSlide({ slideRef: idx });
    const targets = sl.objects.filter((o) => !objectIds || objectIds.includes(o.id));
    if (targets.length < 3) throw new Error('Need at least 3 objects to distribute spacing');
    if (axis === 'horizontal') {
      targets.sort((a, b) => a.x - b.x);
      const start = targets[0].x;
      const span = targets[targets.length - 1].x - start;
      const step = span / (targets.length - 1);
      targets.forEach((o, i) => this.moveObject({ slideRef: idx, objectId: o.id, x: Math.round(start + i * step) }));
    } else {
      targets.sort((a, b) => a.y - b.y);
      const start = targets[0].y;
      const span = targets[targets.length - 1].y - start;
      const step = span / (targets.length - 1);
      targets.forEach((o, i) => this.moveObject({ slideRef: idx, objectId: o.id, y: Math.round(start + i * step) }));
    }
    return { slideId: sl.id, distributedCount: targets.length, axis };
  }

  reorderObjects({ slideRef, objectId, zIndex }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      st['z-index'] = String(zIndex);
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, zIndex };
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

  setObjectLock(slideRef, objectId, locked) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      if (locked) attrs['data-lock'] = '1';
      else delete attrs['data-lock'];
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Object "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, locked };
  }

  // ==================== E. IMAGE MANAGEMENT ====================
  insertImage({ slideRef, src, alt = 'Image', x = 240, y = 130, w = 360, h = 240 } = {}) {
    const safe = sanitizeSafeUrl(src, true);
    if (!safe) throw new Error('Unsafe or unsupported image URL (must be https://, http://, or base64 data:image/*)');
    const idx = this.resolveSlideIndex(slideRef);
    const id = uid('img');
    const html = `<div class="fx" data-sfid="${id}" data-nm="${escHtml(alt)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:0;overflow:hidden"><img src="${escHtml(safe)}" alt="${escHtml(alt)}" style="width:100%;height:100%;object-fit:contain;display:block"></div>`;
    this.deck.slides[idx].h += html;
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[idx].id}`);
    return { slideId: this.deck.slides[idx].id, objectId: id, alt };
  }

  replaceImage({ slideRef, objectId, src, alt }) {
    const safe = sanitizeSafeUrl(src, true);
    if (!safe) throw new Error('Unsafe or unsupported image URL');
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      const inner = `<img src="${escHtml(safe)}" alt="${escHtml(alt || attrs['data-nm'] || 'Image')}" style="width:100%;height:100%;object-fit:contain;display:block">`;
      if (alt) attrs['data-nm'] = alt;
      return rebuildFxTag(attrs, st, inner);
    });
    if (!next) throw new Error(`Image object "${objectId}" not found`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, replaced: true };
  }

  cropImage({ slideRef, objectId, top = 0, right = 0, bottom = 0, left = 0 }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const crop = { top, right, bottom, left };
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      attrs['data-crop'] = JSON.stringify(crop);
      st['clip-path'] = `inset(${top}% ${right}% ${bottom}% ${left}%)`;
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Image object "${objectId}" not found`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, crop };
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
  createTable({ slideRef, rows = [['Metric', 'Value'], ['Revenue', '$1.2M'], ['Growth', '+24%']], x = 80, y = 130, w = 780, h = 240, tableStyle = 'ac' } = {}) {
    const idx = this.resolveSlideIndex(slideRef);
    const id = uid('tbl');
    const html = `<div class="fx" data-sfid="${id}" data-t6s="${escHtml(tableStyle)}" data-nm="Table" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${buildTableHtml(rows, tableStyle)}</div>`;
    this.deck.slides[idx].h += html;
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[idx].id}`);
    return { slideId: this.deck.slides[idx].id, objectId: id, rowCount: rows.length, colCount: rows[0]?.length || 0 };
  }

  updateTable({ slideRef, objectId, rows, tableStyle }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      const styleCode = tableStyle || attrs['data-t6s'] || 'ac';
      attrs['data-t6s'] = styleCode;
      return rebuildFxTag(attrs, st, buildTableHtml(rows, styleCode));
    });
    if (!next) throw new Error(`Table "${objectId}" not found`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, rowCount: rows.length };
  }

  mutateTable(slideRef, objectId, fn) {
    const idx = this.resolveSlideIndex(slideRef);
    const sl = this.getSlide({ slideRef: idx });
    const tbl = sl.objects.find((o) => o.id === objectId && o.type === 'table');
    if (!tbl) throw new Error(`Table "${objectId}" not found on slide ${idx}`);
    const nextRows = tbl.rows.map((r) => r.slice());
    fn(nextRows);
    return this.updateTable({ slideRef: idx, objectId, rows: nextRows, tableStyle: tbl.tableStyle });
  }

  addTableRow({ slideRef, objectId, values = [], atIndex }) {
    return this.mutateTable(slideRef, objectId, (rows) => {
      const cols = Math.max(1, rows[0]?.length || values.length || 2);
      const row = Array.from({ length: cols }, (_, i) => String(values[i] ?? ''));
      if (typeof atIndex === 'number' && atIndex >= 0 && atIndex <= rows.length) rows.splice(atIndex, 0, row);
      else rows.push(row);
    });
  }

  deleteTableRow({ slideRef, objectId, rowIndex }) {
    return this.mutateTable(slideRef, objectId, (rows) => {
      if (rows.length <= 1) throw new Error('Cannot delete the last remaining row');
      if (rowIndex < 0 || rowIndex >= rows.length) throw new Error('Row index out of bounds');
      rows.splice(rowIndex, 1);
    });
  }

  addTableColumn({ slideRef, objectId, header = 'Column', values = [] }) {
    return this.mutateTable(slideRef, objectId, (rows) => {
      rows.forEach((r, i) => r.push(i === 0 ? String(header) : String(values[i - 1] ?? '')));
    });
  }

  deleteTableColumn({ slideRef, objectId, colIndex }) {
    return this.mutateTable(slideRef, objectId, (rows) => {
      if ((rows[0]?.length || 0) <= 1) throw new Error('Cannot delete the last remaining column');
      rows.forEach((r) => { if (colIndex >= 0 && colIndex < r.length) r.splice(colIndex, 1); });
    });
  }

  mergeTableCells({ slideRef, objectId, startRow = 0, startCol = 0, endRow = 0, endCol = 1 }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      attrs['data-merged'] = `${startRow},${startCol}:${endRow},${endCol}`;
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Table "${objectId}" not found`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, merged: { startRow, startCol, endRow, endCol } };
  }

  updateCell({ slideRef, objectId, rowIndex, colIndex, value }) {
    return this.mutateTable(slideRef, objectId, (rows) => {
      if (!rows[rowIndex] || colIndex < 0 || colIndex >= rows[rowIndex].length) throw new Error('Cell coordinates out of bounds');
      rows[rowIndex][colIndex] = String(value ?? '');
    });
  }

  formatTable({ slideRef, objectId, tableStyle = 'ac', borderColor = '', headerBg = '' }) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      attrs['data-t6s'] = tableStyle;
      if (borderColor) st['border-color'] = borderColor;
      if (headerBg) attrs['data-header-bg'] = headerBg;
      return rebuildFxTag(attrs, st, blk.innerHtml);
    });
    if (!next) throw new Error(`Table "${objectId}" not found`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId, tableStyle };
  }

  // ==================== G. CHART ENGINE ====================
  createChart({ slideRef, chartType = 'bar', title = 'Chart', labels = ['Q1', 'Q2', 'Q3', 'Q4'], values = [25, 48, 72, 95], series2 = null, seriesNames = ['Series 1', 'Series 2'], numberFormat = '', trendline = '', yLog = false, errorBars = '', x = 140, y = 110, w = 680, h = 360 } = {}) {
    if (!Array.isArray(labels) || !Array.isArray(values) || !values.length) {
      throw new Error('Chart requires non-empty labels and numeric values arrays');
    }
    const idx = this.resolveSlideIndex(slideRef);
    const id = uid('ch');
    const obj = { chartType, title, labels, values, series2, seriesNames, numberFormat, trendline, yLog, errorBars };
    const attrs = [
      `class="fx chart"`,
      `data-sfid="${id}"`,
      `data-ct="${escHtml(chartType)}"`,
      `data-tt="${escHtml(title)}"`,
      `data-l="${escHtml(labels.join('|'))}"`,
      `data-v="${escHtml(values.join('|'))}"`,
      series2 ? `data-s2="${escHtml(series2.join('|'))}"` : '',
      seriesNames ? `data-sn="${escHtml(seriesNames.join('|'))}"` : '',
      numberFormat ? `data-fmt="${escHtml(numberFormat)}"` : '',
      trendline ? `data-trend="${escHtml(trendline)}"` : '',
      yLog ? `data-ylog="1"` : '',
      errorBars ? `data-err="${escHtml(errorBars)}"` : '',
      `data-nm="${escHtml(title || 'Chart')}"`,
      `style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"`
    ].filter(Boolean).join(' ');
    this.deck.slides[idx].h += `<div ${attrs}>${buildChartSvgHtml(obj)}</div>`;
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[idx].id}`);
    return { slideId: this.deck.slides[idx].id, objectId: id, chartType, title, pointCount: values.length };
  }

  mutateChart(slideRef, objectId, patchFn) {
    const idx = this.resolveSlideIndex(slideRef);
    const s = this.deck.slides[idx];
    const next = replaceElementById(s.h, objectId, (blk, attrs, st) => {
      if (!attrs['data-ct'] && !/\bchart\b/.test(attrs.class || '')) throw new Error(`Object "${objectId}" is not a chart`);
      const obj = {
        chartType: attrs['data-ct'] || 'bar',
        title: attrs['data-tt'] || '',
        labels: (attrs['data-l'] || 'A|B').split('|'),
        values: (attrs['data-v'] || '10|20').split('|').map((v) => Number(v) || 0),
        series2: attrs['data-s2'] ? attrs['data-s2'].split('|').map((v) => Number(v) || 0) : null,
        seriesNames: attrs['data-sn'] ? attrs['data-sn'].split('|') : ['Series 1', 'Series 2'],
        numberFormat: attrs['data-fmt'] || '',
        trendline: attrs['data-trend'] || '',
        yLog: attrs['data-ylog'] === '1',
        errorBars: attrs['data-err'] || ''
      };
      patchFn(obj, attrs, st);
      attrs['data-ct'] = obj.chartType;
      attrs['data-tt'] = obj.title;
      attrs['data-l'] = obj.labels.join('|');
      attrs['data-v'] = obj.values.join('|');
      if (obj.series2) attrs['data-s2'] = obj.series2.join('|');
      if (obj.numberFormat) attrs['data-fmt'] = obj.numberFormat;
      if (obj.trendline) attrs['data-trend'] = obj.trendline;
      if (obj.yLog) attrs['data-ylog'] = '1'; else delete attrs['data-ylog'];
      return rebuildFxTag(attrs, st, buildChartSvgHtml(obj));
    });
    if (!next) throw new Error(`Chart "${objectId}" not found on slide ${idx}`);
    s.h = next;
    this.persistActive(this.deck, true, `presentation://current/slides/${s.id}`);
    return { slideId: s.id, objectId };
  }

  updateChart({ slideRef, objectId, title, chartType, labels, values, series2, numberFormat, trendline, yLog }) {
    return this.mutateChart(slideRef, objectId, (o) => {
      if (title != null) o.title = title;
      if (chartType) o.chartType = chartType;
      if (labels) o.labels = labels;
      if (values) o.values = values;
      if (series2 !== undefined) o.series2 = series2;
      if (numberFormat != null) o.numberFormat = numberFormat;
      if (trendline != null) o.trendline = trendline;
      if (typeof yLog === 'boolean') o.yLog = yLog;
    });
  }

  deleteChart({ slideRef, objectId }) {
    return this.deleteObject({ slideRef, objectId });
  }

  updateChartData({ slideRef, objectId, labels, values, series2 }) {
    return this.updateChart({ slideRef, objectId, labels, values, series2 });
  }

  changeChartType({ slideRef, objectId, chartType }) {
    return this.updateChart({ slideRef, objectId, chartType });
  }

  formatChart({ slideRef, objectId, title, numberFormat, trendline, yLog }) {
    return this.updateChart({ slideRef, objectId, title, numberFormat, trendline, yLog });
  }

  getChartData({ slideRef, objectId }) {
    const sl = this.getSlide({ slideRef });
    const ch = sl.objects.find((o) => o.id === objectId && o.type === 'chart');
    if (!ch) throw new Error(`Chart "${objectId}" not found on slide ${sl.index}`);
    return ch;
  }

  // ==================== H. DESIGN & THEMES ====================
  listThemes() {
    const builtIn = Object.entries(BUILTIN_THEMES).map(([id, t]) => ({ id, ...t, builtIn: true }));
    const custom = Object.entries(this.deck.customThemes || {}).map(([id, t]) => ({ id, ...t, builtIn: false }));
    return { activeTheme: this.deck.theme, overrides: this.deck.themeOverrides || {}, themes: [...builtIn, ...custom] };
  }

  applyTheme({ themeId }) {
    if (!BUILTIN_THEMES[themeId] && !(this.deck.customThemes && this.deck.customThemes[themeId])) {
      throw new Error(`Unknown theme "${themeId}"`);
    }
    this.deck.theme = themeId;
    this.persistActive(this.deck, true, 'presentation://current/theme');
    return { appliedTheme: themeId };
  }

  createTheme({ id, name, bg, fg, ac, ac2 }) {
    const themeId = this.safeSlug(id || name);
    this.deck.customThemes[themeId] = { name: name || themeId, bg: bg || '#0f172a', fg: fg || '#f8fafc', ac: ac || '#38bdf8', ac2: ac2 || '#a78bfa' };
    this.persistActive(this.deck, true, 'presentation://current/theme');
    return { themeId, theme: this.deck.customThemes[themeId] };
  }

  updateTheme({ themeId, name, bg, fg, ac, ac2 }) {
    const target = this.deck.customThemes[themeId] || { ...(BUILTIN_THEMES[themeId] || BUILTIN_THEMES.ocean) };
    if (name) target.name = name;
    if (bg) target.bg = bg;
    if (fg) target.fg = fg;
    if (ac) target.ac = ac;
    if (ac2) target.ac2 = ac2;
    this.deck.customThemes[themeId] = target;
    this.persistActive(this.deck, true, 'presentation://current/theme');
    return { themeId, theme: target };
  }

  setThemeColors({ ac, ac2, fg, bg }) {
    this.deck.themeOverrides = { ...(this.deck.themeOverrides || {}), ...(ac ? { ac } : {}), ...(ac2 ? { ac2 } : {}), ...(fg ? { fg } : {}), ...(bg ? { bg } : {}) };
    this.persistActive(this.deck, true, 'presentation://current/theme');
    return { theme: this.deck.theme, overrides: this.deck.themeOverrides };
  }

  setThemeFonts({ headingFont = 'Georgia', bodyFont = 'Trebuchet MS' }) {
    this.deck.themeOverrides = { ...(this.deck.themeOverrides || {}), headingFont, bodyFont };
    this.persistActive(this.deck, true, 'presentation://current/theme');
    return { headingFont, bodyFont };
  }

  getSlideLayouts() {
    return { layouts: Object.entries(SLIDE_LAYOUTS).map(([id, v]) => ({ id, ...v })) };
  }

  applySlideLayout({ slideRef, layout }) {
    return this.changeSlideLayout({ slideRef, layout });
  }

  // ==================== I. ANIMATIONS & TRANSITIONS ====================
  addAnimation({ slideRef, objectId, effect = 'fd', trigger = 'click', delay = 0, duration = 0.6, repeat = '1' } = {}) {
    if (!ANIMATION_EFFECTS[effect]) {
      throw new Error(`Unsupported animation effect "${effect}". Supported: ${Object.keys(ANIMATION_EFFECTS).join(', ')}`);
    }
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

  reorderAnimations({ slideRef, objectOrder }) {
    const idx = this.resolveSlideIndex(slideRef);
    const sl = this.getSlide({ slideRef: idx });
    const animated = sl.objects.filter((o) => o.animation);
    (objectOrder || []).forEach((oid, stepIdx) => {
      const hit = animated.find((o) => o.id === oid);
      if (hit) this.setAnimationTiming({ slideRef: idx, objectId: oid, delay: Number((stepIdx * 0.4).toFixed(2)) });
    });
    return this.getAnimationSequence({ slideRef: idx });
  }

  setAnimationTiming({ slideRef, objectId, trigger, delay, duration, repeat }) {
    return this.updateAnimation({ slideRef, objectId, trigger, delay, duration, repeat });
  }

  addTransition({ slideRef, transition = 'fd', duration = 0.55, applyToAll = false } = {}) {
    if (!TRANSITION_EFFECTS[transition]) {
      throw new Error(`Unsupported transition "${transition}". Supported: ${Object.keys(TRANSITION_EFFECTS).join(', ')}`);
    }
    if (applyToAll) {
      this.deck.tr = transition === 'none' ? '' : transition;
      this.deck.slides.forEach((s) => { s.tr = this.deck.tr; s.trDur = duration; });
      this.persistActive(this.deck, true, 'presentation://current/slides');
      return { appliedToAll: true, transition, duration };
    }
    const idx = this.resolveSlideIndex(slideRef);
    this.deck.slides[idx].tr = transition === 'none' ? '' : transition;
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
    this.lastExport = { id, format: 'pptx', fileName: outName, bytes: buf.length, slideCount: this.deck.slides.length, ts: new Date().toISOString(), status: 'completed' };
    return includeBase64 ? { ...this.lastExport, dataBase64: buf.toString('base64') } : this.lastExport;
  }

  exportToPdf({ includeBase64 = false, fileName } = {}) {
    const parsedSlides = this.deck.slides.map((s) => parseSlideObjects(s));
    const buf = buildPdfBuffer(this.deck, parsedSlides);
    const outName = this.safeSlug(fileName || this.deck.name || 'presentation') + '.pdf';
    fs.writeFileSync(path.join(this.exportsDir, outName), buf);
    const id = 'exp_' + Date.now().toString(36);
    this.lastExport = { id, format: 'pdf', fileName: outName, bytes: buf.length, slideCount: this.deck.slides.length, ts: new Date().toISOString(), status: 'completed' };
    return includeBase64 ? { ...this.lastExport, dataBase64: buf.toString('base64') } : this.lastExport;
  }

  exportSlideToImage({ slideRef = 0, format = 'svg', includeBase64 = false } = {}) {
    const idx = this.resolveSlideIndex(slideRef);
    const rawSlide = this.deck.slides[idx];
    const parsed = parseSlideObjects(rawSlide);
    const svg = buildSlideSvgString(rawSlide, parsed, this.deck.theme);
    const outName = `${this.safeSlug(this.deck.name)}_slide_${idx + 1}.svg`;
    fs.writeFileSync(path.join(this.exportsDir, outName), svg, 'utf8');
    const id = 'exp_' + Date.now().toString(36);
    this.lastExport = { id, format: 'svg', fileName: outName, slideIndex: idx, bytes: Buffer.byteLength(svg), ts: new Date().toISOString(), status: 'completed' };
    return includeBase64
      ? { ...this.lastExport, svg, dataBase64: Buffer.from(svg).toString('base64') }
      : { ...this.lastExport, svgPreview: svg.slice(0, 240) };
  }

  validatePresentation() {
    const issues = [];
    this.deck.slides.forEach((s, i) => {
      const parsed = parseSlideObjects(s);
      if (!parsed.objects.length && !parsed.fullText) {
        issues.push({ slideIndex: i, slideId: s.id, severity: 'warning', code: 'EMPTY_SLIDE', message: `Slide ${i + 1} has no visible content` });
      }
      parsed.objects.forEach((o) => {
        if (o.x < 0 || o.y < 0 || o.x + o.w > 980 || o.y + o.h > 560) {
          issues.push({ slideIndex: i, slideId: s.id, objectId: o.id, severity: 'warning', code: 'OUT_OF_BOUNDS', message: `Object "${o.name}" extends past 960x540 bounds` });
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
    let missingNotes = 0, denseSlides = 0, missingTitles = 0, totalWords = 0;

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
      const firstLine = (text.split('\n')[0] || '').trim();
      if (!firstLine) {
        missingTitles++;
        checks.push({ slideIndex: i, slideId: s.id, severity: 'warning', code: 'MISSING_TITLE', message: `Slide ${i + 1} has no heading/title.` });
      }
    });

    score -= val.errorCount * 20;
    score -= val.warningCount * 5;
    score -= Math.min(20, missingNotes * 2);
    score -= denseSlides * 6;
    score -= missingTitles * 5;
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
    const srcIdx = this.resolveSlideIndex(sourceSlideRef);
    const dstIdx = this.resolveSlideIndex(targetSlideRef);
    const srcSlide = this.deck.slides[srcIdx];
    const blocks = extractBalancedFxBlocks(srcSlide.h || '');
    const idNeedle = `data-sfid="${objectId}"`;
    const hit = blocks.find((b) => b.openTag && b.openTag.includes(idNeedle));
    if (!hit) throw new Error(`Object "${objectId}" not found on slide ${srcIdx}`);
    const newId = uid('el');
    let cloned = hit.outerHtml.replace(idNeedle, `data-sfid="${newId}"`);
    cloned = cloned.replace(/left:\s*([-\d.]+)px/i, (_, v) => `left:${Math.round(parseFloat(v) + dx)}px`);
    cloned = cloned.replace(/top:\s*([-\d.]+)px/i, (_, v) => `top:${Math.round(parseFloat(v) + dy)}px`);
    this.deck.slides[dstIdx].h = (this.deck.slides[dstIdx].h || '') + cloned;
    this.persistActive(this.deck, true, `presentation://current/slides/${this.deck.slides[dstIdx].id}`);
    return { cloned: true, newObjectId: newId, targetSlideIndex: dstIdx, targetSlideId: this.deck.slides[dstIdx].id };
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
