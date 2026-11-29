# chat.md — Working Context Handover

**Purpose.** Preserve the actionable context of the SWAFTO / Retail Desk redesign and audit work so another
session, agent or developer can continue without losing decisions or repeating known mistakes.

**Relationship to other docs.** `docs/handover/HANDOVER.md` orients a new team to the *repository*. This file
preserves the *conversation*: decisions, the design-fidelity audit, the multi-agent process, and what is actually
verified versus merely planned. They are complementary.

**Status vocabulary used throughout.** Every claim below carries one of these. They are not decorative.

| Tag | Meaning |
|---|---|
| **CONFIRMED** | Explicitly established by the user, or verified from project evidence in this session. |
| **PROPOSED** | A recommendation. Not approved. |
| **UNRESOLVED** | A conflict, ambiguity or missing decision. Must not be silently resolved. |
| **IMPLEMENTED** | Verified present in the repository by reading the file. |
| **TESTED** | A command was actually executed and its output observed. |
| **REPORTED** | A specialist agent asserted it with file evidence, but it was **not** independently reproduced in this session. |
| **BLOCKED** | Cannot proceed because of a documented external dependency. |

> **Last updated:** 2026-10-25, during the session that performed the multi-agent audit and the first
> implementation wave. Everything after §15 "Current Status" is unfinished.

---

## 1. Project Overview

**CONFIRMED** — from `CLAUDE.md` and the conversation.

- **What it is:** SWAFTO / Retail Desk — an offline-first daily cash-and-credit closing app for small Indian
  retail shops (kirana stores).
- **Users:** the shop owner. Often limited literacy, standing behind a counter, frequently interrupted, in
  daylight, on a ~₹7,000 Android handset.
- **Languages:** Odia / Hindi / English.
- **Problem solved:** record the day's cash, UPI, credit (*udhar*) and expenses, then close the day by counting
  the drawer and reconciling it against what the book says should be there.
- **Region:** India. Infrastructure in `ap-south-1`.
- **The differentiated idea:** the cash-check loop — derive expected cash from the day's entries, make the
  shopkeeper count the drawer, show the difference, ask what happened, and carry the **counted** figure forward
  rather than the expected one.

---

## 2. Product Scope and Requirements

### In scope (CONFIRMED — `CLAUDE.md`, co-founder review decisions dated 2026-10-22)

1. **A business day is retailer-defined** — the shop sets its own start and end time. This **supersedes ADR-004's**
   client-assigned calendar date and is a breaking change to `dates.ts`, D7 and the 77-vector corpus. Every
   existing `day_id` needs a migration. Reason: Indian shops routinely trade past midnight, and a calendar
   boundary puts a 00:30 sale on the wrong day, breaking two days' reconciliation at once.
2. **Adjustments are typed, from a fixed list** — never free-form.
3. **The actual UPI figure is the sum of UPI receipts the shopkeeper confirms** — not a bank-app balance.
4. **V1 includes:** Exchange as one linked business event; Return/Refund with four settlement states; the
   Behaviour Engine and its five output levels; and the three scores (Business Health, Cash Confidence,
   Operational Consistency). **The scores must have their mathematics defined and validated in the docs before
   any production use.**

### Explicitly excluded (CONFIRMED)

