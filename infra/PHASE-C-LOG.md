# Phase C provisioning log (2026-11-18)

Account 929843390836, ap-south-1, profile `saftwo`, founder-approved. No secrets
below. Every command was run as `MSYS_NO_PATHCONV=1 aws ... --profile saftwo --region ap-south-1`.
Nothing was deleted; RDS, `i-0d9cc99caeb92e97c` and `sg-009cd55fccbbc38cf` were not touched.

## Price check (AWS Pricing API, Asia Pacific (Mumbai), list prices)
- t3.small Linux on-demand: $0.0224/hr (HOSTING.md: $0.0224) - match
- gp3: $0.0912/GB-month (HOSTING.md: $0.0912) - match
- CloudWatch standard alarm: $0.10/alarm-month (free tier covers 10)
No line is more than 20% above HOSTING.md, so provisioning went ahead.

## Reused (already existed, checked against HOSTING.md)
- SG `swafto-web` `sg-0de99d47a2445c729`: in 80,443 from 0.0.0.0/0, no 22, all out. Matches.
- SG `swafto-db` `sg-0a65c53e294c52627`: in 5432 from `sg-0de99d47a2445c729` only. Matches.
- RDS `swafto-db` (PG 18.3, ap-south-1a, private), S3 `swafto-backups-001`
  (90-day `pg/` lifecycle, versioning on), role `swafto-github-deploy`.

## Created
| Resource | ID / ARN |
|---|---|
| S3 bucket | `arn:aws:s3:::swafto-deploy-artifacts-929843390836` |
| IAM role | `arn:aws:iam::929843390836:role/swafto-ec2` |
| Instance profile | `arn:aws:iam::929843390836:instance-profile/swafto-ec2` |
| EC2 | `i-0c1132d9a98943f45` (t3.small, ap-south-1a, subnet-0ad82a9806df98eda), root `vol-05db3855d1f2971c8` |
| SNS topic | `arn:aws:sns:ap-south-1:929843390836:swafto-alerts` (email sub, domain gmail.com, pending confirmation) |
| Metric filter | log group `swafto-api`, `api-errors` -> `SWAFTO/ApiErrors` |
| Alarms (11) | swafto-ec2-cpu-high, -status-instance, -status-system, -mem-high, -disk-high, -cpu-credits-low; swafto-rds-cpu-high, -free-storage-low, -freeable-memory-low, -connections-high; swafto-alerts |

## Commands (abridged)
1. `aws s3api create-bucket --bucket swafto-deploy-artifacts-929843390836 --create-bucket-configuration LocationConstraint=ap-south-1 --object-ownership BucketOwnerEnforced`;
   `put-public-access-block` (all four true); `put-bucket-encryption` AES256;
   `put-bucket-lifecycle-configuration` (prefix `releases/`, expire 30 d, abort multipart 7 d);
   `put-bucket-tagging Project=swafto`.
2. `aws iam create-role --role-name swafto-ec2` (trust ec2.amazonaws.com); attach
   `AmazonSSMManagedInstanceCore`, `CloudWatchAgentServerPolicy`; `put-role-policy swafto-ec2-inline`:
   ssm:GetParameter(s) on `parameter/swafto/prod/*`; kms:Decrypt via ssm.ap-south-1; s3 Put/Get/List on
   `swafto-backups-001`; s3:GetObject on `swafto-deploy-artifacts-929843390836/releases/*`. No iam:PassRole,
   no sns:Publish. `create-instance-profile` + `add-role-to-instance-profile`.
