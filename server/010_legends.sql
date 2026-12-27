-- Additive. No changes to existing saves, balances or the Ring Keeper RPC.
begin;
create function public.tl_legend_cast(p_code text,p_kind text) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=game.pid(p_code); s jsonb; ticket uuid; z text; bait text;
begin
  z:=case p_kind when 'tidebloom' then 'reef' when 'volteel' then 'sea'
    when 'frosttitan' then 'ice' when 'moonveil' then 'deep' when 'wreckking' then 'trench'
    when 'layer' then 'reef' when 'spindle' then 'reef' when 'horse' then 'reef' end;
  if u is null or z is null then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,8));
  select save into s from game.players where id=u;
  if s is null or not coalesce((s->'zones') ? z,false)
    or (s#>'{legends,won}') ? p_kind or (s#>'{legends,petals}') ? p_kind
    or exists(select 1 from game.casts where player=u and started>clock_timestamp()-interval '700 milliseconds')
    then return null; end if;
  if z in ('ice','trench') and coalesce((s#>>'{gear,sonar}')::int,0)<1 then return null; end if;
  if z='trench' and coalesce((s#>>'{legends,maps}')::int,0)<3 then return null; end if;
  if z='deep' and coalesce((s->>'lamp')::boolean,false) then return null; end if;
  if p_kind='tidebloom' and coalesce(jsonb_array_length(s#>'{legends,petals}'),0)<>3 then return null; end if;
  bait:=case p_kind when 'layer' then 'dough' when 'spindle' then 'shrimp' when 'horse' then 'glow' end;
  if bait is not null and (s->>'bait' is distinct from bait or coalesce((s->'baits'->>bait)::int,0)<1) then return null; end if;
  -- Bind the saved clock and target depth at issue time, without changing tl_snapshot.
  if s->>'day' is null or s->>'min' is null or s->>'depth' is null then return null; end if;
  insert into game.casts(player,zone) values(u,concat_ws(':',z,p_kind,s->>'day',s->>'min',s->>'depth')) returning id into ticket;
  return ticket;
end $$;
revoke all on function public.tl_legend_cast(text,text) from public,anon,authenticated;
grant execute on function public.tl_legend_cast(text,text) to anon,authenticated;
commit;
