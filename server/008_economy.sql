-- Apply once in a maintenance window after the opening balances have been reconciled.
-- No legacy save is rewritten on installation. Any failure aborts the whole migration.
begin;
set local lock_timeout = '5s';
lock table game.players, game.grants, game.topups, game.trades in share row exclusive mode;

alter table game.players add column rubies bigint not null default 0 check (rubies between 0 and 9007199254740991),
  add column economy jsonb not null default '{}';
create table game.ruby_ledger (
  id bigint generated always as identity primary key, player uuid not null references game.players,
  source text not null, ref text not null, delta bigint not null, balance bigint not null check(balance>=0),
  at timestamptz not null default clock_timestamp(), unique(player,source,ref)
);
create table game.save_history (
  player uuid not null references game.players, rev integer not null,
  name text not null, save jsonb, economy jsonb not null, rubies bigint not null,
  request uuid, at timestamptz not null default now(),
  primary key(player,rev), unique(player,request)
);
create table game.deliveries (
  player uuid not null references game.players, source text not null, ref text not null,
  goods jsonb not null, delivered boolean not null default false,
  primary key(player,source,ref)
);
create index deliveries_pending on game.deliveries(player) where not delivered;
alter table game.rooms add column caught int not null default 0;
alter table game.room_members add column joined_at timestamptz not null default clock_timestamp();
create table game.casts (
  id uuid primary key default gen_random_uuid(), player uuid not null references game.players,
  zone text not null, started timestamptz not null default clock_timestamp(), used boolean not null default false
);
create index casts_owner on game.casts(player,started);
alter table game.ruby_ledger enable row level security;
alter table game.save_history enable row level security;
alter table game.deliveries enable row level security;
alter table game.casts enable row level security;
revoke all on game.ruby_ledger, game.save_history, game.deliveries, game.casts,
 game.players, game.grants, game.topups, game.trades from public,anon,authenticated,service_role;
revoke all on schema game from public,anon,authenticated;
revoke all on function public.tl_save(text,jsonb,integer,text),public.tl_trade(text,uuid,jsonb,jsonb),
 public.tl_trade_end(text,uuid) from public,anon,authenticated,service_role;

-- Stop rather than guess what was paid or already redeemed beyond the old receipt window.
do $$ begin
 if exists(select 1 from game.players p where
   (p.save->>'esc' is not null)
   or (p.save is not null and jsonb_typeof(p.save)<>'object')
   or (p.save ? 'od' and jsonb_typeof(p.save->'od')<>'array')
   or (p.save ? 'tu' and jsonb_typeof(p.save->'tu')<>'array')
   or (p.save ? 'ruby' and (jsonb_typeof(p.save->'ruby') <> 'number' or p.save->>'ruby' !~ '^[0-9]+$'))
   or (select count(*) from game.grants g where g.player=p.id)>400
   or (select count(*) from game.topups t where t.player=p.id)>400)
 then raise exception 'opening_balance_review_required'; end if;
end $$;
-- One-time conversion of the frozen database snapshot only. Same old dex bonus as clean().
update game.players p set rubies=coalesce((p.save->>'ruby')::bigint,
 (select coalesce(sum(case
 when f in ('leviathan','mammoth','clockwork','stareater') then 8
 when f in ('swan','naga','isle','phoenix','whale','raindragon','orca','pearl','selkie','goldeye','ivory','worldserpent','kraken','angel') then 3
 when f in ('sakura','teapot','jade','bolt','sail','siren','porcelain','ink','stormmarlin','thresher','tigershark','loong','walrus','auroraray','yeti','glacierturtle','jadenaut','wraith','coela','isopod','warhorse','bonewhale','warlord','magmadragon','reindeer','giftsled') then 1 else 0 end),0)
 from jsonb_object_keys(p.save->'dex') f));
insert into game.ruby_ledger(player,source,ref,delta,balance)
 select id,'opening','008',rubies,rubies from game.players;

create function game.post_ruby(u uuid, kind text, k text, n bigint) returns bigint
language plpgsql security definer set search_path='' as $$
declare b bigint;
begin
 select rubies into strict b from game.players where id=u for update;
 if n=0 then return b; end if;
 if b+n<0 then raise exception 'insufficient'; end if;
 insert into game.ruby_ledger(player,source,ref,delta,balance) values(u,kind,k,n,b+n);
 update game.players set rubies=b+n where id=u;
 return b+n;
end $$;
revoke all on function game.post_ruby(uuid,text,text,bigint) from public,anon,authenticated,service_role;