- **No inference in the data-entry path.** The app never predicts, autocompletes, guesses or voice-fills a figure
  the user is entering. **No camera, no OCR, no AI in the entry path.**
  - This does **not** forbid derived *output*. An observation computed from recorded facts ("credit outstanding
    has risen five business days running") is allowed — stated as something to review, never as an instruction
    to act. The user keeps decision authority.
- **No item or stock data in V1, and no placeholder for it.** Not greyed out, not "coming soon". (`D5`)

### Core user journeys

1. Open the app → record a cash sale.
2. Record a credit sale to a **named** customer.
3. Record a purchase, an expense, a collection, a supplier payment, an owner withdrawal.
4. Close the day: review the section list → count the cash → resolve the difference → see the summary.

---

## 3. Design Reference and UI/UX Requirements

### Where the reference lives (CONFIRMED)

- **On disk:** `G:\SWAFTO\code base\SWAFTO daily closing app design\`
  - `tokens.css` — the palette and type/space/motion tokens. The only file permitted to contain hex literals.
  - `Phone.dc.html` — the templated prototype (~1393 lines).
  - `store.js` — drives the prototype (~849 lines); holds `SCREEN_NAMES`, `SCREEN_ORDER`, `jump()`, the derived
    figures and the alert predicates.
  - `specs/` (5 `.txt`), `uploads/` (5 PDFs), `support.js`, `doc-page.js`.
- **Shared link:** `https://claude.ai/design/p/d0556879-ed93-4e2d-83ad-97c9a3941f33?file=SWAFTO+Prototype.dc.html&via=share`

### Rendered reference screens (IMPLEMENTED, this session)

- Script: `scratchpad/ref/render-reference.mjs` (scratchpad; read-only with respect to the repo). It loads
  `Phone.dc.html` in headless Chromium via Playwright, calls `window.SwaftoStore.jump(id)` for each screen, and
  screenshots at **393×876 CSS px, deviceScaleFactor 2**.
- **TESTED:** all **40** screens rendered to `…/scratchpad/ref/comfort/` with an `index.json` mapping id → name.
- **Note:** the scratchpad is session-scoped and temporary. Re-run the script in a new session; do not assume the
  PNGs persist.

### The authoritative 40-screen inventory (CONFIRMED, from `store.js` `SCREEN_ORDER`)

```
A1 Splash · A2 Language · A3 Phone number · A4 OTP verification · A5 OTP problems ·
A6 Session expired · A7 Number changed/lost · A8 Logout confirmation ·
S1 Settings index · S2 Shop profile · S3 Owner profile · S5 Appearance & text size ·
S7 App lock setup · S8 Backup and data · S9 Delete account (what you lose) ·
S9B Delete account (confirm) · S10 About · S11 Help and support ·
Y1 Offline and sync · Y2 Force upgrade · Y3 Something went wrong ·
Y4 Notifications inbox · Y5 Notification permission primer ·
X1 Onboarding ·
T2 Today first run · T6 Opening cash · T1 Today open day · T5 Day close list ·
T7 Entry Form A · T8 Entry Form B · T9 Entry Form C · T10 Entry Form D ·
T11 Cash check counting · T12 Cash check difference · T13 Cash check balanced ·
T14 Day closed summary · T3 Today already closed ·
P1 Parties list · P2 Customer detail · P3 Supplier detail
```

**Gaps in the reference itself (CONFIRMED):**
- There is **no T4**, **no S4**, **no S6**. A specialist searched every file in the design folder: the literal
  strings `S4` and `S6` occur **zero** times. The gap was left open, not renumbered — the author's convention when
  *adding* a screen was a letter suffix (`S9B`), not a renumber of everything below.
- There is **no R-series at all.** The reference has a three-tab nav whose Reports tab is wired to
  `goReports: () => toast('Reports (R1) is outside this P0 set.')`. `navReportsStyle` has no active branch, so
  that tab is structurally incapable of ever being live.

### Design-system facts (CONFIRMED, from `tokens.css`)

Palette A1 "Marigold Ledger", Comfort (light) mode:

| Token | Value | Token | Value |
|---|---|---|---|
| `--surface-ground` | `#FFF9EF` | `--money-in` | `#0B6B3A` |
| `--surface-card` | `#FFFFFF` | `--money-out` | `#C2371F` |
| `--surface-raised` | `#FDF4E4` | `--text-primary` | `#12181F` |
| `--brand` | `#13294B` | `--text-secondary` | `#3C4552` |
| `--brand-soft` | `#2A4571` | `--text-muted` | `#57606A` |
| `--action` | `#F5A524` | `--text-disabled` | `#8C939C` |
| `--action-pressed` | `#DB9317` | `--rule` | `#E3D9C6` |
| `--tint-gold` | `#FDEBCF` | `--rule-strong` | `#C9BCA3` |
| `--tint-green` | `#DCEBE0` | `--tint-red` | `#FCE8E4` |
| `--tint-indigo` | `#E7EBF2` | `--focus-ring` | `#13294B` |

- **Type (Comfort):** money-hero 32px/700 · money-row 20px/700 · title 19px/600 · body 17px/400 ·
  label 13px/500 · caption 13px/400.
- **Touch:** `--touch-min: 56px` in Comfort, **`48px` in Focus**.
- **Space:** nine steps — 4/8/12/16/20/24/32/40/56.
- **Radii:** control 8 · card 12 · sheet 24 · pill 999.
- **Motion:** `--motion-state: 160ms`, `--motion-sheet: 240ms`, `--easing: cubic-bezier(.2,0,0,1)`, plus a
  `prefers-reduced-motion` override setting both to `0ms`. Keyframes `caret`, `pop`, `rise`.
- **Fonts:** `Anek Latin` / `Anek Devanagari` / `Anek Odia`, `IBM Plex Mono`; `--leading-latin: 1.5`,
  `--leading-indic: 1.6`; `.tabular` for every amount.
- **Marigold is a FILL, never type**, and the reference spends it on one action per screen.

### Reference-fidelity expectation (CONFIRMED, user's brief)

> "If you cannot produce a better design, implement the supplied reference screens faithfully rather than
> inventing a worse alternative."

### UNRESOLVED design questions — these need the user's decision

| # | Conflict | Detail |
|---|---|---|
| **U-1** | **Palette** | The user's brief §8 lists teal `#0F766E` / sage `#84CC16` / amber `#F59E0B`. The artifact's `tokens.css` is Marigold Ledger (above), which is what is built. These are different palettes. Which is current? |
| **U-2** | **Focus mode is inverted** | The reference's Focus mode is **dark and denser** (`--touch-min: 48px`, body 15px, money-hero 26px). The implementation treats Focus as *larger*, and `apps/mobile/src/theme/tokens.ts` conflates "text size" with light/dark — so X1's question "Text size" offers `Comfort`/`Focus` and picking the larger one also turns the app dark. The reference keeps the two axes separate. |
| **U-3** | **48px vs the 56dp floor** | The reference's Focus `--touch-min: 48px` is below the project's own registry floor `TOUCH_TARGET_MIN_DP = 56`, which `check:layout` enforces. One has to give. |
| **U-4** | **S-series id collision** | The implementation invented `S1`–`S8` with different meanings from the reference's `S1,S2,S3,S5,S7,S8,S9,S9B,S10,S11`. e.g. implementation `S4 = Privacy and consent`; the reference has no `S4` at all. "S4" is currently ambiguous between the two documents. |
| **U-5** | **Reports** | The nav has three tabs; the reference specifies only two destinations. What belongs behind Reports? |
| **U-6** | **Money precision** | The build renders paise everywhere (`₹3,430.00`); the reference rounds to whole rupees (`₹6,300`). A kirana till has no paise, and the keypad cannot enter them — one device capture showed `You counted ₹1,992.37` with no way to have typed `.37`. |
| **U-7** | **Nav label** | `strings.ts` says `Ledger`; `docs/spec/source/SCREEN-COPY-VERBATIM.txt:450-452` gives the three tabs verbatim as `Today / Parties / Reports`. Hindi/Odia render as खाता/ଖାତା ("ledger/account"), which may be right for the concept — send to H13, do not change on inference. |
| **U-8** | **A1 Splash behaviour** | In the reference, A1 is a full-screen button with `aria-label="Continue"`. It is **not timed and not animated**. Whether production should auto-advance is not decided by the reference and must not be invented. |
| **U-9** | **Push notifications** | The "derived observation" boundary governs *content*. The reference's `Y4` strings are all conditions, not instructions — but an 8:02 am push is the app *initiating*, which the boundary does not address. Needs a ruling on **channel**. |
| **U-10** | **Reference defects** | (a) `Phone.dc.html:116` — the A2 subline `भाषा चुनें · ଭାଷା ବା୛ந்து` mixes an Odia cluster with Tamil `ந்து`; the Odia is wrong **in the source**. (b) `store.js` hardcodes `'Agarwal Traders'` into the deficit sentence while summing `dues7` over *all* suppliers. Raise with the document's author; do not copy. |

### Known defect in the co-founder review document (CONFIRMED, recorded in `CLAUDE.md`)

§4 lists **"UPI Sale" inside "Cash Received"** in the expected-cash formula. That is wrong — a UPI sale adds no
cash to the drawer (D2). Built literally, expected cash would be wrong by the day's UPI sales every single day.
**Implement cash correctly; do not "fix" the code to match the document.** Sections 8 and 11 are absent from that
document (numbering runs 7, 9, 10, 12); whether dropped or misnumbered is unresolved.

---

## 4. Previous Failures and Lessons Learned

This section exists so the same mistakes are not repeated.

### 4.1 The root cause: the reference was never looked at — CONFIRMED

The app was built from `SPEC-DIGEST.md`, a prose document. The Claude Design prototype sat in
`SWAFTO daily closing app design/` the whole time and was opened **only to scrape screen names**. All 40 screens
were rendered for the first time during this session's audit.

### 4.2 Instruments measured floors, never fidelity — CONFIRMED

Every check measures a **floor**: contrast ≥ 4.5:1, touch target ≥ 56dp, no overflow, money never through a bare
`+`, taps-to-first-digit ≤ N. **None measures resemblance to the reference.**

Verified by grep: searching the whole `tools/` directory for `daily closing app design|Phone.dc.html` returns
**no files**. The reference design is connected to CI by nothing at all. That is how the design drifted freely
while every check stayed green.

### 4.3 "All checks pass" was reported as "production-ready" — CONFIRMED

Those are different statements. The second was written into commit messages and documents while only the first
was true.

### 4.4 Specific defects, with verification status

| ID | Defect | Status |
|---|---|---|
| **F-1** | `selectedCommit` / `onSelectCommit` declared on `EntryForm` and all four form screens, **never passed by `App.tsx`**. Only the four `.test.tsx` files ever supplied them. Every segmented control was frozen at index 0 — UPI sales, credit sales, supplier payments and all non-cash expense modes were unreachable in the shipped app. | **CONFIRMED** by grep; **FIXED, TESTED, device-verified** |
| **F-2** | Three tiles (Credit, Collect, Pay) all route to T8, whose `COMMITS[0]` is `udhar_collection`. Tapping **Pay** (money out to a supplier) recorded **money in from a customer** — wrong sign *and* wrong party kind, silently. | **CONFIRMED**; **FIXED, device-verified** |
| **F-3** | `purchase` had no commit anywhere. `T9.COMMITS` were five options all writing `section: 'expense'`. Buying stock was filed as an expense while T5/T11 displayed a purchase total nothing could add to. | **CONFIRMED** by grep (`section: 'purchase'` had one hit, in the tile list); **FIXED, device-verified** |
| **F-4** | `T12.tsx:176` rendered a free-text `TextInput` for the cash-difference reason, violating the 2026-10-22 decision 2. Already recorded at `docs/audits/REVIEW-2026-10-22.md:956` and never fixed. | **CONFIRMED**; **FIXED, TESTED** |
| **F-5** | Earlier fix (prior session): `host.tsx` never supplied `selectedPartyId`, so party-requiring parsers threw, `commit` swallowed the error into `lastRefusal`, and **no screen renders `lastRefusal`**. Credit/Collect/Pay did nothing at all. | **CONFIRMED**; fixed in a prior session |
| **F-6** | **W4 — no persistence.** `memoryPort` is the only `PersistencePort`; `Root.tsx:100` uses it, and `Root.tsx:99` uses `inMemorySecureStorage()`. A cold start loses the day *including a day already closed*, the outbox, the shop name and the tokens. Graded BLOCKER at `docs/audits/REVIEW-2026-10-22.md:880`. | **REPORTED** with file evidence; **not reproduced** |
| **F-7** | `skipSection()` has no try/catch; `store.skip()` throws `DayClosedViolation` on a closed day; T5 renders the skip control on untouched sections and is reachable only *from* the closed-day face. Three taps after a normal close → uncaught throw. No error boundary exists anywhere. | **REPORTED**; not reproduced |
| **F-8** | `onOpenPrivacy` is never passed by `Root.tsx`, so the DPDP consent-withdrawal path (`X0` in `manage` mode) is unreachable and the Today privacy link is dead. | **REPORTED**; not reproduced |
| **F-9** | Nine screens render no visible way back (T2, T5, T6, T11, T12, T13, T14, P2, P3). **`T14` has no interactive element at all.** The `#PARENT` map is correct; only the affordance is missing. | **REPORTED**; not reproduced |
| **F-10** | **No way to create a party.** `addParty\|newParty\|createParty` — **zero hits** across `apps/mobile/src`. `PartyPicker` lists and cancels. A new shop's credit book is sealed shut on day one. | **CONFIRMED** by grep; **NOT FIXED** |
| **F-11** | No entry can carry a description. The whole mobile app contained two `TextInput`s — one was F-4 (now removed), the other is the shop name in `X1`. At close the shopkeeper sees "Expenses ₹500" and cannot reconstruct what it was. | **REPORTED** |
| **F-12** | `T5.tsx:71-100` renders each section's state word as a sibling *after* `<Row>`, below the row's closing hairline — so "entered" appears to label the *next* section, seven times. Also costs ~190 logical px per section, pushing T5's CTA below the fold. | **REPORTED**; not reproduced |
| **F-13** | Party ledger sign/colour inverted vs the reference. `Money.tsx:96-102` colours by the *sign of the number*; the reference (`store.js:493`) colours by *direction of the shop's money*. Net effect: **giving out credit looks green, collecting cash looks red.** | **REPORTED**; **UNRESOLVED** (see §14) |
| **F-14** | A **cash-mode** purchase moves the supplier balance in `partyMovementToday`; the reference gates it on `mode === 'udhar'` (`store.js:134`). | **REPORTED**; not reproduced |
| **F-15** | **Zero motion.** `grep -rn "Animated\|LayoutAnimation\|useNativeDriver\|Easing\|Haptic\|Vibration" apps/mobile/src` returns no code hits, and there are no motion tokens in `theme/tokens.ts`. The reference specifies a full motion system. `T13.tsx:40-41` already admits this in a comment. | **REPORTED** |
| **F-16** | T2 (Today first run) and T6 (Opening cash) are **unreachable in the installed app** — onboarding always sets opening cash, and T2 renders only when `openingCash === null`. Both are in the registry, on the contact sheet, and measured by `check:layout`. | **REPORTED**; not reproduced |
| **F-17** | The A-series does not exist in any form — not a file, not a `ScreenId` member (`goTo('A1')` is a *type error*), not a task in `TASKS.md`, not a contact-sheet render. `requestOtp`/`verify` exist in `net/client.ts` with **no caller**; the only mention outside that file is a comment at `Root.tsx:216` saying so. `host.tsx:171` starts at `X0` or `T1`. **The app runs permanently unauthenticated.** | **CONFIRMED** by grep and by reading `host.tsx` |

### 4.5 The home screen is not the reference's home screen — CONFIRMED

Reference T1 contains: shop-name eyebrow, "Good morning, <owner>", the date, a notification bell with badge, an
`OPEN` status pill, a **marigold progress ring "8 of 10 / Cash check not done yet"**, an opening-cash carried
line, a primary "Continue day close" **inside that card**, a "TODAY SO FAR" strip, a **2×3 grid of six derived
figures** (cash received, cash paid, expected in box, net sales, udhar to collect, you owe suppliers), an **alert
card** ("Cash short for Thursday…"), the six entry rails **below the fold** under "ADD TO TODAY" in a **3×2**
grid, and an **icon** bottom nav.

The build has: "Today", one hero figure, a summary card, a 2×3 grid of six **action tiles**, a marigold "Close the
day", two ghost links, and a text-only nav. The six tiles occupy the same geometric position as the reference's
six *figures* while carrying the opposite meaning. It is a different screen, not a worse version of the same one.

---

## 5. Multi-Agent Organization and Responsibilities

### What the user required (CONFIRMED)

A hierarchy of specialist roles doing real work, with peer review, documented disagreement, independent design
criticism, QA ownership and release-audit authority. Twelve roles were named: Product Design Director, Retailer
UX Researcher, Senior UI Designer, Interaction/Motion Designer, Design Systems Engineer, Mobile App Architect,
Accessibility Specialist, Security/Privacy Specialist, Regulatory/App-Store Compliance Researcher, QA Engineer,
Independent Design Critic, Research & Design Intelligence Agent.

### The standing honesty rule (CONFIRMED, user's words)

> "Do not fabricate agent discussions, test results, research, or repository findings. If a specialist role
> cannot be executed through a separate agent, state that honestly."
> "Do not report tests as passed unless they were actually executed."

Agents cannot literally hold a meeting. What they can do is work independently on separate evidence and hand back
findings that disagree, which the integrator then adjudicates in writing with the evidence attached. A staged
boardroom transcript would be a fabrication.

### How it was actually run in this session (CONFIRMED)

Seven agents, not twelve, because several roles share one body of evidence and splitting them would have produced
agents reading the same files and disagreeing about nothing. The mapping was stated to the user:

| Roles | Agent scope |
|---|---|
| Interaction/Motion Designer + Retailer UX Researcher | Opening experience: A1–A8, X1 |
| Product Design Director + Senior UI Designer | Core workflow: T1–T14 |
| Design Systems Engineer + Accessibility Specialist | S/Y screens, and the full token diff |
| Mobile App Architect + QA Engineer | Runtime defect register, real test numbers |
| Regulatory Compliance + Security/Privacy | Play, Apple, DPDP, RBI, security |
| Retailer UX Researcher (IA) | Parties, and the empty Reports tab |
| Independent Design Critic | Given no prior conclusions, deliberately |

**Key procedural lesson (CONFIRMED):** every agent was given the **rendered reference PNGs** and told to read the
images, not a description of them. Reasoning from a prose summary of a design is the failure this whole audit is
about.

**Where the reports are.** All seven returned into the session transcript. The two largest exceeded the inline
limit and were persisted to:
- `C:\Users\user\.claude\projects\g--SWAFTO-code-base\1afb5391-f039-47e9-ab13-00f403a389bc\tool-results\toolu_01QcfTS3JceyFcLjKqBVctrE.txt` (S/Y + token diff, 59.8 KB)
- `C:\Users\user\.claude\projects\g--SWAFTO-code-base\1afb5391-f039-47e9-ab13-00f403a389bc\tool-results\toolu_01XGEwYsyfNzAPwNABSJjtMz.txt` (compliance, 58.4 KB)

> **LIMITATION:** only the first ~2 KB of each of those two was read into the conversation. A future session must
> read the files for their full findings, and they live in a session-scoped directory that may not persist.

### Integration rule used (CONFIRMED, recommended to keep)

Shared files (`session.tsx`, `App.tsx`, `ScreenId`, routing) are owned by the integrator alone — parallel agents
editing them would collide. Agents get one screen file each. Nothing merges that the integrator has not run the
instruments against.

---

## 6. Technical Architecture and Implementation Constraints

### Stack (CONFIRMED from `CLAUDE.md` and the tree)

- React Native client (`apps/mobile`), Fastify API (`apps/api`), Postgres, `ap-south-1`.
- Shared logic in `packages/` — `formula-engine`, `schema`, `values`, `fixtures`.
- Node 24 (`.nvmrc`). Setup: `npm ci` · `node tools/pg-up.mjs` · `npx vitest run` · `npm run check:all`.

### Key files

| Path | Role |
|---|---|
| `apps/mobile/src/app/session.tsx` | `ScreenId` union, `SessionState`, `Session` class, `goTo`, `#PARENT` map |
| `apps/mobile/src/app/App.tsx` | Routes `ScreenId` → screen; wires callbacks to `Session` |
| `apps/mobile/src/host.tsx` | Constructs the real session. Line ~171: `screen: this.client.session ? 'T1' : 'X0'` |
| `apps/mobile/src/platform/Root.tsx` | The RN entry component. Uses `memoryPort` and `inMemorySecureStorage` |
| `apps/mobile/src/screens/registry.tsx` | `SCREEN_CASES` — every screen × fixture × language × display |
| `apps/mobile/src/screens/entryRoutes.ts` | **NEW this session.** All four commit tables + `ROUTE_FOR_SECTION` |
| `apps/mobile/src/screens/actSections.ts` | The six Today tiles (label, direction). No screen, no commit |
| `apps/mobile/src/components/Shell.tsx` | Shared frame: header, slots, `PrimaryButton`, `Segmented`, `BottomNav` |
| `apps/mobile/src/components/EntryForm.tsx` | The shared entry form behind T7–T10 |
| `apps/mobile/src/components/PartyPicker.tsx` | In-tree overlay for choosing a party |
| `apps/mobile/src/theme/tokens.ts` | The implementation's token table |
| `apps/mobile/src/i18n/strings.ts` | All copy. `COPY_REVIEW_STATE = 'DRAFT-PENDING-NATIVE-REVIEW'` |
| `apps/mobile/src/net/client.ts` | API client. `requestOtp` (~268), `verify` (~293), `revokeDevice` (~323) |
| `packages/formula-engine/src/money.ts` | `add`, `subtract`, `sum`, `divideMoney` (ADR-003) |
| `packages/formula-engine/src/input.ts` | Parsers; `partyRule(section, mode)` |
| `packages/formula-engine/src/primary.ts` | `p1`…`p8`, including `p5NetPurchase`, `p6TotalExpenses` |

### The `@swafto/ui` seam (CONFIRMED)

Screens import `View/Text/Pressable/ScrollView` from an internal module, aliased by vitest to
`test/ui-double.tsx` and by `tools/check-layout.mjs:82` / `tools/gen-contact-sheet.mjs:89` to
`react-native-web/dist/index.js`. **Consequence:** a React Native `Modal` portals out of the tree, so both
`check:layout` and the contact sheet go blind. That is why `PartyPicker` is an **in-tree absolute overlay**, not a
Modal. Do not "improve" it into a Modal.

### Hard rules (CONFIRMED, `CLAUDE.md`)

- **Never weaken a test or a check to make it pass.**
- **Never move a threshold.** `BENCHMARKS.md` is SHA-locked and verified on every run.
- **Never print a number you did not measure.**
- **Never tick a checkbox by hand.** Every box in `TASKS.md` is rendered from a predicate — if a task is done and
  the box is empty, the *predicate* is wrong.
- **Never invent a fact about Indian law.**
- **Never edit a generated file. Edit its generator.** Generated: `PLAN.md`, `TASKS.md`, `DESIGN.md`, `README.md`,
  `FINDINGS.md`, `VERIFIERS.md`, `LICENCES.md`, `DATA-SAFETY.md`, `BENCHMARKS-RESULTS.md`.
- **Never edit `docs/spec/source/`.** That is the original specification as given.
- **Never rewrite `docs/governance/BUILD_LOG.md`.** Append-only.
- **Never put a secret in the tree.**
- **The formula engine is clock-free (ADR-012).** No `new Date()`, no `Date.now()`. "Today" is passed in.

### A repository hook you will hit

A **Fact-Forcing Gate** `PreToolUse` hook fires before the first edit/write to a file. It requires you to state:
(1) every importer, found with Grep; (2) the public functions/classes affected; (3) data-file fields, structure
and date format using synthetic values; (4) the user's instruction verbatim. Present the facts, then **retry the
same operation** — the retry succeeds. A file is unlocked for subsequent edits once one edit is accepted.

---

## 7. Business Logic and Data Integrity

### The data model, and why (CONFIRMED, `CLAUDE.md`)

- **D1 · Append-only.** An entry is never updated or deleted. A correction is a new dated entry referencing the
  original (`Entry.correctsDayId`).
- **D2 · Only `cash` mode touches the cash equation.** UPI, Other, Udhar and Shop stock are recorded but do not
  move the drawer. **A UPI sale puts no cash in the till.**
- **D3 · A withdrawal sits outside profit.** An owner taking ₹5,000 out is not ₹5,000 of profit.
- **D7 · A closed day is frozen.** The database refuses a write by trigger, on both engines.
- **D8 ·** skip and empty are different states.
- **No stored totals.** Everything is derived on read. A cached total is a second source of truth.
- **`shopOf()` is the whole of tenancy (S-11).** The shop comes from the session — never from the query string,
  body, path or headers.

### Money (CONFIRMED)

Integer **paise** everywhere. Arithmetic goes through `add`, `subtract`, `sum`, `divideMoney` in
`packages/formula-engine/src/money.ts` (ADR-003). `check:money` fails on a bare `+`, `-` or `Number()` applied to
a money value, **in source and in tests**. This fired correctly on test code written during this session.

### Sections, their forms and their segments (IMPLEMENTED this session, `entryRoutes.ts`)

| Section | Screen | Commit table |
|---|---|---|
| `cash_sales` | T7 | `FORM_A_COMMITS` — cash |
| `upi_sales` | T7 | `FORM_A_COMMITS` — upi |
| `udhar_sales` | T8 | `FORM_B_COMMITS` — udhar |
| `udhar_collection` | T8 | `FORM_B_COMMITS` — cash |
| `party_payment` | T8 | `FORM_B_COMMITS` — cash |
| `purchase` | T9 | `FORM_C_PURCHASE_COMMITS` — cash/upi/other/udhar (**no `shop_stock`**) |
| `expense` | T9 | `FORM_C_EXPENSE_COMMITS` — cash/upi/other/udhar/shop_stock |
| `withdrawal` | T10 | `FORM_D_COMMITS` — cash/upi |

**Design rule used:** the segment index is **searched** inside the form's own commit array by `routeTo()`, never
written down. A hand-maintained `{section → index}` table is the same bug one move away — reorder a form's
segments and the map silently points at the neighbour. If a section has no commit, the module **throws while
loading**, failing the build and every test at once.

`shop_stock` is omitted from purchase deliberately: taking goods into stock is what a purchase already *is*, so
the mode would only repeat the section. The reference drops it for the same reason.

### Party rules (CONFIRMED)

`partyRule(section, mode) → 'required' | 'optional' | 'refused'`. **`purchase` requires a party only on `udhar`
mode.** A flat "sections requiring a party" set is wrong and was a real earlier bug — it would have greyed out a
commit the engine accepts.

### Cash-difference reasons (IMPLEMENTED this session)

Typed, fixed, **sign-aware**:
- **Short** (`difference < 0`): `t12.reason.change`, `t12.reason.missed`, `t12.reason.miscount`,
  `t12.reason.unknown`.
- **Over**: `t12.reason.sale`, `t12.reason.miscount`, `t12.reason.unknown`.

`unknown` ("Don't know") is what replaced the free-text box. The old comment defending the text box worried that
forcing a choice puts a false fact into an uneditable ledger — the worry was right and the remedy was wrong. A
listed "Don't know" preserves the honesty without the escape hatch that makes reconciliation meaningless. A
stored reason is now always a **string key**, so it stays translatable; free text froze it in whatever language
it was typed in.

### UNRESOLVED business-logic questions

- **F-13** party ledger sign/colour convention.
- **F-14** whether a cash purchase should move the supplier balance.
- Exchange, Return/Refund settlement states, the Behaviour Engine and the three scores are **in V1 scope** but
  their mathematics are **not yet defined in the docs**, which the 2026-10-22 review makes a precondition for
  production use.
- The **"of 9" / "of 10"** reconciliation (8 sections + cash check = 9 steps; +1 for started, +1 for closed = a
  ring of 10) is a *reading* of `ringDone`, `barSub` and `ORDER` together. Self-consistent; the reference carries
  no comment confirming it.

---

## 8. Real-Device Testing and Screen Recording

### The device (CONFIRMED, measured this session)

| Property | Value |
|---|---|
| Model | **iQOO I2219** |
| Serial | `10BE6H031T000BN` |
| Resolution | 1080 × 2408 px |
| Density | 440 (≈ 2.75×) |
| **Logical size** | **393 × 876 logical px** |

**This exactly matches the viewport the 40 reference screens were rendered at.** Device screenshots and reference
renders are therefore directly comparable with no scaling guesswork. Keep it that way.

### Tooling locations (CONFIRMED)

- `adb` is **not on PATH**: `C:\Users\user\swafto-toolchain\sdk\platform-tools\adb.exe`
- JDK: `C:\Users\user\swafto-toolchain\jdk\jdk-17.0.20.1+1`; SDK: `C:\Users\user\swafto-toolchain\sdk`
- **No npm script exists for the Android build.** Use:
  `JAVA_HOME=… ANDROID_HOME=… ; cd apps/mobile/android ; ./gradlew.bat assembleDebug`
  → `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`
- Install: `adb install -r <apk>` · Package id: `com.swafto`

### The QA harness (scratchpad — session-scoped, re-create if missing)

| File | Purpose |
|---|---|
| `scratchpad/qa/drive.mjs` | Cold-starts the app, drives a scripted walkthrough by **accessibility label**, captures a PNG + uiautomator XML per step, and runs `screenrecord` across the whole walk. Writes `walk.json` and `walk.mp4`. |
| `scratchpad/qa/score.mjs` | Scores a run against `rubric.json` — taps to first digit / to commit, way-back per screen, min touch target, accent regions, ground %, required destinations. |
| `scratchpad/qa/rubric.json` | The numeric bar. **`density` must be 2.75 for this handset** (an earlier run wrongly used 3). |
| `scratchpad/qa/fidelity.mjs` | **NEW.** Compares device screenshots against reference renders by **band signature**. **Written but NOT YET RUN.** |
| `scratchpad/qa/probe-picker.mjs` | **NEW.** Opens the party picker on-device and reports whether it offers any way to *create* a party. **Written but NOT YET RUN.** |
| `scratchpad/ref/render-reference.mjs` | Renders all 40 reference screens at 393×876 @2x. |

**Why band signatures, not a pixel diff:** two screens can be the same design and share almost no pixels (one word
longer, a different fixture). A pixel diff on a redesign reports "100% different" and is unactionable. The tool
classifies every pixel into the palette's own tokens, reduces each row to its dominant token, and compares the
resulting band structure — which survives different copy and still catches "the reference's top fifth is brand and
ours is 6%", or "we spend marigold in three places and the reference spends it in one".

### Hard-won lessons about device driving (CONFIRMED)

- **Resolve targets by accessibility label, never by pixel coordinates.** Hard coordinates once sent a manual pass
  into the notification shade and then into Instagram. A label that cannot be found is a visible failure; a tap
  into empty space looks like a passing test that did nothing.
- The device dropped off `adb` twice; once it returned `unauthorized`. Fix: `adb kill-server && adb start-server`.
- Tap counting was wrong three times. Final formulation: `toFirstDigit = atKeypad - before`,
  `toCommit = taps - before - digitTaps`, with **both** counters reset after bootstrap.
- Because of **F-6 (W4)**, every cold start re-runs onboarding. Those taps are deliberately **not** charged to any
  task, since the spec's "one tap to the first digit" is measured from Today.

### Required loop (CONFIRMED, user's instruction)

build → install → **screen-record** → decode the recording → find real bugs and design mismatches → fix → repeat,
and **do not stop until the benchmark is met**. The benchmark must be the one derived from research, not one moved
to fit the result.

### Fallback if the device is unavailable — BLOCKED procedure

Use `docs/contact-sheet/*.png` (rendered by `tools/gen-contact-sheet.mjs` at 360×800) plus `check:layout`. State
plainly that device verification did not run. **Do not** claim device-verified behaviour from a headless render —
`tools/check-layout.mjs:23-27` says outright that Chromium is not Android.

---

## 9. Quality Assurance and Defect Management

### Instruments (CONFIRMED)

`npm run check:all` runs **26** steps (`CLAUDE.md` says 25 — the document is out of date):
`governance · benchmarks · prose · sms · sms:segments · tooling · generated · font · money · shadow · plan ·
tasks · design · layout · client-logs · naming · push · licences · crossdoc · divergence · typecheck · secrets ·
traceability · registry · findings · verifiers`.

- `check:layout` lays out every registry case in headless Chromium at 360×800 with the shipped Anek Odia fonts at
  three font scales, failing on horizontal overflow and fixed chrome below the fold.
- `npm run prove:verifiers` plants a real defect in each verifier and requires a real failure. That harness has
  found four defects in itself.

### What the suite structurally cannot catch (REPORTED, consistent with what was found)

1. **Props wired at one end only.** There is **no test for `platform/Root.tsx` at all**.
2. **Affordance vs capability.** Tests assert `session.back()` *returns* the right parent, never that a back
   control is *drawn*.
3. **Reachability** from the real start screen.
4. **Error surfaces.** Tests assert `lastRefusal` is *set* — the one field no screen renders.
5. **Uncaught exceptions in press handlers.**
6. **Persistence and process lifecycle** — every test shares one in-memory port for its lifetime.
7. **Real-device behaviour** — no hardware key, no `AppState`, no motion.
8. **Spec edge cases** — `TRACEABILITY.md` has **no rows for E1–E8**, so `check:traceability` cannot hold them to
   account.

### The rule that must survive

Per `CLAUDE.md`: new logic needs a test that **fails without it**. During this session the new reachability spec
was proved by planting the original defect back (removing `selectedCommit` from `App.tsx`) and observing **6
failures**, including a UPI sale recording as a cash sale. The defect was then removed and the suite went green.
**Do this for every fix.**

### Defect severity convention used by the agents

S0 governance/correctness · S1 "the screen is a different screen" · S2 design system · S3 copy · S4 cosmetic.

---

## 10. Privacy, Security, Accessibility, and Compliance

> **A full compliance report exists and is persisted at**
> `…/tool-results/toolu_01XGEwYsyfNzAPwNABSJjtMz.txt` **(58.4 KB). Only its opening was read into the
> conversation. Read that file before acting on compliance.**

### Sources the researcher obtained in full (CONFIRMED from the report preview)

- **DPDP Act 2023** — official gazette text.
- **DPDP Rules 2025** — **Gazette of India, G.S.R. 846(E), 13 Nov 2025**, from `egazette.gov.in` (MeitY's own
  URLs and `indiacode.nic.in` return 403/404).
- **Payment and Settlement Systems Act 2007** — RBI consolidated text.
- Google Play Console Help: account deletion (13327111), target API level (11926878), User Data policy
  (10144311), Data safety (10787469), Financial Services policy (9876821), Financial features declaration
  (13849271).
- Apple App Store Review Guidelines.
- W3C WCAG 2.2 Understanding documents (2.5.5, 2.5.8, 3.3.7) and the Recommendation; Android accessibility help.

### What `CLAUDE.md` already fixes as law (CONFIRMED)

DPDP Act 2023 and the 2025 Rules apply: itemised notice, specific consent, withdrawal as easy as giving, access
and erasure, a named grievance officer, and Rule 7 breach timings (Data Principals without delay; the Board
without delay plus a detailed report within 72 hours).

Google Play requires a reachable privacy-policy URL and a web account-deletion page before it will publish. Both
are served from the API origin — `apps/web/legal/` and `apps/web/delete-account/` — because the API sets no
`Access-Control-Allow-Origin` by design.

### Notable findings

- **Third-party personal data (UNRESOLVED):** the app holds names and phone numbers of the shopkeeper's
  *customers and suppliers* — people who are not the user. Whether the shopkeeper is the Data Fiduciary and
  SWAFTO the Processor, or SWAFTO is the Fiduciary, needs the full report.
- **F-8 is legal exposure, not just a dead button:** DPDP requires withdrawal to be as easy as giving, and the
  withdrawal screen is currently unreachable.
- **F-17 compounds it:** consent is collected at `X0` *before* a language is chosen, and the decision lands in a
  ref at `Root.tsx:228` that nothing consumes. `net/client.ts` already has the right mechanism —
  `VerifyRequest.consent` rides on the `verify` call so the account and its consent record are created in one
  write.
- The reference prototype's **only** privacy treatment is two stub links on the About screen. `X0` is an invention
  of the implementation and is **needed**; its *position* in the flow is the defect, not its existence.

### Accessibility

- Registry floors: `TOUCH_TARGET_MIN_DP = 56`, `BODY_TEXT_MIN_SP = 17`, `CHROME_FONT_SCALE_CAP = 1.5`,
  `CONTRAST_MIN_RATIO = 4.5`.
- **U-3** is a genuine conflict between the reference (48px in Focus) and this floor.
- **Font finding (CONFIRMED by `check:font` output):** all three Anek Odia weights have **proportional digits by
  default**. Measured on `AnekOdia-Regular.ttf`: ten `1`s are 6720 units against ten `0`s at 11320 — a 4600-unit
  gap in one row; with `tnum` both are 10870. `tnum` is present but **off unless the money style asks for it**.
  **Every money style must set `fontVariant: ['tabular-nums']`.** Owed at G10 (a governance rule plus a render
  test) and H8 (`DEVICE-CHECKLIST B4`), because React Native `fontVariant` support on Android is the part no
  static check can settle.
- **SMS finding (CONFIRMED by `check:sms:segments` output):** SMS Retriever is **not viable across all
  templates** — 2 of 15 exceed 140 bytes once an 11-char hash is appended (`otp_signin/hi` and `otp_signin/od`,
  both 152 B).

### Standing rules (CONFIRMED, user's words)

> "Do not claim that an app is legally compliant merely because it displays a privacy policy."
> "Do not invent data collection, third-party sharing, permissions, or legal obligations."

### Open, and not ours to close (CONFIRMED, `CLAUDE.md`)

- **The Odia and Hindi copy is a draft.** It renders and it fits; whether it reads correctly needs a native
  reviewer (**H13**). **Do not mark it reviewed.** `COPY_REVIEW_STATE = 'DRAFT-PENDING-NATIVE-REVIEW'` enforces
  this repo-wide; new draft strings inherit it.
- Human-blocked items are in `docs/handover/HUMAN-ACTIONS.md`. **Do not record one as done on inference.**

---

## 11. Execution Plan

### Approval history (CONFIRMED)

1. The user's audit brief imposed a **hard approval gate**: inspection, research, agent review, artifact
   comparison and planning only; no production-code changes, no destructive operations.
2. The user then lifted it: *"implementing it with teams of agents… No need to stop until everything works at the
   industrial level with the perfect design set."* Implementation began at that point.

### Wave 1 — COMPLETED this session (details in §15)

Shared plumbing and the money-correctness defects: the segment wiring, the purchase face, the typed reasons, and
the reachability instrument.

### PROPOSED wave order (not approved — derived from the agent reports)

| Wave | Content | Rationale |
|---|---|---|
| **2** | **W4 persistence (F-6).** Write a SQLite adapter against the existing `PersistencePort` (`appendAtomically`, `putDay`, `load`, `pendingOutbox`, `ackOutbox`). `@op-engineering/op-sqlite` is already installed. No screen changes. | It is the recorded BLOCKER, a prerequisite for every durability claim, and three of the top four Parties defects plus the whole Reports proposal depend on it. A cash book that loses a closed day is not usable. |
| **3** | **Create-party (F-10)**, then per-party running balances. | Udhar is the reason the product exists, and the credit book is sealed on day one. |
| **4** | **F-7** crash · **F-8** consent withdrawal · render `lastRefusal` · **F-9** back affordances. | Crash, legal exposure, silent failure, dead ends. |
| **5** | **A-series** A1–A8 plus the X1 corrections. | F-17 — sign-in does not exist. |
| **6** | **T1 rebuild** to the reference (brand header with greeting, progress ring, derived-figure grid, observation cards, rails under "ADD TO TODAY", icon nav), then T5, T11–T14, P1–P3. | The fidelity gap. |
| **7** | Motion system (F-15), entry descriptions (F-11), tint tokens, `00` key, whole-rupee money. | |

---

## 12. Release Criteria

**CONFIRMED rules:**

- A missed benchmark honestly reported is a result; a met one achieved by moving the line is a lie.
- A **scope** miss is a decision; a **performance** miss is a failure. They are never merged.
- Nothing is "production-ready" because checks pass. Those are different statements.
- Evidence is required: the command, its output, and the date.

**PROPOSED release-blocking set** (not approved):

1. W4 resolved — an entry and a closed day survive a process kill, proved by a test that constructs a *second*
   `Store` over the same database file.
2. Every section recordable end-to-end on the device, including creating a new party.
3. No uncaught exception reachable from any on-screen control.
4. Consent withdrawal reachable.
5. Every screen has a visible way back or is a tab root.
6. `check:all` exit 0, `npx vitest run` green, `prove:verifiers` exit 0 — each with output pasted.
7. A device walkthrough recording reviewed, with timestamped defects logged and fixes re-verified.
8. A reference-fidelity number produced by `fidelity.mjs` and compared against an agreed bar.

---

## 13. Confirmed Decisions

Decisions the **user** explicitly made:

1. Build everything; the user will plug in the phone for testing.
2. The design and user flow as previously shipped are rejected — *"horrible, horrible, very horrible."*
3. A multi-agent specialist structure is required, with real work and no fabricated discussion.
4. A hard approval gate applied during the audit phase — **since lifted**.
5. **Implementation is approved.** Proceed with teams of agents and a proper hierarchy.
6. Test on the attached phone, **record the screen**, decode the recording to find real bugs and design
   mismatches, and **do not stop until it works at an industrial level with the perfect design set**.
7. The 2026-10-22 co-founder decisions (§2) stand and supersede earlier rulings where they conflict.
8. Implement cash correctly despite the review document's §4 error; do not match the document.
9. Create this `chat.md` handover.

---

## 14. Proposed Decisions and Unresolved Questions

### Needs the user, not an agent

- **U-1 … U-10** in §3 — palette, Focus inversion, 48 vs 56dp, S-series ids, Reports content, paise vs rupees,
  nav label, splash behaviour, push-notification channel, reference defects.
- **F-13** party ledger sign/colour — the reference and the implementation disagree and **no verbatim spec ruling
  was found** in `SPEC-DIGEST.md` or `SCREEN-COPY-VERBATIM.txt`. Recommended: treat the reference as authority and
  confirm with the document's author. The fix belongs in `PartyDetail`/`Row`, **not** in `Money` — `Money`'s
  sign→colour map is correct for a cash-flow figure and wrong only for a receivable/payable.
- **F-14** whether a cash purchase moves the supplier balance.
- **The mathematics of the three scores** must be defined and validated in the docs before production use.
- **PROPOSED (not approved):** route `T5` from the *open* day rather than only from the closed-day face. The agent
  argues T5 is a *pre*-close checklist currently reachable only where all its actions are refused.
- **PROPOSED (not approved):** add an optional one-line description to entry forms (F-11), and a correction marker
  on party-ledger rows carrying `correctsDayId` (D1 makes a correction invisible on the ledger today).

### Conflicting evidence — not silently resolved

- The architecture agent's `npx vitest run` showed **2 failed / 1953 passed / 43 skipped**, both failures being
  `beforeEach` 10 s timeouts starting a DB/HTTP harness (`test/pipeline.spec.tsx:148`,
  `apps/api/test/api.spec.ts:175`). A later run in the same session showed **0 failed / 1980 passed / 43 skipped**
  in 8 s versus its 71 s. The difference is almost certainly database-container availability. **These were not
  fixed and must not be reported as fixed.** They need `node tools/pg-up.mjs` to be exercised properly.
- **`docs/handover/HANDOVER.md` opens by asserting "A shopkeeper can sign in, enter a day on a keypad, close it,
  and the server has it."** That contradicts **F-17** (no sign-in screen exists; `requestOtp`/`verify` have no
  caller; the app runs unauthenticated). One of the two is wrong. `HANDOVER.md` is hand-written, not generated,
  so it can be corrected — but only after establishing which statement is true.
