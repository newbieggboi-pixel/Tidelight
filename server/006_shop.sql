-- ร้านค้า PromptPay แบบแอดมินตรวจเอง: ตารางแยกทั้งหมด ไม่แก้ game.players และฟังก์ชันเซฟ
-- ยอดเงินเก็บเป็นสตางค์ (จำนวนเต็ม) | โหมดร้าน: off ปิด, test ทดสอบ (เฉพาะ game.staff), live ขายจริง
create extension if not exists pg_net;
create table game.goods (id text primary key, name text not null, descr text not null default '', price int not null check (price between 100 and 1000000), gives jsonb not null, icon text not null default 'ruby', sort int not null default 0, active boolean not null default true, owner_only boolean not null default false);
create table game.orders (id bigint generated always as identity (start with 1001) primary key, player uuid references game.players(id) on delete set null, buyer text not null, status text not null default 'wait' check (status in ('wait','review','done','reject','cancel')), test boolean not null, good text not null, name text not null, price int not null, gives jsonb not null, payload text not null, payee text not null default '', created_at timestamptz not null default now(), expires_at timestamptz not null default now() + interval '1 day', sent_at timestamptz, judged_at timestamptz, judged_by uuid, reason text, seen boolean not null default true, tries int not null default 0, slip bigint);
create unique index orders_one_open on game.orders (player, good) where status = 'wait';          -- กดซื้อซ้ำ = ได้ออเดอร์เดิม
create index orders_player on game.orders (player, id desc); create index orders_review on game.orders (sent_at) where status = 'review';
create table game.slips (id bigint generated always as identity primary key, order_id bigint not null references game.orders(id), sha bytea not null, ref text, jpg bytea, state text not null default 'review' check (state in ('review','ok','no')), at timestamptz not null default now());
create unique index slips_sha on game.slips (sha) where state <> 'no'; create unique index slips_ref on game.slips (ref) where ref is not null and state <> 'no'; create index slips_order on game.slips (order_id);
create table game.grants (id bigint generated always as identity primary key, player uuid not null references game.players(id) on delete cascade, order_id bigint not null unique references game.orders(id), name text not null, gives jsonb not null, at timestamptz not null default now());   -- ของที่เข้าไอดีแล้ว: 1 ออเดอร์ได้แถวเดียวเสมอ
create index grants_player on game.grants (player, id);
create table game.notices (id bigint generated always as identity primary key, kind text not null, slip_id bigint unique references game.slips(id), order_id bigint references game.orders(id), state text not null default 'new' check (state in ('new','claim','sent','fail')), tries int not null default 0, at timestamptz not null default now(), done_at timestamptz);
alter table game.goods enable row level security; alter table game.orders enable row level security; alter table game.slips enable row level security; alter table game.grants enable row level security; alter table game.notices enable row level security;
revoke all on game.goods, game.orders, game.slips, game.grants, game.notices from public, anon, authenticated;

create or replace function game.conf(p_k text) returns text language sql stable set search_path = '' as $$ select s.v from game.setting s where s.k = p_k $$;
create or replace function game.conf_set(p_k text, p_v text) returns void language sql volatile set search_path = '' as $$ insert into game.setting(k, v) values (p_k, p_v) on conflict (k) do update set v = excluded.v $$;
create or replace function game.role_of(u uuid) returns text language sql stable set search_path = '' as $$ select s.role from game.staff s where s.player = u $$;
create or replace function game.is_admin(p_code text) returns uuid language sql stable set search_path = '' as $$ select s.player from game.staff s where s.player = game.pid(p_code) and s.role = 'admin' $$;

-- QR พร้อมเพย์มาตรฐาน EMVCo ระบุยอด
create or replace function game.crc16(p text) returns text language plpgsql immutable set search_path = '' as $$
declare c int := 65535; i int; j int; begin
  for i in 1..length(p) loop c := c # (ascii(substr(p, i, 1)) << 8); for j in 1..8 loop c := case when c & 32768 <> 0 then ((c << 1) # 4129) & 65535 else (c << 1) & 65535 end; end loop; end loop;
  return upper(lpad(to_hex(c), 4, '0')); end $$;
