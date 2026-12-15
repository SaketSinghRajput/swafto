# SIMP — code-simplicity findings (Wave 1)

Recorded by the CTO from the gatekeeper's reply; that agent had no write access.

**Summary.** 0 S1 · 1 S2 · 9 S3 · 5 S4. Biggest risk: the in-process OTP store (SIMP-01) blocks the stateless-API and uptime goals. No dead API routes. `check:all` runs **26** steps; `CLAUDE.md`/`CONTRIBUTING.md` say 25 and `ci.yml:11` says 24.

| ID | Sev | Status | Title | Evidence | Impact | Fix |
|---|---|---|---|---|---|---|
| SIMP-01 | S2 | NEW | OTP store is in process memory | `apps/api/src/server.ts` `otp: memoryOtpStore()`; `auth/routes.ts:58-78` Map | A second instance or a restart loses pending codes | `otp_pending` table + Postgres `OtpStore` (4 methods), same `sql` as the rate limiter. No Redis. |
| SIMP-02 | S3 | NEW | Every read rebuilds the shop history with a nested filter | `read/routes.ts:58-77` `dayInputFor`; `postgres.ts:691-696` unbounded `entriesBefore`; used by 5 routes | O(days × entries) per request (estimate, not measured) | Group by `dayId` once; measure; cache only if still > 300 ms |
| SIMP-03 | S3 | NEW | Design prototype tracked three times | Root `doc-page.js store.js support.js Phone.dc.html "SWAFTO Prototype*.dc.html" tokens.css` byte-identical to `SWAFTO daily closing app design/`; root `uploads/`, `specs/`, the `.zip`, `.thumbnail` | About 2.8 MB of dead tracked weight; no canonical copy | Keep the folder (cited by `docs/design-reference/render-reference.mjs:34`, `TEAM-CHARTER.md:34`); `git rm` the root copies |
| SIMP-04 | S3 | NEW | Build outputs tracked in `reports/` | `reports/.layout-entry.mjs` (1.48 MB), `.m3.mjs`, `.m4.mjs`, `reports/contact-sheet/` (143 files) | Churn and noisy diffs | gitignore + `git rm --cached`; keep `reports/mutation/` |
| SIMP-05 | S3 | NEW | CI runs the same work twice | `ci.yml`: vitest, then coverage (vitest again); vectors run inside `check:all` and again separately | About 2x CI time on those steps (estimate) | Drop the duplicated identical steps |
| SIMP-06 | S3 | NEW | `tools/plant-returns.mjs` verifier runs nowhere | Not in any script, CI step or tool | A return-rule defect lands unproven | Add `prove:returns` + a CI step |
| SIMP-07 | S3 | NEW | Party-balance sign rule written twice | `apps/mobile/src/store/index.ts:119-145` and `packages/formula-engine/src/reports-basic.ts:109-119` | Drift gives a wrong udhar balance | Single engine export, imported by the store, plus a vector |
| SIMP-08 | S3 | NEW | Test-only twins in `src/` | `api/src/db/memory.ts` (500 lines), `rate-limit/memory-sql.ts` (83) | Every repo change costs twice | Move to `apps/api/test/`, freeze them |
| SIMP-09 | S3 | NEW | Very large session/store classes | `session.tsx` 2235, `store/index.ts` 1350, `Shell.tsx` 1483, `App.tsx` 1204 lines | Merge conflicts, slow review | Extract only when a wave touches them; no state-library migration |
| SIMP-10 | S3 | KNOWN-PARTIAL | Unused engine helpers | `derivedDayState`, `nextOpeningCash` used only by the engine and the vector author | The app reads the stored `day.state`, not the engine's | Decide: wire in or record as vector-only; do not delete |
| SIMP-11 | S4 | KNOWN-PARTIAL | Section list defined twice | `formula-engine/src/types.ts:19,49`, `schema/src/spec.ts:43,60` | Fine while the lockstep test exists | None |
| SIMP-12 | S4 | NEW | `check:tasks` duplicates `check:generated` | `check-generated.mjs` runs `gen-tasks.mjs` | Seconds | Leave as is; fix the count wording to 26 |
| SIMP-13 | S4 | NEW | Exports used in a single file | `ACCESS_TTL_SECONDS`, `REFRESH_TTL_SECONDS`, `MAX_VERIFY_ATTEMPTS`, `TokenInvalid`, `BILLING_ENV`, `entitles`, `latestPerToken`, `serviceAccountAssertion`, `tokenElsewhere`, `SmsTemplateError`, `VARIABLE_TOKEN` | Wider surface than needed | Drop the `export` keyword |
| SIMP-14 | S4 | NEW | Raw NUL byte in source | `rate-limit/store.ts:94` | grep treats the file as binary, so it drops out of reviews | Write it as `\0` |
| SIMP-15 | S4 | NEW | Machine-specific path; root clutter | `render-reference.mjs:34` hard-codes `G:/SWAFTO/...`; the PDF and `chat.md` sit at the root; `aws/` is empty | Confusing | Resolve paths relative to the repo |

**Keep (checks depend on them):** `INJECTIONS/` (SHA-locked by `check-governance.mjs:133-161`). `.hermes-bundle.js`, `.detection-tmp.json` and `.claude-flow/` are gitignored.

## Smallest credible change per wave
| Wave | Do | Over-engineering at 1000 users |
|---|---|---|
| Stateless | SIMP-01; 2 instances behind an ALB; size the pg pool against `max_connections` | Redis, sticky sessions, k8s |
| Caching | SIMP-02 regroup + `entries(shop_id, day_id)` index; measure; then an in-process LRU keyed `(shopId, lastClosedDate)`, safe only because D7 freezes closed days, cleared on erasure | Redis; a materialised totals table, which is also a stored total and violates CLAUDE.md |
| Logging | Fastify pino already has a request id and redaction; JSON to stdout, then CloudWatch agent | ELK, OTel tracing |
| OpenAPI | `@fastify/swagger` from the existing JSON schemas; add schemas to the routes without one | A hand-written spec, Zod/TypeBox migration |
| CI | SIMP-05/06; add `npm run lint`; trigger on the `productionize` branch | A Node/OS matrix |

## Not covered
Did not run checks, tests or timings. Did not audit formula-engine/schema internals, `infra/cloud-init.yaml`, `chat/` or `check-verifiers.mjs` internals.
