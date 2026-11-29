# STATE — productionize (resume point)

Branch `productionize`. Last commit: wave 1 (audit). Plan: docs/audit/PLAN.md · Log: RUNLOG.md · Findings: docs/audit/REPORT.md

## Environment for every command (Git Bash)
`. "C:/Users/user/AppData/Local/Temp/claude/5ffa23da51200cce/77fbafc9-5e28-4b05-919b-e234edfe3cfb/scratchpad/env.sh"`
Sets Node 24.22.3 and a session-scoped git safe.directory, then cd's to the repo. If the scratchpad has been cleared: re-download Node 24 from nodejs.org and check its SHASUMS, or use nvm.
Phone: `adb -s 10BE6H031T000BN` (I2219, Android 16). Its high-contrast-text setting is ON; that is a user setting, leave it.
Postgres: NOT available (no WSL for Docker; starting a local server was refused by the permission policy). DB specs skip locally.

## Where we are (updated 2026-11-18, end of M3)
- Waves 1-4 DONE (gates PASS). Wave 5 device QA: round 1 + fixes + usability + redesign v1 DONE (verifier PASS).
- CPO redesign: M1 (direction C "Mitra") and M2 (219 flows) approved by Saket. **M3 built and committed (908b7dc)**; the M3 APK is installed on the phone and launches cleanly (docs/ui/after/20-m3-today.png).
- CTO-verified on M3: `npx vitest run` with DATABASE_URL gives 153 files, 4708/4708 passed. NOT yet CTO-verified: `check:all` (killed for low memory; the agent reported exit 0) and `prove:verifiers` (agent-reported 30 ok).

## NEXT on resume, in order, ONE heavy job at a time (the machine runs out of memory when several run together)
1. `DATABASE_URL=postgres://postgres:postgres@localhost:55432/swafto_test npm run check:all`, alone.
2. Restart the dev API: `node tools/dev-server.mjs`, then `adb -s 10BE6H031T000BN reverse tcp:8787 tcp:8787`. If Postgres is gone: `node tools/pg-up.mjs`.
3. Device round 2 on Mitra (mobile-realworld-tester): normalise the test book's date (it is 19 Nov while the phone is 18 Nov), time the core tasks against the targets, and take before/after shots en/od at 1.0/2.0.
4. M3 follow-up fixes: status-bar colour to match the teal header; "Advance" → "Advance from customers"; FlatList list slot; "More" sheet wiring; v2 pass on onboarding/reports/error; contact-sheet shots.
5. M4: the research build (moderator reset, "Demo Kirana" seed, offline test sign-in, inert share), then Saket's 5-8 shopkeeper sessions (gift; screen + voice with GC review; non-founder moderator).
6. Wave 6 launch readiness. AWS: Saket follows https://claude.ai/artifact/UihQLa5RduXVvFBxtnNjWE Phase A, then says "AWS is signed in, profile swafto".

## Open decisions for Saket
- Git history: `R1-DV-06-2359.png` (owner's Amazon screen) is in local unpushed history (5a028d2). Rewrite before any push, or accept.
- GC review: voice recording consent/retention; C-07, C-10, C-22; the consent form in the research kit.
- H14 steps 6-7 (release keystore) before any Play release. H22 after RDS.

## Waiting on Saket
1. Enable a local Postgres (install WSL for Docker Desktop, or allow a portable Postgres) so the DB-level fixes can be verified.
2. Production API domain (C-16); SMS/DLT provider (C-04); HA spend, est. +$48/mo (C-13).
3. GC review: C-07, C-10, C-22, SEC-105, F-27.
4. Optional: `git config --global --add safe.directory "D:/SWAFTO/code base"`.

## Repo / GitHub (2026-11-18)
- Remote `SaketSinghRajput/swafto` is PUBLIC (Saket's choice for now). Push ONLY clean snapshots built from `productionize` minus the exclusion list (co-founder PDF, chat.md, design zip, qa evidence + PRIVACY-SWEEP, docs/audit/findings, docs/audit/REPORT.md, RUNLOG.md, STATE.md, infra/PHASE-C-LOG.md), as ONE commit on the current remote `productionize` tip via `git commit-tree`, never via a worktree checkout. Never push local history. Local branch `public-snapshot` = what is on remote `productionize`.
- **Commits: no Co-Authored-By / Claude-Session trailers** (Saket's instruction).
- AWS deploy role: `swafto-github-deploy` (OIDC, main only). Repo variable `AWS_DEPLOY_ROLE_ARN` still to be set by Saket.
