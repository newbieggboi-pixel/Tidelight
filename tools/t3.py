from playwright.sync_api import sync_playwright
import time
P='/home/claude/fish/prev/c_'
from PIL import Image
sv="""(o)=>{dev.setState(Object.assign({v:1,t:1,coins:5000,day:3,min:o.min,gear:o.g,baits:{glow:9,lure:9,star:9,shrimp:9},bait:o.b,box:[],dex:{},zones:['pond','reef'],zone:o.z,depth:o.d,lamp:!!o.l},{}));dev.sail(o.z)}"""
hook="""(o)=>{const F=dev.F;F.fish=F.fish.filter(f=>f.s.tier!=9);dev.add(dev.FISH_BY_ID[o.id],true,o.s||1.1);const f=F.fish.at(-1);f.x=o.x;f.y=f.y0=o.y;f.mode='bite';f.tm=9;f.n=0;F.phase='wait';F.hook.x=o.x;F.hook.y=o.y;F.suitor=f;f.dir=-1}"""
G3=dict(rod=3,reel=3,line=4,sonar=4,box=2)
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    def mk(w,h):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True); pg=c.new_page(); pg.on('pageerror',lambda e:er.append(str(e))); pg.route('**/fonts.g*',lambda r:r.abort()); pg.goto('http://localhost:8123/index.html#dev'); time.sleep(3.5); pg.tap('#go'); return pg
    pg=mk(844,350); n=[]
    def sh(k,pg=pg): pg.screenshot(path=P+k+'.png'); n.append(k)
    def scene(k,o,wait=2.4): pg.evaluate(sv,o); time.sleep(wait); sh(k)
    scene('reefday',dict(min=700,g=G3,b='shrimp',z='reef',d=6),1.2)
    def fight(k,o,h,mode='burst',extra=.5):
        pg.evaluate(sv,o); time.sleep(.3); pg.evaluate(hook,h); time.sleep(2.2); pg.evaluate("dev.press()"); time.sleep(.2); pg.evaluate("dev.release()"); t=time.time()
        while time.time()-t<9 and pg.evaluate("dev.F.fight?.mode")!=mode:
            T=pg.evaluate("dev.F.fight?.T"); 
            if T is None: print('lost',k); break
            pg.evaluate("dev.press()" if T<60 else "dev.release()"); time.sleep(.03)
        pg.evaluate("dev.release()"); time.sleep(extra); sh(k)
    fight('ray',dict(min=1380,g=G3,b='glow',z='reef',d=16),dict(id='ray',x=430,y=330))
    fight('ink',dict(min=60,g=G3,b='glow',z='reef',d=28,l=1),dict(id='ink',x=400,y=600),extra=.7)
    fight('whale',dict(min=1300,g=G3,b='star',z='reef',d=26),dict(id='whale',x=420,y=520),mode='tell',extra=.1)
    fight('sail',dict(min=1060,g=G3,b='lure',z='reef',d=12),dict(id='sail',x=420,y=240))
    scene('pondnight',dict(min=1300,g=G3,b='glow',z='pond',d=12),1)
    pg.evaluate("dev.F.phase='wait';dev.F.hook.x=380;dev.F.hook.y=400"); time.sleep(2.2); sh('ponddeep')
    pg.evaluate("dev.home()"); time.sleep(.6); sh('harbornight')
    pg.evaluate("dev.F.caught={id:'whale',s:1.2};dev.S.dex.whale={n:1,s:1.2};dev.U.catchCard(dev.F.caught,{isNew:true,bonus:4510})"); time.sleep(.3); sh('whalecard')
    a=mk(390,740); time.sleep(.6); sh('port',a); a.evaluate(sv,dict(min=700,g=G3,b='shrimp',z='pond',d=4)); time.sleep(1); sh('port2',a)
    bb=a.locator('#act').bounding_box(); print('portrait act',bb); a.touchscreen.tap(bb['x']+40,bb['y']+40); time.sleep(.3); print('after tap',a.evaluate('dev.F.phase'))
    a=mk(1024,700); time.sleep(.6); sh('tab',a); a.evaluate(sv,dict(min=700,g=G3,b='shrimp',z='pond',d=4)); time.sleep(1); sh('tab2',a)
    print(er); b.close()
W=850; o=Image.new('RGB',(1704,2700)); x=y=0; rh=0
for k in n:
    i=Image.open(P+k+'.png').convert('RGB'); s=(844 if i.width>i.height else 420)/i.width; i=i.resize((int(i.width*s),int(i.height*s)))
    if x+i.width>1700: x=0; y+=rh+6; rh=0
    o.paste(i,(x,y)); x+=i.width+6; rh=max(rh,i.height)
o.crop((0,0,1704,min(2700,y+rh))).save(P+'all.png')
