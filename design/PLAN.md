# Autonomous redesign → verify → build → test-deploy (started 2026-11-20)

Owner: CTO. Design phases: CPO team. Gates: synthetic customer panel + synthetic shark panel.
Mandate: Saket's /hq brief of 2026-11-20 (autonomous; test/staging only; never production, never local).

## Decisions taken by the CTO at start (and why)
1. **Design candidate = Mitra (M1/M2, approved by Saket 2026-11-18), refined by the gates.** Not a fresh direction: discarding an approved direction is not the brief's intent.
2. **Test env = new and separate, `Environment=test`.** `api.rohinova.com` is the beta server for shopkeeper sessions; nothing in this run touches it.
3. **Public repo:** pushes follow STATE.md "Repo / GitHub": clean single-commit snapshots via `git commit-tree` minus the exclusion list; no local history; no co-author trailers. Remote branches: `redesign-autonomous` (feature) and `test`.
4. **Synthetic scores:** panel SUS / task success / shark verdicts are role-played estimates, labelled "synthetic" wherever they appear. Never presented as measured. `BENCHMARKS.md` is untouched.
5. **One heavy job at a time** (emulator, Gradle, check:all, prove:verifiers): the machine runs out of memory otherwise.

6. **Hindi font (Phase 2 finding, CTO-verified 2026-11-20):** the shipped `AnekOdia-*.ttf` cmaps hold 90 Odia and 2 Devanagari code points, so Hindi renders in whatever font the handset has. Phase 3 adds **Anek Devanagari** (same family, OFL; licence to be confirmed from its own repo before bundling) as static Regular/Medium/Bold, subject to `check:font`, `check:licences` and `check:layout`.
7. **No third-party component kit** (LIBRARY.md §2): components stay in-house so `check:design` keeps seeing every token.
8. **Touch target floor: the registry value** (LIBRARY.md §5); no target below it.

9. **Saket, 2026-11-21: no AWS test environment.** The "test server" is local (dev API + local Postgres + emulator); the APK goes to S3 by the CTO from the local CLI (profile `saftwo`), not from CI. `infra/terraform/test/` stays written and unapplied. This supersedes "never local" in the original brief for the test server only; production stays untouched.
10. **Public snapshots are redacted:** AWS account ID, instance ID and Elastic IP are replaced with placeholders in the pushed copy of `docs/infra/HOSTING.md`, `docs/runbooks/deploy.md` and `tools/swafto-invite.mjs`. Local files are unchanged.

11. **Open design decisions from FLOW.md §14, settled by the CTO under the autonomy brief (2026-11-21). Each is reversible and to be validated with real shopkeepers:**
    - O-1 **Yes**: the Today hero total is masked while a cash count is open, so the count is blind everywhere.
    - O-2 **Asked at setup**, shown plainly with a "Change" link. The default is midnight to midnight until Saket names a better one. The day_id model change (decision 1 of 2026-10-22) is a build task, not a design task.
    - O-3 **Yes**: Sale has no preselected mode; one extra tap. This stops UPI being booked as cash (D2 integrity beats one tap).
    - O-4 **No silent advance**: a payment to a supplier owed nothing is saved, and its confirmation says "recorded as an advance" with "Cancel this entry". No question is asked first.
    - O-5 and O-6 are engine/product questions, not design: they go to Phase 5 investigation (correction on a closed day under D1/D7; restore on a new phone, D-4).
    - O-7 (H13 native review) stays open and human-owned. Nothing is marked reviewed.

12. **Odia digits (iteration 2 finding, 2026-11-21): a script property, not a font bug.** The Odia digit two (U+0B68, ୨) is drawn much like a Latin nine in Anek Odia and in every alternative tried (Noto Sans, Hind, Mukta), and the shipped app has the same shape, so "₹99" in Latin digits may be read as "₹22" by an Odia reader. Synthetic personas cannot settle a glyph-reading question, so it is **outside the Phase 4 gate** and goes to the humans: Saket decides between Latin digits (status quo) and Odia numerals in Odia mode, after a native-reader test (H13 + the five-shopkeeper sessions). The status quo stays until then.

