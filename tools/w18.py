from h import *; from w5 import R as RICH; from statdb import q
q("delete from game.signups; select game.conf_set('shop_mode','live')")
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; ks=[]
    for k,(w,h),pre in(('day',(797,360),''),('night',(844,390),'dev.S.min=1300;'),('merch',(844,390),'M'),('small',(667,375),''),('walk',(844,390),'W'),('hd',(1920,1080),'')):
        pg=page(b,w=w,h=h,er=er)
        if pre=='M': pg.evaluate("(()=>{const D=Date.now,o=Math.ceil(D()/36e5)*36e5+6e4-D();Date.now=()=>D()+o})()")
        pg.evaluate(RICH); pg.evaluate("dev.S.made=true;dev.S.seen=['quest','sell','store','shop','museum','bed','wear','merch','map','book','mate'];"+(pre if len(pre)>1 else '')+"dev.home()"); pg.wait_for_timeout(400); pg.evaluate("import('/js/shop.js').then(m=>m.P.mode='live')"); pg.wait_for_timeout(5200); pg.evaluate("dev.U.isOpen()&&dev.U.close()"); pg.wait_for_timeout(900)
        if pre=='W': pg.evaluate("document.querySelector('[data-k=shop]').click()"); pg.wait_for_timeout(420)
        pg.screenshot(path=P+f'y_{k}.png'); ks.append('y_'+k); pg.context.close()
    sheet(ks,'ys.png'); print('errors',er); b.close()
