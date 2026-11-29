# Tokens for Mitra v3 (Phase 3 design)

Author: product-designer. Date 2026-11-21. Starting point: the approved Mitra palette in `apps/mobile/src/theme/tokens.ts` (M1 and M2, approved 2026-11-18). **We refine, we do not replace.** Nothing in `apps/` was touched; this is the spec the build phase reads.

Evidence labels: MEASURED = produced by a script or tool this session (`design/contrast-v3.mjs`, or fontTools by a worker, commands named). JUDGEMENT = mine. ASSUMPTION = unverified. Nothing here is a user measurement. No outdoor-legibility figure exists in the sources (LIBRARY.md section 3), so the sunlight claims below are judgement until the phone is tested in daylight.

**Document hygiene.** `check:registry` scans every markdown file. Sizes appear in tables whose header names the unit, and contrast ratios are bare decimals.

---

## 1. What changed from Mitra, and the evidence that demanded it

Rule I applied: a value changes only if a defect or a measured pair demands it. Everything else is Mitra as approved.

| # | Change | Before | After | Evidence demanding it |
|---|---|---|---|---|
| 1 | Money-in ink, comfort only (`positive`, and `success` which aliases it) | `#1E6B2E`, worst of three light surfaces 5.53 | `#195926`, worst 7.08 | Money is the one number read in shop daylight (panel, "In the box now", J1-12); LIBRARY.md item 5 says exceed AA for money text. Same hue and saturation, lightness only. MEASURED, derived by `contrast-v3.mjs --derive` |
| 2 | Money-out ink, comfort only (`negative`) | `#A3410C`, worst 5.33 | `#84340A`, worst 7.14 | Same. Also lifts negative on `tintRed` from 5.36 to 7.18 |
| 3 | Rim usage: every tappable tile, row and control is drawn with `edge` at the edge width, not the soft `border` rim | `border` rim, about 1.3 to 1.4 against the ground | `edge` rim, 3.55 to 4.38 on every ground and tint | DESIGN-SYSTEM-V2 section 1.2 flagged the soft rim as a judgement call; panel F19 and D-18 ("neither link looks tappable"). Resolves the call in favour of the strict reading of SC 1.4.11. No colour value changes |
| 4 | **Button fill and label are one token, not two** (section 5) | `PrimaryButton` set the label colour and the fill separately inside a Modal | A pair object chosen by state | D-2 (the label was white and the fill was beige), F2.0-10, F4 |
| 5 | Placeholders are never digits (section 6) | `00000 00000` in dark Bold | Slots and a visible label | P-1, J1-04, and the rule in CLAUDE.md that no figure the user did not type may appear |
| 6 | Hindi gets its own bundled face, Anek Devanagari (section 3) | No Devanagari in the shipped fonts (2 danda marks only, MEASURED in LIBRARY.md) | Static Regular, Medium, Bold | D-3, D-16, PLAN.md decision 6 |
| 7 | Header, title and sheet layout rules for Indic text at scale 2.0 (section 4) | Fixed pinned chrome | Height by content, no truncation | D-3, D-14, D-6 |

Not changed on purpose: `brand`, `header`, `edge`, `inkMuted`, every tint and ink pair, the whole Focus (dark) palette, the marigold trio (retained, undrawn), radii, elevation, motion. Their measured pairs already clear the floors (tables in section 2).

---

## 2. Palette and measured contrast

Floors: text 4.5 (WCAG 2.2 SC 1.4.3, registry `CONTRAST_MIN_RATIO`); control rims and meaningful graphics 3.0 (SC 1.4.11). Formula: each channel c over 255 is linearised (c at most 0.04045 gives c over 12.92, else ((c + 0.055) over 1.055) to the power 2.4); L = 0.2126 R + 0.7152 G + 0.0722 B; ratio = (lighter L + 0.05) over (darker L + 0.05). Ratios are floored to two decimals. Script: `design/contrast-v3.mjs` (run with `node design/contrast-v3.mjs`, add `--derive` to reproduce the money-ink derivation). It checked 152 pairs and found 0 unexpected results (comfort 76, focus 76). The "AAA" column marks 7.00 or more.

