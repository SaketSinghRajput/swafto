# Phase 1 · Synthetic shark panel: baseline design stress test

> **This is a design stress test. It is not an investment verdict.** The eight "sharks" are
> investor archetypes (from `.claude/agents/shark-*.md`), role-played by the Managing Partner on
> 2026-11-21. They are not real investors and nothing here is real interest, an offer or a
> valuation. **Every score below is synthetic and role-played. None of it was measured.** The
> sharks reacted only to the app's first impression and flow as captured in
> `design/audit/screens/` and `design/audit/DEVICE-EVIDENCE.md` (emulator, debug build, local
> API), plus the plan in `docs/research/R5-free-premium-plan.md` (Free / Premium, ₹99 a month /
> ₹799 a year, a judgement from R4 that a price test has not yet checked). No traction, revenue or
> retention figures were given to the panel, and none appear here.

Inputs: `design/PLAN.md` (Phase 1 gate), `DEVICE-EVIDENCE.md` (defects D-1 to D-20, journeys
J1 to J12), and the screenshots named in each row. No other app's screens were used or copied.

## Per-shark table (all scores synthetic, role-played, 1-10)

| Shark (archetype) | First impression (synthetic, role-played) | Flow (synthetic, role-played) | Would pass because | One demanded change |
|---|---|---|---|---|
| shark-msme-fintech-vc (MSME-fintech lens) | 6 | 7 | A book of record has to be trusted. "Everything on this phone has been sent" does not lead to a restore after reinstall (D-4, `J12-reinstall-today-en`), and the "2 waiting · safe on phone" chip stayed put for 12.4 min after the network came back (D-1, `J11-07-still-waiting-12min-en`). An investor in this lens funds a ledger shopkeepers can rely on, not one that can come back empty. | Make the sync copy true: queued entries send on reconnect, and the book comes back after a reinstall (D-1, D-4). |
| shark-india-seed (Bharat-first seed) | 5 | 6 | The first 30 seconds undersell the product. The first screen is the word SWAFTO on teal with no hint to tap (D-13, `J1-01-splash-en`). Then come consent with every switch label printed twice (D-17, `J1-03-consent-en`) and an app-lock screen before Today (D-5, `J1-11-applock-en`). It takes 29 taps to reach Today (J1). | Cut first run to the fewest taps before the first sale: a tappable splash cue, consent labels shown once, the app-lock offer moved to after the first close. |
| shark-tier2-fund (tier-2/3 India) | 6 | 6 | The vernacular promise is the wedge, and it breaks where older shopkeepers turn on large text. At font scale 2.0 the Odia "ବିକ୍ରି" draws as "ବକ୍ର" and Hindi titles lose their matras (D-3, `F2.0-03-sale-form-od`, `F2.0-03-sale-form-hi`). Hindi pills wrap and touch the border (D-16, `J8-01b-dayclose-list-hi`), and the copy is still a draft (H13). | Odia and Hindi stay intact at font scale 2.0 on every core screen (D-3, D-16), checked by a native reviewer. |
| shark-saas-micro (SaaS micro-VC) | 6 | 5 | There is no visible route from free value to paid. Reports gives Premium one plain row, "Premium dashboard · Sales estimate and comparisons" (`S-reports-en`). The headline figures above it ("Sales so far ₹260.00" after a ₹1,850 closed day) name no period (D-8), so the free report a user would upgrade from already confuses. | Label the period on every report figure (D-8). Show a read-only Premium preview built from the shop's own closed days, at the moment of value (the Day closed screen). |
| shark-unit-econ-hawk (skeptic) | 5 | 6 | At ₹99 a month the habit has to be daily, and the daily close is the habit. "Continue day close" sits below the tab bar and needs 2 swipes (D-6, `J7-02-today-scrolled-en`). Closing takes 10 taps at best (J8). The owner-withdrawal entry is buried inside the close (D-12, `J7-05-dayclose-list2-en`). | Put "Close the day" and "Money you took" on Today, with no scrolling needed (D-6, D-12). |
| shark-moat-skeptic (skeptic) | 5 | 6 | Today's tile grid reads like any ledger app (`J1-12-today-en`). What sets SWAFTO apart is the cash reconciliation: expected against counted, the UPI check and "Count again" (`J8-06-short-result-en`). It appears only at the end of the close, so a demo never gets there. | Surface the cash check (expected cash and whether the last count matched) on Today, so the difference is visible in the first screen. |
| shark-startup-odisha (state scheme evaluator) | 6 | 7 | An evaluator here would not pass on design alone, but a demo in Odia with clipped titles (D-3) or an unreadable button costs the jury's confidence. The enabled "Save and choose" label is white on beige at contrast 1.19 (measured) (D-2, `J4-04-new-customer-typing-en`, `J4-05-new-customer-typed-wait-od`). | A clean Odia demo path, first run to day closed, with no clipping and no contrast failure (D-2, D-3). |
| shark-capital-eff-hawk (skeptic) | 6 | 6 | Every confusing moment becomes a support call that a ₹99 plan cannot pay for. Examples: the stale "Saved ₹300.00 · Cash" banner above an unrelated supplier prompt (D-10, `J6-04-supplier-chosen-en`), "Record as advance?" on every cash-on-delivery supplier payment (D-11), sheets missing from the accessibility tree (D-9), and the sync stall (D-1). | Remove the support-ticket generators first: D-1, D-10, D-11. |

