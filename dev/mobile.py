"""Touch and reconnect scenarios. Uses only the isolated dev server and test data."""
from urllib.request import urlopen
from playwright.sync_api import sync_playwright
from security import DB, URL, check, sql, seed, value
import secrets, os, uuid

if (os.getenv('DATABASE_URL',DB)!=DB or 'local-dev' not in urlopen(URL+'data/config.js').read().decode()
    or sql("select inet_server_addr()='127.0.0.1' and inet_server_port()=5499 and game.conf('shop_mode')='test' and to_regclass('net.calls') is not null")!='t'):
    raise SystemExit('isolated local test DB required')
errors=[]
def page(w,h):
    ctx=browser.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
    p=ctx.new_page()
    p.on('pageerror',lambda _:errors.append(True))
    p.set_default_timeout(15000)
    p.route('**/fonts.g*/**',lambda route:route.abort())
    p.goto(URL+'#dev')
    p.wait_for_selector('#go:visible')
    return p

def reconnect(p):
    p.context.set_offline(False)
    p.evaluate("window.dispatchEvent(new Event('online'))")
    p.wait_for_function("dev.SV.cloud.state==='ok' && !dev.SV.session()?.flight && !dev.SV.session()?.dirty",timeout=7000)

def guest():
    before=int(sql("select count(*) from game.players"))
    p=page(390,800)
    p.tap('#go');p.wait_for_selector('#cn');p.fill('#cn','QA Guest')
    p.tap('[data-a=lkr]')
    p.context.set_offline(True)
    p.tap('[data-a=made]')
    p.wait_for_function("dev.SV.cloud.state==='err'")
    check('new guest avatar saved locally during outage',p.evaluate("JSON.parse(localStorage.getItem('tidelight.save')).made && !dev.SV.cloud.code"))
    reconnect(p)
    check('new guest reconnects once',int(sql('select count(*) from game.players'))==before+1 and p.evaluate("dev.SV.session().rev>0 && dev.S.made"))
    p.reload();p.wait_for_function("window.dev?.SV.cloud.state==='ok'")
    check('guest resumes after reload',p.evaluate("dev.S.made && dev.S.name==='QA Guest' && dev.S.coins===30 && dev.S.ruby===0"))
    p.context.close()

def pending():
    uid='qa'+secrets.token_hex(5)
    _,login=seed(uid)
    p=page(667,375)
    assert p.evaluate("async x=>{let r=await dev.SV.rpc('tl_login',x);if(r.ok)dev.SV.adopt(r);return r.ok}",login)
    p.tap('#go');assert p.evaluate('dev.SV.push()')
    p.context.set_offline(True)
    p.evaluate("dev.U.act('up','box');dev.S.mute=true;dev.SV.save();void dev.SV.flush(true)")
    p.wait_for_function("dev.SV.cloud.state==='err'")
    check('offline upgrade queued without cloud writes',value(uid,"save->>'coins'")=='130' and p.evaluate("dev.SV.session().flight.actions.some(a=>a.type==='up')"))
    check('wallet purchase blocked offline',not p.evaluate("dev.SV.purchase('seal',Math.floor(Date.now()/3600000))"))
    # Simulate reloading the available game files while the database is unreachable.
    block=lambda r:r.abort('internetdisconnected')
    for path in ['**/rest/v1/**','**/functions/v1/**']:p.route(path,block)
    p.context.set_offline(False)
    p.reload()
    p.wait_for_function("window.dev?.SV.cloud.state==='err'")
    check('reload with API offline keeps journal and no spendable local rubies',p.evaluate("dev.SV.session().flight && dev.S.ruby===0 && dev.S.mute"))
    for path in ['**/rest/v1/**','**/functions/v1/**']:p.unroute(path,block)
    reconnect(p)
    check('reconnect applies upgrade once',p.evaluate("dev.S.coins===30 && dev.S.gear.box===1 && dev.S.ruby===100") and value(uid,"save->>'coins'")=='30')
    p.tap('#go')
    assert p.evaluate("dev.SV.push()")
    # Simulate the network dropping after commit but before the client gets a response.
    def lose_reply(route):
        result=route.fetch(max_redirects=0)
        assert result.ok and result.json()['ok']
        route.abort('connectionclosed')
    p.route('**/functions/v1/economy',lose_reply,times=1)
    p.evaluate("dev.U.act('sellall');void dev.SV.flush(true)")
    p.wait_for_function("dev.SV.cloud.state==='err'")
    balance=value(uid,"save->>'coins'")
    request=p.evaluate('dev.SV.session().flight.request')
    assert str(uuid.UUID(request))==request
    assert int(balance)>30
    p.reload();p.wait_for_function("window.dev?.SV.cloud.state==='ok' && !dev.SV.session().flight")
    count=value(uid,f"(select count(*) from game.save_history h where h.player=game.players.id and h.request='{request}')")
    check('lost response does not duplicate sale on replay',count=='1' and value(uid,"save->>'coins'")==balance and p.evaluate("x=>dev.S.coins===x && !dev.S.box.length && !dev.SV.clash",int(balance)))
    p.context.close()

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    guest()
    pending()
    check('no mobile page errors',not errors)
    browser.close()
