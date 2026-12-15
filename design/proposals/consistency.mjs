/**
 * Cross-screen consistency assertion for the round-5 prototype (design only; no app code).
 *
 * For every day in the story (today included, after the story's own close), in en at 1.0 and hi at 2.0, it opens
 * Day closed (Details open), Day detail, the day's Past days row and Reports for that single day through the
 * prototype's render hook (window.__story), and reads every money figure from the DOM by [data-fig][data-day]:
 *   - data-paise (the engine's raw paise the renderer was given), and
 *   - the visible text stripped to its digits (the prototype's own fmt prints Latin digits, two decimals), so a
 *     data attribute that disagrees with what the shopkeeper sees is caught (magnitude only; the sign is carried
 *     by words such as "Short by" or by a leading "-", which this check does not read).
 * Then, per day and per figure name, it compares: every surface against every other surface, each against the
 * engine as the page computes it (window.__story.figures), the page's engine against an independent bundle of
 * engine-bridge.ts run here in node (esbuild + vm, as story-figures.mjs does), and the closed days against the
 * story loaded withoutCorrection (D7: a correction posted today must not move a closed day).
 *
 * A figure missing from a surface is a failure only when that surface renders the figure for some day AND the
 * figure applies to this day (see APPLIES below: e.g. no adjustment line on a day with no adjustment). The
 * "Left unexplained" figure (difference) applies to EVERY counted day, zero included (round 5b, PLAN.md decision 19:
 * narrowing it to the non-zero case was rejected).
 *
 * The figure named "profit" on screen is "Estimated profit", which shows the engine's profitAfterCashDifference for a
 * counted day (dayFigures.profitShown, decision 19, N7); FIELD_OF maps the data-fig name to that engine field.
 *
 * Round 6 item 2 (profit bridge): every surface that shows the bridge (Day closed and Day detail Details, Reports for a
 * day, and Reports for the week, the month and a custom range) is also checked for the SUM: the signed values of the
 * visible bridge lines ([data-bridge-term], read from the visible text: a leading "-" subtracts, "+" or no sign adds)
 * must equal the visible "= Estimated profit" ([data-bridge-total]), and the same with data-paise and the line's
 * data-bridge-term sign. Money you took ([data-bridge-aside]) must be shown and must not be a term. The period
 * bridges are compared line by line with the node engine's periodTotals(...).bridge (money.sum over counted days) and
 * between combinations. The "unexplained" line maps to dayFigures.bridge.unexplained; the node engine is also checked
 * to agree with itself (bridge lines equal the day's sales, purchases, expenses, adjustmentProfit, took, profitShown).
 *
 * Round 7: money out and its parts (item 4): on Day closed, Day detail, the Past days row and Reports (day, week, month, custom) the visible
 * parts of money out (cash purchases, cash expenses, cash supplier payments) add up to the visible money out, by text and by data-paise,
 * and equal the node engine's moneyOutParts; Money you took has one sign convention on a surface; EVERY seeded supplier payment's visible
 * copy (Day detail) equals the engine's owed / settles / advance (an advance is shown only for the part above what is owed); the Ledger
 * lists customers and suppliers under headings, equal to duesByAge.
 *
 * Usage (repo root):  node design/proposals/consistency.mjs [--plant-defect=reports|daydetail|attr|engine|zerodiff|bridgesum|paycopy|moneyout] [--out=FILE]
 * Writes design/proposals/shots/CONSISTENCY.md (planted runs: shots/CONSISTENCY-PLANTED-<kind>.md).
 * Exits 1 on any mismatch.
 */
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));

export const SURFACES = [
  ['closed', 'Day closed'],
  ['detail', 'Day detail'],
  ['past', 'Past days row'],
  ['reportsDay', 'Reports (day)'],
];
export const COMBOS = [['en', 1], ['hi', 2]];
/* Round 6 item 2: Reports periods whose bridge is summed and compared (custom: a range holding an adjustment day, an
   unexplained day and a supplier payment). week and month are the ranges the Reports tab computes from today. */
export const PERIODS = [['week'], ['month'], ['custom', '2026-11-14', '2026-11-19']];
/* bridge data-fig name -> ProfitBridge field */
const BRIDGE_FIELD = { sales: 'sales', purchases: 'purchases', expenses: 'expenses', adjustmentProfit: 'adjustments', unexplained: 'unexplained', profit: 'profit', took: 'took' };

/* Planted defects for the self-test. Each perturbs ONE rendered figure on ONE surface for ONE day, in the first combo
   only, after the prototype has rendered and before the DOM is parsed. */
export const PLANTS = {
  // Reports' estimated profit for Sat 14 Nov, +100 paise in data-paise AND the visible text (a consistent but wrong figure)
  reports: { surface: 'reportsDay', day: '2026-11-14', fig: 'profit', delta: 100, mode: 'both' },
  // Day detail's sales for Thu 19 Nov, -100 paise in data-paise AND the text (the other direction; disagrees with the engine)
  daydetail: { surface: 'detail', day: '2026-11-19', fig: 'sales', delta: -100, mode: 'both' },
  // Past days row money out for Mon 16 Nov, +100 paise in data-paise ONLY (attribute disagrees with the visible text)
  attr: { surface: 'past', day: '2026-11-16', fig: 'moneyOut', delta: 100, mode: 'attr' },
  // the page's own engine says Sat 13 Nov sold 100 paise more than the node bundle: every surface agrees with the page,
  // so only the independent node check can catch it
  engine: { surface: 'engine', day: '2026-11-13', fig: 'sales', delta: 100, mode: 'engine' },
  // Day detail for Sun 15 Nov (a matched day: the engine's OP1 difference is 0): the "Left unexplained ₹0.00" line is
  // REMOVED. Only the strict rule (difference required for every counted day, zero included) can catch it.
  zerodiff: { surface: 'detail', day: '2026-11-15', fig: 'difference', delta: 0, mode: 'remove', zeroOnly: true },
  // Round 6 item 2: Reports for the WEEK, the Purchases bridge line loses its minus sign in the visible text only. Its
  // magnitude, data-paise and every engine comparison stay right, so only the bridge-sum assertion can catch it.
  bridgesum: { surface: 'reportsPeriod', day: 'week', fig: 'purchases', delta: 0, mode: 'sign' },
  // Round 7 item 2 (N11): Day detail of Wed 18 Nov, the supplier payment that is WITHIN what was owed (₹2,000.00 of ₹2,000.00 owed)
  // is shown with "and an advance of ₹1.00" added to its copy. Only the payment-copy assertion can catch it.
  paycopy: { surface: 'paycopy', day: '2026-11-18', fig: 'paycopy', delta: 0, mode: 'payadv' },
  // Round 7 item 4 (N28): Day detail of Wed 18 Nov loses its "cash supplier payments" part from the money-out line. The other parts
  // and the money out itself stay right, so the parts no longer add up to it: only the money-out reconciliation (and the missing-part rule) can catch it.
  moneyout: { surface: 'detail', day: '2026-11-18', fig: 'moSupplier', delta: 0, mode: 'remove' },
};
/* Round 7 item 4: money out and its parts. data-fig name -> the engine's moneyOutParts field */
const MO_PART = { moPurchases: 'purchases', moExpenses: 'expenses', moSupplier: 'supplierPayments', moOther: 'other' };

