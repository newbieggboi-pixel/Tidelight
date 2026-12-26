from h import *; from w5 import R as RICH; from statdb import q; import sys   # เดินจริงที่ท่าเรือ: เก็บภาพทุก 90 ms + ทดสอบเลือกสีขณะใส่ชุดเต็ม
q("delete from game.signups")
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; c=b.new_context(viewport={'width':844,'height':390},device_scale_factor=1,has_touch=True,is_mobile=True)
    pg=page(b,er=er); pg.evaluate(RICH); W=pg.wait_for_timeout; W(300); pg.tap("#go") if pg.query_selector("#go:not([hidden])") else 0; W(900); pg.evaluate("document.querySelector(\"#modal .x\")?.click()"); W(300)
    PI="async([k])=>{const P=await import('/js/pier.js');P.go(k)}"
    from PIL import Image; ims=[]
    for k in('museum','shop','pier'):
        pg.evaluate(PI,[k])
        for i in range(8): W(110); pg.screenshot(path=P+'t.png'); im=Image.open(P+'t.png').convert('RGB'); x,y=pg.evaluate("async()=>{const P=await import('/js/pier.js');const v=document.querySelector('canvas').getBoundingClientRect();return [P.me.x,P.me.y]}"); ims.append((k,x,y,im))
        W(2200)
    print([(k,int(x),int(y)) for k,x,y,_ in ims]); w=Image.new('RGB',(844*3,390*8))
    for i,(k,x,y,im) in enumerate(ims): w.paste(im,((i//8)*844,(i%8)*390))
    [w.paste(im.crop((120,60,844,390)),((i//8)*844,(i%8)*390)) for i,(k,x,y,im) in enumerate(ims)]; w.save(P+'wk.png')
    r=pg.evaluate("""async()=>{const U=await import('/js/ui3.js'),T=await import('/js/state.js');const S=T.S;S.av[9]=2;U.ACT3.lk('6,6');const a=[S.av[9],S.av[6]];S.av[9]=2;U.ACT3.lk('10,4');return [a,S.av[9],S.av[10]]}"""); print('สี',r,er); b.close()
