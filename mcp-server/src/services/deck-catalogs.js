/* Themes, animations and transitions come from app-catalog.json, which is read out of the running editor
   (tests/mcp/test_catalog.py checks that the two still agree). */
import fs from 'node:fs';

const app = JSON.parse(fs.readFileSync(new URL('./app-catalog.json', import.meta.url), 'utf8'));
const key = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

export const BUILTIN_THEMES = app.themes;

export const SLIDE_LAYOUTS = {
  title: { name: 'Title Slide', placeholders: { t: [80, 150, 800, 96], b: [140, 270, 680, 64] } },
  title_content: { name: 'Title and Content', placeholders: { t: [60, 36, 840, 64], b: [60, 120, 840, 360] } },
  two_column: { name: 'Two Columns', placeholders: { t: [60, 36, 840, 64], b: [60, 120, 400, 360], b2: [500, 120, 400, 360] } },
  three_column: { name: 'Three Columns', placeholders: { t: [60, 36, 840, 64], b: [60, 120, 260, 360], b2: [350, 120, 260, 360], b3: [640, 120, 260, 360] } },
  comparison: { name: 'Comparison', placeholders: { t: [60, 36, 840, 64], b: [60, 120, 400, 350], b2: [500, 120, 400, 350] } },
  section_header: { name: 'Section Header', placeholders: { t: [80, 190, 800, 84], b: [80, 290, 800, 60] } },
  chart_focus: { name: 'Chart Focus', placeholders: { t: [60, 32, 840, 56], b: [80, 110, 800, 380] } },
  blank: { name: 'Blank', placeholders: {} }
};

export const ANIMATION_EFFECTS = Object.fromEntries(app.animations.map(([id, label, category]) => [id, { category, label }]));
export const TRANSITION_EFFECTS = { none: 'None', ...Object.fromEntries(app.transitions) };

/* codes from earlier versions of this server that the editor never had */
const OLD = { sp: 'spl', rl: 'rb', egs: 'egrw', etr: 'etrn', ecl: 'eclr', eul: 'eund', xds: 'xap', xft: 'xflt', tuncov: 'tuncv', tflash: 'tflsh', fade: 'fd', zoom: 'zm', wipe: 'wp', slide: 'sl', bounce: 'bn', float: 'flt', flyin: 'fl', pulse: 'epl', spin: 'espn' };
const find = (list, v, what) => {
  if (Object.prototype.hasOwnProperty.call(list, v)) return v;
  const k = key(v), name = (id) => key(list[id].label || list[id]);
  if (list[OLD[k]]) return OLD[k];
  const hit = Object.keys(list).find((id) => name(id) === k) || Object.keys(list).find((id) => name(id).startsWith(k) && k.length > 2);
  if (hit) return hit;
  throw new Error(`There is no ${what} "${v}". Use a code or a name: ${Object.keys(list).slice(0, 40).map((id) => `${id} (${list[id].label || list[id]})`).join(', ')}${Object.keys(list).length > 40 ? ', … See list_effects' : ''}`);
};
export const findEffect = (v) => find(ANIMATION_EFFECTS, v, 'animation');
export const findTransition = (v) => (v === '' ? 'none' : find(TRANSITION_EFFECTS, v, 'transition'));
/** strict: throw when unknown; otherwise '' */
export function findTheme(v, strict) {
  const k = key(v), hit = BUILTIN_THEMES[v] ? v : Object.keys(BUILTIN_THEMES).find((id) => id === k || key(BUILTIN_THEMES[id].name) === k);
  if (!hit && strict) throw new Error(`There is no theme "${v}". Themes: ${Object.keys(BUILTIN_THEMES).join(', ')}`);
  return hit || '';
}
