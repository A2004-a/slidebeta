/* The link between agents and the SlideBeta window that is open on screen.
   Commands go to the editor as server-sent events; the editor posts each answer back.
   The deck itself is pulled only when an agent needs it, and only changed slides travel, so typing in the editor costs nothing. */
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';

export const NOT_CONNECTED = 'No SlideBeta window is connected. Call open_editor to open one, or in SlideBeta choose Agents and turn the connection on.';

export class EditorLink {
  constructor({ service }) {
    this.service = service;
    this.editors = new Map(); // id -> { id, res, app, title, seen, held }
    this.waiting = new Map(); // callId -> { resolve, reject, timer, editor }
    this.syncing = null;
    this.beat = setInterval(() => this.editors.forEach((e) => { try { e.res.write(': keep-alive\n\n'); } catch { this.drop(e); } }), 20_000);
    this.beat.unref();
  }

  attach(res, { id, app = 'browser', title = '' }) {
    const old = this.editors.get(id);
    if (old) { try { old.res.end(); } catch { /* already gone */ } }
    const ed = { id, res, app, title, seen: Date.now(), held: null };
    this.editors.set(id, ed);
    res.on('close', () => { if (this.editors.get(id) === ed) this.drop(ed); });
    return ed;
  }

  drop(ed) {
    this.editors.delete(ed.id);
    for (const [callId, w] of this.waiting) {
      if (w.editor === ed) { clearTimeout(w.timer); this.waiting.delete(callId); w.reject(new Error('The SlideBeta window closed before it answered')); }
    }
  }

  /* the window the person used last is the one agents work in */
  get active() {
    let best = null;
    for (const e of this.editors.values()) if (!best || e.seen > best.seen) best = e;
    return best;
  }

  touch(id, title) { const e = this.editors.get(id); if (e) { e.seen = Date.now(); if (title != null) e.title = String(title).slice(0, 120); } return !!e; }

  send(ed, event, data) { ed.res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); }

  call(method, params = {}, timeoutMs = 15_000, client = '') {
    const ed = this.active;
    if (!ed) return Promise.reject(new Error(NOT_CONNECTED));
    const callId = randomUUID();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.waiting.delete(callId); reject(new Error(`SlideBeta did not answer "${method}" within ${Math.round(timeoutMs / 1000)}s`)); }, timeoutMs);
      this.waiting.set(callId, { resolve, reject, timer, editor: ed });
      try { this.send(ed, 'editor_call', { callId, method, params, client }); } catch (err) { clearTimeout(timer); this.waiting.delete(callId); reject(err); }
    });
  }

  settle({ callId, ok, result, error }) {
    const w = this.waiting.get(callId);
    if (!w) return false;
    clearTimeout(w.timer);
    this.waiting.delete(callId);
    if (ok) w.resolve(result); else w.reject(new Error(error || 'The editor could not do that'));
    return true;
  }

  /* Brings the server's copy up to date with what is on screen. Never blocks a tool for long. */
  async sync() {
    if (!this.active) return { connected: false };
    if (!this.syncing) this.syncing = this.pull().finally(() => { this.syncing = null; });
    return this.syncing;
  }

  async pull() {
    const ed = this.active;
    let r;
    try { r = await this.call('flush', { full: !ed.held }, 8000); } catch (err) { return { connected: true, stale: true, error: err.message }; }
    if (r && !r.clean) {
      let deck = merge(r.deck, ed.held);
      if (!deck) { r = await this.call('flush', { full: true }, 8000); deck = merge(r.deck, null); }
      if (deck) { this.service.persistActive(deck, true, 'edited in SlideBeta', !!r.echo); this.hold(ed); }
    }
    return { connected: true, revision: this.service.revision };
  }

  hold(ed) { ed.held = new Map(this.service.deck.slides.map((s) => [s.id, JSON.stringify(s)])); }

  /* Shows the server's deck in the open window. */
  publish(info = {}) {
    const ed = this.active;
    if (!ed) return false;
    const held = ed.held || new Map(), deck = this.service.deck;
    const slides = deck.slides.map((s) => (held.get(s.id) === JSON.stringify(s) ? { id: s.id, same: 1 } : s));
    this.send(ed, 'deck_updated', { revision: this.service.revision, toolName: info.toolName || '', client: info.client || '', deck: { ...deck, slides } });
    this.hold(ed);
    return true;
  }

  status() {
    return { connected: this.editors.size > 0, windows: [...this.editors.values()].map((e) => ({ app: e.app, title: e.title, active: e === this.active })) };
  }
}

function merge(deck, held) {
  if (!deck || !Array.isArray(deck.slides)) return null;
  const slides = [];
  for (const s of deck.slides) {
    if (!s.same) { slides.push(s); continue; }
    if (!held || !held.has(s.id)) return null;
    slides.push(JSON.parse(held.get(s.id)));
  }
  return { ...deck, slides };
}

/* Used by an agent's stdio process when another SlideBeta process already holds the connection to the window. */
export class RemoteLink {
  constructor(infoPath) { this.infoPath = infoPath; }

  info() { try { return JSON.parse(fs.readFileSync(this.infoPath, 'utf8')); } catch { return null; } }

  request(op, body = {}, timeoutMs = 20_000) {
    const d = this.info();
    if (!d || !d.port || !d.internalSecret) return Promise.reject(new Error(NOT_CONNECTED));
    const data = JSON.stringify({ op, ...body });
    return new Promise((resolve, reject) => {
      const req = http.request({ host: '127.0.0.1', port: d.port, path: '/api/mcp/internal/editor', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data), 'X-Internal-Secret': d.internalSecret } }, (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          try {
            const r = JSON.parse(Buffer.concat(chunks).toString('utf8'));
            if (res.statusCode === 200) resolve(r.result); else reject(new Error(r.message || r.error || `HTTP ${res.statusCode}`));
          } catch (err) { reject(err); }
        });
      });
      req.on('error', reject);
      req.setTimeout(timeoutMs + 2000, () => req.destroy(new Error('SlideBeta did not answer in time')));
      req.end(data);
    });
  }

  call(method, params = {}, timeoutMs = 15_000, client = '') { return this.request('call', { method, params, timeoutMs, client }, timeoutMs); }
  sync() { return this.request('sync', {}, 18_000).catch(() => ({ connected: false })); }
  publish(info = {}) { return this.request('publish', { info }, 5000).catch(() => false); }
  status() { return this.request('status', {}, 2000); }
}