- `CLAUDE.md` says `check:all` is 25 checks; it is 26.
- `DESIGN.md:400-412` lists eleven feature IDs for R1; three are on the screen. `TRACEABILITY.md:53-57` already
  states this correctly. **No action** — `DESIGN.md` is generated; do not hand-edit it.

---

## 15. Current Status and Next Actions

### Completed and verified this session

**IMPLEMENTED + TESTED:**

| Change | Files |
|---|---|
| Free-text cash-difference reason removed; reasons typed and **sign-aware**; `Don't know` added | `apps/mobile/src/screens/T12.tsx`, `apps/mobile/src/i18n/strings.ts`, `apps/mobile/src/app/App.tsx`, `apps/mobile/src/screens/T12.test.tsx` |
| Single source of truth for every commit + derived segment routing | **new** `apps/mobile/src/screens/entryRoutes.ts` |
| `selectedCommit` / `onSelectCommit` wired end-to-end; `openSection()` and `selectCommit()` added to `Session`; `selectedCommit` and `entrySection` added to `SessionState`; `goTo` resets both | `apps/mobile/src/app/session.tsx`, `apps/mobile/src/app/App.tsx`, `T7/T8/T9/T10.tsx` |
| Purchase given its own commit set and its own Form C face (`FACE` table, `section` prop) | `apps/mobile/src/screens/T9.tsx`, `entryRoutes.ts` |
| Reachability instrument driving the **real `App`** | **new** `apps/mobile/test/entry-reachability.spec.tsx` (23 tests) |
| Reference renderer | **new** `scratchpad/ref/render-reference.mjs` — 40 screens |
| Fidelity comparator | **new** `scratchpad/qa/fidelity.mjs` (not yet run) |

