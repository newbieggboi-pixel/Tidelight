"""Tides & Festivals test with synthetic starting equipment, real game inputs and replay."""
import os, secrets
from pathlib import Path
from playwright.sync_api import sync_playwright
from security import URL, DB, check, sql, rpc, seed, load, apply, call
from urllib.request import urlopen
if (os.getenv('DATABASE_URL',DB)!=DB or 'local-dev' not in urlopen(URL+'data/config.js').read().decode()
    or sql("select inet_server_addr()='127.0.0.1' and inet_server_port()=5499 and game.conf('shop_mode')='test' and to_regclass('net.calls') is not null")!='t'):
    raise SystemExit('isolated local test DB required')
from security import parallel
def fair(action='read',seq=-1,item=0):
    return rpc('fair',code=code,action=action,seq=seq,item=item)
uid='qa'+secrets.token_hex(5)
code,login=seed(uid)
def fixture(statement):
    sql(f"update game.passport set {statement} where player=(select player from game.creds where uname='{uid}')")
check('passport ready',fair()['seq']==0)
check('one claimant',sum(x.get('seq')==1 for x in parallel(lambda:fair('daily',0)))==1)
check('no double daily',fair('daily',1)['error']=='claimed')
total=2
for n in range(1,7):
    uid='qa'+secrets.token_hex(5)
    code,login=seed(uid)
    fair()
    fixture(f'days={n},candy={total},seq={n}')
    state=fair('daily',n)
    total+=state['ruby']-100
check('two seven-day tracks',state['candy']==20 and total==20)
fixture('pity=9,owned=array[1,2,3,4,5,6,7]')
check('guarantee',fair('winter_weighted',7,8)['prize']==8)
check('stale draw',fair('winter_weighted',7,8)['error']=='stale')
check('no direct purchase',fair('buy',8,3) is None and fair()['ruby']==105)
fixture('candy=4,owned=array[8]')
check('second costs five',fair('winter_weighted',8,2)['error']=='funds')
check('equip toggle',fair('equip',8,8)['worn'][7]==8)
fixture("candy=5,worn=array[0,0,0,0,0,0,0,0]")
check('cannot equip unowned',fair('equip',9,9) is None)
check('stable equipment slot',fair('equip',9,8)['worn']==[0,0,0,0,0,0,0,8])
check('no unearned rewards',all(fair(k,10,1)['error']=='locked' for k in ['cup','event','island']))
check('test purchase single debit',sum(x.get('seq')==11 for x in parallel(lambda:fair('winter_weighted',10,2)))==1)
check('ruby action disabled',fair('ruby',11) is None and fair()['ruby']==105)
check('insufficient candy',fair('buy',11,next(i for i in range(1,9) if i not in fair()['owned'])) is None)
check('20 percent distribution',sql('select avg((n>0)::int) between .19 and .21 and min(n)=0 and max(n)=3 from (select game.candy_drop() n from generate_series(1,50000)) r')=='t')
check('no fake results',not any(r['me'] for r in rpc('board',code=code,mode='week',fish='minnow')))
check('no contest outside trip',rpc('contest',code=code,zone='pond') is None)
r=apply(call(code,load(code)['rev'],[dict(type='bait5',v='petal'),dict(type='sail',v='pond')]))
check('petal bait and cost',r['save']['baits']['petal']==5 and r['save']['coins']==55)
t=rpc('contest',code=code,zone='pond')
check('locked zone, duplicate cast refused',bool(t) and not rpc('contest',code=code,zone='pond') and not rpc('contest',code=code,zone='ice'))
fake=dict(type='land',ticket=t,contest=True,id='minnow',s=50,d=160,frames=[])
check('forged weight refused',apply(call(code,r['rev'],[fake]))['why']=='cast')
check('no forged board rows',not any(r['me'] for r in rpc('board',code=code,mode='weight',fish='minnow')))
uid='qa'+secrets.token_hex(5)
code,login=seed(uid)
def commands(*actions):
    return apply(call(code,load(code)['rev'],[dict(type=t,v=v) for t,v in actions]))
check('locked island shop',not commands(('rbuy','sakura'))['ok'] and not commands(('rqgo','lava'))['ok'])
sql(f"""update game.players set rev=rev+1,save=save||'{{"zones":["pond","reef","sea"],"coins":100000,"rods":["bamboo","sun","cosmos"]}}'
 where id=(select player from game.creds where uname='{uid}')""")
check('new quest blocked before catch',not commands(('rqgo','lava'),('rqnext','lava'))['ok'])
peer,_=seed('qa'+secrets.token_hex(5))
def friends(who,action='list',tag=''):
    return rpc('friends',code=who,action=action,tag=tag)