-- tl_judge locks the order and checks admin, review state and slip. A unique grant and
-- this trigger run in the same transaction. A failure rolls back the approval too.
create function game.credit_delivery() returns trigger language plpgsql security definer set search_path='' as $$
declare n bigint;
begin
 if not new.delivered then
   n:=coalesce((new.goods->>'ruby')::bigint,0);
   if n<0 then raise exception 'bad_credit'; end if;
   perform game.post_ruby(new.player,new.source,new.ref,n);
 end if;
 return new;
end $$;
revoke all on function game.credit_delivery() from public,anon,authenticated,service_role;
create trigger credit after insert on game.deliveries for each row execute function game.credit_delivery();
insert into game.deliveries
 select g.player,case when g.order_id is null then 'gift' else 'order' end,coalesce(g.order_id,g.id)::text,g.gives||jsonb_build_object('receipt',g.id),
 coalesce(p.save->'od' @> jsonb_build_array(g.id),false)
 from game.grants g join game.players p on p.id=g.player order by g.id;
insert into game.deliveries
 select t.player,'topup',t.id::text,jsonb_build_object('ruby',t.rubies),
 coalesce(p.save->'tu' ? t.id::text,false)
 from game.topups t join game.players p on p.id=t.player order by t.created_at,t.id;

create function game.enqueue_delivery() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='grants' then
   insert into game.deliveries(player,source,ref,goods) values(new.player,case when new.order_id is null then 'gift' else 'order' end,coalesce(new.order_id,new.id)::text,new.gives||jsonb_build_object('receipt',new.id));
 else
   insert into game.deliveries(player,source,ref,goods) values(new.player,'topup',new.id::text,jsonb_build_object('ruby',new.rubies));
 end if;
 return new;
end $$;
revoke all on function game.enqueue_delivery() from public,anon,authenticated,service_role;
create trigger grant_delivery after insert on game.grants for each row execute function game.enqueue_delivery();
create trigger topup_delivery after insert on game.topups for each row execute function game.enqueue_delivery();

create function game.archive_save() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.rev is distinct from old.rev+1 then raise exception 'bad_revision'; end if;
 insert into game.save_history(player,rev,name,save,economy,rubies,request)
 values(old.id,old.rev,old.name,old.save,old.economy,old.rubies,nullif(current_setting('game.request',true),'')::uuid);
 return new;
end $$;
revoke all on function game.archive_save() from public,anon,authenticated,service_role;
create trigger archive_save before update of save,rev on game.players for each row execute function game.archive_save();

create or replace function public.tl_load(p_code text) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('name',p.name,'rev',p.rev,'at',p.updated_at,'ruby',p.rubies,
 'save',p.save||jsonb_build_object('ruby',p.rubies)) from game.players p where p.id=game.pid(p_code)
$$;
create function public.tl_wallet(p_code text) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('ruby',p.rubies,'pending',exists(select 1 from game.deliveries d where d.player=p.id and not delivered))
 from game.players p where p.id=game.pid(p_code)
$$;
create function public.tl_cast(p_code text,p_zone text) returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=game.pid(p_code); k uuid;
begin
 if u is null or p_zone is null or p_zone not in ('pond','reef','sea','ice','deep','trench','xmas') then return null; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,8));
 if exists(select 1 from game.casts where player=u and started>clock_timestamp()-interval '700 milliseconds') then return null; end if;
 insert into game.casts(player,zone) values(u,p_zone) returning id into k;
 return k;
end $$;
revoke all on function public.tl_load(text),public.tl_wallet(text),public.tl_cast(text,text) from public,anon,authenticated;
grant execute on function public.tl_load(text),public.tl_wallet(text),public.tl_cast(text,text) to anon,authenticated;

