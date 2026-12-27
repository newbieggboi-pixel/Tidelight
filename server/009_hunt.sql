-- 008 required. The ordinary tl_cast allowlist excludes both special ticket tags.
begin;
create function public.tl_hunt_cast(p_code text,p_kind text) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=game.pid(p_code); s jsonb; ticket uuid;
begin
  if u is null or p_kind is null or p_kind not in ('carrier','keeper') then return null; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,8));
  select save into s from game.players where id=u;
  if s is null or coalesce((s#>>'{gear,line}')::int,0)<2
    or coalesce((s->>'depth')::numeric,0)<115
    or exists(select 1 from game.casts where player=u and started>clock_timestamp()-interval '700 milliseconds')
    then return null; end if;
  if p_kind='carrier' then
    if coalesce(s->>'hunt','0')<>'0' or s->>'bait' is distinct from 'dough'
      or coalesce((s#>>'{baits,dough}')::int,0)<1
      or coalesce((s->>'min')::numeric,0)<430 or (s->>'min')::numeric>=1010 then return null; end if;
  elsif s->>'hunt' is distinct from '1' then return null;
  end if;
  insert into game.casts(player,zone) values(u,'pond:'||p_kind) returning id into ticket;
  return ticket;
end $$;
revoke all on function public.tl_hunt_cast(text,text) from public,anon,authenticated;
grant execute on function public.tl_hunt_cast(text,text) to anon,authenticated;
commit;
