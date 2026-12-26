/* Tools for the SlideBeta window on screen, for files on disk, and for the deck as JSON. */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { deckJson } from '../live/json.js';
import { buildChartSvgHtml, escHtml } from '../services/slide-dom.js';

const slideRef = z.union([z.number().int().min(0), z.string().min(1)]).describe('0-based slide index or slide_id');
const confirm = z.boolean().optional().describe('Answer Yes to any "are you sure" question SlideBeta asks');
const jsonArg = z.union([z.record(z.any()), z.array(z.any()), z.string()]);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const chartHtml = (type, labels, values, title) =>
  `<div class="chart" data-ct="${type}" data-l="${escHtml(labels.join('|'))}" data-v="${values.join('|')}"${title ? ` data-tt="${escHtml(title)}"` : ''} style="width:100%;height:100%">${buildChartSvgHtml({ chartType: type, labels, values, title })}</div>`;

function readJson(input) {
  if (typeof input !== 'string') return input;
  const r = deckJson.parse(input);
  if (!r.ok) throw new Error(`${r.error.message} (line ${r.error.line}, column ${r.error.column})`);
  return r.value;
}

const explain = (list) => list.slice(0, 12).map((e) => `${e.path}: ${e.message}`).join('; ');

export function openInBrowser(url) {
  const [cmd, args] = process.platform === 'darwin' ? ['open', [url]] : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['xdg-open', [url]];
  const child = spawn(cmd, args, { stdio: 'ignore', detached: true });
  child.on('error', () => {});
  child.unref();
}

