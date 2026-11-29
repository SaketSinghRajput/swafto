# Components for Mitra v3 (Phase 3 design)

Author: product-designer. Date 2026-11-21. Builds on `product/swafto-ui-redesign/DESIGN-SYSTEM-V2.md` section 3 (approved) and `design/TOKENS.md`. Components stay in-house (PLAN.md decision 7); no third-party kit. This is a spec for the build phase; no app code was touched.

Wording shown is **English, final intent**. Odia and Hindi renderings are in the prototype and are an **unreviewed DRAFT (H13)**; nothing here marks them reviewed.

**Hygiene.** Sizes are token names (`control.md` is the 56 dp floor; `lg` and `xl` are derived above it). Colours are token names, never hex. Ratios are cited by id from TOKENS.md section 2.

## 0. Rules that apply to every component

1. **State is chosen, colour is derived.** A component receives a `state`; the label, fill and rim come from one pair in TOKENS.md section 5. No component accepts a label colour. This fixes D-2 for the whole class, including inside sheets.
2. **Eight states are specified for every component that can show them:** default, pressed, disabled, empty, loading, error, offline or waiting-to-send, read-only. "n/a" is written where a state cannot occur, so a gap is visible.
3. **Disabled is readable and explained.** Fill `surfaceRaised`, label `inkMuted` (T56), rim `border` at edge width, no ripple, `disabled` in the accessibility state, and a line of reason in the nearest text. Never silent (J9-06).
4. **Read-only is not disabled.** Read-only content is fully legible (`ink`), carries a `lock` glyph and a one-line reason, and offers the permitted alternative (for example "Post a correction" on a closed day, D7). It never looks greyed.
5. **No dark patterns.** No countdown, no pre-ticked box, no confirm-shaming wording, no hidden decline. Withdrawal of consent is as easy as giving it.
6. **Never colour alone for money direction** (TOKENS.md section 3).
7. **Touch:** every target at least 56 dp; gap at least `sm`.
8. **Accessibility:** name equals the visible word (label-in-name); icons are decorative and hidden from assistive tech; every sheet is modal for assistive tech (section 12); amounts expose "word, amount, direction word".
9. **No inference.** No component predicts, pre-fills or suggests a figure being typed. Derived output (a total, a difference, an observation) is allowed and is always labelled as derived.
10. **Waiting-to-send wording is honest** (section 2): it says what is on the phone only, what has reached the server, and when the last attempt happened.

---

## 1. Shell, header and tab bar

