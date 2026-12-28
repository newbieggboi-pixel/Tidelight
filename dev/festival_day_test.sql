-- Test 019 with synthetic timestamps inside a rolled-back, loopback-only transaction.
begin;
do $test$
declare
 u uuid; j jsonb; c text:='qaFestivalDay';
begin
 if inet_server_addr() is distinct from '127.0.0.1'::inet or inet_server_port()<>5499
 or to_regclass('net.calls') is null or game.conf('shop_mode') is distinct from 'test'
 then raise exception 'local only'; end if;
 execute replace(pg_get_functiondef('public.tl_fair(text,text,integer,integer)'::regprocedure),
   'instant:=clock_timestamp();','instant:=current_setting(''qa.time'')::timestamptz;');
 insert into game.players(name,code_hash,rev,save) values ('QA',game.hash_code(c),1,'{"zones":["pond"]}') returning id into u;
 -- A seventh-day legacy claim at 09:59 already has the civil date as its ledger key.
 perform game.post_ruby(u,'daily','2026-12-28',5);
 insert into game.passport(player,candy,days,last_day,seq) values(u,20,7,'2026-12-28',7);
 insert into game.fair_history(player,seq,action,candy,at) values(u,7,'daily',20,'2026-12-28 09:59+07');
 perform set_config('qa.time','2026-12-28 09:59:59+07',true);
 j:=public.tl_fair(c,'read',-1,0);
 if j->>'today' is distinct from '2026-12-27' or j->>'last_day' is distinct from j->>'today'
 or (j->>'until')::numeric-(j->>'now')::numeric<>1000
 or public.tl_fair(c,'daily',7,0)->>'error' is distinct from 'claimed' then raise exception 'legacy pre-reset'; end if;
 perform set_config('qa.time','2026-12-28 10:00+07',true);
 j:=public.tl_fair(c,'daily',7,0);
 if j->>'today' is distinct from '2026-12-28' or j->>'days' is distinct from '8' or j->>'candy' is distinct from '22'
 or j->>'ruby' is distinct from '7' or j->>'week' is distinct from '2026-12-21'
 or (j->>'until')::numeric-(j->>'now')::numeric<>86400000 then raise exception '10:00 rollover %',j; end if;
 if public.tl_fair(c,'daily',7,0)->>'error' is distinct from 'stale' then raise exception 'duplicate request'; end if;
 perform set_config('qa.time','2026-12-29 00:00+07',true);
 if public.tl_fair(c,'daily',8,0)->>'error' is distinct from 'claimed' then raise exception 'midnight'; end if;
 perform set_config('qa.time','2026-12-29 09:59:59.999+07',true);
 if public.tl_fair(c,'daily',8,0)->>'error' is distinct from 'claimed' then raise exception 'second day early'; end if;
 perform set_config('qa.time','2026-12-29 03:00Z',true);
 if public.tl_fair(c,'daily',8,0)->>'days' is distinct from '9' then raise exception 'second day reset'; end if;
 if (select count(*) from game.ruby_ledger where player=u and source='daily')<>3 then raise exception 'ledger'; end if;
 if has_function_privilege('anon','game.festival_day(timestamptz)','execute') then raise exception 'private'; end if;
end $test$;
rollback;
