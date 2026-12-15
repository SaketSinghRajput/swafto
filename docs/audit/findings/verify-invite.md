# Verification: invite-code sign-in (independent)

1. PASS. `vitest run apps/api packages apps/web`: 62 files, 1331 tests, all passed (re-run twice, incl. after mutations).
2. PASS. typecheck, check:money, check:secrets (clean, no exceptions needed), check:registry, check:config-docs, check:prose, check:openapi all clean.
3. PASS (7 of 7 mutated; each file copied, line reverted, spec failed, restored, `cmp` identical):
   - purpose check -> invite-auth.spec "WRONG-PURPOSE code fails closed"
   - kind='sms' upsert guard -> invite-cli.spec "an SMS put NEVER overwrites a live invite"
   - 24 h recovery TTL -> invite-auth.spec "recovery code expires after 24 hours..."
   - demo lockout -> invite-auth.spec "after 5 wrong attempts the demo login is refused for an hour"
   - demo number-change/PIN-reset refusal -> invite-auth.spec "number change ... refused for the demo phone"
   - constant invite reply -> invite-auth.spec "constant 202 {sent:false, mode:invite, digits:8}"
   - AUTH_MODE boot guard -> 2 invite-auth.spec boot-guard tests
4. PASS by code reading plus tests: eight-digit invite codes (INVITE_DIGITS, formatCode `4821 0937`); TTLs 7 d / 24 h; web deletion returns constant `{sent:false,paused:true}` in invite mode (+ page test); audit row = hmac + last-4 mask + ticket, no code; CLI prints code once on stdout, stderr gets masked number only, error path prints message only; demo needs phone in +91999990 range and 43-char hash, no plaintext found in infra/docs/config.
5. PASS. formula-engine untouched; no new Date()/Date.now() added in diff; check:money clean; no stored totals; shop unchanged. Test diffs of config, roles-sql, wave2-data, postgres, closed-day-lock, refresh-gen: only additions (AUTH_MODE env, migration 5 offsets, invite_audit table). No assertion removed or loosened.

Caveat: an untracked, newer `apps/api/test/abuse-invite.spec.ts` (written 09:00 by someone else, not in the 1331) currently has 1 failing test (demo-range lookalikes). It is outside the claim but should be resolved before commit.
