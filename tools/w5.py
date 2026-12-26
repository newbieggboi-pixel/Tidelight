from w2 import *
OFF="(on)=>{const d=window.__d||(window.__d=Date.now.bind(Date)),n=d(),k=Math.floor(n/36e5)*36e5;const o=on?k+36e5+12e4-n:k+40*6e4-n;Date.now=()=>d()+o}"
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(); er=[]; ks=[]; pg=page(b,er=er); W=pg.wait_for_timeout
        def sh(k,w=500): W(w); pg.screenshot(path=P+k+'.png'); ks.append(k)
        pg.evaluate(OFF,False); sh('c_title'); pg.tap('#go'); sh('c_create',900); pg.fill('#cn','น้ำ<i>'); pg.tap('[data-a=lt][data-v=hair]'); pg.locator('[data-a=lk][data-v="2,4"]').tap(); pg.locator('[data-a=lk][data-v="3,6"]').tap(); sh('c_hair'); pg.tap('[data-a=lt][data-v=fit]'); pg.locator('[data-a=lk][data-v="8,4"]').tap(); sh('c_fit'); pg.locator('[data-a=lkno]').first.tap(); print(pg.inner_text('#toast')); pg.tap('[data-a=made]'); sh('c_h0',1500); print('acct',pg.evaluate("[dev.S.name,dev.SV.cloud.state,dev.S.look.join()]"))
        pg.tap('.hb.sail'); W(2500); sh('c_sea0')
        for i in range(12):
            pg.evaluate(STEP,dict(n=60*200,stop='x')); W(700); pg.evaluate("document.querySelector('[data-a=keep]')?.click()"); W(200); pg.evaluate("document.querySelector('.bn')?.click();document.querySelector('[data-a=hpb]')?.click()"); W(200); pg.evaluate("document.querySelector('[data-a=shut]')?.click()")
            if i in(0,2,4,11): pg.evaluate("dev.U.close();dev.home()"); W(500); pg.evaluate("document.querySelector('[data-a=shut]')?.click()"); sh('c_h%d'%(i+1),400); print(i+1,pg.inner_text('#toast')); pg.evaluate("dev.U.close();dev.sail('pond')"); W(2200)
        sheet(ks,'c1.png'); ks=[]
        pg.evaluate("dev.U.close();dev.home()"); W(500); pg.evaluate("document.querySelector('[data-a=shut]')?.click()"); pg.evaluate("dev.S.st.caught=30;dev.S.box.length=2;dev.S.coins=4000;dev.home()"); W(300); pg.evaluate('dev.U.close()'); pg.evaluate(OFF,True); W(1500); sh('d_merch0',400); pg.evaluate("dev.S.ruby=60"); pg.locator('.hb.mr').tap(); sh('d_merch'); st=pg.evaluate("dev.U3.stock(dev.S.mb.k).map(i=>[i.k,i.id,i.cost])"); print(st)
        for q in st: pg.evaluate("(id)=>{dev.S.ruby+=90;dev.U.redraw();document.querySelector(`[data-a=mbuy][data-v=${id}]`).click()}",q[1])
        sh('d_merch2'); print(pg.evaluate("[dev.S.ruby,dev.S.own,dev.S.rods,dev.S.fits,dev.S.bm,dev.S.seal,dev.S.mb]"))
        again=pg.evaluate("()=>{const r=dev.S.ruby;document.querySelector('[data-a=mbuy]')?.click();return [r,dev.S.ruby]}"); print('buy again',again)
        pg.evaluate("dev.U.open(dev.U3.rubyView)"); sh('d_ruby'); pg.evaluate("dev.U.close();dev.U.open(dev.U2.wearView)"); sh('d_wear'); pg.evaluate("document.querySelector('[data-a=ws][data-v=hat]').click()"); sh('d_hat'); pg.evaluate("dev.U.close();dev.U.open(dev.U.shopView)"); sh('d_shop'); pg.tap('[data-a=shop][data-v=gear]'); sh('d_gear'); pg.tap('[data-a=shop][data-v=sonar]'); sh('d_son')
        pg.evaluate("dev.U.close()"); 
        for i,o in enumerate(('void','royal')): pg.evaluate("(o)=>{dev.S.fits=['void','royal'];dev.S.own.push('squidhat','halo','ghostlamp','idol','abysseye');dev.S.rods.push('voidrod');dev.S.rod='voidrod';dev.S.look=[o==='void'?1:0,2,o==='void'?2:6,o==='void'?7:8,1,3,0,0,o==='void'?10:11,1,2,3];dev.S.wear={hat:o==='void'?'squidhat':'halo',back:'ghostlamp',boat:'idol',charm:'abysseye'}}",o); pg.evaluate("dev.sail('pond')"); W(2300); sh('d_sea%d'%i); pg.evaluate("dev.home()"); W(400); pg.evaluate("dev.U.close()")
        sh('d_harb'); sheet(ks,'c2.png'); print(sorted(set(er))[:8]); b.close()
