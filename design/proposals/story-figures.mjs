/**
 * Prints the engine's figures for every day of seed-story.json, using the SAME bundle the
 * prototype embeds (engine-bridge.ts through esbuild, run in a vm sandbox), plus the
 * checks the story is meant to demonstrate. Exits non-zero if a check fails.
 * Usage (repo root): node design/proposals/story-figures.mjs
 */
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const here = dirname(fileURLToPath(import.meta.url));
const res = await build({ entryPoints: [join(here, 'engine-bridge.ts')], bundle: true, format: 'iife', target: 'es2019', write: false });
const sandbox = {};
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(res.outputFiles[0].text, sandbox);
const E = sandbox.SwaftoEngine;
const story = JSON.parse(readFileSync(join(here, 'seed-story.json'), 'utf8'));

const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const rs = (p) => (p === null || p === undefined ? '-' : (p < 0 ? '-' : '') + String(Math.abs(p)).replace(/(\d\d)$/, '.$1'));
const fail = [];

const L = E.loadStory(story);
const L0 = E.loadStory(story, { withoutCorrection: true });
const dates = L.book.days.map((d) => d.date);

console.log(`today ${L.today} is ${WD[E.weekday(L.today)]} (weekday ${E.weekday(L.today)} from dates.ts toEpochDay)`);
console.log('');
console.log('date        wd  state   opening  sales    purch    exp      profit   took     moneyOut expected bookAtCt counted  cntDiff  diff(OP1) adjCash adjProf owed     supOwed  upiRec/conf');
for (const d of dates) {
  const f = E.dayFigures(L.book, d, L.counts[d]);
  console.log([d, WD[E.weekday(d)], f.state.padEnd(6), rs(f.opening), rs(f.sales), rs(f.purchases), rs(f.expenses), rs(f.profit), rs(f.took), rs(f.moneyOut), rs(f.expected), rs(f.bookAtCount), rs(f.counted), rs(f.countDifference), rs(f.difference), rs(f.adjustmentCash), rs(f.adjustmentProfit), rs(f.owed), rs(f.supplierOwed), `${rs(f.upi.recorded)}/${rs(f.upi.confirmed)}`].map((x) => String(x).padEnd(8)).join(' '));
}

console.log('\n-- checks --');
// carry-forward: each opening equals the previous day's counted (nextOpeningCash)
for (let i = 1; i < dates.length; i += 1) {
  const prev = E.openingAfter(L.book, dates[i - 1]);
  const f = E.dayFigures(L.book, dates[i]);
  if (prev !== f.opening) fail.push(`opening of ${dates[i]} ${f.opening} != counted close of ${dates[i - 1]} ${prev}`);
}
console.log('carry-forward openings = previous counted close:', fail.length ? 'FAIL' : 'ok');

const kinds = { short: [], over: [], matched: [] };
for (const d of dates) {
  const f = E.dayFigures(L.book, d, L.counts[d]);
  if (f.countDifference === null) continue;
  if (f.countDifference < 0) kinds.short.push(`${d} (counted-book ${rs(f.countDifference)}, adjustment cash ${rs(f.adjustmentCash)}, left ${rs(f.difference)}, reason ${f.reason ?? 'none'})`);
  else if (f.countDifference > 0) kinds.over.push(`${d} (counted-book ${rs(f.countDifference)}, left ${rs(f.difference)}, reason ${f.reason ?? 'none'})`);
  else kinds.matched.push(d);
}
console.log('short days:', kinds.short.join('; ') || 'none');
console.log('over days:', kinds.over.join('; ') || 'none');
console.log('matched days:', kinds.matched.join(', ') || 'none');

const gap = [];
for (const d of dates) {
  const f = E.dayFigures(L.book, d);
  const salesMinusOut = E.subtract(f.sales, f.moneyOut);
  if (f.profit > salesMinusOut) gap.push(`${d}: profit ${rs(f.profit)} > sales ${rs(f.sales)} - money out ${rs(f.moneyOut)} = ${rs(salesMinusOut)} (supplier paid ${rs(f.supplierPaid)}, purchases that day ${rs(f.purchases)})`);
}
console.log('profit exceeds sales minus money out on:\n  ' + (gap.join('\n  ') || 'none'));

// correction: closed day byte-identical, today changes
const corr = story.correction;
const closedDay = L.book.entries.find((e) => e.id === corr.originalId).dayId;
const cBefore = JSON.stringify(E.dayFigures(L0.book, closedDay, L0.counts[closedDay]));
const cAfter = JSON.stringify(E.dayFigures(L.book, closedDay, L.counts[closedDay]));
console.log(`\ncorrection ${corr.id}: posted on ${L.today}, corrects ${closedDay} (entry ${corr.originalId}), +${rs(corr.amount)}`);
console.log(`closed day ${closedDay} figures, without correction (${Buffer.byteLength(cBefore)} bytes): ${cBefore}`);
console.log(`closed day ${closedDay} figures, with correction    (${Buffer.byteLength(cAfter)} bytes): ${cAfter}`);
console.log('closed day byte-identical:', cBefore === cAfter ? 'yes' : 'NO');
if (cBefore !== cAfter) fail.push('closed day changed by the correction');
const tB = E.dayFigures(L0.book, L.today);
const tA = E.dayFigures(L.book, L.today);
for (const k of ['sales', 'udharSales', 'profit', 'expected', 'owed']) console.log(`  today ${k}: ${rs(tB[k])} -> ${rs(tA[k])}`);
console.log('  corrections pointing at', closedDay, JSON.stringify(E.correctionsOf(L.book, closedDay)));

