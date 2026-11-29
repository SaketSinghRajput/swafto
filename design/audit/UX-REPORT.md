# Phase 1 UX report: the current app, J1 to J12

Author: product-designer. Date 2026-11-21. Synthesis of `DEVICE-EVIDENCE.md` (measured on an emulator, adb-scripted), `PANEL-BASELINE.md` (nine role-played personas) and `SHARKS-BASELINE.md` (eight role-played investor archetypes).

> **Every score, percentage and persona or shark verdict below is SYNTHETIC: role-played by language models, not measured with real users.** The only measured items are the device facts, cited by defect id (D-n), and the contrast figures. Nothing here belongs in `BENCHMARKS.md`. No figure in this file was computed by me except where it says so; the rest is carried from the three source documents, which are named per row.

How to read severity. **S1** blocks a core task or silently misstates money. **S2** gives a wrong, unreadable or unsafe result that a user would hit. **S3** confuses or costs time. **S4** polish. "Nielsen" is the 0 to 4 rating: the highest the persona panel gave, or "mine" where I rated it from a screenshot. S and Nielsen are separate judgements and may differ by one step.

---

## 1. BASELINE block (all synthetic unless marked MEASURED)

| Figure | Value | Source and label |
|---|---|---|
| Mean SUS, nine personas | 43.1 | synthetic, role-played (PANEL-BASELINE section 1) |
| Mean SUS, seven target personas | 38.9 | synthetic, role-played |
| Task success counting "with difficulty" | 92.9 percent (92 of 99 persona-by-journey pairs) | synthetic |
| Task success without difficulty | 39.4 percent (39 of 99) | synthetic |
| Predicted failures | 7 of 99: J7 withdrawal four times, J11 offline sync three times | synthetic |
| First tap right | 77 of 99 | synthetic; untraced destinations counted as wrong |
| Shark panel mean, first impression and flow | 5.6 and 6.1 out of 10 | synthetic, role-played design stress test, not an investment view |
| Taps to reach Today on first run | 29 | MEASURED by script, emulator (J1) |
| Cash sale from Today | 5 taps | MEASURED by script (J2) |
| Queued entries unsent after signal returned | 12.4 minutes until the app was reopened | MEASURED, emulator (D-1) |

The Phase 4 and 5 gates in `design/PLAN.md` are SUS 80 or more and task success 95 percent or more. The baseline is below both. "Beats baseline" is judged by the five shark objections being resolved with a screenshot, not by moving role-played numbers.

### Accessibility failures (baseline)

| Id | Failure | Evidence | Status |
|---|---|---|---|
| D-2 | Enabled "Save and choose" is a white label on the beige disabled fill: contrast 1.19 sampled from the screenshot. My script computes white on `#F6EADA` as 1.18 (floored), so the sampled figure is a rounded estimate. It reads as disabled; same in Odia | J4-04-new-customer-typing-en, J4-05-new-customer-typed-wait-od | MEASURED from PNG, then recomputed |
| F2.0-10 | The same white-on-beige Save label on the count screen at font scale 2.0 | F2.0-10-count-typed-en (I viewed it: the label is nearly invisible) | SEEN, not sampled; new finding of the panel lead |
| D-3 | Odia and Hindi vowel signs lost at font scale 2.0: Odia sales title draws as a different word, Hindi matras clipped, second line of a Hindi link reduced to specks | F2.0-03-sale-form-od, F2.0-03-sale-form-hi, F2.0-01-today-top-hi | MEASURED on emulator |
| D-9 | Bottom sheets (customer picker, new customer, cancel entry) absent from the accessibility tree dump | J4-02-choose-customer-en | MEASURED by dump; TalkBack itself not run |
| P-1 | The phone field shows `00000 00000` in dark Bold brown, the same weight and near the same colour as typed digits. A user can read it as a number already entered, and in a product whose rule is that a figure nobody typed must never appear, a digit placeholder is the wrong pattern | J1-04-phone-en (I viewed it) | SEEN; my observation, no persona raised it; Nielsen 2, mine |
| D-14 | Count screen at 2.0 breaks the title mid-word ("Coun / t the / cash") and hides the keypad until "You counted" is tapped | F2.0-09-cashcheck-en, F2.0-10-count-typed-en | MEASURED |

Not an accessibility failure, kept for the record: every sampled clickable is at least 56 dp (DEVICE-EVIDENCE, Accessibility), and every other sampled text pair is above 4.5.

---

## 2. Problems by severity

Source key: D = DEVICE-EVIDENCE defect, F = PANEL-BASELINE friction (persona count in brackets), O = SHARKS objection number. Kind: **Design** = fixed by design, **Code** = a build defect (section 4), **Both** = a design rule plus a code instance.

### S1

| # | Problem | Nielsen | Kind | Evidence |
|---|---|---|---|---|
| F1 | An owner withdrawal cannot be recorded when it happens. It exists only as step 9 of Day close. Nine of nine personas picked the wrong first tap, and four of nine predict they would book it as an Expense, which would wrongly cut profit (D3 says a withdrawal sits outside profit). "In the box now" is wrong all day until the close. | 4 | Design | D-12; J7-02-today-scrolled-en, J7-05-dayclose-list2-en, J7-06-withdrawal-form-en; O1 |
| F7 | After reinstall or a new phone the book is empty although the chip said everything had been sent. No restore path. Three personas named it their dealbreaker. | 4 | Code (product decision), plus wording | D-4; J12-reinstall-today-en; O2 |

