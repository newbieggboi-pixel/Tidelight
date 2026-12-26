-- สถิติผู้เล่น: ตารางแยกทั้งหมด อ่านอย่างเดียวจาก game.players ไม่แก้ตารางเซฟหรือฟังก์ชัน tl_save / tl_load
create table game.staff (player uuid primary key references game.players(id) on delete cascade, role text not null check (role in ('admin','test')));  -- test = บัญชีทดสอบ ไม่นับในสถิติ
create table game.logins (player uuid primary key references game.players(id) on delete cascade, at timestamptz not null default now());              -- บัญชีที่เคยเข้าด้วยรหัสกู้คืน
create table game.presence (player uuid primary key, login boolean not null, seen timestamptz not null) with (fillfactor = 70);                       -- 1 บัญชี = 1 แถว จึงไม่นับหลายแท็บซ้ำ
create table game.tab_count (player uuid, tab text, fish int not null, bosses int not null, seen timestamptz not null, primary key (player, tab));   -- ยอดสะสมของแต่ละแท็บ กันส่งซ้ำแล้วบวกซ้ำ
create table game.play_day (day date, player uuid, login boolean not null, secs int not null default 0, fish int not null default 0, bosses int not null default 0, primary key (day, player)) with (fillfactor = 80);
create table game.day_stat (day date primary key, peak int not null default 0, peak_login int not null default 0, peak_at timestamptz, players int, logins int, secs bigint, fish bigint, bosses bigint);  -- 5 ช่องท้าย = ยอดรวมของวันที่เก่ากว่า 120 วัน
alter table game.staff enable row level security; alter table game.logins enable row level security; alter table game.presence enable row level security;
alter table game.tab_count enable row level security; alter table game.play_day enable row level security; alter table game.day_stat enable row level security;
revoke all on game.staff, game.logins, game.presence, game.tab_count, game.play_day, game.day_stat from public, anon, authenticated;

create or replace function game.bkk(t timestamptz) returns date language sql stable set search_path = '' as $$ select (t at time zone 'Asia/Bangkok')::date $$;

-- heartbeat: เกมเรียกทุก 30 วินาทีขณะเปิดหน้าจออยู่ คืน true เฉพาะบัญชีแอดมิน
create or replace function public.tl_beat(p_code text, p_tab text, p_fish int default 0, p_boss int default 0, p_login boolean default false) returns boolean language plpgsql security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); r text; t timestamptz; d date; prev timestamptz; lg boolean; gap int := 0; df int := 0; db int := 0; o game.tab_count; joined boolean;
begin
  if u is null or p_tab is null or p_tab !~ '^[0-9a-z]{8,16}$' then return null; end if;
  select s.role into r from game.staff s where s.player = u; if r = 'test' then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text, 4));
  t := clock_timestamp(); d := game.bkk(t); p_fish := least(greatest(coalesce(p_fish, 0), 0), 100000); p_boss := least(greatest(coalesce(p_boss, 0), 0), 10000);
  if p_login then insert into game.logins(player) values (u) on conflict do nothing; end if;
  lg := exists (select 1 from game.logins l where l.player = u);
  select p.seen into prev from game.presence p where p.player = u;
  if p_fish + p_boss > 0 then
    select * into o from game.tab_count c where c.player = u and c.tab = p_tab;
    df := greatest(0, p_fish - coalesce(o.fish, 0)); db := greatest(0, p_boss - coalesce(o.bosses, 0));
    if o.player is null and (select count(*) from game.tab_count c where c.player = u) >= 20 then df := 0; db := 0; end if;
    if df + db > 0 then insert into game.tab_count values (u, p_tab, p_fish, p_boss, t)
      on conflict (player, tab) do update set fish = greatest(game.tab_count.fish, excluded.fish), bosses = greatest(game.tab_count.bosses, excluded.bosses), seen = t; end if;
  end if;
  if prev > t - interval '90 seconds' then gap := floor(extract(epoch from t - prev)); end if;
  joined := prev is null or prev <= t - interval '90 seconds' or not exists (select 1 from game.play_day y where y.day = d and y.player = u);
  if not joined and gap < 5 and df + db = 0 then return r is not distinct from 'admin'; end if;      -- แท็บที่สองส่งมาติด ๆ กัน: ไม่ต้องเขียนอะไร
  if joined then perform pg_advisory_xact_lock(4004); end if;
  insert into game.presence values (u, lg, t) on conflict (player) do update set seen = t, login = excluded.login;
  -- เพดานตามเวลาที่เซิร์ฟเวอร์วัดเอง กันส่งตัวเลขปลอมมาเยอะ ๆ
  insert into game.play_day values (d, u, lg, gap, least(df, 60 + gap / 4), least(db, 3))
    on conflict (day, player) do update set login = excluded.login, secs = least(86400, game.play_day.secs + gap),
      fish = greatest(game.play_day.fish, least(game.play_day.fish + df, 60 + (game.play_day.secs + gap) / 4)),
      bosses = greatest(game.play_day.bosses, least(game.play_day.bosses + db, 3 + (game.play_day.secs + gap) / 30));
  if joined then                                    -- ยอดออนไลน์เพิ่มได้เฉพาะตอนมีคนเข้าใหม่ จึงนับสูงสุดแค่ตอนนั้น
    insert into game.day_stat(day) values (d) on conflict do nothing;
    if found then perform game.stat_tidy(d, t); end if;
    update game.day_stat s set peak = n.a, peak_login = n.l, peak_at = t from (select count(*)::int a, (count(*) filter (where p.login))::int l from game.presence p where p.seen > t - interval '90 seconds') n where s.day = d and s.peak < n.a;
  end if;
  return r is not distinct from 'admin';
