from h import *; from w5 import R as RICH; from statdb import q; import sys   # ตัวละครใหม่: หน้าออกแบบ ท่าเรือ บนเรือทุกท่า ของแต่งทุกชิ้น
q("delete from game.signups")
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; pg=page(b,w=844,h=390,er=er); W=pg.wait_for_timeout; ks=[]
    def sh(k): W(250); pg.screenshot(path=P+f'v_{k}.png'); ks.append('v_'+k)
    pg.tap('#go'); W(900); sh('cast')
    for t in('face','hair','hat','top','bot','full','foot'): pg.tap(f'[data-a=lt][data-v={t}]'); t=='top' and pg.evaluate("document.querySelector('[data-a=lk][data-v=\"5,10\"]').click()"); sh(t)
    pg.fill('#cn','ฮู้ดแมว'); pg.tap('[data-a=made]'); W(1200); pg.evaluate("dev.U.close()"); pg.evaluate(RICH); pg.evaluate("dev.S.made=true;dev.S.seen=['quest','sell','store','shop','museum','bed','wear','merch','map','book','mate'];dev.home()"); W(3500); sh('harbor'); pg.evaluate("document.querySelector('[data-k=shop]').click()"); W(430); sh('walk'); W(1200); pg.evaluate("dev.U.close();dev.U.open(dev.U2.wearView)"); sh('wear'); pg.evaluate("document.querySelector('[data-a=ws][data-v=hat]')?.click()"); sh('wear2'); pg.evaluate("dev.U.close()")
    for z in('pond','reef','sea','ice','deep','trench'):
        pg.evaluate("z=>{dev.S.zones.includes(z)||dev.S.zones.push(z);dev.sail(z)}",z); W(2600); pg.evaluate("dev.U.isOpen()&&dev.U.close()"); sh(z)
    pg.evaluate("dev.sail('pond')"); W(2500)
    pg.evaluate("dev.F.phase='charge';dev.F.power=.5"); sh('charge'); 
    print(er); sheet(ks[:8],'va.png'); sheet(ks[8:],'vb.png'); b.close()