### 2.1 Colour values (comfort light, focus dark)

| Token | Comfort | Focus | Change |
|---|---|---|---|
| `bg` | `#FFF6EA` | `#1A1410` | = |
| `surface` | `#FFFFFF` | `#261E18` | = |
| `surfaceRaised` | `#F6EADA` | `#30261E` | = |
| `ink` | `#2B2118` | `#F6EDE2` | = |
| `inkMuted` | `#5E4E41` | `#BFAF9E` | = |
| `edge` | `#8A7560` | `#9C8A78` | = |
| `border`, `borderStrong` | `#E6D5BF`, `#C9BCA3` | `#3E3126`, `#54463A` | = (rules only, never enclose a control) |
| `brand`, `brandSoft`, `selected` | `#0A6B66` | `#4FC3BA` | = |
| `onBrand`, `onSelected` | `#FFFFFF` | `#10201F` | = |
| `brandPressed` | `#08524E` | `#3AA79F` | = |
| `header`, `onHeader` | `#0A6B66`, `#FFFFFF` | `#261E18`, `#F6EDE2` | = |
| `positive`, `success` (money in) | **`#195926`** | `#6FD48A` | **V comfort** |
| `negative` (money out) | **`#84340A`** | `#F2A06A` | **V comfort** |
| `warning`, `info` | `#6B4400`, `#24508F` | `#F2CF7A`, `#8FB0E4` | = |
| tints `tintRed`, `tintGold`, `tintIndigo` | `#FCE8E4`, `#FFE9B8`, `#E7EBF2` | `#331C18`, `#3A2E12`, `#1B2436` | = |
| action tint and ink: Sale, Udhar, Collect, Expense, More | tint `#DDF3EF`, `#EDE4F7`, `#E3F2D6`, `#FDE6D3`, `#EFE7DC`; ink `#0A6B66`, `#5B2E91`, `#2F6B1B`, `#8F4408`, `#5E4E41` | tint `#12302D`, `#2A1F3D`, `#1F3018`, `#3A2412`, `#30261E`; ink `#7EE0D8`, `#CDB2F0`, `#A5DB86`, `#FFB27A`, `#BFAF9E` | = |
| `accent` trio (marigold) | retained, never drawn | same | = |

**New usage, no new colour:** the new "Money you took" tile uses the neutral More pair (`tintMore`, `inkMore`), deliberately not the peach Expense pair, so the eye does not file a withdrawal under expenses (F1, D3).

### 2.2 Every text and icon pair (floor 4.5)

Columns are comfort then focus. T7 to T12 and T44 comfort use the new money inks.

