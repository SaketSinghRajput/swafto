# Phase 1 panel baseline: the current app, J1 to J11

> **SYNTHETIC PANEL, ROLE-PLAYED, NOT MEASURED WITH REAL USERS.**
> Nine persona agents predicted how they would get on with the current app. They worked from the 158 screenshots in
> `design/audit/screens/` and from `design/audit/DEVICE-EVIDENCE.md`. Nobody used a phone. Every score, percentage and
> severity below is a role-played estimate. It is a hypothesis to test, not evidence of usability or demand.
> The only measured figures in this run are the ones in `DEVICE-EVIDENCE.md` (emulator, adb-scripted), and they are
> cited by defect id. `BENCHMARKS.md` is not touched and none of these figures belongs in it.

Date 2026-11-21. Panel lead: customer-panel-lead. Input: `DEVICE-EVIDENCE.md` (D-1 to D-20) and the screenshots.
Method: each persona got the same brief (journeys J1 to J11, the defect list, and facts the lead had checked
against the screenshots) and a set of screenshots in their language (en / od / hi, font scale 1.0 or 2.0). Each
persona returned a success prediction, first tap, friction with Nielsen severity 0 to 4, ten SUS answers, and a
dealbreaker. The lead worked out the SUS scores from the raw answers using standard SUS scoring. The lead checked
every new claim against a screenshot and rejected the ones a screenshot contradicts (§6).

## 1. Headline (synthetic panel, role-played, not measured with real users)

| Figure | Value | Note |
|---|---|---|
| Mean SUS, all 9 personas | **43.1** (synthetic) | median 35.0, range 27.5 to 57.5 |
| Mean SUS, 7 target personas | **38.9** (synthetic) | stretch personas (CA, gig rider) 57.5 each |
| Predicted task success: "yes" + "with difficulty", 99 persona×journey pairs | **92.9 %** (92/99) (synthetic) | target personas: 92.2 % (71/77) |
| Predicted success without difficulty ("yes" only) | **39.4 %** (39/99) (synthetic) | target personas: 37.7 % (29/77) |
| Predicted failures ("no") | 7 of 99 (synthetic) | J7 withdrawal ×4, J11 offline sync ×3 |
| Predicted first tap right | 77 of 99 = 77.8 % (synthetic) | taps whose destination is not in evidence are counted as wrong (§3) |

Against the Phase 4/5 gates in `design/PLAN.md` (synthetic SUS ≥ 80, task success ≥ 95 %), the baseline falls
short on both, by a long way on SUS. Phase 4 has to beat these numbers.

## 2. Per-persona table (synthetic panel, role-played, not measured with real users)

Success key: Y = yes, D = with difficulty, N = no. Where a persona split J9 into open day and closed day, the
open-day answer is used, because J9 as specified is a fix on an open day. The closed-day problem is friction F8.

| Persona (role-played) | Language · font · phone | J1 | J2 | J3 | J4 | J5 | J6 | J7 | J8 | J9 | J10 | J11 | SUS (synthetic) | Single biggest dealbreaker |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Kirana owner, 45, semi-urban Odisha | Odia · 1.0 · budget Android | D | Y | Y | D | Y | D | D | D | Y | Y | D | 32.5 | Reinstall or new phone gives an empty book although it said "everything sent" (D-4) |
| Retail store manager, 29, Bhubaneswar | English · 1.0 · mid-range | D | Y | Y | D | Y | D | D | D | Y | Y | N | 57.5 | The owner figures can't be defended: Reports has no period (D-8) and "Estimated profit" has no basis (J8-09) |
| First-time smartphone user, 38, rural Odisha | Odia · 1.0 · Rs 7,000 phone | D | Y | Y | D | Y | D | N | D | D | Y | N | 27.5 | The 10-step day close, plus entries still "waiting" 12 minutes after signal returned (J8-01-od, D-1) |
| Retiree, 66, closes son's shop | Hindi · **2.0** · budget | D | Y | Y | D | Y | D | N | D | D | Y | D | 32.5 | Empty book after reinstall (D-4, J12-reinstall-today-en) |
| Homemaker, 34, minds family shop | Hindi · 1.0 · shared phone, one-handed | D | Y | Y | D | Y | D | N | D | Y | D | D | 35.0 | Withdrawal is hidden inside "Continue day close", a button she would avoid (D-12, J7-02) |
| Shop owner with low vision, 41 | English/Hindi · **2.0** + TalkBack | D | Y | Y | D | D | D | N | D | Y | D | D | 35.0 | Count screen at 2.0: keypad hidden, expected figure shown before counting (D-14, D-20) |
| Parlour and cosmetics retailer, 31 | English · 1.0 · mid-range, wet hands | D | Y | Y | D | Y | D | D | D | Y | D | D | 52.5 | Withdrawals several times a week can't be entered when they happen (D-12) |
| *Stretch:* chartered accountant, ~30 kirana clients | English · 1.0 · good phone | Y | Y | Y | D | Y | D | D | D | Y | Y | D | 57.5 | Book lives on one phone, no restore (D-4) |
| *Stretch:* gig delivery rider covering a shift | English · 1.0 · mid-range, dead zones | D | Y | Y | D | Y | D | D | D | Y | D | N | 57.5 | Offline sync stays "2 waiting" for 12 minutes after reconnect (D-1) |

