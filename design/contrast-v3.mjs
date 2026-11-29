// design/contrast-v3.mjs - WCAG 2.2 contrast for the Mitra v3 palette (Phase 3 design).
// Plain Node, no dependencies. Run:  node design/contrast-v3.mjs            (prints markdown)
//                                    node design/contrast-v3.mjs --derive   (also derives the money inks)
// Formula is the one in product/swafto-ui-redesign/contrast-v2.mjs and apps/mobile/test/a11y.tsx:
//   channel = c/255; lin = c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)^2.4
//   L = 0.2126 R + 0.7152 G + 0.0722 B ;  ratio = (Lhi + 0.05) / (Llo + 0.05)
// Ratios are FLOORED to two decimals (never rounded up); pass/fail uses the exact value.

const DERIVE = process.argv.includes('--derive');

// ---- the palette: Mitra (tokens.ts) with ONLY the changes the evidence demands -----------------
// CHANGED (comfort only): positive, negative, success (aliases positive). Everything else is Mitra as approved.
const MONEY_IN_COMFORT = '#195926'; // Mitra was #1E6B2E; derived by --derive (run 1)
const MONEY_OUT_COMFORT = '#84340A'; // Mitra was #A3410C; derived by --derive (run 1)

const P = {
  bg: ['#FFF6EA', '#1A1410'],
  surface: ['#FFFFFF', '#261E18'],
  surfaceRaised: ['#F6EADA', '#30261E'],
  ink: ['#2B2118', '#F6EDE2'],
  inkMuted: ['#5E4E41', '#BFAF9E'],
  edge: ['#8A7560', '#9C8A78'],
  border: ['#E6D5BF', '#3E3126'],
  borderStrong: ['#C9BCA3', '#54463A'],
  brand: ['#0A6B66', '#4FC3BA'],
  onBrand: ['#FFFFFF', '#10201F'],
  brandPressed: ['#08524E', '#3AA79F'],
  brandSoft: ['#0A6B66', '#4FC3BA'],
  header: ['#0A6B66', '#261E18'],
  onHeader: ['#FFFFFF', '#F6EDE2'],
  accent: ['#F5A524', '#F5A524'],
  onAccent: ['#12181F', '#12181F'],
  positive: [MONEY_IN_COMFORT, '#6FD48A'],
  negative: [MONEY_OUT_COMFORT, '#F2A06A'],
  success: [MONEY_IN_COMFORT, '#6FD48A'],
  warning: ['#6B4400', '#F2CF7A'],
  info: ['#24508F', '#8FB0E4'],
  selected: ['#0A6B66', '#4FC3BA'],
  onSelected: ['#FFFFFF', '#10201F'],
  tintRed: ['#FCE8E4', '#331C18'],
  tintGold: ['#FFE9B8', '#3A2E12'],
  tintIndigo: ['#E7EBF2', '#1B2436'],
  tintSale: ['#DDF3EF', '#12302D'],
  inkSale: ['#0A6B66', '#7EE0D8'],
  tintUdhar: ['#EDE4F7', '#2A1F3D'],
  inkUdhar: ['#5B2E91', '#CDB2F0'],
  tintCollect: ['#E3F2D6', '#1F3018'],
  inkCollect: ['#2F6B1B', '#A5DB86'],
  tintExpense: ['#FDE6D3', '#3A2412'],
  inkExpense: ['#8F4408', '#FFB27A'],
  tintMore: ['#EFE7DC', '#30261E'],
  inkMore: ['#5E4E41', '#BFAF9E'],
};
const get = (k, m) => P[k][m];

// ---- maths ---------------------------------------------------------------------------------------
const channel = (c) => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const rgb = (hex) => { const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) throw new Error('bad colour ' + hex); const n = parseInt(m[1], 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = (hex) => { const [r, g, b] = rgb(hex); return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b); };
const ratio = (a, b) => { const la = lum(a), lb = lum(b); return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05); };
const f2 = (r) => (Math.floor(r * 100 + 1e-9) / 100).toFixed(2);