/* ---------------- the independent engine (node) ---------------- */
export async function nodeEngine() {
  const res = await build({ entryPoints: [join(here, 'engine-bridge.ts')], bundle: true, format: 'iife', target: 'es2019', write: false, logLevel: 'silent' });
  const sandbox = {};
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(res.outputFiles[0].text, sandbox);
  const E = sandbox.SwaftoEngine;
  const story = JSON.parse(readFileSync(join(here, 'seed-story.json'), 'utf8'));
  const L = E.loadStory(story);
  const L0 = E.loadStory(story, { withoutCorrection: true });
  const today = L.today;
  // today closed per todayClose, built exactly as story-figures.mjs builds it (typed values only)
  const tc = story.todayClose;
  const closeBook = (Lx) => ({
    ...Lx.book,
    days: Lx.book.days.map((d) => (d.date === today ? { ...d, state: 'closed', countedCash: tc.firstCount.amount, ...(tc.reason ? { differenceReason: tc.reason } : {}) } : d)),
    upiConfirmations: [...Lx.book.upiConfirmations, ...(tc.upiConfirm || []).filter((id) => !Lx.book.upiConfirmations.some((c) => c.entryId === id)).map((id, i) => E.parseUpiConfirmation({ id: `u-today-${i}`, dayId: today, entryId: id, confirmedAt: `${today}T${tc.firstCount.time}` }))],
    adjustments: [...Lx.book.adjustments, ...(tc.adjustment ? [E.parseAdjustment({ id: 'a-today', dayId: today, type: tc.adjustment.type, amount: tc.adjustment.amount, createdAt: `${today}T${tc.adjustment.time}` })] : [])],
  });
  const tcCounts = [{ counted: tc.firstCount.amount, time: tc.firstCount.time }, ...(tc.recount ? [{ counted: tc.recount.amount, time: tc.recount.time }] : [])];
  const B = closeBook(L);
  const B0 = closeBook(L0);
  const countsOf = (Lx, d) => (d === today ? tcCounts : Lx.counts[d] || []);
  return {
    E, story, today, L, L0,
    // the story book with today closed by todayClose (round 6 item 3: the correction preview is recomputed on it)
    book: B,
    dates: L.book.days.map((d) => d.date),
    closedInStory: L.book.days.filter((d) => d.state === 'closed').map((d) => d.date),
    truth: (d) => E.dayFigures(B, d, countsOf(L, d)),
    truth0: (d) => E.dayFigures(B0, d, countsOf(L0, d)),
    adjustments: (d) => B.adjustments.filter((a) => a.dayId === d).map((a) => a.amount),
    period: (from, to) => E.periodTotals(B, from, to, true),
  };
}

/* ---------------- helpers ---------------- */
const rs = (p) => (p === null || p === undefined ? '-' : typeof p === 'string' ? p.split(',').map((x) => rs(Number(x))).join(' + ') : (p < 0 ? '-' : '') + String(Math.abs(p)).padStart(3, '0').replace(/(\d\d)$/, '.$1'));
/* data-fig name -> the engine field it shows. "profit" is Estimated profit as shown: profitShown (decision 19). */
const FIELD_OF = { profit: 'profitShown', unexplained: 'bridge.unexplained', moPurchases: 'moneyOutParts.purchases', moExpenses: 'moneyOutParts.expenses', moSupplier: 'moneyOutParts.supplierPayments', moOther: 'moneyOutParts.other' };
const getPath = (f, k) => k.split('.').reduce((o, x) => (o !== undefined && o !== null && Object.prototype.hasOwnProperty.call(o, x) ? o[x] : undefined), f);
const fieldValue = (name, f, adjs) => { const k = FIELD_OF[name] || name; return name === 'adjustment' ? (adjs.length ? [...adjs].sort((a, b) => a - b).join(',') : null) : getPath(f, k); };
/* Does this figure apply to this day at all (engine truth)? Missing-on-surface is only a failure when it applies. */
const APPLIES = {
  counted: (f) => f.counted !== null,
  bookAtCount: (f) => f.counted !== null,
  countDifference: (f) => f.counted !== null,
  // the 'Left unexplained' line is required for EVERY counted day, zero included (decision 19: no narrowing)
  difference: (f) => f.counted !== null && f.difference !== null,
  adjustment: (f, adjs) => adjs.length > 0,
  // round 6 item 2: the bridge line is required whenever the engine has the component (even at zero) or it is non-zero
  adjustmentProfit: (f) => !!f.adjustmentProfit || !!(f.bridge && f.bridge.hasAdjustments),
  unexplained: (f) => !!(f.bridge && (f.bridge.hasUnexplained || f.bridge.unexplained !== 0)),
  // round 7: a money-out part is shown whenever the engine's part is not zero (a zero part is not shown)
  moPurchases: (f) => f.moneyOutParts.purchases !== 0,
  moExpenses: (f) => f.moneyOutParts.expenses !== 0,
  moSupplier: (f) => f.moneyOutParts.supplierPayments !== 0,
  moOther: (f) => f.moneyOutParts.other !== 0,
};
const applies = (name, f, adjs) => (APPLIES[name] ? APPLIES[name](f, adjs) : true);
const DIFF_KEYS = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));