Raw SUS answers (items 1 to 10), so the scores can be re-derived. Odd items score answer minus 1, even items
score 5 minus answer, and the total is multiplied by 2.5:
kirana 2,4,3,3,2,4,3,4,2,4 · manager 4,3,3,2,3,4,4,3,3,2 · first-time 2,4,2,4,3,4,3,4,2,5 ·
retiree 3,3,2,4,3,4,2,4,2,4 · homemaker 3,4,3,4,3,4,3,4,2,4 · low vision 3,3,2,4,3,4,3,4,2,4 ·
parlour 4,2,3,2,3,4,3,4,3,3 · CA 3,2,4,2,3,4,4,3,2,2 · gig 3,2,4,1,2,4,4,3,2,2.

Per-journey success (synthetic):

| J | Yes | With difficulty | No | Comment |
|---|---|---|---|---|
| J1 First run | 1 | 8 | 0 | Splash with no hint (D-13) is in nearly every report |
| J2 Cash sale | 9 | 0 | 0 | Best journey |
| J3 UPI sale | 9 | 0 | 0 | |
| J4 Udhar, new customer | 0 | 9 | 0 | The invisible "Save and choose" label (D-2) hits everyone |
| J5 Collect | 8 | 1 | 0 | |
| J6 Supplier and expense | 0 | 9 | 0 | Supplier payment sits inside Collect; "Record as advance?" (D-11) |
| J7 Owner withdrawal | 0 | 5 | **4** | 4 of 9 would put it under Expense and cut profit (D-12) |
| J8 Close the day | 0 | 9 | 0 | Long, below the fold, "Should be" shown before the count |
| J9 Fix a mistake | 7 | 2 | 0 | Open day is fine; closed day can only add (F8) |
| J10 Switch language | 5 | 4 | 0 | Settings is a link reached by scrolling Today |
| J11 Offline, then send | 0 | 6 | **3** | D-1 |

## 3. First tap (synthetic)

Taps predicted right first time: kirana 8, manager 8, first-time 10, retiree 10, homemaker 8, low vision 9, parlour 9,
CA 8, gig 7, out of 11 each. That is 77 of 99.
- **J7:** 9 of 9 wrong. With no withdrawal tile, personas scroll Today, tap Expense (4) or go into Day close.
- **J6:** the tested route is Collect tile, then the "Pay supplier" segment (J6-01). Most personas tap the "Pay" tile
  under "More" (J7-02) or "Purchase" instead. **Where "Pay" and "Purchase" lead was not captured.** Those taps are counted
  as wrong here. If "Pay" opens supplier payment, J6 first tap is right for three more personas.
- **J1:** the splash is one tap target with no label (D-13). Two personas counted their tap as a guess.
- **J10:** four personas looked for language in the header or the tab bar first.

## 4. Merged friction list, deduplicated (synthetic panel, role-played, not measured with real users)

Severity is Nielsen 0 to 4: the highest any persona gave, with the range in brackets. "Personas" counts who raised
it, out of 9. Every item rests on a screenshot or a DEVICE-EVIDENCE line. Items rated 3 or 4 by several personas
are proposed launch gates for Phase 4/5.

