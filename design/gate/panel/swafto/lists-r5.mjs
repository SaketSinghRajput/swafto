// Builds the per-persona CORE and EXTENSION screen lists named in panel/swafto/INSTRUMENT.md.
import { readdirSync, writeFileSync } from 'node:fs';
const SH = 'D:/SWAFTO/code base/design/proposals/shots';
const X = 'D:/SWAFTO/code base/panel/swafto/round5/x';
const OUT = 'D:/SWAFTO/code base/panel/swafto/round5/lists';
const repo = readdirSync(SH), xs = readdirSync(X);
export const CORE = {
  J1: ['J1-01-splash-language', 'J1-02-consent', 'J1-04-phone-empty', 'J1-06-code', 'J1-07-book-found', 'J1-08-get-help', 'J1-10-setup-filled', 'J1-11-bizday-sheet', 'J1-13-today-first-run'],
  J2: ['J2-01-today', 'J2-02-today-box-shown', 'J2-03-sale-entry-empty', 'J2-04-sale-cash-typed'],
  J3: ['J3-01-upi-typed', 'J3-02-upi-saved'],
  J4: ['J4-02-customer-picker', 'J4-04-new-customer-typed', 'J4-05-udhar-typed', 'J4-06-udhar-saved'],
  J5: ['J5-02-collect-typed', 'J5-03-collect-saved'],
  J6: ['J6-01-pay-supplier-entry', 'J6-02-pay-supplier-typed', 'J6-03-pay-supplier-saved', 'X01b-expense-typed', 'X01c-expense-saved'],
  J7: ['J7-01-withdraw-entry', 'J7-04-today-after-withdraw'],
  J8: ['J8-01-dayclose-start', 'J8-02-count-empty', 'J8-05-count-typed-before-save', 'J8-06-count-result-after-save', 'J8-09-upi-confirmed', 'J8-10-review', 'J8-11-reason-screen', 'J8-12-adjustment-amount', 'J8-14-review-with-adjustment', 'J8-15-review-details', 'J8-16-day-closed', 'J8-17-day-closed-details'],
  J9: ['J9-01-cancel-sheet', 'J9-03-closed-today-locked', 'J9-04-locked-sheet', 'J9-06-correction-typed', 'J9-07-today-after-correction', 'NAV-09-day-detail-correction'],
  J10: ['NAV-12-settings', 'NAV-14-language', 'X02a-language-after-switch', 'X02b-today-after-switch'],
  J11: ['J11-02-offline-waiting', 'J11-05-server-refusing', 'J11-07-server-refused', 'J11-08-sync-sheet-refused', 'J11-09-recorded-on-today'],
  J12: ['NAV-02-reports-week', 'NAV-03-past-days-scrolled', 'X03-wed18-detail#1', 'X03-wed18-detail#2'],
};
export const EXT = ['J1-12-bizday-changed', 'J8-03-today-count-open', 'J11-03-sync-sheet-waiting', 'X04a-review-details#2', 'X04b-dayclosed-details#2', 'X05a-after-unexplained', 'X05b-dayclosed-unexplained', 'X05c-dayclosed-unexplained-details#1', 'X05c-dayclosed-unexplained-details#2', 'NAV-07-day-detail-short', 'NAV-08-day-detail-over', 'NAV-11-premium-reports', 'NAV-13-app-lock-sheet', 'NAV-16-premium-empty'];
const pick = (id, lang, s) => {
  if (id.startsWith('X')) {
    const [base, part] = id.split('#');
    const cands = [`${base}-${lang}-s${s}${part ? '-part' + part : ''}.png`];
    for (const f of cands) if (xs.includes(f)) return `${X}/${f}`;
    return `(missing ${id})`;
  }
  for (const f of [`${id}-${lang}-s${s}.png`, `${id}-${lang}-s1.png`]) if (repo.includes(f)) return `${SH}/${f}`;
  return `(missing ${id})`;
};
for (const [lang, s] of [['en', 1], ['od', 1], ['hi', 1], ['hi', 2], ['en', 2]]) {
  const core = []; let n = 0;
  for (const [j, ids] of Object.entries(CORE)) { core.push(`## ${j}`); for (const id of ids) { core.push(pick(id, lang, s)); n++; } core.push(''); }
  const ext = EXT.map(id => pick(id, lang, s));
  const miss = [...core, ...ext].filter(l => l.startsWith('(missing'));
  writeFileSync(`${OUT}/core-${lang}-s${s}.md`, [`# CORE screens, lang=${lang} scale=${s}.0 (${n} files). Open EVERY file, in order.`, '', ...core].join('\n'));
  writeFileSync(`${OUT}/ext-${lang}-s${s}.md`, [`# EXTENSION screens, lang=${lang} scale=${s}.0 (${ext.length} files). Judge friction and severity only; NOT for SUS or journey success.`, '', ...ext].join('\n'));
  console.log(lang, s, 'core', n, 'ext', ext.length, 'missing', miss.join(' '));
}