me=friends(code)['tag']
other=friends(peer)['tag']
check('distinct stable public IDs',me!=other and friends(code)['tag']==me and friends(code,'send',me)['error']=='invalid')
check('private friend list',friends('invalid') is None)
check('one request',len(friends(peer,'send',me)['rows'])==1 and len(friends(peer,'send',me)['rows'])==1)
check('sender cannot accept',friends(peer,'accept',me)['rows'][0]['state']=='out')
sql(f"""update game.players set rev=rev+1,save=save||'{{"aq":{{"minnow":1,"ray":1}},"dex":{{"minnow":{{"s":1,"n":1}},"ray":{{"s":1,"n":1}}}}}}'
 where id=(select player from game.creds where uname='{uid}')""")
errors=[]
def shot(name):
    if os.getenv('HUNT_SHOTS'): p.screenshot(path=os.environ['HUNT_SHOTS']+'/fair-'+name+'.png')
with sync_playwright() as pw:
    b=pw.chromium.launch()
    p=b.new_context(viewport={'width':740,'height':360},has_touch=True,is_mobile=True).new_page()
    p.set_default_timeout(9000)
    p.on('pageerror',lambda e:errors.append(str(e.stack)[:250]))
    p.on('response',lambda r:print('API error',r.status) if r.status>=400 else None)
    try:
        p.goto(URL+'#dev'); p.wait_for_selector('#go:visible',timeout=22000)
        shot('title')
        assert p.evaluate("async x=>{let r=await dev.SV.rpc('tl_login',x);if(r.ok)dev.SV.adopt(r);return r.ok}",login)
        p.tap('#go'); p.wait_for_selector('[data-f=daily]');shot('daily')
        p.tap('[data-f=daily]');p.wait_for_selector('[data-f=daily]:disabled')
        p.tap('[data-a=close]');shot('town')
        p.tap('#portrait');p.wait_for_selector('#publicTag')
        check('visible profile ID',me in p.inner_text('#publicTag'))
        p.select_option('#profileTank','reef');p.wait_for_timeout(1500);shot('profile')
        p.tap('[data-profile=friends]');p.tap('[data-profile=accept]')
        p.wait_for_selector('[data-profile=remove]');shot('friends')
        check('accepted both ways',friends(peer)['rows'][0]['state']=='friend')
        p.tap('[data-profile=remove]');p.tap('[data-profile=confirm]')
        p.wait_for_selector('.card',state='detached')
        check('remove friend',not friends(peer)['rows'])
        p.fill('#friendInput',other);p.tap('[data-profile=send]');p.wait_for_selector('[data-profile=cancel]')
        check('decline',not friends(peer,'decline',me)['rows'])
        p.tap('[data-a=close]')
        p.tap('#atlas');p.wait_for_selector('.isles');shot('atlas')
        for i,z in [(1,'reef'),(2,'sea'),(0,'pond')]:
            p.tap(f'[data-f=isle][data-v="{i}"]')
            p.tap('[data-f=dock]')
            p.wait_for_timeout(2700)
            shot(z)
            if i:
                p.set_viewport_size({'width':667,'height':375})
                old=p.evaluate('()=>{const m=dev.S.min;dev.S.min=1280;return m}')
                p.wait_for_timeout(450);shot(z+'-night')
                p.evaluate('m=>{dev.S.min=m}',old)
                p.set_viewport_size({'width':740,'height':360})
                p.tap('.hb[data-k=shop]')
                p.wait_for_selector('[data-f=page][data-v="0"]')
                check(z+' local rod shop',p.locator('[data-a=rbuy][data-v="'+('sakura' if i==1 else 'sailwind')+'"]').count()==1)
                p.tap('[data-a=close]')
                check('stay at '+z+' after shopping',z==p.evaluate("async()=> (await import('./js/ports.js')).harbor.id"))
                p.tap('.hb[data-k=museum]')
                p.wait_for_selector('[data-a=huntlog]')
                p.tap('[data-a=close]')
                p.tap('#atlas');p.tap('[data-f=travel] >> nth=0')
                p.wait_for_function('dev.F.on')
                check('local fish '+z,p.evaluate('!!dev.F.local'))
                p.tap('#bHome')
                p.wait_for_function('!dev.F.on')
                check('return to '+z,z==p.evaluate("async()=> (await import('./js/ports.js')).harbor.id"))
            p.tap('#atlas')
        for i in (1,2,3,4,0):
            if i>=3:
                locked=p.locator(f'[data-f=isle][data-v="{i}"]')
                assert locked.is_disabled()
                before=p.inner_text('.tab0')
                locked.evaluate("b=>{b.disabled=false;b.click();b.disabled=true}")
                assert before==p.inner_text('.tab0')
                continue
            p.tap(f'[data-f=isle][data-v="{i}"]')
            assert p.locator('#guide').count() and p.locator('[data-f=travel]').count()==(3 if i<3 else 2)
        for i,k,q in [(0,'jadeite','lilyfrog'),(1,'sakura','jellyrod'),(2,'sailwind','lava')]:
            p.tap(f'[data-f=isle][data-v="{i}"]')
            p.tap('[data-f=tackle]');shot('rods'+str(i))
            p.tap(f'[data-a=rbuy][data-v="{k}"]')
            p.tap(f'[data-a=rqgo][data-v="{q}"]')
            assert p.evaluate('dev.SV.push()')
            s=load(code)['save']
            check('island shop and quest '+k,k in s['rods'] and 'cosmos' in s['rods'] and q in s['rq'])
            p.tap('[data-f=page][data-v="0"]')
        p.tap('[data-f=isle][data-v="0"]')
        check('island prices',s['coins']==23050)
        p.tap('[data-f=shop][data-v=bait]')
        p.wait_for_selector('[data-a=bait5][data-v=petal]')
        p.tap('[data-a=close]');p.tap('#atlas')
        p.tap('[data-f=look]');p.tap('[data-a=lt][data-v=top]');shot('look')
        p.tap('[data-a=rotate]');p.tap('[data-a=close]')
        check('avatar parts, palettes and directions',p.evaluate("""async ()=>{
          const a=await import('./js/avatar.js'), s=await import('./data/style.js');
          const cv=document.createElement('canvas');
          for(let i=0;i<s.AV_N.length;i++) for(let v=0;v<s.AV_N[i];v++){
            const l=[...s.AV0]; l[i]=v;
            if(i===10)l[9]=1;
            for(const pose of [0,1,2,3,4,5,6,7]) {
              a.one(l,cv,pose);
              if(!cv.width || !cv.height || !cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data.some((v,j)=>j%4===3&&v))return false;
            }
          }
          return true
        }"""))
        p.tap('#fairButton');p.wait_for_selector('.banner');shot('events')
        p.tap('nav [data-v="4"]');p.wait_for_selector('[data-f=winter8]');shot('draw')
        p.tap('[data-a=close]');p.tap('#atlas');p.tap('[data-f=travel] >> nth=0')
        p.wait_for_function('dev.F.on')
        p.tap('#fairButton');p.tap('[data-f=contest]')
        p.evaluate("""()=>{
         let hold=false;
         const loop=()=>{
          const f=dev.F;
          if(f.phase==='card'||f.phase==='back')return;
          const need=f.phase==='idle'||f.phase==='charge'&&f.power<.6||f.phase==='wait'&&f.suitor?.mode==='bite'||f.phase==='fight'&&f.fight.T<63;
          if(need!==hold){hold=need;if(hold)dev.press();else dev.release()}
          requestAnimationFrame(loop)
         };loop()
        }""")
        p.wait_for_function("dev.F.phase==='card'",timeout=55000)
        shot('catch');p.tap('[data-a=keep]');assert p.evaluate('dev.SV.push()')
        p.tap('#fairButton');p.tap('nav [data-v="2"]');p.wait_for_selector('.mine');shot('board')
        mine=lambda mode,fish='minnow':next(x for x in rpc('board',code=code,mode=mode,fish=fish) if x['me'])
        check('one candy roll per contest catch',sql(f"select count(*)=1 and sum(amount)={fair()['candy']-2} from game.candy_rolls where player=(select player from game.creds where uname='{uid}')")=='t')
        tid=sql(f"select ticket from game.candy_rolls where player=(select player from game.creds where uname='{uid}')")
        check('receipt replay has no effect',rpc('candy',code=code,casts=[tid,tid])==fair()['candy']-2)
        check('ranked catch',mine('week')['score']==mine('dex')['score']==1 and mine('weight',mine('week')['fish'])['score']>0)
        check('no duplicate daily on reload',fair()['days']==1 and fair('daily',1)['error']=='claimed')
        sql(f"""update game.regatta set day=date_trunc('week',game.festival_day(now())::timestamp)::date-1
          where player=(select player from game.creds where uname='{uid}')""")
        cup=fair('cup',1)
        check('one weekly reward',9 in cup['owned'] and cup['ruby']==102 and fair('cup',2)['error']=='locked')
        check('champion hat',fair('equip',2,9)['worn'][2]==9)
        # Synthetic podium fixtures in disposable PostgreSQL only.
        sql(f"""with tickets as (
          insert into game.casts(player,zone,used)
          select player,'contest:sea',true from game.creds cross join generate_series(1,3)
          where uname='{uid}' returning id,player)
          insert into game.regatta(ticket,player,fish,grams,zone,day)
          select id,player,(array['flying','wavy','skip'])[row_number() over ()],1200,'sea',
          game.festival_day(now()) from tickets""")
        initial=fair()['candy']
        check('festival milestones',all(fair('event',k+2,k)['candy']==initial+k for k in (1,2,3)))
        check('event replay blocked',fair('event',6,1)['error']=='locked')
        check('island quest once',fair('island',6,3)['candy']==initial+5 and fair('island',7,3)['error']=='locked')
        p.tap('nav [data-v="4"]');p.tap('[data-f=winter8]')
        p.wait_for_selector('.results button')
        check('one mobile draw with candy only',fair()['candy']==initial+4 and fair()['ruby']==102)
        check('no page errors',not errors)
    finally:
        print(errors[:3]);shot('last');b.close()