| # | Friction | Sev (range) | Journeys | Raised by | Rests on |
|---|---|---|---|---|---|
| F1 | **Owner withdrawal can't be recorded when it happens.** It exists only as Day close step 9 "Taken by owner". 4 of 9 predict they would put it under Expense, which wrongly cuts profit. "In the box now" is wrong all day until close. | **4** (3–4) | J7, J8 | 9/9 | D-12; J7-02-today-scrolled-en, J7-05-dayclose-list2-en, J7-06-withdrawal-form-en, J8-09-after-close-tap-en |
| F2 | **Queued entries don't send after the network returns.** The chip stayed "2 waiting · safe on phone" for 12.4 minutes (measured) until the app was reopened. Three personas would doubt or re-enter the sales. | 3 | J11 | 9/9 | D-1; J11-05, J11-06-reconnected-still-waiting-en, J11-07-still-waiting-12min-en, J11-08-after-foreground-en |
| F3 | **"Should be Rs X" is shown before the shopkeeper counts**, so the count can be copied rather than made. | 3 | J8 | 9/9 | D-20; J8-03-cash-check-en, F2.0-09-cashcheck-en |
| F4 | **The enabled primary button is unreadable: white label on beige.** "Save and choose" on New customer measured 1.19:1 (D-2), in English and Odia. The same pattern was **seen, not measured,** on the count screen's enabled "Save" at font 2.0 (F2.0-10). That one is a new finding, not in DEVICE-EVIDENCE. Personas read the button as disabled. | 3 | J4, J8 | 9/9 | D-2; J4-04-new-customer-typing-en, J4-05-new-customer-typed-wait-od, F2.0-10-count-typed-en |
| F5 | **Paying a supplier is muddled.** It is a segment inside the Collect screen (Collect / Pay supplier / Udhar sale). A supplier who is owed nothing always gets "Record as advance?", which is every cash-on-delivery payment. The supplier screen lists customer entries (Ramesh Patra under Mahesh Traders). The payment then shows on Today as "Advance Rs 300". | 3 | J6 | 9/9 | D-11, D-10; J6-01-paysupplier-mode-en, J6-04-supplier-chosen-en, J6-06-advance-saved-en, J11-07 (Advance card) |
| F6 | **Day close is long and hard to reach.** It is 10 steps. "Continue day close" sits below the tab bar and needs 2 swipes. "Enter Purchases" is the primary button even when there were none. The UPI check means ticking each payment. | 3 | J8 | 8/9 | D-6; J7-02, J8-01-dayclose-top-en/od, J7-05 |
| F7 | **The book is empty after a reinstall or new phone**, although the chip said "Everything on this phone has been sent". This is a known defect and has no restore path. Three personas named it their dealbreaker. It is outside J1 to J11 but colours trust in all of them. | **4** (3–4) | trust in all; J11 | 3/9 | D-4; J12-reinstall-today-en, J12-reinstall-after-setup-en |
| F8 | **Closed-day correction can only add.** "Choose the entry that was short" means a 5,000-for-500 overcount on a closed day can't be reversed. Tapping a locked tile gives no message. The copy says the correction lands "when that day starts at 00:00". That conflicts with the 2026-10-22 decision that the retailer defines the business day (CLAUDE.md §Decisions 1); flagged, not judged here. | 3 (2–3) | J9 | 8/9 | D-14b; J9-06-closed-day-sale-tap-en, J9-07-post-correction-en |
| F9 | **Large text (font 2.0) breaks words and hides controls.** Odia "ବିକ୍ରି" draws as "ବକ୍ର" and Hindi matras are clipped (D-3). "Coun / t the / cash" breaks mid-word, and the keypad is hidden until "You counted" is tapped (D-14). Only 3 entry rows fit (D-7). The app caps text at about 1.7x (measured). | 3 | J2, J8, all at 2.0 | 2/9 (both 2.0 users) | D-3, D-14, D-7; F2.0-03-sale-form-od, F2.0-03-sale-form-hi, F2.0-09-cashcheck-en, F2.0-09b-cashcheck-tap-counted-en |
| F10 | **Bottom sheets may be invisible to TalkBack.** This covers the customer picker, new customer and cancel sheets. They are missing from the accessibility tree; this has not been verified with TalkBack itself. | 3 | J4, J5, J9 | 2/9 | D-9; J4-02-choose-customer-en |
| F11 | **Stale "Saved Rs X · Cash" banner.** It stays when the mode or purpose changes, so it says "Cash" while UPI is selected. Personas suspect a double entry. | 2 (1–2) | J3, J4, J5, J6 | 8/9 | D-10; J3-01-upi-selected-en, J6-04-supplier-chosen-en |
| F12 | **Splash waits for a tap with no hint.** Personas read it as frozen. | 3 (2–3) | J1 | 9/9 | D-13; J1-01-splash-en, J1b-01 |
| F13 | **Owner figures have no stated basis.** Reports "Sales so far Rs 260" doesn't name its period (D-8). "Estimated profit Rs 1,700" is sales minus expenses and purchases on a cash basis, which the screen doesn't say. | 3 (2–3) | J8 (Reports) | 2/9 | D-8; S-reports-en, J8-09-after-close-tap-en |
| F14 | **Settings is hard to find.** It is an underlined link at the bottom of Today, not in the header or tab bar. "Language and screen" carries an (i) info icon. | 2 (1–2) | J10 | 7/9 | J9-06-closed-day-sale-tap-en (Settings link), J10-01-settings-en |
| F15 | **The Expense mode switch offers "Udhar" and "Shop stock"** beside Cash / UPI / Other, and personas don't understand them. | 2 | J6 | 2/9 | J6-07-expense-form-en |
| F16 | **Same-looking segments do different jobs.** "Udhar sale" appears as a Today tile, a Sale segment and a Collect segment. Collect and Pay supplier sit side by side, so a wrong tab means a wrong entry. | 2 | J4, J5, J6 | 3/9 | J1-12-today-en, J2-03-sale-saved-en, J5-01-collect-form-en |
| F17 | **Shop setup:** question 3 ("Screen") is hidden under the pinned cash keypad, and language is asked a second time after the language screen. The app-lock offer adds one more screen (D-5). | 2 | J1 | 3/9 | J1-09-cash-keypad-en, J1-02-language-en, D-5 |
| F18 | **Consent:** each switch label is printed twice, and the text is long. Both switches default to "No", which personas liked. | 1 (1–2) | J1 | 7/9 | D-17; J1-03-consent-en, J1b-03-consent-od |
| F19 | **"Add items to a sale" and "Return or exchange a sale" look like plain text**, not links. | 1 | J2 | 6/9 | D-18; J2-03-sale-saved-en |
| F20 | **Cash is pre-selected on the Sale screen.** In a hurry a UPI sale gets booked as cash, which inflates expected cash (a risk, not observed). | 2 | J3 | 1/9 | J2-03-sale-saved-en (Cash selected by default) |
| F21 | **Hindi and Odia wrap at 1.0.** "सहेजा गया" goes onto two lines, pills overflow, and "बड़ा और बड़ा" stacks on three lines. The copy is still a draft awaiting native review (H13). | 1 | J2, J8, J10 | 1/9 | D-16; J2-03-sale-saved-hi, J8-01b-dayclose-list-hi, F2.0-12-language-screen-hi |