**TESTED — commands actually executed and output observed, 2026-10-25:**

- `npx tsc --noEmit -p tsconfig.json` → clean.
- `npx vitest run --reporter=dot` → **56 test files passed · 1980 passed · 43 skipped · 0 failed.**
- **Defect-planting proof:** removing `selectedCommit: session.state.selectedCommit` from `App.tsx` produced
  **6 failures**, including `Expected "upi_sales" / Received "cash_sales"`. Restored; green again.
- `npm run check:all` → **exit 0** (after regenerating `DESIGN.md` with `node tools/gen-design.mjs`, and after
  `check:money` correctly rejected a bare `+` on a money value in new test code).
- `npm run prove:verifiers` → **exit 0**.
- `gradlew assembleDebug` → exit 0; `adb install -r` → `Success`.

**Device-verified** (iQOO I2219; uiautomator dumps in `scratchpad/qa/run-5/`):

| Tile | Segment now armed | Was |
|---|---|---|
| Sale | `t7-mode-0` "Cash" | correct before |
| **Credit** | `t8-mode-2` **"On credit"** | `t8-mode-0` "Collected" |
| **Pay** | `t8-mode-1` **"Paid out"** | `t8-mode-0` "Collected" |
| **Purchase** | `t9` with **Cash / UPI / Other / Udhar** + "Choose the supplier" — the purchase face, no `shop_stock` | the expense face |

