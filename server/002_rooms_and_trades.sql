-- ห้องเล่นกับเพื่อน (2-4 คน) และการเทรดปลาแบบมีเซิร์ฟเวอร์เป็นตัวกลาง
create table game.rooms (
  code text primary key,
  topic text not null,
  host uuid not null references game.players(id) on delete cascade,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
create table game.room_members (
  room text not null references game.rooms(code) on delete cascade,
  player uuid not null references game.players(id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (room, player)
);
create table game.trades (
  id uuid primary key,
  a uuid not null references game.players(id) on delete cascade,
  b uuid references game.players(id) on delete cascade,
  a_give jsonb not null,
  b_give jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);
alter table game.rooms enable row level security;
alter table game.room_members enable row level security;
alter table game.trades enable row level security;

create or replace function game.pid(p_code text) returns uuid language sql stable set search_path = '' as
$$ select p.id from game.players p where p.code_hash = game.hash_code(p_code) $$;

-- p_room ว่าง = สร้างห้องใหม่, มีค่า = เข้าห้อง (เรียกซ้ำทุก 40 วินาทีเพื่อบอกว่ายังอยู่)
create or replace function public.tl_room(p_code text, p_room text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := game.pid(p_code); r game.rooms; a constant text := '23456789ABCDEFGHJKMNPQRSTVWXYZ'; b bytea; c text; i int; n int;
begin
  if me is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
  if nullif(btrim(p_room), '') is null then
    if (select count(*) from game.rooms q where q.host = me and q.created_at > now() - interval '1 hour') >= 20 then return jsonb_build_object('ok', false, 'why', 'too_many'); end if;
    for n in 1..8 loop
      b := extensions.gen_random_bytes(5); c := '';
      for i in 0..4 loop c := c || substr(a, (get_byte(b, i) % 30) + 1, 1); end loop;
      insert into game.rooms(code, topic, host) values (c, 'tl-' || encode(extensions.gen_random_bytes(12), 'hex'), me) on conflict do nothing returning * into r;
      exit when r.code is not null;
    end loop;
  else
    select * into r from game.rooms q where q.code = upper(btrim(p_room)) and q.seen_at > now() - interval '15 minutes' for update;
  end if;
  if r.code is null then return jsonb_build_object('ok', false, 'why', 'no_room'); end if;
  if not exists (select 1 from game.room_members m where m.room = r.code and m.player = me and m.seen_at > now() - interval '100 seconds')
     and (select count(*) from game.room_members m where m.room = r.code and m.player <> me and m.seen_at > now() - interval '100 seconds') >= 4 then
    return jsonb_build_object('ok', false, 'why', 'full'); end if;
  insert into game.room_members(room, player) values (r.code, me) on conflict (room, player) do update set seen_at = now();
  update game.rooms q set seen_at = now() where q.code = r.code;
  return jsonb_build_object('ok', true, 'room', r.code, 'topic', r.topic, 'pid', me, 'host', r.host);
end $$;

create or replace function game.ok_offer(o jsonb) returns boolean language sql immutable set search_path = '' as
$$ select jsonb_typeof(o) = 'array' and jsonb_array_length(o) <= 6 and octet_length(o::text) < 1200 $$;

-- ทั้งสองฝั่งส่งข้อเสนอเดียวกันมา (มุมมองของตัวเอง) ครบคู่และตรงกันเมื่อไรจึงเป็น done พร้อมกัน
create or replace function public.tl_trade(p_code text, p_id uuid, p_give jsonb, p_get jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := game.pid(p_code); t game.trades;
begin
  if me is null or p_id is null or not game.ok_offer(p_give) or not game.ok_offer(p_get) then return jsonb_build_object('status', 'bad'); end if;
  insert into game.trades(id, a, a_give, b_give) values (p_id, me, p_give, p_get) on conflict (id) do nothing;
  select * into t from game.trades q where q.id = p_id for update;
  if t.a = me or t.b = me then return jsonb_build_object('status', t.status); end if;
  if t.b is not null then return jsonb_build_object('status', 'bad'); end if;
  if t.status = 'pending' then
    if t.a_give = p_get and t.b_give = p_give and t.created_at > now() - interval '5 minutes' then t.status := 'done'; else t.status := 'cancelled'; end if;
    update game.trades q set b = me, status = t.status where q.id = p_id;
  end if;
  return jsonb_build_object('status', t.status);
end $$;

-- ยกเลิกถ้ายังค้างอยู่ แล้วคืนสถานะสุดท้ายที่แท้จริง
create or replace function public.tl_trade_end(p_code text, p_id uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := game.pid(p_code); t game.trades;
begin
  if me is null or p_id is null then return jsonb_build_object('status', 'cancelled'); end if;
  -- ยังไม่มีแถว: จองไว้เป็น cancelled กันคำขอที่มาช้าแล้วกลายเป็น done ทีหลัง
  insert into game.trades(id, a, a_give, b_give, status) values (p_id, me, '[]', '[]', 'cancelled') on conflict (id) do nothing;
  select * into t from game.trades q where q.id = p_id for update;
  if t.a <> me and t.b is not null and t.b <> me then return jsonb_build_object('status', 'cancelled'); end if;
  if t.status = 'pending' then update game.trades q set status = 'cancelled', b = case when t.a <> me then me else t.b end where q.id = p_id; t.status := 'cancelled'; end if;
  return jsonb_build_object('status', t.status);
end $$;

revoke all on function public.tl_room(text, text), public.tl_trade(text, uuid, jsonb, jsonb), public.tl_trade_end(text, uuid), game.pid(text), game.ok_offer(jsonb) from public;
grant execute on function public.tl_room(text, text), public.tl_trade(text, uuid, jsonb, jsonb), public.tl_trade_end(text, uuid) to anon, authenticated;