create or replace function game.tlv(t text, v text) returns text language sql immutable set search_path = '' as $$ select t || lpad(length(v)::text, 2, '0') || v $$;
create or replace function game.promptpay(p_id text, p_satang int) returns text language plpgsql immutable set search_path = '' as $$
declare a text; b text; begin
  if p_id !~ '^(0[0-9]{9}|[0-9]{13}|[0-9]{15})$' then raise exception 'bad_pp'; end if;
  a := case length(p_id) when 10 then game.tlv('01', '0066' || substr(p_id, 2)) when 13 then game.tlv('02', p_id) else game.tlv('03', p_id) end;
  b := '000201' || '010212' || game.tlv('29', '0016A000000677010111' || a) || '5802TH' || '5303764' || game.tlv('54', trim(to_char(p_satang / 100.0, 'FM9999990.00'))) || '6304';
  return b || game.crc16(b); end $$;

-- ปลุกบริการแจ้งเตือนบน Render พร้อมตั๋วสุ่มใช้ชั่วคราว (จำแค่ค่าแฮชของ 10 ใบล่าสุด จึงไม่ต้องมีรหัสลับถาวร) ถ้าพลาดต้องไม่กระทบการส่งสลิป
create or replace function game.ping() returns void language plpgsql set search_path = '' as $$
declare u text := game.conf('notify_url'); t text := encode(extensions.gen_random_bytes(32), 'hex'); begin
  if u is null then return; end if; perform game.conf_set('ping_at', extract(epoch from now())::bigint::text);
  insert into game.setting as s (k, v) values ('notify_key', encode(extensions.digest(t, 'sha256'), 'hex')) on conflict (k) do update set v = excluded.v || ',' || array_to_string((string_to_array(s.v, ','))[1:9], ',');
  begin perform net.http_post(url := u || '/go', body := jsonb_build_object('t', t), timeout_milliseconds := 90000); exception when others then raise warning 'ping %', sqlerrm; end;
end $$;
create or replace function game.nudge() returns void language plpgsql set search_path = '' as $$ begin       -- แจ้งเตือนค้างเกิน 2 นาที ปลุกซ้ำ
  if exists (select 1 from game.notices n where n.state = 'new' and n.at < now() - interval '2 minutes') and coalesce(game.conf('ping_at')::bigint, 0) < extract(epoch from now()) - 120 then perform game.ping(); end if; end $$;

create or replace function game.order_json(o game.orders) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', o.id, 'name', o.name, 'price', o.price, 'gives', o.gives, 'test', o.test, 'st', case when o.status = 'wait' and o.expires_at < now() then 'old' else o.status end, 'at', o.created_at, 'end', o.expires_at, 'sent', o.sent_at, 'judged', o.judged_at, 'why', o.reason, 'seen', o.seen,
    'again', o.status = 'reject' and o.tries < 3, 'qr', case when o.status in ('wait','reject') then o.payload end, 'payee', case when o.status in ('wait','reject') then o.payee end) $$;

-- ผู้เล่น: ร้าน + ประวัติ + ของที่เข้าไอดีแล้ว(เซฟจำเลขที่รับไปแล้วเอง จึงรับซ้ำไม่ได้)
create or replace function public.tl_shop(p_code text) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); m text := coalesce(game.conf('shop_mode'), 'off'); r text; op boolean; begin
  if u is null then return null; end if; r := game.role_of(u); op := m = 'live' or m = 'test' and r is not null;
  perform game.nudge();
  return jsonb_build_object('mode', case when op then m else 'off' end, 'login', exists (select 1 from game.logins l where l.player = u),
    'goods', case when op then (select coalesce(jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'descr', g.descr, 'price', g.price, 'gives', g.gives, 'icon', g.icon) order by g.sort, g.id), '[]') from game.goods g where g.active and (not g.owner_only or r = 'admin')) else '[]' end,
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
  update game.orders set status = 'cancel' where player = u and good = g.id and status = 'wait' and (expires_at < now() or test <> t);
  select * into o from game.orders q where q.player = u and q.good = g.id and q.status = 'wait'; if found then return jsonb_build_object('ok', true, 'old', true, 'order', game.order_json(o)); end if;
  if (select count(*) from game.orders q where q.player = u and q.status in ('wait','review') and q.expires_at > now()) >= 5 or (select count(*) from game.orders q where q.player = u and q.created_at > now() - interval '1 hour') >= 15 then return jsonb_build_object('ok', false, 'why', 'many'); end if;
  insert into game.orders(player, buyer, test, good, name, price, gives, payload, payee) values (u,
    coalesce((select c.uname from game.creds c where c.player = u), (select p.name from game.players p where p.id = u)) || ' (' || left(u::text, 8) || ')', t, g.id, g.name, g.price, g.gives,
    case when t then 'TIDELIGHT TEST ORDER - DO NOT PAY' else game.promptpay(game.conf('pp_id'), g.price) end, case when t then 'โหมดทดสอบ' else game.conf('pp_name') end) returning * into o;
  return jsonb_build_object('ok', true, 'order', game.order_json(o));
