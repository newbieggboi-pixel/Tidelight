#!/bin/sh
# ฐานข้อมูลในเครื่องสำหรับพัฒนา (PostgreSQL 15 ขึ้นไป) สร้างจาก server/*.sql ชุดเดียวกับของจริง ไม่มีข้อมูลผู้เล่นจริง
#   sh dev/db.sh start | stop | reset      sh dev/db.sh admin <ไอดี> (ให้สิทธิ์แอดมินบัญชีในเครื่อง)
#   ใช้ Postgres ที่มีอยู่แล้วแทนได้: DATABASE_URL=... sh dev/db.sh apply   (ต้องเป็นฐานข้อมูลเปล่าในเครื่องเท่านั้น)
set -e; HERE=$(cd "$(dirname "$0")/.." && pwd); D=${TL_PG:-/tmp/tidelight-pg}; URL=${DATABASE_URL:-postgresql://postgres@127.0.0.1:5499/postgres}
case "$URL" in *127.0.0.1*|*localhost*|*"@/"*) ;; *) echo "หยุด: DATABASE_URL ไม่ใช่เครื่องนี้ สคริปต์นี้ใช้กับฐานข้อมูลในเครื่องเท่านั้น"; exit 1;; esac
BIN=$(dirname "$(command -v pg_ctl 2>/dev/null || ls /usr/lib/postgresql/*/bin/pg_ctl /opt/homebrew/opt/postgresql*/bin/pg_ctl 2>/dev/null | sort -V | tail -1)")
as() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/sh -c "$1"; else sh -c "$1"; fi; }
sqlq() { psql "$URL" -Xq -v ON_ERROR_STOP=1 "$@"; }
apply() {
  sqlq >/dev/null <<'S'
do $$ declare r text; begin foreach r in array array['anon','authenticated','service_role'] loop if not exists (select 1 from pg_roles where rolname = r) then execute 'create role ' || r; end if; end loop; end $$;
create schema if not exists extensions; grant usage on schema extensions to public;
create schema if not exists net; create table if not exists net.calls(url text, body jsonb, at timestamptz default now());
create or replace function net.http_post(url text, body jsonb default null, timeout_milliseconds int default 5000) returns bigint language sql as $$ insert into net.calls(url, body) values (url, body); select 1::bigint $$;
S
  for f in "$HERE"/server/0*.sql; do sed '/create extension if not exists pg_net/d' "$f" | sqlq >/dev/null; echo "ลง $(basename "$f")"; done
}
start() {
  SOCKET="-k $D"
  if [ "${TL_QA_TCP_ONLY:-}" = 1 ]; then SOCKET="-c unix_socket_directories="; fi
  [ -d "$D/d" ] || { mkdir -p "$D"; [ "$(id -u)" = 0 ] && chown postgres "$D"; as "$BIN/initdb -D $D/d -U postgres -A trust -E UTF8 --locale=C.UTF-8 >/dev/null"; NEW=1; }
  as "$BIN/pg_ctl -D $D/d status >/dev/null 2>&1" || as "$BIN/pg_ctl -D $D/d -l $D/log -o '-p 5499 -c listen_addresses=127.0.0.1 $SOCKET' -w start >/dev/null"
  [ -z "$NEW" ] || apply; echo "ฐานข้อมูลในเครื่องพร้อม: $URL"
}
case "$1" in
  start) start;; stop) as "$BIN/pg_ctl -D $D/d stop -m fast >/dev/null"; echo หยุดแล้ว;; apply) apply;;
  reset) as "$BIN/pg_ctl -D $D/d stop -m fast >/dev/null 2>&1" || true; rm -rf "$D/d"; start;;
  admin) case "$2" in ''|*[!a-z0-9_]*) echo "ใส่ไอดีที่สมัครในเกม"; exit 1;; esac; sqlq -tAc "insert into game.staff select player, 'admin' from game.creds where uname = '$2' on conflict (player) do update set role = 'admin' returning 'เป็นแอดมินแล้ว'";;
  *) sed -n 2,5p "$0";;
esac
