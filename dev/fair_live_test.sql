-- Disposable local DB only. No network or payment calls.
begin;
do $$
declare a text; b text; t uuid; j jsonb; u uuid; mode text;
begin
 if inet_server_addr() is distinct from '127.0.0.1'::inet or to_regclass('net.calls') is null then raise exception 'local only'; end if;
 insert into game.players(name,code_hash,rev,save,economy) values ('QA1',game.hash_code('qaAlice'),1,'{"zones":["pond"]}','{"trip":{"zone":"pond"}}') returning id into u;
 insert into game.players(name,code_hash,rev,save) values ('QA2',game.hash_code('qaBob'),1,'{}');
 foreach mode in array array['live','off','test'] loop
  update game.setting set v=mode where k='shop_mode';
  if public.tl_fair('qaAlice','read',-1,0)->>'seq' is distinct from '0' then raise exception 'fair %',mode; end if;
  a:=public.tl_friends('qaAlice','list','')->>'tag';
  b:=public.tl_friends('qaBob','list','')->>'tag';
  if a is null or b is null or a=b then raise exception 'handles'; end if;
 end loop;
 update game.setting set v='live' where k='shop_mode';
 perform public.tl_friends('qaAlice','send',b);
 if public.tl_friends('qaBob','accept',a)#>>'{rows,0,state}' is distinct from 'friend' then raise exception 'friends'; end if;
 if public.tl_fair('invalid','read',-1,0) is not null or public.tl_friends('invalid','list','') is not null then raise exception 'auth'; end if;
 j:=public.tl_fair('qaAlice','daily',0,0);
 if j->>'candy' is distinct from '2' or j->>'ruby' is distinct from '2' or public.tl_fair('qaAlice','daily',1,0)->>'error' is distinct from 'claimed' then raise exception 'daily'; end if;
 if public.tl_fair('qaAlice','winter_weighted',1,1)->>'seq' is distinct from '2' or public.tl_fair('qaAlice','winter_weighted',1,1)->>'error' is distinct from 'stale' then raise exception 'draw'; end if;
 t:=public.tl_contest('qaAlice','pond');
 if t is null then raise exception 'contest'; end if;
 update game.casts set used=true where id=t;
 update game.players set economy=jsonb_build_object('landed',jsonb_build_array(t),'ranked',jsonb_build_array(jsonb_build_object('ticket',t,'fish','carp','zone','pond','grams',1200))) where id=u;
 update game.players set economy=economy where id=u;
 if (select count(*) from game.candy_rolls where ticket=t)<>1 or public.tl_board('qaAlice','week','')#>>'{0,score}' is distinct from '1' then raise exception 'ranking'; end if;
 if game.conf('shop_mode') is distinct from 'live' or exists(select from net.calls) then raise exception 'side effects'; end if;
end $$;
rollback;