### S2

| # | Problem | Nielsen | Kind | Evidence |
|---|---|---|---|---|
| F2 | Queued entries do not send after the network returns; the chip says "waiting" for 12.4 minutes. Nothing was lost, but "safe on phone" is all the copy offers. | 3 | Code, plus wording | D-1; J11-06, J11-07; O2 |
| F3 | "Should be" and the whole breakdown are shown before the shopkeeper counts, so the count can be copied. | 3 | Design | D-20; J8-03-cash-check-en; O4 (moat) |
| F4 | The enabled primary button is unreadable (white on beige). A bug class: label colour and fill are set separately, so one can be missing. | 3 | Both | D-2, F2.0-10; J4-04 |
| F5 | Paying a supplier is a segment inside Collect. A supplier owed nothing always gets "Record as advance?", which is every cash-on-delivery payment. The supplier screen listed customer entries. | 3 | Design | D-11, D-10; J6-01, J6-04, J6-06 |
| F6 | Day close is ten steps and hard to reach: "Continue day close" is below the tab bar and needs two swipes; Purchases is the primary button even when there were none. | 3 | Design | D-6; J7-02, J8-01-dayclose-top-en; O1 |
| F9 | Large text breaks Indic words and hides controls (D-3, D-14, D-7). The app caps text at about 1.7 times at scale 2.0 (measured). | 3 | Both | F2.0-03-sale-form-od, F2.0-03-sale-form-hi; O4 (tier-2 shark) |
| F10 | Bottom sheets may be invisible to TalkBack. | 3 | Code | D-9; J4-02 |
| F12 | The splash is the word SWAFTO on teal and waits for a tap with no hint; unchanged after 24 seconds. | 3 | Design | D-13; J1-01-splash-en, J12-nonet-t90-en; O3 |
| F13 | Reports name no period ("Sales so far Rs 260.00" after a closed day of Rs 1,850), and "Estimated profit" states no basis. The free report a user would upgrade from already confuses. | 3 | Design (period naming) plus a product question on what the period is | D-8; S-reports-en, J8-09-after-close-tap-en; O5 |

### S3

| # | Problem | Nielsen | Kind | Evidence |
|---|---|---|---|---|
| P-1 | The digit placeholder in the phone field reads like typed data. | 2 (mine) | Design | J1-04-phone-en |
| F8 | A closed-day correction can only add; a locked tile does nothing when tapped; the copy says the correction lands "when that day starts at 00:00", which conflicts with the retailer-defined business day. | 3 | Both | D-14b; J9-06, J9-07 |
| F11 | The green "Saved Rs X - Cash" banner survives a change of mode or purpose (it says Cash while UPI is selected). | 2 | Code | D-10; J3-01, J6-04 |
| F14 | Settings is an underlined link at the bottom of Today. | 2 | Design | J9-06, J10-01 |
| F15 | The Expense mode switch offers Udhar and Shop stock, which personas do not understand. | 2 | Design | J6-07-expense-form-en |
| F16 | Same-looking segments do different jobs (Udhar sale appears as a tile, a Sale segment and a Collect segment). | 2 | Design | J1-12, J2-03, J5-01 |
| F17 | Shop setup: question 3 hidden under the cash keypad, language asked twice, app-lock screen adds a tap. First run is 29 taps. | 2 | Design | J1-09-cash-keypad-en, D-5; O3 |
| F20 | Cash is pre-selected on the Sale screen, so a hurried UPI sale can be booked as cash and inflate expected cash. A risk, not observed. | 2 | Design | J2-03-sale-saved-en |
| D-6/D-7 | Pinned chrome takes about 53 percent of the Today height, and the keypad block takes the lower 45 percent of entry screens. | 2 | Design | J1-12, J2-03 |
| F2 wording | "Everything on this phone has been sent" promises more than the app delivers while there is no restore. | 3 | Design | O2 |

### S4

| # | Problem | Nielsen | Kind | Evidence |
|---|---|---|---|---|
| F18 | Consent shows every switch label twice. | 1 | Both | D-17; J1-03-consent-en |
| F19 | "Add items to a sale" and "Return or exchange a sale" look like plain text. | 1 | Design | D-18 |
| F21 | Hindi and Odia wrap at normal size ("सहेजा गया" on two lines). Copy is an unreviewed draft (H13). | 1 | Design | D-16 |
| D-15 | Clock skew gives a calm banner, but recovery after the clock is corrected was not tested. | 1 | Code | J11-12, J11-13 |
| D-18 | Text hugs the top of tall rows and keys. | 1 | Design | J2-03 |
| Lead | The Expense tile icon is a dollar sign, not the rupee sign. | 1 | Design | J1-12-today-en (I viewed it) |

---

## 3. The top 10 must-fix list

