# Phase 4 design gate, iteration 1 · Synthetic shark panel on the redesign prototype

> **This is a design stress test. It is not an investment verdict.** The eight "sharks" are
> investor archetypes (`.claude/agents/shark-*.md`), each run as its own agent on 2026-11-21 and
> chaired by the Managing Partner. They are not real investors. Nothing here is real interest, an
> offer, a cheque or a valuation. **Every score below is synthetic and role-played. None of it was
> measured**, and none of it may be compared with a measured figure or written into `BENCHMARKS.md`.

**What was judged:** the HTML prototype (`design/proposals/prototype.html`) as rendered in
`design/proposals/shots/` (240 PNGs, en/od/hi, scale 1.0 and 2.0, system fonts because the Anek
faces are not embedded), against `design/audit/SHARKS-BASELINE.md`. The plan judged is in
`docs/research/R5-free-premium-plan.md`: Free, and Premium at ₹99 a month or ₹799 a year. That
price is a judgement that no price test has checked. No traction, revenue or retention figures
were given to the panel, and none appear here.

**A screen proves design and wording, not behaviour.** The D-1 queue resume and the D-4 restore
are build tasks. No prototype shot can resolve them.

**Coverage caveat (read before the scores).** Each shark was given 20 to 30 screens and opened
only 6 to 11 of them, as its own report says. A shark verdict of "not judged" means the screen
was not opened, not that it failed. The Managing Partner viewed the key screens and checked every
claim used below against the pixels or `prototype.html`. Where a shark's claim was wrong, the
correction is noted.

## Per-shark table (all scores synthetic, role-played, 1-10; baseline in brackets)

| Shark (archetype) | First impression | Flow | Fundable-grade design? | O1 habit | O2 trust | O3 first run | O4 vernacular | O5 Free/Premium | Still needs, to pass |
|---|---|---|---|---|---|---|---|---|---|
| shark-msme-fintech-vc | 7 (6) | 8 (7) | Yes, conditional | Partly | Partly | Partly | Partly | Partly* | D-1 and D-4 working on a real device |
| shark-india-seed | 7 (5) | 7 (6) | No | Partly | Partly | Partly | Partly | Partly | Sale and Close usable at scale 2.0, a "Money you took" button on Today, a Premium preview with the shop's own figures |
| shark-tier2-fund | 7 (6) | 7 (6) | Yes | Partly | Partly | Not judged | Partly, mostly | Partly | Native Odia and Hindi review (H13), proof on a real ₹7,000 handset with the real fonts at 2.0 |
| shark-saas-micro | 7 (6) | 6 (5) | No | Partly | Not judged | Not judged | Not judged | Partly | A preview built from closed-day figures, a funnel that reaches an active upgrade, Reports that do not double-count |
| shark-unit-econ-hawk | 7 (5) | 7 (6) | Yes, narrowly | Partly | Partly | Not judged** | Partly | Partly | "Money you took" visible on Today at default text size, no scrolling |
| shark-moat-skeptic | 7 (5) | 7 (6) | No | Partly | Partly | Not judged | Not judged | Partly | A count that is really blind (mask the Today hero, O-1), and the last count's result on Today |
| shark-startup-odisha | 8 (6) | 7 (7) | No | Resolved | Resolved | Partly | Partly | Resolved | Large-text Today keeps Sale and Close, a native-reviewed Odia path, a measured first-run tap count |
| shark-capital-eff-hawk | 7 (6) | 7 (6) | Yes, conditional | Partly | Partly | Not judged | Not judged | Resolved (wording) | D-1 measured in the build, D-4 restore, a first-run tap count that can be seen |

\* The msme-fintech shark said the preview is "built from the shop's own closed days". It is not.
The card is one fixed sentence (`premPrev`, prototype.html line 198) with no figure from the shop.
\*\* The unit-econ shark wrote "Unresolved" but said it did not open J1-01 or J1-09, so this counts
as not judged. It also did not read the baseline file; its baseline numbers above come from
`SHARKS-BASELINE.md`.

Panel mean (synthetic, role-played): **first impression 7.1, flow 7.0**, against a baseline of
5.6 and 6.1. Spread: 7 to 8, and 6 to 8. Fundable-grade design: 4 yes (two of them conditional
and one narrow), 4 no. As the baseline itself warns, role-played numbers can be moved at will and
prove nothing. The gate is decided on the objections below.

## The five baseline objections, before and after

The Managing Partner's ruling, using the shark majority and checked against the screenshots.

