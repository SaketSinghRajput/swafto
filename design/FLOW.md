# Information architecture and flows, J1 to J11 (Phase 3 design)

Author: product-designer. Date 2026-11-21. Inputs: `design/audit/UX-REPORT.md` (friction list), `DEVICE-EVIDENCE.md`, `PANEL-BASELINE.md`, `SHARKS-BASELINE.md`, `docs/research/R5-free-premium-plan.md`, CLAUDE.md. Mobile first, low bandwidth, trilingual (English, Hindi, Odia; Hindi and Odia copy is an unreviewed DRAFT, H13). No app code was touched.

**Tap counts.** "Before" numbers are MEASURED by script on the emulator (DEVICE-EVIDENCE). "After" numbers are **my hand count** under the same assumptions as the measured run (a ten-digit phone number, a six-digit code, a four-digit amount); they are design targets to be measured in Phase 5, not results. Swipes are listed separately.

**Data rules every flow obeys:** integer paise only; entries are append-only (D1); only cash touches the drawer (D2); a withdrawal sits outside profit (D3); a closed day is frozen, and a correction is a new dated entry that references the original (D7, D1); the business day is defined by the retailer (2026-10-22 decision 1), so **no copy names a clock time such as midnight**; the shop comes from the session; **no figure the user types is ever predicted or prefilled**.

---

## 1. Information architecture

Four tabs, always visible, with words: **Today**, **Ledger**, **Reports**, **Settings** (Settings was an underlined link at the bottom of Today, F14).

```mermaid
flowchart TD
  S["Splash with 3 language buttons"] --> A["Sign in and shop setup"]
  A --> T
  subgraph TABS["Tab bar"]
    T["Today"]
    L["Ledger: customers and suppliers"]
    R["Reports: period named"]
    G["Settings"]
  end
  T --> T1["Sale, Udhar sale, Collect, Expense"]
  T --> T2["Pay supplier"]
  T --> T3["Money you took"]
  T --> T4["Count the cash"]
  T --> T5["Close the day (sticky bar)"]
  T --> T6["Entry row: cancel or correct"]
  L --> L1["Customer or supplier detail"]
  L1 --> T1
  R --> R1["Period picker and figures"]
  R --> R2["How is this worked out"]
  R --> R3["Premium preview from your own days"]
  G --> G1["Language and text size"]
  G --> G2["Business day start and end"]
  G --> G3["Your data: export, access, erase"]
  G --> G4["Plan: Free and Premium"]
  G --> G5["App lock"]
  G --> G6["Privacy and consent"]
  G --> G7["Help and Ask a question"]
```

**Today, top to bottom (360 by 800 phone, normal text):** one-row header (shop, business-day label, sync chip) · hero "In the box now" with Came in, Went out, Taken by you, and "Last cash check" · six tiles in two columns · "Collect today" list (R5 FR-5, in-app, no notification) · **sticky bar above the tabs: Close the day**, with "{done} of {total} steps" in words. At text scale 2.0 the page scrolls but the sticky bar and tabs never move (D-6). Nothing the user needs daily is below the tab bar.

---

## 2. Friction-to-fix map

| Friction (UX-REPORT) | Design answer | Where |
|---|---|---|
| F1 withdrawal only inside Day close, 4 of 9 would book it as Expense | "Money you took" tile on Today; own form; neutral colour; says "not an expense, not counted against profit" | J7 |
| F3 "Should be" visible before the count | Blind count: type first, reveal after Save; no figure in the header | J8 |
| F5 supplier payment buried in Collect, advance prompt every time | "Pay supplier" tile; plain payment records without a blocking prompt | J6 |
| F17, F12, 29 taps, silent splash | Splash says "Choose your language" and the three language buttons are the start; consent once; app lock deferred; one setup screen | J1 |
| F6, D-6 close buried | Sticky "Close the day"; "Count the cash" on the hero; list shows only unfinished steps | J8 |
| F2, F7, D-1, D-4 sync copy | Six honest sync states and a sheet that says what is on the phone, what is on the server, last try, next try; restore state when it cannot be done | J11, COMPONENTS section 2 |
| F13 Reports no period | Period picker, period on every figure, "How is this worked out" | J12r (section 11) |
| Plan honesty | Free list includes close, export, correct, erase; Premium shown with its price status | section 13 |
| F8 correction can only add | "Reverse this entry" on a closed day creates a dated correction that references the original; no clock time in copy | J9 |
| F20 Cash pre-selected | No mode preselected; Add disabled with a reason | J2 |

