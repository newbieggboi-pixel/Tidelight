-- แจ้งบั๊กจากในเกม: ผู้เล่นส่งได้ แอดมินเท่านั้นที่อ่านได้ | ไม่แตะเซฟหรือยอดเงิน
create table game.bugs (id bigint generated always as identity primary key, player uuid references game.players(id) on delete set null, name text not null, txt text not null check (length(txt) between 5 and 500), info jsonb not null default '{}', at timestamptz not null default now(), done boolean not null default false);
create index bugs_open on game.bugs (done, id desc); create index bugs_player on game.bugs (player, at);
alter table game.bugs enable row level security; revoke all on game.bugs from public, anon, authenticated;
create function public.tl_bug(p_code text, p_text text, p_info jsonb default '{}') returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); t text := btrim(left(coalesce(p_text, ''), 500)); i jsonb; begin
  if u is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
  if length(t) < 5 then return jsonb_build_object('ok', false, 'why', 'short'); end if;
  perform pg_advisory_xact_lock(hashtextextended('bug:' || u, 0));
  if (select count(*) from game.bugs b where b.player = u and b.at > now() - interval '1 hour') >= 5 or (select count(*) from game.bugs b where b.at > now() - interval '1 hour') >= 300 then return jsonb_build_object('ok', false, 'why', 'too_many'); end if;
  if jsonb_typeof(p_info) = 'object' then select jsonb_object_agg(e.key, left(e.value, 300)) into i from jsonb_each_text(p_info) e where e.key in ('ver', 'place', 'device', 'screen', 'lv', 'rod', 'err'); end if;
  insert into game.bugs(player, name, txt, info) select u, coalesce(p.name, 'Guest'), t, coalesce(i, '{}') from game.players p where p.id = u; return jsonb_build_object('ok', true);
end $$;
create function public.tl_admin_bugs(p_code text, p_done boolean default false) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin if game.is_admin(p_code) is null then return null; end if;
  return jsonb_build_object('open', (select count(*) from game.bugs where not done), 'list', (select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'name', b.name, 'txt', b.txt, 'info', b.info, 'at', b.at, 'done', b.done) order by b.id desc), '[]') from (select * from game.bugs where done = coalesce(p_done, false) order by id desc limit 100) b)); end $$;
create function public.tl_bug_done(p_code text, p_id bigint, p_done boolean) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin if game.is_admin(p_code) is null then return null; end if; update game.bugs set done = coalesce(p_done, true) where id = p_id; return jsonb_build_object('ok', found); end $$;
revoke all on function public.tl_bug(text, text, jsonb), public.tl_admin_bugs(text, boolean), public.tl_bug_done(text, bigint, boolean) from public, anon, authenticated;
grant execute on function public.tl_bug(text, text, jsonb), public.tl_admin_bugs(text, boolean), public.tl_bug_done(text, bigint, boolean) to anon, authenticated;
