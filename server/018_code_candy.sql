-- รหัสของขวัญให้แคนดี้คริสต์มาสได้ด้วย (สูงสุด 1,000 ต่อรหัส) | รหัสเดิมและการใช้เดิมไม่เปลี่ยน
drop function public.tl_code_new(text, text, int, int, int, int, int);
create or replace function public.tl_code_new(p_code text, p_key text, p_coins int, p_ruby int, p_lv int default 1, p_max int default null, p_days int default null, p_candy int default 0) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare n text := upper(regexp_replace(left(coalesce(p_key, ''), 60), '[\s-]', '', 'g')); a int := coalesce(p_coins, 0); r int := coalesce(p_ruby, 0); d int := coalesce(p_candy, 0); begin
  if game.is_admin(p_code) is null then return null; end if;
  if n !~ '^[A-Z0-9]{3,20}$' then return jsonb_build_object('ok', false, 'why', 'bad_key'); end if;
  if a not between 0 and 100000 or r not between 0 and 500 or d not between 0 and 1000 or a + r + d = 0 then return jsonb_build_object('ok', false, 'why', 'bad_gives'); end if;
  if coalesce(p_lv, 1) not between 1 and 60 then return jsonb_build_object('ok', false, 'why', 'bad_lv'); end if;
  if p_max not between 1 and 1000000 or p_days not between 1 and 365 then return jsonb_build_object('ok', false, 'why', 'bad_max'); end if;
  insert into game.codes(code, name, gives, min_lv, max_uses, ends_at) values (n, 'รหัส ' || n, jsonb_strip_nulls(jsonb_build_object('coins', nullif(a, 0), 'ruby', nullif(r, 0), 'candy', nullif(d, 0))), coalesce(p_lv, 1), p_max, now() + make_interval(days => p_days)) on conflict (code) do nothing;
  if not found then return jsonb_build_object('ok', false, 'why', 'taken'); end if; return jsonb_build_object('ok', true, 'code', n);
end $$;
revoke all on function public.tl_code_new(text, text, int, int, int, int, int, int) from public, anon, authenticated; grant execute on function public.tl_code_new(text, text, int, int, int, int, int, int) to anon, authenticated;
create or replace function public.tl_redeem(p_code text, p_key text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); n text := upper(regexp_replace(left(coalesce(p_key, ''), 60), '[\s-]', '', 'g')); c game.codes; g game.grants; k text; i text := 'gift' || game.ip(); begin
  if u is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if; k := 'gift:' || u;
  if game.hot(k, 10) or game.hot(i, 60) then return jsonb_build_object('ok', false, 'why', 'too_many'); end if;      -- กันสุ่มเดารหัส นับเฉพาะครั้งที่ผิด
  select * into c from game.codes q where q.code = n and q.active for update;
  if not found then insert into game.tries(key) values (k), (i); return jsonb_build_object('ok', false, 'why', 'bad'); end if;
  if exists (select 1 from game.code_uses q where q.code = n and q.player = u) then return jsonb_build_object('ok', false, 'why', 'used'); end if;
  if c.ends_at <= now() then return jsonb_build_object('ok', false, 'why', 'ended'); end if;
  if c.max_uses is not null and (select count(*) from game.code_uses q where q.code = n) >= c.max_uses then return jsonb_build_object('ok', false, 'why', 'full'); end if;
  if coalesce((select game.level_of(p.save) from game.players p where p.id = u), 1) < c.min_lv then return jsonb_build_object('ok', false, 'why', 'level', 'need', c.min_lv); end if;
  insert into game.code_uses(code, player) values (n, u);
  insert into game.grants(player, order_id, name, gives) values (u, null, c.name, c.gives) returning * into g;
  if coalesce((c.gives->>'candy')::int, 0) > 0 then    -- แคนดี้เก็บฝั่งเซิร์ฟเวอร์ที่ passport ไม่ได้อยู่ในเซฟ
    insert into game.passport(player, candy) values (u, (c.gives->>'candy')::int) on conflict (player) do update set candy = game.passport.candy + excluded.candy; end if;
  return jsonb_build_object('ok', true, 'got', jsonb_build_array(jsonb_build_object('id', g.id, 'order', null, 'name', g.name, 'gives', g.gives)));
end $$;
