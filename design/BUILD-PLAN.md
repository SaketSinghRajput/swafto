# Phase 5 build plan (condensed, CTO, 2026-11-28)

Source: Plan agent report, 2026-11-28 (grep-level gap inventory). Before changing a screen, each package first diffs it against the matching prototype shots.
Spec: `design/VERIFIED-DESIGN.md`, `design/proposals/prototype.html`, `design/proposals/shots/`, `RENDERING-FIXES.md` (rounds 5-7b), `design/gate/PHASE4-PANEL-ROUND7.md` §4 and `SHARKS-ROUND7.md` (the S3s carried into the build).

## Decisions taken (CTO defaults; Saket asked for autonomy; each is reversible)
- **Business day.** Already built additively: `dates.ts` `businessDate`/`dayHasEnded`, `days.starts_at` default '00:00', API `shopToday`, Settings S2. No `day_id` migration: the existing key keeps its meaning. A change of start time governs days opened afterwards. The default is midnight, asked at setup with a "Change" link.
- **The vector corpus** (`vectors.json`) and `BENCHMARKS.md` stay byte-identical. New boundary cases go in spec files only.
- **CLAUDE.md, ADR-004 and BUILD_LOG** are not edited by agents. The stale "breaking" wording is left for Saket (BUILD_LOG is append-only; a new entry may record it).
- **O-10.** A correction posts on the next open business day, and the preview says so (J9-07, NAV-20).
- **O-5 "reductions"** (a correction that lowers an entry): no verified design exists, so it is **not built** and is logged as open. Corrections stay add-only as verified.
- **D-4 restore: BUILT** (it is in Saket's build list). It covers the session's `shopOf()` shop only, behind a threat model, with security review before merge.
- **H6 and H13** stay open and are never marked done.

## Packages (shared choke points: `i18n/strings.ts` and `screens/registry.tsx`; packages append keyed blocks, and WP-Z merges)
| WP | Scope | Main files (apps/mobile/src unless noted) | After | Owner |
|---|---|---|---|---|
| A | D-1 integration + wiring (in progress) | host.tsx, autosync.tsx, platform/Root.tsx | — | worker |
| B | Business-day proof: boundary tests (00:30 sale, start changed mid-day, sqlite/pg twins, sync of a day with starts_at ≠ 00:00, API reads 00:00-05:30 IST); fix any gap with a failing test first | packages/formula-engine/test, packages/schema/test, apps/api/test, the sync push path, read/routes.ts | — | backend-engineer |
| D4 | Restore: a server pull for the session shop + client restore into the store; threat model | apps/api/src/sync/*, net/client.ts, store/sqlite.ts | — | backend-engineer + security review |
| S0 | Foundations: naming/copy tokens, the shared "saved line" builder (J6-04, J8-21, N31), the sync wording set | i18n/strings.ts, components/Banner.tsx, components/States.tsx | — | screen-designer |
| S1 | First run: language-first splash, one consent, Book found (J1-07), Get help (J1-08), setup + business-day sheet | A1-A8, X0, X1, authParts.tsx, new A9/A10 | S0 | screen-designer |
| S2 | Today + entries: six tiles, no preselected mode (O-3), hero masking (O-1), Yesterday link, the Supplier tile and flow (J6-01..07, owed-aware copy from `duesByAge`), Money you took | T1-T3, T7-T10, entryRoutes.ts, P1, P3, PartyPicker.tsx, ItemCards.tsx | S0 | screen-designer |
| S3 | Day close: blind count, J8-12 read-only difference above the field (never prefilled), reasons, Details, Money out parts, J8-06 | T5, T6, T11-T14, T19, DayParts.tsx, DayFacts.tsx | S0 | screen-designer |
| S4 | Reports: period picker, Past days, Day detail, profit bridge, Ledger suppliers (NAV-19), closed-day corrections (NAV-20/21), preview "posted on" line + payable before/after (N32) | R1, BasicReports.tsx, ReportParts.tsx, T16, app/session.tsx, P1 | S2 | screen-designer + backend if an endpoint is needed |
| S5 | Settings/plan: offers out of Day closed (decision 18), app-lock sheet, Plan | S1, S3, S10, M1, X4 | S0 | screen-designer |
| Z | Integration: registry/strings merge, tasks.data, check:all, vitest, prove:verifiers if a check changed, sheet + shots | — | all | worker |

Every package: a test that fails first, code-simplicity-gatekeeper review, `check:design`, `check:layout` (od/hi 2.0), and vitest. Money goes only through `money.ts`; D1/D2/D7; `shopOf()`; no inference in entry.
Git: worktrees here start from an old commit (a975f1f). **Every worktree package first runs `git merge productionize`** and commits on its own branch; WP-Z merges in the order S0, B, D4, S1, S3, S5, S2, S4.

## Token rule for every package (added 2026-11-28)
Never read a full `check:all`, `vitest` or build log. Send it to a file and use the exit code as the truth: `npm run check:all > /tmp/ca.log 2>&1; echo exit=$?`. On exit 0, read `tail -5` only. On a failure, digest the log on the local model (`python ~/.claude/agenthq/local_llm.py --file /tmp/ca.log --task "List every failing check or test: name and first error line"`), then confirm each named failure with grep before acting.
Local models are not used for code that ships, security or screenshot judgement (4B accuracy; it cannot read Odia).

## Common brief for every screen package (S1-S5)
1. Git: start with `git merge productionize 2>/dev/null` (S0, D-1, B and D4 are merged there). If the worktree has no node_modules, make a junction to the main checkout's (untracked). Commit on your branch, NO co-author trailer, no push.
2. Read: CLAUDE.md, this file (your row, Decisions taken, the token rule), design/VERIFIED-DESIGN.md (including the S3s carried into the build), and your procedure files .claude/agents/screen-designer.md and .claude/skills/swafto-screen-design/SKILL.md.
3. Spec = the prototype + its shots. For each screen in scope, diff the current app screen against the matching `design/proposals/shots/<id>-en-s1.png` (and od-s1, hi-s2), then make the app match. Figures always come from the engine; never hard-code them.
4. Strings: append ONLY inside your `<<Sn BEGIN/END>>` block in apps/mobile/src/i18n/strings.ts. Reuse the S0 keys, `savedLine()`/`<SavedLine>`, `syncWords()`/`SyncBanner`. Hindi/Odia are DRAFT (H13).
5. registry.tsx: add your screens' registry cases (each screen at en/od/hi and scale 1.0/2.0) so check:layout measures them.
6. Tests fail first (show it). Run, all to log files with exit codes: the vitest for apps/mobile, typecheck, check:design, check:layout, check:money, and then `npx vitest run --exclude ".claude/**"`.
7. A code-simplicity-gatekeeper pass before commit: spawn it on your diff, apply what it rightly finds, and say what you rejected and why.
8. Report under 200 words: the screens done (id → file), what did not match and why, tests with fail-first evidence, exit codes/counts, branch + commit, anything deferred.
