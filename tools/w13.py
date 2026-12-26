from w5 import *; from statdb import q   # ท่าเดิน + เดินไปร้าน
with sync_playwright() as p:
    q("delete from game.signups"); b=p.chromium.launch(); er=[]; pg=page(b,w=844,h=390,er=er); W=pg.wait_for_timeout; pg.evaluate(OFF,True); pg.evaluate(R)
    pg.evaluate("""async()=>{const A=await import('/js/avatar.js'),C=(await import('/data/style.js')).CAST,d=document.createElement('canvas');d.id='zz';d.width=56*12;d.height=72*4;d.style='position:fixed;inset:0;z-index:99;background:#8a5a3a;image-rendering:pixelated;width:1344px;height:576px';const x=d.getContext('2d');
      for(let o=0;o<12;o++){const l=C[o].l,s=(()=>{const c=document.createElement('canvas');c.width=256;c.height=92;for(let f=0;f<4;f++)c.getContext('2d').drawImage(A.cell(l,5,f),f*64,0);return c})();for(let f=0;f<4;f++)x.drawImage(s,f*56,0,56,72,o*56,f*72,56,72)}document.body.append(d)}"""); W(200); pg.set_viewport_size({'width':1344,'height':576}); pg.locator('#zz').screenshot(path=P+'wk1.png'); pg.evaluate("zz.remove()"); pg.set_viewport_size({'width':844,'height':390}); W(300)
    pg.tap('#go'); W(900); pg.evaluate("document.querySelector('[data-a=shut]')?.click()"); W(2600); ks=[]
    def tap(k): pg.evaluate(f"document.querySelector('.hb[data-k={k}]').click()")
    for k in('shop','museum','quest','bed','sell','merch'):
        t0=time.time(); tap(k); W(420); pg.screenshot(path=P+f'wa_{k}.png'); ks.append(f'wa_{k}'); pg.wait_for_function("dev.U.isOpen()"); print(k,'เปิดใน',round(time.time()-t0,2),'วิ',pg.evaluate("[dev.PR.me.x|0,dev.PR.me.y,dev.PR.me.d]")); pg.evaluate("dev.U.close()"); W(150); pg.screenshot(path=P+f'wb_{k}.png'); ks.append(f'wb_{k}')
    tap('bed'); W(100); tap('bed'); W(80); print('แตะซ้ำเปิดทันที',pg.evaluate("dev.U.isOpen()")); pg.evaluate("dev.U.close()"); tap('quest'); W(100); pg.locator('#cv').tap(position={'x':90,'y':378}); W(80); print('แตะฉากข้าม',pg.evaluate("dev.U.isOpen()")); pg.evaluate("dev.U.close()")
    tap('bed'); W(200); tap('shop'); pg.wait_for_function("dev.U.isOpen()"); print('เปลี่ยนใจกลางทาง',pg.inner_text('#modal h2')); pg.evaluate("dev.U.close()"); pg.evaluate("document.querySelector('.hb.sail').click()"); pg.wait_for_function("dev.U.isOpen()"); print('ออกเรือ',pg.inner_text('#modal h2')); pg.evaluate("dev.U.close();dev.sail('pond')"); W(2500); pg.evaluate("dev.home()"); W(120); a=pg.evaluate("dev.PR.me.x|0"); W(900); print('กลับจากทะเล เดินขึ้นท่า',a,'->',pg.evaluate("[dev.PR.me.x|0,dev.PR.walking()]"))
    print(er); b.close()
from PIL import Image
I=[Image.open(P+k+'.png').convert('RGB').crop((0,300,1688,780)).resize((844,240)) for k in ks]; s=Image.new('RGB',(1696,6*248)); [s.paste(x,(i%2*852,i//2*248)) for i,x in enumerate(I)]; s.save(P+'wk2.png')