| Id | Foreground on background | Comfort | Focus |
|---|---|---|---|
| T1 | ink on bg | 14.71 | 15.74 |
| T2 | ink on surface | 15.74 | 14.14 |
| T3 | ink on surfaceRaised | 13.27 | 12.75 |
| T4 | inkMuted on bg | 7.42 | 8.54 |
| T5 | inkMuted on surface | 7.94 | 7.68 |
| T6 | inkMuted on surfaceRaised | 6.69 | 6.92 |
| T7 | positive on bg | 7.85 | 9.95 |
| T8 | positive on surface | 8.40 | 8.94 |
| T9 | positive on surfaceRaised | 7.08 | 8.06 |
| T10 | negative on bg | 7.92 | 8.69 |
| T11 | negative on surface | 8.47 | 7.81 |
| T12 | negative on surfaceRaised | 7.14 | 7.04 |
| T13 | brandSoft on bg | 5.93 | 8.55 |
| T14 | brandSoft on surface | 6.34 | 7.68 |
| T15 | brandSoft on surfaceRaised | 5.35 | 6.92 |
| T16 | warning on bg | 8.00 | 12.14 |
| T17 | warning on surface | 8.56 | 10.91 |
| T18 | warning on surfaceRaised | 7.21 | 9.83 |
| T19 | info on bg | 7.49 | 8.24 |
| T20 | info on surface | 8.01 | 7.41 |
| T21 | info on surfaceRaised | 6.75 | 6.68 |
| T22 | onBrand on brand (primary label, Sale tile) | 6.34 | 7.88 |
| T23 | onBrand on brandPressed | 9.02 | 5.77 |
| T24 | onHeader on header | 6.34 | 14.14 |
| T25 | onSelected on selected | 6.34 | 7.88 |
| T26 | onAccent on accent (retained) | 8.74 | 8.74 |
| T27 | ink on tintRed | 13.35 | 13.73 |
| T28 | ink on tintGold | 13.19 | 11.47 |
| T29 | ink on tintIndigo | 13.17 | 13.40 |
| T30 | ink on tintSale | 13.60 | 12.19 |
| T31 | ink on tintUdhar | 12.77 | 13.31 |
| T32 | ink on tintCollect | 13.45 | 12.13 |
| T33 | ink on tintExpense | 13.07 | 12.58 |
| T34 | ink on tintMore | 12.84 | 12.75 |
| T35 | inkMuted on tintSale (secondary line in a tile) | 6.86 | 6.62 |
| T36 | inkMuted on tintUdhar | 6.45 | 7.22 |
| T37 | inkMuted on tintCollect | 6.78 | 6.58 |
| T38 | inkMuted on tintExpense | 6.59 | 6.82 |
| T39 | inkMuted on tintMore | 6.48 | 6.92 |
| T40 | inkMuted on tintGold (banner secondary line) | 6.66 | 6.23 |
| T41 | inkMuted on tintIndigo | 6.64 | 7.27 |
| T42 | warning on tintGold | 7.17 | 8.85 |
| T43 | info on tintIndigo | 6.70 | 7.02 |
| T44 | negative on tintRed | 7.18 | 7.58 |
| T45 | inkSale on surface | 6.34 | 10.56 |
| T46 | inkSale on tintSale | 5.48 | 9.10 |
| T47 | inkUdhar on surface | 9.35 | 8.75 |
| T48 | inkUdhar on tintUdhar | 7.59 | 8.24 |
| T49 | inkCollect on surface | 6.48 | 10.20 |
| T50 | inkCollect on tintCollect | 5.53 | 8.75 |
| T51 | inkExpense on surface | 7.00 | 9.28 |
| T52 | inkExpense on tintExpense | 5.81 | 8.25 |
| T53 | inkMore on surface | 7.94 | 7.68 |
| T54 | inkMore on tintMore | 6.48 | 6.92 |
| T55 | brandSoft on tintSale | 5.48 | 6.62 |
| T56 | inkMuted on surfaceRaised, **the disabled label** | 6.69 | 6.92 |

Lowest text pair: comfort 5.35 (brandSoft on surfaceRaised); focus 5.77 (onBrand on brandPressed). Money text (T7 to T12) is now AAA on every light surface.

### 2.3 Control rims and graphics (floor 3.0)

| Id | Pair and use | Comfort | Focus |
|---|---|---|---|
| N1 | edge on bg (key, chip, tile rim against the ground) | 4.09 | 5.48 |
| N2 | edge on surface | 4.38 | 4.93 |
| N3 | edge on surfaceRaised (tray, aux key) | 3.69 | 4.44 |
| N4 | edge on tintSale | 3.78 | 4.25 |
| N5 | edge on tintUdhar | 3.55 | 4.64 |
| N6 | edge on tintCollect | 3.74 | 4.22 |
| N7 | edge on tintExpense | 3.63 | 4.38 |
| N8 | edge on tintMore | 3.57 | 4.44 |
| N9 | brand on bg | 5.93 | 8.55 |
| N10 | brand on surface | 6.34 | 7.68 |
| N11 | brand on surfaceRaised | 5.35 | 6.92 |
| N12 | brand on tintSale | 5.48 | 6.62 |
| N13 | warning on bg (sync chip rim) | 8.00 | 12.14 |
| N14 | warning on surface | 8.56 | 10.91 |
| N15 | ink on bg (focus outline) | 14.71 | 15.74 |
| N16 | onBrand on brand (switch thumb ON) | 6.34 | 7.88 |
| N17 | inkMuted on surfaceRaised (switch thumb OFF) | 6.69 | 6.92 |

