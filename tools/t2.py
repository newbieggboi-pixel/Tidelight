from playwright.sync_api import sync_playwright
import time,sys
P='/home/claude/fish/prev/'
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':844,'height':350},device_scale_factor=2,has_touch=True,is_mobile=True); pg=c.new_page()
    er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.route('**/fonts.g*',lambda r:r.abort())
    pg.goto('http://localhost:8123/index.html#dev'); time.sleep(4); pg.tap('#go'); time.sleep(.5); pg.tap('.sail'); time.sleep(.4); pg.screenshot(path=P+'b_map.png'); pg.tap('[data-a=sail]'); time.sleep(1)
    box=pg.locator('#act').bounding_box(); x,y=box['x']+50,box['y']+50; m=pg.mouse; shots=set(); caught=0; t0=time.time(); held=False
    def st(): return pg.evaluate("({p:dev.F.phase,q:dev.F.suitor?.mode,T:dev.F.fight?.T,m:dev.F.fight?.mode,l:dev.F.fight?.load,n:dev.S.st.caught,lost:dev.S.st.lost,open:!document.getElementById('modal').hidden})")
    m.move(x,y)
    while time.time()-t0<150 and caught<6:
        s=st()
        if s['p']=='idle' and not s['open']: m.down(); time.sleep(.45); 'charge' in shots or (shots.add('charge'),pg.screenshot(path=P+'b_charge.png')); m.up(); time.sleep(.5)
        elif s['p']=='wait' and s['q']=='bite': 'bite' in shots or (shots.add('bite'),pg.screenshot(path=P+'b_bite.png')); m.down(); held=True
        elif s['p']=='fight' and s['T'] is not None:
            want=s['T']<72 and not(s['m'] in('tell','burst') and s['l']>.45) or s['T']<24
            if want!=held: (m.down if want else m.up)(); held=want
            if s['m']=='burst' and 'fight' not in shots: shots.add('fight'); pg.screenshot(path=P+'b_fight.png')
        elif s['p']=='card':
            if held: m.up(); held=False
            if s['open']: time.sleep(.3); f=f'card{caught}'; pg.screenshot(path=P+f'b_{f}.png') if caught<2 else None; pg.tap('[data-a=keep]'); caught+=1; m.move(x,y); time.sleep(.2)
        elif held: m.up(); held=False
        time.sleep(.02)
    print('caught',caught,'t',round(time.time()-t0),st(),pg.evaluate("JSON.stringify(dev.S)"))
    for _ in range(20):
        if st()['p']=='idle': break
        if st()['p']=='wait': pg.evaluate("document.getElementById('bBack').click()")
        time.sleep(.5)
    pg.tap('#bHome'); time.sleep(.4); pg.screenshot(path=P+'b_home.png'); pg.tap('[data-h="1"]'); time.sleep(.3); pg.screenshot(path=P+'b_market.png'); pg.tap('[data-a=sellall]'); time.sleep(.2); pg.tap('[data-a=close]'); pg.tap('[data-h="2"]'); time.sleep(.2); pg.screenshot(path=P+'b_shop1.png'); pg.tap('[data-v=gear]'); time.sleep(.2); pg.locator('[data-a=up]:not([disabled])').first.tap() if pg.locator('[data-a=up]:not([disabled])').count() else print('cannot afford'); time.sleep(.2); pg.screenshot(path=P+'b_shop2.png'); pg.tap('[data-a=close]')
    for h,n in(('0','quest'),('3','sonar'),('4','dex'),('5','inn')): pg.tap(f'[data-h="{h}"]'); time.sleep(.25); pg.screenshot(path=P+f'b_{n}.png'); pg.tap('[data-a=close]')
    pg.tap('#bCog'); time.sleep(.2); pg.screenshot(path=P+'b_cog.png'); print(er, pg.evaluate("[dev.S.coins,JSON.stringify(dev.S.gear)]")); b.close()
