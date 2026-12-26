from w5 import *; from statdb import q   # ท่ายืน: ทุกชุด + ท่าเรือ + หน้าแต่งตัว
with sync_playwright() as p:
    q("delete from game.signups"); b=p.chromium.launch(); er=[]; pg=page(b,w=844,h=390,er=er); W=pg.wait_for_timeout; pg.evaluate(OFF,True); pg.evaluate(R)
    pg.evaluate("""async()=>{const A=await import('/js/avatar.js'),d=document.createElement('canvas');d.id='zz';d.width=56*12;d.height=72*4;d.style='position:fixed;inset:0;z-index:99;background:#8a5a3a;image-rendering:pixelated;width:1344px;height:576px';const x=d.getContext('2d');
      for(let o=0;o<12;o++)for(let g=0;g<2;g++){const l=[g,[1,0,3,4,2,5][o%6],[0,2,5,7,10,3,6,1,8,11,2,12][(o+g*3)%12],(o*2+g)%13,g?1:0,o%8,0,0,o,[3,8,12,5,6,7,11,5,0,5,0,0][o],[9,3,8,3,12,3,10,3,4,12,0,0][o],[8,0,8,8,8,5,2,7,0,0,0,0][o]];const c=document.createElement('canvas');A.one(l,c,4,0);x.drawImage(c,o*56,g*72);const s=A.standOf(l,false);x.drawImage(s,(o%4)*56,0,56,72,o*56,144+g*72,56,72)}document.body.append(d)}"""); W(200); pg.set_viewport_size({'width':1344,'height':576}); pg.locator('#zz').screenshot(path=P+'av1.png'); pg.evaluate("zz.remove()"); pg.set_viewport_size({'width':844,'height':390}); W(300)
    pg.screenshot(path=P+'av2.png'); pg.tap('#go'); W(900); pg.evaluate("document.querySelector('[data-a=shut]')?.click()"); W(2500); pg.screenshot(path=P+'av3.png')
    pg.evaluate("dev.S.wear.hat=null;dev.S.wear.back='starcape';dev.S.look=[1,2,2,6,1,3,0,1,4,6,12,8]"); W(400); pg.screenshot(path=P+'av4.png')
    pg.evaluate("dev.S.wear.hat='santa';dev.S.wear.back='octopack';dev.S.wear.boat='shipcat';dev.S.wear.charm='clover';dev.S.look=[0,1,0,1,0,0,0,0,0,3,9,8]")
    for n,t in((5,'hat'),(6,'boat')): pg.evaluate("dev.U.close();dev.U.open(dev.U2.wearView)"); W(150); pg.evaluate(f"document.querySelector('[data-a=ws][data-v={t}]').click()"); W(200); pg.screenshot(path=P+f'av{n}.png')
    print(er); b.close()
from PIL import Image
I=[Image.open(P+f'av{i}.png').convert('RGB').resize((844,390)) for i in(3,4,5,6)]; s=Image.new('RGB',(1696,796)); [s.paste(x,(i%2*852,i//2*398)) for i,x in enumerate(I)]; s.save(P+'avs.png')