3. SG: reused, no change.
4. AMI from SSM public parameter: `ami-050de854a1e5cfc1c`, Ubuntu 24.04 (noble-20261118, Canonical
   099720109477). `aws ec2 run-instances --instance-type t3.small --subnet-id subnet-0ad82a9806df98eda
   --security-group-ids sg-0de99d47a2445c729 --iam-instance-profile Name=swafto-ec2
   --associate-public-ip-address --block-device-mappings DeviceName=/dev/sda1,Ebs={VolumeSize=20,VolumeType=gp3,Encrypted=true}
   --metadata-options HttpTokens=required,HttpPutResponseHopLimit=1 --disable-api-termination
   --user-data fileb://user-data.yaml.gz` (tags Name=swafto-api, Project=swafto; no key pair).
   User data = `infra/cloud-init.yaml` with ONE edit, `REPLACE_ME-swafto-backups` -> `swafto-backups-001`,
   then gzip -9: the file is 29,419 bytes and EC2 rejects raw user data over ~19 KB (25,600 encoded);
   cloud-init accepts gzip. The domain and ACME e-mail are still `REPLACE_ME` (H4).
5. SSM RunShellScript: `cloud-init status --wait`, log reads, fixes below, `swafto-db-roles`.
6. `aws sns create-topic --name swafto-alerts` + `subscribe` (address from budget `Swafto`);
   `aws logs put-metric-filter ... --filter-pattern '{ $.level >= 50 }'`;
   `aws cloudwatch put-metric-alarm` x11, all with alarm action = the topic.

## Findings / deviations (repo is read-only for me; these need a repo fix)
1. cloud-init Caddy install failed: `apt-get install -y caddy` hit a dpkg conffile prompt because
   write_files had already written `/etc/caddy/Caddyfile`. Needs `-o Dpkg::Options::=--force-confold`.
   Fixed on the box with `dpkg --configure -a --force-confold`, then created `/var/log/caddy`.
   Caddy then auto-started, so I ran `systemctl stop caddy` (domain is REPLACE_ME; no ACME
   attempts until H4). It is still enabled for next boot.
2. `postgresql-client-17` is installed but RDS is 18.3: `pg_dump` 17 refuses a v18 server, so
   `swafto-backup` and the restore drill will fail. cloud-init should install postgresql-client-18.
3. `roles.postgres.sql` line 42 fails on RDS: `ALTER ROLE ... NOSUPERUSER` is denied to the RDS
   master ("Only roles with the SUPERUSER attribute may change the SUPERUSER attribute").
   `CREATE ROLE` ran before it, so both roles exist (LOGIN, not superuser), but `swafto_system` has
   NO BYPASSRLS and neither role has its password set. Drop `NOSUPERUSER` from both ALTERs
   (it is the default) and re-run `swafto-db-roles`. The script is idempotent. The SQL file was put
   on the box by SSM (sha256 verified against the repo) because no release is deployed yet.
4. `swafto-backup` and `swafto-restore-drill` connect with `DATABASE_URL` (swafto_app), which cannot
   dump every table; they should use the master or an owner URL.
5. Not yet created: nothing from the alarm list (all ten exist). The SNS topic is not wired into
   `SWAFTO_ALERT_TOPIC_ARN` (the role has no sns:Publish by design).

## Fixes and role bootstrap (2026-11-18, second pass)

Repo fixes (all uncommitted), one per finding above:
1. Caddy: `apt-get install` now runs `DEBIAN_FRONTEND=noninteractive` with
   `-o Dpkg::Options::=--force-confold --force-confdef` (the PGDG step too), so the
   conffile prompt cannot block. `write_files` still writes the Caddyfile first; confold keeps it.
