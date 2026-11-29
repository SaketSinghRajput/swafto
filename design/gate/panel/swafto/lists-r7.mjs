// Round 7 lists (from lists-r6.mjs). FORCED change: J6 ids renamed by round-7 item 1 (Pay supplier tile -> Supplier tile:
// picker, owed-first choice, Paid). Same journey task. New round-7 screens go to EXTENSION.
// Round 6 CORE / EXTENSION / BASELINE lists. CORE ids are round 5's, with ONE rename forced by the design:
// 'J9-07-today-after-correction' no longer exists (RENDERING-FIXES round 6 item 3: its checks moved to J9-08
// 'correction-confirm', the same state: Today after the correction is posted). NAV-16 slug premium-empty -> premium-preview.
// New screens go to EXTENSION (INSTRUMENT.md section 2). X captures are re-made on the round-6 prototype (capture-r6.mjs).
import { readdirSync, writeFileSync } from 'node:fs';
const SH = 'D:/SWAFTO/code base/design/proposals/shots';
const X = 'D:/SWAFTO/code base/design/gate/panel/swafto/round7/x';
const AU = 'D:/SWAFTO/code base/design/audit/screens';
const OUT = 'D:/SWAFTO/code base/design/gate/panel/swafto/round7/lists';
const repo = readdirSync(SH), xs = readdirSync(X);
export const CORE = {
  J1: ['J1-01-splash-language', 'J1-02-consent', 'J1-04-phone-empty', 'J1-06-code', 'J1-07-book-found', 'J1-08-get-help', 'J1-10-setup-filled', 'J1-11-bizday-sheet', 'J1-13-today-first-run'],
  J2: ['J2-01-today', 'J2-02-today-box-shown', 'J2-03-sale-entry-empty', 'J2-04-sale-cash-typed'],
  J3: ['J3-01-upi-typed', 'J3-02-upi-saved'],
  J4: ['J4-02-customer-picker', 'J4-04-new-customer-typed', 'J4-05-udhar-typed', 'J4-06-udhar-saved'],
  J5: ['J5-02-collect-typed', 'J5-03-collect-saved'],
  J6: ['J6-01-supplier-picker', 'J6-02-supplier-owed-choices', 'J6-05-supplier-paid', 'J6-06-supplier-paid-owed', 'X01b-expense-typed', 'X01c-expense-saved'],
  J7: ['J7-01-withdraw-entry', 'J7-04-today-after-withdraw'],
  J8: ['J8-01-dayclose-start', 'J8-02-count-empty', 'J8-05-count-typed-before-save', 'J8-06-count-result-after-save', 'J8-09-upi-confirmed', 'J8-10-review', 'J8-11-reason-screen', 'J8-12-adjustment-amount', 'J8-14-review-with-adjustment', 'J8-15-review-details', 'J8-16-day-closed', 'J8-17-day-closed-details'],
  J9: ['J9-01-cancel-sheet', 'J9-03-closed-today-locked', 'J9-04-locked-sheet', 'J9-06-correction-typed', 'J9-08-correction-confirm', 'NAV-09-day-detail-correction'],
  J10: ['NAV-12-settings', 'NAV-14-language', 'X02a-language-after-switch', 'X02b-today-after-switch'],
  J11: ['J11-02-offline-waiting', 'J11-05-server-refusing', 'J11-07-server-refused', 'J11-08-sync-sheet-refused', 'J11-09-recorded-on-today'],
  J12: ['NAV-02-reports-week', 'NAV-03-past-days-scrolled', 'X03-wed18-detail#1', 'X03-wed18-detail#2'],
};
export const EXT = {
  'carried from round 5': ['J1-12-bizday-changed', 'J8-03-today-count-open', 'J11-03-sync-sheet-waiting', 'X04a-review-details#2', 'X04b-dayclosed-details#2', 'X05a-after-unexplained', 'X05b-dayclosed-unexplained', 'X05c-dayclosed-unexplained-details#1', 'X05c-dayclosed-unexplained-details#2', 'NAV-07-day-detail-short', 'NAV-08-day-detail-over', 'NAV-11-premium-reports', 'NAV-13-app-lock-sheet', 'NAV-16-premium-preview'],
  'J13 record a purchase (Supplier > Bought, or the close list)': ['J6-03-supplier-bought', 'J6-04-supplier-bought-saved', 'J8-18-purchase-entry', 'J8-19-purchase-mode-chosen', 'J8-20-purchase-typed', 'J8-21-purchase-saved'],
  'J14 fix yesterday (Day detail of Fri 20, round 7)': ['X06-fri20-detail#1', 'X06-fri20-detail#2', 'X06-fri20-detail#3', 'NAV-20-day-detail-correction-fri20', 'J9-07-correction-preview', 'NAV-21-day-detail-correction-fri20-posted'],
  'suppliers and payment copy (new, round 7)': ['J6-07-supplier-paid-excess', 'NAV-19-ledger-suppliers'],
  'profit bridge and custom range (new, round 6)': ['NAV-17-reports-bridge-week', 'NAV-18-reports-custom-picked', 'X03-wed18-detail#3'],
};
const BASE = {
  'en-1': ['F1.0-01-today-top-en', 'J2-03-sale-saved-en', 'J8-01-dayclose-top-en'],
  'en-2': ['F2.0-01-today-top-en', 'J2-03-sale-saved-en', 'J8-01-dayclose-top-en'],
  'od-1': ['J1b-09-today-od', 'J2-03-sale-saved-od', 'J8-01-dayclose-top-od'],
  'hi-1': ['J10-09-today-open-hi', 'J2-03-sale-saved-hi', 'J8-01-dayclose-top-hi'],
  'hi-2': ['F2.0-01-today-top-hi', 'J2-03-sale-saved-hi', 'J8-01-dayclose-top-hi'],
};
const pick = (id, lang, s) => {
  if (id.startsWith('X')) { const [base, part] = id.split('#'); const f = `${base}-${lang}-s${s}${part ? '-part' + part : ''}.png`; return xs.includes(f) ? `${X}/${f}` : null; }
  for (const f of [`${id}-${lang}-s${s}.png`, `${id}-${lang}-s1.png`]) if (repo.includes(f)) return `${SH}/${f}`;
  return `(missing ${id})`;
};
for (const [lang, s] of [['en', 1], ['od', 1], ['hi', 1], ['hi', 2], ['en', 2]]) {
  const core = []; let n = 0, m = 0;
  for (const [j, ids] of Object.entries(CORE)) { core.push(`## ${j}`); for (const id of ids) { const f = pick(id, lang, s) ?? `(missing ${id})`; core.push(f); n++; } core.push(''); }
  const ext = [];
  for (const [h, ids] of Object.entries(EXT)) { ext.push(`## ${h}`); for (const id of ids) { const f = pick(id, lang, s); if (f) { ext.push(f); m++; } } ext.push(''); }
  const base = BASE[`${lang}-${s}`].map(b => `${AU}/${b}.png`);
  const miss = [...core, ...ext].filter(l => l.startsWith('(missing'));
  writeFileSync(`${OUT}/core-${lang}-s${s}.md`, [`# CORE screens, lang=${lang} scale=${s}.0 (${n} files). Open EVERY file, in order.`, '', ...core].join('\n'));
  writeFileSync(`${OUT}/ext-${lang}-s${s}.md`, [`# EXTENSION screens, lang=${lang} scale=${s}.0 (${m} files). Judge friction and severity, and J13/J14; NOT for SUS or J1-J12.`, '', ...ext].join('\n'));
  writeFileSync(`${OUT}/baseline-${lang}-s${s}.md`, [`# BASELINE (the OLD app, emulator shots), lang=${lang}. Open all three; use them only for question E (beats the old app?).`, '', ...base].join('\n'));
  console.log(lang, s, 'core', n, 'ext', m, 'missing', miss.join(' ') || 'none');
}