/* Parse one surface. Runs in the page: plants the defect first (if any), then reads [data-fig]. */
async function parseSurface(page, { surface, date, plant }) {
  return page.evaluate(({ surface, date, plant }) => {
    const ph = document.getElementById('phone');
    const main = ph.querySelector('.main');
    let scope = main;
    if (surface === 'past') scope = main && main.querySelector(`button.row[data-a=pastday][data-v="${date}"]`);
    const keyOf = surface === 'reportsPeriod' ? (dd) => dd : (dd) => { const m = /^(\d{4}-\d\d-\d\d)\.\.(\d{4}-\d\d-\d\d)$/.exec(dd || ''); return m ? (m[1] === m[2] ? m[1] : null) : dd; };
    if (!scope) return { found: false, items: [], foreign: [], planted: 0 };
    let planted = 0;
    let els = [...scope.querySelectorAll('[data-fig]')].filter((el) => {
      if (surface === 'reportsDay' || surface === 'reportsPeriod') return !el.closest('button[data-a=pastday]') && (el.dataset.day || '').includes('..');
      return true;
    });
    if (plant) {
      const removed = new Set();
      for (const el of els) {
        if (el.dataset.fig !== plant.fig || keyOf(el.dataset.day) !== plant.day) continue;
        if (plant.mode === 'remove') { el.remove(); removed.add(el); planted += 1; continue; }
        if (plant.mode === 'sign') { if (!el.closest('[data-bridge]') || !/^\s*-/.test(el.textContent)) continue; el.textContent = el.textContent.replace(/^\s*-/, ''); planted += 1; continue; }
        const v = Number(el.dataset.paise) + plant.delta;
        el.dataset.paise = String(v);
        // eslint-disable-next-line no-undef
        if (plant.mode === 'both') el.textContent = fmt(v);
        planted += 1;
      }
      els = els.filter((el) => !removed.has(el));
    }
    const items = [];
    const foreign = [];
    for (const el of els) {
      const day = keyOf(el.dataset.day);
      const raw = el.dataset.paise;
      const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
      const it = { fig: el.dataset.fig, day, rawDay: el.dataset.day, paise: raw === '' || raw === undefined ? null : Number(raw), text, digits: (text.match(/[0-9]/g) || []).join('') };
      if (day !== date) { foreign.push(it); continue; }
      items.push(it);
    }
    // Round 6 item 2: every profit bridge in scope, its visible lines as the shopkeeper reads them
    const vis = (el) => !!el && (el.checkVisibility ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : el.getClientRects().length > 0);
    const rd = (el) => ({ fig: el.dataset.fig, rawDay: el.dataset.day, paise: el.dataset.paise === '' || el.dataset.paise === undefined ? null : Number(el.dataset.paise), text: (el.textContent || '').replace(/\s+/g, ' ').trim(), visible: vis(el) });
    const bridges = [...scope.querySelectorAll('[data-bridge]')].filter((b) => !b.closest('button[data-a=pastday]')).map((b) => ({
      key: b.dataset.bridge,
      visible: vis(b),
      terms: [...b.querySelectorAll('[data-bridge-term]')].map((el) => ({ ...rd(el), sign: el.dataset.bridgeTerm })),
      totals: [...b.querySelectorAll('[data-bridge-total]')].map(rd),
      asides: [...b.querySelectorAll('[data-bridge-aside]')].map((el) => ({ ...rd(el), isTerm: el.hasAttribute('data-bridge-term') || !!el.closest('[data-bridge-term]') })),
    }));
    return { found: true, items, foreign, planted, bridges };
  }, { surface, date, plant });
}

/* Round 6 item 2: the visible text of a bridge line as a signed paise value ("-₹1,620.00" -> -162000; "+" or no sign adds) */
const signedText = (text) => { const t = String(text || '').trim(); const d = (t.match(/[0-9]/g) || []).join(''); const v = Number(d || '0'); return /^[-\u2212]/.test(t) ? -v : v; };
/* Check one rendered bridge: visible lines add up to the visible total (text) and to the total's data-paise (attributes).
   Returns failure strings; `need` lists the term figs that must be visible in this bridge. */
function checkBridgeSum(br, label, need) {
  const out = [];
  if (!br.visible) out.push(`${label}: the profit bridge is not visible`);
  const vt = br.terms.filter((x) => x.visible);
  const tot = br.totals.filter((x) => x.visible);
  if (tot.length !== 1) { out.push(`${label}: ${tot.length} visible "= Estimated profit" totals in the bridge (need exactly 1)`); return out; }
  for (const fg of need) if (!vt.some((x) => x.fig === fg)) out.push(`${label}: bridge line ${fg} is not visible`);
  const figs = vt.map((x) => x.fig);
  const dup = figs.filter((x, i) => figs.indexOf(x) !== i);
  if (dup.length) out.push(`${label}: bridge line(s) ${[...new Set(dup)].join(', ')} shown twice`);
  if (vt.some((x) => x.fig === 'took' || x.fig === 'profit')) out.push(`${label}: money you took or the total is inside the sum`);
  const asides = br.asides.filter((x) => x.visible);
  // round 7 (NAV-09): one sign convention for Money you took: a non-zero amount is shown with a leading "-" (an outflow), as in Today and the summary
  if (asides.length === 1) { const neg = /^\s*[-−]/.test(asides[0].text); if (asides[0].paise > 0 && !neg) out.push(`${label}: money you took in the bridge aside is "${asides[0].text}" without the outflow minus the rest of the app uses`); if (asides[0].paise === 0 && neg) out.push(`${label}: money you took is zero but shown with a minus ("${asides[0].text}")`); }
  if (asides.length !== 1 || asides[0].fig !== 'took') out.push(`${label}: money you took is not shown beside the total (${asides.length} aside elements)`);
  else if (asides[0].isTerm) out.push(`${label}: money you took is marked as a term of the sum (D3)`);
  let textSum = 0;
  let paiseSum = 0;
  for (const x of vt) {
    textSum += signedText(x.text);
    paiseSum += x.sign === '-' ? -x.paise : x.paise;
  }
  const totText = signedText(tot[0].text);
  if (textSum !== totText) out.push(`${label}: the visible bridge lines add up to ${rs(textSum)} but the bridge shows Estimated profit ${rs(totText)} (${vt.map((x) => `${x.fig} "${x.text}"`).join(', ')}; total "${tot[0].text}")`);
  if (paiseSum !== tot[0].paise) out.push(`${label}: the bridge lines' data-paise add up to ${rs(paiseSum)} but the total's data-paise is ${rs(tot[0].paise)}`);
  return out;
}
/* Round 7 item 4 (N28): the parts of money out as the shopkeeper reads them. `tot` = the visible money out ({fig:'moneyOut'}),
   `parts` = the visible part items; `want` = the node engine's { moneyOut, moneyOutParts } for the same day or range. The visible
   parts (text digits) add up to the visible total, so do their data-paise; both equal the engine; a part the engine has is shown
   once; a part the engine does not have is not shown. */
