create extension if not exists pgcrypto with schema extensions;
create schema if not exists game;
revoke all on schema game from public, anon, authenticated;

create table game.players (
  id uuid primary key default gen_random_uuid(),
  code_hash bytea not null unique,
  name text not null default 'นักตกปลา' check (char_length(name) between 1 and 24),
  save jsonb,
  rev integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table game.signups (ip_hash bytea not null, at timestamptz not null default now());
create index signups_ip_at on game.signups (ip_hash, at);
alter table game.players enable row level security;
alter table game.signups enable row level security;
revoke all on game.players, game.signups from public, anon, authenticated;

create or replace function game.hash_code(c text) returns bytea language sql immutable set search_path = '' as
$$ select extensions.digest(regexp_replace(upper(coalesce(c,'')), '[^0-9A-Z]', '', 'g'), 'sha256') $$;

-- สร้างบัญชี Guest: คืนรหัสกู้คืนครั้งเดียว ฐานข้อมูลเก็บเฉพาะ hash
create or replace function public.tl_guest(p_name text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare a constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; b bytea := extensions.gen_random_bytes(20); c text := 'TIDE'; i int; ip bytea; n text;
begin
  ip := extensions.digest(coalesce(split_part(nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ',', 1), 'none'), 'sha256');
  if (select count(*) from game.signups s where s.ip_hash = ip and s.at > now() - interval '1 hour') >= 30 then raise exception 'too_many' using errcode = 'P0001'; end if;
  insert into game.signups(ip_hash) values (ip);
  for i in 0..19 loop c := c || substr(a, (get_byte(b, i) & 31) + 1, 1); end loop;
  n := coalesce(nullif(btrim(left(coalesce(p_name,''), 24)), ''), 'นักตกปลา');
  insert into game.players(code_hash, name) values (game.hash_code(c), n);
  return jsonb_build_object('code', c, 'name', n, 'rev', 0);
end $$;

create or replace function public.tl_load(p_code text) returns jsonb language sql stable security definer set search_path = '' as
$$ select jsonb_build_object('name', p.name, 'save', p.save, 'rev', p.rev, 'at', p.updated_at) from game.players p where p.code_hash = game.hash_code(p_code) $$;

-- บันทึก: p_rev ต้องตรงกับรุ่นล่าสุด ไม่งั้นคืน conflict พร้อมเซฟปัจจุบัน (กันสองเครื่องเขียนทับกัน)
create or replace function public.tl_save(p_code text, p_save jsonb, p_rev integer, p_name text default null) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r game.players;
begin
  if p_save is null or jsonb_typeof(p_save) <> 'object' or octet_length(p_save::text) > 65536 then raise exception 'bad_save' using errcode = 'P0001'; end if;
  select * into r from game.players p where p.code_hash = game.hash_code(p_code) for update;
  if not found then return jsonb_build_object('ok', false, 'why', 'no_player'); end if;
  if r.rev <> p_rev then return jsonb_build_object('ok', false, 'why', 'conflict', 'save', r.save, 'rev', r.rev, 'name', r.name); end if;
  update game.players p set save = p_save, rev = r.rev + 1, updated_at = now(), name = coalesce(nullif(btrim(left(coalesce(p_name,''), 24)), ''), r.name) where p.id = r.id;
  return jsonb_build_object('ok', true, 'rev', r.rev + 1);
end $$;

revoke all on function public.tl_guest(text), public.tl_load(text), public.tl_save(text, jsonb, integer, text) from public;
grant execute on function public.tl_guest(text), public.tl_load(text), public.tl_save(text, jsonb, integer, text) to anon, authenticated;
revoke all on function game.hash_code(text) from public, anon, authenticated;