// period sums vs the engine's own monthAtAGlance (closed days)
const m = E.month(L.book, E.monthOf(L.today), true);
const pt = E.periodTotals(L.book, L.today.slice(0, 8) + '01', L.today, true);
const same = ['sales:netSales', 'purchases:purchases', 'expenses:expenses', 'profit:estimatedProfit', 'took:withdrawals'].every((pair) => { const [a, b] = pair.split(':'); return pt[a] === m[b]; });
console.log(`\nmonth to date, closed days (${pt.days.length}): sales ${rs(pt.sales)} purchases ${rs(pt.purchases)} expenses ${rs(pt.expenses)} profit ${rs(pt.profit)} took ${rs(pt.took)} moneyOut ${rs(pt.moneyOut)}; monthAtAGlance agrees: ${same ? 'yes' : 'NO'}`);
if (!same) fail.push('periodTotals disagrees with monthAtAGlance');
const wk = E.periodTotals(L.book, E.addDays(L.today, -6), L.today, true);
console.log(`last 7 days ${wk.from}..${wk.to}, closed days (${wk.days.length}): sales ${rs(wk.sales)} profit ${rs(wk.profit)} took ${rs(wk.took)} moneyOut ${rs(wk.moneyOut)}`);

// Round 6 item 2: the profit bridge (engine-bridge) adds up to the shown profit, per day and per period, and its period
// lines are the per-period figures (money.sum over the same closed days).
for (const [name, b, shown] of [
  ...dates.map((d) => { const f = E.dayFigures(L.book, d, L.counts[d] || []); return [d, f.bridge, f.profitShown]; }),
  ['month', pt.bridge, pt.profitShown],
  ['last 7 days', wk.bridge, wk.profitShown],
]) {
  if (E.bridgeTotal(b) !== b.profit || b.profit !== shown) fail.push(`profit bridge ${name}: lines ${E.bridgeTotal(b)}, bridge profit ${b.profit}, shown ${shown}`);
}
for (const [name, x] of [['month', pt], ['last 7 days', wk]]) for (const k of ['sales', 'purchases', 'expenses', 'took']) if (x.bridge[k] !== x[k]) fail.push(`profit bridge ${name}: ${k} ${x.bridge[k]} != periodTotals.${k} ${x[k]}`);
console.log(`profit bridge, month: sales ${rs(pt.bridge.sales)} - purchases ${rs(pt.bridge.purchases)} - expenses ${rs(pt.bridge.expenses)} + adjustments ${rs(pt.bridge.adjustments)} + unexplained ${rs(pt.bridge.unexplained)} = ${rs(pt.bridge.profit)} (took ${rs(pt.bridge.took)}, not in it)`);

const dc = E.dues(L.book, 'customer', L.today);
const ds = E.dues(L.book, 'supplier', L.today);
console.log(`\nwho owes (duesByAge, ${L.today}): ${dc.parties.map((p) => `${p.partyId} ${rs(p.amount)} oldest ${p.oldestDate}`).join(', ')}; total ${rs(dc.total)}; P7 today ${rs(tA.owed)}; agree: ${dc.total === tA.owed ? 'yes' : 'NO'}`);
console.log(`whom I owe: total ${rs(ds.total)}; P8 today ${rs(tA.supplierOwed)}`);
if (dc.total !== tA.owed) fail.push('duesByAge total != P7');
const cc = E.cashChecks(L.book);
console.log(`cashCheckHistory (engine, after adjustments): balanced ${cc.balancedDays}, short ${cc.shortDays}, extra ${cc.extraDays}`);

// today closed per todayClose (the J8 journey's record)
const tc = story.todayClose;
const closedBook = {
  ...L.book,
  days: L.book.days.map((d) => (d.date === L.today ? { ...d, state: 'closed', countedCash: tc.firstCount.amount, differenceReason: tc.reason } : d)),
  adjustments: [...L.book.adjustments, E.parseAdjustment({ id: 'a-today', dayId: L.today, type: tc.adjustment.type, amount: tc.adjustment.amount, createdAt: `${L.today}T${tc.adjustment.time}` })],
};
const tcCounts = [{ counted: tc.firstCount.amount, time: tc.firstCount.time }, ...(tc.recount ? [{ counted: tc.recount.amount, time: tc.recount.time }] : [])];
const fc = E.dayFigures(closedBook, L.today, tcCounts);
console.log(`\ntoday after the J8 close (todayClose): sales ${rs(fc.sales)} expenses ${rs(fc.expenses)} profit ${rs(fc.profit)} took ${rs(fc.took)} bookAtCount ${rs(fc.bookAtCount)} counted ${rs(fc.counted)} countDiff ${rs(fc.countDifference)} adjCash ${rs(fc.adjustmentCash)} left(OP1) ${rs(fc.difference)} expected ${rs(fc.expected)}`);

const R = L.refused[0];
console.log(`refused (not in the book): ${R.entry.section} ${rs(R.entry.amount)} made on ${R.madeOn} (${WD[E.weekday(R.madeOn)]})`);

if (fail.length) { console.error('\nFAILED:\n' + fail.join('\n')); process.exit(1); }
console.log('\nall checks passed');