| # | Objection | Before (baseline evidence) | After (prototype evidence) | Ruling | What closes it |
|---|---|---|---|---|---|
| 1 | Daily habit buried | "Continue day close" below the tab bar, 2 swipes (D-6); withdrawal only inside the close (D-12) | "Close the day · 5 of 8 steps" pinned above the tabs, and the cash card shows "Taken by you" and "Last cash check" (`J2-01-today-en-s1.png`). **But "Money you took" is the sixth tile and sits below the fold** (`J2-01-today-en-s1.png`, `J7-04-today-after-withdraw-en-s1.png`; tile order at prototype.html line 435). The "Last cash check" row says "not counted today" but never shows the last result. | **Partly** (7 Partly, 1 Resolved) | Put "Money you took" above the fold at scale 1.0, either as a pinned action or by making the "Taken by you" row tappable. Show the last count's result on Today. |
| 2 | Trust copy overpromises | "2 waiting · safe on phone" for 12.4 min (D-1, measured); no restore after the chip said "all sent" (D-4) | The states are honest and specific: "2 on this phone only. Will send when there is signal" (`J11-02-offline-waiting-en-s1.png`); "1 not sent. Last try 11:01. Next try +5 min" (`J11-05-server-refusing-en-s1.png`); "cannot bring them back onto a new phone yet" (`J11-06-sync-sheet-failed-en-s1.png`) | **Partly.** The wording is fixed. The capability is code (D-1, D-4). The "Book found" sign-in screen (FLOW.md section 12) has no rendered shot. | Render the "Book found" screen. Measure D-1 resume in the build. Per FLOW.md, the "Sending" and "Not sent, retrying" states must not ship before D-1 is fixed. |
| 3 | First run long, silent splash | Bare "SWAFTO" splash with no cue (D-13), 29 taps measured, consent labels shown twice, app lock before Today | The splash says what the app is and asks for the language, with DRAFT badges on Hindi and Odia (`J1-01-splash-language-en-s1.png`, `J1-01-splash-language-od-s1.png`). Consent is one screen (`J1-02-consent-en-s1.png`). The app-lock offer moves to Day closed (`J8-10-day-closed-en-s1.png`). Taps: 25 by **hand count** (FLOW.md section 3), not measured. | **Partly** (only 3 sharks judged it) | Measure taps to Today on the built app. Setup is still a keypad-heavy form (`J1-07-setup-empty-en-s1.png`). |
| 4 | Vernacular breaks at 2.0; contrast 1.19 | Odia "ବିକ୍ରି" drew as "ବକ୍ର", Hindi matras clipped (D-3); white on beige, 1.19 (D-2) | Glyphs are intact at 2.0 in the shots opened (`J2-01-today-od-s2.png`, `J8-04-count-result-after-save-od-s2.png`). "Save and choose" is now white on teal (`J4-04-new-customer-typed-od-s1.png`). **New failures:** at 2.0, Today loses every entry tile (N2), and Latin digits inside Odia text read as other digits (N3). | **Partly** | Fix N2 and N3. Confirm with the real Anek fonts on a ₹7,000 handset. Native review (H13). |
| 5 | Free/Premium has no stage | Reports named no period, "Sales so far ₹260" after a ₹1,850 day (D-8); Premium was one plain row | The period is named: "This month, 1–21 Nov · Closed days: 1" (`NAV-02-reports-week-en-s1.png`). The Plan page is honest, with "Free, always", the price, "a judgement, not yet tested with shops" and "Buying is not open yet" (`NAV-06-plan-en-s1.png`). A Premium card appears on Day closed (`J8-10-day-closed-en-s1.png`). **But the card is one fixed sentence with no figure from the shop**, it sits below an app-lock offer, it also appears on a period with no closed days (`NAV-03-reports-last-month-en-s1.png`), and Reports double-counts (N4). | **Partly** (6 Partly, 2 Resolved) | Show a read-only preview built from the shop's own closed days, labelled estimate, or say plainly that there is nothing to preview yet. Put it above the app-lock offer. Fix N4. |

**Result: 0 of 5 resolved, 5 of 5 partly resolved.** Each one moved, and none is closed.

## New design objections (each checked by the Managing Partner)