end $$;

-- ทำวันละครั้งตอนมีคนเข้าคนแรกของวัน: ล้างของชั่วคราว และยุบรายละเอียดที่เก่ากว่า 120 วันเหลือวันละแถว
create or replace function game.stat_tidy(d date, t timestamptz) returns void language plpgsql set search_path = '' as $$
begin
  delete from game.presence where seen < t - interval '1 day'; delete from game.tab_count where seen < t - interval '1 day';
  update game.day_stat s set players = a.n, logins = a.l, secs = a.s, fish = a.f, bosses = a.b
    from (select day, count(*) n, count(*) filter (where login) l, sum(secs) s, sum(fish) f, sum(bosses) b from game.play_day where day < d - 120 group by day) a where s.day = a.day;
  delete from game.play_day where day < d - 120;
end $$;

-- ข้อมูลสำหรับหน้าแอดมิน: ไม่ใช่แอดมินได้ null | p_days ว่าง = เอาเฉพาะตัวเลขสด
create or replace function public.tl_stats(p_code text, p_days int default null) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare u uuid := game.pid(p_code); t timestamptz := now(); d date := game.bkk(now()); st date; j jsonb;
begin
  if u is null or not exists (select 1 from game.staff s where s.player = u and s.role = 'admin') then return null; end if;
  select min(day) into st from game.day_stat;
  select jsonb_build_object('now', t, 'today', d, 'start', st,
    'online', (select jsonb_build_array(count(*) filter (where not p.login), count(*) filter (where p.login)) from game.presence p where p.seen > t - interval '90 seconds'),
    'accounts', (select jsonb_build_array(count(*) filter (where l.player is null), count(*) filter (where l.player is not null)) from game.players p left join game.logins l on l.player = p.id where not exists (select 1 from game.staff s where s.player = p.id and s.role = 'test')),
    'peak', (select jsonb_build_object('n', s.peak, 'at', s.peak_at) from game.day_stat s order by s.peak desc, s.day limit 1),
    'total', (select jsonb_build_object('fish', coalesce(sum(q.f), 0), 'bosses', coalesce(sum(q.b), 0)) from (select sum(fish) f, sum(bosses) b from game.play_day union all select sum(fish), sum(bosses) from game.day_stat) q)) into j;
  if p_days is null then return j; end if;
  p_days := least(greatest(p_days, 1), 90);
  return j || jsonb_build_object('days', (
    with r as (select y.*, lead(y.day) over (partition by y.player order by y.day) nx from game.play_day y where y.day > d - p_days - 30),
    e as (select w, x, login, sum(v)::int v from (select w, r.day x, r.login, 1 v from r, (values (7),(30)) k(w) union all select w, least(coalesce(r.nx, r.day + w), r.day + w), r.login, -1 from r, (values (7),(30)) k(w)) q group by 1, 2, 3),
    a as (select r.day, r.login, count(*) n, sum(secs) s, sum(fish) f, sum(bosses) b, count(*) filter (where r.nx = r.day + 1) k from r group by 1, 2),
    nw as (select game.bkk(p.created_at) as day, l.player is not null as login, count(*) as n, count(y.player) as k from game.players p left join game.logins l on l.player = p.id left join game.play_day y on y.player = p.id and y.day = game.bkk(p.created_at) + 1
      where p.created_at > now() - make_interval(days => p_days + 2) and not exists (select 1 from game.staff s where s.player = p.id and s.role = 'test') group by 1, 2)
    select jsonb_agg(jsonb_build_object('d', g.x, 'new', array[(select coalesce(sum(n), 0) from nw where day = g.x and not login), (select coalesce(sum(n), 0) from nw where day = g.x and login)]) ||
      case when g.x < st then '{}' else jsonb_build_object(
        'dau', array[(select coalesce(sum(n), 0) from a where day = g.x and not login), (select coalesce(sum(n), 0) from a where day = g.x and login)],
        'secs', array[(select coalesce(sum(s), 0) from a where day = g.x and not login), (select coalesce(sum(s), 0) from a where day = g.x and login)],
        'fish', array[(select coalesce(sum(f), 0) from a where day = g.x and not login), (select coalesce(sum(f), 0) from a where day = g.x and login)],
        'boss', array[(select coalesce(sum(b), 0) from a where day = g.x and not login), (select coalesce(sum(b), 0) from a where day = g.x and login)],
        'wau', array[(select coalesce(sum(v), 0) from e where w = 7 and x <= g.x and not login), (select coalesce(sum(v), 0) from e where w = 7 and x <= g.x and login)],
        'mau', array[(select coalesce(sum(v), 0) from e where w = 30 and x <= g.x and not login), (select coalesce(sum(v), 0) from e where w = 30 and x <= g.x and login)],
        'peak', array[coalesce(ds.peak - ds.peak_login, 0), coalesce(ds.peak_login, 0)]) end ||
      -- กลับมาวันถัดไป: นับเฉพาะวันที่ "วันถัดไป" จบแล้ว [กลับมา, ทั้งหมด]
      case when g.x < st or g.x > d - 2 then '{}' else jsonb_build_object(
        'back', array[(select coalesce(sum(k), 0) from a where day = g.x and not login), (select coalesce(sum(n), 0) from a where day = g.x and not login), (select coalesce(sum(k), 0) from a where day = g.x and login), (select coalesce(sum(n), 0) from a where day = g.x and login)],
        'nback', array[(select coalesce(sum(k), 0) from nw where day = g.x), (select coalesce(sum(n), 0) from nw where day = g.x)]) end order by g.x)
    from (select d - i as x from generate_series(0, p_days - 1) i) g left join game.day_stat ds on ds.day = g.x));
end $$;

revoke all on function game.bkk(timestamptz), game.stat_tidy(date, timestamptz) from public, anon, authenticated;
revoke all on function public.tl_beat(text, text, int, int, boolean), public.tl_stats(text, int) from public;
grant execute on function public.tl_beat(text, text, int, int, boolean), public.tl_stats(text, int) to anon, authenticated;
insert into game.day_stat(day) values (game.bkk(now())) on conflict do nothing;      -- วันเริ่มเก็บสถิติ
