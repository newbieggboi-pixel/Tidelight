"""Regression tests for 008. Requires the isolated dev server and a dedicated local DB."""
import concurrent.futures as cf
import json, os, secrets, subprocess, uuid
from urllib.request import urlopen
from playwright.sync_api import sync_playwright

URL = 'http://127.0.0.1:8123/'
DB = 'postgresql://postgres@127.0.0.1:5499/postgres'
def sql(command):
    r = subprocess.run(['psql', DB, '-XAtq', '-v', 'ON_ERROR_STOP=1'], input=command,
                       capture_output=True, text=True, check=False)
    if r.returncode:
        raise RuntimeError('local fixture failed')
    return r.stdout.strip()
def check(title, condition):
    if not condition:
        raise AssertionError(title)
    print('PASS', title)
def send(path, body):
    with urlopen(URL+path, json.dumps(body).encode(), timeout=20) as r:
        return json.load(r)
def rpc(fn, **args):
    return send('rest/v1/rpc/tl_'+fn, {'p_'+k:v for k,v in args.items()})
def parallel(f):
    with cf.ThreadPoolExecutor(2) as pool:
        return list(pool.map(lambda _:f(),range(2)))
def call(code, rev, actions, **extra):
    return dict(code=code,rev=rev,request=str(uuid.uuid4()),prefs={},actions=actions,**extra)
def apply(data):
    return send('functions/v1/economy',data)
def load(code):
    return rpc('load',code=code)
def value(uid,field):
    return sql(f"select {field} from game.players join game.creds on player=id where uname='{uid}'")
def seed(uid):
    password=secrets.token_hex(12)
    code=rpc('guest',name='QA')['code']
    assert rpc('setid',user=uid,code=code,**{'pass':password})['ok']
    sql(f"""insert into game.staff select player,'test' from game.creds where uname='{uid}';
      insert into game.topups(player,rubies,amount_thb,provider,ref)
      select player,100,1,'local-fixture','{uid}' from game.creds where uname='{uid}';
      update game.players set save='{{"v":2,"name":"QA","made":true,"coins":130,"st":{{"caught":20}},
        "box":[{{"id":"minnow","s":1}}],"rods":["bamboo","sun"],"rod":"sun","od":[7],"tu":[]}}',rev=rev+1
        where id=(select player from game.creds where uname='{uid}');""")
    return code,dict(p_user=uid,p_pass=password)

