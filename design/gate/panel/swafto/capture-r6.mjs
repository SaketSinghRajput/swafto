// Panel lead supplementary captures (round 6; round-5 script plus X06). Same viewport and frame as design/proposals/render-shots.mjs;
// clicks on the prototype's own controls only; typed values come from seed-story.json, never from this script.
// Usage (repo root): node design/gate/panel/swafto/capture-r6.mjs <outdir>
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { readFileSync, mkdirSync } from 'node:fs';
const require = createRequire('D:/SWAFTO/code base/package.json');
const { chromium } = require('playwright');
const OUT = process.argv[2]; mkdirSync(OUT, { recursive: true });
const BASE = 'D:/SWAFTO/code base/design/proposals/';
const URL = pathToFileURL(BASE + 'prototype.html').href;
const STORY = JSON.parse(readFileSync(BASE + 'seed-story.json', 'utf8'));
const TC = STORY.todayClose;
const typed = p => String(p).slice(0, -2);
const P = '#phone ';
const digits = async (p, f, s) => { for (const d of s) await p.click(`${P}[data-a=k][data-f=${f}][data-v="${d}"]`); };
const act = (p, a, v) => p.click(`${P}[data-a=${a}]` + (v !== undefined ? `[data-v="${v}"]` : ''));
const bar = (p, b, v) => p.click(`#bar [data-b=${b}]` + (v !== undefined ? `[data-v="${v}"]` : ''));
const journey = (p, j) => bar(p, 'j', j);
let tag = '';
const shot = async (p, name) => { await p.waitForTimeout(150); await (await p.$('#phone')).screenshot({ path: `${OUT}/${name}-${tag}.png` }); console.log('shot', name, tag); };
async function parts(p, name, max = 5) {
  const sc = await p.evaluate(() => { const s = document.querySelector('#phone .sheet') || document.querySelector('#phone .main'); return s ? { h: s.scrollHeight, c: s.clientHeight, sheet: s.classList.contains('sheet') } : null; });
  const sel = sc && sc.sheet ? '#phone .sheet' : '#phone .main';
  const n = sc ? Math.min(max, Math.max(1, Math.ceil((sc.h - 20) / (sc.c - 80)))) : 1;
  for (let i = 0; i < n; i++) {
    await p.evaluate(([sel, i]) => { const s = document.querySelector(sel); if (s) s.scrollTop = i * (s.clientHeight - 80); }, [sel, i]);
    await p.waitForTimeout(150);
    await (await p.$('#phone')).screenshot({ path: `${OUT}/${name}-${tag}-part${i + 1}.png` });
  }
  await p.evaluate(sel => { const s = document.querySelector(sel); if (s) s.scrollTop = 0; }, sel);
  console.log('parts', name, tag, n);
}
// same tap sequence as render-shots.mjs confirmed() up to Review
const toReview = async p => { await journey(p, 'J8'); await act(p, 'go', 'dayclose'); await act(p, 'go', 'count'); await digits(p, 'count', typed(TC.firstCount.amount)); await act(p, 'saveCount'); await act(p, 'go', 'dayclose'); await act(p, 'go', 'upi'); for (const id of TC.upiConfirm) await p.click(`${P}[data-a=confirm][data-v="${id}"]`); await act(p, 'upiDone'); await act(p, 'go', 'review'); };
const closeStory = async p => { await toReview(p); await act(p, 'closeIt'); await p.click(`${P}[data-a=adjtype][data-v=${TC.adjustment.type}]`); await digits(p, 'adj', typed(TC.adjustment.amount)); await act(p, 'saveAdj'); };
const other = { en: 'hi', od: 'en', hi: 'en' };
const COMBOS = [['en', 1], ['od', 1], ['hi', 1], ['hi', 2], ['en', 2]];
const browser = await chromium.launch();
for (const [lang, fs] of COMBOS) {
  tag = `${lang}-s${fs}`;
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); p.setDefaultTimeout(5000);
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  const fresh = async () => { await p.goto(URL); await p.evaluate(() => document.fonts.ready); await bar(p, 'lang', lang); await bar(p, 'fs', fs); };
  const step = async (label, fn) => { try { await fresh(); await fn(); } catch (e) { console.log('FAIL', label, tag, String(e.message).split('\n')[0]); } };
  // X01 Expense (J6 second half): entry, typed, saved
  await step('X01', async () => { await journey(p, 'J6'); await act(p, 'entry', 'expense'); await shot(p, 'X01a-expense-entry');
    if (await p.$(`${P}[data-a=mode][data-v=cash]`)) await act(p, 'mode', 'cash'); await digits(p, 'amt', '150'); await shot(p, 'X01b-expense-typed');
    await act(p, 'add'); await shot(p, 'X01c-expense-saved'); });
  // X02 J10: Settings > Language, switch, then Today in the new language
  await step('X02', async () => { await journey(p, 'J2'); await act(p, 'tab', 'settings'); await act(p, 'go', 'lang'); await act(p, 'lang2', other[lang]); await shot(p, 'X02a-language-after-switch');
    await act(p, 'back'); await act(p, 'tab', 'today'); await shot(p, 'X02b-today-after-switch'); });
  // X03 J12: close today with the story's close, Reports, tap the Wed 18 Nov row in Past days
  await step('X03', async () => { await closeStory(p); await act(p, 'closeIt'); await act(p, 'go', 'today'); await act(p, 'tab', 'reports'); await p.click(`${P}[data-a=pastday][data-v="2026-11-18"]`); await parts(p, 'X03-wed18-detail', 3); });
  // X04 Review with the reason, Details open, scrolled; then Day closed Details scrolled
  await step('X04', async () => { await closeStory(p); await act(p, 'tog', 'details'); await parts(p, 'X04a-review-details', 3); await act(p, 'tog', 'details'); await act(p, 'closeIt'); await act(p, 'tog', 'details'); await parts(p, 'X04b-dayclosed-details', 3); });
  // X05 the "leave it unexplained" path: reason screen > leave unexplained > Day closed with Details
  await step('X05', async () => { await toReview(p); await act(p, 'closeIt'); await act(p, 'noreason'); await shot(p, 'X05a-after-unexplained');
    if (await p.$(`${P}[data-a=closeIt]`)) { await act(p, 'closeIt'); } await shot(p, 'X05b-dayclosed-unexplained'); await act(p, 'tog', 'details'); await parts(p, 'X05c-dayclosed-unexplained-details', 3); });
  // X06 J14: today (Sat 21) open as in the morning story; Reports, tap the Fri 20 Nov row in Past days (yesterday)
  await step('X06', async () => { await journey(p, 'J2'); await act(p, 'tab', 'reports'); await p.click(`${P}[data-a=pastday][data-v="2026-11-20"]`); await parts(p, 'X06-fri20-detail', 4); });
  if (errs.length) console.log('ERRORS', tag, errs.join(' | '));
  await ctx.close();
}
await browser.close();
