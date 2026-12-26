from w1 import *
import threading
socks=[]; LOG={'n':0,'ev':{}}
def ws(route):
    me={'r':route,'t':None}; socks.append(me)
    def on(msg):
        m=json.loads(msg)
        if m['event']=='phx_join': me['t']=m['topic']; route.send(json.dumps(dict(topic=m['topic'],event='phx_reply',ref=m['ref'],payload={'status':'ok','response':{}})))
        elif m['event']=='heartbeat': route.send(json.dumps(dict(topic='phoenix',event='phx_reply',ref=m['ref'],payload={'status':'ok'})))
        elif m['event']=='broadcast':
            LOG['n']+=1; e=m['payload']['event']; LOG['ev'][e]=LOG['ev'].get(e,0)+1
            for s in socks:
                if s is not me and s['t']==me['t']:
                    try: s['r'].send(json.dumps(dict(topic=m['topic'],event='broadcast',ref=None,payload=m['payload'])))
                    except Exception: pass
    route.on_message(on); route.on_close(lambda *a: socks.remove(me) if me in socks else None)
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; ks=[]
    def mk(seed):
        c=b.new_context(viewport={'width':844,'height':350},device_scale_factor=2,has_touch=True,is_mobile=True); c.route_web_socket(lambda u:'realtime' in u,ws) if hasattr(c,'route_web_socket') else None; pg=page(b,er=er,ctx=c); seed and pg.evaluate(seed); pg.tap('#go'); pg.wait_for_function("dev.SV.cloud.state==='ok'"); return pg
    A=mk(R); B=mk("dev.setState({v:2,t:1,mute:true,coins:100,day:1,min:500,name:'ต้น<b>x',rods:['bamboo','ocean'],rod:'ocean',zones:['pond'],box:[{id:'minnow',s:1.1},{id:'gar',s:1.3}],aq:{minnow:1},baits:{shrimp:50},bait:'shrimp',wear:{hat:''},look:[1,4,4,7,1,2,2,1,4,6,12,8],st:{caught:20}})")
    def sh(pg,k,w=.6): pg.wait_for_timeout(w*1000); pg.screenshot(path=P+k+'.png'); ks.append(k)
    A.tap('#bMate'); A.tap('[data-a=mkroom]'); A.wait_for_function("dev.NT.R.state==='on'"); code=A.evaluate("dev.NT.R.code"); print('room',code)
    B.tap('#bMate'); A.wait_for_timeout(200); B.fill('#rc','ZZZZZ'); B.tap('[data-a=joinroom]'); A.wait_for_timeout(1200); print('wrong room:',B.inner_text('#toast')); B.fill('#rc',code.lower()); B.tap('[data-a=joinroom]'); B.wait_for_function("dev.NT.R.state==='on'"); A.wait_for_timeout(3000)
    print('errs',sorted(set(er))[:4],LOG['ev'],B.evaluate("[dev.S.name,dev.SV.cloud.name,dev.NT.R.pid]"))
    print('A sees',A.evaluate("dev.NT.live().map(p=>[p.n,p.z,p.l])"),'B sees',B.evaluate("dev.NT.live().map(p=>[p.n,p.q])"),'B clock',B.evaluate("[dev.S.day,dev.S.min|0,dev.N.own]"),'A clock',A.evaluate("[dev.S.day,dev.S.min|0]"))
    print('B saved day',B.evaluate("dev.SV.save()||JSON.parse(localStorage['tidelight.save']).day"))
    B.tap('[data-a=qk][data-v="0"]'); sh(A,'m_roomA')
    # trade
    A.locator('[data-a=trade]').tap(); B.evaluate("dev.U.close()"); B.wait_for_selector('[data-a=tyes]',timeout=8000); sh(B,'m_ask',.2); B.tap('[data-a=tyes]'); A.wait_for_timeout(500)
    A.locator('[data-a=tadd]').nth(1).tap(); B.locator('[data-a=tadd]').nth(1).tap(); A.wait_for_timeout(500); A.tap('[data-a=tok]'); A.wait_for_timeout(400); sh(B,'m_trade',.1)
    B.locator('[data-a=tadd]').nth(0).tap(); A.wait_for_timeout(400); print('A lock reset:',A.evaluate("[dev.NT.X.okMe,dev.NT.X.okYou]")); A.tap('[data-a=tok]'); A.wait_for_timeout(300); B.tap('[data-a=tok]'); t0=time.time(); A.wait_for_function('!dev.S.esc'); B.wait_for_function('!dev.S.esc'); print('trade took',round(time.time()-t0,1))
    print('A box',A.evaluate("[dev.S.box.map(b=>b.id),dev.S.esc]"),'B box',B.evaluate("[dev.S.box.map(b=>b.id),dev.S.esc]"),A.inner_text('#toast'))
    # trade cancel
    A.evaluate("dev.U.close();dev.NT.askTrade(dev.NT.live()[0])"); B.wait_for_selector('[data-a=tyes]'); B.tap('[data-a=tno]'); A.wait_for_timeout(1200); print('cancel: X',A.evaluate("dev.NT.X"),A.evaluate("dev.S.box.length"))
    # one side drops mid-trade
    A.evaluate("dev.NT.askTrade(dev.NT.live()[0])"); A.wait_for_timeout(600); B.evaluate("dev.NT.answerTrade(true)"); A.wait_for_timeout(400); A.evaluate("dev.NT.setMine([{...dev.S.box[0]}])"); A.wait_for_timeout(400); n0=A.evaluate("dev.S.box.length"); B.evaluate("dev.NT.X.okMe=false;dev.NT.send('tr',{to:dev.NT.live()[0].i,k:'ok',id:dev.NT.X.id,y:true,a:dev.NT.X.mine,b:dev.NT.X.theirs})"); A.wait_for_timeout(400); A.evaluate("dev.NT.lockTrade()"); A.wait_for_timeout(500); mid=A.evaluate("[dev.S.box.length,dev.S.esc]"); print('half trade: before',n0,'during',mid)
    B.evaluate("dev.NT.X=null") if False else None
    # sail together
    A.evaluate("dev.U.close();dev.sail('sea')"); B.evaluate("dev.U.close();dev.U.open(dev.U.mapView)"); sh(B,'m_pass',.8); B.evaluate("dev.U.close();dev.sail('sea')"); A.wait_for_timeout(4000); B.evaluate("dev.press()"); A.wait_for_timeout(600); B.evaluate("dev.release()"); A.evaluate("dev.NT.say('มาทางนี้เลย')"); A.wait_for_timeout(2200); A.evaluate("dev.R.V.cx=300"); sh(A,'m_seaA',.05); A.evaluate("dev.press()"); A.wait_for_timeout(500); A.evaluate("dev.release()"); A.wait_for_timeout(1400); sh(A,'m_seaA2',.1); sh(B,'m_seaB',.1)
    print('B power',B.evaluate("import('./js/state.js').then(m=>[m.power('sea'),m.power('pond'),m.tough(),m.speed(),m.mateXp(),m.mateCoin()])"))
    # epic fight on B -> A helps
    B.evaluate("()=>{const F=dev.F,s=dev.FISH_BY_ID.thresher;F.fish=[];dev.add(s,true,1);const q=F.fish[0];q.x=F.hook.x;q.y=F.hook.y;F.suitor=q;q.mode='bite';q.tm=q.win=5;F.phase='wait';F.lock=0;F.press=false;dev.press()}"); A.wait_for_timeout(1200); A.evaluate("dev.F.phase='idle';dev.F.fight=null"); sh(A,'m_help',1.2); h=B.evaluate("dev.F.fight&&(dev.F.fight.hp=.4)"); A.evaluate("document.querySelector('#mates button')?.click()"); A.wait_for_timeout(400); print('aid hp',h,'->',B.evaluate("dev.F.fight?.hp"),B.inner_text('#hint'))
    B.evaluate("dev.F.fight&&(dev.F.fight.d=0)"); A.wait_for_timeout(1200); sh(B,'m_card',.1); c0=B.evaluate("dev.S.coins"); B.evaluate("document.querySelector('[data-a=keep]')?.click()"); print('keep bonus',B.evaluate("dev.S.coins")-c0,'goal',A.evaluate("dev.NT.R.goal"),B.evaluate("dev.NT.R.goal"))
    A.evaluate("dev.NT.visit(dev.NT.live()[0])"); sh(A,'m_visit',1); A.evaluate("dev.U.close()")
    n=LOG['n']; A.wait_for_timeout(10000); print('msgs/s for 2 players',(LOG['n']-n)/10,LOG['ev'])
    # reconnect + host leaves
    for s in list(socks): s['r'].close(code=1001,reason='x')
    A.wait_for_timeout(3500); print('reconnect',A.evaluate("dev.NT.R.state"),B.evaluate("dev.NT.R.state")); A.wait_for_timeout(3000); A.evaluate("dev.NT.leave()"); A.wait_for_timeout(1500); print('after host leaves: B mode',B.evaluate("[dev.F.on,dev.S.day,dev.N.zones,dev.N.mates]"),A.evaluate("[dev.S.day,dev.N.on]")); B.evaluate("dev.NT.leave()"); A.wait_for_timeout(600); print('B home',B.evaluate("[dev.F.on,dev.S.day,dev.S.min|0]")); A.wait_for_timeout(30000); print('A esc resolved',A.evaluate("[dev.S.box.length,dev.S.esc]"))
    sheet(ks,'w3.png'); print(sorted(set(er))[:8]); b.close()
