-- แอดมินสร้าง เปิด และปิดรหัสของขวัญ | ตรวจสิทธิ์ทุกครั้ง ไม่ใช่แอดมินได้ null | แก้ของในรหัสเดิมไม่ได้ (ปิดแล้วสร้างใหม่) เพื่อให้ทุกคนได้ของเท่ากัน
create or replace function public.tl_admin_codes(p_code text) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin if game.is_admin(p_code) is null then return null; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('code', c.code, 'name', c.name, 'gives', c.gives, 'lv', c.min_lv, 'max', c.max_uses, 'end', c.ends_at, 'on', c.active, 'n', (select count(*) from game.code_uses q where q.code = c.code),
    'st', case when not c.active then 'off' when c.ends_at <= now() then 'ended' when c.max_uses <= (select count(*) from game.code_uses q where q.code = c.code) then 'full' else 'on' end) order by c.created_at desc), '[]') from (select * from game.codes order by created_at desc limit 100) c);
end $$;
create or replace function public.tl_code_new(p_code text, p_key text, p_coins int, p_ruby int, p_lv int default 1, p_max int default null, p_days int default null) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare n text := upper(regexp_replace(left(coalesce(p_key, ''), 60), '[\s-]', '', 'g')); a int := coalesce(p_coins, 0); r int := coalesce(p_ruby, 0); begin
  if game.is_admin(p_code) is null then return null; end if;
  if n !~ '^[A-Z0-9]{3,20}$' then return jsonb_build_object('ok', false, 'why', 'bad_key'); end if;
  if a not between 0 and 100000 or r not between 0 and 500 or a + r = 0 then return jsonb_build_object('ok', false, 'why', 'bad_gives'); end if;
  if coalesce(p_lv, 1) not between 1 and 60 then return jsonb_build_object('ok', false, 'why', 'bad_lv'); end if;
  if p_max not between 1 and 1000000 or p_days not between 1 and 365 then return jsonb_build_object('ok', false, 'why', 'bad_max'); end if;
  insert into game.codes(code, name, gives, min_lv, max_uses, ends_at) values (n, 'รหัส ' || n, jsonb_strip_nulls(jsonb_build_object('coins', nullif(a, 0), 'ruby', nullif(r, 0))), coalesce(p_lv, 1), p_max, now() + make_interval(days => p_days)) on conflict (code) do nothing;
  if not found then return jsonb_build_object('ok', false, 'why', 'taken'); end if; return jsonb_build_object('ok', true, 'code', n);
end $$;
create or replace function public.tl_code_on(p_code text, p_key text, p_on boolean) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin if game.is_admin(p_code) is null then return null; end if; update game.codes set active = coalesce(p_on, false) where code = p_key; return jsonb_build_object('ok', found); end $$;
revoke all on function public.tl_admin_codes(text), public.tl_code_new(text, text, int, int, int, int, int), public.tl_code_on(text, text, boolean) from public, anon, authenticated;
grant execute on function public.tl_admin_codes(text), public.tl_code_new(text, text, int, int, int, int, int), public.tl_code_on(text, text, boolean) to anon, authenticated;
