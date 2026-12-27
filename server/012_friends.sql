-- Public handles are independent of credentials. One row per unordered pair.
begin;
create table game.handles (
 player uuid primary key references game.players on delete cascade,
 tag text not null unique default upper(left(replace(gen_random_uuid()::text,'-',''),10)),
 last_sent timestamptz
);
create table game.friendships (
 sender uuid references game.handles on delete cascade,
 recipient uuid references game.handles on delete cascade,
 accepted boolean not null default false,
 primary key(sender,recipient), check(sender<>recipient)
);
create unique index friend_pair on game.friendships(least(sender,recipient),greatest(sender,recipient));
create index friend_inbox on game.friendships(recipient);
alter table game.handles enable row level security;
alter table game.friendships enable row level security;
revoke all on game.handles,game.friendships from public,anon,authenticated;
create function public.tl_friends(p_code text,p_action text,p_tag text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=game.pid(p_code); peer uuid; mine game.handles; msg text;
begin
 if u is null or game.conf('shop_mode') is distinct from 'test' then return null; end if;
 insert into game.handles(player) values(u) on conflict(player) do nothing;
 select * into mine from game.handles where player=u for update;
 if p_action is distinct from 'list' then
  select player into peer from game.handles where tag=upper(trim(p_tag));
  if peer is null or peer=u then msg:='invalid';
  elsif p_action='send' then
   if mine.last_sent>now()-interval '3 seconds' or
     (select count(*) from game.friendships where sender=u and not accepted)>=30 then msg:='limit';
   else
    insert into game.friendships(sender,recipient) values(u,peer) on conflict do nothing;
    if found then update game.handles set last_sent=now() where player=u;
    else msg:='exists'; end if;
   end if;
  elsif p_action='accept' then
   update game.friendships set accepted=true where recipient=u and sender=peer and not accepted;
  elsif p_action='decline' then
   delete from game.friendships where recipient=u and sender=peer and not accepted;
  elsif p_action='cancel' then
   delete from game.friendships where sender=u and recipient=peer and not accepted;
  elsif p_action='remove' then
   delete from game.friendships where accepted and ((sender=u and recipient=peer) or (sender=peer and recipient=u));
  else return null;
  end if;
 end if;
 return jsonb_build_object('tag',mine.tag,'error',msg,'rows',coalesce((
  select jsonb_agg(jsonb_build_object('tag',h.tag,'name',left(p.name,24),'state',
   case when f.accepted then 'friend' when f.sender=u then 'out' else 'in' end)
   order by f.accepted,f.sender=u,h.tag)
   from game.friendships f join game.handles h on h.player=case when f.sender=u then f.recipient else f.sender end
   join game.players p on p.id=h.player where f.sender=u or f.recipient=u),'[]'::jsonb));
end $$;
revoke all on function public.tl_friends(text,text,text) from public,anon,authenticated;
grant execute on function public.tl_friends(text,text,text) to anon,authenticated;
commit;