---

## 3. J1 First run and sign-in (J12 cold start included)

Before: splash waits for a tap with no hint (D-13), 29 taps to Today (measured), consent switch labels printed twice, app-lock screen before Today.

```mermaid
flowchart TD
  A["Splash: SWAFTO, one line what it does, 'Choose your language' with 3 buttons"] -->|1 tap| B["Consent: one screen, notice, two switches both Off, each label once"]
  B -->|Continue, 1 tap| C["Phone number: label, +91, ten empty slots, keypad"]
  C -->|ten digits, then Next| D{"Signal?"}
  D -->|no| E["Calm line: No signal. Nothing you typed is lost. Try again."]
  E --> C
  D -->|yes| F["Code: six slots, verifies on the sixth digit"]
  F -->|wrong code| G["Calm line: That code did not match. Type it again."]
  G --> F
  F -->|accepted| H{"Book already on the server for this number?"}
  H -->|yes| I["Book found. This version cannot bring it back onto this phone yet. Options: Start a new book here, the old one stays on the server. Or: Get help."]
  H -->|no| J["Shop setup, one screen"]
  I -->|Start a new book| J
  J["Shop name; Cash in the drawer now, keypad; Business day: starts at the shop's own time, Change"] -->|Start| K["Today"]
  K -.->|after the first closed day only| L["Offer: Protect your book with your phone lock. Turn on, or Not now"]
```

Changes: the splash is the language choice (one tap replaces splash plus language, and it says what to do, D-13); consent is one screen with each label once (D-17); the code verifies on the sixth digit with no extra button; shop setup is one screen, with the name field's keyboard Next moving to the cash keypad, and "Screen" is not asked (it lives in Settings); the app-lock offer moves to the Day closed screen (D-5). The business-day row shows the shop's start and end time with a Change link. **Open product point O-2:** the default shown for the business day is a stated app setting, not a prediction, and needs the product owner's confirmation together with the date-model change.

Taps to Today, hand count: language 1, consent Continue 1, number ten digits plus Next 11, code 6, name keyboard Next 1, cash four digits 4, Start 1 = **25** (measured before: 29). Typing the shop name is extra in both.

The "Book found" state is the honest design for D-4 (code, not design). If a restore is built, the same screen becomes "Bring my book back to this phone".

---

## 4. J2 and J3 Cash sale and UPI sale

```mermaid
flowchart TD
  T["Today"] -->|Sale tile| S["Sale: none of Cash, UPI chosen; Add disabled: Choose Cash or UPI"]
  S -->|Cash or UPI| K["Amount: label, blank field, keypad"]
  K -->|digits| A["Add enabled"]
  A -->|Add| V["Toast: Saved on this phone. Hero and entries update. Sync chip shows state"]
  V --> S2["Same screen ready for the next sale; entries list below"]
  S -.-> RL["Visible buttons: Add items to this sale, Return or exchange a sale"]
```

Taps from Today: tile 1, mode 1, three digits 3, Add 1 = **6** (before 5; the extra tap is the cost of removing the cash default, F20). **Open O-3:** test whether the extra tap is accepted; the alternative of preselecting the last used mode is a prefill of a choice and could book a UPI sale as cash. A UPI sale never touches the drawer (D2); the saved line says "UPI, not in the drawer" in words. The "Saved" toast is cleared on any change of mode (D-10 class).

---

## 5. J4 and J5 Udhar to a new customer, receive a credit payment

```mermaid
flowchart TD
  T["Today"] -->|Udhar sale| U["Udhar sale: Customer field empty"]
  U -->|Choose| P["Picker sheet: list, search, Add a customer"]
  P -->|Add a customer| N["New customer sheet: name field; Save and choose is disabled with 'Type a name' until typed, then enabled in brand fill with white label"]
  N -->|Save and choose| U2["Customer chosen"]
  P -->|pick a person| U2
  U2 --> K["Amount keypad"] --> A["Add"] --> V["Toast: Saved on this phone. Owes Rs X in total"]
  T -->|Collect| C["Collect from a customer: choose customer, amount, Add"]
```

