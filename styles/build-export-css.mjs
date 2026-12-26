// Writes export-css-bundle.js: the slide styles that web and picture exports need when index.html is opened straight from disk.
import { readFileSync, writeFileSync } from 'node:fs';
const here = new URL('./', import.meta.url), files = ['base', 'editor-features', 'layout-overrides', 'plan-tools', 'power-suite', 'ribbon-and-polish', 'studio-v4'];
writeFileSync(new URL('export-css-bundle.js', here), 'window.__SF_STATIC_CSS_BUNDLE = ' + JSON.stringify(files.map((f) => readFileSync(new URL(f + '.css', here), 'utf8')).join('\n')) + ';\n');