Lowest rim: comfort 3.55 (edge on tintUdhar). Every tappable tile now clears the strict reading of SC 1.4.11.

### 2.4 Pairs that must never be expressible as a label (documents D-2)

| Id | Pair | Comfort | Focus | Result |
|---|---|---|---|---|
| X1 | onBrand on surfaceRaised (white on the beige fill) | 1.18 | 1.13 | fails as intended |
| X2 | onBrand on bg | 1.07 | 1.08 | fails as intended |
| X3 | onBrand on surface | 1.00 | 1.02 | fails as intended |

The device sample read 1.19 for X1 (sampled from a PNG; mine is computed and floored). The point of this table: a label colour that fails against another surface token must be unreachable, which is what section 5 does.

### 2.5 Informational (no threshold)

Header on bg is 5.93 comfort and 1.11 focus: the Focus header is not told apart from the ground by colour, so keep the `borderStrong` hairline under it (as Mitra already specifies). Tint fills alone (about 1.1 against the ground in comfort, DESIGN-SYSTEM-V2 I5 to I9) do not enclose a tile; the `edge` rim does (N4 to N8).

---

## 3. Money direction: never colour alone

Every money figure that has a direction carries four things at once; colour is the fifth and additive. A component that draws a directional figure without the first three fails review.

| Carrier | Money in | Money out | Money you took (withdrawal) |
|---|---|---|---|
| Printed sign | `+` | `-` (a real minus sign) | `-` |
| Arrow glyph beside it | `in` (arrow down into the box) | `out` (arrow up) | `out`, plus the word "taken" |
| Word | "cash in", "received" | "paid out", "expense" | "Money you took" |
| Row or card grouping | Under "Came in" | Under "Went out" | Under its own line "Taken by you (not an expense)" |
| Colour (additive) | `positive` | `negative` | `inkMore` (neutral), never `negative` |

Simulation (indicative; matrix values typed from memory of Machado, Oliveira and Fernandes 2009, ASSUMPTION; confirm with a colour-blind reader in M4). With the new inks the two look alike to a red-green deficient viewer: colour difference (CIE76) is 21.2 simulated deuteranopia and 9.5 simulated protanopia against 66.8 for normal vision, and the lightness-only ratio between them is 1.00 for normal vision, 1.14 and 1.26 simulated. **So colour cannot be trusted to say in or out for those viewers, and the design never asks it to.** The new, darker inks do not make this worse than Mitra's (Mitra's pair gave 25.6 and 11.3 simulated); I am not claiming they improve it. They are darker for sunlight legibility, not for colour-blind separation.

Other non-colour rules: cancelled rows carry a strike and the word "cancelled"; sync chips carry an icon and words; the selected segment carries a tick; status is never a bare hue.

---

## 4. Type

### 4.1 Faces

| Language | Face | Files | Licence | Status |
|---|---|---|---|---|
| English and Odia | Anek Odia (full Basic Latin, 90 Odia code points, rupee sign; MEASURED in LIBRARY.md) | `AnekOdia-Regular`, `-Medium`, `-Bold` (shipped, static) | SIL OFL 1.1, Anek Project Authors | In the app |
| Hindi | **Anek Devanagari** | `AnekDevanagari-Regular`, `-Medium`, `-Bold`, static instances cut from the upstream variable file | SIL OFL 1.1 | Licence **CONFIRMED** (below); bundling is a build task |
| Icons | `SwaftoIcons` (Lucide subset, ISC) | shipped | ISC with the Feather MIT notice | In the app |

