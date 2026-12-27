-- Additive test release. No backfill from dex, local storage or historic saves.
begin;
create table game.passport(
 player uuid primary key references game.players, seq integer not null default 0,
 last_day date, days integer not null default 0, candy integer not null default 0 check(candy>=0),
 pity integer not null default 0, owned int[] not null default '{}', worn int[] not null default array[0,0,0,0,0,0,0,0],
 stamps text[] not null default '{}', prize integer);
create table game.regatta(
 ticket uuid primary key references game.casts, player uuid not null references game.players,
 fish text not null, grams integer not null check(grams>0), zone text not null, day date not null);
create index regatta_day on game.regatta(day,player);
create index regatta_fish on game.regatta(fish,player,grams);
create table game.fair_history(player uuid references game.players,seq int, action text, prize int, candy int,
 at timestamptz default now(), primary key(player,seq));
alter table game.passport enable row level security;
alter table game.regatta enable row level security;
alter table game.fair_history enable row level security;
revoke all on game.passport,game.regatta,game.fair_history from public,anon,authenticated;

create function public.tl_contest(p_code text,p_zone text) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=game.pid(p_code); k uuid; s game.players;
begin
 if u is null or game.conf('shop_mode') is distinct from 'test' or p_zone is null or p_zone not in ('pond','reef','sea','ice','deep','trench') then return null; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,8));
 select * into s from game.players where id=u;
 if s.economy#>>'{trip,zone}' is distinct from p_zone or not coalesce((s.save->'zones')?p_zone,false)
    or exists(select 1 from game.casts where player=u and started>clock_timestamp()-interval '5 seconds') then return null; end if;
 insert into game.casts(player,zone) values(u,'contest:'||p_zone) returning id into k;
 return k;
end $$;

-- One server roll per landed cast. Keep zero rolls so retries never reroll.
create table game.candy_rolls(
 ticket uuid primary key references game.casts, player uuid not null references game.players,
 amount smallint not null check(amount between 0 and 3), at timestamptz default now());
alter table game.candy_rolls enable row level security;
revoke all on game.candy_rolls from public,anon,authenticated;
create function game.candy_drop() returns int language plpgsql volatile set search_path='' as $$
declare n int;
begin
 -- 255 equiprobable values, 17 per prize and 204 misses.
 loop
   n:=get_byte(uuid_send(gen_random_uuid()),0);
   exit when n<255;
 end loop;
 return case when n<51 then 1+n%3 else 0 end;
end $$;
revoke all on function game.candy_drop() from public,anon,authenticated;
create function public.tl_candy(p_code text,p_casts jsonb) returns int
language sql stable security definer set search_path='' as $$
 select coalesce(sum(amount),0)::int from game.candy_rolls
 where player=game.pid(p_code) and ticket in (select value::uuid from jsonb_array_elements_text(p_casts)) and jsonb_array_length(p_casts)<=256
$$;
revoke all on function public.tl_candy(text,jsonb) from public;
grant execute on function public.tl_candy(text,jsonb) to anon,authenticated;
-- Only tl_commit writes economy. Require a consumed, player-bound contest ticket as well.
create function game.log_regatta() returns trigger language plpgsql security definer set search_path='' as $$
declare e jsonb; earned int;
begin
 if game.conf('shop_mode') is distinct from 'test' then return new; end if;
 with rolls as (
  insert into game.candy_rolls(ticket,player,amount)
   select c.id,new.id,game.candy_drop() from jsonb_array_elements_text(new.economy->'landed') t(id)
    join game.casts c on c.id=t.id::uuid and c.player=new.id and c.used
    on conflict do nothing returning amount
 ) select coalesce(sum(amount),0) into earned from rolls;
 if earned>0 then
  insert into game.passport(player,candy) values(new.id,earned)
  on conflict(player) do update set candy=game.passport.candy+excluded.candy;
 end if;
 for e in select jsonb_array_elements(new.economy->'ranked') loop
  insert into game.regatta
   select c.id,c.player,e->>'fish',(e->>'grams')::integer,e->>'zone',(clock_timestamp() at time zone 'Asia/Bangkok')::date
    from game.casts c where c.id=(e->>'ticket')::uuid and c.player=new.id and c.used and c.zone='contest:'||(e->>'zone')
    on conflict do nothing;
 end loop;
 return new;
end $$;
revoke all on function game.log_regatta() from public,anon,authenticated;
create trigger record_regatta after update of economy on game.players for each row execute function game.log_regatta();

create function public.tl_board(p_code text,p_mode text,p_fish text) returns jsonb
language sql stable security definer set search_path='' as $$
 with me as (select game.pid(p_code) as u),
 scores as (select player,case p_mode when 'weight' then max(grams) when 'dex' then count(distinct fish) else count(*) end points,
 (array_agg(fish order by grams desc,fish))[1] best
 from game.regatta where p_mode='dex' or (p_mode='weight' and fish=p_fish)
 or (p_mode='week' and day>=date_trunc('week',now() at time zone 'Asia/Bangkok')::date) group by player),
 ranks as (select *,dense_rank() over(order by points desc) pos from scores)
 select coalesce(jsonb_agg(jsonb_build_object('name',left(p.name,24),'av',p.save->'av','score',points,'rank',pos,'fish',best,'me',player=u)
 order by pos,p.id),'[]') from ranks join game.players p on p.id=player cross join me
 where game.conf('shop_mode')='test' and u is not null and (pos<=20 or player=u)