The enabled "Save and choose" is a `button.primary.enabled` pair (TOKENS.md section 5): teal fill, white label, 6.34 (T22), so D-2 cannot recur. Supplier entries never show in a customer list (D-11 note on the supplier screen). Collect is only for money from customers; Pay supplier is separate.

---

## 6. J6 Pay a supplier, and Expense

```mermaid
flowchart TD
  T["Today"] -->|Pay supplier| S["Pay supplier: choose supplier, amount, mode Cash, UPI or Other"]
  S -->|Choose| P["Picker sheet: suppliers only"]
  P -->|Add a supplier| N["New supplier sheet"]
  S --> K["Amount keypad"] --> A["Add"]
  A --> W{"Did they have a balance?"}
  W -->|owed Rs X, paid up to X| D["Toast: Saved. Balance now Rs Y"]
  W -->|owed nothing or paid more| E["Toast: Saved on this phone. You owed them nothing, so this shows as an advance of Rs Z until you buy from them. No extra tap."]
  T -->|Expense| X["Expense: Cash, UPI or Other only; amount; Add"]
```

Taps for a new supplier, cash: tile 1, choose 1, Add a supplier 1, name field 1 plus typing, Save and choose 1, three digits 3, Add 1 = **9** plus the name (before 10 including the "Record as advance" prompt; the prompt is gone). **Open O-4:** the data model treats an overpayment as an advance; the design records it without a blocking question and says so in one calm line. The product owner should confirm that a cash-on-delivery payment to a supplier with no balance is correctly stored as an advance, or choose a different treatment. Expense offers Cash, UPI, Other; Udhar and Shop stock are removed from it (F15).

---

## 7. J7 Owner withdrawal

Before: 7 taps plus 3 swipes, only inside Day close; 9 of 9 first taps wrong.

```mermaid
flowchart TD
  T["Today"] -->|"Money you took" tile| W["Money you took: label, blank amount, keypad. Line: This lowers the cash in the box. It is not an expense and is not counted against profit."]
  W -->|digits| A["Add enabled"]
  A -->|Add| V["Toast: Saved on this phone. Hero shows Taken by you Rs X; Went out unchanged; profit unchanged"]
```

Taps from Today: tile 1, four digits 4, Add 1 = **6** and no swipes (before 7 plus 3 swipes). The tile is neutral (More pair), has the `out` arrow and the word "Money you took", and is never grouped with Expense. The withdrawal reduces "In the box now" (the drawer really holds less) and appears on its own line "Taken by you (not an expense)". It never enters profit (D3), and the Day closed summary keeps showing it apart, which the panel liked.

---

## 8. J8 Close the day, with the blind count

Before: ten taps minimum, "Continue day close" below the tab bar and two swipes away, "Should be" shown first, Purchases as the primary button even when empty.

```mermaid
flowchart TD
  T["Today: sticky bar Close the day, 7 of 10 steps"] -->|Close the day| L["Day close list: only unfinished steps first"]
  H["Hero: Count the cash button"] -->|Count the cash| C
  L -->|Money that went out: Nothing today or enter| L
  L -->|Count the cash| C["Count screen. Nothing from the book is shown. Label, blank amount, keypad. Save the count"]
  C -->|type what you counted, Save| R{"Result: counted, by your book, difference"}
  R -->|matches| M["It matches. Breakdown shown below"]
  R -->|short or over| S["Coaching: Check the UPI app, recount, or post what was missed. Count again | Accept and continue"]
  S -->|Count again| C
  M --> U["UPI: confirm each receipt, or Nothing today"]
  S -->|Accept| U
  U --> X["Review: sales, expenses, taken by you shown apart, estimated profit with basis"]
  X -->|Close the day| Z["Day closed summary. Lock glyph. Offer: Protect your book with your phone lock. Premium preview from your own closed days, read-only"]
```