end $$;
create or replace function public.tl_order_cancel(p_code text, p_order bigint) returns boolean language sql volatile security definer set search_path = '' as $$ with x as (update game.orders set status = 'cancel' where id = p_order and player = game.pid(p_code) and status = 'wait' returning 1) select exists (select 1 from x) $$;
create or replace function public.tl_seen(p_code text, p_order bigint) returns boolean language sql volatile security definer set search_path = '' as $$ with x as (update game.orders set seen = true where id = p_order and player = game.pid(p_code) and status in ('done','reject') returning 1) select exists (select 1 from x) $$;

-- รับสลิป: เรียกได้เฉพาะฟังก์ชัน slip ฝั่งเซิร์ฟเวอร์ | p_b64 ว่าง = ถามก่อนว่าส่งได้ไหม
create or replace function public.tl_slip_put(p_code text, p_order bigint, p_b64 text default null, p_ref text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); o game.orders; j bytea; h bytea; f text := nullif(left(btrim(coalesce(p_ref, '')), 200), ''); s bigint; begin
  if u is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
  select * into o from game.orders q where q.id = p_order and q.player = u for update; if not found then return jsonb_build_object('ok', false, 'why', 'gone'); end if;
  if not (o.status = 'wait' and o.expires_at > now() - interval '6 days' or o.status = 'reject' and o.tries < 3) then return jsonb_build_object('ok', false, 'why', case when o.status in ('review','done') then 'already' else 'closed' end); end if;
  if p_b64 is null then return jsonb_build_object('ok', true); end if;
  begin j := decode(p_b64, 'base64'); exception when others then return jsonb_build_object('ok', false, 'why', 'bad_img'); end;
  if octet_length(j) not between 1000 and 700000 or substr(j, 1, 3) <> '\xffd8ff'::bytea then return jsonb_build_object('ok', false, 'why', 'bad_img'); end if; h := extensions.digest(j, 'sha256');
  begin insert into game.slips(order_id, sha, ref, jpg) values (o.id, h, f, j) returning id into s; exception when unique_violation then return jsonb_build_object('ok', false, 'why', 'dup'); end;
  update game.orders set status = 'review', slip = s, sent_at = now(), tries = tries + 1, reason = null, judged_at = null, judged_by = null, seen = true where id = o.id;
  insert into game.notices(kind, slip_id, order_id) values ('slip', s, o.id); perform game.ping();
  return jsonb_build_object('ok', true, 'order', (select game.order_json(q) from game.orders q where q.id = o.id));
end $$;

-- แอดมิน: ทุกฟังก์ชันตรวจสิทธิ์จากบัญชีที่ล็อกอินเอง ไม่ใช่แอดมินได้ null
create or replace function public.tl_admin_orders(p_code text, p_all boolean default false) returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  if game.is_admin(p_code) is null then return null; end if; perform game.nudge();
  return jsonb_build_object('wait', (select count(*) from game.orders q where q.status = 'review'),
    'orders', (select coalesce(jsonb_agg(jsonb_build_object('id', o.id, 'buyer', o.buyer, 'pid', left(o.player::text, 8), 'name', o.name, 'price', o.price, 'test', o.test, 'st', o.status, 'at', o.created_at, 'sent', o.sent_at, 'judged', o.judged_at, 'why', o.reason, 'slip', o.slip, 'tries', o.tries, 'got', exists (select 1 from game.grants k where k.order_id = o.id), 'tg', (select n.state from game.notices n where n.slip_id = o.slip)) order by o.k, o.id), '[]')
      from (select q.*, case when p_all then -q.id else extract(epoch from q.sent_at)::bigint end k from game.orders q where case when p_all then q.status in ('review','done','reject') else q.status = 'review' end order by k limit 60) o),
    'sum', (select jsonb_build_object('n', count(*), 'baht', coalesce(sum(q.price), 0)) from game.orders q where q.status = 'done' and not q.test),
    'mode', coalesce(game.conf('shop_mode'), 'off'), 'pp', case when game.conf('pp_id') is not null then repeat('•', length(game.conf('pp_id')) - 4) || right(game.conf('pp_id'), 4) end, 'payee', game.conf('pp_name'), 'tested', exists (select 1 from game.orders q where q.test and q.status = 'done'), 'tg', game.conf('tg_ok'),
    'goods', (select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'price', g.price, 'active', g.active, 'own', g.owner_only) order by g.sort, g.id) from game.goods g));