Panel mean (synthetic, role-played): first impression 5.6, flow 6.1. Spread 5 to 7. These are
role-played opinions, not measurements, and they must not be compared with any measured figure.

**What every shark credited (grounded):** correcting an entry is calm and honest, with a
struck-through row and "Enter it again correctly" (`J9-03-cancelled-en`). The shortfall screen
coaches instead of blaming (`J8-06-short-result-en`). Withdrawals are kept apart from profit
(`J8-09-after-close-tap-en`). An offline sale saves at once (`J11-02-offline-sale-saved-en`). A
cash sale takes 5 taps from Today (J2). Every target measured is at least 56 dp, and every sampled
contrast pair except D-2 is above 4.5:1 (DEVICE-EVIDENCE, Accessibility). The sharks counted this
as craft behind a product that does not yet show its value up front.

## Synthesis: the 5 most repeated objections that map to UX or flow

| # | Objection | Raised by | Evidence | Design direction |
|---|---|---|---|---|
| 1 | **The daily habit (close, withdrawal, cash check) is buried** | unit-econ, moat, saas-micro, india-seed | D-6, D-12, `J7-02-today-scrolled-en`, `J8-06-short-result-en` | Today has to carry the close and the cash state above the fold. Let the pinned chrome collapse (D-6, D-7). |
| 2 | **The trust copy promises more than the app does** | msme-fintech, capital-eff, unit-econ | D-1, D-4, `J11-07-still-waiting-12min-en`, `J12-reinstall-today-en` | Sync-state wording and behaviour must match. The restore path is partly an engineering and product decision (see below). |
| 3 | **First run is long and opens on a blank, silent screen** | india-seed, saas-micro, tier2 | D-13, D-5, D-17, J1 (29 taps), `J1-01-splash-en`, `J1-03-consent-en` | A tap cue on the splash, consent labels shown once, app lock deferred. Count taps to the first sale. |
| 4 | **The vernacular breaks at large text and contrast fails once** | tier2, startup-odisha, india-seed | D-3, D-16, D-2, `F2.0-03-sale-form-od`, `J4-04-new-customer-typing-en` | Indic line-height at scaled sizes, the PrimaryButton enabled style in sheets, and a native review (H13). |
| 5 | **The free and Premium value has no stage** | saas-micro, moat, unit-econ | D-8, `S-reports-en`, `J8-09-after-close-tap-en` (a plain list) | Make Day closed the moment of value. Name the report period. Preview Premium from the shop's own data, never from guessed figures. |

Lesser, repeated once each: stale banner (D-10), the advance prompt on every cash-on-delivery
payment (D-11), text hugging the top of tall keys and rows (D-18), "Should be" shown before
counting (D-20).

## Objections that are NOT design problems (kept separate on purpose)

A redesign cannot fix these. Each needs evidence or a decision.

- **No real usage evidence.** No retention, daily-close rate or paying-shop figure exists in
  these inputs. Every shark said that design only matters once real shops show the close becoming a
  habit.
- **Willingness to pay ₹99 / ₹799 is unproven.** R5 sets this price as a judgement pending a
  price test with real shops (R4-HA7).
- **Moat against free ledger apps.** Whether the cash reconciliation is defensible, or easy to
  copy, is a strategy question. Design can only make it visible (objection 1).
- **Distribution and acquisition cost** of reaching kirana owners in tier-2/3 Odisha. Not
  visible in any screen.
- **Restore after reinstall (D-4)** is a client pull path and a product decision already logged
  in `docs/handover/DEFECTS.md`. Design can fix the wording, not the capability.
- **Premium readiness.** Play Billing, GSTIN and the CA ruling, and counsel review (R4-HA1 to
  HA7) are human-blocked. The three scores still need their mathematics defined and validated
  before any production use (CLAUDE.md, decision 4).
- **Copy correctness in Odia and Hindi** needs a native reviewer (H13). Layout can be fixed in
  design, but whether the words are right cannot.

## For the Phase 4 gate

Phase 4 should re-run the same eight archetypes against the proposal and show their objections
next to this table. "Beats baseline" means that objections 1 to 5 are either resolved, with a
screenshot proving it, or explicitly carried as decisions. It does not mean higher role-played
numbers, which can be moved at will and prove nothing.
