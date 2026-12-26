-- ไอดี+รหัสผ่าน และบัญชี Google: ตารางแยก ผูกกับผู้เล่นเดิมด้วย id จึงไม่ย้ายหรือแก้เซฟ
create table game.creds (player uuid primary key references game.players(id) on delete cascade, uname text not null unique check (uname ~ '^[a-z0-9_]{4,16}$'), pass text not null, created_at timestamptz not null default now());
create table game.google (sub text primary key, player uuid not null unique references game.players(id) on delete cascade, created_at timestamptz not null default now());   -- เก็บเฉพาะเลขประจำบัญชี ไม่เก็บอีเมล
create table game.tokens (hash bytea primary key, player uuid not null references game.players(id) on delete cascade, at timestamptz not null default now());                 -- รหัสของแต่ละเครื่องที่ล็อกอิน เก็บเฉพาะ hash
create index tokens_player on game.tokens (player, at);
create table game.tries (key text not null, at timestamptz not null default now());
create index tries_key on game.tries (key, at);
create table game.setting (k text primary key, v text not null);
alter table game.creds enable row level security; alter table game.google enable row level security; alter table game.tokens enable row level security; alter table game.tries enable row level security; alter table game.setting enable row level security;
revoke all on game.creds, game.google, game.tokens, game.tries, game.setting from public, anon, authenticated;

