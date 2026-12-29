-- Only for the isolated loopback cluster.
begin;
do $$
declare u uuid; j jsonb; t text;
begin
 if inet_server_addr() is distinct from '127.0.0.1'::inet or to_regclass('net.calls') is null
 or game.conf('shop_mode') is distinct from 'test' then raise exception 'local only'; end if;
 insert into game.players(name,code_hash,rev,save) values ('QA',game.hash_code('qaGiant'),1,'{"zones":["pond"]}') returning id into u;
 insert into game.passport(player,candy,owned,pity) values(u,20,array[1,2,3,4,5,6,7,9,10],9);
 j:=public.tl_fair('qaGiant','winter_weighted',0,8);
 if j->>'candy' is distinct from '0' or j->>'prize' is distinct from '8' then raise exception 'single price'; end if;
 perform public.tl_fair('qaGiant','equip',1,6);
 j:=public.tl_giant_cast('qaGiant','pond');
 t:=j->>'ticket';
 if j#>>'{worn,5}' is distinct from '6' then raise exception 'cast'; end if;
 j:=public.tl_fair('qaGiant','equip',2,8);
 if j#>>'{worn,5}' is distinct from '0' or j#>>'{worn,7}' is distinct from '8' then raise exception 'exclusive'; end if;
 if public.tl_snapshot('qaGiant',gen_random_uuid())#>>array['casts',t,'worn','5'] is distinct from '6' then raise exception 'loadout drift'; end if;
 if public.tl_giant_cast('invalid','pond') is not null then raise exception 'auth'; end if;
 if has_function_privilege('anon','public.tl_snapshot(text,uuid)','execute') then raise exception 'private'; end if;
end $$;
rollback;