function toHsl(hex) {
  const [R, G, B] = rgb(hex).map((v) => v / 255);
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d) { s = d / (1 - Math.abs(2 * l - 1)); if (mx === R) h = ((G - B) / d) % 6; else if (mx === G) h = (B - R) / d + 2; else h = (R - G) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, s, l];
}
function fromHsl(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const f = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return ('#' + f(r) + f(g) + f(b)).toUpperCase();
}
// the lightest colour of the same hue and saturation (0.2 % lightness steps) that reaches `target` on every background
function derive(hex, backgrounds, target) {
  const [h, s, l0] = toHsl(hex);
  for (let l = l0; l > 0; l -= 0.002) {
    const cand = fromHsl(h, s, l);
    if (Math.min(...backgrounds.map((b) => ratio(cand, b))) >= target) return cand;
  }
  return null;
}

const out = [];
const say = (s = '') => out.push(s);

if (DERIVE) {
  say('## Derivation of the money inks (comfort mode)\n');
  const lightBgs = [get('bg', 0), get('surface', 0), get('surfaceRaised', 0)];
  const TARGET = 7.05; // 7 is WCAG AAA for normal text; 0.05 margin so the floored figure shows 7.00 or more
  for (const k of ['positive', 'negative']) {
    const now = get(k, 0);
    const d = derive(now, lightBgs, TARGET);
    say(`- ${k}: Mitra ${now} (worst of bg/surface/surfaceRaised = ${f2(Math.min(...lightBgs.map((b) => ratio(now, b))))}) -> derived ${d} (worst = ${f2(Math.min(...lightBgs.map((b) => ratio(d, b))))}), same hue and saturation, lower lightness only`);
  }
  say('');
}

let failures = 0, checked = 0;
const sect = (title, rows, thr, mode, opts = {}) => {
  say(`### ${title}\n`);
  say(`| id | foreground | background | ratio | needs | result${opts.aaa ? ' | AAA 7.00' : ''} |`);
  say(`|---|---|---|---|---|---${opts.aaa ? '|---' : ''}|`);
  for (const [id, fg, bg, note] of rows) {
    const a = get(fg, mode), b = get(bg, mode), r = ratio(a, b);
    let res;
    if (opts.forbid) { res = r < thr ? 'FAILS as intended' : 'UNEXPECTED PASS'; checked++; if (r >= thr) failures++; }
    else { res = r >= thr ? 'PASS' : 'FAIL'; checked++; if (r < thr) failures++; }
    say(`| ${id} | ${fg} ${a}${note ? ' (' + note + ')' : ''} | ${bg} ${b} | ${f2(r)} | ${opts.forbid ? 'below ' : ''}${thr.toFixed(1)} | ${res}${opts.aaa ? ' | ' + (r >= 7 ? 'yes' : 'no') : ''} |`);
  }
  say('');
};

const TEXT = [], NONTEXT = [], FORBID = [];
let n = 0;
for (const fg of ['ink', 'inkMuted', 'positive', 'negative', 'brandSoft', 'warning', 'info'])
  for (const bg of ['bg', 'surface', 'surfaceRaised']) TEXT.push([`T${++n}`, fg, bg]);
for (const [f, b] of [['onBrand', 'brand'], ['onBrand', 'brandPressed'], ['onHeader', 'header'], ['onSelected', 'selected'], ['onAccent', 'accent']]) TEXT.push([`T${++n}`, f, b]);
for (const t of ['tintRed', 'tintGold', 'tintIndigo', 'tintSale', 'tintUdhar', 'tintCollect', 'tintExpense', 'tintMore']) TEXT.push([`T${++n}`, 'ink', t]);
for (const t of ['tintSale', 'tintUdhar', 'tintCollect', 'tintExpense', 'tintMore', 'tintGold', 'tintIndigo']) TEXT.push([`T${++n}`, 'inkMuted', t, 'secondary line inside a tile or banner']);
TEXT.push([`T${++n}`, 'warning', 'tintGold'], [`T${++n}`, 'info', 'tintIndigo'], [`T${++n}`, 'negative', 'tintRed']);
for (const k of ['Sale', 'Udhar', 'Collect', 'Expense', 'More']) { TEXT.push([`T${++n}`, 'ink' + k, 'surface']); TEXT.push([`T${++n}`, 'ink' + k, 'tint' + k]); }
TEXT.push([`T${++n}`, 'brandSoft', 'tintSale']);
TEXT.push([`T${++n}`, 'inkMuted', 'surfaceRaised', 'DISABLED label: the one disabled vocabulary']);

