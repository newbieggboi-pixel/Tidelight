-- รหัสของขวัญ: เซิร์ฟเวอร์ตรวจและให้ของผ่าน game.grants ทางเดียวกับร้านค้า | 1 บัญชีใช้รหัสละครั้ง | ไม่แตะเซฟผู้เล่น
-- เพิ่มรหัสใหม่: insert into game.codes(code, name, gives, min_lv, max_uses, ends_at) values ('ABC', 'ชื่อ', '{"coins":100,"ruby":1}', 1, null, null);
create table game.codes (code text primary key check (code ~ '^[A-Z0-9]{3,20}$'), name text not null, gives jsonb not null, min_lv int not null default 1 check (min_lv between 1 and 60), max_uses int check (max_uses > 0), ends_at timestamptz, active boolean not null default true, created_at timestamptz not null default now());
create table game.code_uses (code text not null references game.codes(code), player uuid not null references game.players(id) on delete cascade, at timestamptz not null default now(), primary key (code, player));
create index code_uses_player on game.code_uses (player);
alter table game.codes enable row level security; alter table game.code_uses enable row level security;
revoke all on game.codes, game.code_uses from public, anon, authenticated;
alter table game.grants alter column order_id drop not null;          -- ของจากรหัสไม่มีออเดอร์

-- เลเวลจาก XP สูตรเดียวกับ xpNeed ใน js/state.js
create or replace function game.level_of(p_save jsonb) returns int language plpgsql immutable set search_path = '' as $$
declare x numeric := case when jsonb_typeof(p_save->'xp') = 'number' then (p_save->>'xp')::numeric else 0 end; l int := 1; begin
  while l < 60 and x >= round(40 * power(l::numeric, 1.6)) loop x := x - round(40 * power(l::numeric, 1.6)); l := l + 1; end loop; return l; end $$;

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
  return jsonb_build_object('ok', true, 'got', jsonb_build_array(jsonb_build_object('id', g.id, 'order', null, 'name', g.name, 'gives', g.gives)));
end $$;
revoke all on function game.level_of(jsonb) from public, anon, authenticated;
revoke all on function public.tl_redeem(text, text) from public, anon, authenticated; grant execute on function public.tl_redeem(text, text) to anon, authenticated;
insert into game.codes(code, name, gives, min_lv) values ('CBTOPEN', 'ของขวัญเปิด CBT', '{"coins":500,"ruby":7}', 2);