A 19-step screen recording was captured to `scratchpad/qa/run-5/walk.mp4`. Measured on this run: 1 tap from Today
to the first digit of a cash sale; bootstrap cost 7 taps (not charged to any task, because of F-6).

### NOT done — the honest list

- **`fidelity.mjs` has never been run.** No fidelity number exists. Any statement about how close the build is to
  the reference is currently **unmeasured**.
- **`probe-picker.mjs` has never been run.** F-10 is confirmed by grep only, not on the device.
- **The recording has not been reviewed.** `walk.mp4` was pulled but not decoded or watched.
- **F-6, F-7, F-8, F-9, F-10, F-11, F-12, F-13, F-14, F-15, F-16, F-17 are all still open.**
- **No screen has been rebuilt to match the reference.** T1 is still structurally the wrong screen.
- The 10-deliverable review package the audit brief requested was **not** assembled as a document; its content
  exists only as agent reports in the transcript, two of them persisted to the files named in §5.

### Immediate next actions

1. Run `node scratchpad/qa/fidelity.mjs <mapped-device-dir> <scratchpad/ref/comfort>`. This first requires copying
   the device captures under reference ids: `01d-today → T1`, `02-sale → T7`, `05a-credit → T8`,
   `05b-purchase → T9`, `13-close → T5`, `06-tab-ledger → P1`, `09-settings → S1`. Produce the first fidelity
   number.