Chosen from the severity table and the panel's launch gates (F1 to F7, F9, F10, F12), with the trust items F2 and F7 merged (the shark objection 2 treats them as one problem) so that the Reports period (F13) fits.

| Rank | Must fix | Evidence | Source | Where the fix lives |
|---|---|---|---|---|
| 1 | **Money you took, on Today.** Record an owner withdrawal when it happens; never an expense, never profit (D3). | D-12; J7-02, J7-05, J7-06 | Panel F1 (9 of 9, Nielsen 4); sharks O1 (unit-economics, moat, SaaS, India-seed) | Design: FLOW.md J7; tile in COMPONENTS.md |
| 2 | **Sync copy that matches the facts**, and queued entries that send on reconnect. | D-1, D-4; J11-06, J11-07, J12-reinstall-today-en | Panel F2 and F7 (9 of 9; 3 of 9 dealbreaker); sharks O2 (MSME-fintech, capital-efficiency, unit-economics) | Design: wording and states. Code: D-1 resume, D-4 restore |
| 3 | **Blind cash count.** Count first; "should be" appears only after Save. | D-20; J8-03-cash-check-en, F2.0-09 | Panel F3 (9 of 9); sharks O4 (moat) | Design: FLOW.md J8 |
| 4 | **Readable enabled buttons, fixed at the token level.** | D-2 (1.19), F2.0-10; J4-04, J4-05 | Panel F4 (9 of 9); sharks (Startup Odisha) | Design: TOKENS.md pair rule. Code: PartyPicker instance |
| 5 | **Pay supplier gets its own entry**, with no "advance" prompt on a plain payment. | D-11, D-10; J6-01, J6-04 | Panel F5 (9 of 9); sharks (capital-efficiency) | Design: FLOW.md J6 |
| 6 | **Close the day and the cash check reachable from Today**, above the fold. | D-6; J7-02, J8-01 | Panel F6 (8 of 9); sharks O1, O4 | Design: FLOW.md Today |
| 7 | **A first run with fewer taps and a splash that says what to do.** | D-13, D-5, D-17; J1-01, J1-03; 29 taps measured | Panel F12 (9 of 9), F17; sharks O3 | Design: FLOW.md J1 |
| 8 | **Indic text survives font scale 2.0**, and the count screen reflows. | D-3, D-14, D-7; F2.0-03-sale-form-od, F2.0-03-sale-form-hi | Panel F9 (both 2.0 users); sharks O4 (tier-2, Startup Odisha) | Design: TOKENS.md type rules. Code: header layout |
| 9 | **Sheets reachable by a screen reader.** | D-9; J4-02 | Panel F10; sharks (capital-efficiency) | Design: COMPONENTS.md Sheet. Code: modal tree |
| 10 | **Reports names its period and its basis.** | D-8; S-reports-en, J8-09 | Panel F13; sharks O5 (SaaS micro, moat, unit-economics) | Design: FLOW.md Reports |

Just outside the ten, handled in the same design pass: P-1 digit placeholder, F8 closed-day correction and the 00:00 wording, F11 stale banner, F14 Settings, F15 to F17.

---

## 4. Code defects: these go to the build phase, not the design

Design cannot fix these. The design documents specify the intended behaviour and wording so the build has a target.

| Id | Defect | Why it is code | Hand-over note |
|---|---|---|---|
| D-1 | Queue not resuming after the network returns | The 30 second tick and the backoff reset (suspected in DEVICE-EVIDENCE, not verified) | FLOW.md section on sync states assumes the queue retries without the app being reopened |
| D-4 | No restore after reinstall | The client has no pull path; already in `docs/handover/DEFECTS.md`; also a product decision | FLOW.md designs the honest "book found, cannot be restored yet" state, and the restore state for when it exists |
| J9-07 | The correction copy says "00:00" | It is a string tied to the calendar-date day; the 2026-10-22 decision makes the business day retailer-defined, a breaking change to `dates.ts`, D7 and the vector corpus | FLOW.md copy avoids any clock time: "when your next business day starts" |
| D-10 | Stale "Saved" banner survives a mode change | State reset bug | Component state rule in COMPONENTS.md |
| D-9 | Sheet content missing from the accessibility tree | Modal window not exposed or underlying view not hidden | Sheet requirements in COMPONENTS.md; TalkBack pass still needed |
| D-15 | Recovery after a clock reset unknown | Untested behaviour | Needs a test, not a design |

Instances with a design half (a token rule or layout rule) and a code half: D-2, D-3, D-14, D-7, D-17.

## 5. Limits

- Personas and sharks are language-model role play. They can be plausible and wrong. The riskiest assumption stays untested: that real shopkeepers will record money-out events when they happen and complete a blind count at close. Validate with at least five real shopkeepers before relying on F1 to F3 being designed away.
- Screens are from an emulator, not a low-cost handset. No speed claim is made.
- Not captured: where the Pay and Purchase tiles lead, Return and Exchange, the accountant export, Privacy, TalkBack, Odia and Hindi at scale 2.0 for most screens.
- H13: Odia and Hindi copy remains an unreviewed draft. Nothing here marks any of it reviewed.