**Universal vs context-specific.** These are universal, hitting every persona in every language: F1, F2, F3, F4, F5,
F6, F11, F12. These are context-specific: F9 and F21 (Odia/Hindi, font 2.0), F10 (screen reader), F7 (anyone who
changes phone), F13 (people who report the figures to an owner or CA), and F17 and F18 (first run only).

### Lead observations, not raised by any persona (kept apart, lower confidence)
- The Expense tile icon is a dollar sign "$", not "₹" (J1-12-today-en). Severity 1.

## 5. What the panel liked (synthetic)
- Cash and UPI entry: one amount, one Add, then a "Saved" line (J2-03, J3-02). Every persona expected J2 and J3 to go through.
- "In the box now", the one number a shopkeeper checks at night. It still reads at font 2.0 (J1-12, F2.0-01-today-top-en).
- Cancel keeps the entry visible, struck through and out of the totals. "Keep it" is the safe primary (J9-02, J9-03).
- The withdrawal is kept apart from profit in plain words (J8-09).
- Both consent switches default to "No" (J1-03).

## 6. Persona claims rejected or corrected by the lead

| Claim | Persona | Ruling | Evidence |
|---|---|---|---|
| "Keyboard is English only" when typing a customer name in Odia | first-time user | **Rejected as an app defect.** That is the emulator's system keyboard (Gboard, English layout), set on the phone, not by the app. | J4-05-new-customer-typed-wait-od |
| Settings is reached from "the More card" | low vision | **Corrected.** Settings is a separate underlined link at the bottom of Today. "More" holds Purchase and Pay. | J7-02, J9-06 |
| J6 first tap "Purchase" / "Pay" is right | kirana, homemaker, low vision, retiree | **Unverified.** Where those tiles lead was not captured; counted as wrong in §3. | DEVICE-EVIDENCE "Not captured" |
| Supplier advances keep Purchases at 0 in the profit figure | CA | **Kept as a hypothesis, not a finding.** J6-06 and J8-09 are consistent with it, but the path was not traced. | J6-06-advance-saved-en, J8-09 |
| Day close "3 of 10" in the Odia list | kirana | **Not checked** against the image; not used. | J8-01b-dayclose-list-od |

