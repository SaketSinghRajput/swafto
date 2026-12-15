# Productionize audit — consolidated report (Wave 1)

2026-11-17 · branch `productionize` · read-only audit by 8 auditors. Raw
findings with file:line evidence are in `docs/audit/findings/`:
`architecture.md` (ARCH) · `backend.md` (BE) · `devops-sre.md` (OPS) · `mobile.md` (FE) ·
`security-architecture.md` (SEC) · `red-team.md` (RT) · `ux.md` (UX) · `simplicity.md` (SIMP).

## Verdict

**Not launch-ready, but structurally sound.** No auditor found a secret in the tree
or its history, an auth bypass, token forgery, or any live cross-tenant path. Every
route takes the shop from `shopOf()`, and the red team's tenancy probes all failed.
Money arithmetic passes `check:money`, and decisions 2 and 3 are implemented
consistently. The defects sit in four places:

1. **Things a single developer box never exercises.** The OTP store lives in process
   memory; RLS is inert; a stub SMS sender is wired into production; there are no
   timeouts, readiness checks or migration runner; and one EC2 instance runs against a
   Single-AZ RDS.
2. **Boundary validation.** There is no upper bound on amounts, an OTP rate-limit race,
   SMS pumping, a victim-lockout path, and phone normalisation is missing on web deletion.