def api_tests(uid,c):
    check('RLS and no direct or legacy writes',sql("""
    select not exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='game' and c.relkind='r' and (not c.relrowsecurity or
        has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE') or
        has_table_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,DELETE')))
    and not exists(select 1 from pg_proc f where f.pronamespace='public'::regnamespace
     and proname in ('tl_save','tl_trade','tl_trade_end','tl_snapshot','tl_commit')
     and (has_function_privilege('anon',f.oid,'execute') or has_function_privilege('authenticated',f.oid,'execute')));""")=='t')
    r=load(c)
    data=call(c,r['rev'],[])
    data['prefs']={'ruby':5000,'coins':8000,'rods':['cosmos'],'box':[],'od':[],'tu':[]}
    res=apply(data); s=res['save']
    check('ignore supplied balances, items, receipt lists',s['ruby']==100 and s['coins']==130 and s['rods']==['bamboo','sun'] and len(s['box'])==1 and 7 in s['od'] and len(s['tu'])==1)
    check('idempotent replay',apply(data)['rev']==res['rev'])
    check('stale revision refused',apply(call(c,r['rev'],[]))['why']=='conflict')
    check('missing revision refused',not apply(call(c,None,[]))['ok'])
    check('wrong account rejected',apply(call('invalid',res['rev'],[]))['why']=='no_player')
    check('unearned claim denied',not apply(call(c,res['rev'],[dict(type='xqget',v='x8')]))['ok'])
    check('unauthorized item purchase denied',not apply(call(c,res['rev'],[dict(type='rbuy',v='cosmos')]))['ok'])
    result=parallel(lambda:apply(call(c,res['rev'],[dict(type='up',v='box',level=0)])))
    check('one concurrent save wins',sum(x['ok'] for x in result)==1 and load(c)['save']['coins']==30)
    hour=int(sql("select floor(extract(epoch from now())/3600)"))
    action=dict(type='merchant',hour=hour-1,v='seal')
    check('wrong merchant window refused',apply(call(c,load(c)['rev'],[action]))['why']=='closed')
    if int(sql("select extract(minute from now() at time zone 'UTC')::int"))<15:
        item=json.loads(subprocess.check_output(['node','--input-type=module','-e',
          f"import {{stock}} from './public/js/rules.js';console.log(JSON.stringify(stock({hour}).at(-1)))"],text=True))
        action=dict(type='merchant',v=item['id'],hour=hour,cost=0)
        order=call(c,load(c)['rev'],[action])
        parallel(lambda:apply(order))
        r=load(c)
        check('merchant price and concurrent retry',r['ruby']==100-item['cost'] and apply(order)['ok'])
        check('repeat purchase with new request refused',not apply(call(c,r['rev'],[action]))['ok'] and load(c)['ruby']==r['ruby'])
    else:
        print('SKIP merchant open window (requires test database clock at minute 00-14)')
    r=load(c)
    check('backups match each revision',int(value(uid,"(select count(*) from game.save_history h where h.player=game.players.id)"))==r['rev'])
    me=rpc('room',code=c,room='')
    other=rpc('guest',name='QA2')['code']
    peer=rpc('room',code=other,room=me['room'])
    assert apply(call(other,0,[]))['ok']
    fake=[dict(id='minnow',s=1)]*2
    check('cannot offer same fish twice',rpc('exchange',code=c,id=str(uuid.uuid4()),peer=peer['pid'],rev=r['rev'],give=fake,get=[])['status']=='bad')
    t=str(uuid.uuid4())
    a=dict(code=c,id=t,peer=peer['pid'],rev=r['rev'],give=fake[:1],get=[])
    b=dict(code=other,id=t,peer=me['pid'],rev=1,give=[],get=fake[:1])
    assert rpc('exchange',**a)['status']=='pending'
    assert rpc('exchange',**b)['status']=='done'
    assert rpc('exchange',**a)['status']=='done'
    check('one transfer on replay',not load(c)['save']['box'] and load(other)['save']['box']==fake[:1])

    check('no room award from client claims',not apply(call(c,load(c)['rev'],[dict(type='goal')]))['ok'])
    # Put the test room one catch from the goal and simulate an already verified catch.
    sql(f"""update game.rooms set caught=15 where code='{me['room']}';
      insert into game.casts(player,zone) values ('{me['pid']}','pond');""")
    sql(f"""select public.tl_commit('{c}',p.rev,gen_random_uuid(),p.save,p.economy,'[]',
      jsonb_build_array((select id from game.casts where player=p.id limit 1)),'[]')
      from game.players p where p.id='{me['pid']}';""")
    check('verified room goal creates one delivery per member',sql("select count(*)=2 and count(distinct player)=2 from game.deliveries where source='goal'")=='t')
    for code in [c,other]:
        base=load(code)
        first=apply(call(code,base['rev'],[]))
        second=apply(call(code,first['rev'],[]))
        assert second['save']['coins']==first['save']['coins']>base['save']['coins']
    check('room goal fulfilled only once',sql("select bool_and(delivered) from game.deliveries where source='goal'")=='t')

def payments(uid,c):
    import base64
    adm,_=seed(uid+'staff')
    sql(f"update game.staff set role='admin' where player=(select player from game.creds where uname='{uid}staff')")
    orders=parallel(lambda:rpc('buy',code=c,good='start1'))
    oid=orders[0]['order']['id']
    check('concurrent buy returns same order',orders[1]['order']['id']==oid)
    dummy=base64.b64encode(bytes.fromhex('ffd8ff')+os.urandom(1200)).decode()
    assert send('functions/v1/slip',dict(code=c,order=oid,jpg=dummy))['ok']
    slip=int(sql(f"select slip from game.orders where id={int(oid)}"))
    r=load(c)
    def approve(user):
        return rpc('judge',code=user,order=oid,slip=slip,ok=True)
    check('player cannot approve own order',approve(c) is None)
    decisions=parallel(lambda:approve(adm))
    check('one successful approval',sum(x['ok'] for x in decisions)==1 and approve(adm)['why']=='already')
    check('instant credit at approval',load(c)['ruby']==r['ruby']+10)
    check('one ledger entry',sql(f"select count(*) from game.ruby_ledger where source='order' and ref='{int(oid)}'")=='1')
    for i in range(2):
        res=apply(call(c,load(c)['rev'],[]))
        assert res['ok']
    s=res['save']
    check('paid items once after repeated sync',s['rods'].count('dragon')==1 and s['coins']==r['save']['coins']+1000 and s['baits']['star']==r['save']['baits'].get('star',0)+6 and s['ruby']==r['ruby']+10)
    check('wallet reconciles',sql("select not exists(select 1 from game.players p where p.rubies<>coalesce((select sum(delta) from game.ruby_ledger l where l.player=p.id),0))")=='t')

