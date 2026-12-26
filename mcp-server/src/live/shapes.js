/* The editor's own shapes and icons, so what an agent draws is what the app draws. */
import '../../../scripts/parity/shape-kit.js';
import '../../../scripts/data/icon-library.js';

export const kit = globalThis.sfShapeKit;
const hadWindow = 'window' in globalThis;
globalThis.sfShapes = kit;
if (!hadWindow) globalThis.window = globalThis;
await import('../../../scripts/parity/preset-shapes.js');
if (!hadWindow) delete globalThis.window;

const preset = globalThis.sfPreset, key = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const WORDS = { rect: 'Rectangle', square: 'Rectangle', box: 'Rectangle', roundrect: 'Rounded rectangle', rounded: 'Rounded rectangle', roundedrect: 'Rounded rectangle', pill: 'Flow: terminator', circle: 'Oval', ellipse: 'Oval', star5: 'Star', '5pointstar': 'Star', rightarrow: 'Arrow', arrowright: 'Arrow', arrowleft: 'Left arrow', arrowup: 'Up arrow', arrowdown: 'Down arrow', uparrow: 'Up arrow', homeplate: 'Pentagon arrow', callout: 'Speech bubble', cylinder: 'Can', database: 'Flow: database', process: 'Rectangle', step: 'Rectangle', alternateprocess: 'Rounded rectangle', decision: 'Diamond', start: 'Flow: terminator', end: 'Flow: terminator', stop: 'Flow: terminator', startend: 'Flow: terminator', connector: 'Oval', input: 'Flow: data', output: 'Flow: data', inputoutput: 'Flow: data', terminator: 'Flow: terminator', document: 'Flow: document', data: 'Flow: data', ring: 'Donut', lightningbolt: 'Lightning', rttriangle: 'Right triangle', plus: 'Plus', explosion: 'Explosion' };
const byKey = new Map(Object.keys(kit.list).map((k) => [key(k), k]));

/** Flowchart names that are drawn with an ordinary shape */
export const flowNames = { 'Flow: process': 'Rectangle', 'Flow: decision': 'Diamond', 'Flow: start': 'Flow: terminator', 'Flow: end': 'Flow: terminator', 'Flow: connector': 'Oval' };
export const shapeNames = Object.keys(kit.list);
/** The gallery name for whatever the agent wrote: "Heart", "circle", or a PowerPoint name such as "flowChartDecision". */
export function findShape(name) {
  const k = key(name), bare = k.replace(/^flow(chart)?/, ''), hit = byKey.get(k) || WORDS[k] || (preset.has(name) && preset.label(name)) || byKey.get(`flow${k.replace(/^flowchart/, '')}`) || WORDS[bare];
  if (hit) return hit;
  const near = shapeNames.filter((n) => (bare && key(n).includes(bare)) || (bare === k && k.length > 3 && k.includes(key(n)))).slice(0, 8);
  throw new Error(`There is no shape called "${name}". ${near.length ? `Close matches: ${near.join(', ')}` : 'See list_shapes'}`);
}
export const shapeSvg = (name, w, h) => kit.svg(name, w, h);

export const icons = globalThis.sfIconLibrary;
export function findIcons(q) {
  const words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  return icons.filter((i) => words.every((w) => `${i[0]} ${i[1]}`.includes(w)));
}
