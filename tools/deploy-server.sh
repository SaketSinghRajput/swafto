#!/bin/bash
# Install, migrate and switch to one release on the SWAFTO origin server.
# This is docs/runbooks/deploy.md steps 2-5 as a script, so the by-hand deploy
# and the pipeline (.github/workflows/release.yml) run the same thing.
#
# Run ON the server, as root, with the release already unpacked at
# /srv/releases/<sha>:   bash /srv/releases/<sha>/tools/deploy-server.sh <sha>
#
# Order matters and is the runbook's: install, back up, migrate, switch, grant,
# restart, verify. If verification fails the symlink is moved back to the
# previous release and the service restarted. A migration is NOT undone (there
# is no down path in production; the backup is the restore point), so a new
# migration must stay compatible with the previous release.
set -euo pipefail

SHA="${1:?usage: deploy-server.sh <shortsha>}"
R="/srv/releases/$SHA"
HOST="${DEPLOY_HEALTH_URL:-https://api.rohinova.com}"
KEEP=4

[ -d "$R" ] || { echo "release $R is not unpacked"; exit 1; }
PREV="$(readlink /srv/swafto || true)"
echo "deploy $SHA (previous: ${PREV:-none})"

echo "== install"
cd "$R"
chown -R swafto:swafto "$R"
sudo -u swafto env HOME=/tmp npm_config_cache=/tmp/npm-cache \
  npm ci --workspace=apps/api --include-workspace-root --no-audit --no-fund

echo "== backup (refuses a dump under 4 KB; on this database that is a real failure)"
/usr/local/bin/swafto-backup

echo "== migrate"
source /etc/swafto/site.env
eval "$(aws ssm get-parameter --name /swafto/prod/MASTER_DATABASE_URL \
  --with-decryption --query Parameter.Value --output text | /usr/local/bin/swafto-pgenv)"
psql -X -q -v ON_ERROR_STOP=1 -c "CREATE TABLE IF NOT EXISTS schema_migrations
  (name text PRIMARY KEY, release text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())"
applied=0
for path in $(ls "$R"/packages/schema/migrations/*.postgres.up.sql | sort); do
  f="$(basename "$path" .postgres.up.sql)"
  n="$(psql -X -tA -c "select count(*) from schema_migrations where name='$f'")"
  if [ "$n" = 0 ]; then
    psql -X -q -v ON_ERROR_STOP=1 --single-transaction -f "$path" \
      -c "INSERT INTO schema_migrations(name,release) VALUES ('$f','$SHA')"
    echo "applied $f"
    applied=$((applied + 1))
  fi
done
echo "migrations applied this deploy: $applied"

echo "== switch, grant, restart"
ln -sfn "$R" /srv/swafto
/usr/local/bin/swafto-db-roles
systemctl restart swafto-api

echo "== verify"
ok=0
for i in $(seq 1 20); do
  h="$(curl -s -m 5 "$HOST/health" || true)"
  r="$(curl -s -m 5 "$HOST/ready" || true)"
  if echo "$h" | grep -q '"status":"ok"' && echo "$r" | grep -q '"status":"ready"'; then ok=1; break; fi
  sleep 3
done
if [ "$ok" != 1 ]; then
  echo "VERIFY FAILED (health=$h ready=$r): rolling back to ${PREV:-none}"
  if [ -n "$PREV" ]; then
    ln -sfn "$PREV" /srv/swafto
    systemctl restart swafto-api
  fi
  journalctl -u swafto-api -n 30 --no-pager || true
  exit 1
fi
echo "health: $h  ready: $r"

echo "== prune old releases (keep $KEEP newest, never the live or previous one)"
live="$(basename "$(readlink /srv/swafto)")"
prev="$(basename "${PREV:-$live}")"
ls -1t /srv/releases | tail -n +$((KEEP + 1)) | while read -r d; do
  [ "$d" = "$live" ] || [ "$d" = "$prev" ] || rm -rf "/srv/releases/$d"
done
echo "DEPLOYED $SHA"
