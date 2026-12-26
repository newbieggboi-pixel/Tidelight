from w5 import *
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; ks=[]
    for nm,w,h in(('s',568,320),('p',390,780),('t',1024,768)):
        pg=page(b,w=w,h=h,er=er); W=pg.wait_for_timeout
        def sh(k,w=500): W(w); pg.screenshot(path=P+k+'.png'); ks.append(k)
        pg.evaluate(OFF,True); sh('e_t'+nm); pg.tap('#go'); sh('e_c'+nm,900); pg.evaluate("document.querySelector('[data-a=lt][data-v=hair]').click()"); sh('e_ch'+nm); pg.tap('[data-a=made]'); W(1500)
        if nm=='s':  # เติมเงินจำลองที่ฐานข้อมูลทดสอบ
            code=pg.evaluate("dev.SV.cloud.code"); subprocess.run(['su','postgres','-c','psql -p 5499 -h /tmp/pg -tAq'],input=f"insert into game.topups(player,rubies,amount_thb,provider,ref) values (game.pid('{code}'),50,35,'test','r1');",text=True)
            print('topup',pg.evaluate("dev.SV.topups()"),pg.evaluate("dev.S.ruby"),'again',pg.evaluate("dev.SV.topups()"),pg.evaluate("dev.S.ruby"))
        pg.evaluate(R); print(nm,'old save:',pg.evaluate("[dev.S.ruby,dev.S.seen.length,dev.S.made]")); pg.evaluate("dev.home()"); W(500); pg.evaluate("document.querySelector('[data-a=shut]')?.click()"); sh('e_h'+nm,3200); pg.evaluate("dev.U.open(dev.U3.merchView)"); sh('e_m'+nm); pg.evaluate("dev.U.close();dev.U.open(dev.U.shopView)"); sh('e_s'+nm)
    from PIL import Image
    for nm in 'spt':
        q=[k for k in ks if k.endswith(nm)]
        for k in q:
            i=Image.open(P+k+'.png').convert('RGB'); (i.rotate(90,expand=True) if nm=='p' else i).save(P+k+'.png')
        sheet(q,'w6'+nm+'.png',w=700 if nm!='t' else 520)
    print(sorted(set(er))[:6]); b.close()