| # | Objection | Raised by | Screenshot | Check |
|---|---|---|---|---|
| N1 | **The cash count is not blind.** Today shows "In the box now (by your book) ₹5,900" before the count opens, so the shopkeeper can type what the screen says. This undercuts the differentiator. Open decision O-1 (FLOW.md section 14). | moat-skeptic; MP | `J2-01-today-en-s1.png` against `J8-02-count-empty-en-s1.png` | Verified |
| N2 | **At scale 2.0, Today shows only the cash card and Close the day.** Sale, Udhar and Money you took are off screen, and the tabs wrap to 2x2. Older shopkeepers are the ones who turn on large text. | india-seed, tier2, startup-odisha, unit-econ, msme (5 of 8) | `J2-01-today-od-s2.png`, `J2-01-today-hi-s2.png`, `J2-01-today-en-s2.png` | Verified |
| N3 | **Odia text draws Latin digits that read as other digits.** The Odia plan price renders "99" and "799" as what reads like "22" and "722", and "8" in the step counter is ambiguous. The source has Latin digits (prototype.html line 276; no Odia digits anywhere in the file), so this is the font in the Odia run. A misread price or amount is S1-class. It may be a system-font artefact of the prototype, so check it with Anek before closing it. | startup-odisha; MP | `NAV-06-plan-od-s1.png`, `J2-01-today-od-s1.png` | Verified (rendered) |
| N4 | **Reports double-counts after close.** "Closed days: 1 · Sales ₹1,850" and "Today, not closed yet · Sales ₹1,850" appear together after the day was closed. The "today" card is drawn unconditionally (prototype.html line 488). | saas-micro | `NAV-02-reports-week-en-s1.png` | Verified |
| N5 | On Day closed, the app-lock offer sits above the Premium card and takes the moment of value. | india-seed, saas-micro, startup-odisha | `J8-10-day-closed-en-s1.png` | Verified |
| N6 | The supplier-saved note reads "Saved on this phone You owed them nothing…" with the full stop missing. The advance note still appears on every cash-on-delivery payment (now a note, not a blocking prompt, so D-11 is partly fixed). | capital-eff; MP | `J6-03-pay-supplier-saved-en-s1.png` | Verified |
| N7 | English leaks into Odia and Hindi: "Premium · read only" is hard-coded English, along with "21 Nov" and "+5 min". English uses "Rs 99" where the rest of the app uses "₹". | tier2, startup-odisha, saas-micro | `J8-10-day-closed-od-s1.png`, `J11-05-server-refusing-hi-s2.png`, `NAV-06-plan-en-s1.png` | Verified |
| N8 | "Count again" is offered after the book figure has been shown, so the second count is not blind. | moat-skeptic | `J8-04-count-result-after-save-en-s1.png` | Verified (design point: record both counts, append-only) |
| N9 | The "Buying is not open yet" button is honest, but the Premium path ends at a dead control. | saas-micro, unit-econ, moat | `NAV-06-plan-en-s1.png` | Expected; Play Billing is human-blocked (R4) |

Rejected or noted, not counted:
- "Pay supplier has no mode preselected" (capital-eff). This is deliberate. Removing the Cash default stops a UPI payment being booked as cash (F20, O-3).
- "The chip says On the server while the sheet says 1 not sent" (msme). These are two different states in two different shots, not a contradiction.
- The INDEX caption for `NAV-02-reports-week-*` says "week", but the shot shows "This month". The caption is wrong. The generator is `render-shots.mjs`.

## Objections that are NOT design problems (kept separate)

- **No usage evidence.** There is no retention, daily-close-rate, CAC or paying-shop figure. Every shark named this as the real blocker, with the same question: "what share of pilot shops close the day 5+ times a week by week 4?"
- **Willingness to pay ₹99 / ₹799 is untested** (R4-HA7). The Plan screen says so itself.
- **Moat.** Whether expected-vs-counted can be copied is a strategy question. Design can only make the count honest (N1, N8).
- **Distribution and CAC** to tier-2/3 Odisha kirana shops. No channel has been named.
- **D-1 resume and D-4 restore** are code and a product decision (O-6).
- **Premium readiness.** Play Billing, GSTIN, the CA ruling and counsel review (R4-HA1 to HA7) are human-blocked. The three scores still need defined and validated mathematics (CLAUDE.md, decision 4).
- **Odia and Hindi copy correctness** needs a native reviewer (H13). Nothing is marked reviewed.
- **Scheme eligibility** (Startup Odisha): DPIIT recognition and the current scheme terms must be re-verified. No amount is quoted here.

## Gate verdict

**Are the design-fixable objections resolved? No.** All five moved, and the wording and honesty
work is real, but none is closed. The redesign also exposed four new design problems that matter
more than polish: the count is not blind (N1), large text breaks Today (N2), Odia digits misread
(N3), and Reports double-counts (N4).

Iteration 2 should, in order:
1. Put Money you took on Today above the fold, and decide O-1 so the count is blind.
2. Fix N2 and N3, then confirm with the Anek fonts on the target handset.
3. Make the Day-closed preview show the shop's own figures (or an honest "nothing yet"), put it above the lock offer, and fix N4.
4. Render the "Book found" screen and measure first-run taps.

Re-run the same eight archetypes after iteration 2. Require each one to list every screen it
opened, because coverage in this run was 6 to 11 screens per shark.