**Anek Devanagari licence, confirmed from its own repo (MEASURED by a worker on 2026-11-21).** `https://github.com/EkType/Anek`, root file `OFL.txt` (4379 bytes; the only licence file). Line 1 is "Copyright 2021 The Anek Project Authors (https://github.com/EkType/Anek)"; line 3 is "This Font Software is licensed under the SIL Open Font License, Version 1.1". The copyright line carries **no Reserved Font Name clause** (the worker's grep for it returned 0). The font file's own name table agrees: nameID 0 is that copyright line, nameID 13 names OFL 1.1, nameID 14 is `https://scripts.sil.org/OFL`. Fontsource's API also reports OFL-1.1 for the family; Google Fonts was not parsed (NOT CONFIRMED there). The repo holds only a variable file (`fonts/AnekDevanagari/variable/`, axes weight 100 to 800 and width 75 to 125, version 1.003). Cutting a static instance is a Modified Version; with no Reserved Font Name the name restriction in OFL clause 3 has nothing to bite on, and clause 2 requires the copyright and licence travel with every copy. That is my reading of the licence text, not legal advice; the CTO's `check:licences` and the open-source compliance analyst own the final call.

Build notes for the CTO (design cannot do these): cut weight 400, 500 and 700 at width 100 with `fontTools.varLib.instancer` (the worker measured only 500 and 700); the static files must pass `check:font` (no `fvar`); add `OFL-AnekDevanagari.txt` beside them; `check:licences` currently recognises `AnekOdia-*` only and must learn the new family, and any check change needs `npm run prove:verifiers`. The family-by-language choice is: Hindi uses Anek Devanagari, Odia and English use Anek Odia. Never map by internal family name (LIBRARY.md section 4).

### 4.2 Scale (Mitra's steps, unchanged)

Sizes are scale-independent pixels. `body` equals the registry minimum by construction.

| Step | Comfort | Focus | Used by |
|---|---|---|---|
| `body` | 17 | 20 | body copy, secondary lines |
| `label` | 17 | 19 | chrome labels, quiet buttons |
| `lead` | 19 | 22 | tile label, list name, step title |
| `heading` | 21 | 25 | header title, primary button, keypad digits |
| `figure` | 24 | 29 | row amounts, entry amount |
| `hero` | 36 | 38 | "In the box now", ledger total |

The text-size picker (Normal 1.0, Large 1.25, Extra large 1.5) multiplies every step as Mitra already specifies. Body copy follows the system scale up to 2.0; chrome stops at 1.5 (registry cap). Rules: weight Medium for body, Bold for labels and money; tabular figures on every money style; no letter-spacing, no all-caps.

### 4.3 Leading, checked against the vowel-sign clipping (D-3)

Measured by a worker with fontTools 4.68.0 and uharfbuzz 0.57.0 (commands in the worker's report; scripts in the session scratchpad). Em fractions of the 2000-unit em.

| Face | hhea line box (ascent + descent) | Tallest single glyph above the baseline | Deepest single glyph below | Ink-only box |
|---|---|---|---|---|
| Anek Devanagari, weight 500 | 1.7055 | 0.972 (Udatta, U+0951) | 0.474 (vocalic-LL matra, U+0963, rare) | 1.446 |
| Anek Devanagari, weight 700 | 1.7055 | 0.982 | 0.4965 | 1.4785 |
| Anek Odia Bold | 1.68 | 0.9735 (candrabindu, U+0B01) | 0.444 | 1.4175 |

Shaped samples in Devanagari (top and bottom ink, em): the sales word, "saved" and "adjustments add" strings, and the rupee sign all stay within 0.8965 above and 0.216 below. Rupee sign U+20B9 is in the Devanagari face's cmap, so no fallback is needed there.

**Reading, and what I decide.**
1. The repo leading of 1.8 times the size exceeds the measured hhea box of both faces (1.7055 and 1.68) by 0.0945 and 0.12 em respectively. **Keep 1.8 for every Indic text line.** Do not tighten it.
2. Line height therefore is **not by itself** the proven cause of D-3. The cause is unverified. The most likely candidates are a fixed-height or clipped title container and the font-scale handling at 2.0 (the app caps chrome at 1.5 while the line scales with the full system value; `tokens.ts` has a correction for this). I have not run the device. The design therefore sets container rules rather than claiming a leading fix.
3. Single-glyph bounds do not capture GPOS mark stacking; the shaped samples cover a few words only. NOT CONFIRMED for arbitrary conjuncts, which is why the headroom is kept.
4. The rupee sign and digits inside a Devanagari money line span 0.65 above and 0.13 below in the sample, which fits a 1.4 line box; the same was **not measured for Anek Odia**, so `leadingMoney` of 1.4 stays unadopted until it is (DESIGN-SYSTEM-V2 section 1.3 already flags this).

**Container rules (the design's answer to D-3, D-14 and F9):**
- A title, label or row never has a fixed height. It has a minimum height from the control size and grows by content.
- No Odia or Hindi title is cut off with a line limit; it wraps. A title never breaks inside a word: the text container is given the width it needs before the right-hand figure is allowed to take space, and when it cannot fit, the figure drops below the title.
- The first line of any wrapped Indic text has top padding of at least 0.1 em beyond the leading (JUDGEMENT; ink above the declared ascent was measured on Odia in `tokens.ts`), and the clip box is the container, never the text node.
- Acceptance test for the build: at system scale 2.0, the strings for Sales, Count the cash, the Hindi "सहेजा गया" chip and the Hindi "अभी बॉक्स में" line render with every vowel sign visible, in Odia and Hindi, on `check:layout`'s device size and on the emulator. Screenshots are the proof. English at scale 2.0 already passes except where the container breaks a word (D-14).

---

## 5. The disabled and enabled bug class (D-2), fixed at the token level

**The bug class:** a control's label colour and fill colour are two independent props, so any state can end with a label from one state on the fill of another. White on the beige disabled fill is X1 in section 2.4.

**The fix: a state is a pair, and a component chooses the state, never the colours.** Specification, not app code:

```
button.primary.enabled   = { fill: brand,         label: onBrand,  rim: none }
button.primary.pressed   = { fill: brandPressed,  label: onBrand,  rim: none }
button.primary.disabled  = { fill: surfaceRaised, label: inkMuted, rim: border at edgeWidth }
button.secondary.enabled = { fill: surface,       label: ink,      rim: brand at edgeWidth }
button.secondary.disabled= { fill: surfaceRaised, label: inkMuted, rim: border at edgeWidth }
```

Rules the build should enforce, and the checks to extend (any check change needs `npm run prove:verifiers`, CLAUDE.md before-commit item 4):
1. The Button component takes `state` and reads the pair. It has no `labelColor` or `fill` prop. A label colour cannot be passed in.
2. `onBrand` and `onSelected` are only reachable through a pair whose fill is `brand`, `brandPressed` or `selected`. `check:design` (or a unit test in `tokens.spec`) should assert that no component file references `onBrand` outside the pair definitions. Planting a defect (a Button with `onBrand` on `surfaceRaised`) must produce a real failure.
3. The same pair rule holds inside a Sheet or Modal: pairs are resolved by the Button, not by the parent's context, which is where D-2 happened.
4. The disabled pair is always readable (T56: 6.69 comfort, 6.92 focus) and always carries a reason: a disabled primary says why in the line above it ("Type a name to continue"), never silently (J9-06).
5. Every pair above has its ratio in section 2 (T22, T23, T56, N10 and the rim in N3).

---

## 6. Inputs and placeholders (P-1)

- Every field has a **visible label above it**, always. The label is `inkMuted` Medium, never inside the field.
- A field is never filled with example digits. The phone field shows ten empty **slots** (an underscore shape drawn in `edge`, no digit) plus the `+91` prefix; typed digits are `ink` Bold and fill the slots left to right. Empty slots are shapes, not numbers, so they cannot be read as data.
- An amount field shows a blank with a visible rupee sign and the word "Type the amount" as a hint line. No zero is pre-typed; the keypad's first press creates the number.
- Hint text uses `inkMuted` (T4 to T6, all above 4.5) and is a word, not a digit string.
- No input is ever pre-filled, suggested or auto-completed from history, a contact list, the camera or a voice (CLAUDE.md, "No inference in data entry").

---

## 7. Spacing, size and the 56 dp floor

Spacing in density pixels (unchanged from Mitra, on a base of four):

| Step | Value |
|---|---|
| `xs` | 4 |
| `sm` | 8 |
| `gutter` | 12 |
| `md` | 16 |
| `lg` | 24 |
| `xl` | 32 |

Rules:
- **Primary-target floor: 56 dp** (registry `TOUCH_TARGET_MIN_DP`; higher than the platform's, which LIBRARY.md section 5 records). No tappable element is under it, including the sync chip, the back button, a "Nothing today" action and a keypad key. Control heights derive from the floor: `md` 56, `lg` 64, `xl` 72.
- The single primary action on a screen is `xl`. Keypad keys and segments are `lg`. Rows and chips are `md` or more.
- Gap between adjacent targets is at least `sm`. Two destructive or money-moving controls are never adjacent without a `lg` gap.
- Primary actions sit in the bottom thumb zone (one-handed grip was the most observed, with the limits LIBRARY.md section 5 states). The sticky bar above the tab bar carries the screen's one primary action.
- Radii (`md` 16, `lg` 20, `xl` 24, pill), flat cards, a single elevation for sheets, rim widths (hairline 1, edge 2) and motion (state 160 ms, sheet 240 ms, zero under reduced motion) are unchanged. No looping animation anywhere.

---

## 8. Daylight and cheap LCDs (JUDGEMENT, to be tested on the phone)

- The ground stays warm paper `#FFF6EA` rather than white (Mitra, cuts glare).
- Money and body text exceed AA by a wide margin (lowest body pair 5.35, money AAA). Weight is Medium or Bold, never Light.
- Pale tints are never the only boundary: every tappable tile has the 2 px `edge` rim (N4 to N8).
- Selected state is a filled teal with a tick, not a tint change.
- The sign and word, not the hue, carry meaning, so a washed-out screen loses nothing.
- Decision rule: if the daylight test on the real handset shows the icon stroke or tile text thin, thicken the icon stroke first (DESIGN-SYSTEM-V2 section 2) before touching any colour. Daylight legibility has no cited numeric threshold; this section is a hypothesis.

---

## 8b. Layout rules found by rendering the prototype (iteration 1, 2026-11-21)

Rendering the prototype in Odia, Hindi and English at text scale 1.0 and 2.0 found overflow that the written spec allowed. These rules close it. They are design rules, checked in the prototype by `design/proposals/render-shots.mjs`; the build must hold them under `check:layout`.

1. **Grids are fluid and stay two columns.** Tile columns come from the container (`minmax(0, 1fr)`), never from content width. A label wraps at word boundaries inside its tile and never breaks inside a word. **Iteration 2 reverses the iteration 1 one-column fallback:** a single column pushed half of the actions below the fold and made the app slower (gate: first-tap-right fell from 77 to 68 of 99, synthetic). Instead the six tiles are compact (icon without a disc, label at the body floor with Indic leading), short tile labels are chosen so no single word is wider than the cell, and all six actions sit above the fold at 1.0 in all three languages; at text scale 2.0 the actions come above the hero and at least the four most used are in view. The render script asserts this (`shots/TILES-IN-VIEW.md`).
2. **Money never wraps and never overflows.** An amount is one unbreakable run. The hero figure scales with the text setting but is limited by the width of its card (a width-based ceiling), so a large setting cannot push it out of the frame.
3. **Label and value rows stack when they do not fit.** The label takes the line and the value drops below it, aligned to the end. A row never shortens the value to fit the label.
4. **Names wrap, amounts do not.** In a list row the name wraps or breaks inside its box; the amount drops under the name when there is no room.
5. **A zero carries no sign.** A plus or minus is printed only on a non-zero amount. A zero line reads as a plain amount.
6. **Header at large text.** The shop name is one line with an ellipsis and the full name is available on the element. Chrome text inside the header is capped at 1.25 times, the chip drops under the title when the row is full, and the band must stay near a quarter of the frame at scale 2.0.
7. **Sticky bar and scroll area.** The scroll area shrinks and scrolls (it must be able to reach below the minimum content height) and ends with padding at least the height of the sticky bar, so the last tile row can be scrolled clear of it.
8. **Floor on chrome text.** The sync chip is never below the body floor of 17 scale pixels, at any setting.
9. **Tab bar at large text.** One row at every size, labels at the 17 scale-pixel floor (iteration 2: two rows cost too much height). Chrome may sit below its 1.5 cap.
10. **Hero is compact, and blind while a count is open.** "In the box now" and the figure share one line; the breakdown is behind Details. While a count is open (started, not saved) the hero shows "count first" and no book figure, no breakdown and no last-check line (O-1 decided). "Count again" is blind as well: it shows neither the first count nor the book figure; every count is kept (append-only) and listed after the second is saved.
11. **Entry screens put the keypad first at 2.0.** Header is back and title only (no chip), labels are capped at 1.25, the saved line and its Cancel sit in the footer above the Add button (so the keypad is never pushed down), the disabled Add button carries its reason as a second line, and the withdrawal note is one line with Why?. The render script asserts the keypad is fully inside the visible area at scroll top.
12. **Nothing carries over after a save.** The person and the mode are cleared after every save; no mode is ever preselected (O-3).
13. **Odia digits: the Latin nine looks like the Odia two (finding, root cause measured, not a font defect).** The Odia digit two (U+0B68) is itself drawn as a bowl with a tail, which is what a Latin nine looks like, so a reader of Odia numerals can take 9 for two. Nothing in the prototype substitutes or damages the glyph: outlines, cmap and shaping are identical between the shipped font, a fresh subset and the embedded subset; no lookup maps a Latin digit to an Odia digit; Chromium uses the Anek face with no fallback. The shipped app draws the same glyph (screenshot crop comparison), so the effect exists in the app today. Swapping the digit face does **not** remove it: ink overlap of each face's Bold nine with U+0B68 was 0.907 for Anek, 0.881 for Noto Sans, 0.874 for Hind and 0.851 for Mukta (one worker's method; an earlier worker measured Anek at 0.789 and 0.908 with other methods, so compare only within a table). **Decision for Saket, with native Odia readers (H13):** keep Latin digits everywhere (the keypad, UPI apps and phone numbers use them) and never let a lone digit carry a figure: money always carries the rupee sign and two decimals ("₹5,900.00"), a time carries its colon; or show Odia numerals in Odia mode (a product decision that also changes the keypad and every entered figure). No new font is proposed. The risk stays open until a native reader confirms that "₹5,900.00" is read correctly; a 9 that reads as 2 in a money figure would be S1.

## 9. Open items

1. Cut and bundle the Anek Devanagari static files; extend `check:font`, `check:licences`, `check:layout` and `prove:verifiers` (build).
2. Verify the cause of D-3 on the emulator at scale 2.0 with the container rules in section 4.3.
3. Colour-blind reader test of the money inks (M4); the simulation here is indicative.
4. Daylight test on the real handset.
5. Odia and Hindi copy for all new strings is an unreviewed draft (H13). Nothing is marked reviewed.
6. Measure Anek Odia rupee and digit ink before adopting `leadingMoney`.
