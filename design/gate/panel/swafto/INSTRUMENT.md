# SWAFTO panel instrument (synthetic customer panel) — canonical copy

Canonical from round 6. Round 5's copy is `design/gate/round5/PANEL-INSTRUMENT.md` (sections 1-6 there are the base).
Any change to persona files, model, brief template, CORE list, SUS items/scoring or anchor = "instrument changed".

## 1. Personas (user-level `~/.claude/agents/`), sha256 first 16 — re-checked 2026-11-27, all unchanged from round 5

| Persona agent | sha256/16 | Model (r1-4 / r5 / r6) | Lang | Scale | Role |
|---|---|---|---|---|---|
| persona-kirana-shop-owner | a1cca0baf864affe | sonnet / haiku / **sonnet** | od | 1.0 | target; anchor |
| persona-retail-store-manager | a9fe6c917dec4130 | sonnet / haiku / **sonnet** | en | 1.0 | target; anchor |
| persona-first-time-smartphone-user | 8160dcea251031cc | sonnet / haiku / **sonnet** | od | 1.0 | target |
| persona-retiree-pensioner | 7ec40499e3849199 | sonnet / haiku / **sonnet** | hi | 2.0 | target |
| persona-homemaker | dabd1cc0d66dc663 | sonnet / haiku / **sonnet** | hi | 1.0 | target |
| persona-person-with-disability | 5bc05811ef2cbdf3 | sonnet / haiku / **sonnet** | en | 2.0 | target (low vision) |
| persona-salon-beautician | a206e280cb5e5158 | sonnet / haiku / **sonnet** | en | 1.0 | target (parlour) |
| persona-chartered-accountant | 84f922740da7f1d0 | sonnet / haiku / **sonnet** | en | 1.0 | stretch |
| persona-gig-delivery-worker | 6488ee1524115137 | sonnet / haiku / **sonnet** | en | 1.0 | stretch |

From round 6 the model is pinned to **sonnet** on every spawn (PLAN.md decision 20).

## 2. Shot sets — `lists-r6.mjs` (round 6 on)
- CORE: round 5's 59 ids. One forced rename: `J9-07-today-after-correction` -> `J9-08-correction-confirm` (same state,
  renumbered by the designer). X captures re-made on the current prototype by `capture-r6.mjs` (round-5 taps + X06).
- EXTENSION: round 5's 14 (NAV-16 slug renamed) + new screens (J8-18..21, J9-07 preview, X06, NAV-17, NAV-18, X03 part 3).
- BASELINE (new in r6, for "beats baseline" only): three old-app shots per language/scale from `design/audit/screens/`.

## 3. Brief template — `round6/BRIEF.md` (r5 template + J13/J14 on CORE+EXT + baseline screens shown)
## 4. SUS — unchanged: `sus.mjs`.
## 5. Anchor — unchanged: `ANCHOR-BRIEF.md`, same 2 personas, same 3 screens each.
## 6. Counting rules — unchanged (round-5 copy section 6).

## Change log
- r6 (2026-11-27): model haiku -> sonnet (decision 20); baseline screens shown for criterion 4; J13/J14 added
  (judged on CORE+EXT); J9-07 -> J9-08 rename. **Instrument changed against round 5**: SUS and anchor not like-for-like.
- r7 (2026-11-28): **CORE changed vs r6: J6 not like-for-like.** The design renamed the J6 ids (the "Pay supplier" tile
  became the "Supplier" tile flow: picker, "You owe ... first", Bought / Paid). This is a forced change; the journey task
  (pay a supplier Rs 300 cash, record a Rs 150 expense) is the same. Brief changed: facts 3-5 and section C (N10, N11,
  N12). Everything else unchanged: same 9 personas and 2 anchors (sha256 not re-checked this round), model sonnet pinned,
  `lists-r7.mjs` / `capture-r7.mjs`, `sus.mjs`, anchor brief. SUS and anchor remain comparable with r6 except for J6-driven
  answers; say so.