Claims the lead checked and **upheld** against a screenshot:
- The banner says Cash while UPI is selected (J3-01).
- The Expense screen has a 5-way mode switch (J6-07).
- The supplier screen lists customer entries (J6-04).
- The "00:00" correction copy (J9-07).
- The count-screen Save is white on beige (F2.0-10).
- There is a text-size choice with a preview (F2.0-12).

## 7. App verdict and idea signal (synthetic panel, role-played, not measured with real users)

**App verdict: Not ready.** These recurring severity 3 or 4 issues are launch gates: F1, F2, F3, F4, F5, F6, F12. To
these add F7 (D-4, a known defect) and the accessibility gates F9 and F10. The persona layer adds nothing below S2
that the device test missed. What it does is rank the device defects by impact on the job. D-12 (withdrawal) is
graded S3 in DEVICE-EVIDENCE but comes out of the panel as the top problem, the only one rated 4 and the one most
often named as a dealbreaker.

**Top 3 must-fix dealbreakers (proposed for Phase 3/4):**
1. A "Money out / Taken by owner" entry on Today, recorded when it happens (F1, D-12).
2. Queued entries send on reconnect without reopening the app, and the chip tells the truth (F2, D-1). Restore the book on a new phone (F7, D-4).
3. A blind count: no "Should be" until the count is saved. Fix the enabled-button contrast everywhere it occurs (F3, F4, D-20, D-2).

**Idea signal (8 personas gave one; the retiree did not):**
- Idea scores 4, 3, 3, 3, 3, 3, 3, 2. The mean is 3.0. Nobody said "very disappointed", so 0 % of 8 against the Sean Ellis 40 % bar.
- Willingness to pay was "No" from all 8, and all of it is hypothetical.
- **Champion segment:** whoever does the nightly reconciliation for someone else (store manager, idea 4). They value the cash gate (J8-06) and the defensible close.
- **"Not for" segment:** the rural first-time user with a paper udhar book (idea 2). They want an udhar list, not a daily close.
- **Read:** pursue with fixes. The dominant job is "at night, know the box is right and who owes me". The usability gap is the bigger risk right now, more than the value proposition.

**Riskiest assumption to validate with at least 5 real kirana owners (not personas):** that they will record
money-out events (owner withdrawals, cash-on-delivery supplier payments) at the till when they happen, and then
complete a blind cash count at close. If they won't, the expected-cash figure is wrong every day and F1 to F3 cannot
be designed away.

## 8. Limits
- Nine role-played personas, generated by language models. They can be plausible and wrong, and can fall back on
  stereotypes. They cannot actually tap, pay or churn.
- The screens are from an emulator (1080x2400, 420 dpi), not the Rs 7,000 phone. No speed claim is made for the target handset.
- Odia and Hindi were captured for only some screens. Personas judged the English screens for the rest (stated in their reports).
- Not captured, so not judged: the "Pay" and "Purchase" destinations, Return/Exchange, the "Entries for your
  accountant" export, the Privacy screen, and TalkBack itself.
- J12 (cold start with no API) was outside this panel's scope.
