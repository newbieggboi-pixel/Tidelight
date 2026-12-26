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
    B.evaluate("dev.U.close()"); A.evaluate("dev.U.close();dev.NT.say('มาแล้วเหรอ')"); A.wait_for_timeout(500); sh(A,'pa1',.1); A.wait_for_timeout(1500); sh(A,'pa2',.1); sh(B,'pb2',.1)
    B.evaluate("document.querySelector('.hb[data-k=sell]').click()"); B.wait_for_function("dev.U.isOpen()"); A.wait_for_timeout(300); sh(A,'pa3',.1); A.wait_for_timeout(1300); sh(A,'pa4',.1); print('A เห็น B',A.evaluate("dev.PR.crowd().map(q=>[q.b.x|0,q.b.y|0,q.b.to,q.p&&q.p.n])")); A.tap('#bMate'); A.wait_for_timeout(300); print('หน้าห้อง:',A.inner_text('#modal .bd').replace('\n',' ')[:200]); A.evaluate("dev.U.close()")
    B.evaluate("dev.U.close();dev.sail('pond')"); A.wait_for_timeout(3500); print('B ออกทะเล A เห็น',A.evaluate("dev.PR.crowd().length")); sh(A,'pa5',.1); B.evaluate("dev.home()"); A.wait_for_timeout(700); print('B กลับ',A.evaluate("dev.PR.crowd().map(q=>[q.b.x|0,q.b.y|0,q.b.to])")); A.wait_for_timeout(1500); sh(A,'pa6',.1)
    n=LOG['n']; A.wait_for_timeout(8000); print('ข้อความต่อวินาที 2 คน',(LOG['n']-n)/8); B.evaluate("dev.NT.leave()"); A.wait_for_timeout(500); print('B ออกจากห้อง',A.evaluate("dev.PR.crowd().length"),A.locator('#names div').count())
    A.evaluate("()=>{const L=[[4,0,0,15,0,8,5,8,0,0,0,0,2,1,0,0],[2,0,0,23,0,0,0,0,0,2,0,0,0,3,0,0],[0,0,0,16,8,0,0,0,0,7,0,4,0,1,8,0]];L.forEach((k,i)=>dev.NT.R.peers.set('x'+i,{i:'x'+i,n:['ปลาทู','มินนี่','กัปตันโอ๊ต'][i],z:'',p:'',x:0,y:0,hx:0,hy:0,r:'bamboo',w:i==1?{hat:'halo'}:{},k,l:3+i*4,pw:1,age:-60,tt:0,q:null,say:i==2?'ไปตกปลากัน':'',sayT:20,fresh:false,aidT:0}))}"); A.wait_for_timeout(1500); A.evaluate("dev.NT.say('รอแป๊บ')"); sh(A,'pa7',.3); A.evaluate("dev.NT.live()[0].p='shop';dev.NT.live()[1].p='shop';dev.NT.live()[2].p='merch'"); A.wait_for_timeout(1500); sh(A,'pa8',.1)
    print(er); 
    from PIL import Image
    I=[Image.open(P+k+'.png').convert('RGB').resize((844,350)) for k in ('pa1','pb2','pa3','pa6','pa7','pa8')]; s=Image.new('RGB',(1696,3*358)); [s.paste(x,(i%2*852,i//2*358)) for i,x in enumerate(I)]; s.save(P+'pp.png'); b.close()
