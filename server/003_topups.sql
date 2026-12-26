-- ยอดเติมรูบี้ด้วยเงินจริง: เพิ่มแถวได้จากระบบรับเงินฝั่งเซิร์ฟเวอร์เท่านั้น ผู้เล่นอ่านได้เฉพาะยอดของตัวเอง
create table game.topups (
  id uuid primary key default gen_random_uuid(),
  player uuid not null references game.players(id) on delete cascade,
  rubies int not null check (rubies between 1 and 100000),
  amount_thb numeric(10,2) not null check (amount_thb > 0),
  provider text not null,
  ref text not null,
  created_at timestamptz not null default now(),
  unique (provider, ref)
);
create index on game.topups (player);
alter table game.topups enable row level security;
revoke all on game.topups from public, anon, authenticated;
create or replace function public.tl_topups(p_code text) returns jsonb language sql stable security definer set search_path = '' as
$$ select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'rubies', t.rubies) order by t.created_at), '[]') from (select * from game.topups q where q.player = game.pid(p_code) order by q.created_at desc limit 300) t $$;
revoke all on function public.tl_topups(text) from public;
grant execute on function public.tl_topups(text) to anon, authenticated;
