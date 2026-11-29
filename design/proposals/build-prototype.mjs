/**
 * Bundles engine-bridge.ts (the real packages/formula-engine behind a thin adapter) and
 * injects it, with the ONE seeded story, into prototype.html between
 *   <!--ENGINE:BEGIN--> ... <!--ENGINE:END-->
 * Idempotent: running it twice gives the same file. Exits non-zero on any failure.
 * Usage (repo root): node design/proposals/build-prototype.mjs
 */
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const HTML = join(here, 'prototype.html');
const STORY = join(here, 'seed-story.json');
const BEGIN = '<!--ENGINE:BEGIN-->';
const END = '<!--ENGINE:END-->';

try {
  const res = await build({
    entryPoints: [join(here, 'engine-bridge.ts')],
    bundle: true,
    format: 'iife',
    target: 'es2019',
    platform: 'browser',
    minify: false,
    write: false,
    legalComments: 'none',
  });
  const bundle = res.outputFiles[0].text;
  if (!bundle.includes('SwaftoEngine')) throw new Error('bundle does not expose SwaftoEngine');

  const storyText = readFileSync(STORY, 'utf8');
  const story = JSON.parse(storyText); // refuses malformed JSON
  // A JSON island inside HTML: escape '<' so no '</script>' can end it early.
  const storyJson = JSON.stringify(story).replace(/</g, '\\u003c');
  const safeBundle = bundle.replace(/<\/script/gi, '<\\/script');

  const html = readFileSync(HTML, 'utf8');
  const b = html.indexOf(BEGIN);
  const e = html.indexOf(END);
  if (b < 0 || e < 0 || e < b) throw new Error(`markers ${BEGIN} / ${END} not found in prototype.html`);
  if (html.indexOf(BEGIN, b + 1) >= 0 || html.indexOf(END, e + 1) >= 0) throw new Error('markers appear more than once');

  const block =
    `${BEGIN}\n<script>/* packages/formula-engine via design/proposals/engine-bridge.ts, bundled by build-prototype.mjs. Do not edit by hand. */\n${safeBundle}</script>\n` +
    `<script type="application/json" id="seed-story">${storyJson}</script>\n${END}`;
  const out = html.slice(0, b) + block + html.slice(e + END.length);
  writeFileSync(HTML, out);

  const size = (s) => Buffer.byteLength(s, 'utf8');
  console.log(`bundle bytes ${size(safeBundle)}`);
  console.log(`story bytes ${size(storyJson)}`);
  console.log(`prototype.html bytes ${size(out)}`);
} catch (err) {
  console.error('build-prototype failed:', err && err.message ? err.message : err);
  process.exit(1);
}