-- รหัสหนึ่งชุดชี้ไปหาผู้เล่น: รหัสกู้คืนเดิมใช้ได้ต่อ เพิ่มรหัสของเครื่องที่ล็อกอิน
create or replace function game.pid(p_code text) returns uuid language sql stable set search_path = '' as
$$ select coalesce((select p.id from game.players p where p.code_hash = game.hash_code(p_code)), (select t.player from game.tokens t where t.hash = game.hash_code(p_code))) $$;
create or replace function public.tl_load(p_code text) returns jsonb language sql stable security definer set search_path = '' as
$$ select jsonb_build_object('name', p.name, 'save', p.save, 'rev', p.rev, 'at', p.updated_at) from game.players p where p.id = game.pid(p_code) $$;
create or replace function public.tl_save(p_code text, p_save jsonb, p_rev integer, p_name text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r game.players;
begin
  if p_save is null or jsonb_typeof(p_save) <> 'object' or octet_length(p_save::text) > 65536 then raise exception 'bad_save' using errcode = 'P0001'; end if;
  select * into r from game.players p where p.id = game.pid(p_code) for update;
  if not found then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
  if r.rev <> p_rev then return jsonb_build_object('ok', false, 'why', 'conflict', 'save', r.save, 'rev', r.rev, 'name', r.name); end if;
  update game.players p set save = p_save, rev = r.rev + 1, updated_at = now(), name = coalesce(nullif(btrim(left(coalesce(p_name,''), 24)), ''), r.name) where p.id = r.id;
  return jsonb_build_object('ok', true, 'rev', r.rev + 1);
end $$;

create or replace function game.new_code() returns text language plpgsql volatile set search_path = '' as $$
declare a constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; b bytea := extensions.gen_random_bytes(20); c text := 'TIDE'; i int;
begin for i in 0..19 loop c := c || substr(a, (get_byte(b, i) & 31) + 1, 1); end loop; return c; end $$;
-- ออกรหัสให้เครื่องที่เพิ่งล็อกอิน (เก็บล่าสุด 10 เครื่อง)
create or replace function game.give(u uuid) returns jsonb language plpgsql set search_path = '' as $$
declare c text := game.new_code();
begin
  insert into game.tokens(hash, player) values (game.hash_code(c), u);
  delete from game.tokens t where t.player = u and t.hash not in (select q.hash from game.tokens q where q.player = u order by q.at desc limit 10) and t.hash <> game.hash_code(c);
  return (select jsonb_build_object('ok', true, 'code', c, 'name', p.name, 'save', p.save, 'rev', p.rev) from game.players p where p.id = u);
end $$;
create or replace function game.ip() returns text language sql stable set search_path = '' as
$$ select 'ip:' || encode(extensions.digest(coalesce(h->>'cf-connecting-ip', split_part(h->>'x-forwarded-for', ',', 1), 'none'), 'sha256'), 'hex') from (select nullif(current_setting('request.headers', true), '')::json h) q $$;
create or replace function game.hot(p_key text, p_max int) returns boolean language sql stable set search_path = '' as $$ select count(*) >= p_max from game.tries t where t.key = p_key and t.at > now() - interval '15 minutes' $$;
create or replace function game.bad_pass(p_user text, p_pass text) returns boolean language sql immutable set search_path = '' as $$ select p_pass is null or char_length(p_pass) < 8 or octet_length(p_pass) > 72 or lower(p_pass) = p_user $$;

create or replace function public.tl_account(p_code text) returns jsonb language sql stable security definer set search_path = '' as
$$ select jsonb_build_object('name', p.name, 'id', c.uname, 'google', g.player is not null) from game.players p left join game.creds c on c.player = p.id left join game.google g on g.player = p.id where p.id = game.pid(p_code) $$;

-- ตั้งไอดี: มีรหัสของเครื่อง = ผูกกับเซฟเดิม | ไม่มี = สมัครใหม่
create or replace function public.tl_setid(p_user text, p_pass text, p_code text default null, p_name text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare n text := lower(btrim(coalesce(p_user, ''))); u uuid; c text; k text := 'set:' || game.ip();
begin
  if n !~ '^[a-z0-9_]{4,16}$' then return jsonb_build_object('ok', false, 'why', 'bad_id'); end if;
  if game.bad_pass(n, p_pass) then return jsonb_build_object('ok', false, 'why', 'bad_pass'); end if;
  if game.hot(k, 20) then return jsonb_build_object('ok', false, 'why', 'too_many'); end if;
  insert into game.tries(key) values (k);
  if exists (select 1 from game.creds q where q.uname = n) then return jsonb_build_object('ok', false, 'why', 'taken'); end if;
  if p_code is not null then
    u := game.pid(p_code); if u is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
    if exists (select 1 from game.creds q where q.player = u) then return jsonb_build_object('ok', false, 'why', 'has_id'); end if;
  end if;
  begin
    if u is null then c := public.tl_guest(p_name)->>'code'; u := game.pid(c); end if;
    insert into game.creds(player, uname, pass) values (u, n, extensions.crypt(p_pass, extensions.gen_salt('bf', 10)));
  exception when unique_violation then return jsonb_build_object('ok', false, 'why', 'taken'); end;      -- ย้อนการสร้างบัญชีใหม่ให้ด้วย
  return jsonb_build_object('ok', true, 'id', n, 'code', c, 'rev', 0);
end $$;

create or replace function public.tl_login(p_user text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare n text := left(lower(btrim(coalesce(p_user, ''))), 40); r game.creds; k text := game.ip(); good boolean;
begin
  delete from game.tries where at < now() - interval '1 day';
  if game.hot('id:' || n, 10) or game.hot(k, 40) then return jsonb_build_object('ok', false, 'why', 'too_many'); end if;
  select * into r from game.creds q where q.uname = n;
  good := extensions.crypt(left(coalesce(p_pass, ''), 72), coalesce(r.pass, '$2a$10$abcdefghijklmnopqrstuu')) = r.pass;      -- ไม่มีไอดีนี้ก็ใช้เวลาเท่ากัน
  if good is not true or octet_length(p_pass) > 72 then insert into game.tries(key) values ('id:' || n), (k); return jsonb_build_object('ok', false, 'why', 'wrong'); end if;
  delete from game.tries where key = 'id:' || n;
  return game.give(r.player);
end $$;

-- ตั้งรหัสผ่านใหม่ / เปลี่ยนรหัสกู้คืน: เครื่องอื่นหลุดทั้งหมด เครื่องนี้ได้รหัสใหม่
create or replace function public.tl_setpass(p_code text, p_pass text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); n text;
begin
  select q.uname into n from game.creds q where q.player = u; if n is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
  if game.bad_pass(n, p_pass) then return jsonb_build_object('ok', false, 'why', 'bad_pass'); end if;
  update game.creds set pass = extensions.crypt(p_pass, extensions.gen_salt('bf', 10)) where player = u;
  return public.tl_newcode(p_code);
end $$;
create or replace function public.tl_newcode(p_code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); c text := game.new_code();
begin
  if u is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
  delete from game.tokens where player = u; update game.players set code_hash = game.hash_code(c) where id = u;
  return jsonb_build_object('ok', true, 'code', c);
end $$;
create or replace function public.tl_logout(p_code text) returns boolean language sql volatile security definer set search_path = '' as
$$ delete from game.tokens t where t.hash = game.hash_code(p_code); select true $$;

-- เรียกได้เฉพาะฟังก์ชัน google-login ฝั่งเซิร์ฟเวอร์ หลังตรวจลายเซ็นของ Google แล้ว
-- p_go = false: ถามก่อนว่าบัญชีนี้ผูกกับเซฟไหน | true: ผูกหรือเข้าเล่นจริง
create or replace function public.tl_google(p_aud text, p_sub text, p_code text default null, p_go boolean default false) returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); o uuid; c text;
begin
  if coalesce(p_sub, '') = '' or not exists (select 1 from game.setting s where s.k = 'google_client' and s.v = p_aud) then return jsonb_build_object('ok', false, 'why', 'bad_token'); end if;
  if p_code is not null and u is null then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
  perform pg_advisory_xact_lock(hashtextextended(p_sub, 5));
  select g.player into o from game.google g where g.sub = p_sub;
  if o is not null then
    if o = u then return jsonb_build_object('ok', true, 'did', 'already'); end if;
    if u is not null and not p_go then return (select jsonb_build_object('ok', false, 'why', 'other', 'name', p.name, 'caught', p.save#>'{st,caught}') from game.players p where p.id = o); end if;
    return game.give(o) || '{"did":"login"}';
  end if;
  if u is not null then
    if exists (select 1 from game.google g where g.player = u) then return jsonb_build_object('ok', false, 'why', 'has_google'); end if;
    insert into game.google(sub, player) values (p_sub, u); return jsonb_build_object('ok', true, 'did', 'linked');
  end if;
  c := game.new_code(); insert into game.players(code_hash) values (game.hash_code(c)) returning id into u; insert into game.google(sub, player) values (p_sub, u);
  return jsonb_build_object('ok', true, 'did', 'new', 'code', c, 'rev', 0, 'name', '');
end $$;

revoke all on function game.new_code(), game.give(uuid), game.ip(), game.hot(text, int), game.bad_pass(text, text), game.pid(text) from public, anon, authenticated;
revoke all on function public.tl_load(text), public.tl_save(text, jsonb, integer, text), public.tl_account(text), public.tl_setid(text, text, text, text), public.tl_login(text, text), public.tl_setpass(text, text), public.tl_newcode(text), public.tl_logout(text), public.tl_google(text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.tl_load(text), public.tl_save(text, jsonb, integer, text), public.tl_account(text), public.tl_setid(text, text, text, text), public.tl_login(text, text), public.tl_setpass(text, text), public.tl_newcode(text), public.tl_logout(text) to anon, authenticated;
grant execute on function public.tl_google(text, text, text, boolean) to service_role;