function checkMoneyOut(label, tot, parts, want) {
  const out = [];
  if (!tot) return [`${label}: money out is not shown`];
  const sumText = parts.reduce((a, x) => a + Number(x.digits || '0'), 0);
  const sumPaise = parts.reduce((a, x) => a + x.paise, 0);
  if (sumText !== Number(tot.digits || '0')) out.push(`${label}: the visible money-out parts add up to ${rs(sumText)} but the visible money out is ${rs(Number(tot.digits || '0'))} (${parts.map((x) => `${x.fig} "${x.text}"`).join(', ') || 'no parts shown'})`);
  if (sumPaise !== tot.paise) out.push(`${label}: the money-out parts' data-paise add up to ${rs(sumPaise)} but the money out's data-paise is ${rs(tot.paise)}`);
  if (tot.paise !== want.moneyOut) out.push(`${label}: money out shows ${rs(tot.paise)} but the engine (node) says ${rs(want.moneyOut)}`);
  const seen = parts.map((x) => x.fig);
  const dup = seen.filter((x, i) => seen.indexOf(x) !== i);
  if (dup.length) out.push(`${label}: money-out part(s) ${[...new Set(dup)].join(', ')} shown twice`);
  for (const [fg, k] of Object.entries(MO_PART)) {
    const have = parts.filter((x) => x.fig === fg);
    const v = want.moneyOutParts[k];
    if (v === 0 && have.length) out.push(`${label}: ${fg} is shown (${rs(have[0].paise)}) but the engine's ${k} is 0`);
    if (v !== 0 && !have.length) out.push(`${label}: ${fg} is missing (the engine's ${k} is ${rs(v)})`);
    for (const x of have) if (x.paise !== v) out.push(`${label}: ${fg} shows ${rs(x.paise)} but the engine's ${k} is ${rs(v)}`);
  }
  return out;
}
/* Round 7 item 2 (N11): the payment copy of a supplier payment (an element [data-paycopy] with [data-pc] figures) against the
   engine's { owed, settles, advance }. An advance is shown only for the part above what is owed. */
function checkPayCopyEl(label, el, eff) {
  const out = [];
  for (const k of ['owed', 'settles', 'advance']) if (el[k] !== eff[k]) out.push(`${label}: the copy's ${k} is ${rs(el[k])} but the engine says ${rs(eff[k])}`);
  const need = eff.owed === 0 ? ['advance'] : eff.advance > 0 ? ['settles', 'owed', 'advance'] : ['settles', 'owed'];
  const have = el.pcs.map((x) => x.n);
  if (JSON.stringify([...have].sort()) !== JSON.stringify([...need].sort())) out.push(`${label}: the visible copy shows ${have.join(', ') || 'no figures'} but the engine (owed ${rs(eff.owed)}, advance ${rs(eff.advance)}) needs ${need.join(', ')}${have.includes('advance') && eff.advance === 0 ? ' (an advance is shown for a payment within what is owed)' : ''}`);
  for (const x of el.pcs) {
    if (x.paise !== eff[x.n]) out.push(`${label}: visible ${x.n} data-paise ${rs(x.paise)}, engine ${rs(eff[x.n])}`);
    if (x.digits !== String(Math.abs(eff[x.n]))) out.push(`${label}: visible ${x.n} text digits ${x.digits}, engine ${rs(eff[x.n])}`);
  }
  return out;
}
const termNeed = (b) => ['sales', 'purchases', 'expenses', ...(b.hasAdjustments || b.adjustments !== 0 ? ['adjustmentProfit'] : []), ...(b.hasUnexplained || b.unexplained !== 0 ? ['unexplained'] : [])];

