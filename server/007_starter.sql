-- แพ็กมือใหม่: เพิ่มเบ็ด Epic และซื้อได้บัญชีละครั้ง (ออเดอร์ทดสอบไม่นับ) | ไม่แตะเซฟผู้เล่น
alter table game.goods add column if not exists once boolean not null default false;
create or replace function game.had(u uuid, p_good text) returns boolean language sql stable set search_path = '' as $$ select exists (select 1 from game.orders o where o.player = u and o.good = p_good and not o.test and o.status in ('review','done')) $$;
revoke all on function game.had(uuid, text) from public, anon, authenticated;
create or replace function public.tl_shop(p_code text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); m text := coalesce(game.conf('shop_mode'), 'off'); r text; op boolean; begin
  if u is null then return null; end if; r := game.role_of(u); op := m = 'live' or m = 'test' and r is not null;
  perform game.nudge();
  return jsonb_build_object('mode', case when op then m else 'off' end, 'login', exists (select 1 from game.logins l where l.player = u),
    'goods', case when op then (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'descr', g.descr, 'price', g.price, 'gives', g.gives, 'icon', g.icon, 'once', g.once, 'had', g.once and game.had(u, g.id)) order by g.sort, g.id), '[]') from game.goods g where g.active and (not g.owner_only or r = 'admin')) else '[]' end,
    'orders', (select coalesce(jsonb_agg(game.order_json(o) order by o.id desc), '[]') from (select * from game.orders q where q.player = u and q.status <> 'cancel' order by q.id desc limit 30) o),
    'got', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'order', t.order_id, 'name', t.name, 'gives', t.gives) order by t.id), '[]') from (select * from game.grants k where k.player = u order by k.id desc limit 300) t));
end $$;
create or replace function public.tl_buy(p_code text, p_good text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); m text := coalesce(game.conf('shop_mode'), 'off'); r text; g game.goods; o game.orders; t boolean; begin
  if u is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if; r := game.role_of(u); t := m = 'test';
  if not (m = 'live' or t and r is not null) then return jsonb_build_object('ok', false, 'why', 'closed'); end if;
  if not t and not exists (select 1 from game.logins l where l.player = u) then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text, 6));
  select * into g from game.goods q where q.id = p_good and q.active and (not q.owner_only or r = 'admin'); if not found then return jsonb_build_object('ok', false, 'why', 'gone'); end if;
  if g.once and not t and game.had(u, g.id) then return jsonb_build_object('ok', false, 'why', 'once'); end if;
  update game.orders set status = 'cancel' where player = u and good = g.id and status = 'wait' and (expires_at < now() or test <> t);
  select * into o from game.orders q where q.player = u and q.good = g.id and q.status = 'wait'; if found then return jsonb_build_object('ok', true, 'old', true, 'order', game.order_json(o)); end if;
  if (select count(*) from game.orders q where q.player = u and q.status in ('wait','review') and q.expires_at > now()) >= 5 or (select count(*) from game.orders q where q.player = u and q.created_at > now() - interval '1 hour') >= 15 then return jsonb_build_object('ok', false, 'why', 'many'); end if;
  insert into game.orders(player, buyer, test, good, name, price, gives, payload, payee) values (u,
    coalesce((select c.uname from game.creds c where c.player = u), (select p.name from game.players p where p.id = u)) || ' (' || left(u::text, 8) || ')', t, g.id, g.name, g.price, g.gives,
    case when t then 'TIDELIGHT TEST ORDER - DO NOT PAY' else game.promptpay(game.conf('pp_id'), g.price) end, case when t then 'โหมดทดสอบ' else game.conf('pp_name') end) returning * into o;
  return jsonb_build_object('ok', true, 'order', game.order_json(o));
end $$;
update game.goods set once = true, sort = 0, descr = 'เบ็ด Epic คันมังกรวารี รูบี้ 10 เหรียญ 1,000 และเหยื่อดาวตก 6', gives = '{"rods":["dragon"],"ruby":10,"coins":1000,"baits":{"star":6}}' where id = 'start1';