export function registerLiveTools({ reg, live, service, link, openEditor }) {
  const at = (ref) => (ref == null ? undefined : service.resolveSlideIndex(ref));
  const run = (method, timeout) => (a, ctx) => link.call(method, a, timeout, ctx.client);

  // ---------- the window ----------
  live('get_editor_status', 'See the SlideBeta window on screen: whether one is connected, which slide and objects are selected, any open dialog, and whether a slideshow is running. Call this first when the user says "this slide" or "the selected box".', {}, async (_, ctx) => {
    const s = await link.status().catch(() => ({ connected: false, windows: [] }));
    if (!s.connected) return { connected: false, hint: 'Deck tools still work on the saved deck. Call open_editor to see and control the app.' };
    return { ...s, ...(await link.call('status', {}, 5000, ctx.client)) };
  });

  live('open_editor', 'Open SlideBeta on screen and connect to it, so the user can watch and you can use the editor tools. Does nothing if a window is already connected.', {}, async () => {
    if ((await link.status().catch(() => ({}))).connected) return { connected: true, opened: false };
    const where = await openEditor();
    for (let i = 0; i < 60; i++) { await wait(250); if ((await link.status().catch(() => ({}))).connected) return { connected: true, opened: true, where }; }
    throw new Error(`Opened ${where}, but no window connected within 15 seconds`);
  });

  live('show_slide', 'Show a slide in the editor window and, if wanted, select objects on it.', { slideRef, objectIds: z.array(z.string()).optional().describe('objectIds from get_slide_objects') }, async (a, ctx) => {
    /* objects the user made have no id of their own yet: write the ids the agent was shown into the slide first */
    if (a.objectIds && service.nameObjects(a.slideRef)) await link.publish({ toolName: 'show_slide', client: ctx.client });
    return link.call('show', { index: at(a.slideRef), ids: a.objectIds }, 8000, ctx.client);
  });

  live('capture_slides', 'Look at slides: returns real PNG or JPEG pictures of them as SlideBeta draws them. Use it to check your work after changing a design.', {
    slideRefs: z.array(slideRef).max(6).optional().describe('Up to 6 slides; the current slide when left out'),
    width: z.number().int().min(320).max(1920).default(960), format: z.enum(['png', 'jpeg']).default('png')
  }, async (a, ctx) => {
    const r = await link.call('capture', { slides: a.slideRefs && a.slideRefs.map(at), width: a.width, format: a.format }, 45_000, ctx.client);
    return { __content: r.images.flatMap((im) => [{ type: 'text', text: `Slide index ${im.index}${im.title ? ` "${im.title}"` : ''}` }, { type: 'image', data: im.data, mimeType: `image/${a.format}` }]) };
  }, { permission: 'READ' });

  live('control_slideshow', 'Run the slideshow: start, stop, next, previous, go to a slide, or black/white screen.', {
    action: z.enum(['start', 'stop', 'next', 'previous', 'goto', 'black', 'white']), slideRef: slideRef.optional()
  }, (a, ctx) => link.call('slideshow', { action: a.action, index: at(a.slideRef) }, 8000, ctx.client));

  live('undo_in_editor', 'Undo or redo in the open window, the same as Ctrl/Cmd+Z. Covers the user\'s own edits as well as yours.', { direction: z.enum(['undo', 'redo']).default('undo'), steps: z.number().int().min(1).max(50).default(1) }, run('undo', 10_000));

  // ---------- every command and dialog ----------
  live('list_editor_commands', 'List the commands in the SlideBeta ribbon and menus (over 500). Filter with a word such as "align", "export" or "spell".', {
    query: z.string().optional(), tab: z.string().optional().describe('File, Home, Insert, Design, Transitions, Animations, Slide Show, Review or View'), limit: z.number().int().min(1).max(1000).default(60)
  }, run('commands', 8000), { permission: 'READ' });

  live('run_editor_command', 'Press any command from list_editor_commands. Returns what changed and, if a dialog opened, its fields and buttons. Acts on the slide and objects selected with show_slide.', {
    command: z.string().min(1).describe('The id or the exact label'), value: z.string().optional().describe('For drop-down lists: the option to choose'),
    answers: z.array(z.string()).optional().describe('Replies for any question boxes, in order'), confirm
  }, run('command', 30_000));

  live('read_editor_window', 'Read the open dialog or panel: its text and every field and button with a ref.', { panel: z.string().optional().describe('CSS selector of a panel; the front dialog when left out') }, run('read', 8000), { permission: 'READ' });

  live('fill_editor_dialog', 'Fill fields in the open dialog and, if wanted, press a button. Refs come from read_editor_window or run_editor_command.', {
    fields: z.array(z.object({ ref: z.string(), value: z.union([z.string(), z.number(), z.boolean()]) })).max(60).default([]), press: z.string().optional().describe('Ref of the button to press afterwards'), confirm
  }, run('fill', 30_000));

  live('list_editor_actions', 'List the named deck actions that need no dialog (spelling, highlights, sorting, snapshots, time plan and about 90 more) with their fields. Slide numbers in these actions start at 1.', { query: z.string().optional() }, run('actions', 5000), { permission: 'READ' });

  live('run_editor_action', 'Run one or more named deck actions in order. Each needs "type"; the other fields are in list_editor_actions. Slide numbers here start at 1.', {
    actions: z.array(z.object({ type: z.string().min(1) }).passthrough()).min(1).max(40), confirm
  }, run('action', 60_000));

  // ---------- pictures, icons, papers ----------
  live('search_media', 'Search the web from SlideBeta for photos, icons, art, papers or facts. Results carry credit and licence details.', {
    query: z.string().min(1), category: z.enum(['photos', 'icons', 'art', 'papers', 'facts']).default('photos'), limit: z.number().int().min(1).max(40).default(12)
  }, run('search', 30_000), { permission: 'READ' });

  live('insert_media', 'Put a search_media result on the current slide, with its credit line in the notes.', { resultId: z.string().describe('The id of a result from the last search_media'), slideRef: slideRef.optional() }, (a, ctx) => link.call('place', { id: a.resultId, index: at(a.slideRef) }, 40_000, ctx.client));

  live('insert_diagram', 'Add a SmartArt-style diagram made from your points: Process, Cycle, Pyramid, Funnel, Cards, Timeline, Hierarchy, Venn, Chevrons, Roadmap, Gantt, Hub, Matrix, SWOT, ProCon, Versus, Pillars and about 25 more. A wrong kind lists them all. Needs the open window.', {
    slideRef: slideRef.optional(), kind: z.string().min(1), items: z.array(z.string().min(1)).min(2).max(8), x: z.number().optional(), y: z.number().optional(), w: z.number().min(200).max(960).optional()
  }, (a, ctx) => link.call('diagram', { index: at(a.slideRef), kind: a.kind, items: a.items, x: a.x, y: a.y, w: a.w }, 10_000, ctx.client));

  // ---------- files ----------
  live('export_from_editor', 'Export with SlideBeta\'s full engine and save the file. Use this rather than export_to_pptx when a window is open: it keeps fonts, effects, charts, tables, animations and exact layout. png and jpg give one picture with slideRef, or a .zip with every slide without it. svg is one slide.', {
    slideRef: z.union([z.string(), z.number()]).optional().describe('For png, jpg and svg: which slide'),
    format: z.enum(['pptx', 'pdf', 'png', 'jpg', 'html', 'svg', 'odp', 'json', 'markdown']).default('pptx'), path: z.string().optional().describe('Where to save, as a full path. Defaults to the exports folder'), overwrite: z.boolean().optional()
  }, async (a, ctx) => {
    const pic = /^(png|jpg|svg)$/.test(a.format);
    if (a.slideRef != null && !pic) throw new Error(`slideRef is only for png, jpg and svg. ${a.format} always holds the whole presentation`);
    const zip = pic && a.format !== 'svg' && a.slideRef == null && service.deck.slides.length > 1;
    /* several pictures come in a zip, so the file is never a zip with a picture's name */
    const to = a.path && target(zip && !/\.zip$/i.test(a.path) ? `${a.path.replace(/\.(png|jpe?g)$/i, '')}.zip` : a.path, a.overwrite);
    const r = await link.call('export', { format: a.format, slide: pic ? at(a.slideRef) : undefined }, 280_000, ctx.client);
    if (to) { fs.copyFileSync(r.path, to); r.path = to; }
    if (zip) r.hint = 'A .zip with one picture for each slide. Pass slideRef to get a single picture';
    return r;
  }, { permission: 'EXPORT' });

  const target = (p, overwrite) => {
    const full = path.resolve(p);
    if (!path.isAbsolute(p)) throw new Error('Give the full path of the file');
    if (!fs.existsSync(path.dirname(full))) throw new Error(`The folder ${path.dirname(full)} does not exist`);
    if (fs.existsSync(full) && !overwrite) throw new Error(`${full} already exists. Pass overwrite: true to replace it`);
    return full;
  };

  live('open_presentation_file', 'Open a file from this computer: .slidebeta, .json (project or outline), .md, .pptx, .potx, .ppsx or .odp. It replaces the current deck.', { path: z.string().min(1), confirm: z.boolean().optional().describe('Required when the open window has unsaved changes') }, async (a, ctx) => {
    const full = path.resolve(a.path), ext = path.extname(full).toLowerCase();
    if (!/^\.(slidebeta|json|md|markdown|pptx|potx|ppsx|odp)$/.test(ext)) throw new Error('SlideBeta opens .slidebeta, .json, .md, .pptx, .potx, .ppsx and .odp files');
    if (!fs.existsSync(full)) throw new Error(`There is no file at ${full}`);
    const connected = (await link.status().catch(() => ({}))).connected;
    if (connected && !a.confirm && (await link.call('status', {}, 5000, ctx.client)).unsavedChanges) throw new Error('The open deck has unsaved changes. Save it first, or pass confirm: true to replace it');
    const name = path.basename(full, path.extname(full));
    if (/^\.(slidebeta|json)$/.test(ext)) load(readJson(fs.readFileSync(full, 'utf8')), 'replace', name);
    else if (/^\.(md|markdown)$/.test(ext)) service.importPresentation({ format: 'markdown', content: fs.readFileSync(full, 'utf8'), name });
    else if (connected) return link.call('open_file', { path: full, name: path.basename(full) }, 120_000, ctx.client);
    else if (ext === '.odp') throw new Error('Opening .odp needs the SlideBeta window. Call open_editor first');
    else service.importPresentation({ format: 'pptx', dataBase64: fs.readFileSync(full).toString('base64'), name });
    await link.publish({ toolName: 'open_presentation_file', client: ctx.client });
    return service.getPresentationInfo();
  });

  live('save_presentation_file', 'Save the current deck as a .slidebeta project at a path on this computer.', { path: z.string().min(1).describe('Full path ending in .slidebeta or .json'), overwrite: z.boolean().optional() }, (a) => {
    if (!/\.(slidebeta|json)$/i.test(a.path)) throw new Error('The file name should end in .slidebeta or .json');
    const full = target(a.path, a.overwrite), text = JSON.stringify(service.deck, null, 2);
    fs.writeFileSync(full, text);
    return { path: full, bytes: Buffer.byteLength(text) };
  }, { permission: 'EXPORT' });

  // ---------- JSON ----------
  /* mode: replace | append | insert; returns what the deck looks like afterwards */
  function load(input, mode, name, position) {
    const value = readJson(input), check = deckJson.validate(value);
    if (!check.ok) throw new Error(`This JSON cannot be used. ${explain(check.errors)}`);
    const next = check.kind === 'project' ? deckJson.clone(value) : deckJson.fromOutline(value, { chart: chartHtml });
    if (mode === 'replace') {
      const base = check.kind === 'project' ? {} : service.newDefaultDeck(next.name || name || 'Presentation', next.theme || 'white');
      /* an outline that names no theme keeps the look, footer and author of the open deck */
      if (check.kind === 'outline' && !value.theme) for (const k of ['theme', 'cfg', 'customThemes', 'master', 'logo', 'brand', 'num', 'foot', 'meta']) if (service.deck[k] != null) { base[k] = service.deck[k]; if (k === 'theme' || k === 'cfg') next[k] = service.deck[k]; }
      service.persistActive({ ...base, ...next, name: next.name || name || base.name || 'Presentation' }, true, 'JSON import');
    } else {
      const have = new Set(service.deck.slides.map((s) => s.id));
      next.slides.forEach((s, i) => { if (!s.id || have.has(s.id)) s.id = `sl_${Date.now().toString(36)}_${i}`; have.add(s.id); });
      const slides = service.deck.slides.slice();
      slides.splice(mode === 'insert' && position != null ? Math.min(position, slides.length) : slides.length, 0, ...next.slides);
      service.persistActive({ ...service.deck, slides }, true, 'JSON import');
    }
    return { kind: check.kind, slidesAdded: next.slides.length, slideCount: service.deck.slides.length, revision: service.revision, warnings: check.warnings, slideIds: next.slides.map((s) => s.id) };
  }

  reg('get_presentation_json', 'Get the deck as JSON. "outline" is a short, readable description of each slide; "project" is the full deck exactly as SlideBeta saves it. Use pointer to fetch one part, such as /slides/2/n.', {
    shape: z.enum(['outline', 'project']).default('outline'), slideRefs: z.array(slideRef).optional().describe('Only these slides'), pointer: z.string().optional().describe('JSON Pointer into the project, for example /slides/0/h')
  }, (a) => {
    if (a.pointer) return { pointer: a.pointer, revision: service.revision, value: deckJson.get(service.deck, a.pointer) };
    const deck = a.slideRefs ? { ...service.deck, slides: a.slideRefs.map((r) => service.deck.slides[at(r)]) } : service.deck;
    return { revision: service.revision, ...(a.shape === 'project' ? { project: deck } : { outline: deckJson.toOutline(deck) }) };
  });

  reg('create_slides_from_json', 'Build finished slides from a JSON outline in one call: titles, bullets, columns, cards, stats, timelines, quotes, code, images, charts and tables, laid out for you. The fastest way to make a deck. See get_json_schema for the fields.', {
    outline: jsonArg.describe('{title, theme, slides:[{title, bullets, chart, …}]} or a list of slides'), mode: z.enum(['replace', 'append', 'insert']).default('append'), position: z.number().int().min(0).optional().describe('For insert: index of the first new slide'), operationId: z.string().max(128).optional()
  }, (a) => load(a.outline, a.mode, undefined, a.position));

  reg('set_presentation_json', 'Replace the whole deck with JSON (project or outline). Checked first; nothing changes if it is not valid.', { json: jsonArg, operationId: z.string().max(128).optional() }, (a) => load(a.json, 'replace'));

  reg('patch_presentation_json', 'Change any part of the project JSON with a JSON Patch (RFC 6902: add, remove, replace, move, copy, test). All steps apply or none do. Reaches everything the other tools do not cover.', {
    patch: z.array(z.object({ op: z.enum(['add', 'remove', 'replace', 'move', 'copy', 'test']), path: z.string(), from: z.string().optional(), value: z.any().optional() })).min(1).max(500),
    dryRun: z.boolean().optional().describe('Check only; change nothing'), expectRevision: z.number().int().optional().describe('Refuse if the deck has changed since this revision'), operationId: z.string().max(128).optional()
  }, (a) => {
    if (a.expectRevision != null && a.expectRevision !== service.revision) throw new Error(`The deck is now at revision ${service.revision}, not ${a.expectRevision}. Read it again first`);
    const next = deckJson.patch(service.deck, a.patch), check = deckJson.validate(next);
    if (check.kind !== 'project' || !check.ok) throw new Error(`The patch would break the deck. ${explain(check.errors) || 'Every slide needs its "h" content'}`);
    if (!a.dryRun) service.persistActive(next, true, 'JSON patch');
    return { applied: !a.dryRun, operations: a.patch.length, slideCount: next.slides.length, revision: service.revision, warnings: check.warnings };
  });

  reg('validate_presentation_json', 'Check JSON before using it. Reports each problem with its path, and the line and column when the text is not valid JSON. Checks the current deck when json is left out.', { json: jsonArg.optional() }, (a) => {
    if (a.json === undefined) return deckJson.validate(service.deck);
    if (typeof a.json === 'string') { const r = deckJson.parse(a.json); return r.ok ? { ...deckJson.validate(r.value), relaxed: r.relaxed } : { ok: false, kind: 'unknown', errors: [{ path: `line ${r.error.line}, column ${r.error.column}`, message: r.error.message }], warnings: [] }; }
    return deckJson.validate(a.json);
  });

  reg('get_json_schema', 'Get the JSON Schema for deck outlines or full projects.', { shape: z.enum(['outline', 'project']).default('outline') }, (a) => deckJson.schema(a.shape));

  reg('set_presentation_properties', 'Rename the deck or change deck-wide settings: footer, slide numbers, transition, slideshow timing and author.', {
    name: z.string().min(1).max(120).optional(), footer: z.string().max(300).optional(), slideNumbers: z.boolean().optional(), transition: z.enum(deckJson.transitions).optional(),
    secondsPerSlide: z.number().min(0).max(600).optional().describe('0 waits for a click'), loop: z.boolean().optional(), author: z.string().max(120).optional(), description: z.string().max(1000).optional(), operationId: z.string().max(128).optional()
  }, (a) => {
    const d = service.deck, code = deckJson.fromOutline({ slides: [], transition: a.transition }).tr;
    const next = { ...d, meta: { ...d.meta } };
    if (a.name != null) next.name = a.name; if (a.footer != null) next.foot = a.footer; if (a.slideNumbers != null) next.num = a.slideNumbers;
    if (a.transition != null) next.tr = code; if (a.secondsPerSlide != null) next.auto = a.secondsPerSlide; if (a.loop != null) next.loop = a.loop;
    if (a.author != null) next.meta.author = a.author; if (a.description != null) next.meta.description = a.description;
    service.persistActive(next, true, 'deck settings');
    return { name: next.name, footer: next.foot || '', slideNumbers: !!next.num, transition: next.tr || '', secondsPerSlide: next.auto || 0, loop: !!next.loop, author: next.meta.author || '', revision: service.revision };
  });

  reg('delete_presentation', 'Permanently delete a saved presentation from the library.', { deckId: z.string().min(1), confirm: z.boolean().optional() }, (a) => service.deletePresentation(a));
}
