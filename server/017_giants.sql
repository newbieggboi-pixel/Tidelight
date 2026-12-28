begin;
-- Freeze Limited bonuses at cast time.
alter table game.casts add column worn int[];
create function game.cast_gear() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.worn:=coalesce((select worn from game.passport where player=new.player),'{}'::int[]);
 return new;
end $$;
revoke all on function game.cast_gear() from public,anon,authenticated;
create trigger cast_gear before insert on game.casts for each row execute function game.cast_gear();
-- Read the loadout from the issued cast, even if another device has just changed it.
create function public.tl_giant_cast(p_code text,p_zone text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare k uuid:=public.tl_cast(p_code,p_zone);
begin
 return (select jsonb_build_object('ticket',id,'worn',worn) from game.casts where id=k);
end $$;
revoke all on function public.tl_giant_cast(text,text) from public;
grant execute on function public.tl_giant_cast(text,text) to anon,authenticated;
create or replace function public.tl_snapshot(p_code text,p_request uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select public.tl_load(p_code)||jsonb_build_object(
 'meta',p.economy,'now',floor(extract(epoch from now())*1000),
 'previous',(select h.rev from game.save_history h where h.player=p.id and h.request=p_request),
 'goods',coalesce((select jsonb_agg(jsonb_build_object('source',d.source,'ref',d.ref,'goods',d.goods) order by d.source,d.ref) from game.deliveries d where d.player=p.id and not d.delivered),'[]'),
 'casts',coalesce((select jsonb_object_agg(c.id,jsonb_build_object('worn',c.worn,'zone',c.zone,'started',floor(extract(epoch from c.started)*1000),'age',extract(epoch from now()-c.started))) from game.casts c where c.player=p.id and not used and started>now()-interval '1 hour'),'{}'),
 'shared',coalesce((select jsonb_agg(distinct z) from game.room_members m join game.rooms r on r.code=m.room
 join game.room_members host on host.room=m.room and host.player=r.host join game.players h on h.id=r.host
 cross join lateral jsonb_array_elements_text(h.save->'zones') z
 where m.player=p.id and least(m.seen_at,host.seen_at)>now()-interval '100 seconds'),'[]'),
 'party',coalesce((select jsonb_agg(distinct q.player) from game.room_members m join game.room_members q on q.room=m.room
 where m.player=p.id and q.player<>m.player and least(m.seen_at,q.seen_at)>now()-interval '100 seconds'),'[]'))
 from game.players p where p.id=game.pid(p_code)
$$;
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
    if p_item=8 then f.worn[6]:=0; elsif p_item=6 then f.worn[8]:=0; end if;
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
    if f.candy<amount then return jsonb_build_object('error','funds'); end if;
    f.candy:=f.candy-amount;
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