$$;

create function public.tl_fair(p_code text,p_action text,p_seq integer,p_item integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=game.pid(p_code); p game.players; f game.passport;
 d date:=(clock_timestamp() at time zone 'Asia/Bangkok')::date;
 wk date:=date_trunc('week',d::timestamp)::date;
 gifts int[]:=array[2,2,2,3,3,3,5]; k int; n int; v int; slot int;
 stamp text; counts int[]; prev bigint; coins bigint;
begin
 if u is null or game.conf('shop_mode') is distinct from 'test' then return null; end if;
 select * into p from game.players where id=u for update;
 insert into game.passport(player) values(u) on conflict do nothing;
 select * into f from game.passport where player=u for update;
 coins:=p.rubies;
 select array[count(*) filter(where day=d),count(distinct fish) filter(where day=d),
 count(*) filter(where day=d and grams>=1000),count(*) filter(where day=d and zone<>'pond')]::int[]
 into counts from game.regatta where player=u and day=d;
 select pos into prev from (select player,dense_rank() over(order by count(*) desc) pos from game.regatta
    where day>=wk-7 and day<wk group by player) q where player=u;
 if p_action is distinct from 'read' then
  if f.seq is distinct from p_seq then return jsonb_build_object('error','stale'); end if;
  f.prize:=null;
  case p_action
   when 'daily' then
    if f.last_day>=d then return jsonb_build_object('error','claimed'); end if;
    k:=1+f.days%7; f.days:=f.days+1; f.last_day:=d;
    f.candy:=f.candy+gifts[k]; coins:=game.post_ruby(u,'daily',d::text,gifts[k]);
   when 'event' then
    if p_item is null or p_item not between 1 and 3 then return null; end if;
    k:=1+((d-date '2026-01-01')%4+4)%4;
    stamp:=d::text||':'||p_item;
    if counts[k]<p_item or stamp=any(f.stamps) then return jsonb_build_object('error','locked'); end if;
    f.stamps:=array_append(f.stamps,stamp); f.candy:=f.candy+1;
   when 'island' then
    if p_item is null or p_item not between 1 and 5 then return null; end if;
    stamp:='island:'||p_item;
    select count(*) into n from game.regatta where player=u and
      (zone=(array['pond','reef','sea','ice','deep'])[p_item] or (p_item=5 and zone='trench'));
    if n<3 or stamp=any(f.stamps) then return jsonb_build_object('error','locked'); end if;
    f.stamps:=array_append(f.stamps,stamp); f.candy:=f.candy+2;
   when 'cup' then
    stamp:='cup:'||(wk-7);
    if prev is null or prev>3 or stamp=any(f.stamps) then return jsonb_build_object('error','locked'); end if;
    f.stamps:=array_append(f.stamps,stamp);
    if not 9=any(f.owned) then f.owned:=array_append(f.owned,9); end if;
   when 'equip' then
    if p_item is null or not p_item=any(f.owned) then return null; end if;
    slot:=(array[1,2,3,4,5,6,7,8,3])[p_item];
    if f.worn[slot]=p_item then f.worn[slot]:=0; else f.worn[slot]:=p_item; end if;
   else
    if p_action is null or p_action not in ('christmas','buy') or game.conf('shop_mode') is distinct from 'test' then return null; end if;
    if p_action='buy' then
     if p_item is null or p_item not between 1 and 8 or p_item=any(f.owned) then return null; end if;
     if f.candy<15 then return null; end if;
     v:=p_item; f.candy:=f.candy-15;
    else
     if f.candy<2 then return null; end if;
     f.candy:=f.candy-2;
     v:=case when f.pity>=9 then 8 else 1+get_byte(uuid_send(gen_random_uuid()),0)%8 end;
     f.pity:=case when v=8 then 0 else f.pity+1 end;
    end if;
    f.prize:=v;
    if v=any(f.owned) then f.candy:=f.candy+1;
    else f.owned:=array_append(f.owned,v); end if;
  end case;
  f.seq:=f.seq+1;
  update game.passport set seq=f.seq,last_day=f.last_day,days=f.days,candy=f.candy,pity=f.pity,owned=f.owned,worn=f.worn,
    stamps=f.stamps,prize=f.prize where player=u;
  insert into game.fair_history(player,seq,action,prize,candy) values(u,f.seq,p_action,f.prize,f.candy);
 end if;
 return (to_jsonb(f)-'player')||jsonb_build_object('ruby',coins,'today',d,'counts',counts,'prev',prev,'week',wk-7,
 'festival',1+((d-date '2026-01-01')%4+4)%4,'until',extract(epoch from ((d+1)::timestamp at time zone 'Asia/Bangkok'))*1000,
 'album',(select jsonb_object_agg(a.event,a.n) from
  (select 1+((day-date '2026-01-01')%4+4)%4 event,count(*) n from game.regatta where player=u group by 1) a),
 'now',extract(epoch from clock_timestamp())*1000,'islands',(select jsonb_object_agg(zone,q.n) from
 (select zone,count(*) n from game.regatta where player=u group by zone) q));
end $$;
revoke all on function public.tl_contest(text,text),public.tl_board(text,text,text),public.tl_fair(text,text,integer,integer) from public,anon,authenticated;
grant execute on function public.tl_contest(text,text),public.tl_board(text,text,text),public.tl_fair(text,text,integer,integer) to anon,authenticated;
commit;