13. **Gate iteration 2 → 3 decisions (CTO, 2026-11-21, reversible):** the counted difference carries into the close and needs one reason from the fixed adjustment list. A refused entry states its money effect and offers "Record it on today" as a new entry. "Estimated profit" is renamed to its basis. The Today book-cash figure is hidden by default behind "Show", and hidden once a count starts until it is saved. Recounts are kept, and the last one before close is marked "Used for the close". The UPI line is an observation, not an instruction. The Premium preview shows a derived figure from the shop's closed days, sits before the app-lock offer and matches the Plan page. The "Book found" restore screen is designed.

14. **Iteration 4 (2026-11-21):** the FIRST saved count is the one used for the close; recounts are recorded beside it (reverses that part of decision 13, because a recount after the book figure is shown is not blind). Saket asked to see past activity, so Reports gains a Past days list, a read-only Day detail and a period picker. The round's rule is to simplify: synthetic SUS fell 69.4 → 62.5 in iteration 3 as content grew.

15. **Saket, 2026-11-21: no iteration cap on the design gate.** Iterate until the gate passes (synthetic SUS ≥ 80 and the other criteria); the 80 itself is unchanged. **Plateau rule:** if mean synthetic SUS fails to improve by more than 2 points over the best so far for 2 consecutive rounds, stop iterating blind and (a) run cited internet research on what drives usability for low-literacy, low-end-Android money apps (and audit the gate method itself), and (b) run the `/evolve` loop (skill-curator) to upgrade the designer, panel and shark agents and skills from this run's learnings. Then resume. Saket can stop the loop at any time. Anti-gaming guards stay: the same 9 personas and 8 sharks, every claim checked against a screenshot, and the scores always labelled synthetic.

16. **Saket, 2026-11-21: agent upgrade after round 4.** When design round 4 completes, run deep, cited internet research and `/evolve` to upgrade the agent company. **Tier 1 first:** the agents and skills used in this run (product-designer, customer-panel-lead, managing-partner, mobile-realworld-tester, worker-sonnet, devops-sre-engineer, the 9 persona agents, the 8 shark agents, and their skills). **Tier 2:** all other agents and skills, in parallel batches by department, running alongside the design rounds until the UI reaches 80. The files are user-level (`~/.claude/agents`: 345 files; `~/.claude/skills`: 294 files), so a timestamped backup is taken before any edit, and every changed file is checked by an independent verifier. Round 5 onward uses the upgraded Tier 1 agents.

17. **Saket, 2026-11-21: the design gate becomes an evidence gate; the real SUS stays the bar.** Found by the Tier-1 research and verified by the CTO: in iteration 3 the 9 personas gave 90 SUS answers and none was a 5. They answer 4 on positive items and 2 on negative ones, which scores 75, so the synthetic SUS cannot meaningfully reach 80. **New Phase 4 gate:** zero design S1/S2; predicted task success ≥ 95% (yes + with difficulty, with done-without-difficulty also reported); WCAG AA palette; a majority of the panel saying it beats the baseline. Synthetic SUS is a trend only, never a pass criterion. **SUS ≥ 80 is measured with ≥ 5 real shopkeepers before launch** (the five-shopkeeper sessions). The shark panel is advisory. This supersedes the SUS clause of decision 15; the plateau rule now applies to the S2 count and task success.

18. **Round 5 (2026-11-21, after the Tier-1 upgrade).**
    - **Real calculation:** the prototype computes every money figure with the real `packages/formula-engine` (bundled), never hand arithmetic.
    - **One story:** every render comes from ONE seeded synthetic shop.
    - **No end-of-day offers (swafto-screen-design §5):** the Premium and app-lock offers leave Day closed. Premium lives on the Plan page and in Reports; app lock is offered in Settings.
    - **Recount:** no recount after the book figure is revealed. Before Save the count is freely editable; after Save a difference is explained with a reason from the fixed list.
    - **"Get help to restore":** this screen is designed.

