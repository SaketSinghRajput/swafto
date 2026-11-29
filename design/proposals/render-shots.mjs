/**
 * Renders prototype.html to PNGs by driving its own UI (clicks only, no DOM edits).
 * Usage: node design/proposals/render-shots.mjs [--quick] [--out=DIR] [--plant-defect=reports|daydetail|attr|engine|zerodiff|bridgesum|paycopy|moneyout]   (repo root)
 *   --quick         en at 1.0 and hi at 2.0 only, PNGs to --out (default: <os tmp>/swafto-render-quick), never to shots/
 *   --plant-defect  passed to the cross-screen consistency assertion (consistency.mjs) as a self-test; the run must fail
 * Output: design/proposals/shots/*.png, INDEX.md, SCREENS-PER-PAGE.md, TILES-IN-VIEW.md, CONSISTENCY.md
 * Exit code: 1 if the cross-screen consistency assertion (or the tapped close vs the story's close) finds a mismatch.
 * A step may carry `check(page)`, run after its taps and before its PNG; what it returns is listed as rendering problems.
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, readdirSync, unlinkSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runConsistency, nodeEngine } from './consistency.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const ARG = (k) => { const a = process.argv.find((x) => x === `--${k}` || x.startsWith(`--${k}=`)); return a === undefined ? undefined : a.includes('=') ? a.slice(a.indexOf('=') + 1) : true; };
const QUICK = !!ARG('quick');
const PLANT = ARG('plant-defect') === true ? 'reports' : ARG('plant-defect') || null;
const OUT = ARG('out') && ARG('out') !== true ? resolve(ARG('out')) : QUICK ? join(tmpdir(), 'swafto-render-quick') : join(here, 'shots');
mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (f.endsWith('.png')) unlinkSync(join(OUT, f));
const URL = pathToFileURL(join(here, 'prototype.html')).href;
// Round 5: the typed close values come from the ONE seeded story (seed-story.json), never from this script.
const STORY = JSON.parse(readFileSync(join(here, 'seed-story.json'), 'utf8'));
const TC = STORY.todayClose;
// keypad digits for a story amount in paise (whole rupees, so the string ends in "00")
const typedOf = p => { const s = String(p); if (!/^[1-9]\d*00$/.test(s)) throw new Error(`story amount is not whole rupees: ${s}`); return s.slice(0, -2); };
// Decision 18: no recount after the reveal, so the story's first count is the only count typed here.
const FIRST = typedOf(TC.firstCount.amount), ADJ_AMT = typedOf(TC.adjustment.amount), ADJ_TYPE = TC.adjustment.type;
const UPI_IDS = TC.upiConfirm || [];
// J9: the amount typed into Post a correction is the story's own correction amount (typed, never prefilled by the app)
const CORR_AMT = typedOf(STORY.correction.amount);
// wait two animation frames so a scroll set by script has been applied and painted before the PNG
const frames = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
// is the element matched by `sel` (or the h2 whose text is `label`) fully inside the visible part of .main?
const inMainView = (p, sel, label) => p.evaluate(({ sel, label }) => {
  const m = document.querySelector('#phone .main');
  const el = label ? [...m.querySelectorAll('h2')].find((x) => x.textContent.trim() === label) : m.querySelector(sel);
  if (!el) return { found: false };
  const mr = m.getBoundingClientRect(), r = el.getBoundingClientRect();
  return { found: true, inView: r.top >= mr.top - 1 && r.bottom <= mr.bottom + 1, atTop: Math.abs(r.top - mr.top) <= 2, atMax: m.scrollTop >= m.scrollHeight - m.clientHeight - 1, scrollTop: Math.round(m.scrollTop), top: Math.round(r.top - mr.top), bottom: Math.round(r.bottom - mr.top), visible: Math.round(mr.height) };
}, { sel, label });
let closedDayBefore = null;
// Round 6 item 3: the node engine (consistency.mjs) for the correction preview check, built once on first use
let nodeP = null; const NODE = () => (nodeP = nodeP || nodeEngine());
let corrEntriesBefore = null, corrPreviewShown = null;
// Round 6 (G7): the purchase typed in the J8 purchase steps. A typed input of this script (like the sale's 250), on a
// fresh session, never compared with the story's close. The supplier is the story's second supplier.
const PURCHASE_AMT = '450';
const PURCHASE_SUPPLIER = STORY.parties.filter((x) => x.kind === 'supplier')[1];
let purchaseChecks = [], purchaseBefore = null;
// Round 7 (items 1, 2, 3): the supplier flow, the payment copy and the Fri 20 correction. Typed inputs of this script.
const MAHESH = STORY.parties.filter((x) => x.kind === 'supplier')[0];
let supChecks = [], supBefore = null;
const FRI = '2026-11-20', FRI_ENTRY = 'e20-2';
let friBefore = null, friEntries = null, friPost = null;
// the saved line of a supplier payment, read from the DOM: its engine figures as data-paise and as visible digits (all languages)
const payCopyOf = (p) => p.evaluate(() => { const c = document.querySelector('#phone [data-paycopy=toast]'); if (!c) return null; return { owed: Number(c.dataset.owed), settles: Number(c.dataset.settles), advance: Number(c.dataset.advance), amount: Number(c.dataset.amount), party: c.dataset.party, pcs: [...c.querySelectorAll('[data-pc]')].map((x) => ({ n: x.dataset.pc, paise: Number(x.dataset.paise), digits: (x.textContent.match(/[0-9]/g) || []).join('') })) }; });
// the visible copy must match the engine's owed / settles / advance, computed in node on the story book (consistency.mjs nodeEngine)
async function checkPayCopy(p, amount, label, wantAdvance) {
  const out = []; const N = await NODE();
  const eff = N.E.supplierPaymentEffect(N.book, MAHESH.id, amount, N.today);
  const due = N.E.dues(N.book, 'supplier', N.today).parties.find((x) => x.partyId === MAHESH.id);
  if ((due ? due.amount : 0) !== eff.owed) out.push(`${label}: node owed ${eff.owed} but duesByAge says ${due ? due.amount : 0}`);
  if (N.E.add(eff.settles, eff.advance) !== eff.amount) out.push(`${label}: engine settles + advance is not the amount`);
  if ((eff.advance > 0) !== wantAdvance) out.push(`${label}: the engine says advance ${eff.advance}, this step expects ${wantAdvance ? 'an advance' : 'none'}`);
  const c = await payCopyOf(p);
  if (!c) return [...out, `${label}: no payment copy in the saved line`];
  for (const k of ['owed', 'settles', 'advance']) if (c[k] !== eff[k]) out.push(`${label}: the copy's ${k} is ${c[k]}, the node engine says ${eff[k]}`);
  const have = c.pcs.map((x) => x.n);
  const need = eff.owed === 0 ? ['amount', 'advance'] : eff.advance > 0 ? ['amount', 'settles', 'owed', 'advance'] : ['amount', 'settles', 'owed'];
  if (JSON.stringify([...have].sort()) !== JSON.stringify([...need].sort())) out.push(`${label}: the copy shows ${have.join(', ')}, expected ${need.join(', ')}`);
  for (const x of c.pcs) { if (x.paise !== eff[x.n]) out.push(`${label}: visible ${x.n} data-paise ${x.paise}, node engine ${eff[x.n]}`); if (x.digits !== String(Math.abs(eff[x.n]))) out.push(`${label}: visible ${x.n} text digits ${x.digits}, node engine ${eff[x.n]}`); }
  return out;
}
// the parts of money out on one Past days row must add up to its money out, and a part the engine has must be shown
const pastRowsMoneyOut = (p) => p.evaluate(() => [...document.querySelectorAll('#phone button[data-a=pastday]')].map((r) => { const g = (n) => r.querySelector(`[data-fig=${n}]`); const tot = g('moneyOut'); const parts = ['moPurchases', 'moExpenses', 'moSupplier', 'moOther'].map(g).filter(Boolean).map((x) => Number(x.dataset.paise)); return { day: r.dataset.v, total: tot ? Number(tot.dataset.paise) : null, parts }; }));
// O2: no wording that implies a restore (en: restore; hi: बहाल, रिस्टोर, पुनर्स्थाप; od: ପୁନଃସ୍ଥାପ, ପୁନରୁଦ୍ଧାର), the old "until it is restored" lead (and its hi / od forms) gone, and the one true lead present
const noRestoreCheck = async (p, label) => {
  const r = await p.evaluate(() => ({ text: document.getElementById('phone').textContent, lead: t('bfLead'), gh: t('ghTrue'), screen: S.screen }));
  const out = [];
  if (/restor/i.test(r.text) || /बहाल|रिस्टोर|पुनर्स्थाप|वापस नहीं लाई जाती|ପୁନଃସ୍ଥାପ|ପୁନରୁଦ୍ଧାର|ଫେରାଇ ଆଣିବା ପର୍ଯ୍ୟନ୍ତ/.test(r.text)) out.push(`${label}: wording that implies a restore is on the screen`);
  const want = label === 'book-found' ? r.lead : r.gh;
  if (!r.text.includes(want)) out.push(`${label}: the lead line is missing`);
  if (label === 'book-found' && p && !(await p.$(`${P}[data-a=go][data-v=gethelp]`))) out.push('book-found: no Get help button');
  return out;
};
// story days for the round-5 Day detail shots (which day is short/over is checked against the engine at the end)
const SHORT_DAY = '2026-11-14', OVER_DAY = '2026-11-19';
const CORR_DAY = (STORY.days.flatMap((d) => d.entries.map((e) => [e.id, d.date])).find(([id]) => STORY.correction && id === STORY.correction.originalId) || [])[1];
const storyDay = (d) => { if (!STORY.days.some((x) => x.date === d)) throw new Error(`${d} is not a story day`); return d; };

const P = '#phone ';
const digits = async (page, field, s) => { for (const d of s) await page.click(`${P}[data-a=k][data-f=${field}][data-v="${d}"]`); };
const act = (page, a, v) => page.click(`${P}[data-a=${a}]` + (v !== undefined ? `[data-v="${v}"]` : ''));
const bar = (page, b, v) => page.click(`#bar [data-b=${b}]` + (v !== undefined ? `[data-v="${v}"]` : ''));
const journey = (page, j) => bar(page, 'j', j);
const tile = (page, kind) => act(page, 'entry', kind);
// The story's todayClose by taps: first count, UPI confirm of the story's receipts, review, the fixed-list reason with its typed amount, close.
const confirmed = async p => { await journey(p, 'J8'); await act(p, 'go', 'dayclose'); await act(p, 'go', 'count'); await digits(p, 'count', FIRST); await act(p, 'saveCount'); await act(p, 'go', 'dayclose'); await act(p, 'go', 'upi'); for (const id of UPI_IDS) await p.click(`${P}[data-a=confirm][data-v="${id}"]`); await act(p, 'upiDone'); await act(p, 'go', 'review'); await act(p, 'closeIt'); if (await p.$(`${P}[data-a=adjtype][data-v=${ADJ_TYPE}]`)) { await p.click(`${P}[data-a=adjtype][data-v=${ADJ_TYPE}]`); await digits(p, 'adj', ADJ_AMT); await act(p, 'saveAdj'); await act(p, 'closeIt'); } };
// the tapped close must give today the same figures as the story's close (engine bundle in node); recorded per combo
const tapClose = [];
const recordTapClose = async (p, lang, fs) => { tapClose.push({ lang, fs, f: await p.evaluate(() => JSON.parse(JSON.stringify(window.__story.figures(window.__story.today())))) }); };

// key = also rendered at scale 2.0. desc = one line on what it shows.
const STEPS = [
  // J1
  { j: 'J1', slug: 'splash-language', key: 1, desc: 'Splash with the three language buttons', run: async p => { await journey(p, 'J1'); } },
  { j: 'J1', slug: 'consent', desc: 'Consent: two optional switches, both Off', run: async (p, lang) => { await act(p, 'lang', lang); } },
  { j: 'J1', slug: 'consent-one-on', desc: 'Consent with first optional switch turned On', run: async p => { await act(p, 'consent', 'a'); } },
  { j: 'J1', slug: 'phone-empty', desc: 'Mobile number entry, empty, Next disabled with reason', run: async p => { await act(p, 'go', 'phone'); } },
  { j: 'J1', slug: 'phone-filled', desc: 'Ten digits typed, Next enabled', run: async p => { await digits(p, 'phone', '9876543210'); } },
  { j: 'J1', slug: 'code', desc: 'Six-digit code screen, three digits typed', run: async p => { await act(p, 'phoneNext'); await digits(p, 'code', '123'); } },
  // Round 7 (O2): "Your book is safe on our server. This version cannot bring it back to this phone yet." and Get help; nothing on either screen implies a restore
  { j: 'J1', slug: 'book-found', key: 1, desc: 'Book found on the server (restore on a new phone, D-4): says plainly it is safe on the server and this version cannot bring it back to this phone yet; Get help', run: async p => { await bar(p, 'bookexists'); await digits(p, 'code', '456'); },
    check: async p => noRestoreCheck(p, 'book-found') },
  { j: 'J1', slug: 'get-help', key: 1, desc: 'Get help, opened from the Book found screen', run: async p => { await act(p, 'go', 'gethelp'); },
    check: async p => noRestoreCheck(p, 'get-help') },
  { j: 'J1', slug: 'setup-empty', desc: 'Shop setup form, empty, Start disabled', run: async p => { if (!(await p.$(`${P}[data-a=go][data-v=setup]`))) await act(p, 'back'); await act(p, 'go', 'setup'); } },
  { j: 'J1', slug: 'setup-filled', desc: 'Shop setup with the story shop name and its first opening cash typed', run: async p => { await p.fill('#nm', STORY.shop); await digits(p, 'cash', typedOf(STORY.firstOpeningCash)); } },
  { j: 'J1', slug: 'bizday-sheet', key: 1, desc: 'Business day sheet: Starts and Ends, default midnight to midnight', run: async p => { await act(p, 'sheet', 'bd'); } },
  { j: 'J1', slug: 'bizday-changed', key: 1, desc: 'Business day changed to 06:00 to 23:00, shown on the setup row', run: async p => { await p.selectOption('#bd0', '6'); await p.selectOption('#bd1', '23'); await act(p, 'bdSave'); } },
  { j: 'J1', slug: 'today-first-run', desc: 'Today on a brand-new empty book after Start', run: async p => { await act(p, 'setupDone'); } },
  // J2
  { j: 'J2', slug: 'today', key: 1, desc: 'Today with seeded entries, cash box card, six tiles, Close the day', run: async p => { await journey(p, 'J2'); } },
  { j: 'J2', slug: 'today-box-shown', key: 1, desc: 'After Show: the book cash figure, Details and Hide', run: async p => { await act(p, 'showbox'); } },
  { j: 'J2', slug: 'sale-entry-empty', key: 1, desc: 'Sale entry, no mode chosen, Add disabled with reason', run: async p => { await tile(p, 'sale'); } },
  { j: 'J2', slug: 'sale-cash-typed', key: 1, desc: 'Sale with Cash chosen and 250 typed', run: async p => { await act(p, 'mode', 'cash'); await digits(p, 'amt', '250'); } },
  { j: 'J2', slug: 'sale-saved', key: 1, desc: 'Sale saved toast', run: async p => { await act(p, 'add'); } },
  { j: 'J2', slug: 'today-after-sale', desc: 'Today after the cash sale (sync settled)', run: async p => { await act(p, 'back'); await p.waitForTimeout(1800); } },
  // J3
  { j: 'J3', slug: 'upi-typed', desc: 'UPI sale with 400 typed', run: async p => { await journey(p, 'J3'); await tile(p, 'sale'); await act(p, 'mode', 'upi'); await digits(p, 'amt', '400'); } },
  { j: 'J3', slug: 'upi-saved', desc: 'UPI sale saved; toast says UPI is not in the drawer', run: async p => { await act(p, 'add'); } },
  // J4
  { j: 'J4', slug: 'udhar-entry', desc: 'Udhar sale entry, no customer chosen', run: async p => { await journey(p, 'J4'); await tile(p, 'udhar'); } },
  { j: 'J4', slug: 'customer-picker', desc: 'Customer picker sheet with existing names', run: async p => { await act(p, 'sheet', 'picker'); } },
  { j: 'J4', slug: 'new-customer-sheet', desc: 'Add a customer sheet, name field empty', run: async p => { await act(p, 'sheet', 'newparty'); } },
  { j: 'J4', slug: 'new-customer-typed', key: 1, desc: 'Add a customer sheet with a name that already exists: main button Use the existing person, adding a new person is secondary', run: async p => { await p.fill('#npn', 'Sunita Das'); } },
  { j: 'J4', slug: 'udhar-typed', desc: 'Udhar sale with customer chosen and 300 typed', run: async p => { await act(p, 'saveParty'); await digits(p, 'amt', '300'); } },
  { j: 'J4', slug: 'udhar-saved', desc: 'Udhar saved; owed, nothing in the drawer', run: async p => { await act(p, 'add'); } },
  // J5
  { j: 'J5', slug: 'collect-entry', desc: 'Collect entry, nothing chosen', run: async p => { await journey(p, 'J5'); await tile(p, 'collect'); } },
  { j: 'J5', slug: 'collect-typed', desc: 'Collect with customer, Cash and 100 typed', run: async p => { await act(p, 'sheet', 'picker'); await act(p, 'pick', 'Ramesh Patra'); await act(p, 'mode', 'cash'); await digits(p, 'amt', '100'); } },
  { j: 'J5', slug: 'collect-saved', desc: 'Collection saved', run: async p => { await act(p, 'add'); } },
  // J6
  // Round 7 items 1 and 2 (N12, N27, N11): the Supplier tile. Today keeps exactly six tiles; the tile reads "Supplier".
  { j: 'J6', slug: 'supplier-picker', key: 1, desc: 'The Supplier tile (Today keeps six tiles) opens the supplier picker', run: async p => {
      await journey(p, 'J6'); supChecks = [];
      const t0 = await p.evaluate(() => ({ n: document.querySelectorAll('#phone .tiles .tile').length, labels: [...document.querySelectorAll('#phone .tiles .tile .tl')].map((x) => x.textContent.trim()), want: t('tilePay'), pay: [t('paySup')] }));
      if (t0.n !== 6) supChecks.push(`supplier: Today has ${t0.n} tiles, expected 6`);
      if (!t0.labels.includes(t0.want)) supChecks.push(`supplier: no Today tile reads "${t0.want}" (${t0.labels.join(', ')})`);
      await tile(p, 'supplier');
    },
    check: async p => { const out = [...supChecks]; const r = await p.evaluate(() => ({ screen: S.screen, names: [...document.querySelectorAll('#phone [data-a=suppick]')].map((x) => x.dataset.v), add: !!document.querySelector('#phone [data-a=sheet][data-v=newparty]') })); const want = STORY.parties.filter((x) => x.kind === 'supplier').map((x) => x.name); if (r.screen !== 'suppick') out.push(`supplier-picker: opened ${r.screen}`); if (JSON.stringify(r.names) !== JSON.stringify(want)) out.push(`supplier-picker: lists ${r.names.join(', ')}, the story has ${want.join(', ')}`); if (!r.add) out.push('supplier-picker: no Add a supplier'); return out; } },
  { j: 'J6', slug: 'supplier-owed-choices', key: 1, desc: 'A supplier chosen: what you owe them FIRST (the engine\'s duesByAge, P8), then the two choices Bought and Paid', run: async p => { await p.click(`${P}[data-a=suppick][data-v="${MAHESH.name}"]`); },
    check: async p => {
      const out = []; const N = await NODE();
      const due = N.E.dues(N.book, 'supplier', N.today).parties.find((x) => x.partyId === MAHESH.id);
      const want = due ? due.amount : 0;
      const r = await p.evaluate(() => { const b = document.querySelector('#phone [data-supplier-owed]'); const f = b && b.querySelector('[data-fig=supOwedBy]'); const bt = [...document.querySelectorAll('#phone [data-a=supgo]')]; return { has: !!b, paise: f ? Number(f.dataset.paise) : null, digits: f ? (f.textContent.match(/[0-9]/g) || []).join('') : null, first: b && bt.length ? !!(b.compareDocumentPosition(bt[0]) & Node.DOCUMENT_POSITION_FOLLOWING) : false, choices: bt.map((x) => x.dataset.v), text: b ? b.textContent.trim() : '' }; });
      if (!r.has) return ['supplier-owed-choices: no owed line'];
      if (r.paise !== want || r.digits !== String(want)) out.push(`supplier-owed-choices: shows ${r.paise} (text digits ${r.digits}), the node engine says ${want}`);
      if (!r.first) out.push('supplier-owed-choices: the owed line is not before the choices');
      if (JSON.stringify(r.choices) !== JSON.stringify(['bought', 'paid'])) out.push(`supplier-owed-choices: choices ${r.choices.join(', ')}`);
      if (!r.text.includes(MAHESH.name)) out.push('supplier-owed-choices: the supplier is not named');
      return out;
    } },
  { j: 'J6', slug: 'supplier-bought', key: 1, desc: 'Bought: the purchase entry (as in the close list) with the supplier already chosen; Cash, UPI or On credit is chosen explicitly, none preselected, amount empty', run: async p => { await act(p, 'supgo', 'bought'); },
    check: async p => { const r = await p.evaluate(() => ({ kind: S.kind, amt: S.amt, mode: S.mode, sel: document.querySelectorAll('#phone .seg .sel').length, modes: [...document.querySelectorAll('#phone .seg [data-a=mode]')].map((b) => b.dataset.v), party: S.party, row: (document.querySelector('#phone [data-a=sheet][data-v=picker]') || {}).textContent || '' })); const out = []; if (r.kind !== 'purchase') out.push(`supplier-bought: kind ${r.kind}`); if (r.amt !== '') out.push('supplier-bought: amount prefilled'); if (r.mode !== null || r.sel) out.push('supplier-bought: a mode is preselected'); if (JSON.stringify(r.modes) !== JSON.stringify(['cash', 'upi', 'udhar'])) out.push(`supplier-bought: modes ${r.modes.join(', ')}`); if (!r.row.includes(MAHESH.name)) out.push('supplier-bought: the supplier is not shown as chosen'); return out; } },
  { j: 'J6', slug: 'supplier-bought-saved', desc: 'Bought, Cash, 200 typed, saved: a cash purchase from the chosen supplier (it leaves the drawer; what is owed to the supplier is unchanged)', run: async p => { supBefore = await p.evaluate(() => ({ n: S.book.entries.length, exp: E.expectedNow(S.book, S.day) })); await act(p, 'mode', 'cash'); await digits(p, 'amt', '200'); await act(p, 'add'); },
    check: async p => { const r = await p.evaluate(() => { const e = S.book.entries[S.book.entries.length - 1]; return { n: S.book.entries.length, section: e.section, mode: e.mode, partyId: e.partyId || null, amount: e.amount, exp: E.expectedNow(S.book, S.day), party: S.party, mode2: S.mode, amt: S.amt }; }); const out = []; if (r.n !== supBefore.n + 1) out.push(`supplier-bought-saved: ${r.n - supBefore.n} entries appended`); if (r.section !== 'purchase' || r.mode !== 'cash' || r.partyId !== MAHESH.id || r.amount !== 20000) out.push(`supplier-bought-saved: entry is ${r.section}/${r.mode}/${r.partyId}/${r.amount}`); const N = await NODE(); if (r.exp !== N.E.subtract(supBefore.exp, 20000)) out.push(`supplier-bought-saved: the drawer went ${supBefore.exp} to ${r.exp}, expected ${N.E.subtract(supBefore.exp, 20000)}`); if (r.mode2 !== null || r.amt !== '') out.push('supplier-bought-saved: mode or amount carried over'); return out; } },
  { j: 'J6', slug: 'supplier-paid', key: 1, desc: 'Paid: the supplier-payment entry with the supplier already chosen; the mode is chosen explicitly, amount empty', run: async p => { await act(p, 'back'); await act(p, 'supgo', 'paid'); },
    check: async p => { const r = await p.evaluate(() => ({ kind: S.kind, amt: S.amt, mode: S.mode, sel: document.querySelectorAll('#phone .seg .sel').length, modes: [...document.querySelectorAll('#phone .seg [data-a=mode]')].map((b) => b.dataset.v), row: (document.querySelector('#phone [data-a=sheet][data-v=picker]') || {}).textContent || '' })); const out = []; if (r.kind !== 'supplier') out.push(`supplier-paid: kind ${r.kind}`); if (r.amt !== '' || r.mode !== null || r.sel) out.push('supplier-paid: amount or mode prefilled'); if (!r.row.includes(MAHESH.name)) out.push('supplier-paid: the supplier is not shown as chosen'); return out; } },
  { j: 'J6', slug: 'supplier-paid-owed', key: 1, desc: 'Paid ₹300 against ₹600 owed: "Settles ₹300 of the ₹600 you owe Mahesh Traders", no advance (the copy is computed from what is owed, through the engine)', run: async p => { await act(p, 'mode', 'cash'); await digits(p, 'amt', '300'); await act(p, 'add'); },
    check: async p => checkPayCopy(p, 30000, 'supplier-paid-owed', false) },
  { j: 'J6', slug: 'supplier-paid-excess', key: 1, desc: 'Paid ₹900 against ₹600 owed (a fresh session): "Settles ₹600 of the ₹600 you owe ..., and an advance of ₹300": only the part above what is owed is an advance', run: async p => { await journey(p, 'J6'); await tile(p, 'supplier'); await p.click(`${P}[data-a=suppick][data-v="${MAHESH.name}"]`); await act(p, 'supgo', 'paid'); await act(p, 'mode', 'cash'); await digits(p, 'amt', '900'); await act(p, 'add'); },
    check: async p => checkPayCopy(p, 90000, 'supplier-paid-excess', true) },
  // J7
  { j: 'J7', slug: 'withdraw-entry', key: 1, desc: 'Money you took entry with info banner (not an expense)', run: async p => { await journey(p, 'J7'); await tile(p, 'withdraw'); } },
  { j: 'J7', slug: 'withdraw-typed', desc: 'Money you took with 1000 typed', run: async p => { await digits(p, 'amt', '1000'); } },
  { j: 'J7', slug: 'withdraw-saved', desc: 'Withdrawal saved', run: async p => { await act(p, 'add'); } },
  { j: 'J7', slug: 'today-after-withdraw', desc: 'Today showing Taken by you line', run: async p => { await act(p, 'back'); await p.waitForTimeout(1800); } },
  // J8
  { j: 'J8', slug: 'dayclose-start', key: 1, desc: 'Close the day checklist, entry steps open', run: async p => { await journey(p, 'J8'); await act(p, 'go', 'dayclose'); } },
  { j: 'J8', slug: 'count-empty', key: 1, desc: 'Blind cash count, empty, book figure NOT shown', run: async p => { await act(p, 'go', 'count'); } },
  { j: 'J8', slug: 'today-count-open', key: 1, desc: 'Today while a count is open: the hero shows no book figure ("count first")', run: async p => { await act(p, 'back'); await act(p, 'back'); } },
  { j: 'J8', slug: 'count-reopened', desc: 'Back into the count from the hero button', run: async p => { await p.click(`${P}.hero [data-a=go][data-v=count]`); } },
  { j: 'J8', slug: 'count-typed-before-save', key: 1, desc: `Blind first count with ${FIRST} typed (story todayClose), before Save; no book figure`, run: async p => { await digits(p, 'count', FIRST); } },
  { j: 'J8', slug: 'count-result-after-save', key: 1, desc: 'After the first Save the book figure is revealed: Short by in words, the UPI observation', run: async p => { await act(p, 'saveCount'); } },
  { j: 'J8', slug: 'dayclose-after-count', desc: 'Checklist after count, UPI confirm is next', run: async p => { await act(p, 'go', 'dayclose'); } },
  { j: 'J8', slug: 'upi-confirm', desc: 'UPI receipts to confirm, none confirmed yet', run: async p => { await act(p, 'go', 'upi'); } },
  { j: 'J8', slug: 'upi-confirmed', desc: 'UPI receipt confirmed, total updated', run: async p => { for (const id of UPI_IDS) await p.click(`${P}[data-a=confirm][data-v="${id}"]`); } },
  { j: 'J8', slug: 'review', key: 1, desc: 'Review: sales, expenses, estimated profit, taken by you, Close the day', run: async p => { await act(p, 'upiDone'); await act(p, 'go', 'review'); } },
  { j: 'J8', slug: 'reason-screen', key: 1, desc: 'Closing with a difference: ONE reason from the fixed list (no free text) or leave it unexplained', run: async p => { await act(p, 'closeIt'); } },
  { j: 'J8', slug: 'adjustment-amount', key: 1, desc: 'Type the amount of the adjustment (nothing prefilled)', run: async p => { await p.click(`${P}[data-a=adjtype][data-v=${ADJ_TYPE}]`); },
    // round 7b (J8-12): the disabled footer of an adjustment says "Type the amount", never "Type an amount to add" (an adjustment can reduce cash)
    check: async p => { const r = await p.evaluate(() => ({ foot: (document.querySelector('#phone .foot .btn') || {}).textContent, want: t('typeAmt'), old: t('typeToAdd') })); const out = []; if (r.foot !== r.want) out.push(`adjustment-amount: footer reads "${r.foot}", expected "${r.want}"`); if (r.foot === r.old) out.push(`adjustment-amount: footer still uses the add wording "${r.old}"`); return out; } },
  { j: 'J8', slug: 'adjustment-typed', desc: `Adjustment amount ${ADJ_AMT} typed (story todayClose)`, run: async p => { await digits(p, 'adj', ADJ_AMT); } },
  { j: 'J8', slug: 'review-with-adjustment', key: 1, desc: 'Review again: counted, book, Short by with the adjustment named, sales, money out, money you took', run: async p => { await act(p, 'saveAdj'); } },
  { j: 'J8', slug: 'review-details', key: 1, desc: 'Review with Details open: the adjustment and its cash effect, then the profit bridge (sales, purchases, expenses, adjustments that change profit, left unexplained, = estimated profit; money you took beside it)', run: async p => { await act(p, 'tog', 'details'); },
    // round 7 (J8-15 / J8-17): the Details arrow rotates when it is open, and its closed state is the plain arrow
    check: async p => { const r = await p.evaluate(() => { const row = document.querySelector('#phone .row.tg'); const s = row && row.querySelector('svg:last-child'); return { open: row ? row.classList.contains('open') : null, tf: s ? getComputedStyle(s).transform : null }; }); return r.open && (!r.tf || r.tf === 'none') ? ['review-details: Details is open but its arrow did not rotate'] : []; } },
  { j: 'J8', slug: 'day-closed', key: 1, desc: 'Day closed: ONE summary block (counted, book, short in words, sales, money out, money you took); everything else collapsed', run: async p => { await act(p, 'tog', 'details'); await act(p, 'closeIt'); } },
  { j: 'J8', slug: 'day-closed-details', key: 1, desc: 'Day closed with Details open: the adjustment and its cash effect, then the profit bridge (lines that add up to estimated profit; money you took beside it)', run: async p => { await act(p, 'tog', 'details'); } },
  // Round 6 (G7): record a purchase from the close list. A FRESH J8 session (the story reseeded), so the close above stays
  // the story's close; nothing below is compared with todayClose.
  { j: 'J8', slug: 'purchase-entry', key: 1, desc: 'Close list, Purchases step tapped: the purchase entry, no mode chosen, amount empty (nothing prefilled), no supplier row yet', run: async p => {
      await journey(p, 'J8');
      purchaseChecks = [];
      if (await p.$(`${P}.tiles [data-v=purchase]`)) purchaseChecks.push('purchase: Today has a purchase tile (G7: entered from the close list only)');
      // the story's purchase on today is in Today's entries list, its mode named (eWord: "Purchase · On credit")
      const rowOk = await p.evaluate(() => { const want = S.book.entries.filter((e) => e.dayId === S.day && e.section === 'purchase').map((e) => `${t('purchaseW')} · ${e.mode === 'udhar' ? t('onCreditW') : t(e.mode)}`); const rows = [...document.querySelectorAll('#phone .main .row b')].map((b) => b.textContent.trim()); return { want, ok: want.length > 0 && want.every((w) => rows.includes(w)) }; });
      if (!rowOk.ok) purchaseChecks.push(`purchase: today's purchase is not in Today's entries list with its mode (${rowOk.want.join(', ') || 'no purchase on today'})`);
      await act(p, 'go', 'dayclose');
      const c = await p.evaluate(() => { const st = stepInfo(); const sub = document.querySelector('#phone .hdr .sub'); return { n: st.length, keys: st.map((s) => s.k), done: st.filter((s) => s.done).length, sub: sub ? sub.textContent.trim() : '', want: t('steps', { n: st.filter((s) => s.done).length, t: st.length }), link: !!document.querySelector('#phone .step [data-a=entry][data-v=purchase]') }; });
      if (c.keys.indexOf('purchase') !== c.keys.indexOf('udharsale') + 1) purchaseChecks.push(`purchase: the Purchases step is not after Udhar sales (engine section order): ${c.keys.join(',')}`);
      if (c.sub !== c.want) purchaseChecks.push(`purchase: step counter reads "${c.sub}", expected "${c.want}"`);
      if (!c.link) purchaseChecks.push('purchase: the Purchases step does not open the purchase entry');
      await act(p, 'entry', 'purchase');
    },
    check: async p => { const out = [...purchaseChecks]; const r = await p.evaluate(() => ({ amt: S.amt, mode: S.mode, sel: document.querySelectorAll('#phone .seg .sel').length, modes: [...document.querySelectorAll('#phone .seg [data-a=mode]')].map((b) => b.dataset.v), picker: !!document.querySelector('#phone [data-a=sheet][data-v=picker]'), addOn: !!document.querySelector('#phone .foot [data-a=add]') })); if (r.amt !== '') out.push(`purchase: amount prefilled "${r.amt}"`); if (r.mode !== null || r.sel) out.push('purchase: a mode is preselected'); if (r.modes.join(',') !== 'cash,upi,udhar') out.push(`purchase: modes offered ${r.modes.join(',')}, expected cash,upi,udhar`); if (r.picker) out.push('purchase: supplier row shown before On credit is chosen'); if (r.addOn) out.push('purchase: Add enabled on an empty entry'); return out; } },
  { j: 'J8', slug: 'purchase-mode-chosen', desc: 'Purchase with On credit from the supplier chosen: the supplier row appears; Add asks for a person first', run: async p => { await act(p, 'mode', 'udhar'); },
    check: async p => { const out = []; if (!(await p.$(`${P}[data-a=sheet][data-v=picker]`))) out.push('purchase: On credit chosen but no supplier row'); const f = await p.evaluate(() => ({ foot: (document.querySelector('#phone .foot .btn') || {}).textContent || '', want: t('chooseSup'), amt: S.amt })); if (f.foot.trim() !== f.want) out.push(`purchase: On credit with no supplier, the footer reads "${f.foot.trim()}", expected "${f.want}"`); return out; } },
  { j: 'J8', slug: 'purchase-typed', desc: `Purchase on credit with the supplier ${PURCHASE_SUPPLIER.name} chosen in the picker and ${PURCHASE_AMT} typed`, run: async p => { await act(p, 'sheet', 'picker'); await p.click(`${P}.sheet [data-a=pick][data-v="${PURCHASE_SUPPLIER.name}"]`); await digits(p, 'amt', PURCHASE_AMT); purchaseBefore = await p.evaluate(() => ({ expected: E.expectedNow(S.book, S.day), n: S.book.entries.length })); } },
  { j: 'J8', slug: 'purchase-saved', key: 1, desc: 'Purchase saved: owed to the supplier, nothing from the drawer (only a cash purchase moves it)', run: async p => { await act(p, 'add'); },
    check: async (p) => {
      const r = await p.evaluate(() => { const e = S.book.entries[S.book.entries.length - 1]; return { n: S.book.entries.length, section: e.section, mode: e.mode, partyId: e.partyId || null, amount: e.amount, expected: E.expectedNow(S.book, S.day), toast: !!document.querySelector('#phone .toast'), amt: S.amt, modeAfter: S.mode, partyAfter: S.party }; });
      const out = [];
      if (r.n !== purchaseBefore.n + 1) out.push(`purchase: ${r.n - purchaseBefore.n} entries appended, expected 1`);
      if (r.section !== 'purchase' || r.mode !== 'udhar' || r.partyId !== PURCHASE_SUPPLIER.id || String(r.amount) !== `${PURCHASE_AMT}00`) out.push(`purchase: saved entry is ${r.section}/${r.mode}/${r.partyId}/${r.amount}, expected purchase/udhar/${PURCHASE_SUPPLIER.id}/${PURCHASE_AMT}00`);
      if (r.expected !== purchaseBefore.expected) out.push(`purchase: a purchase on credit moved the drawer (${purchaseBefore.expected} to ${r.expected})`);
      if (!r.toast) out.push('purchase: no saved line');
      if (r.amt !== '' || r.modeAfter !== null || r.partyAfter !== null) out.push('purchase: amount, mode or supplier carried over after Save');
      return out;
    } },
  // J9
  { j: 'J9', slug: 'cancel-sheet', desc: 'Open-day entry tapped: Cancel this entry sheet', run: async p => { await journey(p, 'J9'); await p.click(`${P}.row[data-a=sheet]:not([data-corr])`); } },
  { j: 'J9', slug: 'after-cancel', desc: 'Entry cancelled and shown struck through', run: async p => { await act(p, 'cancelDo'); } },
  { j: 'J9', slug: 'closed-today-locked', desc: 'Closed day Today with locked tiles; no "book changed since" (nothing changed after the count)', run: async p => { await confirmed(p); await act(p, 'go', 'today'); },
    check: async p => ((await p.evaluate(() => document.getElementById('phone').textContent.includes(t('changedSince')))) ? ['J9-05: "book changed since" is shown after the close, but no entry was recorded or cancelled after the count'] : []) },
  { j: 'J9', slug: 'locked-sheet', desc: 'Post a correction sheet: the closed day does not change; the entries that can be corrected', run: async p => { await p.click(`${P}.tile`); } },
  { j: 'J9', slug: 'correction-amount', desc: 'Post a correction: the picked entry and an empty amount (nothing prefilled)', run: async p => { await p.click(`${P}.sheet .row[data-a=corrpick]`); } },
  { j: 'J9', slug: 'correction-typed', desc: `Post a correction with the story's correction amount ${CORR_AMT} typed`, run: async p => { closedDayBefore = await p.evaluate(() => JSON.stringify(window.__story.figures(window.__story.today()))); await digits(p, 'corr', CORR_AMT); } },
  // Round 6 item 3 (N9): the amount screen's button opens a preview BEFORE anything is posted. Its figures must equal the
  // node engine's correctionPreview on the story book with today closed by the story's close (the tapped close is checked
  // against that book in reports-week), and the preview must write nothing.
  { j: 'J9', slug: 'correction-preview', key: 1, desc: 'Check before posting: the entry before and after (+ the amount typed), the section total on the day it is posted on, cash by your book on that day (engine, additive only), the closed day unchanged, the append-only line; Post this correction and Back',
    run: async p => { corrEntriesBefore = await p.evaluate(() => S.book.entries.length); await act(p, 'go', 'corrprev'); },
    check: async p => {
      const out = [];
      const r = await p.evaluate(() => { const m = document.querySelector('#phone [data-corr-preview]'); if (!m) return null; return { id: m.dataset.corrPreview, post: m.dataset.postDay, amount: Number(m.dataset.amount), n: S.book.entries.length, confirm: !!document.querySelector('#phone .foot [data-a=corrSave]'), back: !!document.querySelector('#phone .foot [data-a=back]'), cps: Object.fromEntries([...document.querySelectorAll('#phone [data-cp]')].map((x) => [x.dataset.cp, { paise: Number(x.dataset.paise), text: x.textContent }])) }; });
      if (!r) return ['correction-preview: no preview screen'];
      if (r.n !== corrEntriesBefore) out.push(`correction-preview: the preview wrote to the book (${corrEntriesBefore} entries before, ${r.n} at the preview)`);
      if (!r.confirm || !r.back) out.push('correction-preview: Post this correction or Back is missing');
      // round 7 (J9-07): the "stays closed" line is above the fold, in view without scrolling
      { const v = await inMainView(p, '[data-corr-stays]'); if (!v.found) out.push('correction-preview: no "stays closed" line'); else if (!v.inView) out.push(`correction-preview: the "stays closed" line is below the fold (${v.top} to ${v.bottom}, visible 0 to ${v.visible})`); }
      // round 7b (J9-07): where the correction posts is on screen and in view; the day and the amount come from the preview's own data; the entry row says it includes the correction
      { const v = await inMainView(p, '[data-corr-posts-on]'); if (!v.found) out.push('correction-preview: no "posted on" line'); else if (!v.inView) out.push(`correction-preview: the "posted on" line is below the fold (${v.top} to ${v.bottom}, visible 0 to ${v.visible})`);
        const q = await p.evaluate(() => { const l = document.querySelector('#phone [data-corr-posts-on]'); const m = document.querySelector('#phone [data-corr-preview]'); const first = document.querySelector('#phone .card .line span'); return l && m ? { text: l.textContent.trim(), day: l.dataset.corrPostsOn, paise: Number(l.dataset.paise), want: t('corrPostsOn', { x: fmt(Number(l.dataset.paise)), p: dayLabel(m.dataset.postDay) }), mday: m.dataset.postDay, mamt: Number(m.dataset.amount), label: first.textContent.trim(), wantLabel: t('corrThis', { d: dayLabel(m.dataset.corrStaysDay || document.querySelector('#phone [data-corr-stays]').dataset.corrStays) }), old: t('corrStays', { d: '' }) } : null; });
        if (q) { if (q.day !== q.mday || q.paise !== q.mamt) out.push(`correction-preview: "posted on" line says ${q.day} / ${q.paise}, the preview posts ${q.mday} / ${q.mamt}`); if (q.text !== q.want) out.push(`correction-preview: "posted on" text "${q.text}", expected "${q.want}"`); if (q.label !== q.wantLabel) out.push(`correction-preview: entry row reads "${q.label}", expected "${q.wantLabel}"`); } }
      const N = await NODE();
      const pv = N.E.correctionPreview(N.book, r.id, r.amount, r.post);
      if (String(r.amount) !== `${CORR_AMT}00`) out.push(`correction-preview: amount ${r.amount} is not the typed ${CORR_AMT}`);
      if (!pv.originalDayUnchanged) out.push('correction-preview: the engine says the corrected day would change (D7)');
      const want = { 'entry-before': pv.entry.before, 'entry-after': pv.entry.after, added: pv.added, 'day-before': pv.day.before, 'day-after': pv.day.after, 'cash-before': pv.cash.before, 'cash-after': pv.cash.after };
      for (const [k, v] of Object.entries(want)) {
        const got = r.cps[k];
        if (!got) { out.push(`correction-preview: ${k} not shown`); continue; }
        if (got.paise !== v) out.push(`correction-preview: ${k} data-paise ${got.paise}, node engine ${v}`);
        if (Number(got.text.replace(/\D/g, '')) !== Math.abs(v)) out.push(`correction-preview: ${k} text "${got.text}", node engine ${v}`);
      }
      if (pv.entry.after < pv.entry.before || pv.day.after < pv.day.before) out.push('correction-preview: a reduction is shown (the engine is additive only)');
      corrPreviewShown = { post: r.post, field: pv.field, dayAfter: pv.day.after, cashAfter: pv.cash.after };
      return out;
    } },
  { j: 'J9', slug: 'correction-confirm', key: 1, desc: 'After Post this correction: the next business day (design addition O-10) with the correction as a new entry and the note naming the entry, the amount and the day it was posted on, with Post another correction; the closed day unchanged',
    run: async p => { const closed = await p.evaluate(() => window.__story.today()); await act(p, 'corrSave'); closedDayBefore = { closed, before: closedDayBefore }; },
    check: async p => {
      const out = [];
      const r = await p.evaluate(({ d, pv }) => ({ today: window.__story.today(), after: JSON.stringify(window.__story.figures(d)), rows: document.querySelectorAll('#phone .row[data-corr]').length, changed: document.getElementById('phone').textContent.includes(t('changedSince')), note: !!document.querySelector('#phone [data-correction-id] [data-a=corrpick]'), dayNow: pv ? window.__story.figures(pv.post)[pv.field] : null, cashNow: pv ? E.expectedNow(S.book, pv.post) : null }), { d: closedDayBefore.closed, pv: corrPreviewShown });
      if (r.today === closedDayBefore.closed) out.push('correction: no later business day was opened, so the correction would sit on the closed day');
      if (r.after !== closedDayBefore.before) out.push(`correction: the closed day ${closedDayBefore.closed} changed (D7)`);
      if (r.rows < 1) out.push('correction: no correction row on Today');
      if (r.changed) out.push('correction: "book changed since" shown on a day with no count');
      if (!r.note) out.push('correction: the posted-correction note with Post another correction is missing');
      if (!corrPreviewShown) out.push('correction: no preview was shown before posting');
      else {
        if (r.today !== corrPreviewShown.post) out.push(`correction: posted on ${r.today}, the preview said ${corrPreviewShown.post}`);
        if (r.dayNow !== corrPreviewShown.dayAfter) out.push(`correction: ${corrPreviewShown.field} on ${corrPreviewShown.post} is ${r.dayNow} after posting, the preview said ${corrPreviewShown.dayAfter}`);
        if (r.cashNow !== corrPreviewShown.cashAfter) out.push(`correction: cash by the book on ${corrPreviewShown.post} is ${r.cashNow} after posting, the preview said ${corrPreviewShown.cashAfter}`);
      }
      corrPreviewShown = null;
      return out;
    } },
  // sync states (J11 in FLOW; driven by the prototype's own Network switches)
  { j: 'J11', slug: 'sync-sheet-synced', key: 1, desc: 'Sync sheet when everything is on the server', run: async p => { await journey(p, 'J2'); await act(p, 'sheet', 'sync'); } },
  { j: 'J11', slug: 'offline-waiting', key: 1, desc: 'Offline: two sales waiting, chip shows waiting', run: async p => { await act(p, 'closeSheet'); await bar(p, 'offline'); await tile(p, 'sale'); await act(p, 'mode', 'cash'); await digits(p, 'amt', '80'); await act(p, 'add'); await act(p, 'mode', 'cash'); await digits(p, 'amt', '60'); await act(p, 'add'); await act(p, 'back'); } },
  { j: 'J11', slug: 'sync-sheet-waiting', key: 1, desc: 'Sync sheet while offline with entries waiting', run: async p => { await act(p, 'sheet', 'sync'); } },
  { j: 'J11', slug: 'online-sending', key: 1, desc: 'Back online: sending state (captured before the 1.5 s timer)', run: async p => { await act(p, 'closeSheet'); await bar(p, 'offline'); } },
  { j: 'J11', slug: 'server-refusing', key: 1, desc: 'Server refusing tries: failed state with retry time', run: async p => { await p.waitForTimeout(1800); await bar(p, 'fail'); await tile(p, 'sale'); await act(p, 'mode', 'cash'); await digits(p, 'amt', '90'); await act(p, 'add'); await act(p, 'back'); } },
  { j: 'J11', slug: 'sync-sheet-failed', desc: 'Sync sheet in the failed state', run: async p => { await act(p, 'sheet', 'sync'); } },
  { j: 'J11', slug: 'server-refused', key: 1, desc: 'Not accepted: the server refused the entries (closed day); chip in the red tint with alert icon', run: async p => { await act(p, 'closeSheet'); await bar(p, 'fail'); await bar(p, 'refuse'); } },
  { j: 'J11', slug: 'sync-sheet-refused', key: 1, desc: 'Not accepted sheet: names the day, says the entries are NOT in the book, one action', run: async p => { await act(p, 'sheet', 'sync'); } },
  { j: 'J11', slug: 'recorded-on-today', key: 1, desc: 'After Record it on today: new entries on today, the refused ones stay visible as refused', run: async p => { await act(p, 'recordToday'); } },
  // tabs and settings
  { j: 'NAV', slug: 'ledger', desc: 'Ledger tab: people who owe', run: async p => { await journey(p, 'J4'); await act(p, 'tab', 'ledger'); } },
  // From here to reports-week-again: ONE session, today closed by the story's todayClose taps, so Sat 21 Nov reads the same everywhere
  { j: 'NAV', slug: 'reports-week', key: 1, desc: 'Reports tab, week, after today was closed with the story\'s close (by taps)', run: async (p, lang, fs) => { await confirmed(p); await recordTapClose(p, lang, fs); await act(p, 'go', 'today'); await act(p, 'tab', 'reports'); } },
  { j: 'NAV', slug: 'past-days-scrolled', key: 1, desc: 'Reports scrolled so the Past days heading is at the top: the list (newest first: date, sales, money out, cash check result)', run: async p => { const label = await p.evaluate(() => t('pastDays')); await p.evaluate((label) => { const m = document.querySelector('#phone .main'); const h = [...m.querySelectorAll('h2')].find((x) => x.textContent.trim() === label); if (!h) throw new Error('no Past days heading on Reports'); m.scrollTop += h.getBoundingClientRect().top - m.getBoundingClientRect().top; }, label); await frames(p);
      // round 7b: the scroll sometimes had not applied when the shot was taken (seen 4 times, never reproducible by hand); retry until the heading is at the top or the list is at its end, so the check itself stays as strict as before
      for (let i = 0; i < 6; i++) { const ok = await p.evaluate((label) => { const m = document.querySelector('#phone .main'); const h = [...m.querySelectorAll('h2')].find((x) => x.textContent.trim() === label); const d = h.getBoundingClientRect().top - m.getBoundingClientRect().top; if (Math.abs(d) <= 2 || m.scrollTop >= m.scrollHeight - m.clientHeight - 1) return true; m.scrollTop += d; return false; }, label); await p.waitForTimeout(120); await frames(p); if (ok) break; } },
    check: async p => { const v = await inMainView(p, null, await p.evaluate(() => t('pastDays'))); if (!v.found) return ['past-days: no Past days heading']; const out = []; if (!v.inView) out.push(`past-days-heading-not-in-view (heading ${v.top} to ${v.bottom}, visible 0 to ${v.visible}, scrollTop ${v.scrollTop})`); if (!v.atTop && !v.atMax) out.push(`past-days-heading-not-at-top (heading at ${v.top}, scrollTop ${v.scrollTop})`);
      // round 7 (N28): each row names the parts of its money out; they add up to it and equal the engine's parts
      const N = await NODE(); const rows = await pastRowsMoneyOut(p); if (!rows.length) out.push('past-days: no rows to check money out against');
      for (const r of rows) { const t0 = N.truth(r.day); const sumParts = N.E.sum(r.parts); if (r.total !== t0.moneyOut) out.push(`past-days ${r.day}: money out ${r.total}, engine ${t0.moneyOut}`); if (sumParts !== r.total) out.push(`past-days ${r.day}: the parts add up to ${sumParts}, money out is ${r.total}`); const want = ['purchases', 'expenses', 'supplierPayments', 'other'].map((k) => t0.moneyOutParts[k]).filter((x) => x !== 0); if (JSON.stringify(r.parts) !== JSON.stringify(want)) out.push(`past-days ${r.day}: parts ${r.parts.join('+')}, engine ${want.join('+')}`); }
      return out; } },
  { j: 'NAV', slug: 'day-detail', key: 1, desc: 'Day detail, read only: summary, details, every entry with corrections tagged', run: async p => { await p.click(`${P}.row[data-a=pastday]`); } },
  { j: 'NAV', slug: 'reports-custom', key: 1, desc: 'Reports with a custom range (up to 366 days)', run: async p => { await act(p, 'back'); await act(p, 'period', 'custom'); } },
  { j: 'NAV', slug: 'reports-day', desc: 'Reports for a single day', run: async p => { await act(p, 'period', 'day'); } },
  { j: 'NAV', slug: 'day-detail-short', key: 1, desc: 'Day detail, Sat 14 Nov: the shortfall day (count below the book, explained by a fixed-list adjustment)', run: async p => { await p.evaluate((d) => window.__story.showDayDetail(d), storyDay(SHORT_DAY)); } },
  { j: 'NAV', slug: 'day-detail-over', key: 1, desc: 'Day detail, Thu 19 Nov: the over day (count above the book, left unexplained)', run: async p => { await p.evaluate((d) => window.__story.showDayDetail(d), storyDay(OVER_DAY)); } },
  { j: 'NAV', slug: 'day-detail-correction', key: 1, desc: 'Day detail, Tue 17 Nov (closed): unchanged figures and the read-only line naming the correction posted on 21 Nov', run: async p => { await p.evaluate((d) => window.__story.showDayDetail(d), storyDay(CORR_DAY)); if (!(await p.$(`${P}[data-correction-of="${CORR_DAY}"]`))) throw new Error('no correction line on the corrected day'); } },
  { j: 'NAV', slug: 'reports-week-again', desc: 'Reports, week, reopened in the same session after the Day detail shots', run: async p => { await p.evaluate(() => window.__story.showReports('week')); } },
  { j: 'NAV', slug: 'premium-reports', key: 1, desc: 'Reports scrolled to its foot with the Premium preview row opened (derived from the story\'s closed days)', run: async p => { await act(p, 'tog', 'prem'); await p.evaluate(() => { const m = document.querySelector('#phone .main'); m.scrollTop = m.scrollHeight; }); await frames(p); },
    check: async p => { const v = await inMainView(p, '.pre'); if (!v.found) return ['premium-reports: no Premium preview card']; return v.inView ? [] : [`premium-card-not-in-view (card ${v.top} to ${v.bottom}, visible 0 to ${v.visible}, scrollTop ${v.scrollTop})`]; } },
  { j: 'NAV', slug: 'settings', desc: 'Settings list', run: async p => { await act(p, 'tab', 'settings'); } },
  { j: 'NAV', slug: 'app-lock-sheet', desc: 'Settings, App lock row tapped: its sheet', run: async p => { const label = await p.evaluate(() => t('sLock')); await p.locator(`${P}.main button.row`, { hasText: label }).first().click(); if (!(await p.$(`${P}.sheet`))) throw new Error('the App lock row did not open a sheet'); } },
  { j: 'NAV', slug: 'language', desc: 'Language and text size settings page', run: async p => { if (await p.$(`${P}.sheet`)) await act(p, 'closeSheet'); await act(p, 'go', 'lang'); } },
  { j: 'NAV', slug: 'plan', key: 1, desc: 'Plan: Free always vs Premium', run: async p => { await act(p, 'back'); await act(p, 'go', 'plan'); } },
  // last: reloads the prototype into a named view (a shop with no closed days at all)
  { j: 'NAV', slug: 'premium-preview', key: 1, desc: 'Reports, week, after the close, Premium preview open: its best day is the engine best day (round 6: this replaces premium-empty, whose emptied book disagreed with the week)', run: async (p, lang, fs) => { await p.goto(`${URL}#view=prempreview&lang=${lang}&fs=${fs}`); await p.reload(); await p.waitForTimeout(400); await p.evaluate(() => { const m = document.querySelector('#phone .main'); const b = m && m.querySelector('.pre'); if (b) { const mr = m.getBoundingClientRect(); m.scrollTop += b.getBoundingClientRect().top - mr.top - 8; } }); await frames(p); },
    check: async p => { const out = []; const N = await NODE(); const days = N.dates.map((d) => [d, N.truth(d).sales]); const best = days.reduce((a, b) => (b[1] > a[1] ? b : a)); const r = await p.evaluate(() => { const f = document.querySelector('#phone .pre [data-fig=sales]'); const pre = document.querySelector('#phone .pre'); return { paise: f ? f.dataset.paise : null, text: pre ? pre.textContent : '', hdr: (document.querySelector('#phone .hdr .sub') || {}).textContent || '', empty: !!document.querySelector('#phone .pre') && !f }; }); if (r.empty || r.paise === null) out.push('premium-preview: no best-day figure (an empty state disagrees with the week)'); else if (String(r.paise) !== String(best[1])) out.push(`premium-preview: best day sales ${r.paise}, the engine's best day (${best[0]}) is ${best[1]}`); const v = await inMainView(p, '.pre'); if (!v.found || !v.inView) out.push('premium-preview: the preview is not in view'); { const q = await p.evaluate(() => ({ text: (document.querySelector('#phone .pre') || {}).textContent || '', price: t('price'), lang: S.lang })); if (!q.text.includes(q.price)) out.push('premium-preview: the price line is not shown'); if (q.lang === 'en' && !/These scores are a judgement, not yet tested with shops\./.test(q.text)) out.push('premium-preview: the judgement sentence has no subject ("These scores are a judgement, not yet tested with shops.")'); } return out; } },
  // Round 6 item 2 (G7, N19): appended last so no earlier step changes its number. A fresh page, today closed by the
  // story's close through the render hook (the tapped close is checked against it in reports-week), Reports for the week,
  // scrolled so the whole card is in view, or (when the card is taller than the visible area) so the first bridge line is at the
  // top; the check requires the first line, the total and money you took to be in view.
  { j: 'NAV', slug: 'reports-bridge-week', key: 1, desc: 'Reports, week: the profit bridge. Sales, minus purchases, minus expenses, adjustments that change profit, left unexplained, = Estimated profit; money you took beside it, not in the sum; the supplier-payment line',
    run: async (p, lang, fs) => { await p.goto(URL); await p.reload(); await p.evaluate(() => document.fonts.ready); await bar(p, 'lang', lang); await bar(p, 'fs', fs); await p.evaluate(() => { window.__story.closeToday(); window.__story.showReports('week'); }); await p.evaluate(() => { const m = document.querySelector('#phone .main'); const b = m && m.querySelector('[data-bridge]'); if (!b) throw new Error('no profit bridge on Reports (week)'); const card = b.closest('.card') || b; const first = b.querySelector('.line') || b; const mr = m.getBoundingClientRect(); const r = card.getBoundingClientRect(); m.scrollTop += r.height <= mr.height ? r.top - mr.top : first.getBoundingClientRect().top - mr.top - 4; }); await frames(p); },
    check: async p => { const out = []; for (const sel of ['[data-bridge] [data-fig=sales]', '[data-bridge-total]', '[data-bridge-aside]']) { const v = await inMainView(p, sel); if (!v.found) out.push(`reports-bridge-week: ${sel} not found`); else if (!v.inView) out.push(`reports-bridge-week: ${sel} not in view (${v.top} to ${v.bottom}, visible 0 to ${v.visible}, scrollTop ${v.scrollTop})`); } return out; } },
  // Round 6 item 3b: the custom-range pickers, driven with the real select controls (page.selectOption). Appended last so no
  // earlier step is renumbered. From 14 Nov then To 19 Nov (story days). Any console or page error in this step is a problem:
  // the errors collected per combination are listed as problems after the steps (see "(console, ...)" entries).
  { j: 'NAV', slug: 'reports-custom-picked', key: 1, desc: 'Reports, custom range, From and To chosen with the pickers (14 to 19 Nov): the card shows the picked range',
    run: async (p, lang, fs) => { await p.goto(URL); await p.reload(); await p.evaluate(() => document.fonts.ready); await bar(p, 'lang', lang); await bar(p, 'fs', fs); await p.evaluate(() => { window.__story.closeToday(); window.__story.showReports('week'); }); await act(p, 'period', 'custom'); await p.selectOption(`${P}#cfsel`, storyDay(SHORT_DAY)); await p.selectOption(`${P}#ctsel`, storyDay(OVER_DAY)); await frames(p); },
    check: async p => { const r = await p.evaluate(() => ({ cf: document.querySelector('#phone #cfsel').value, ct: document.querySelector('#phone #ctsel').value, sub: (document.querySelector('#phone .hdr .sub') || {}).textContent || '', lbl: (document.querySelector('#phone .card.sum .lbl') || {}).textContent || '', n: (document.querySelector('#phone .card.sum [data-fig=sales]') || {}).dataset?.paise })); const out = []; if (r.cf !== SHORT_DAY || r.ct !== OVER_DAY) out.push(`reports-custom-picked: pickers read ${r.cf}..${r.ct}, picked ${SHORT_DAY}..${OVER_DAY}`); const want = `${Number(SHORT_DAY.slice(8))}–${Number(OVER_DAY.slice(8))}`; if (!r.sub.includes(want)) out.push(`reports-custom-picked: header "${r.sub}" does not show ${want}`); if (!r.lbl.includes(want)) out.push(`reports-custom-picked: card "${r.lbl.slice(0, 40)}" does not show ${want}`); if (/NaN/.test(r.sub + r.lbl)) out.push('reports-custom-picked: NaN on the card'); return out; } },
  // Round 7 item 1 (N27): suppliers and what you owe them in the Ledger, beside customers. Appended last so nothing is renumbered.
  { j: 'NAV', slug: 'ledger-suppliers', key: 1, desc: 'Ledger: "Customers who owe you" and "Suppliers you owe" (engine duesByAge for both), under their own headings', run: async (p, lang, fs) => { await p.goto(URL); await p.reload(); await p.evaluate(() => document.fonts.ready); await bar(p, 'lang', lang); await bar(p, 'fs', fs); await journey(p, 'J2'); await act(p, 'tab', 'ledger'); },
    check: async p => {
      const out = []; const N = await NODE();
      const r = await p.evaluate(() => ({ heads: [...document.querySelectorAll('#phone .main h2[data-ledger]')].map((h) => h.dataset.ledger), rows: [...document.querySelectorAll('#phone [data-ledger-row]')].map((row) => { const f = row.querySelector('[data-fig]'); return { kind: row.dataset.ledgerRow, name: row.querySelector('b').textContent.trim(), fig: f.dataset.fig, paise: Number(f.dataset.paise), digits: (f.textContent.match(/[0-9]/g) || []).join('') }; }), tiles: document.querySelectorAll('#phone .tiles .tile').length }));
      if (JSON.stringify(r.heads) !== JSON.stringify(['customer', 'supplier'])) out.push(`ledger-suppliers: headings ${r.heads.join(', ')}`);
      for (const kind of ['customer', 'supplier']) {
        const want = N.E.dues(N.book, kind, N.today).parties.map((x) => [N.story.parties.find((q) => q.id === x.partyId).name, x.amount]);
        const got = r.rows.filter((x) => x.kind === kind).map((x) => [x.name, x.paise]);
        if (JSON.stringify(got) !== JSON.stringify(want)) out.push(`ledger-suppliers: ${kind} rows ${JSON.stringify(got)}, node engine ${JSON.stringify(want)}`);
        for (const x of r.rows.filter((q) => q.kind === kind)) if (x.digits !== String(x.paise)) out.push(`ledger-suppliers: ${x.name} text digits ${x.digits} vs data-paise ${x.paise}`);
      }
      return out;
    } },
  // Round 7 item 3 (N10): any closed day's entry offers Post a correction, through the same preview and confirm flow. A fresh session, today OPEN:
  // Fri 20 Nov's Day detail, the purchase entry, the story's correction amount typed; the preview is shot, the closed day does not change.
  { j: 'NAV', slug: 'day-detail-correction-fri20', key: 1, desc: 'Day detail of Fri 20 Nov (closed): Post a correction on its purchase entry, the amount typed, then the Check before posting preview (the closed day stays closed)', run: async (p, lang, fs) => {
      await p.goto(URL); await p.reload(); await p.evaluate(() => document.fonts.ready); await bar(p, 'lang', lang); await bar(p, 'fs', fs);
      await p.evaluate((d) => { window.__story.ensure(); window.__story.showDayDetail(d); }, storyDay(FRI));
      friBefore = await p.evaluate((d) => JSON.stringify(window.__story.figures(d)), FRI);
      friEntries = await p.evaluate(() => S.book.entries.length);
      const offers = await p.evaluate(() => [...document.querySelectorAll('#phone [data-corr-offer]')].map((x) => x.dataset.corrOffer));
      const rows = await p.evaluate((d) => S.book.entries.filter((e) => e.dayId === d && !e.cancelsEntryId).map((e) => e.id), FRI);
      if (JSON.stringify(offers) !== JSON.stringify(rows)) throw new Error(`Fri 20 offers Post a correction on ${offers.join(',')}, its live entries are ${rows.join(',')}`);
      await p.click(`${P}[data-corr-offer="${FRI_ENTRY}"]`);
      await digits(p, 'corr', CORR_AMT);
      await act(p, 'go', 'corrprev');
    },
    check: async p => {
      const out = [];
      const r = await p.evaluate(() => { const m = document.querySelector('#phone [data-corr-preview]'); if (!m) return null; return { id: m.dataset.corrPreview, post: m.dataset.postDay, amount: Number(m.dataset.amount), n: S.book.entries.length, today: S.day, cps: Object.fromEntries([...document.querySelectorAll('#phone [data-cp]')].map((x) => [x.dataset.cp, Number(x.dataset.paise)])), figs: JSON.stringify(window.__story.figures('2026-11-20')) }; });
      if (!r) return ['day-detail-correction-fri20: no preview screen'];
      if (r.id !== FRI_ENTRY) out.push(`day-detail-correction-fri20: previews ${r.id}, expected ${FRI_ENTRY}`);
      if (r.n !== friEntries) out.push('day-detail-correction-fri20: the preview wrote to the book');
      if (r.figs !== friBefore) out.push('day-detail-correction-fri20: Fri 20 Nov changed at the preview (D7)');
      const N = await NODE(); const pv = N.E.correctionPreview(N.book, r.id, r.amount, r.post);
      if (!pv.originalDayUnchanged) out.push('day-detail-correction-fri20: the engine says Fri 20 Nov would change (D7)');
      for (const [k, v] of Object.entries({ 'entry-before': pv.entry.before, 'entry-after': pv.entry.after, added: pv.added, 'day-before': pv.day.before, 'day-after': pv.day.after })) if (r.cps[k] !== v) out.push(`day-detail-correction-fri20: ${k} ${r.cps[k]}, node engine ${v}`);
      friPost = r.post;
      { const v = await inMainView(p, '[data-corr-stays]'); if (!v.found) out.push('day-detail-correction-fri20: no "stays closed" line'); else if (!v.inView) out.push(`day-detail-correction-fri20: the "stays closed" line is below the fold (${v.top} to ${v.bottom}, visible 0 to ${v.visible})`); }
      return out;
    } },
  { j: 'NAV', slug: 'day-detail-correction-fri20-posted', desc: 'After Post this correction from the Fri 20 Day detail: a new entry on the open day, Fri 20 Nov unchanged', run: async p => { await act(p, 'corrSave'); },
    check: async p => {
      const out = [];
      const r = await p.evaluate(({ d, id }) => { const c = S.book.entries.filter((e) => e.correctsDayId === d); return { n: S.book.entries.length, today: S.day, c: c.map((e) => ({ day: e.dayId, ref: e.refersToEntryId, amount: e.amount })), figs: JSON.stringify(window.__story.figures(d)), screen: S.screen }; }, { d: FRI, id: FRI_ENTRY });
      if (r.n !== friEntries + 1) out.push(`day-detail-correction-fri20-posted: ${r.n - friEntries} entries appended, expected 1`);
      if (r.figs !== friBefore) out.push('day-detail-correction-fri20-posted: Fri 20 Nov changed after posting (D7, the closed day must stay frozen)');
      if (r.c.length !== 1 || r.c[0].ref !== FRI_ENTRY || String(r.c[0].amount) !== `${CORR_AMT}00` || r.c[0].day !== friPost) out.push(`day-detail-correction-fri20-posted: the correction is ${JSON.stringify(r.c)}, expected one on ${friPost} for ${FRI_ENTRY}`);
      return out;
    } },
];

// --combos=en:2,od:2 renders only those combinations (a debugging aid): it needs --quick or --out, so a partial run can never replace shots/
const SUB = ARG('combos') && ARG('combos') !== true ? ARG('combos').split(',').map((x) => { const [l, f] = x.split(':'); return [l, Number(f)]; }) : null;
if (SUB && !QUICK && !(ARG('out') && ARG('out') !== true)) throw new Error('--combos needs --quick or --out=DIR (a partial run must not replace shots/)');
const COMBOS = SUB || (QUICK ? [['en', 1], ['hi', 2]] : [['en', 1], ['od', 1], ['hi', 1], ['en', 2], ['od', 2], ['hi', 2]]);

const browser = await chromium.launch();
const index = [];
const problems = [];
const unreachable = [];
const tileRows = [];
const ratioRows = [];

for (const [lang, fs] of COMBOS) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  page.setDefaultTimeout(4000);
  const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(URL);
  await page.evaluate(() => document.fonts.ready);
  await bar(page, 'lang', lang);
  await bar(page, 'fs', fs);
  for (const s of STEPS) {
    try { await s.run(page, lang, fs); } catch (e) {
      unreachable.push(`${s.j} ${s.slug} (${lang} s${fs}): ${String(e.message).split('\n')[0]}`);
      continue;
    }
    if (fs === 2 && !s.key) continue;
    let extra = [];
    if (s.check) { try { extra = await s.check(page, lang, fs); } catch (e) { extra = [`check failed: ${String(e.message).split('\n')[0]}`]; } }
    const idx = STEPS.filter(x => x.j === s.j).indexOf(s) + 1;
    const file = `${s.j}-${String(idx).padStart(2, '0')}-${s.slug}-${lang}-s${fs}.png`;
    const info = await page.evaluate(() => {
      const ph = document.getElementById('phone');
      const bad = [];
      const pr = ph.getBoundingClientRect();
      for (const el of ph.querySelectorAll('*')) {
        if (el.tagName.toLowerCase() === 'svg' || el.closest('svg')) continue;
        const cs = getComputedStyle(el);
        const scroller = el.classList.contains('main') || el.classList.contains('sheet') || el.classList.contains('splash');
        const label = (el.textContent || '').trim().slice(0, 30);
        if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) bad.push(['h-overflow', el.className || el.tagName, el.scrollWidth, el.clientWidth, label]);
        else if (!scroller && el.clientHeight && cs.display !== 'inline' && el.scrollHeight > el.clientHeight + 1 && cs.overflowY !== 'visible') bad.push(['v-clip', el.className || el.tagName, el.scrollHeight, el.clientHeight, label]);
        const r = el.getBoundingClientRect();
        if (r.width && !scroller && el.id !== 'phone' && (r.right > pr.right - 10 + 1 || r.left < pr.left + 10 - 1) && !el.classList.contains('sheetwrap')) bad.push(['outside-frame', el.className || el.tagName, Math.round(r.left - pr.left), Math.round(r.right - pr.left), label]);
      }
      const main = ph.querySelector('.main');
      const mr = main ? main.getBoundingClientRect() : null;
      // iteration 2: every Today action tile must sit inside the visible part of the scroll area at scroll top
      const tiles = [...ph.querySelectorAll('.tiles .tile')].map(t => { const r = t.getBoundingClientRect(); return { inView: !!mr && r.top >= mr.top - 1 && r.bottom <= mr.bottom + 1, top: Math.round(r.top - pr.top), bottom: Math.round(r.bottom - pr.top), label: (t.textContent || '').trim().slice(0, 24) }; });
      // round 7b (S3): under a Saved card the footer is Done + Add another, never the bare "Choose Cash, UPI or ..." prompt
      const sv = ph.querySelector('.foot .toast');
      const savedFoot = sv ? { texts: [...ph.querySelectorAll('.foot .btn, .foot .toast .quiet')].map(b => b.textContent.trim()), done: t('doneBtn'), another: t('addAnother'), prompts: ['chooseMode', 'chooseMode3', 'chooseModePur', 'chooseSup', 'chooseParty', 'typeToAdd'].map(k => t(k)), doneA: !!ph.querySelector('.foot [data-a=doneSave]'), anotherA: !!ph.querySelector('.foot [data-a=addAnother]') } : null;
      const kp = ph.querySelector('.kp');
      const kr = kp && mr ? kp.getBoundingClientRect() : null;
      const kpIn = kr ? kr.top >= mr.top - 1 && kr.bottom <= mr.bottom + 1 : null;
      return { savedFoot, bad, ratio: main ? main.scrollHeight / main.clientHeight : 0, tiles, kpIn, mainBottom: mr ? Math.round(mr.bottom - pr.top) : null, scrollsBy: main ? main.scrollHeight - main.clientHeight : 0, phoneW: [ph.scrollWidth, ph.clientWidth], pageW: [document.documentElement.scrollWidth, document.documentElement.clientWidth] };
    });
    await (await page.$('#phone')).screenshot({ path: join(OUT, file) });
    index.push({ file, j: s.j, screen: s.slug, lang, fs, desc: s.desc, scrolls: info.scrollsBy });
    const issues = [...extra];
    if (info.phoneW[0] > info.phoneW[1] + 1) issues.push(`phone horizontal overflow ${info.phoneW[0]}>${info.phoneW[1]}`);
    if (info.pageW[0] > info.pageW[1] + 1) issues.push(`page horizontal overflow ${info.pageW[0]}>${info.pageW[1]}`);
    const seen = new Set();
    for (const b of info.bad) { const k = b[0] + ':' + b[4]; if (seen.has(k)) continue; seen.add(k); issues.push(`${b[0]} on .${String(b[1]).split(' ')[0]} "${b[4]}" (${b[2]} vs ${b[3]})`); }
    ratioRows.push({ slug: s.slug, lang, fs, ratio: info.ratio });
    if (info.tiles.length === 6) {
      const n = info.tiles.filter(x => x.inView).length;
      const first4 = info.tiles.slice(0, 4).filter(x => x.inView).length;
      tileRows.push({ file, lang, fs, n, first4, boxes: info.tiles.map(x => `${x.top}-${x.bottom}`).join(' ') + ` | main bottom ${info.mainBottom}` });
      if (fs === 1 && n < 6) issues.push(`tile-not-in-view: ${n} of 6 actions in view`);
      if (fs === 2 && first4 < 4) issues.push(`tile-not-in-view at 2.0: ${first4} of the 4 most used in view`);
    }
    if (info.savedFoot) { const sf = info.savedFoot; if (!sf.doneA || !sf.anotherA || !sf.texts.includes(sf.done) || !sf.texts.includes(sf.another)) issues.push(`saved-footer: Done / Add another missing under a Saved card (footer buttons: ${sf.texts.join(' | ')})`); for (const t0 of sf.texts) if (sf.prompts.includes(t0)) issues.push(`saved-footer: "${t0}" shown under a Saved card`); }
    if (info.kpIn === false) issues.push('keypad-not-fully-in-view at scroll top');
    if (issues.length) problems.push({ file, issues });
  }
  if (errs.length) problems.push({ file: `(console, ${lang} s${fs})`, issues: [...new Set(errs)] });
  await page.close();
  await ctx.close();
}

// ---- cross-screen consistency (consistency.mjs) and the tapped close vs the story's close ----
const cons = await runConsistency({ browser, url: URL, outFile: join(OUT, PLANT ? `CONSISTENCY-PLANTED-${PLANT}.md` : 'CONSISTENCY.md'), plantKind: PLANT });
await browser.close();
const consFail = [...cons.failures];
{
  const N = await nodeEngine();
  const truthToday = N.truth(N.today);
  const keys = Object.keys(truthToday).filter((k) => typeof truthToday[k] === 'number' || truthToday[k] === null);
  for (const r of tapClose) {
    const bad = keys.filter((k) => r.f[k] !== truthToday[k]);
    if (bad.length) consFail.push(`tapped close (${r.lang} s${r.fs}) vs the story's close: today ${N.today} differs on ${bad.map((k) => `${k} (taps ${r.f[k]}, story ${truthToday[k]})`).join('; ')}`);
  }
  if (!tapClose.length) consFail.push('tapped close was never recorded (NAV reports-week unreachable), so Sat 21 Nov in the Reports/NAV shots is unverified');
  // the Day detail shots are named for what the engine says those days are
  const fS = N.truth(SHORT_DAY), fO = N.truth(OVER_DAY);
  if (!(fS.countDifference < 0)) consFail.push(`${SHORT_DAY} is shot as the shortfall day but the engine's count difference is ${fS.countDifference}`);
  if (!(fO.countDifference > 0)) consFail.push(`${OVER_DAY} is shot as the over day but the engine's count difference is ${fO.countDifference}`);
}

const lines = ['# Rendered prototype shots', '',
  'Generated by `design/proposals/render-shots.mjs` from `prototype.html` (file://, 412x915 CSS px browser viewport, device scale factor 2, phone frame only, 360 by 800 outer; Anek Odia and Anek Devanagari subsets are embedded in the prototype).',
  'Every screen was reached by clicking the prototype\'s own controls. J11 is the offline/sync set (FLOW.md section 11), driven by the prototype\'s Network switches. NAV is the tab and settings screens.',
  'Scale 1.0: every screen in en, od, hi. Scale 2.0: key screens only. "Scrolls" = the screen body is taller than the frame, so the shot shows only the top part.', '',
  `${index.length} PNGs were rendered in this run.`, '',
  '| File | Journey | Screen | Lang | Scale | Scrolls (px) | Shows |', '|---|---|---|---|---|---|---|'];
for (const r of index) lines.push(`| ${r.file} | ${r.j} | ${r.screen} | ${r.lang} | ${r.fs.toFixed(1)} | ${r.scrolls > 1 ? r.scrolls : '-'} | ${r.desc} |`);
lines.push('', '## Rendering problems', '', 'Automatic checks: horizontal overflow, clipped text boxes, elements outside the frame, console errors.', '');
if (!problems.length) lines.push('None detected by the automatic checks.');
for (const p of problems) { lines.push(`- ${p.file}`); for (const i of p.issues) lines.push(`  - ${i}`); }
lines.push('', '## Cross-screen consistency', '', `${cons.days} days, ${cons.total} figure comparisons, ${consFail.length} mismatch(es); full table in ${PLANT ? `CONSISTENCY-PLANTED-${PLANT}.md` : 'CONSISTENCY.md'}. Tapped close vs the story's close checked in ${tapClose.length} combination(s).`, '');
for (const x of consFail) lines.push(`- ${x}`);
lines.push('', '## Screens that could not be reached', '');
if (!unreachable.length) lines.push('None.'); else for (const u of [...new Set(unreachable)]) lines.push(`- ${u}`);
writeFileSync(join(OUT, 'INDEX.md'), lines.join('\n') + '\n');
// screens per page: height of the scrollable body divided by its visible height (1.00 = fits without scrolling)
const SPP = ['review', 'review-with-adjustment', 'review-details', 'day-closed', 'day-closed-details', 'past-days-scrolled', 'day-detail', 'day-detail-short', 'day-detail-over', 'day-detail-correction', 'reports-custom', 'book-found', 'get-help'];
const sp = ['# Screens per page (render-shots.mjs)', '',
  'Each value is the scrollable body height divided by its visible height at scroll top, so 1.00 means it fits and 2.00 means two screens of content. The target for Review and Day closed is at most 2.00 at Hindi 2.0.', '',
  '| Screen | en 1.0 | od 1.0 | hi 1.0 | en 2.0 | od 2.0 | hi 2.0 |', '|---|---|---|---|---|---|---|'];
for (const slug of SPP) {
  const cell = (lang, fs) => { const r = ratioRows.find(x => x.slug === slug && x.lang === lang && x.fs === fs); return r ? r.ratio.toFixed(2) : 'n/a'; };
  sp.push(`| ${slug} | ${cell('en', 1)} | ${cell('od', 1)} | ${cell('hi', 1)} | ${cell('en', 2)} | ${cell('od', 2)} | ${cell('hi', 2)} |`);
}
writeFileSync(join(OUT, 'SCREENS-PER-PAGE.md'), sp.join('\n') + '\n');
// tile-in-view assertion record (separate file; INDEX.md is rewritten on every run)
const t1 = tileRows.filter(r => r.fs === 1);
const t2 = tileRows.filter(r => r.fs === 2);
const tl = ['# Today actions in view (assertion output of render-shots.mjs)', '',
  'Each row: how many of the six action tiles (Sale, Udhar sale, Collect, Expense, Supplier, Money you took) are fully inside the visible scroll area at scroll top. Vertical positions are CSS px from the top of the 340 by 780 inner frame.', '',
  `Scale 1.0 shots checked: ${t1.length}; all six in view in: ${t1.filter(r => r.n === 6).length}.`,
  `Scale 2.0 shots checked: ${t2.length}; the four most used in view in: ${t2.filter(r => r.first4 === 4).length}; all six in view in: ${t2.filter(r => r.n === 6).length}.`, '',
  '| File | Lang | Scale | Tiles in view | First four in view | Tile top-bottom (six tiles) |', '|---|---|---|---|---|---|'];
for (const r of tileRows) tl.push(`| ${r.file} | ${r.lang} | ${r.fs.toFixed(1)} | ${r.n} of 6 | ${r.first4} of 4 | ${r.boxes} |`);
writeFileSync(join(OUT, 'TILES-IN-VIEW.md'), tl.join('\n') + '\n');
console.log('PNGs', index.length, 'problem entries', problems.length, 'unreachable', unreachable.length, 'consistency mismatches', consFail.length, 'out', OUT);
if (unreachable.length) console.log('unreachable:\n  ' + [...new Set(unreachable)].join('\n  '));
if (problems.length) console.log('problems:\n  ' + problems.map((p) => `${p.file}: ${p.issues.join('; ')}`).join('\n  '));
if (consFail.length) { console.error('CONSISTENCY FAIL:\n  ' + consFail.slice(0, 40).join('\n  ')); process.exit(1); }