Minimum taps with the same assumptions as the measured run: Close the day 1 (or the hero's Count the cash 1 to skip the list), Nothing today for money out 1, Count the cash 1 if from the list, four digits 4, Save 1, Close the day 1, Done 1. From the hero: 1 + 1 + 4 + 1 + 1 + 1 = **9**; from the list **10**; zero swipes (before 10 and two swipes). The honest gain is reachability, not a large tap saving.

Blind-count rules: (1) the count screen shows no book figure, no breakdown and no running total; the header carries none; (2) there is no denomination helper (it would fill a figure); (3) zero is a valid count and is typed; (4) after Save the screen reveals "You counted", "By your book", "Difference" in words with sign and arrow, then the breakdown; (5) the shortfall text coaches and never blames (liked in J8-06); (6) the difference is derived and labelled, and no adjustment is offered except from the fixed typed list (2026-10-22 decision 2). **Open O-1:** the hero on Today still shows "In the box now (by your book)". A shopkeeper who glances at it before counting is not blind. The design keeps that figure because it is the number shopkeepers value and need for daily decisions; masking it while a count is open is an option Saket should decide. The residual risk is stated, not hidden.

The UPI step follows decision 3: the actual UPI figure is the sum of the receipts the shopkeeper confirms, never a bank balance.

---

## 9. J9 Fix a mistake

```mermaid
flowchart TD
  E["Entry row"] --> Q{"Is the business day open?"}
  Q -->|open| C["Cancel this entry sheet: Keep it | Cancel this entry"]
  C -->|Cancel| X["Row struck through, word cancelled, out of totals. Offer: Enter it again correctly"]
  Q -->|closed| K["Read-only sheet: This day is closed. Both the old and the new entry stay in your book."]
  K -->|Post a correction| R["Reverse this entry, or Add what was missed"]
  R --> D["New entry dated in your current business day, referencing the original. Toast: Correction saved on this phone"]
```

Open day unchanged (liked by the panel). Closed day (D7, D1): "Reverse this entry" posts a new dated entry that references the original, so an overcount can be undone (F8); nothing is edited or deleted. Tapping a locked tile or row opens the explanation instead of doing nothing (D-14b). **No copy names a clock time:** the old line said the correction lands "when that day starts at 00:00", which conflicts with the retailer-defined business day (code defect J9-07, UX-REPORT section 4). New copy: "Dated in your current business day." **Open O-5:** the engine must support a reversing correction that references the original on a closed day; if it only supports additions, the "Reverse" option is withdrawn and the sheet says so honestly.

---

## 10. J10 Switch language

Settings tab 1, Language and text size 1, the language 1 = **3 taps, 0 swipes** (before 3 taps plus 2 swipes). Language cards are written in their own script. The change applies at once and the preview line shows Sales, Count the cash and a sample amount in the chosen face. The text-size picker sits on the same screen.

---

## 11. J11 Offline sale and reconnect

```mermaid
stateDiagram-v2
  [*] --> OnServer
  OnServer --> WaitingNoSignal: entry saved, no signal
  OnServer --> Sending: entry saved, signal
  WaitingNoSignal --> Sending: signal returns, automatic
  Sending --> OnServer: server accepted all
  Sending --> NotSentRetrying: attempt failed
  NotSentRetrying --> Sending: retry time reached, or Send now
  Sending --> NotAccepted: server refused some
  NotAccepted --> OnServer: user reads reason and fixes or removes
  OnServer --> [*]
```

Wording per state is in COMPONENTS.md section 2. The entry itself saves instantly and says "Saved on this phone". The chip never says "safe" as its only claim: it says how many are on the phone only, when the last try was, and when the next is. Today's totals include waiting entries at once (measured in J11, D-1 note). **Build dependency (code):** the queue must resume without reopening the app (D-1). If it does not, the "Sending" and "Not sent, retrying" states would lie, so they must not ship before D-1 is fixed.

**Reports (J12r, F13):**

```mermaid
flowchart TD
  R["Reports tab"] --> P["Period picker: This week, This month, Last month, Pick dates"]
  P --> F["Header: This month, 1 to 20 Nov. Figures: Sales, Expenses, Estimated profit, each with its period. Separate line: Today, not closed yet"]
  F --> H["How is this worked out?: sheet with the basis. Money you took is not included"]
  F --> E["Empty: No closed days in this period"]
  F --> PR["Premium preview card: read-only, built from your closed days, labelled estimate"]
```

---

## 12. Sign-in on a phone whose book is on the server (D-4)

See J1: the "Book found" screen. Two buttons: **Start a new book on this phone** (the old one stays on the server and is not deleted) and **Get help**. The screen says what will and will not happen; it never says "restored".

## 13. Free and Premium, honestly

```mermaid
flowchart TD
  G["Settings: Plan"] --> C["Two cards: Free, Premium"]
  C --> F["Free, always: entering, cash check, day close, UPI confirmation, corrections, parties and udhar, export for your accountant, access, erase. Sentence: These are never behind a payment."]
  C --> P["Premium: items per sale, item reports, forecasts as estimates, comparisons, dashboard. Rs 99 a month or Rs 799 a year, GST included. Buying is not open yet. 14-day preview, no payment details."]
  Z["Day closed summary"] --> V["Read-only Premium preview from the shop's own closed days; labelled estimate; Close, Export, Correct and Erase never locked"]
```

The prices come from R5 and are a judgement not yet tested with real shops. Nothing in Free is ever greyed, locked or gated; no upgrade prompt appears on Close, Export, Correct or Erase. A forecast or observation is labelled "estimate" or "to review", says it depends on what was entered, and is never an instruction or a prefilled figure.

---

## 13b. Iteration 2 changes (2026-11-21)

- **O-1 is decided: the count is really blind.** Starting a count (from Close the day or the hero) marks it open. While it is open, Today shows "In the box now: count first" and a Count the cash button; no book figure, breakdown or last check appears anywhere. After Save, the result shows counted, by your book and the difference in words. **Count again** is blind too: the second count does not show the first count or the book figure until it is saved. Both counts are kept and listed (append-only).
- **Speed to each action is the primary constraint.** Today shows the six actions above the fold at 1.0 (compact hero, compact tiles, one-row header, one-row tabs); at 2.0 the actions come first. This reverses the iteration 1 layout that pushed half of the actions below the fold.
- **J6:** Pay supplier has a Cancel this entry in the saved line; the supplier and the mode reset after a save.
- **J1:** the business-day step shows its real start and end and a Change control (O-2 default midnight to midnight, to be confirmed).
- **J11:** the Not accepted state exists, with a plain reason and the one thing to do.
- Estimated profit names its basis in one line; the last cash check reads "Short by ₹X" or "Over by ₹X" with an icon.

## 13c. Iteration 3 changes (2026-11-21, CTO decisions A to I, PLAN.md decision 13)

- **D. Blind by default (reversible).** The Today hero no longer shows the book cash figure by default. It reads "In the box (by your book)" with a Show control; today's money in and out and money you took still show as totals. Show reveals the figure with Details and Hide; once a count starts the figure is hidden again until the count is saved. **This is reversible:** if shopkeepers find it slows daily decisions (paying a supplier, checking the box), the default can flip to visible with no other change, because the count screen is blind either way. The residual risk (a shopkeeper who taps Show before counting) is stated, not hidden.
- **A. The count difference is carried into the close.** Review and Day closed show "Counted ₹X, Book ₹Y, Short by ₹Z" (or Over) with the sign in words and a direction icon. Closing with a difference asks for ONE reason from the fixed adjustment list (2026-10-22 decision 2; list read from the repo: `counterfeit_note`, `rounding_given`, `rounding_kept`, `home_use`, `stock_written_off`). Only the types that move expected cash can explain a cash difference (the repo's `ADJUSTMENT_EFFECT` reasoning): a shortfall offers "Fake note received" and "Chhutta: gave extra change"; an excess offers "Chhutta: customer left the change". Goods taken for home and written-off stock move no cash and are not offered here. The reason becomes a typed adjustment entry: the type is chosen from the list and **the amount is typed on the keypad, never prefilled with the difference** (the difference is shown as an observation above it). Append-only; the record keeps counted, book, adjustments and what is left unexplained.
- **E. Recounts.** Allowed, and every count is kept. The last saved count before the close is marked "Used for the close"; earlier ones read "Earlier count". Count again is blind.
- **B. A refused entry says its money effect.** The Not accepted state names the day it hit ("Thu 20 Nov is already closed"), says plainly that the entry is **not in the book** (so the figure in the box does not include it) and offers one action, "Record it on today", which creates a NEW entry on the open day. The refused entry stays visible, tagged "not accepted" and later "recorded again today". Nothing is edited. The chip for this state is dashed with the alert icon, distinct from the gold "waiting" chip.
- **C. Profit label.** "Estimated profit" is now "Sales minus expenses (estimate)" with the basis line; Day closed shows the expenses line; money you took is never in it (D3). Typed adjustments, when present, appear as their own line and are named in the basis.
- **F. Observations, never instructions.** "Check the UPI app" is gone. The count result says "UPI you confirmed today: ₹X." with a link "Compare with your UPI app" that explains what each list shows. Nothing tells the user what to do with money.
- **G. Premium preview.** One derived figure (synthetic in the prototype: "Your top seller this week: Rice 5 kg"), labelled read only and sample, with exactly the Plan page's price and wording, above the app-lock offer on Day closed. Derived output only.
- **H. Restore and sync states.** The Book found screen is rendered (a design for D-4): it says plainly that this version cannot bring the book back, offers "Start a new book on this phone" (the old one stays on the server) and "Get help", and shows "Bring my book back to this phone" disabled with its reason.
- **I. Panel severity-2 pass.** UPI confirm is a real button and Continue shows "₹X not confirmed" as an observation; closed-day copy reads "Reverse an entry here; enter the right figure in your next business day"; a duplicate-name warning appears when a name already exists; one name for the withdrawal everywhere ("Money you took"); Premium sits above the lock offer by CTO decision G.

## 13d. Iteration 4: simplify (rule: every addition removes or collapses something)

Iteration 3 fixed the reconciliation story but every fix added content, and the synthetic score fell. This round collapses instead.

- **One summary block** leads Review and Day closed: the cash check (the first count is the one used for the close, recounts sit beside it as "Recount", the difference in words) and sales, money out and money you took side by side. Everything else is behind a single **Details** row: adjustments, what is left unexplained, and the estimated profit worked out as the engine defines it. Premium preview and the app-lock offer become two collapsed rows on Day closed, Premium above the lock offer. Measured by the render script (body height over visible height): Review 1.00 and Day closed 1.21 at Hindi 2.0 against a target of at most 2.00.
- **Estimated profit, exactly what the engine defines** (`packages/formula-engine/src/primary.ts`, `estimatedProfit`): net sales (udhar sales included) minus purchases minus expenses (all modes), plus the adjustments that move profit. Money you took is absent by design (D3), and payments to suppliers are not in it. The app does not know the cost of the goods sold; it takes off what was bought (purchases) instead, and the screen says so in one line. Where udhar is in the sales, one line says so ("Includes ₹X sold on udhar; ₹Y is still to collect"). No formula is invented here; the prototype has no purchase entries, so its purchases line is zero.
- **First count is used (CTO decision, reversing part of decision 13).** After the first Save the book figure is revealed, so a recount is not blind. All counts are recorded, append-only; the first is "Used for the close".
- **Duplicate name.** The main button is "Use {name} (owes ₹X)"; "Add as a new person" is secondary.
- **Book found.** Leads with the meaning ("Your book is on our server. This phone shows nothing until it is restored."), the main action is to get help restoring it, and "Start a new book" is secondary with a plain warning that the old entries and udhar will not show on this phone.
- **Premium preview** derives from the shop's own closed days (synthetic in the prototype; "Your best day so far") and shows an honest empty state when there are none. Nothing is hard-coded.
- **Reports** use the same calculation as Day closed (so the same day shows the same figure, adjustments included), add a period picker (day, week, month, custom range up to 366 days) and a period total for money you took shown beside estimated profit, never inside it.
- **Past days (the one new surface, at Saket's request).** From Reports, a compact list, newest first: date, sales, money out and the cash check result. Tapping a day opens a read-only Day detail: its summary, its adjustments and profit working, and every entry with corrections tagged.
- **Small fixes.** Weekdays are computed from the date (20 Nov 2026 is a Friday). After "Record it on today" a one-line note sits at the top of Today ("Recorded again on today, from Fri 20 Nov"). One undo verb everywhere ("Undo this entry"). The closed-day banner on Today is one short line; the full copy lives in the Post a correction sheet. For the first-time Odia user the jargon is replaced by plain words: adjustment reads "ହିସାବ ମିଳାଣି", reverse and cancel read "ଫେରାଇ ନିଅନ୍ତୁ", advance reads "ଆଗୁଆ ଦେଇଥିବା" (all drafts for H13).

## 13e. Round 5 gate fixes (PLAN.md decision 18; supersede 13c E, G and 13d where they conflict)

- **No recount after the reveal.** The first saved count is the count. Before Save it is freely editable (Clear, delete); after Save there is no Count again and no "I may have miscounted" reason. The result screen says "You counted · Used for the close". A difference is explained by one reason from the fixed list, or left unexplained.
- **Reason on the face.** Review, Day closed, Past days and Day detail read "Short by ₹50.00 · Fake note received" (the typed adjustment's name), or "Over by ₹20.00 · left unexplained". Details lists "Left unexplained" only when the engine's difference after adjustments is non-zero, so the face and Details agree. Each adjustment appears once in Details with its cash effect under it; its effect on profit is one sentence under Estimated profit.
- **No offers at the end of the day.** Day closed shows the summary and Details only. The Premium preview row moved to the foot of Reports; app lock is the Settings row "App lock", which opens a sheet (Turn on, Not now) only when tapped.
- **Get help.** Book found's main button is "Get help" and opens a Get help screen: the book is on the server and nothing is deleted; this version cannot bring it onto this phone; Help and contact, Grievance officer, "Not yet published" (H6 is open, so no contact is shown); one action, Back. Start a new book stays on Book found with its warning inside the button; both buttons sit in the footer.
- **One bridge line.** Where profit is shown with sales and money out (Reports, Details), one line explains that supplier payments settle purchases already taken off profit, shown only when the engine's figures show profit above sales minus money out and a supplier payment is in the range.

## 14. Open decisions for Saket and the product owner

| Id | Question | Why it matters |
|---|---|---|
| O-1 | Mask the Today hero while a cash count is open? | **Decided: yes** (iteration 2); the hero shows "count first" and no figure |
| O-2 | Business-day start shown at setup, and its default | Decision 1 of 2026-10-22; the model change is a build task |
| O-3 | Accept one extra tap on Sale to remove the Cash default? | Prevents UPI sales booked as cash (F20) |
| O-4 | Treat a payment to a supplier owed nothing as an advance, silently? | D-11 |
| O-5 | Does the engine support a reversing correction on a closed day? | F8, D1, D7 |
| O-6 | Restore on a new phone (code and product) | D-4; the design only fixes the wording |
| O-7 | H13: native review of every Odia and Hindi string | Nothing is marked reviewed |
| O-8 | "Leave it unexplained" is not in the fixed adjustment list. Allow it at close? | Forcing a reason invites a false one, which is the way a free adjustment absorbs a discrepancy. The design allows it and records the difference as unexplained. |
| O-9 | The adjustment amount is typed, not prefilled from the difference | Keeps "no figure the user did not type" intact; costs a few taps. |

## 15. Limits

Tap counts after the change are hand counts. All prototype amounts are synthetic. The riskiest assumption is untested: that shopkeepers will record money-out events when they happen and complete a blind count at close; validate with at least five real shopkeepers.

## Round 6 note (design/proposals)

Round 6 adds: Purchases as a day-close step with a purchase entry (J8-18 to J8-21); the profit bridge on Reports and in Details (NAV-17); see-before-posting for a correction with a confirm (J9-07, J9-08); the custom-range picker fix with its render step (NAV-18); N23, N24 and the NAV-16 preset (now `premium-preview`) and a short severity-2 copy pass. Details are in `design/proposals/RENDERING-FIXES.md`. Hindi and Odia copy remains DRAFT (H13).

## Round 7 note (design/proposals)

Round 7 follows PLAN.md decision 22. J6 is now the **Supplier** flow: the Today tile (still six tiles) opens the supplier picker, then what you owe that supplier (engine duesByAge, P8), then **Bought** (a purchase; same entry screen as the day-close Purchases row, mode chosen explicitly) or **Paid** (a payment). A payment's saved line says how much it settles of what is owed, and an advance only for the part above it (O-4 is answered by the engine, not by a fixed sentence). The Ledger tab lists customers who owe and suppliers you owe, each under a heading. Day detail of any closed day offers Post a correction on each live entry, through the same preview and confirm flow (J9-07, J9-08); the closed day stays frozen. Money out names its parts (cash purchases, cash expenses, cash supplier payments) on Past days rows, the day summary and the Reports card. Money you took has one sign convention (a leading minus). Book found says only "Your book is safe on our server. This version cannot bring it back to this phone yet." Details and measurements are in `design/proposals/RENDERING-FIXES.md`. Hindi and Odia copy remains DRAFT (H13).