def browser_tests(browser,uid,login):
    def page():
        p=browser.new_context(viewport={'width':844,'height':390},has_touch=True,is_mobile=True).new_page()
        p.set_default_timeout(12000)
        p.route('**/fonts.g*/**',lambda r:r.abort())
        p.goto(URL+'#dev'); p.wait_for_selector('#go:visible')
        assert p.evaluate("async x=>{let r=await dev.SV.rpc('tl_login',x);if(r.ok)dev.SV.adopt(r);return r.ok}",login)
        p.tap('#go');assert p.evaluate('dev.SV.push()')
        return p
    b=page(); a=page()
    a.evaluate("dev.U.act('up','box')")
    assert a.evaluate("dev.SV.push()")
    before=value(uid,"(rev,save->>'coins',rubies,save->'box',save->'rods',save->'gear')")
    b.evaluate("dev.SV.save(); void dev.SV.flush(true)")
    b.wait_for_selector('[data-a=yes]')
    writes=[]
    b.on('request',lambda r:writes.append(1) if r.url.endswith('/economy') else None)
    b.reload();b.wait_for_selector('[data-a=yes]')
    frozen=b.evaluate("[localStorage.getItem('tidelight.save'),localStorage.getItem('tidelight.guest')]")
    b.evaluate("document.dispatchEvent(new Event('visibilitychange'));dev.SV.save();void dev.SV.flush(true)")
    b.wait_for_timeout(900)
    check('reload while choosing freezes all writes',not writes and b.evaluate('dev.SV.clash') and before==value(uid,"(rev,save->>'coins',rubies,save->'box',save->'rods',save->'gear')"))
    check('local autosave frozen',frozen==b.evaluate("[localStorage.getItem('tidelight.save'),localStorage.getItem('tidelight.guest')]"))
    a.evaluate("dev.SV.save()")
    assert a.evaluate("dev.SV.push()")
    prompt=b.query_selector('[data-a=yes]')
    prompt.tap()
    b.wait_for_function("el=>!el.isConnected",arg=prompt)
    b.wait_for_selector('[data-a=yes]')
    check('server advanced during choice, ask again',b.evaluate('dev.SV.clash') and not writes)
    b.tap('[data-a=yes]');b.wait_for_function('!dev.SV.clash')
    check('cloud choice keeps inventory and spend',b.evaluate("dev.S.coins===30 && dev.S.gear.box===1 && dev.S.ruby===100 && dev.S.box.length===1 && dev.S.rods.includes('sun')"))
    check('local backup exists',b.evaluate("JSON.parse(localStorage.getItem('tidelight.save.backup')).length>0"))
    b.evaluate("""()=>{let k='tidelight.save';let s=JSON.parse(localStorage.getItem(k));Object.assign(s,{ruby:999999,coins:999999,rods:['cosmos'],box:[]});localStorage.setItem(k,JSON.stringify(s))}""")
    b.reload();b.wait_for_selector('#go:visible');b.wait_for_function("dev.SV.cloud.state==='ok'")
    check('local tampering discarded',b.evaluate("dev.S.ruby===100 && dev.S.coins===30 && dev.S.box.length===1 && !dev.S.rods.includes('cosmos')"))
    b.tap('#go');assert b.evaluate('dev.SV.push()')
    a.evaluate("dev.S.mute=true;dev.SV.save();void dev.SV.flush(true)")
    a.wait_for_selector('[data-a=no]');a.tap('[data-a=no]');a.wait_for_function('!dev.SV.clash')
    assert a.evaluate('dev.SV.push()')
    check('local choice revalidates against current revision',a.evaluate('dev.S.mute && dev.S.coins===30 && dev.S.ruby===100 && dev.S.gear.box===1'))
    a.evaluate("""()=>{dev.SV.record('sell','minnow',{size:1});dev.SV.record('up','box',{level:0});dev.SV.record('home');dev.SV.save()}""")
    assert a.evaluate('dev.SV.push()')
    check('commands survive rejected stale upgrade',a.evaluate("dev.S.coins>30 && dev.S.gear.box===1 && !dev.S.box.length"))
    a.context.close();b.context.close()

if __name__=='__main__':
    if os.getenv('DATABASE_URL',DB)!=DB or 'local-dev' not in urlopen(URL+'data/config.js').read().decode() or sql("select inet_server_addr()='127.0.0.1' and inet_server_port()=5499 and game.conf('shop_mode')='test' and to_regclass('net.calls') is not null")!='t':
        raise SystemExit('isolated local test DB required')
    uid='qa'+secrets.token_hex(4)
    c,_=seed(uid)
    api_tests(uid,c)
    payments(uid,c)
    _,login=seed(uid+'b')
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        browser_tests(browser,uid+'b',login)
        browser.close()
