# Verifier report - Wave 4 (bd3e111..52470df)

Verdict: PASS WITH FIXES. Claims 1-5 confirmed. Claim 6 partly unreproducible (two coverage numbers).

1. No weakening: CONFIRMED. All edits to pre-existing specs are equivalent or stricter (migration-list rename, rotated-token storage in billing.spec, push-roundtrips adds a no-defer assertion, repo-equivalence seed renames, sync-postgres parked/pending split and non-infra injected error because isInfraError already 503s "connection terminated"). config.spec and refresh-gen.spec are additive/new. BENCHMARKS.md and docs/spec: zero diff.
   Soft spot: rls-wiring race test accepts gens [1,2]; a non-atomic CAS would give [1,1] and still fail, so it is not loosened, but "exactly one wins" is not what it asserts.
2. Fails-without-fix (worktree plants): CONFIRMED on all 8. See the reply for details.
3. Coverage: CONFIRMED, gates enforced (probe with threshold 95 exited 1; no continue-on-error in ci.yml).
4. Invariants: CONFIRMED (check:all exit 0 incl. money, purity, generated, benchmarks).
5. Runs: vitest 144 files, 4233/4233, no skips; check:all exit 0; prove:verifiers exit 0, 27 ok incl. engine-purity.
6. RUNLOG honesty: API coverage 88.81 % lines / 81.2 % branches not reproduced (measured 93.51 / 87.5 whole suite; 93.47 / 87.37 api-only). Engine-only CI gate measures 88.49 % branches, whereas the CI comment and RUNLOG say 91.91 (the latter is the whole-suite figure).