n = 0;
for (const b of ['bg', 'surface', 'surfaceRaised', 'tintSale', 'tintUdhar', 'tintCollect', 'tintExpense', 'tintMore']) NONTEXT.push([`N${++n}`, 'edge', b, 'rim of a tappable tile, row or control']);
for (const b of ['bg', 'surface', 'surfaceRaised', 'tintSale']) NONTEXT.push([`N${++n}`, 'brand', b, 'graphic']);
NONTEXT.push([`N${++n}`, 'warning', 'bg', 'sync chip rim'], [`N${++n}`, 'warning', 'surface', 'sync chip rim'], [`N${++n}`, 'ink', 'bg', 'focus outline (switch access, keyboard)'], [`N${++n}`, 'onBrand', 'brand', 'switch thumb ON'], [`N${++n}`, 'inkMuted', 'surfaceRaised', 'switch thumb OFF']);

n = 0;
FORBID.push([`X${++n}`, 'onBrand', 'surfaceRaised', 'the D-2 pair: white label on the beige fill'], [`X${++n}`, 'onBrand', 'bg'], [`X${++n}`, 'onBrand', 'surface']);

say('# Mitra v3 contrast (measured by design/contrast-v3.mjs)\n');
say('Floor: text 4.5 (WCAG 2.2 SC 1.4.3, registry CONTRAST_MIN_RATIO), non-text 3.0 (SC 1.4.11). Ratios floored to two decimals.\n');
for (const [mode, name] of [[0, 'comfort (light)'], [1, 'focus (dark)']]) {
  say(`## Mode: ${name}\n`);
  sect('Text and icons', TEXT, 4.5, mode, { aaa: true });
  sect('Control rims and graphics', NONTEXT, 3.0, mode);
  sect('Pairs that must NOT be expressible as a label (documenting D-2)', FORBID, 4.5, mode, { forbid: true });
}

// ---- money direction: the two inks side by side, and under colour-vision-deficiency simulation ----
// Simulation: Machado, Oliveira, Fernandes 2009 matrices at severity 1.0 applied in LINEAR RGB.
// ASSUMPTION: matrix values are typed from memory of that paper; treat the output as indicative and
// confirm with a colour-blind reader in M4. It is NOT used to pass or fail anything.
const M = {
  deuteranopia: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protanopia: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  tritanopia: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const toLin = (hex) => rgb(hex).map(channel);
const fromLin = (v) => '#' + v.map((x) => { const c = Math.min(1, Math.max(0, x)); const s = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return Math.round(s * 255).toString(16).padStart(2, '0'); }).join('').toUpperCase();
const sim = (hex, m) => { const l = toLin(hex); return fromLin(m.map((row) => row[0] * l[0] + row[1] * l[1] + row[2] * l[2])); };
function lab(hex) {
  const [r, g, b] = toLin(hex);
  const X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
const dE = (a, b) => { const A = lab(a), B = lab(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
say('## Money in against money out (comfort)\n');
say('| view | money-in ink | money-out ink | colour difference (CIE76 dE) | lightness-only contrast between the two |');
say('|---|---|---|---|---|');
const pin = get('positive', 0), pout = get('negative', 0);
say(`| normal vision | ${pin} | ${pout} | ${dE(pin, pout).toFixed(1)} | ${f2(ratio(pin, pout))} |`);
for (const [name, m] of Object.entries(M)) { const a = sim(pin, m), b = sim(pout, m); say(`| ${name} (simulated) | ${a} | ${b} | ${dE(a, b).toFixed(1)} | ${f2(ratio(a, b))} |`); }
say('\nReading: a small dE and a lightness contrast near 1.00 mean the two inks look alike to that viewer, so the printed sign, the arrow and the word must carry the direction. They always do (FLOW.md, COMPONENTS.md).\n');

say(`TOTAL pairs checked: ${checked}; unexpected results: ${failures}`);
console.log(out.join('\n'));
process.exitCode = failures ? 1 : 0;
