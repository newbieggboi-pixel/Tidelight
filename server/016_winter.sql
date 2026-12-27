begin;
-- Count only increments accepted by the existing server heartbeat.
create table game.winter_time(player uuid primary key references game.players on delete cascade,
 seconds integer not null check(seconds between 0 and 10800));
alter table game.winter_time enable row level security;
revoke all on game.winter_time from public,anon,authenticated,service_role;
create function game.winter_tick() returns trigger language plpgsql security definer set search_path='' as $$
declare delta integer:=new.secs-case when tg_op='INSERT' then 0 else old.secs end;
begin
 if delta>0 and delta<=90 then
  insert into game.winter_time values(new.player,delta)
  on conflict(player) do update set seconds=least(10800,game.winter_time.seconds+excluded.seconds)
  where game.winter_time.seconds<10800;
 end if;
 return new;
end $$;
revoke all on function game.winter_tick() from public,anon,authenticated,service_role;
create trigger winter_progress after insert or update of secs on game.play_day
 for each row execute function game.winter_tick();
alter table game.fair_history add column results integer[];
create or replace function public.tl_fair(p_code text,p_action text,p_seq integer,p_item integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=game.pid(p_code); p game.players; f game.passport;
 d date:=(clock_timestamp() at time zone 'Asia/Bangkok')::date;
 wk date:=date_trunc('week',d::timestamp)::date;
 gifts int[]:=array[2,2,2,3,3,3,5]; k int; n int; v int; slot int;
 played integer; draws integer[]:='{}'; amount integer;
 stamp text; counts int[]; prev bigint; coins bigint;
begin
 if u is null then return null; end if;
 select * into p from game.players where id=u for update;
 insert into game.passport(player) values(u) on conflict do nothing;
 select * into f from game.passport where player=u for update;
 select coalesce((select seconds from game.winter_time where player=u),0) into played;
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
    slot:=(array[1,2,3,4,5,6,7,8,3,5])[p_item];
    if f.worn[slot]=p_item then f.worn[slot]:=0; else f.worn[slot]:=p_item; end if;
   when 'online' then
    if p_item is null or p_item not in (15,30,60,120,180) then return null; end if;
    stamp:='winter:'||p_item;
    if played<60*p_item or stamp=any(f.stamps) then return jsonb_build_object('error','locked'); end if;
    f.stamps:=array_append(f.stamps,stamp);
    if p_item=180 then
     if not 10=any(f.owned) then f.owned:=array_append(f.owned,10); end if;
     f.worn[5]:=10;
    else
     f.candy:=f.candy+case p_item when 15 then 2 when 30 then 3 when 60 then 5 when 120 then 10 end;
    end if;
   when 'christmas','christmas10' then
    amount:=case when p_action='christmas10' then 10 else 1 end;
    if f.candy<2*amount then return jsonb_build_object('error','funds'); end if;
    f.candy:=f.candy-2*amount;
    for j in 1..amount loop
     v:=case when f.pity>=9 then 8 else 1+get_byte(uuid_send(gen_random_uuid()),0)%8 end;
     f.pity:=case when v=8 then 0 else f.pity+1 end;
     f.prize:=v;
     draws:=array_append(draws,v);
     if v=any(f.owned) then f.candy:=f.candy+1;
     else f.owned:=array_append(f.owned,v); end if;
    end loop;
   else return null;
  end case;
  f.seq:=f.seq+1;
  update game.passport set seq=f.seq,last_day=f.last_day,days=f.days,candy=f.candy,pity=f.pity,owned=f.owned,worn=f.worn,
    stamps=f.stamps,prize=f.prize where player=u;
  insert into game.fair_history(player,seq,action,prize,candy,results) values(u,f.seq,p_action,f.prize,f.candy,draws);
 end if;
 return (to_jsonb(f)-'player')||jsonb_build_object('seconds',played,'draws',draws,
 'recent',(select h.results from game.fair_history h where h.player=u and cardinality(h.results)>0 order by seq desc limit 1),
 'ruby',coins,'today',d,'counts',counts,'prev',prev,'week',wk-7,
 'festival',1+((d-date '2026-01-01')%4+4)%4,'until',extract(epoch from ((d+1)::timestamp at time zone 'Asia/Bangkok'))*1000,
 'album',(select jsonb_object_agg(a.event,a.n) from
  (select 1+((day-date '2026-01-01')%4+4)%4 event,count(*) n from game.regatta where player=u group by 1) a),
 'now',extract(epoch from clock_timestamp())*1000,'islands',(select jsonb_object_agg(zone,q.n) from
 (select zone,count(*) n from game.regatta where player=u group by zone) q));
end $$;
commit;