19. **Round 5b (CTO, 2026-11-21):**
    - **Profit:** "Estimated profit" shows the engine's `profitAfterCashDifference` everywhere. Explaining a shortfall changes the reason line, never the figure.
    - **Closed days:** no Undo on a closed day, only "Post a correction" (the engine's buildCorrection, a new entry posted on today).
    - **Purchases:** entered through the day-close list, with no Buy tile.
    - **Consistency check:** narrowing it to pass is rejected (CLAUDE.md: never weaken a check). The "Left unexplained" rule covers every case, zero included, with its own planted defect.
    - **Clock:** the sync chip's time comes from the story clock (ADR-012: "today" is passed in).

20. **Gate instrument pinning (CTO, 2026-11-21):** in round 5 the shark agents ran on their defined model (haiku), while earlier rounds' leads overrode them to sonnet, so shark scores are not comparable across rounds. From now on every gate brief pins the persona and shark model explicitly (sonnet, as in rounds 1-4), and a round that changes it is labelled as not comparable.

21. **Round 5 gate (2026-11-21): 3 of 4 criteria PASS** (task success 108/108, done without difficulty 72.2%, the best so far; WCAG AA 152/152; 8/9 prefer it). The 2 remaining S2s are G7 (no purchase entry, so the profit gap is explained only in prose) and N9 (a correction shows no resulting total and has no confirm step). Round 6 adds a purchase entry through the day-close list, a profit bridge the user can add up on screen, and a correction preview with a confirm step. Panel working files now live in design/gate/panel/ (moved from a stray repo-root folder).

22. **Round 7 decisions (CTO, 2026-11-27, reversible; replaces the "no purchase tile" part of decision 19, based on the round-6 evidence):**
    - **Supplier tile:** "Pay supplier" becomes a "Supplier" tile with two choices, Bought (a purchase: cash, UPI or on credit) and Paid (a payment), and shows what is owed to that supplier before the choice. Today keeps six tiles; the day-close list keeps its Purchases row too.
    - **Payment copy follows what is owed:** a payment up to the amount owed "settles ₹X of the ₹Y you owe"; only the part above it is an advance.
    - **Supplier dues:** the Ledger shows suppliers and what you owe them, beside customers.
    - **Correcting closed days:** any closed day's entry can be corrected from Day detail through the same preview and confirm flow. It posts a new entry and the closed day stays frozen (D1/D7).
    - **Money out:** names its parts, so it reconciles with the profit bridge.
23. **Two-stage gate (Saket, 2026-11-28), from round 7.** Stage 1 is a free local pre-screen: `design/gate/prescreen/prescreen.py` runs the same personas and sharks, brief and screens on Ollama qwen3.5:4b. A finding goes forward only if its quote matches prototype text, it is not an out-of-scope item (brief facts 9-10), and the panel lead confirms it on the PNG. Stage 2 is the Sonnet gate (decision 20), which runs only when stage 1 leaves no confirmed S1/S2. The 4B model verified 0 of 15 Odia quotes in the bake-off, so the Odia and Hindi personas are pre-screened only by the Sonnet gate. A pre-screen result is never reported as a gate result or a SUS score. Reason: rounds 1-6 all failed, and Saket asked for much lower Claude token use. The saving is measured from round 7 on; no earlier round recorded tokens, so no saving is claimed.

## Phases and gates
| # | Phase | Owner | Gate |
|---|---|---|---|
| 0 | Emulator + CI APK job (v1.<run>) + S3 upload (OIDC) | devops-sre-engineer | CI green; APK in S3, or the blocker logged |
| 1 | Audit current app on device, baseline | mobile-realworld-tester, customer-panel-lead, managing-partner | design/audit/UX-REPORT.md |
| 2 | Design library (vetted, licensed) | product-designer | design/LIBRARY.md |
| 3 | Design: tokens, components, flow, clickable prototype | product-designer, ux-designer | design/proposals/ |
| 4 | Verify design (≤5 iterations) | panel + sharks | synthetic SUS ≥ 80, no S1/S2, WCAG AA, beats baseline → VERIFIED-DESIGN.md |
| 5 | Build + device test (≤5 loops) | screen-designer, code-simplicity-gatekeeper, qa | synthetic SUS ≥ 80, task success ≥ 95%, 0 S1/S2, AA, CI green, check:all + vitest |
| 6 | `test` branch + Terraform test env + smoke | devops-sre-engineer | URL + APK link in FINAL-REPORT.md, or the blocker logged |

Blockers: design/BLOCKERS.md. Final: design/FINAL-REPORT.md.
