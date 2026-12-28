#!/bin/sh
# Empty, disposable PostgreSQL. Never reuse an existing cluster or a configured database.
set -eu
cd "$(dirname "$0")/.."
unset PGHOST PGHOSTADDR PGPORT PGUSER PGDATABASE PGPASSWORD PGOPTIONS PGSERVICE PGSERVICEFILE PGSSLMODE PGSSLCERT PGSSLKEY PGSSLROOTCERT
export DATABASE_URL='postgresql://postgres@127.0.0.1:5499/postgres'
export PORT=8123 GAME_URL='http://127.0.0.1:8123/' NO_PROXY='127.0.0.1,localhost'
unset HTTP_PROXY HTTPS_PROXY ALL_PROXY http_proxy https_proxy all_proxy
python3 - <<'PY'
import socket
for port in (5499,8123):
    with socket.socket() as s: s.bind(('127.0.0.1',port))
PY
node dev/check.mjs
node dev/edge_test.mjs
node dev/rewards.mjs
node dev/giants.mjs
node dev/islands.mjs
node dev/legends.mjs
python3 dev/audit_git.py
TL_PG=$(mktemp -d /tmp/tidelight-qa.XXXXXXXX)
QA_ROOT=$TL_PG
export TL_PG TL_QA_TCP_ONLY=1
cleanup() {
  if [ -n "${pid:-}" ]; then kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; fi
  if [ -f "$TL_PG/d/postmaster.pid" ]; then sh dev/db.sh stop || return; fi
  case "$QA_ROOT" in /tmp/tidelight-qa.????????) rm -rf -- "$QA_ROOT";; esac
}
trap cleanup EXIT
trap 'exit 1' TERM INT
# Optional process-local clock fixture only for the temporary PostgreSQL instance.
if [ -n "${TL_QA_CLOCK_LIB:-}" ]; then
  shift_seconds=$((180 - $(date +%s)%3600))
  if [ "$shift_seconds" -ge 0 ]; then shift_seconds="+$shift_seconds"; fi
  LD_PRELOAD="$TL_QA_CLOCK_LIB" FAKETIME="$shift_seconds" FAKETIME_DONT_FAKE_MONOTONIC=1 sh dev/db.sh start
else
  sh dev/db.sh start
fi
test "$(psql "$DATABASE_URL" -XAtqc "show data_directory")" = "$TL_PG/d"
sh dev/migration_test.sh
psql "$DATABASE_URL" -Xq -v ON_ERROR_STOP=1 -f dev/giants_test.sql
psql "$DATABASE_URL" -Xq -v ON_ERROR_STOP=1 -f dev/festival_day_test.sql
node dev/integration.mjs
node dev/server.mjs >"$TL_PG/server.log" 2>&1 & pid=$!
sleep 1
kill -0 "$pid"
curl -fsS "${GAME_URL}data/config.js" | grep -q "url: 'http://127.0.0.1:8123', google: '', key: 'local-dev'"
python3 -u dev/isolated.py mobile.py
python3 -u dev/isolated.py security.py
python3 -u dev/isolated.py smoke.py
python3 -u dev/isolated.py hunt.py
python3 -u dev/isolated.py legends.py
python3 -u dev/isolated.py fair.py
# The preceding suites can consume the 20 registrations per 15 minutes on loopback.
# Give winter its own cluster. The dev server starts a new psql process per request.
sh dev/db.sh stop
TL_PG="$QA_ROOT/winter"
sh dev/db.sh start
test "$(psql "$DATABASE_URL" -XAtqc "show data_directory")" = "$TL_PG/d"
python3 -u dev/isolated.py winter_test.py
