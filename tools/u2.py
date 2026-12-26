from h import *
SV="""async(o)=>{dev.setState({v:2,t:5,coins:9999,day:o.day,min:o.min,rods:[o.rod],rod:o.rod,gear:{reel:6,line:8,sonar:4,box:3},baits:{squid:9,star:9,abyss:9,glow:9},bait:o.b||'squid',zones:['pond','reef','sea','ice','deep','trench'],zone:o.z,depth:o.d,lamp:!!o.l,dex:{minnow:{n:1,s:1}}});if(o.z)await dev.sail(o.z)}"""
HK="""(o)=>{const F=dev.F;F.fish=F.fish.filter(f=>Math.hypot(f.x-o.x,f.y-o.y)>170);dev.add(dev.FISH_BY_ID[o.id],true,1.1);const f=F.fish.at(-1);f.x=o.x;f.y=f.y0=o.y;f.mode='bite';f.tm=9;f.n=0;F.phase='wait';F.hook.x=o.x;F.hook.y=o.y;F.suitor=f;f.dir=-1}"""
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; pg=page(b,er=er,cloud=False); pg.tap('#go'); K=[]
    def sh(k): pg.screenshot(path=P+'e_'+k+'.png'); K.append('e_'+k)
    def sc(k,o,w=1.6): pg.evaluate(SV,o); time.sleep(w); sh(k)
    def fight(k,o,h,mode='burst',ex=.45):
        pg.evaluate(SV,o); time.sleep(.3); pg.evaluate(HK,h); time.sleep(2.6); pg.evaluate("dev.press()"); time.sleep(.15); pg.evaluate("dev.release()"); t=time.time()
        while time.time()-t<10 and pg.evaluate("dev.F.fight?.mode")!=mode: 
            T=pg.evaluate("dev.F.fight?.T"); 
            if T is None: print('lost',k); break
            pg.evaluate("dev.press()" if T<60 else "dev.release()"); time.sleep(.03)
        pg.evaluate("dev.release()"); time.sleep(ex); sh(k)
    sc('seastorm',dict(z='sea',day=4,min=600,rod='sun',d=30)); fight('orca',dict(z='sea',day=30,min=700,rod='dragon',d=30),dict(id='orca',x=520,y=360))
    sc('icewin',dict(z='ice',day=24,min=700,rod='frost',d=40)); fight('mammoth',dict(z='ice',day=22,min=1300,rod='frost',d=90),dict(id='mammoth',x=560,y=720))
    fight('clock',dict(z='deep',day=4,min=1300,rod='abyss',d=300,b='abyss'),dict(id='clockwork',x=600,y=900),mode='tell',ex=.05); sc('deepdusk',dict(z='deep',day=17,min=1060,rod='abyss',d=40,b='abyss'))
    fight('star',dict(z='trench',day=30,min=1330,rod='cosmos',d=900,b='star'),dict(id='stareater',x=700,y=1130)); fight('mega',dict(z='trench',day=29,min=700,rod='storm',d=500,b='abyss'),dict(id='megalodon',x=600,y=640),mode='rest',ex=.05)
    sc('autumn',dict(z='pond',day=16,min=1000,rod='seasons',d=3)); sc('eclipse',dict(z='reef',day=10,min=750,rod='coralsong',d=6)); sc('aurora',dict(z='ice',day=6,min=1300,rod='moonblade',d=20)); sc('biolum',dict(z='reef',day=4,min=1330,rod='starfall',d=8))
    pg.evaluate("dev.S.day=24;dev.S.min=700;dev.home()"); time.sleep(.8); sh('harborwin'); pg.evaluate("dev.S.day=7;dev.S.min=1300;dev.home()"); time.sleep(.8); sh('harbormoon')
    print(er[:6]); sheet(K[:8],'E1.png'); sheet(K[8:],'E2.png'); b.close()
