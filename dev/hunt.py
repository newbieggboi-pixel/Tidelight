"""Mobile Hunt test with synthetic starting equipment, real game inputs and replay."""
import os, secrets
from pathlib import Path
from playwright.sync_api import sync_playwright
from security import URL, DB, check, sql, rpc, seed, value, call, apply, load
from urllib.request import urlopen
if (os.getenv('DATABASE_URL',DB)!=DB or 'local-dev' not in urlopen(URL+'data/config.js').read().decode()
    or sql("select inet_server_addr()='127.0.0.1' and inet_server_port()=5499 and game.conf('shop_mode')='test' and to_regclass('net.calls') is not null")!='t'):
    raise SystemExit('isolated local test DB required')
uid='qa'+secrets.token_hex(5)
code,login=seed(uid)
check('short line cannot request special encounter',rpc('hunt_cast',code=code,kind='carrier') is None)
sql(f"""update game.players set rev=rev+1,save=save||'{{"min":600,"gear":{{"line":2,"reel":4}},"baits":{{"dough":3}},"rods":["bamboo","sun","cosmos"],"rod":"cosmos","xp":200000}}'
 where id=(select player from game.creds where uname='{uid}')""")
check('no guardian ticket before ring',rpc('hunt_cast',code=code,kind='keeper') is None)
check('client cannot unlock hunt',apply(call(code,load(code)['rev'],[],save={'hunt':2}))['save']['hunt']==0)
errors=[]
def shot(name):
    if os.getenv('HUNT_SHOTS'):
        p.screenshot(path=str(Path(os.environ['HUNT_SHOTS'])/(name+'.png')))
def play(lose=False):
    p.evaluate("""lose=>{
      let pressed=false, last=0;
      const act=document.querySelector('#act');
      const hold=b=>{if(b!==pressed)act.dispatchEvent(new PointerEvent(b?'pointerdown':'pointerup',{pointerType:'touch'})); pressed=b};
      const loop=()=>{
        const f=dev.F, c=f.fight?.cmd;
        if(f.phase==='idle'||f.phase==='card'||f.phase==='back'){hold(false);return}
        if(f.phase==='charge')hold(f.power<.6);
        else if(f.phase==='wait')hold(f.suitor?.mode==='bite');
        else if(f.phase==='fight'){
          if(lose&&c?.k==='stop')hold(true);
          else if(c?.k==='mash'){if(performance.now()-last>65){hold(!pressed);last=performance.now()}}
          else hold(c?c.k==='hold':f.fight.mode==='burst'?f.fight.T<40:f.fight.T<63);
        } else hold(false);
        requestAnimationFrame(loop)
      };
      hold(true); requestAnimationFrame(loop);
    }""",lose)
    p.wait_for_function("dev.F.phase==='fight'",timeout=60000)
    print('Hooked',p.evaluate('dev.F.ff.s.id'))
    if lose:
        p.wait_for_function("dev.F.fight?.cmd?.k==='stop'")
        shot('seal')
        p.wait_for_function("dev.F.phase==='idle'",timeout=30000)
    else:
        p.wait_for_function("dev.F.phase==='card' && !document.querySelector('#modal').hidden",timeout=125000)
with sync_playwright() as pw:
    b=pw.chromium.launch()
    p=b.new_context(viewport={'width':667,'height':375},has_touch=True,is_mobile=True).new_page()
    p.on('pageerror',lambda e:errors.append(str(e)[:90]))
    p.on('response',lambda r:print('API error',r.status) if r.status>=400 else None)
    try:
        p.goto(URL+'#dev');p.wait_for_selector('#go:visible')
        assert p.evaluate("async x=>{let r=await dev.SV.rpc('tl_login',x);if(r.ok)dev.SV.adopt(r);return r.ok}",login)
        p.tap('#go');assert p.evaluate('dev.SV.push()')
        p.evaluate("dev.sail('pond')");p.wait_for_function("dev.F.on")
        p.tap('#bBook');p.tap('[data-a=huntlog]');shot('clues')
        p.tap('[data-a=close]');p.tap('#bBait');p.tap('[data-b=dough]')
        p.dispatch_event('#bDn','pointerdown');p.wait_for_function('dev.S.depth===115');p.dispatch_event('#bDn','pointerup')
        play();shot('carp')
        p.tap('[data-a=keep]');assert p.evaluate('dev.SV.push()')
        s=load(code)['save']
        check('ring granted from rare carp at 115m',s['hunt']==1 and s['baits']['dough']==2 and s['box'][-1]['id']=='coin')
        p.tap('#bBait');p.tap('[data-a=ring]');play(True)
        check('failed seal keeps ring for retry',p.evaluate("dev.F.ring && dev.S.hunt===1 && dev.S.st.lost===1"))
        assert p.evaluate('dev.SV.push()')
        check('ring survives failure on server',load(code)['save']['hunt']==1)
        play();shot('victory')
        check('victory fits viewport',p.evaluate("document.querySelector('.bd').scrollHeight<=document.querySelector('.bd').clientHeight+1"))
        p.tap('[data-a=cardok]');assert p.evaluate('dev.SV.push()')
        s=load(code)['save']
        check('guardian awards eight rubies once',s['hunt']==2 and s['ruby']==108 and s['baits']['dough']==2 and len(s['box'])==2)
        check('exactly one trophy reward', value(uid,"(select count(*) from game.ruby_ledger l where l.player=game.players.id and l.source='hunt:ringkeeper' and l.delta=8)")=='1')
        check('repeat summon denied',rpc('hunt_cast',code=code,kind='keeper') is None)
        p.set_viewport_size({'width':390,'height':800})
        p.reload();p.wait_for_function("window.dev?.SV.cloud.state==='ok'")
        p.tap('#go');p.tap('[data-k=museum]');p.tap('[data-a=huntlog]')
        p.wait_for_selector('#tk');shot('museum')
        check('title and exhibit after reload',p.evaluate("dev.S.hunt===2 && document.querySelector('#modal').textContent.includes('ผู้ครองวงธารา')"))
        check('carp and guardian each roll candy once',sql(f"select count(*)=2 from game.candy_rolls where player=(select player from game.creds where uname='{uid}')")=='t')
        check('no browser errors',not errors)
    finally:
        print(errors[:2],p.evaluate("window.dev && [dev.SV.cloud.state,dev.S.hunt,dev.F.phase,dev.F.huntCast,dev.S.depth,dev.S.min,dev.F.hook.y,dev.F.suitor?.mode,dev.S.bait]"))
        shot('last')
        b.close()
