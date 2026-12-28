begin;
-- One Bangkok 10:00 boundary for check-in, festival catches and weekly rankings.
create or replace function game.festival_day(t timestamptz) returns date
language sql stable set search_path='' as $$
 select ((t at time zone 'Asia/Bangkok')-interval '10 hours')::date
$$;
revoke all on function game.festival_day(timestamptz) from public,anon,authenticated;

create or replace function game.log_regatta() returns trigger language plpgsql security definer set search_path='' as $$
declare e jsonb; earned int;
begin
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
   select c.id,c.player,e->>'fish',(e->>'grams')::integer,e->>'zone',game.festival_day(clock_timestamp())
    from game.casts c where c.id=(e->>'ticket')::uuid and c.player=new.id and c.used and c.zone='contest:'||(e->>'zone')
    on conflict do nothing;
 end loop;
 return new;
end $$;
create or replace function public.tl_board(p_code text,p_mode text,p_fish text) returns jsonb
language sql stable security definer set search_path='' as $$
 with me as (select game.pid(p_code) as u),
 scores as (select player,case p_mode when 'weight' then max(grams) when 'dex' then count(distinct fish) else count(*) end points,
 (array_agg(fish order by grams desc,fish))[1] best
 from game.regatta where p_mode='dex' or (p_mode='weight' and fish=p_fish)
 or (p_mode='week' and day>=date_trunc('week',game.festival_day(now())::timestamp)::date) group by player),
 ranks as (select *,dense_rank() over(order by points desc) pos from scores)
 select coalesce(jsonb_agg(jsonb_build_object('name',left(p.name,24),'av',p.save->'av','score',points,'rank',pos,'fish',best,'me',player=u)
 order by pos,p.id),'[]') from ranks join game.players p on p.id=player cross join me
 where u is not null and (pos<=20 or player=u)
$$;

create or replace function public.tl_fair(p_code text,p_action text,p_seq integer,p_item integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 u uuid:=game.pid(p_code); p game.players; f game.passport;
 instant timestamptz; d date; wk date;
 gifts int[]:=array[2,2,2,3,3,3,5]; k int; n int; v int; slot int;
 played integer; draws integer[]:='{}'; amount integer; remaining integer[];
 prices constant integer[]:=array[1,5,7,10,12,15,20,20];
 stamp text; counts int[]; prev bigint; coins bigint;
begin
 if u is null then return null; end if;
 select * into p from game.players where id=u for update;
 insert into game.passport(player) values(u) on conflict do nothing;
 select * into f from game.passport where player=u for update;
 instant:=clock_timestamp();
 d:=game.festival_day(instant);
 wk:=date_trunc('week',d::timestamp)::date;
 -- A midnight-era check-in before 10 belongs to the preceding game day.
 -- Preserve counters and legacy records, even if older history is missing.
 if f.last_day is not null then
  f.last_day:=coalesce((select game.festival_day(h.at) from game.fair_history h
   where h.player=u and h.action='daily' order by h.seq desc limit 1),f.last_day);
 end if;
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
    f.candy:=f.candy+gifts[k]; coins:=game.post_ruby(u,'daily','10h:'||d::text,gifts[k]);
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
   when 'winter8' then
    select array(select id from generate_series(1,8) id where not (id=any(f.owned))) into remaining;
    n:=cardinality(remaining);
    if n=0 then return jsonb_build_object('error','complete'); end if;
    -- Never debit a different round from the one shown on the button.
    if p_item is distinct from 9-n then return jsonb_build_object('error','stale'); end if;
    amount:=prices[9-n];
    if f.candy<amount then return jsonb_build_object('error','funds'); end if;
    select id into v from unnest(remaining) id order by gen_random_uuid() limit 1;
    f.candy:=f.candy-amount;
    f.prize:=v;
    f.owned:=array_append(f.owned,v);
    draws:=array[v];
   else return null;
  end case;
  f.seq:=f.seq+1;
  update game.passport set seq=f.seq,last_day=f.last_day,days=f.days,candy=f.candy,pity=f.pity,owned=f.owned,worn=f.worn,
    stamps=f.stamps,prize=f.prize where player=u;
  insert into game.fair_history(player,seq,action,prize,candy,results,at) values(u,f.seq,p_action,f.prize,f.candy,draws,instant);
 end if;
 return (to_jsonb(f)-'player')||jsonb_build_object('winterPrices',prices,'seconds',played,'draws',draws,
 'recent',(select h.results from game.fair_history h where h.player=u and cardinality(h.results)>0 order by seq desc limit 1),
 'ruby',coins,'today',d,'counts',counts,'prev',prev,'week',wk-7,
 'festival',1+((d-date '2026-01-01')%4+4)%4,'until',extract(epoch from (((d+1)+time '10:00') at time zone 'Asia/Bangkok'))*1000,
 'album',(select jsonb_object_agg(a.event,a.n) from
  (select 1+((day-date '2026-01-01')%4+4)%4 event,count(*) n from game.regatta where player=u group by 1) a),
 'now',extract(epoch from instant)*1000,'islands',(select jsonb_object_agg(zone,q.n) from
 (select zone,count(*) n from game.regatta where player=u group by zone) q));
end $$;
commit;
