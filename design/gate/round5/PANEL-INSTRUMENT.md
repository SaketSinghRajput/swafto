# SWAFTO panel instrument (synthetic customer panel)

Written 2026-11-21 for Phase 4 round 5 (first round with an instrument file). Reuse unchanged every round. Any change
to sections 1 to 6 means "instrument changed" at the top of that round's report, and that round's SUS is not compared
with earlier rounds as like-for-like.

**Round 5 is itself an instrument change against rounds 1 to 4:** upgraded persona agents and skills (PLAN.md decision
16), a new brief format with quotes required, a CORE/EXTENSION split, and a 59-file CORE list (round 4: 76 to 80
mixed files). The SUS trend across rounds 1 to 5 is therefore shown, but not as like-for-like.

## 1. Personas (user-level agent files, `~/.claude/agents/`), model, language, scale

| Persona agent | sha256 (first 16) | Model | Lang | Scale | Role in panel |
|---|---|---|---|---|---|
| persona-kirana-shop-owner | a1cca0baf864affe | haiku | od | 1.0 | target; anchor |
| persona-retail-store-manager | a9fe6c917dec4130 | haiku | en | 1.0 | target; anchor |
| persona-first-time-smartphone-user | 8160dcea251031cc | haiku | od | 1.0 | target |
| persona-retiree-pensioner | 7ec40499e3849199 | haiku | hi | 2.0 | target |
| persona-homemaker | dabd1cc0d66dc663 | haiku | hi | 1.0 | target |
| persona-person-with-disability | 5bc05811ef2cbdf3 | haiku | en | 2.0 | target (low vision) |
| persona-salon-beautician | a206e280cb5e5158 | haiku | en | 1.0 | target (parlour retailer) |
| persona-chartered-accountant | 84f922740da7f1d0 | haiku | en | 1.0 | stretch |
| persona-gig-delivery-worker | 6488ee1524115137 | haiku | en | 1.0 | stretch |

## 2. Shot sets

- **CORE** (59 per persona; journeys, first taps and SUS): defined in `panel/swafto/lists-r5.mjs` (`CORE`). Repo shots
  from `design/proposals/shots/` (falls back to `-s1` where no `-s2` exists) plus lead captures X01b, X01c (expense),
  X02a, X02b (J10 after the switch), X03 part1, part2 (Wed 18 Nov detail), made by `panel/swafto/capture-r5.mjs`.
- **EXTENSION** (14; friction and severity only): `EXT` in the same file.
- Lists per round: `panel/swafto/<round>/lists/core-<lang>-s<scale>.md` and `ext-...`.
- A screen added to the design goes to EXTENSION first; it enters CORE only by an instrument change.

## 3. Brief template

`panel/swafto/round5/BRIEF.md` sections "What you judge", "Journeys", "Baseline" and the return structure are the
template. Per round only the lead-checked facts and the list of open issues change.

## 4. SUS items and scoring

Standard ten SUS statements, wording as in the brief section D. Scoring: `node panel/swafto/sus.mjs "name:a1..a10" ...`
(odd items answer-1, even items 5-answer, sum x 2.5). Report mean, median, range, and the count of 1s and 5s. Never
ask personas to use the scale ends. Synthetic SUS is a trend only, never a gate (PLAN.md decision 17).

## 5. Anchor (drift check)

Every round, kirana owner (od) and store manager (en) re-rate three baseline screens with `panel/swafto/ANCHOR-BRIEF.md`:
- od: `design/audit/screens/J1b-09-today-od.png`, `J2-03-sale-saved-od.png`, `J8-01-dayclose-top-od.png`
- en: `design/audit/screens/F1.0-01-today-top-en.png`, `J2-03-sale-saved-en.png`, `J8-01-dayclose-top-en.png`
Compared with their Phase 1 baseline SUS (kirana 32.5, manager 57.5; `design/audit/PANEL-BASELINE.md`). The Phase 1
baseline used 158 screens and a different brief, so round 5 sets the anchor's own reference value; drift is judged
from round 6 on against round 5's anchor, and against Phase 1 only as a rough check.

## 6. Counting rules

- A journey not judged, or judged only in part, counts as "with difficulty" (D), never "yes".
- First tap right only if the persona names the correct control.
- An S2 is a Nielsen 3 or 4 raised by at least two personas AND confirmed by the lead on an opened PNG or in source.
  A single-persona 3 confirmed by the lead is listed as "S2 candidate" and decided by the lead with the evidence shown.
- Claims about screens the lead did not open: "unverified, not counted".
