from h import *
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; pg=page(b,er=er); K=[]
    def sh(k): pg.screenshot(path=P+'d_'+k+'.png'); K.append('d_'+k)
    sh('title'); pg.tap('#go'); time.sleep(1.5); print('session',pg.evaluate("localStorage.getItem('tidelight.guest')")); sh('harbor')
    pg.evaluate("dev.setState({v:2,t:5,name:'มะลิ',coins:50000,day:6,min:700,rods:['bamboo','jadeite','ocean'],rod:'ocean',gear:{reel:3,line:3,sonar:3,box:2},zones:['pond','reef','sea'],zone:'reef',box:[{id:'puffer',s:1},{id:'puffer',s:1.1}],dex:{minnow:{n:3,s:1},sakura:{n:1,s:1.2},tuna:{n:1,s:1}}});dev.home()"); time.sleep(.4)
    H=lambda t:pg.locator('.hb',has_text=t).first.tap()
    H('ร้านคันเบ็ด'); time.sleep(.5); sh('rod1'); [ (pg.tap('[data-a=rnext]'),time.sleep(.45)) for _ in range(3)]; sh('rod2'); pg.tap('[data-a=rbuy][data-v=dragon]'); time.sleep(.3); print('rod',pg.evaluate("[dev.S.rod,dev.S.coins]")); [ (pg.tap('[data-a=rnext]'),time.sleep(.45)) for _ in range(5)]; sh('rod3'); pg.tap('[data-a=close]')
    H('เหยื่อ'); time.sleep(.3); pg.tap('[data-v=gear]'); time.sleep(2); sh('gear'); pg.tap('[data-a=close]'); H('ที่พัก'); time.sleep(.3); sh('inn'); pg.tap('[data-a=close]'); H('สมุดปลา'); time.sleep(.3); pg.tap('[data-a=dz][data-v=sea]'); time.sleep(.3); pg.tap('[data-a=dex][data-v=tuna]'); time.sleep(.2); sh('dex'); pg.tap('[data-a=close]')
    pg.tap('.sail'); time.sleep(.4); sh('map'); pg.tap('[data-a=sail][data-v=reef]'); time.sleep(2.5); sh('reef'); pg.tap('#bNpc'); time.sleep(.3); pg.tap('[data-a=rqgo][data-v=coralsong]'); time.sleep(.3); sh('marin'); pg.tap('[data-a=close]'); pg.tap('#bCog'); time.sleep(.3); pg.tap('[data-a=cshow]'); time.sleep(.3); sh('cog'); pg.tap('[data-a=close]')
    print(er); print(pg.evaluate("[dev.SV.cloud.state,dev.SV.cloud.rev]")); sheet(K[:8],'D1.png'); sheet(K[8:],'D2.png'); b.close()
