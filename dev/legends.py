"""Mobile Hunt test with synthetic starting equipment, real game inputs and replay."""
import os, secrets
from pathlib import Path
from playwright.sync_api import sync_playwright
from security import URL, DB, check, sql, rpc, seed, load
from urllib.request import urlopen
if (os.getenv('DATABASE_URL',DB)!=DB or 'local-dev' not in urlopen(URL+'data/config.js').read().decode()
    or sql("select inet_server_addr()='127.0.0.1' and inet_server_port()=5499 and game.conf('shop_mode')='test' and to_regclass('net.calls') is not null")!='t'):
    raise SystemExit('isolated local test DB required')
import json
def play(target):
    p.evaluate("""async target=>{
      const {aim}=await import('./data/legends.js');
      const act=document.querySelector('#act');
      let pressed=false;
      const hold=b=>{if(b!==pressed)act.dispatchEvent(new PointerEvent(b?'pointerdown':'pointerup',{pointerType:'touch'}));pressed=b};
      const loop=()=>{
        const f=dev.F,c=f.fight?.cmd;
        if(['idle','card','back'].includes(f.phase)){hold(false);return}
        if(f.phase==='charge')hold(f.power<(aim(target,f.t)??.55));
        else if(f.phase==='wait')hold(f.suitor?.mode==='bite');
        else if(f.phase==='fight')hold(c?c.k==='hold':f.fight.mode==='burst'?f.fight.T<40:f.fight.T<64);
        else hold(false);
        requestAnimationFrame(loop)
      };
      hold(true); requestAnimationFrame(loop);
    }""",target)
    p.wait_for_function("dev.F.phase==='fight'",timeout=24000)
    check('hooked '+target,p.evaluate('dev.F.ff.s.id')==target)
    if os.getenv('HUNT_SHOTS') and target not in ('layer','spindle','horse'):
        p.wait_for_function("dev.F.fight?.cmd?.w<0")
        p.screenshot(path=os.environ['HUNT_SHOTS']+'/'+target+'-beat.png')
    p.wait_for_function("dev.F.phase==='card' && !document.querySelector('#modal').hidden",timeout=95000)
def track():
    p.tap('#bBook');p.tap('[data-a=huntlog]');p.tap('[data-a=track]',timeout=3500)
    assert p.evaluate('dev.F.tracking')
def run(z,day,minute,target):
    global p
    uid='qa'+secrets.token_hex(5)
    code,login=seed(uid)
    fixture=dict(day=day,min=minute,gear=dict(line=8,reel=6,sonar=3,box=3),baits=dict(dough=3,shrimp=3,glow=3,star=3,squid=3,abyss=3),rods=['bamboo','sun','cosmos'],rod='cosmos',xp=200000,
                 zones=['pond',z],hunt=2)
    assert rpc('legend_cast',code=code,kind=target) is None
    sql(f"""update game.players set rev=rev+1,save=save||'{json.dumps(fixture)}'
     where id=(select player from game.creds where uname='{uid}')""")
    p=b.new_context(viewport={'width':667,'height':375},has_touch=True,is_mobile=True).new_page()
    p.on('pageerror',lambda e:errors.append(str(e.stack)[:190]))
    p.on('response',lambda r:print('API error',r.status) if r.status>=400 else None)
    try:
        p.goto(URL+'#dev');p.wait_for_selector('#go:visible')
        assert p.evaluate("async x=>{let r=await dev.SV.rpc('tl_login',x);if(r.ok)dev.SV.adopt(r);return r.ok}",login)
        p.tap('#go');assert p.evaluate('dev.SV.push()')
        p.evaluate('z=>dev.sail(z)',z);p.wait_for_function("dev.F.on")
        if z=='trench':
            assert p.evaluate('dev.SV.push()')
            # Place three synthetic treasures under the hook. Use the real spot handler and ticket.
            p.evaluate('''async ()=>{
              const {T,TR,SV}=dev;
              const ticket=await SV.rpc('tl_cast',{p_code:SV.cloud.code,p_zone:'trench'});
              if(!ticket) throw Error('missing ticket');
              await new Promise(resolve=>setTimeout(resolve,2300));
              T.spots=['chest','relic','chest'].map((t,i)=>({t,x:i*120,y:200,seen:true,p:0}));
              for(let i=0;i<3;i++) TR.nearSpots({x:i*120,y:200},.75,true,ticket)
            }''')
            assert p.evaluate('dev.SV.push()')
            check('three map pieces',load(code)['save']['legends']['maps']==3)
        if z=='reef':
            for bait,fish in [('dough','layer'),('shrimp','spindle'),('glow','horse')]:
                p.tap('#bBait');p.tap('[data-b='+bait+']')
                track();play(fish)
                p.tap('[data-a=keep]');assert p.evaluate('dev.SV.push()')
                s=load(code)['save']
                check('earned '+fish,fish in s['legends']['petals'] and s['baits'][bait]==2)
        treat=dict(tidebloom='star',volteel='squid',frosttitan='star',moonveil='abyss',wreckking='abyss')[target]
        p.tap('#bBait');p.tap('[data-b=worm]');p.tap('#bBook');p.tap('[data-a=huntlog]')
        check('poor bait refused',p.query_selector('[data-a=track]') is None);p.tap('[data-a=close]')
        p.tap('#bBait');p.tap('[data-b='+treat+']')
        track();play(target)
        if os.getenv('HUNT_SHOTS'):p.screenshot(path=os.environ['HUNT_SHOTS']+'/'+target+'-card.png')
        p.tap('[data-a=cardok]',timeout=4000);assert p.evaluate('dev.SV.push()')
        s=load(code)['save']
        check('treat spent',s['baits'][treat]==2)
        check('trophy '+target,s['hunt']==2 and s['legends']['won']==[target] and s['ruby']==108 and s['box'][0]['id']=='minnow')
        check('duplicate rejected',rpc('legend_cast',code=code,kind=target) is None)
        check('no page errors',not errors)
    except Exception:
        print(errors[:3],p.evaluate("window.dev && [dev.SV.cloud.state,dev.F.phase,dev.F.huntCast,dev.S.depth,dev.S.min,dev.F.hook.y,dev.F.suitor?.mode,dev.S.bait,document.querySelector('#modal').innerText.slice(-200)]"))
        if os.getenv('HUNT_SHOTS'):p.screenshot(path=os.environ['HUNT_SHOTS']+'/'+z+'.png')
        raise
    finally:
        p.close()
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch()
    for case in [('sea',4,500,'volteel'),('ice',22,500,'frosttitan'),('deep',7,1170,'moonveil'),('trench',10,540,'wreckking'),('reef',1,500,'tidebloom')]:
        if os.getenv('LEGEND_ZONE',case[0])==case[0]:run(*case)
    b.close()