2. Run `probe-picker.mjs` to confirm F-10 on the device.
3. Review `walk.mp4` and log timestamped defects.
4. Begin wave 2: **W4 persistence**.
5. Re-render the reference if the scratchpad has been cleared.

---

### Update — 2026-10-25, second session (five-agent wave and device QA)

**CONFIRMED, by commits on `main` and device runs.** Supersedes the "NOT done" list above where they conflict.

- **Team.** Five specialist agents ran in separate git worktrees under `docs/handover/TEAM-CHARTER.md` (design, app, platform/auth, backend, compliance/QA); the Lead merged and owned the phone. A second wave of four (deletion + privacy link, backend limits + shop name, accessibility, X1) was launched afterwards. One disagreement (T5 skip control on a closed day) was adjudicated in writing in `docs/handover/DEFECTS.md`.
- **Fixed and verified** (each with a test that fails when the defect is planted back): W4/F-6 persistence (SQLite port), F-7, F-8, F-9, F-10, F-13, F-14, F-17 (A1–A8 sign-in against the real API), F-18, F-19, F-35, plus device-found DV-1, DV-6, DV-7, DV-8, DV-11, DV-12, DV-14. Agent 4 fixed five sync defects against real Postgres (cross-shop party/entry refusals, party loop catch, push chunking).
- **Two device-only P0/P1 finds** no test could have caught: the Anek fonts were never packaged into the APK (every screen drew the system font), and `react` had drifted to 19.3.0 against React Native 0.81's 19.1.0 renderer, which blanked the app after a trip to the background. React is now pinned exactly.
- **First fidelity numbers** (band-signature match, device vs reference, `fidelity.mjs`): A1 96.3% · A4 72.6% · A2 68.9% · T1 54.3% · A3 39.7% · X1 21.9% · A5 16.4% (A5's reference is a four-state sheet, so that number understates it); mean 52.9%. The reference renders carry a caption strip the tool does not crop, which biases every number down by a few points.
- **Tests:** `npx vitest run` 2487 passed / 0 failed (Postgres-backed tests running, none skipped); `npm run check:all` exit 0 once agent worktrees are removed.
- **Device facts:** iQOO I2219 runs **Android 16 / SDK 36** (edge-to-edge enforced, `adjustResize` ignored) with Android's **high-contrast text** setting ON, which outlines every glyph in device screenshots. Local API over USB: `adb reverse tcp:8787 tcp:8787`, debug endpoint `http://localhost:8787` (`docs/handover/LOCAL-API.md`).
- **Legal correction (Agent 5, from the Gazette):** most DPDP Rules 2025 duties commence **13 May 2027**, Rule 4 from 13 Nov 2026; `CLAUDE.md`'s "apply" is the project's chosen posture, not current law.
- **Still open:** U-1…U-10; F-11, F-12 (rebuilt T5 — re-verify), F-15 beyond the T1 ring, F-20, F-21 (retailer-defined business day not implemented); F-22, F-23, F-24, DV-9, DV-13, DV-15, DV-16 (wave 2 in progress); API not deployed anywhere; production SMS is a stub; Hindi/Odia copy still draft (H13).
- **Release status (Agent 5, independent):** Blocked. See `docs/handover/DEFECTS.md` and `docs/compliance/COMPLIANCE-MATRIX.md`.

### Update — 2026-10-26 (research, Free/Premium plan, five builders)

**CONFIRMED, by commits on `main`.** Research R1–R4 and the plan R5 are in `docs/research/` (commit `4e43bb6`); R5 lists every owner and Lead decision with its reversal trigger. Owner rulings this session: two plans; item capture per sale is Premium (replaces D5 for Premium only); **no stock or inventory availability in either plan**; a chatbot in both; no API key and no hosted model.

- **Built and merged** (five worktree builders, each with planted-defect tests; the Lead merged and resolved every conflict):
  - A `e62c74a` — FR-7 basic reports on R1, PR-3 forecast (seasonal naive at 14 closed days, Holt-Winters at 56, shown only when MASE < 1), PR-4 comparisons, M1 dashboard.
  - C `12df485` — FR-8 / PR-5 chatbots, screen C1 Ask. Deterministic matcher, no model. Accuracy measured by the builder on a corpus it wrote itself (optimistic; not R3's 300-real-phrasing acceptance test).
  - D `3c4ca91` — PR-7 subscription: entitlement derived on read from append-only purchase/preview tables, Play Billing module, S10 Your plan, 14-day server-granted preview. Buying is closed until H15/H17/H18.
  - B `b27aec2` — PR-1 items per sale (S9, I1), PR-2 item cards in M1.
  - E `34805a9` — FR-1 WhatsApp reminder, FR-2 statement, FR-3 app lock (S11), FR-4 accountant CSV (S12), FR-5 collect today on T1, FR-6 credit limit (P6, observed, never enforced).
- **Cross-stream defects the merges exposed, fixed with tests that fail without them:** M1 and C1 never received the plan (`39f568d`); B's Session had its own `plan` defaulting to free, so a paying shop would get Premium in M1/C1 but never item entry — `Session.plan` now returns D's derived `state.plan` (`b27aec2`); M1 hid item cards on a shop's first open day (`b27aec2`).
- **Evidence on `main` @ `f50d425`, after all worktrees were removed:** `npx vitest run` 117 files, 3717 passed, 0 failed, 0 skipped (Postgres-backed tests ran); `npm run check:all` exit 0 (25 checks, `check:shadow` 0 trees); `npm run prove:verifiers` exit 0. Its "1 DISPROVEN" line is the `mutation` verifier, recorded in BUILD_LOG before this session.
- **Not done:** no device run of any of the above (phone locked with a PIN); no release-build size against B24 (debug APK only); DPDP itemised notice does not yet name item lines (needs counsel + a notice-version bump, which forces re-consent); the server does not refuse item lines from a free shop; billing rows survive shop erasure pending counsel (H19); S10 dates read from UTC stamps (a plan ending 00:00–05:30 IST shows the previous day); T8 keypad sits 11 px below the fold at ₹45,000, longest string, Focus, font 1.5 (pre-existing).
- **Human actions added:** H15–H21 (R4-HA1…HA7) in `docs/handover/HUMAN-ACTIONS.md`.

### Update — 2026-10-26 (device passes 6 and 7, fixes HT-36 to HT-55)

**CONFIRMED, by commits on `main` and device evidence.**

- **Pass 6** (`docs/handover/HUMAN-TEST-PASS-6.md`, build `57dc3e57…`): Free and Premium flows ran on the phone; 13 defects HT-36..HT-48. It stopped early when the phone went to its PIN keyguard, probably after the tester moved the clock +24 h (inferred). The clock is now off-limits in device passes.
- **Fixed in `43b0aab`:** HT-36 to HT-47, each with a test shown to fail with its fix reverted. The fixes:
  - the dev server now includes billing (`tools/dev-app.ts`);
  - item over-sale reason, I1 switch placement, duplicate item reason;
  - Ask: `topItems` and `forecast` intents, follow-up leakage, exact party names, scroll to the newest answer;
  - add a phone to an existing customer on P2;
  - Back to the party page;
  - app-lock prompt wording;
  - plurals in `fill()`, and no periods before the book's first day.
- **HT-48 decision (Lead):** the server keeps accepting a business day dated ahead of its clock, because refusing would strand real money in the outbox. Follow-up: put server time on the push reply and show a non-blocking clock-skew notice. Not built.
- **Pass 7** (`HUMAN-TEST-PASS-7.md`, build `d1f702ee…`): all eleven re-verified fixes PASS on device. New defects HT-49..HT-56.
- **Fixed in `72aeb27`:**
  - **HT-49:** a "Counted wrong" reason survived an exact recount and made a matched day a discrepancy. It is now attached only when counted ≠ expected; the read side ignores old rows.
  - **HT-50:** the Shell body keeps taps while the keyboard is up.
  - **HT-51:** I1 has a compact footer until an item is picked; new layout case `I1-pick`.
  - **HT-52:** the closed-day guard is in `openSection`.
  - **HT-53:** the banner no longer covers the back control, and is cleared on sign-in screen changes.
  - **HT-54:** more non-save refusals are headed "Could not do that".
  - **HT-55:** "1 day in 90"; Ask clamps periods to the book.
- **HT-56 decision (Lead):** keep the OTP send burst limit (abuse and SMS cost) and the pre-filled last number after logout.
- **Evidence on `72aeb27`:**
  - `npx vitest run`: 119 files, 3771 passed, 0 failed.
  - `npm run check:all`: exit 0. `tsc --noEmit`: exit 0.
  - APK md5 `86acb48e1e64f7dca56ea28d419cb5b0`, installed and pulled back identical.
  - At `43b0aab` the first full run had 8 timeouts under load; the files passed alone and on a full rerun (171/171, then 3740/3740).
- **Open:**
  - The sync route still stores whatever close reason an old outbox carries; the phone read side ignores it.
  - I1 with an item picked at font 1.5/2.0 leaves a 50–76 px body strip; a "change item" control was deferred.
  - Day-boundary and lock/unlock lifecycle not device-tested (clock and PIN are off-limits).
  - Devanagari/Odia typing into Ask is not testable via adb.
  - The tester saw unexplained input on the phone at 12:59–13:00 (notification shade opened, a consent toggle flipped). `getevent` showed no touches in the 20 s after it; cause unknown, possibly the owner.

### Update — 2026-10-26 (device passes 8 to 10, fixes HT-51 at font 2.0, HT-57 to HT-61)

**CONFIRMED, by commits on `main` and device evidence.**

- **Pass 8** (`HUMAN-TEST-PASS-8.md`, build `86acb48e…`): HT-49, 50, 52, 53, 54, 55 PASS on device. HT-51 failed at font 2.0. New: HT-57, 58, 59.
- **Fixed in `da39229`:**
  - **HT-59:** a typed Sales figure was lost on the way to I1 or T18 and back; `goTo` now parks and restores the T7 draft for those two only.
  - **HT-51:** the T7 links lead the body.
  - **HT-57:** Save number sits beside the field, and Done also saves.
  - **HT-58:** I1 inset.
  - `check:layout` gained an in-view measurement that fails if no case renders the measured ids. That was proven by planting a bogus id; `prove:verifiers` exit 0.
- **Pass 9** (`ba53972f…`): all four PASS. New: HT-60 (T7 total out of view at 2.0) and HT-61 (picked I1 item scrolls away).
- **Fixed in `3d39ba7`:**
  - **HT-60:** links in one compact row, with the total below.
  - **HT-61:** the picked item is named in the footer, with Change (`Session.clearLineItem`).
  - **I1:** shows "Type how many" when only an amount is typed.
- **Pass 10** (`c97f1a69…`): HT-60 (Comfort, 1.0/1.3/2.0), HT-61 and the hint PASS. Item lines are correct in Postgres. No new defects.
- **Evidence on `3d39ba7`:**
  - `npx vitest run`: 119 files, 3803 passed, 0 failed.
  - `check:all`: exit 0. `prove:verifiers`: exit 0.
  - Installed APK md5 equals the build.
- **Open, needs a product decision:** in Focus ("Dark, bigger text") at font 1.5/2.0, with Odia, longest strings or lakh figures, T7's body cannot hold both the links and the running total. The links keep priority, because the HT-51 check may not be loosened. The device showed the total out of view at Focus 2.0. Options: a slimmer Focus footer, or the total in the footer readout.
- **Phone:** `stay_on_while_plugged_in` restored from 7 to 0. Font scale 1.0, wifi on, `adb reverse` in place. The app is signed in as a test shop on the dev server.

### Update — 2026-11-11 (beta: every feature free)

**Owner ruling:** "for now put everything in free plan we will finalize after Beta testing."

- **Done in `9e1ee60`:**
  - `BETA.allFree` in `apps/mobile/src/app/plan.ts` makes `allows()` true for every plan.
  - Settings hides "Your plan" while it is on.
  - The paid gate is untouched underneath, and its test suites switch BETA off for their own file.
  - `beta-all-free.spec` (5 tests) fails with BETA off.
- **Evidence:** vitest 120 files, 3809 passed, 0 skipped (Postgres up); `check:all` exit 0.
- **Not done:** no APK built or installed, because the phone was not connected.
- **Report contents:** the spec fixes four of the five Reports metrics (D5, Day-Close BI list). Credit concentration as the fifth (AD-001) and the R5 Free/Premium report lists are our own calls, unconfirmed by the client. Beta usage decides them.

---

## 16. Instructions for Future Claude Sessions

1. **Read this file first.** Then verify it — it records what was true on 2026-10-25.
2. **Open the actual design reference and render it.** Do not work from `SPEC-DIGEST.md` or from a description of
   a screen. Reading a prose summary instead of looking at the picture is the single mistake that caused
   everything in §4.
3. **Verify the codebase rather than trusting this document.** If this file names a file, function or flag, check
   it still exists before recommending it.
4. **Preserve the confirmed decisions in §13 and the hard rules in §6.** Never weaken a test, never move a
   threshold, never print an unmeasured number, never hand-tick a checkbox, never edit a generated file or
   `docs/spec/source/`.
5. **Do not repeat the known mistakes:** do not treat green checks as market readiness; do not add a prop at one
   end only; do not write a test that supplies the very prop the app fails to pass.
6. **Use specialist agents for parallel evidence-gathering, give them the rendered images, and own the shared
   files yourself.** State honestly how roles map to agents. Never fabricate an agent discussion.
7. **Test real user journeys, not isolated functions.** Drive the real `App` from the real start screen.
8. **Every fix needs a test that fails without it.** Prove it by planting the defect and observing the failure.
9. **Record device sessions and actually review the recording.** Resolve targets by accessibility label, never by
   pixel coordinates.
10. **Never claim completion without evidence.** Paste the command and its output. If a step was skipped, say so.
    If a run was environment-dependent, say that too.
11. **Update this file** whenever a material decision is made, an implementation status changes, or a REPORTED
    item becomes CONFIRMED or is disproved.

---

## Appendix — Limitations of this document

- It was written from the conversation as available at the time, **after a context compaction**. Earlier portions
  of the session survive only as a summary, so some fine detail from before the compaction is not recoverable
  here. The full transcript is at
  `C:\Users\user\.claude\projects\g--SWAFTO-code-base\1afb5391-f039-47e9-ab13-00f403a389bc.jsonl`.
- Two of the seven agent reports exceeded the inline size limit and were persisted to the `tool-results` files
  named in §5. **Only their first ~2 KB were read into the conversation**, so this document reflects their
  previews, not their full findings. Read those files before acting on the S/Y token diff or on compliance.
- All scratchpad paths are session-scoped and temporary. The rendered reference, the QA harness and the device run
  may not exist in a later session.
- Items marked **REPORTED** come from specialist agents with file-and-line evidence but were not independently
  reproduced here. Treat them as leads to verify, not as settled facts.
- No credentials, tokens, keys or secrets are recorded here, and none were encountered in the work described.