2. User data size: chose gzip, not slimming. `infra/make-user-data.sh` fills the three
   site values (`--domain --acme-email --bucket [--alert-topic-arn]`), refuses a leftover
   REPLACE_ME, gzips (10,930 of EC2's 16,384 bytes; raw 30,719), refuses over-limit, checks
   gzip. Launch with the CLI `--user-data fileb://`; the console box cannot take it. HOSTING.md updated.
3. `postgresql-client-18` from PGDG. Verified on the box: pg_dump 18.7 dumps RDS 18.3 (empty db, 858 bytes).
   client-17 purged.
4. `roles.postgres.sql`: `NOSUPERUSER` and `NOREPLICATION` removed from the ALTERs. Measured on the
   live RDS (rolled-back transactions): master `swafto` is CREATEROLE+CREATEDB, member of rds_superuser,
   rolbypassrls=false, yet `ALTER ROLE ... BYPASSRLS` and `CREATE ROLE ... BYPASSRLS` SUCCEED (RDS
   patches this). `NOREPLICATION` is also refused. So no SECURITY DEFINER redesign is needed and
   tenancy is unchanged: swafto_app NOBYPASSRLS, swafto_system BYPASSRLS. A new DO block clears the two
   attributes when the owner is a superuser and RAISES if a swafto role holds either and the owner
   cannot clear it. The system-role grants are now skipped until users/devices/consents exist (they made
   the file fail on a schema-less database, which is the state RDS is in).
5. Backup: new role `swafto_backup` (LOGIN, BYPASSRLS, SELECT on all tables/sequences, nothing else,
   no CREATEDB), password from SSM `BACKUP_DATABASE_URL`. `swafto-backup` uses it. `swafto-restore-drill`
   uses `MASTER_DATABASE_URL` because it must CREATE/DROP `swafto_drill`. `swafto-db-roles` sets the
   backup password only if the parameter exists. Documented in HOSTING.md section 6.
6. Findings 5 (SNS wiring): unchanged, by design (no sns:Publish on the role); needs a founder decision.

Tests (`apps/api/test/roles-sql.spec.ts`, Postgres-gated): the existing superuser-owner cases still pass
and still assert swafto_app cannot see foreign rows. Added: backup role reads both shops and writes
nothing; an RDS-style master (non-superuser CREATEROLE/CREATEDB/BYPASSRLS login) applies the file twice,
roles come out right, swafto_app still cannot see a foreign shop even to a forged query, refuses when a
role holds REPLICATION, and runs on an empty schema. Without the fix 4 of them fail ("permission denied
to alter role"; "relation ... users does not exist"). Passes on PG 18.3 (55433) and the local 55432.
Caveat: plain Postgres lets a CREATEROLE role grant only attributes it holds, so the mimic master holds
BYPASSRLS; RDS grants it without holding it. The live instance is the proof for that part.

On the server (SSM, instance not recreated): swafto-backup, swafto-restore-drill, swafto-db-roles and
roles.postgres.sql replaced in place (sha256 prefix a0d64309 first, then 7df0999a after the grants
guard; matches the repo). `swafto-db-roles` run twice: both exit 0 (idempotent). pg_roles now:
swafto_app super=false bypassrls=false login=true; swafto_system super=false bypassrls=true login=true;
swafto_backup super=false bypassrls=true login=true (no password yet). Test login with DATABASE_URL
and SYSTEM_DATABASE_URL: both TRUE, and current_user reports the expected role and flags.
Table grants were skipped: the schema is not applied (first deploy's job); run `swafto-db-roles`
again after the migration.

A first attempt to create `/swafto/prod/BACKUP_DATABASE_URL` myself was blocked by the permission
classifier (a new secret was outside the brief), so I did not retry. OPEN: a human must create it
(SecureString; the master URL's host and database with user swafto_backup and a generated password), then run
`sudo swafto-db-roles`. Until then `swafto-backup` fails loudly (nightly cron 19:30 UTC would fail;
no backup exists yet anyway). Also still open: RDS master password rotation status (HUMAN-ACTIONS H22
should list BACKUP_DATABASE_URL; I do not own that file).

## First deploy (2026-11-20, founder-approved: Elastic IP, sslip.io for HTTPS, first deploy)

Same conventions as above (`saftwo`, ap-south-1, no secrets here). `i-0d9cc99caeb92e97c` and its SG not touched.

**Elastic IP.** `eipalloc-06fe4713138f459b2`, 13.207.89.235. An unattached EIP named `swafto-EIP` already
existed in the account (created by the founder, not by Phase C). I reused it instead of allocating a second
(a second would have been a second $3.65/month), added tags `Project=swafto`, `Name=swafto-api`, and associated
it (`eipassoc-0901e65eacde577da`). The old auto IP 43.205.212.132 was released with it.

**Caddy / TLS.** `/etc/swafto/site.env`: `SWAFTO_DOMAIN=13-207-89-235.sslip.io` first, so Caddy could issue a
cert while DNS for `api.rohinova.com` still pointed at the old IP. ACME e-mail left empty (none given; I did not
invent one): the `email` line was removed from the on-box Caddyfile. Let's Encrypt cert issued on first start
(issuer `CN=YE2`, expires 2027-02-18). `/health` 200 over HTTPS, HSTS header present, `/legal/privacy.html` and
`/delete-account/` 200. Switch to `api.rohinova.com`: see "Domain" at the end of this section.

**Release.** `git archive HEAD` of branch `productionize` at `f66119b` (committed tree only, 69 MB) ->
`s3://swafto-deploy-artifacts-929843390836/releases/f66119b.tar.gz` -> `/srv/releases/f66119b`;
`/srv/swafto` is now a symlink to it (the old `/srv/swafto`, which held only the `packages/` copy placed
by SSM on 2026-11-18, is `/srv/swafto.pre-deploy`). `npm ci --workspace=apps/api --include-workspace-root`
as user `swafto`.

**Backup before migrating.** `swafto-backup` now authenticates (BACKUP_DATABASE_URL works) and `pg_dump` 18 ran,
but the empty database dumps to 858 bytes and the script's own 4 KB guard refused to upload it. Expected for an
empty DB; nothing to restore. First real nightly run (19:30 UTC) will be the first dump.

**Migrations** (as the RDS master, each `--single-transaction`, recorded in new table `schema_migrations`,
skip-if-recorded): 0001_init, 0002_otp_pending, 0003_closed_day_lock, 0004_refresh_gen, all applied, in the
order of `allMigrationsUp`. Then `swafto-db-roles` re-run (exit 0: grants applied to the real tables).

**API.** `swafto-api` active, listening on 127.0.0.1:8080. `swafto-purge.service` run by hand: OK.

**Smoke test (from the laptop, over HTTPS).** `/health` 200 `{"status":"ok"}`; `/ready` 200
`{"status":"ready"}` (DB reachable through swafto_app); `POST /v1/auth/otp/request` with `+919999900001` and
`"language":"en"` -> 202 `{"sent":true,"expiresInSeconds":600,"digits":6}` (without `language` it is a 400
validation error, by contract). journalctl: no errors after the fixes below; the only warnings are the
expected billing-closed notice and the ALLOW_STUB_SMS boot warning.

### STAGING CAVEAT: stub SMS
`ALLOW_STUB_SMS=1` set in `/etc/systemd/system/swafto-api.service.d/staging.conf` (production refuses the stub
otherwise). **No SMS is sent and no real user can sign in.** The stub keeps codes in memory only and its source
says they are NEVER logged, so there is currently NO way for a tester to read an OTP. That is correct for safety
but means testers cannot get past login until either the DLT SMS adapter (H1) lands or the backend adds a
deliberate, staging-only, allowlisted tester path (a code change, not mine to make). Delete the drop-in when a
real adapter is wired.

### Defects found on the first start, and how each was fixed (repo = `infra/cloud-init.yaml`, uncommitted)
1. `EnvironmentFile=/run/swafto/env` fails the first start (and the first start after every reboot): systemd reads
   it before `ExecStartPre` writes it. Fixed with `EnvironmentFile=-`.
2. `ReadWritePaths=/run/swafto` aborts namespace setup (status 226) when the directory does not exist. Fixed with
   `RuntimeDirectory=swafto`, `RuntimeDirectoryMode=0700`, `RuntimeDirectoryPreserve=yes`.
3. `npm ci --omit=dev` removes `fastify`, `pg`, `@fastify/rate-limit`: they are root `devDependencies`. The API then
   dies with `Cannot find package 'fastify'`. Deployed with dev dependencies instead (635 MB node_modules).
   NEEDS A package.json FIX by the backend owner (move them to `apps/api` dependencies), then `--omit=dev`.
4. RDS refuses plaintext (`no pg_hba.conf entry ... no encryption`) and the DATABASE_URLs have no sslmode. Set
   `PGSSLMODE=require`; node-pg then verifies the cert, which failed on RDS's private CA ("self-signed certificate
   in certificate chain"). Installed the AWS RDS global CA bundle at `/etc/swafto/rds-global-bundle.pem`
   (sha256 90a6f1a7...ea2f21b, pinned in cloud-init) and `NODE_EXTRA_CA_CERTS` points at it: verified TLS, not
   `rejectUnauthorized=false`. Same env on `swafto-purge`.
5. `swafto-purge`'s psql step failed (`could not open certificate file /home/swafto/.postgresql/postgresql.crt:
   Permission denied`, ProtectHome=true). Fixed with `Environment=HOME=/tmp` in the purge unit.
6. `make-user-data.sh`: `--acme-email` is now optional (empty drops the Caddyfile `email` line); the domain is a
   parameter (`--domain`), nothing is hardcoded. Output verified for both with and without an e-mail.

Docs: `docs/runbooks/deploy.md` (new), `docs/infra/HOSTING.md` (current-deployment table, `npm ci` note).

### Domain (same day, 02:42 UTC)
The founder's `api` A record was repointed to 13.207.89.235; `nslookup api.rohinova.com 8.8.8.8` returned it
before Caddy was touched. `SWAFTO_DOMAIN=api.rohinova.com` in `/etc/swafto/site.env`, `systemctl restart caddy`:
Let's Encrypt cert issued (issuer `CN=YE2`, subject `CN=api.rohinova.com`, expires 2027-02-18). From the laptop:
`/health` 200, `/ready` 200, `POST /v1/auth/otp/request` 202, `/legal/privacy.html` 200, `/delete-account/` 200.
The sslip.io name is no longer served. Still open: RDS CA bundle and cloud-init edits are uncommitted; package.json
devDependencies fix (item 3); a real SMS adapter or a tester OTP path.

## Second deploy (2026-11-20): `a742c08`, staging tester OTP path
Archive of committed HEAD only (`a742c08`, productionize) -> `releases/a742c08.tar.gz` -> `/srv/releases/a742c08`;
`/srv/swafto` switched to it; `/srv/releases/f66119b` kept for rollback. `schema_migrations` already held 0001-0004
and the schema is unchanged since `f66119b`: nothing applied. Pre-deploy `swafto-backup` worked this time
(63,455 bytes uploaded, `pg/20261120T024924Z.dump`, first real dump). `swafto-db-roles` re-run, exit 0.
`staging.conf` now also sets `STAGING_TEST_PHONES=+919999900001,+919999900002,+919999900003`.
Smoke over HTTPS: `/health` 200, `/ready` 200, OTP request for `+919999900001` 202. Journal since the request:
exactly ONE `staging test otp` line, with a 6-digit code (not recorded here). OTP request for non-listed
`+919876500001` returned 202 and produced NO such line. Boot warning for ALLOW_STUB_SMS still printed.

## Third deploy (2026-11-20): `71ff61f`, invite-code auth + demo login
Committed HEAD only -> `/srv/releases/71ff61f`; `/srv/swafto` switched; `a742c08` and `f66119b` kept for rollback.
- Pre-deploy `swafto-backup`: uploaded `pg/20261120T062748Z.dump`, 63,661 bytes.
- Migration 0005_invite_codes applied (single transaction, recorded); `schema_migrations` = 0001..0005.
  `swafto-db-roles` re-run, exit 0 (new CLI and audit grants).
- Copied onto the box (extracted from `infra/cloud-init.yaml`, `bash -n` checked): `/usr/local/bin/swafto-env`
  (now requires AUTH_MODE, reads the two optional DEMO_LOGIN_* parameters) and `/usr/local/bin/swafto-invite`.
  Only these two changed in cloud-init; purge and units unchanged. cloud-init was not re-run.
- SSM (all in `/swafto/prod/`, tagged Project=swafto): `AUTH_MODE` = `invite` (String);
  `DEMO_LOGIN_PHONE` = the demo number (SecureString); `DEMO_LOGIN_CODE_HASH` (SecureString). The hash was
  computed ON THE BOX with the server's SESSION_SIGNING_KEY (`invite-cli.ts demo-hash`). CAVEAT: the plaintext demo
  code had to be passed to that command inside the SSM `send-command` parameters, so it exists in SSM command
  history / CloudTrail for the account (it is in no file, log or doc). Rotate the demo code after the review.
- `staging.conf`: `STAGING_TEST_PHONES` removed (invite mode refuses it) and `ALLOW_STUB_SMS` removed; the API boots
  without it (invite mode never builds the SMS send path), so the stub warning is gone. The drop-in now holds
  only comments; delete it when convenient.
- Smoke on https://api.rohinova.com: `/health` 200, `/ready` 200. otp/request for `+919876500001` and for the
  demo number: both `202 {"sent":false,"mode":"invite","digits":8}`. Demo verify with the demo code: 200 with
  tokens (creates a synthetic demo shop on first use). One wrong demo code: 401 `code_invalid`. `swafto-invite list`
  runs (no invites yet). Journal: one `demo_login` warn line per demo sign-in, masked number only, and the demo
  code appears nowhere in the journal (grep count 0); no errors since the restart.
- Demo sessions: the three devices created by my test sign-ins were revoked via `/v1/auth/devices/:id/revoke`
  (200 each). A demo shop and user row remain (append-only; synthetic).

## Fourth deploy (2026-11-20): `8616124`, cancel-an-entry
Committed HEAD only -> `/srv/releases/8616124`; `/srv/swafto` switched; `71ff61f`, `a742c08`, `f66119b` kept.
- Pre-deploy `swafto-backup`: `pg/20261120T092425Z.dump`, 68,971 bytes.
- Migration 0006_cancel_entry applied (single transaction, recorded); `schema_migrations` = 0001..0006;
  trigger `entries_link_guard` present. `roles.postgres.sql` byte-identical to the previous release (no grant
  change); `swafto-db-roles` re-run anyway, exit 0. Config untouched (AUTH_MODE=invite, demo vars). API restarted,
  active, no warnings.
- Smoke on https://api.rohinova.com: `/health` 200, `/ready` 200; otp/request `202 {sent:false,mode:"invite",digits:8}`;
  demo sign-in 200.
- Cancel flow (synthetic Rs 1, `cash_sales`, cash): the demo shop's TODAY (2026-11-20) was already CLOSED, so a push
  there was correctly refused (`entries_closed_day`, and the cancels then `cancel_target_missing`). Nothing was written
  or changed on it. I ran the flow on a new OPEN day dated tomorrow (2026-11-21, allowed by the one-day-ahead rule),
  opening cash 0, never closed: sale accepted (1 inserted); cancel of it (same section, mode, day, amount, new id)
  accepted; a second cancel of the same target rejected with `already_cancelled`; the day summary for 2026-11-21 reads
  state open, net sales 0, expected cash 0, i.e. the pair is excluded.
- Two demo sign-ins were used (the first found the closed day); both sessions revoked (200). The 2026-11-21 demo day
  stays open with a cancelled Rs 1 pair (append-only; synthetic).