Anatomy: header bar (`header`, `onHeader`, bottom radius `xl`), body, optional **sticky action bar** (hairline above, holds the screen's one primary action), tab bar (Today, Ledger, Reports; selected tab `selected` fill, `onSelected`, tick or underline plus word).

v3 changes (D-6): the header is **one row** of shop name, business-day label and the sync chip (min height `control.lg`), not three stacked rows. Titles wrap, never truncate (TOKENS.md 4.3). The back arrow aligns with the **title** row (D-17). The sticky action bar is outside the scroll area, so "Close the day" can never sit below the tab bar.

| State | Behaviour |
|---|---|
| Default | As above |
| Pressed | Tab: ripple in `ink`; back: ripple |
| Disabled | Tab never disabled |
| Empty / loading / error | Body shows the state components (section 11); header and tabs stay put |
| Offline | The chip (section 2) is the only indicator; no page-level takeover |
| Read-only | A closed business day shows a `lock` line directly under the header: "Today is closed. You can post a correction." plus the link. Tiles show the read-only vocabulary (section 3) |

## 2. Sync chip and sync sheet (honest wording)

The chip answers one question: **what has reached the server and what has not.** Six states, each a different word, icon and rim, never colour only. Entry saving is always instant and local; the toast on entry says "Saved on this phone" (never "Saved" alone).

| State | When | Chip text | Icon | Fill and rim | Tap |
|---|---|---|---|---|---|
| On the server | Every entry has been accepted by the server | "On the server · {time}" (time of the last confirmed send) | `saved` | `surface`, `edge` | Opens the sheet |
| Sending | A send attempt is running with signal | "Sending {n} now" | `clock` | `tintGold`, `warning` | Sheet |
| Waiting, no signal | {n} entries exist only on this phone and there is no signal | "{n} on this phone only. Will send when there is signal" | `clock` | `tintGold`, `warning` | Sheet |
| Not sent, retrying | Signal exists but the last attempt failed | "{n} not sent. Last try {time}. Next try {time}" | `alert` | `tintGold`, `warning` | Sheet with **Send now** |
| Not accepted | The server refused {n} entries | "{n} not accepted by the server" | `alert` | `tintRed`, `negative` | Sheet explains each |
| Never sent | A brand new book before its first send | "Nothing sent yet. {n} on this phone only" | `clock` | `tintGold`, `warning` | Sheet |

The sheet (section 12) says, in this order: what is on this phone, what is on the server, the time of the last confirmed send, the time of the last failed try and the next try, a **Send now** button when signal exists, and, **while no restore exists (D-4)**, the plain line "Your entries are copied to our server. This version cannot bring them back onto a new phone yet." The current wording "Everything on this phone has been sent" is retired because it promised a restore the app does not have.

Build dependency (code, UX-REPORT section 4): the queue must retry without the app being reopened (D-1). The design is written to that behaviour; until it exists the "Sending" and "Not sent, retrying" states cannot be truthful.

| State | Behaviour |
|---|---|
| Default | "On the server" |
| Pressed | Ripple, opens sheet |
| Disabled | n/a (always tappable) |
| Empty | "Never sent" with zero entries reads "Nothing to send" |
| Loading | n/a (sending is a state) |
| Error | "Not accepted" |
| Offline | "On this phone only" |
| Read-only | n/a |

Min size 56 by 56, wraps to two lines, never truncates; accessible name is the full sentence. Pairs: T17, T42, N13, N14.

## 3. Action tile

Anatomy: tile (radius `lg`, min height `control.lg` in the Today grid so six fit above the fold), a disc with the icon, the word (`lead`, Bold). Today holds **six** tiles in two columns: **Sale** (solid `brand`), **Udhar sale**, **Collect** (money from a customer), **Expense**, **Pay supplier** (new, separate from Collect, F5), **Money you took** (new, F1). Rim: `edge` at edge width (TOKENS.md N4 to N8). Return or exchange is a visible secondary button on the Sale screen (F19), not a tile.

- **Money you took** uses the neutral More pair and an `out` arrow plus the word; it is never the Expense tint.
- **Pay supplier** uses `tintMore` with the `out` arrow and the word "Pay supplier".
- Names equal the visible words.

| State | Behaviour |
|---|---|
| Default | Tint plus `edge` rim, icon, word |
| Pressed | Ripple in `ink`; Sale fills `brandPressed` |
| Disabled | Not used (a tile is never disabled; see read-only) |
| Empty | n/a |
| Loading | Skeleton blocks of the same size, static |
| Error | n/a |
| Offline | Fully usable; entries save locally |
| Read-only | Closed day: `lock` glyph on the disc, word kept legible in `ink`, and tapping opens a sheet that says why and offers "Post a correction". Never a silent no-op (D-14b) |

## 4. Hero card ("In the box now")

Surface fill, `edge` rim, radius `xl`. Label "In the box now (by your book)", figure at `hero`. Lines below, each with sign, arrow and word: **Opening**, **Came in** (`in`, `+`), **Went out** (`out`, `-`: expenses and supplier payments), and, separate and neutral, **Taken by you** (`out`, `-`, the word "taken", note "not an expense"). The hero figure counts all of these (the drawer really holds less), but the profit figure elsewhere does not (D3). Last line: "Last cash check: {matched | short by Rs X | over by Rs X | not counted today}" in plain words with a glyph; a derived fact, never an instruction.

Blind-count rule (F3): the hero is the standing book figure and stays visible. The **count screen** (section 9) is what is blind. Whether the hero should be masked while a count is open is an open product question (FLOW.md O-1).

| State | Behaviour |
|---|---|
| Default | As above |
| Pressed | Not tappable; the "Count the cash" button inside is |
| Disabled | n/a |
| Empty | Opening line only plus "Nothing entered yet today. Start with a sale." |
| Loading | Three static skeleton rows |
| Error | Calm banner: "Could not work this out. Nothing was lost. Try again." |
| Offline | Unchanged; figures are derived from entries on the phone |
| Read-only | Closed day: label becomes "In the box at close", `lock` glyph |

## 5. Row and list item

Card row, `edge` rim when tappable (hairline rule when a plain list). Name `lead`/`body` in `ink`, secondary in `inkMuted`, amount right, **sign, arrow and word** for any directional amount. Trailing chevron where width allows (non-colour tappable cue). The accessible name is "name, amount, direction word". Entry rows: a cancelled entry is struck through, carries the word "cancelled", and is excluded from totals (J9-03, liked by the panel).

| State | Behaviour |
|---|---|
| Default | As above |
| Pressed | Ripple |
| Disabled | Not used; read-only instead |
| Empty | Empty state (section 11) with a next action |
| Loading | Skeleton rows |
| Error | Row-level: "Could not load. Nothing was lost." with Try again |
| Offline | A small "on this phone only" tag on an entry that has not reached the server (word and `clock` glyph) |
| Read-only | Entry on a closed day: `lock`, readable; tapping offers "Post a correction" |

## 6. Party avatar

Circle `disc.md`, first akshara by code-point class, one of five tint pairs chosen by a stable hash of the party id (T45 to T54). Decorative and hidden from assistive tech; the row name carries the person. Empty name shows `user` on `tintMore`. States: default only; read-only and offline n/a.

## 7. Segmented control

Tray `surfaceRaised` with `edge` rim; selected option `selected` fill, `onSelected`, a tick replaces the icon, state in the accessibility tree. Roles radio group or tab list. **Sale mode default is none selected**: the shopkeeper must pick Cash or UPI or Udhar; the Add button stays disabled with the reason "Choose Cash, UPI or Udhar" until then (F20). Expense offers only **Cash, UPI, Other**: Udhar and Shop stock are removed from Expense (F15; the data model still has them for other flows).

| State | Behaviour |
|---|---|
| Default | Unselected options `ink` on tray |
| Pressed | Ripple |
| Disabled | An option can be disabled with a reason line |
| Empty, loading, error | n/a |
| Offline | Unaffected |
| Read-only | Shows the saved choice with a `lock`; not changeable |

## 8. Keypad, amount field and slot field

Keypad: 3 by 4 grid, keys `lg`, rim `edge`, digit at `heading` Bold tabular, text centred (fixes D-18, digits hugging the key top). Clear and Delete keys use `surfaceRaised`; Delete's accessible name is "Delete last digit", distinct from Back.

**Amount field:** label above ("Amount" or the screen's word), a visible rupee sign, blank until the first key press (no pre-typed zero), figure at `figure`. Hint line "Type the amount". **Slot field** (phone): `+91` and ten empty slots drawn as underscore shapes in `edge`; typed digits `ink` Bold fill left to right; the label "Mobile number" always visible (P-1; TOKENS.md section 6). Nothing is ever prefilled.

| State | Behaviour |
|---|---|
| Default | Blank or typed |
| Pressed | Key fills `tintSale` |
| Disabled | Keypad stays live; the **Add or Next button** is disabled with a reason line |
| Empty | Blank field with label and hint |
| Loading | n/a |
| Error | Field rim stays `edge`; below it a calm line with a `alert` glyph and words, for example "A mobile number has ten digits. Check it." Never red alone |
| Offline | Entry works; the sign-in field says "No signal. Nothing you typed is lost." (J12) |
| Read-only | Field replaced by the saved value with `lock` |

## 9. Buttons, and the blind count field

| Button | Default | Pressed | Disabled |
|---|---|---|---|
| Primary (one per screen, `xl`) | fill `brand`, label `onBrand` (T22) | `brandPressed` (T23) | `surfaceRaised`, `inkMuted` (T56) with a reason line |
| Secondary (`lg`) | `surface` fill, `brand` rim, `ink` label | tint `tintSale` | `surfaceRaised`, `inkMuted` |
| Quiet (56 by 56 min) | `ink` underlined, wraps | ripple | `inkMuted`, underline kept |
| Visible link-button ("Return or exchange a sale", "Add items") | Secondary with a chevron, never plain text (F19) | ripple | n/a |

Other states for all: loading is **a word, never a spinner** ("Saving on this phone..." shown as static text and the button disabled; ADR-018 style, no looping animation); error is the calm banner above the button; offline is unaffected because actions save locally; read-only hides the button and shows the permitted alternative. Names equal the visible word.

**Blind count field (J8).** Anatomy: title "Count the cash", one line "Count the notes and coins in the drawer. Type what you counted.", a denomination helper is **not** offered (it would be an inference aid that fills a figure), the amount field, the keypad, a primary **Save the count**. **Nothing derived from the book appears on this screen**: no "Should be", no cash breakdown, no running total. The header carries no figure. After **Save**, the result screen reveals: counted, by your book, difference, and the breakdown, with the matching or short wording below.

| State | Behaviour |
|---|---|
| Default | Blank amount, Save disabled with "Type what you counted" |
| Pressed | Key and button pressed vocabulary |
| Disabled | Save disabled until an amount exists (zero is a valid typed amount: the user types 0) |
| Empty / loading | n/a |
| Error | If the count is saved and the books are short, the result is a coaching line (J8-06 was liked), not blame |
| Offline | Works; the count is an entry that saves locally |
| Read-only | After the day is closed the count shows as saved, with `lock` |

## 10. Step row (Day close) and progress

Card row with a leading mark: done (`brand` fill, tick), skipped (dash), next (number on `brand`, row `tintSale`), pending (number on `surfaceRaised`), locked (`lock`, `inkMuted`). Value column with amount and "{n} entries". The progress ring is replaced by words "{done} of {total}" in a one-line header strip; the bar is decorative. **Nothing today** and **Undo** are quiet buttons at 56 minimum. The primary button always names the **next real step** ("Count the cash"), never "Enter Purchases" when purchases are empty and skippable (F6).

The list is shortened from the old ten to the steps that exist for the shop, and **Purchases, Expenses and Supplier payments** appear as one "Money that went out" step with three lines (no money amounts are ever pre-filled).

| State | Behaviour |
|---|---|
| Default | As above |
| Pressed | Ripple |
| Disabled | Locked rows say why ("After the cash check") |
| Empty | "Nothing today" chosen, marked skipped |
| Loading | Skeleton rows |
| Error | Calm banner and Try again |
| Offline | Works; chip shows state |
| Read-only | Closed: all rows locked and readable; "Post a correction" offered |

## 11. Banner and state components

Banner kinds: **warning** (`tintGold`, `warning`), **info** (`tintIndigo`, `info`), **calm error** (`surface`, `edge`, `ink`, `alert` glyph), **refused** (`tintRed`, `negative`). Icon plus words always. Error banners use the alert role; others a polite live region.

State components, each with a next action: **Empty** (disc, one sentence, a primary button naming the action, never "Nothing here" alone), **Loading** (three static skeleton rows; no shimmer, no looping), **Error** (calm banner, "nothing was lost", Try again), **Offline** (the chip, not a page), **Read-only** (lock line, reason, alternative), **Stale open day** (warning banner, "Close it now").

| State | Banner |
|---|---|
| Default | Visible message |
| Pressed | Its action only |
| Disabled | n/a |
| Empty, loading | n/a |
| Error | Calm error kind |
| Offline | After a long offline period, an optional warning banner repeating the chip sentence |
| Read-only | Info kind with `lock` |

## 12. Sheet

In-tree overlay (not the platform Modal), scrim, panel `surface`, top radius `xl`, content scrolls, explicit **Close** quiet button and the hardware Back both close it. Accessibility (fixes the D-9 class; the build proves it with a screen reader): the sheet is a modal for assistive tech, its siblings are hidden from assistive tech while it is open, focus lands on the sheet title, and **the sheet's content must appear in the accessibility tree** (the exact failure in D-9). Buttons inside a sheet resolve their pair through the Button, so D-2 cannot recur there.

Sheets in the design: customer or supplier picker, new customer or supplier, cancel an entry, sync detail, "How is this worked out?", the Plan screen's Premium detail, a read-only explanation.

Round 5: an **App lock** sheet, opened only from the Settings row (lock offer text, Turn on, Not now; never shown at the end of the day). A secondary button that carries a warning as its second line (Book found, "Start a new book on this phone") is a rounded box (radius 24), not a pill, and the report figure cell (section 15) is never narrower than its figure, so at large text it takes its own row instead of overflowing.

| State | Behaviour |
|---|---|
| Default | Open with title |
| Pressed | Controls inside use their own states |
| Disabled | A primary inside is disabled with a reason line |
| Empty | Picker with no people: "No customers yet" plus "Add a customer" |
| Loading | Skeleton rows |
| Error | Calm banner inside |
| Offline | Same; adding a person saves locally |
| Read-only | Sheet shows information with a single Close |

## 13. Switch and consent rows

Track pill, ON `brand` with thumb tick, OFF `surfaceRaised` with `edge` rim and thumb dash, and the **words On and Off** beside it. Each switch label appears **once** (F18, D-17: the heading and the switch's own label are not both printed). Consent switches default **Off**; the primary is "Continue" and is enabled whether the optional switch is On or Off; withdrawal is the same single tap.

| State | Behaviour |
|---|---|
| Default | Off |
| Pressed | Ripple |
| Disabled | With a reason |
| Empty, loading, error | n/a |
| Offline | Local setting; the change is queued if it must reach the server, and the row says so |
| Read-only | `lock` with the reason |

## 14. Text-size picker and language picker

Three options Normal, Large, Extra large, with a preview card that renders a real `Money` and a label at the chosen step. Language: a card per language written **in its own script** (English, हिन्दी, ଓଡ଼ିଆ), reachable from Settings **and** from the first-run screen. Whichever the user picks on first run is asked once (F17: language is not asked a second time in shop setup). Extra large and the Indic faces must pass the TOKENS.md 4.3 acceptance test.

## 15. Period selector and report figure (Reports, F13)

A segmented control (This week, This month, Last month, Pick dates) at the top of Reports; every figure carries its own period label, for example "Sales, closed days 1 to 20 Nov" and a separate "Today, not closed yet" line. "Estimated profit" always carries a "How is this worked out?" link that opens a sheet: "Sales you recorded, minus expenses and purchases you recorded, on a cash basis. Money you took out is not counted here." A figure is shown only for the stated period; if the period holds no closed day it says "No closed days in this period."

| State | Behaviour |
|---|---|
| Default | Period named in the header and on every figure |
| Pressed | Ripple |
| Disabled | A period before the first entry is disabled with the reason "Your book starts on {date}" |
| Empty | "No closed days in this period. Close a day to see figures." |
| Loading | Skeleton rows |
| Error | Calm banner |
| Offline | Works; figures are derived on the phone |
| Read-only | Reports are always read-only |

## 16. Plan card (Free and Premium, honest)

Two cards. **Free, always**: entering sales and money, the cash check, day close, UPI confirmation, corrections, parties and udhar, export for your accountant, access to your data, erasing your data. These are listed as **never behind a payment**, and the screen says so in a sentence. **Premium** (items per sale, item reports, forecasts shown as estimates, comparisons, one dashboard) with the price **Rs 99 a month or Rs 799 a year, GST included** (R5; the price is a judgement not yet tested with real shops, and the card says "Buying is not open yet" until the payment set-up exists). Every Premium forecast or observation is labelled "estimate" or "to review", never an instruction, and says it is only as complete as what was entered. A 14-day Premium preview needs no payment details (R5). On lapse, Premium screens become read-only and nothing is deleted.

Close, export, correct and erase are never paywalled and never show a lock or an upgrade prompt.

| State | Behaviour |
|---|---|
| Default | Both cards, Free marked "You have this" |
| Pressed | Ripple |
| Disabled | "Buy Premium" disabled with "Buying is not open yet" |
| Empty | n/a |
| Loading | Skeleton |
| Error | Calm banner |
| Offline | Plan shown from the last known state with "as of {time}" |
| Read-only | Lapsed Premium: Premium screens readable, labelled "Premium ended on {date}. Your data is kept." |

## 17. Splash and first-run call to action

A full-screen teal splash with the word SWAFTO, one line of what the app does, and a **visible primary button "Start"** (white button with `brand` label, T14 pair). Tapping anywhere also works; the button states the action (D-13). States: default, pressed, offline (no change: the splash needs no network, J12), others n/a.

## 18. Toast

Short confirmation line at the bottom, `surface` with `edge` rim, icon and words, polite live region, stays long enough to read; never the only record. Wording says where the entry is: "Saved on this phone." The previous toast is cleared whenever the mode or purpose changes (D-10 class).

## 20. Iteration 2 amendments (2026-11-21, after the first Phase 4 gate)

These supersede the earlier text where they conflict.

1. **Hero (section 4) is compact.** One line: "In the box now" and the figure. Below it one line: last cash check in words with the direction icon ("Short by ₹150", "Over by ₹150", "It matches", with "book changed since" when entries changed after the count) and a Details button that opens the breakdown in a sheet. While a count is open the hero reads "count first" with a Count the cash button; no figure, breakdown or last check is shown (O-1 decided). The last check is stored with the book figure at the time of the count; it is never a bare signed number.
2. **Action tile (section 3) is compact.** Icon without a disc, label at the body floor with Indic leading, two columns at every language and text size, six tiles above the fold at 1.0, and above the hero at 2.0. Tile labels are short ("Pay supplier" for the tile; the screen title can be longer).
3. **Sync chip (section 2) uses short chip wording and a full sentence in the sheet.** Chip: "On the server · {time}", "Sending {n} now", "{n} on this phone only", "{n} not sent", "{n} not accepted", "Nothing sent yet" (clock icon). **Not accepted** (the server refused, for example a closed business day) is the red tint with the alert icon; its sheet lists the stuck entries, says plainly "The server did not accept these entries: that business day is already closed" and offers the one thing to do, "Post a correction in your current business day". Times in the failed state read "Next try in 5 minutes", translated, never "+5 min".
4. **Entry screens (section 8).** Header is back and title only; the saved line and a Cancel this entry button live in the footer above Add; Add carries its disabled reason as a second line; person and mode are cleared after every save; no mode is preselected on Sale, Collect, Pay supplier or Expense; Money you took shows a one-line note with Why?.
5. **Setup.** The business-day row shows the actual start and end ("Business day: midnight to midnight") with a working Change control (a sheet with Starts and Ends); the default midnight to midnight is O-2 and awaits confirmation.
6. **Figures.** Estimated profit carries its basis on the face of the screen: "Sales (including udhar) minus expenses. Money you took is not counted." Reports show today's open-day card only while today is open. Dates, months, "Premium · read only" and times are translated in Odia and Hindi; amounts use the rupee sign everywhere, never "Rs".

## 19. Icon

Lucide subset in the `SwaftoIcons` font; decorative and hidden from assistive tech; sizes from `icon.*`; never the sole carrier of meaning. The Expense tile uses the rupee-receipt glyph, not a dollar (lead observation). New glyph needs checked in the subset before use: `out` and `in` exist (V2 icon list); a "handshake" or similar is **not** used. Any new glyph is a build task (re-cut the subset by name, keep ISC and Feather MIT notices).

## 21. Round 7 note

The Today tile that was "Pay supplier" is now **Supplier** (section 3 and 20 still describe six tiles; the label is the only change). It opens a picker, then a screen that leads with what you owe that supplier and offers **Bought** and **Paid**. Day detail rows of a closed day are buttons that offer Post a correction; the Ledger has two headed lists (customers, suppliers); a money-out figure may be followed by one muted line naming its parts. See `design/proposals/RENDERING-FIXES.md`, Round 7.