end $$;
create or replace function public.tl_pending(p_code text) returns int language sql stable security definer set search_path = '' as $$ select case when game.is_admin(p_code) is not null then (select count(*)::int from game.orders q where q.status = 'review') end $$;
create or replace function public.tl_slip_get(p_code text, p_slip bigint) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin if game.is_admin(p_code) is null then return null; end if;
  return (select jsonb_build_object('img', replace(encode(s.jpg, 'base64'), E'\n', ''), 'ref', s.ref, 'before', (select coalesce(jsonb_agg(distinct x.order_id), '[]') from game.slips x where x.id <> s.id and (x.sha = s.sha or x.ref = s.ref))) from game.slips s where s.id = p_slip); end $$;
create or replace function public.tl_judge(p_code text, p_order bigint, p_slip bigint, p_ok boolean, p_reason text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a uuid := game.is_admin(p_code); o game.orders; begin
  if a is null then return null; end if;
  select * into o from game.orders q where q.id = p_order for update; if not found or p_ok is null then return jsonb_build_object('ok', false, 'why', 'gone'); end if;
  if o.status <> 'review' then return jsonb_build_object('ok', false, 'why', 'already', 'st', o.status); end if; if o.slip is distinct from p_slip then return jsonb_build_object('ok', false, 'why', 'newer'); end if;      -- สลิปเปลี่ยนไปแล้ว ต้องดูใหม่
  if p_ok then
    if o.player is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if; perform pg_advisory_xact_lock(hashtextextended(o.player::text, 7));
    insert into game.grants(player, order_id, name, gives) values (o.player, o.id, o.name, o.gives);
  end if;
  update game.slips set state = case when p_ok then 'ok' else 'no' end where id = o.slip;
  update game.orders set status = case when p_ok then 'done' else 'reject' end, judged_at = now(), judged_by = a, seen = false, reason = case when p_ok then null else nullif(btrim(left(coalesce(p_reason, ''), 120)), '') end where id = o.id;
  update game.slips set jpg = null where jpg is not null and state <> 'review' and at < now() - interval '90 days';      -- รูปสลิปเก่าไม่เก็บไว้ เหลือแค่รหัสกันซ้ำ
  return jsonb_build_object('ok', true);
end $$;
create or replace function public.tl_shop_set(p_code text, p_key text, p_val text, p_good text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a uuid := game.is_admin(p_code); v text := btrim(coalesce(p_val, '')); begin
  if a is null then return null; end if;
  if p_key = 'pp_id' then v := regexp_replace(v, '[^0-9]', '', 'g'); if v !~ '^(0[0-9]{9}|[0-9]{13}|[0-9]{15})$' then return jsonb_build_object('ok', false, 'why', 'bad_pp'); end if; if v is distinct from game.conf('pp_id') then perform game.conf_set('pp_id', v); insert into game.notices(kind) values ('pp'); perform game.ping(); end if;
  elsif p_key = 'pp_name' then if length(v) not between 2 and 60 then return jsonb_build_object('ok', false, 'why', 'bad_name'); end if; perform game.conf_set('pp_name', v);
  elsif p_key = 'mode' then
    if v not in ('off','test','live') then return jsonb_build_object('ok', false, 'why', 'bad'); end if;
    if v = 'live' and (game.conf('pp_id') is null or game.conf('pp_name') is null) then return jsonb_build_object('ok', false, 'why', 'no_pp'); end if;
    if v = 'live' and not exists (select 1 from game.orders q where q.test and q.status = 'done') then return jsonb_build_object('ok', false, 'why', 'no_test'); end if; perform game.conf_set('shop_mode', v);
  elsif p_key = 'price' then if v !~ '^[0-9]{1,5}(\.[0-9]{1,2})?$' or v::numeric < 1 or v::numeric > 10000 then return jsonb_build_object('ok', false, 'why', 'bad_price'); end if; update game.goods set price = round(v::numeric * 100) where id = p_good;
  elsif p_key = 'active' then update game.goods set active = v = '1' where id = p_good;
  elsif p_key = 'tg' then if game.conf('notify_url') is null then return jsonb_build_object('ok', false, 'why', 'no_tg'); end if; if not exists (select 1 from game.notices n where n.kind = 'test' and n.state = 'new') then insert into game.notices(kind) values ('test'); end if; perform game.ping();
  else return jsonb_build_object('ok', false, 'why', 'bad'); end if;
  return jsonb_build_object('ok', true);
end $$;

-- บริการแจ้งเตือน: จองก่อนส่งเสมอ จึงแจ้งครั้งเดียวต่อสลิป | ให้เฉพาะเลขออเดอร์ สินค้า ยอด ไม่มีสลิปหรือข้อมูลธนาคาร
create or replace function game.note_ok(p_key text) returns boolean language sql stable set search_path = '' as $$ select length(coalesce(p_key, '')) >= 32 and encode(extensions.digest(p_key, 'sha256'), 'hex') = any (string_to_array(game.conf('notify_key'), ',')) $$;
create or replace function public.tl_notify_claim(p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare j jsonb; begin if not coalesce(game.note_ok(p_key), false) then return null; end if;
  update game.notices n set state = 'fail', done_at = now() where n.state = 'new' and n.kind = 'slip' and not exists (select 1 from game.orders o where o.id = n.order_id and o.status = 'review' and o.slip = n.slip_id);      -- ตรวจไปแล้ว ไม่ต้องแจ้ง
  with c as (update game.notices n set state = 'claim', tries = n.tries + 1 where n.id in (select q.id from game.notices q where q.state = 'new' and q.tries < 5 order by q.id limit 20 for update skip locked) returning n.id, n.kind, n.order_id)
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'kind', c.kind, 'order', o.id, 'item', o.name, 'price', o.price, 'test', o.test) order by c.id), '[]') into j from c left join game.orders o on o.id = c.order_id; return j; end $$;
create or replace function public.tl_notify_done(p_key text, p_id bigint, p_state text) returns boolean language plpgsql security definer set search_path = '' as $$
begin if not coalesce(game.note_ok(p_key), false) then return null; end if; if p_state = 'ask' then return true; end if; perform game.conf_set('tg_ok', case when p_state = 'sent' then '1' else '0' end);
  update game.notices set state = case p_state when 'sent' then 'sent' when 'retry' then case when tries < 5 then 'new' else 'fail' end else 'fail' end, done_at = now() where id = p_id and state = 'claim'; return true; end $$;