3. **Day boundaries.** An OPEN day never rolls over (it is live on the test phone: "Monday
   26 October" shown on 17 November). A forward clock jump strands the app. The server
   uses UTC as "today", and a sync replay after close rejects every entry.
4. **UX hierarchy.** Today is built around the closing ritual, not around recording a
   sale.

Raw totals, before de-duplication: S1 1 · S2 43 · S3 ~80 · S4 ~20. Many S2s are the
same defect seen by several auditors. They consolidate into the rows below.

## S1 / S2, consolidated

`Owner` is the folder owner for Wave 2. `HUMAN` means it needs Saket (spend, a
one-way door, or an external account). `GC` means flagged for the GC team (DPDP).

| C-ID | Sev | Finding | Source IDs | Owner | Wave |
|---|---|---|---|---|---|
| C-01 | **S1** | RLS is FORCEd but the API never sets `swafto.shop_id`. A least-privilege role sees nothing, so in practice prod would run as a bypass role with tenancy on one layer. | ARCH-01, SEC-104 | api+schema | 2 |
| C-02 | S2 | OTP store is per-process memory, so a second instance or a restart breaks sign-in and web deletion; the map is unbounded | BE-02, OPS-02, ARCH-05, SIMP-01, SEC-110 | api+schema | 2 |
| C-03 | S2 | OTP abuse: the limiter's count-then-insert race (20 concurrent sends against a limit of 3, PoC); SMS pumping (3000 numbers from one IP); a stranger can lock an owner out; no cross-number verify cap | SEC-101/102/103, RT-3, RT-4 | api | 2 |
| C-04 | S2 | `StubSmsPort` is wired in production with no boot guard, and it keeps plaintext codes | OPS-03, BE-04, SEC-110 | api (guard) · HUMAN (DLT/provider) | 2 |
| C-05 | S2 | A sync replay after the day closed rejects every already-stored entry; the outbox never drains | BE-01 | api+schema | 2 |
| C-06 | S2 | No overload protection: pool has no `error` listener (crash on an RDS blip), no statement/request timeouts, `/health` is liveness only, and pool exhaustion surfaces as 200+"rejected" | BE-03, ARCH-04, OPS-04 | api | 2 |
| C-07 | S2 | DPDP erasure job never scheduled; erasure and export skip the billing tables; inactivity purge unscheduled | BE-05/06, OPS-07, ARCH-07, SEC-107 | api+infra · **GC** | 2 |
| C-08 | S2 | `/v1/reports` labels a range but computes one day — a wrong money figure | BE-07 | api | 2 |
| C-09 | S2 | No upper bound on amounts: two MAX_SAFE entries make summary/close/reports 500 for ever (append-only, so unrecoverable) | RT-1 | api+mobile | 2 |
| C-10 | S2 | Web account deletion silently does nothing unless the phone is typed exactly `+91XXXXXXXXXX` | RT-2 | api · **GC** | 2 |
| C-11 | S2 | Server "today" is the UTC date: alerts, outstanding and party export read the wrong day 00:00–05:30 IST | RT-6, BE-08 | api | 2 |
| C-12 | S2 | Every read folds the entire shop history, O(days × entries), on the event loop. Measured CPU only: 230 ms at 36.5k rows, 1406 ms at 109.5k | ARCH-03, RT-5, SIMP-02 | api | 3 |
| C-13 | S2 | Topology cannot reach 99.9 %: one EC2, Single-AZ RDS, no ALB/WAF, in-place deploys | ARCH-02, OPS-01, SEC-108 | infra (prepare) · **HUMAN** (spend, est. +$48/mo by OPS) | 6 |
| C-14 | S2 | Deploy is a manual tarball + `npm ci` on the live box; no CD, rollback, staging or migration runner | OPS-05, OPS-06 | infra | 4/6 |
| C-15 | S2 | No load test, no latency metric, so p95 is unmeasurable | ARCH-06 | api+tools | 3 |
| C-16 | S2 | Release build points at `http://localhost:8787` with cleartext forbidden: a release APK reaches nothing | FE-1 | mobile · **HUMAN** (production domain) | 2 |
| C-17 | S2 | An OPEN day is never ended by the clock (live on the test phone) | FE-2, UX-01 | mobile | 2 |
| C-18 | S2 | Any non-200 from `/auth/refresh` (a 502 mid-deploy, a 429) wipes the session and forces an SMS | FE-3 | mobile | 2 |
| C-19 | S2 | A forward clock jump strands the app on a closed future day, refusing every entry | FE-4 | mobile | 2 |
| C-20 | S2 | Today puts the close ritual above recording a sale; the rails are two scrolls down | UX-02 | mobile (UI) | 5 |
| C-21 | S2 | A lost phone cannot be signed out: no device list, 180-day refresh tokens with no rotation | SEC-105, BE-17 | api+mobile | 2 |
| C-22 | S2 | Ledger and tokens in plaintext SQLite on the device (no SQLCipher) | SEC-106 | mobile · **GC** | 2 (assess) |
| C-23 | S2 | The server accepts any date, so backdating is unbounded | SEC-109 | api | 2 |
| C-24 | S2 | `npm audit`: 1 critical + 1 high in production deps (RN build tooling); the CI gate at `ci.yml:100` now fails | SEC (supply chain) | root | 2 |

S3/S4 items (about 100) stay in the per-auditor files and are pulled into Waves 3–6
where they belong. The notable ones: refresh-token rotation and logout (RT-10), no
error boundary, R8 off, the release build falls back to the debug key with
`versionCode` 1 (OPS-13), no lint/SAST in CI (OPS-12), `trustProxy` unset (OPS-09),
Gradle 9.7.1 wrapper incompatible with RN 0.81 (FE-9), the design prototype tracked
three times (SIMP-03), and Day close's "Nothing to enter" pill outranking real entry
(UX-03).

## What the audit could not verify

- **No Postgres was available to any auditor.** Docker Desktop cannot run because WSL
  is not installed, and starting a portable Postgres was refused by the session's
  permission policy. The database-dependent claims are therefore read from SQL, not
  reproduced: C-01, C-05, C-07's SQL, S-1/S-2 races, query plans and real
  round-trip time. They are marked as such in the source files.
- No release APK has ever been built.
- The Odia and Hindi copy is still an unreviewed draft (human item H13). It is not
  marked reviewed.

## DPDP / privacy items for the GC team
C-07 (erasure scheduling, billing data in erasure/export), C-10 (the deletion path
silently failing), C-22 (encryption at rest), SEC-105 (no remote sign-out for a lost
device), and the privacy-policy accuracy item F-27 noted by FE. These are
**flagged, not decided** here.
