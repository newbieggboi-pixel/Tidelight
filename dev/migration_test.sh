#!/bin/sh
# Use the dev cluster only. All writes go to a new empty database with a unique name.
set -eu
cd "$(dirname "$0")/.."
unset PGHOST PGHOSTADDR PGSERVICE PGOPTIONS
uri=postgresql://postgres@127.0.0.1:5499
test "$(psql "$uri/postgres" -XAtqc "select inet_server_addr()='127.0.0.1' and inet_server_port()=5499 and to_regclass('net.calls') is not null and game.conf('shop_mode')='test'")" = t
db=tl_migration_$(date +%s)_$$
createdb --maintenance-db="$uri/postgres" "$db"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp"/dev "$tmp"/server
cp dev/db.sh "$tmp"/dev/
cp server/00[1-7]*.sql "$tmp"/server/
DATABASE_URL="$uri/$db" sh "$tmp/dev/db.sh" apply >/dev/null
sql() { psql "$uri/$db" -Xq -v ON_ERROR_STOP=1 "$@"; }
sql <<'SQL'
insert into game.players(name,code_hash,rev,save) values
 ('legacy',game.hash_code('legacy-fixture'),8,'{"v":2,"ruby":47,"coins":130,"day":43,"xp":4500,"zones":["pond","reef"],"gear":{"box":2},"st":{"caught":120},"dex":{"minnow":{"n":12,"s":1.32}},"baits":{"star":7},"aq":{"minnow":1.2},"qd":18,"od":[1],"tu":["00000000-0000-4000-8000-000000000001"],"look":[1,3,3,6,1,3,0,3,10,5,2,7],"rods":["bamboo","sun"],"box":[{"id":"minnow","s":1}]}'),
 ('old',game.hash_code('pre-ruby-fixture'),1,'{"v":1,"coins":777,"dex":{"leviathan":{"n":1,"s":1}}}'),
 ('new',game.hash_code('new-fixture'),0,null);
insert into game.orders(player,buyer,test,good,name,price,gives,payload,payee,status)
 select id,'fixture',true,'ruby20','fixture',2900,'{"ruby":20}','','','done' from game.players cross join generate_series(1,2) where name='legacy';
insert into game.grants(player,order_id,name,gives) select player,id,name,gives from game.orders order by id;
insert into game.topups(id,player,rubies,amount_thb,provider,ref)
 select ('00000000-0000-4000-8000-00000000000'||i)::uuid,id,4,1,'fixture',i::text from game.players cross join generate_series(1,2) i where name='legacy';
insert into game.orders(player,buyer,test,good,name,price,gives,payload,payee,status)
 select id,'fixture',true,'ruby20','fixture',2900,'{"ruby":20}','','',st
 from game.players cross join (values ('reject'),('review')) v(st) where name='legacy';
create table game.qa_original as select id,save,rev from game.players;
create view game.qa_history as select
 (select jsonb_agg(to_jsonb(o) order by id) from game.orders o) orders,
 (select jsonb_agg(to_jsonb(g) order by id) from game.grants g) grants,
 (select jsonb_agg(to_jsonb(t) order by id) from game.topups t) topups;
create table game.qa_before as select * from game.qa_history;
SQL
pg_dump "$uri/$db" -Fc --no-owner -f "$tmp/before.dump"
sql -f server/008_economy.sql
sql -f server/009_hunt.sql
sql -f server/010_legends.sql
sql -f server/011_festivals.sql
sql -f server/012_friends.sql
sql <<'SQL'
do $$ begin
 assert (select count(*) from game.players)=3;
 assert not exists(select 1 from game.qa_original a left join game.players p using(id) where p.rev is distinct from a.rev or p.save is distinct from a.save);
 assert (select rubies from game.players where name='legacy')=71;
 assert (select rubies from game.players where name='old')=8;
 assert (select rubies from game.players where name='new')=0;
 assert (select count(*) from game.deliveries where not delivered)=2;
 assert not exists(select 1 from game.players p where p.rubies is distinct from (select sum(delta) from game.ruby_ledger l where l.player=p.id));
 assert (select a.orders=b.orders and a.grants=b.grants and a.topups=b.topups from game.qa_before a cross join game.qa_history b);
 raise notice 'PASS complete order, grant and top-up history, including rejected and pending orders';
 raise notice 'PASS legacy saves unchanged, opening balances, unclaimed credits, reconciliation';
end $$;
SQL
createdb --maintenance-db="$uri/postgres" "${db}_restore"
pg_restore --exit-on-error --no-owner -d "$uri/${db}_restore" "$tmp/before.dump"
test "$(psql "$uri/${db}_restore" -XAtqc "select count(*)=3 and bool_and(p.save is not distinct from o.save and p.rev=o.rev) from game.players p join game.qa_original o using(id)")" = t
test "$(psql "$uri/${db}_restore" -XAtqc "select a.orders=b.orders and a.grants=b.grants and a.topups=b.topups from game.qa_before a cross join game.qa_history b")" = t
echo 'PASS restored pre-migration saves, orders, grants and top-ups in separate local database'
# A legacy trade still in escrow must abort the migration, including its DDL.
restored() { psql "$uri/${db}_restore" -XAtq -v ON_ERROR_STOP=1 "$@"; }
restored -c "update game.players set save=save||jsonb_build_object('esc',jsonb_build_object('give',jsonb_build_array())) where name='legacy'"
if restored -f server/008_economy.sql >"$tmp/rollback.log" 2>&1; then
  echo 'Expected migration to stop for escrow' >&2
  exit 1
fi
grep -q opening_balance_review_required "$tmp/rollback.log"
test "$(restored -c "select to_regclass('game.ruby_ledger') is null and not exists(select 1 from information_schema.columns where table_schema='game' and table_name='players' and column_name='rubies') and exists(select 1 from game.players where save ? 'esc' and rev=8 and save->>'ruby'='47')")" = t
echo 'PASS escrow abort rolls back the migration and preserves existing saves'