insert into game.goods(id, name, descr, price, gives, icon, sort, owner_only) values
  ('try1', 'ลองจ่าย 1 บาท', 'เห็นเฉพาะเจ้าของเกม ใช้ลองโอนเงินจริงก่อนเปิดขาย', 100, '{"ruby":1}', 'ruby', 0, true),
  ('ruby20', 'รูบี้ถุงเล็ก', 'รูบี้ 20 เม็ด ใช้ซื้อของกับพ่อค้าลึกลับ', 2900, '{"ruby":20}', 'ruby', 1, false),
  ('ruby60', 'รูบี้ถุงใหญ่', 'รูบี้ 60 เม็ด คุ้มกว่าถุงเล็ก', 7900, '{"ruby":60}', 'ruby', 2, false),
  ('bait1', 'กล่องเหยื่อนักล่า', 'เหยื่อดาวตก 12 ชิ้น และแก่นห้วงลึก 8 ชิ้น', 3900, '{"baits":{"star":12,"abyss":8}}', 'abyss', 3, false),
  ('start1', 'ชุดนักตกปลามือใหม่', 'รูบี้ 10 เหรียญ 1,000 และเหยื่อดาวตก 6', 4900, '{"ruby":10,"coins":1000,"baits":{"star":6}}', 'sack', 4, false);
insert into game.setting(k, v) values ('shop_mode', 'test') on conflict (k) do nothing;

revoke all on function game.conf(text), game.conf_set(text, text), game.role_of(uuid), game.is_admin(text), game.crc16(text), game.tlv(text, text), game.promptpay(text, int), game.ping(), game.nudge(), game.order_json(game.orders), game.note_ok(text) from public, anon, authenticated;
revoke all on function public.tl_shop(text), public.tl_buy(text, text), public.tl_order_cancel(text, bigint), public.tl_seen(text, bigint), public.tl_slip_put(text, bigint, text, text), public.tl_admin_orders(text, boolean), public.tl_pending(text), public.tl_slip_get(text, bigint), public.tl_judge(text, bigint, bigint, boolean, text), public.tl_shop_set(text, text, text, text), public.tl_notify_claim(text), public.tl_notify_done(text, bigint, text) from public, anon, authenticated;
grant execute on function public.tl_shop(text), public.tl_buy(text, text), public.tl_order_cancel(text, bigint), public.tl_seen(text, bigint), public.tl_admin_orders(text, boolean), public.tl_pending(text), public.tl_slip_get(text, bigint), public.tl_judge(text, bigint, bigint, boolean, text), public.tl_shop_set(text, text, text, text), public.tl_notify_claim(text), public.tl_notify_done(text, bigint, text) to anon, authenticated;
grant execute on function public.tl_slip_put(text, bigint, text, text) to service_role;