-- Only the economy Edge Function can read private inputs and commit verified actions.
create function public.tl_snapshot(p_code text,p_request uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select public.tl_load(p_code)||jsonb_build_object(
 'meta',p.economy,'now',floor(extract(epoch from now())*1000),
 'previous',(select h.rev from game.save_history h where h.player=p.id and h.request=p_request),
 'goods',coalesce((select jsonb_agg(jsonb_build_object('source',d.source,'ref',d.ref,'goods',d.goods) order by d.source,d.ref) from game.deliveries d where d.player=p.id and not d.delivered),'[]'),
 'casts',coalesce((select jsonb_object_agg(c.id,jsonb_build_object('zone',c.zone,'started',floor(extract(epoch from c.started)*1000),'age',extract(epoch from now()-c.started))) from game.casts c where c.player=p.id and not used and started>now()-interval '1 hour'),'{}'),
 'shared',coalesce((select jsonb_agg(distinct z) from game.room_members m join game.rooms r on r.code=m.room
 join game.room_members host on host.room=m.room and host.player=r.host join game.players h on h.id=r.host
 cross join lateral jsonb_array_elements_text(h.save->'zones') z
 where m.player=p.id and least(m.seen_at,host.seen_at)>now()-interval '100 seconds'),'[]'),
 'party',coalesce((select jsonb_agg(distinct q.player) from game.room_members m join game.room_members q on q.room=m.room
 where m.player=p.id and q.player<>m.player and least(m.seen_at,q.seen_at)>now()-interval '100 seconds'),'[]'))
 from game.players p where p.id=game.pid(p_code)
$$;
create function public.tl_commit(p_code text,p_rev integer,p_request uuid,p_save jsonb,p_meta jsonb,p_events jsonb,p_casts jsonb,p_goods jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p game.players; e jsonb; v bigint; i int:=0; s jsonb; k text;
 room_id text; members uuid[]; count_caught integer; cast_at timestamptz;
begin
 select * into p from game.players where id=game.pid(p_code) for update;
 if not found then return jsonb_build_object('ok',false,'why','no_player'); end if;
 if p_request is null or p_rev is distinct from p.rev then
   return jsonb_build_object('ok',false,'why','conflict','committed',
     exists(select 1 from game.save_history where player=p.id and request=p_request));
 end if;
 if jsonb_typeof(p_save) is distinct from 'object' or octet_length(p_save::text)>65536 or octet_length(p_meta::text)>65536 then raise exception 'bad_save'; end if;
 for k in select jsonb_array_elements_text(p_casts) loop
   update game.casts set used=true where player=p.id and id=k::uuid and not used
     and started>now()-interval '1 hour' returning started into cast_at;
   if not found then raise exception 'cast_used'; end if;
   -- Count a verified catch in at most one room. Broadcasts cannot award currency.
   select m.room into room_id from game.room_members m where m.player=p.id
     and m.seen_at>now()-interval '100 seconds' and m.joined_at<=cast_at
     order by m.seen_at desc,m.room limit 1;
   if room_id is not null then
     select caught into count_caught from game.rooms where code=room_id for update;
     select array_agg(player) into members from game.room_members where room=room_id
       and seen_at>now()-interval '100 seconds' and joined_at<=cast_at;
     if cardinality(members) between 2 and 4 then
       count_caught:=count_caught+1;
       if count_caught>=6*cardinality(members)+4 then
         insert into game.deliveries(player,source,ref,goods)
           select unnest(members),'goal',k,'{}'::jsonb;
         count_caught:=0;
       end if;
       update game.rooms set caught=count_caught where code=room_id;
     end if;
   end if;
 end loop;
 for e in select jsonb_array_elements(p_goods) loop
   update game.deliveries set delivered=true where player=p.id and source=e->>'source' and ref=e->>'ref' and not delivered;
   if not found then raise exception 'already_delivered'; end if;
 end loop;
 v:=p.rubies;
 for e in select jsonb_array_elements(p_events) loop
   i:=i+1;
   if e->>'source'='merchant' then
     if (e->>'hour')::bigint<>floor(extract(epoch from clock_timestamp())/3600) or extract(minute from clock_timestamp() at time zone 'UTC')>=15 then raise exception 'closed'; end if;
     k:=(e->>'hour')||':'||(e->>'item');
   else k:=p_request::text||':'||i; end if;
   v:=game.post_ruby(p.id,e->>'source',k,(e->>'delta')::bigint);
 end loop;
 s:=p_save||jsonb_build_object('ruby',v);
 perform set_config('game.request',p_request::text,true);
 update game.players set save=s, economy=p_meta, rev=p.rev+1,updated_at=clock_timestamp(),
 name=coalesce(nullif(btrim(left(s->>'name',24)),''),p.name) where id=p.id;
 return jsonb_build_object('ok',true,'save',s,'rev',p.rev+1,'ruby',v);
end $$;
revoke all on function public.tl_snapshot(text,uuid),public.tl_commit(text,integer,uuid,jsonb,jsonb,jsonb,jsonb,jsonb) from public,anon,authenticated;
grant execute on function public.tl_snapshot(text,uuid),public.tl_commit(text,integer,uuid,jsonb,jsonb,jsonb,jsonb,jsonb) to service_role;

-- A pending trade reserves no fish. Both boxes are checked and swapped under the same locks.
alter table game.trades add column a_rev integer, add column b_rev integer;
create function game.swap_box(s jsonb, outgoing jsonb, incoming jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare box jsonb:=coalesce(s->'box','[]'); f jsonb; ix integer; d jsonb; cap integer;
begin
 if s is null or jsonb_typeof(s->'esc') is distinct from 'null' and s ? 'esc' then return null; end if;
 for f in select jsonb_array_elements(outgoing) loop
   select ord-1 into ix from jsonb_array_elements(box) with ordinality t(item,ord) where item=f limit 1;
   if not found then return null; end if;
   box:=box-ix;
 end loop;
 box:=box||incoming;
 cap:=(array[10,16,24,36,60,90])[1+coalesce((s#>>'{gear,box}')::integer,0)];
 if cap is null or jsonb_array_length(box)>cap then return null; end if;
 d:=coalesce(s->'dex','{}');
 for f in select jsonb_array_elements(incoming) loop
   d:=jsonb_set(d,array[f->>'id'],jsonb_build_object('n',coalesce((d->(f->>'id')->>'n')::int,1),
     's',greatest((d->(f->>'id')->>'s')::numeric,(f->>'s')::numeric)));
 end loop;
 return s||jsonb_build_object('box',box,'dex',d);
end $$;
revoke all on function game.swap_box(jsonb,jsonb,jsonb) from public,anon,authenticated,service_role;
create function public.tl_exchange(p_code text,p_id uuid,p_peer uuid,p_rev int,p_give jsonb,p_get jsonb,p_cancel boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=game.pid(p_code); t game.trades; a game.players; b game.players; sa jsonb; sb jsonb;
begin
 if u is null or p_id is null or p_peer is null or u=p_peer or p_rev is null
   or not coalesce(game.ok_offer(p_give) and game.ok_offer(p_get),false) or p_give||p_get='[]'::jsonb
 then return jsonb_build_object('status','bad'); end if;
 perform pg_advisory_xact_lock(hashtextextended(p_id::text,9));
 select * into t from game.trades where id=p_id for update;
 if found then
   if not ((t.a=u and t.b=p_peer) or (t.b=u and t.a=p_peer)) or t.a_rev is null then return jsonb_build_object('status','bad'); end if;
   if t.status<>'pending' then return jsonb_build_object('status',t.status); end if;
   if p_cancel or t.created_at<now()-interval '5 minutes' then
     update game.trades set status='cancelled' where id=p_id;
     return jsonb_build_object('status','cancelled');
   end if;
   if u=t.a then return jsonb_build_object('status','pending'); end if;
 end if;
 if not exists(select 1 from game.room_members m join game.room_members q on q.room=m.room
   where m.player=u and q.player=p_peer and least(m.seen_at,q.seen_at)>now()-interval '100 seconds') then return jsonb_build_object('status','bad'); end if;
 perform 1 from game.players where id in (u,p_peer) order by id for update;
 if t.id is null then
   select * into a from game.players where id=u;
   if p_rev<>a.rev or game.swap_box(a.save,p_give,p_get) is null then return jsonb_build_object('status','bad'); end if;
   insert into game.trades(id,a,b,a_give,b_give,a_rev,status)
   values(p_id,u,p_peer,p_give,p_get,p_rev,case when p_cancel then 'cancelled' else 'pending' end) returning * into t;
 else
   select * into a from game.players where id=t.a;
   select * into b from game.players where id=t.b;
   if p_rev=b.rev and t.a_rev=a.rev and t.a_give=p_get and t.b_give=p_give then
     sa:=game.swap_box(a.save,t.a_give,t.b_give);
     sb:=game.swap_box(b.save,t.b_give,t.a_give);
   end if;
   t.status:='cancelled';
   if sa is not null and sb is not null then
     update game.players set save=case when id=t.a then sa else sb end, rev=rev+1, updated_at=now() where id in (t.a,t.b);
     t.status:='done';
   end if;
   update game.trades set status=t.status,b_rev=b.rev where id=p_id;
 end if;
 return jsonb_build_object('status',t.status);
end $$;
revoke all on function public.tl_exchange(text,uuid,uuid,int,jsonb,jsonb,boolean) from public;
grant execute on function public.tl_exchange(text,uuid,uuid,int,jsonb,jsonb,boolean) to anon,authenticated;
commit;