/* ---------------- the run ---------------- */
export async function runConsistency({ browser, url, outFile, plantKind = null, combos = COMBOS, log = console.log }) {
  const N = await nodeEngine();
  const plant = plantKind ? PLANTS[plantKind] : null;
  if (plantKind && !plant) throw new Error(`unknown --plant-defect=${plantKind}; one of ${Object.keys(PLANTS).join(', ')}`);
  const failures = [];
  const stats = { surfaceVsEngine: 0, crossSurface: 0, crossCombo: 0, attrVsText: 0, pageVsNode: 0, closedVsWithoutCorrection: 0, renderedVsWithoutCorrection: 0, present: 0, correctionLine: 0, bridgeSum: 0, moneyOutSum: 0, payCopy: 0, ledger: 0, tookSign: 0, periodVsEngine: 0, periodCrossCombo: 0, nodeBridgeSelf: 0 };
  const bridgeRows = []; // [combo, surface, key, visible text of the lines, total] for the report
  const periodObs = {}; // periodObs[period][combo] = { range, vals }
  const obs = {}; // obs[combo][day][surface][fig] = value
  const pageTruth = {}; // pageTruth[combo][day] = figures
  const surfaceFigs = Object.fromEntries(SURFACES.map(([s]) => [s, new Set()]));
  let plantedCount = 0;
  let daysList = null;
  const pageErrors = [];

  for (const [ci, [lang, fs]] of combos.entries()) {
    const combo = `${lang}-${fs}`;
    obs[combo] = {};
    pageTruth[combo] = {};
    const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.setDefaultTimeout(4000);
    page.on('console', (m) => { if (m.type() === 'error') pageErrors.push(`${combo}: ${m.text()}`); });
    page.on('pageerror', (e) => pageErrors.push(`${combo}: pageerror: ${e.message}`));
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.click(`#bar [data-b=lang][data-v="${lang}"]`);
    await page.click(`#bar [data-b=fs][data-v="${fs}"]`);
    if (!(await page.evaluate(() => !!window.__story))) throw new Error('window.__story is missing from prototype.html');
    if (ci === 0 && plant && plant.mode === 'engine') {
      plantedCount += await page.evaluate((pl) => { const orig = E.dayFigures; E.dayFigures = (b, d, c) => { const f = orig(b, d, c); return d === pl.day ? { ...f, [pl.fig]: f[pl.fig] + pl.delta } : f; }; return E.dayFigures !== orig ? 1 : 0; }, plant); // eslint-disable-line no-undef
    }
    await page.evaluate(() => window.__story.closeToday());
    const days = await page.evaluate(() => window.__story.days());
    daysList = daysList || days;
    if (JSON.stringify(days) !== JSON.stringify(N.dates)) failures.push(`${combo}: window.__story.days() ${JSON.stringify(days)} != the story's days in node ${JSON.stringify(N.dates)}`);
    const plantHere = ci === 0 ? plant : null;

    for (const date of days) {
      obs[combo][date] = {};
      const f = await page.evaluate((d) => JSON.parse(JSON.stringify(window.__story.figures(d))), date);
      pageTruth[combo][date] = f;
      const open = {
        closed: async () => { await page.evaluate((d) => window.__story.showDayClosed(d), date); await page.click('#phone [data-a=tog][data-v=details]'); },
        detail: async () => { await page.evaluate((d) => window.__story.showDayDetail(d), date); },
        past: async () => { await page.evaluate(() => window.__story.showPastDays()); },
        reportsDay: async () => { await page.evaluate((d) => window.__story.showReports('day', d), date); },
      };
      for (const [s, sName] of SURFACES) {
        try { await open[s](); } catch (e) { failures.push(`${combo} ${date} ${sName}: could not open (${String(e.message).split('\n')[0]})`); continue; }
        const pl = plantHere && plantHere.surface === s && plantHere.day === date ? plantHere : null;
        const r = await parseSurface(page, { surface: s, date, plant: pl });
        plantedCount += r.planted;
        if (!r.found) { obs[combo][date][s] = { __absent: true }; continue; }
        if ((s === 'closed' || s === 'detail') && r.foreign.length) failures.push(`${combo} ${date} ${sName}: shows figures of another day: ${r.foreign.map((x) => `${x.fig}@${x.rawDay}`).join(', ')}`);
        // Round 6 item 2: the profit bridge on this surface adds up (Day closed, Day detail, Reports (day); not the Past days row)
        if (s !== 'past') {
          const mine = r.bridges.filter((b) => b.key === date || b.key === `${date}..${date}`);
          if (mine.length !== 1) failures.push(`${combo} ${date} ${sName}: ${mine.length} profit bridges for this day (need exactly 1)`);
          for (const br of mine) {
            stats.bridgeSum += 1;
            failures.push(...checkBridgeSum(br, `${combo} ${date} ${sName}`, termNeed(f.bridge)));
            bridgeRows.push([combo, sName, date, br.terms.filter((x) => x.visible).map((x) => x.text).join(' '), br.totals.map((x) => x.text).join(' ')]);
          }
        }
        // Round 7: money out and its parts add up (the surface's own total against its own parts, and both against the node engine)
        stats.moneyOutSum += 1;
        failures.push(...checkMoneyOut(`${combo} ${date} ${sName}`, r.items.find((x) => x.fig === 'moneyOut'), r.items.filter((x) => MO_PART[x.fig]), N.truth(date)));
        // Round 7: one sign convention for Money you took on a surface (summary and bridge aside)
        { const tk = r.items.filter((x) => x.fig === 'took'); if (tk.length) { stats.tookSign += 1; const signs = new Set(tk.map((x) => /^\s*[-−]/.test(x.text) === (x.paise > 0))); if (signs.has(false)) failures.push(`${combo} ${date} ${sName}: Money you took is shown with different sign conventions (${tk.map((x) => `"${x.text}"`).join(', ')})`); } }
        const vals = {};
        const adjs = [];
        for (const it of r.items) {
          // attribute vs visible text (magnitude)
          stats.attrVsText += 1;
          const okText = it.paise === null ? it.digits === '' : Math.abs(it.paise) === Number(it.digits || '0');
          if (!okText) failures.push(`${combo} ${date} ${sName} ${it.fig}: data-paise ${it.paise} disagrees with the visible text "${it.text}" (digits ${it.digits || 'none'})`);
          if (it.fig === 'adjustment') { adjs.push(it.paise); continue; }
          if (Object.prototype.hasOwnProperty.call(vals, it.fig) && vals[it.fig] !== it.paise) failures.push(`${combo} ${date} ${sName} ${it.fig}: two different values on the same surface (${rs(vals[it.fig])} and ${rs(it.paise)})`);
          if (!Object.prototype.hasOwnProperty.call(vals, it.fig)) vals[it.fig] = it.paise;
          surfaceFigs[s].add(it.fig);
        }
        if (adjs.length) { vals.adjustment = [...adjs].sort((a, b) => a - b).join(','); surfaceFigs[s].add('adjustment'); }
        obs[combo][date][s] = vals;
      }
      // D7 line: the corrected closed day shows the read-only correction line on Day detail; no other day does
      await page.evaluate((d) => window.__story.showDayDetail(d), date);
      const corrLines = await page.$$eval(`#phone [data-correction-of="${date}"]`, (els) => els.length);
      const shouldHave = N.story.correction && N.L.book.entries.some((e) => e.id === N.story.correction.originalId && e.dayId === date);
      stats.correctionLine += 1;
      if (shouldHave && corrLines < 1) failures.push(`${combo} ${date} Day detail: the correction line (data-correction-of) is missing on the corrected day`);
      if (!shouldHave && corrLines > 0) failures.push(`${combo} ${date} Day detail: shows a correction line but no correction points at this day`);
    }
    // Round 6 item 2: Reports for each period: the bridge vs the node engine (periodTotals.bridge), and its sum
    for (const [period, from, to] of PERIODS) {
      try { await page.evaluate(({ period, from, to }) => window.__story.showReports(period, from, to), { period, from, to }); } catch (e) { failures.push(`${combo} Reports (${period}): could not open (${String(e.message).split('\n')[0]})`); continue; }
      const bkeys = await page.evaluate(() => [...document.querySelectorAll('#phone .main [data-bridge]')].filter((b) => !b.closest('button[data-a=pastday]')).map((b) => b.dataset.bridge));
      if (bkeys.length !== 1) { failures.push(`${combo} Reports (${period}): ${bkeys.length} profit bridges (need exactly 1)`); continue; }
      const range = bkeys[0];
      const pl = plantHere && plantHere.surface === 'reportsPeriod' && plantHere.day === period ? { ...plantHere, day: range } : null;
      const r = await parseSurface(page, { surface: 'reportsPeriod', date: range, plant: pl });
      plantedCount += r.planted;
      const [rf, rt] = range.split('..');
      const want = period === 'week' ? [N.E.addDays(N.today, -6), N.today] : period === 'month' ? [`${N.today.slice(0, 8)}01`, N.today] : [from, to];
      if (rf !== want[0] || rt !== want[1]) failures.push(`${combo} Reports (${period}): shows ${range}, expected ${want[0]}..${want[1]}`);
      const pt = N.period(rf, rt);
      const vals = {};
      for (const it of r.items) {
        stats.attrVsText += 1;
        const okText = it.paise === null ? it.digits === '' : Math.abs(it.paise) === Number(it.digits || '0');
        if (!okText) failures.push(`${combo} Reports (${period}) ${it.fig}: data-paise ${it.paise} disagrees with the visible text "${it.text}" (digits ${it.digits || 'none'})`);
        if (Object.prototype.hasOwnProperty.call(vals, it.fig) && vals[it.fig] !== it.paise) failures.push(`${combo} Reports (${period}) ${it.fig}: two different values (${rs(vals[it.fig])} and ${rs(it.paise)})`);
        if (!Object.prototype.hasOwnProperty.call(vals, it.fig)) vals[it.fig] = it.paise;
      }
      for (const [fg, k] of Object.entries(BRIDGE_FIELD)) {
        const needed = ['sales', 'purchases', 'expenses', 'profit', 'took'].includes(fg) || termNeed(pt.bridge).includes(fg);
        if (!Object.prototype.hasOwnProperty.call(vals, fg)) { if (needed) failures.push(`${combo} Reports (${period} ${range}): bridge line ${fg} is missing`); continue; }
        stats.periodVsEngine += 1;
        if (vals[fg] !== pt.bridge[k]) failures.push(`${combo} Reports (${period} ${range}) ${fg}: shows ${rs(vals[fg])} but the engine (node periodTotals.bridge.${k}) says ${rs(pt.bridge[k])}`);
      }
      stats.moneyOutSum += 1;
      failures.push(...checkMoneyOut(`${combo} Reports (${period} ${range})`, r.items.find((x) => x.fig === 'moneyOut'), r.items.filter((x) => MO_PART[x.fig]), pt));
      stats.periodVsEngine += 1;
      if (vals.profit !== pt.profitShown) failures.push(`${combo} Reports (${period} ${range}) profit: shows ${rs(vals.profit)} but periodTotals.profitShown is ${rs(pt.profitShown)}`);
      if (r.bridges.length !== 1) failures.push(`${combo} Reports (${period} ${range}): ${r.bridges.length} bridges parsed (need exactly 1)`);
      for (const br of r.bridges) {
        stats.bridgeSum += 1;
        failures.push(...checkBridgeSum(br, `${combo} Reports (${period} ${range})`, termNeed(pt.bridge)));
        bridgeRows.push([combo, `Reports (${period})`, range, br.terms.filter((x) => x.visible).map((x) => x.text).join(' '), br.totals.map((x) => x.text).join(' ')]);
      }
      (periodObs[period] = periodObs[period] || {})[combo] = { range, vals, days: pt.days.length };
    }
    // Round 7 item 1: the Ledger lists customers and suppliers under their own headings, each equal to the node engine's duesByAge
    {
      stats.ledger += 1;
      await page.click('#phone [data-a=tab][data-v=ledger]');
      const lr = await page.evaluate(() => ({ heads: [...document.querySelectorAll('#phone .main h2[data-ledger]')].map((h) => h.dataset.ledger), rows: [...document.querySelectorAll('#phone [data-ledger-row]')].map((row) => { const f = row.querySelector('[data-fig]'); return { kind: row.dataset.ledgerRow, name: row.querySelector('b').textContent.trim(), paise: Number(f.dataset.paise), digits: (f.textContent.match(/[0-9]/g) || []).join('') }; }) }));
      if (JSON.stringify(lr.heads) !== JSON.stringify(['customer', 'supplier'])) failures.push(`${combo} Ledger: headings ${lr.heads.join(', ')} (need customers then suppliers)`);
      for (const kind of ['customer', 'supplier']) {
        const wantRows = N.E.dues(N.book, kind, N.today).parties.map((x) => [N.story.parties.find((q) => q.id === x.partyId).name, x.amount]);
        const got = lr.rows.filter((x) => x.kind === kind);
        stats.ledger += got.length;
        if (JSON.stringify(got.map((x) => [x.name, x.paise])) !== JSON.stringify(wantRows)) failures.push(`${combo} Ledger (${kind}): rows ${JSON.stringify(got.map((x) => [x.name, x.paise]))} but the node engine's dues are ${JSON.stringify(wantRows)}`);
        for (const x of got) if (x.digits !== String(x.paise)) failures.push(`${combo} Ledger (${kind}) ${x.name}: text digits ${x.digits} vs data-paise ${x.paise}`);
      }
    }
    // Round 7 item 2 (N11): EVERY seeded supplier payment shows copy that matches what the engine says was owed and settled
    {
      const pays = N.L.book.entries.filter((e) => e.section === 'party_payment' && !N.L.book.entries.some((c) => c.cancelsEntryId === e.id));
      for (const e of pays) {
        await page.evaluate((d) => window.__story.showDayDetail(d), e.dayId);
        const pl = plantHere && plantHere.mode === 'payadv' && plantHere.day === e.dayId ? plantHere : null;
        const el = await page.evaluate(({ id, plant }) => {
          const c = document.querySelector(`#phone [data-paycopy="${id}"]`);
          if (!c) return null;
          let planted = 0;
          if (plant) { const s = document.createElement('span'); s.dataset.pc = 'advance'; s.dataset.paise = '100'; s.textContent = '₹1.00'; c.appendChild(s); planted = 1; }
          return { owed: Number(c.dataset.owed), settles: Number(c.dataset.settles), advance: Number(c.dataset.advance), planted, text: c.textContent.trim(), pcs: [...c.querySelectorAll('[data-pc]')].map((x) => ({ n: x.dataset.pc, paise: Number(x.dataset.paise), digits: (x.textContent.match(/[0-9]/g) || []).join('') })) };
        }, { id: e.id, plant: pl });
        stats.payCopy += 1;
        if (!el) { failures.push(`${combo} ${e.dayId} Day detail: the supplier payment ${e.id} shows no payment copy (data-paycopy)`); continue; }
        plantedCount += el.planted;
        const eff = N.E.paymentEffectOf(N.book, e.id);
        failures.push(...checkPayCopyEl(`${combo} ${e.dayId} payment ${e.id}`, el, eff));
      }
    }
    await page.close();
    await ctx.close();
  }
  // periods: the same figures in every combination
  for (const [period] of PERIODS) {
    const per = periodObs[period] || {};
    const cs = Object.keys(per);
    if (cs.length !== combos.length) failures.push(`Reports (${period}): read in ${cs.length} of ${combos.length} combinations`);
    for (let k = 1; k < cs.length; k += 1) {
      if (per[cs[k]].range !== per[cs[0]].range) failures.push(`Reports (${period}): range differs between ${cs[0]} (${per[cs[0]].range}) and ${cs[k]} (${per[cs[k]].range})`);
      for (const fg of Object.keys(BRIDGE_FIELD)) {
        if (!(fg in per[cs[0]].vals) && !(fg in per[cs[k]].vals)) continue;
        stats.periodCrossCombo += 1;
        if (per[cs[k]].vals[fg] !== per[cs[0]].vals[fg]) failures.push(`Reports (${period}) ${fg}: differs between ${cs[0]} (${rs(per[cs[0]].vals[fg])}) and ${cs[k]} (${rs(per[cs[k]].vals[fg])})`);
      }
    }
  }
  if (plant && plantedCount === 0) failures.push(`PLANT NOT APPLIED: no [data-fig=${plant.fig}] for ${plant.day} on ${plant.surface}; the self-test proves nothing`);
  if (plant && plant.zeroOnly && N.truth(plant.day).difference !== 0) failures.push(`PLANT INVALID: ${plant.day} is not a zero-difference day (engine OP1 ${N.truth(plant.day).difference}); the zero-case self-test proves nothing`);
  for (const e of pageErrors) failures.push(`console: ${e}`);

  /* ---------------- comparisons ---------------- */
  const comboKeys = Object.keys(obs);
  const allFigs = new Set();
  for (const s of Object.keys(surfaceFigs)) for (const fg of surfaceFigs[s]) allFigs.add(fg);
  const FIG_ORDER = ['opening', 'counted', 'bookAtCount', 'countDifference', 'adjustment', 'difference', 'sales', 'udharSales', 'purchases', 'expenses', 'adjustmentProfit', 'unexplained', 'profit', 'moneyOut', 'took', 'owed', 'cashIn', 'expected'];
  const figOrder = FIG_ORDER.filter((x) => allFigs.has(x)).concat([...allFigs].filter((x) => !FIG_ORDER.includes(x)));
  const dates = daysList || [];
  const closedStoryDays = N.closedInStory;

  for (const date of dates) {
    const nt = N.truth(date);
    const adjsNode = N.adjustments(date);
    // round 6 item 2: the node engine's bridge agrees with the day's own figures and adds up through money.ts
    {
      stats.nodeBridgeSelf += 1;
      const b = nt.bridge;
      const pairs = [['sales', b.sales, nt.sales], ['purchases', b.purchases, nt.purchases], ['expenses', b.expenses, nt.expenses], ['adjustments', b.adjustments, nt.adjustmentProfit], ['took', b.took, nt.took], ['profit', b.profit, nt.profitShown], ['unexplained', b.unexplained, nt.difference === null ? 0 : nt.difference]];
      for (const [k, a, c] of pairs) if (a !== c) failures.push(`${date} node bridge.${k} ${rs(a)} != the day's figure ${rs(c)}`);
      if (N.E.bridgeTotal(b) !== b.profit) failures.push(`${date} node bridge lines add up to ${rs(N.E.bridgeTotal(b))}, not ${rs(b.profit)}`);
    }
    // page engine vs node engine, every field
    for (const c of comboKeys) {
      stats.pageVsNode += 1;
      const pf = pageTruth[c][date];
      const dk = DIFF_KEYS(pf, nt);
      if (dk.length) failures.push(`${c} ${date} engine: window.__story.figures disagrees with the node bundle of engine-bridge.ts on ${dk.map((k) => `${k} (page ${JSON.stringify(pf[k])}, node ${JSON.stringify(nt[k])})`).join('; ')}`);
    }
    // D7: closed days do not move when the correction is posted
    if (closedStoryDays.includes(date)) {
      stats.closedVsWithoutCorrection += 1;
      const t0 = N.truth0(date);
      const dk = DIFF_KEYS(t0, nt);
      if (dk.length) failures.push(`${date} D7: closed day changes when the correction is posted, on ${dk.join(', ')}`);
    }
    for (const fg of figOrder) {
      for (const c of comboKeys) {
        const pf = pageTruth[c][date];
        const truthV = fieldValue(fg, pf, adjsNode);
        const shown = [];
        for (const [s, sName] of SURFACES) {
          const o = obs[c][date][s];
          if (!o || o.__absent) {
            if (o && o.__absent && surfaceFigs[s].has(fg) && applies(fg, pf, adjsNode)) failures.push(`${c} ${date} ${sName}: no row/block for this day, so ${fg} is missing`);
            continue;
          }
          const has = Object.prototype.hasOwnProperty.call(o, fg);
          if (!has) {
            stats.present += 1;
            if (surfaceFigs[s].has(fg) && applies(fg, pf, adjsNode)) failures.push(`${c} ${date} ${sName}: ${fg} is missing (this surface shows ${fg} on other days, and it applies to this day)`);
            continue;
          }
          stats.present += 1;
          shown.push([s, sName, o[fg]]);
          if (truthV !== undefined) {
            stats.surfaceVsEngine += 1;
            if (o[fg] !== truthV) failures.push(`${c} ${date} ${fg}: ${sName} shows ${rs(o[fg])} but the engine (window.__story.figures) says ${rs(truthV)}`);
          }
          if (closedStoryDays.includes(date)) {
            const v0 = fieldValue(fg, N.truth0(date), adjsNode);
            if (v0 !== undefined) {
              stats.renderedVsWithoutCorrection += 1;
              if (o[fg] !== v0) failures.push(`${c} ${date} ${fg}: ${sName} shows ${rs(o[fg])} but the story without the correction gives ${rs(v0)} (a closed day moved, D7)`);
            }
          }
        }
        for (let i = 0; i < shown.length; i += 1) for (let j = i + 1; j < shown.length; j += 1) {
          stats.crossSurface += 1;
          if (shown[i][2] !== shown[j][2]) failures.push(`${c} ${date} ${fg}: ${shown[i][1]} ${rs(shown[i][2])} != ${shown[j][1]} ${rs(shown[j][2])}`);
        }
      }
      // same surface, en 1.0 vs hi 2.0
      if (comboKeys.length > 1) for (const [s, sName] of SURFACES) {
        const vs = comboKeys.map((c) => obs[c][date][s]).filter((o) => o && !o.__absent && Object.prototype.hasOwnProperty.call(o, fg));
        if (vs.length < 2) continue;
        for (let k = 1; k < vs.length; k += 1) {
          stats.crossCombo += 1;
          if (vs[k][fg] !== vs[0][fg]) failures.push(`${date} ${fg}: ${sName} differs between ${comboKeys[0]} (${rs(vs[0][fg])}) and ${comboKeys[k]} (${rs(vs[k][fg])})`);
        }
      }
    }
  }

  const total = Object.values(stats).reduce((a, b) => a + b, 0);
  /* ---------------- report ---------------- */
  const L = [];
  L.push(plant ? `# Cross-screen consistency: PLANTED DEFECT "${plantKind}" (self-test)` : '# Cross-screen consistency (assertion output)', '');
  L.push('Generated by `design/proposals/consistency.mjs` (also run at the end of `render-shots.mjs`). It drives `prototype.html` through its own render hook `window.__story` and reads each money figure from `[data-fig][data-day]`: `data-paise` and the visible text stripped to its digits. Language/scale combinations: ' + comboKeys.map((c) => c.replace('-', ' at ') + '.0').join(', ') + '. Today is closed with the story\'s own close (`window.__story.closeToday()`, `seed-story.json` todayClose) before anything is read.', '');
  if (plant) L.push(`Planted: ${JSON.stringify(plant)} in the first combination only, applied to ${plantedCount} element(s) after render and before parsing. This run is EXPECTED to fail.`, '');
  L.push('## Result', '', `- Days checked: ${dates.length} (${dates[0]} to ${dates[dates.length - 1]}), in ${comboKeys.length} language/scale combinations`, `- Figure comparisons made: ${total}`);
  L.push(`  - rendered figure vs engine (window.__story.figures): ${stats.surfaceVsEngine}`, `  - surface vs surface, same day, same figure: ${stats.crossSurface}`, `  - same surface, en 1.0 vs hi 2.0: ${stats.crossCombo}`, `  - data-paise vs visible text: ${stats.attrVsText}`, `  - page engine vs node bundle of engine-bridge.ts (whole figure record per day): ${stats.pageVsNode}`, `  - closed day with correction vs without (node, whole record): ${stats.closedVsWithoutCorrection}`, `  - rendered closed-day figure vs story withoutCorrection: ${stats.renderedVsWithoutCorrection}`, `  - presence checks (figure present where it applies): ${stats.present}`, `  - correction line present only on the corrected day: ${stats.correctionLine}`, `  - profit bridge adds up on screen (visible lines vs visible total, and data-paise; per surface, day or period, combination): ${stats.bridgeSum}`, `  - Reports period bridge line vs node engine periodTotals (week, month, custom): ${stats.periodVsEngine}`, `  - Reports period bridge, en 1.0 vs hi 2.0: ${stats.periodCrossCombo}`, `  - node bridge vs the day's own figures and bridgeTotal: ${stats.nodeBridgeSelf}`);
  L.push(`  - Round 7: money-out parts add up to money out (per day on 4 surfaces, and Reports week, month, custom): ${stats.moneyOutSum}; Money you took sign convention (surfaces checked): ${stats.tookSign}; supplier payment copy vs the engine's owed and advance (seeded payments x combinations): ${stats.payCopy}; Ledger rows and headings vs duesByAge: ${stats.ledger}`);
  L.push(`- Mismatches: ${failures.length}`, '');
  if (failures.length) { L.push('## Mismatches', ''); for (const x of failures) L.push(`- ${x}`); L.push(''); }
  L.push('## Which surfaces show which figures', '', 'Observed in this run (union over all days and both combinations). A figure absent from a surface on one day fails only if the surface shows it on other days and the figure applies to that day: `counted`, `bookAtCount`, `countDifference` need a count; `difference` (Left unexplained) is required for every counted day, zero included (decision 19); `adjustment` needs an adjustment that day; `adjustmentProfit` needs a non-zero profit adjustment. Reports (day) reads only its period block (`data-day` = `date..date`), not the Past days row inside it.', '');
  L.push('| Surface | Figures |', '|---|---|');
  for (const [s, sName] of SURFACES) L.push(`| ${sName} | ${figOrder.filter((fg) => surfaceFigs[s].has(fg)).join(', ') || '(none)'} |`);
  L.push('', '## Per day (rupees; cell = en 1.0 / hi 2.0; "·" = not shown on that surface; ≠ marks a disagreement)', '');
  for (const date of dates) {
    const nt = N.truth(date);
    const adjsNode = N.adjustments(date);
    L.push(`### ${date}${date === N.today ? ' (today, closed with todayClose)' : ''}`, '');
    L.push(`| Figure | Engine (page) | Engine (node) | Without correction | ${SURFACES.map(([, n]) => n).join(' | ')} |`, `|---|---|---|---|${SURFACES.map(() => '---').join('|')}|`);
    for (const fg of figOrder) {
      const pv = comboKeys.map((c) => rs(fieldValue(fg, pageTruth[c][date], adjsNode)));
      const pageCell = new Set(pv).size === 1 ? pv[0] : pv.join(' / ') + ' ≠';
      const nodeCell = rs(fieldValue(fg, nt, adjsNode));
      const woCell = closedStoryDays.includes(date) ? rs(fieldValue(fg, N.truth0(date), adjsNode)) : 'n/a (open in story)';
      const cells = SURFACES.map(([s]) => {
        const vs = comboKeys.map((c) => { const o = obs[c][date][s]; return o && !o.__absent && Object.prototype.hasOwnProperty.call(o, fg) ? o[fg] : undefined; });
        if (vs.every((v) => v === undefined)) return '·';
        const ref = fieldValue(fg, pageTruth[comboKeys[0]][date], adjsNode);
        const bad = vs.some((v) => v !== undefined && v !== ref);
        return vs.map((v) => (v === undefined ? '·' : rs(v))).join(' / ') + (bad ? ' ≠' : '');
      });
      L.push(`| ${fg} | ${pageCell} | ${nodeCell} | ${woCell} | ${cells.join(' | ')} |`);
    }
    L.push('');
  }
  L.push('## Profit bridge sums (visible text; lines then "= Estimated profit")', '', '| Combination | Surface | Day or range | Visible lines | Total |', '|---|---|---|---|---|');
  for (const [c, sN, k, lines, tot] of bridgeRows) L.push(`| ${c} | ${sN} | ${k} | ${lines} | ${tot} |`);
  L.push('');
  if (outFile) { mkdirSync(dirname(outFile), { recursive: true }); writeFileSync(outFile, L.join('\n') + '\n'); }
  log(`consistency${plant ? ` (planted: ${plantKind})` : ''}: days ${dates.length}, combos ${comboKeys.length}, comparisons ${total}, bridge-sum checks ${stats.bridgeSum}, mismatches ${failures.length}${outFile ? ` -> ${outFile}` : ''}`);
  return { failures, stats, total, days: dates.length, bridgeSums: stats.bridgeSum, md: L.join('\n') };
}

/* ---------------- CLI ---------------- */
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (k) => { const a = process.argv.find((x) => x === `--${k}` || x.startsWith(`--${k}=`)); return a === undefined ? undefined : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true; };
  const plantKind = arg('plant-defect') === true ? 'reports' : arg('plant-defect') || null;
  const outFile = arg('out') && arg('out') !== true ? resolve(arg('out')) : join(here, 'shots', plantKind ? `CONSISTENCY-PLANTED-${plantKind}.md` : 'CONSISTENCY.md');
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  let r;
  try {
    r = await runConsistency({ browser, url: pathToFileURL(join(here, 'prototype.html')).href, outFile, plantKind });
  } finally { await browser.close(); }
  if (r.failures.length) { console.error(`FAIL: ${r.failures.length} mismatch(es)`); for (const x of r.failures.slice(0, 40)) console.error('  ' + x); if (r.failures.length > 40) console.error(`  ... ${r.failures.length - 40} more in the report`); process.exit(1); }
  console.log('consistency: clean');
}
