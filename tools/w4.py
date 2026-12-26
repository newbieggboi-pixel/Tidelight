from w2 import *
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; ks=[]
    for nm,w,h in(('s',568,320),('p',390,780),('t',1024,768)):
        pg=page(b,w=w,h=h,er=er)
        def sh(k,w=.5): pg.wait_for_timeout(w*1000); pg.screenshot(path=P+k+'.png'); ks.append(k)
        pg.evaluate(R); pg.tap('#go'); pg.wait_for_timeout(900); sh('l_h'+nm)
        if nm!='t':
            for v in('wearView','museumView','mateView'): pg.evaluate(f"dev.U.close();dev.U.open(dev.U2.{v})"); sh('l_'+v+nm)
        pg.evaluate("dev.U.close();dev.sail('xmas')"); pg.wait_for_timeout(3000); sh('l_x'+nm); pg.evaluate("dev.T.need=1"); sh('l_b'+nm,1.2); pg.evaluate("dev.U.close();dev.T.need=0;dev.U.open(dev.U2.bossView)"); sh('l_bv'+nm); pg.tap('[data-a=bossgo]'); pg.wait_for_timeout(1500); print(pg.evaluate(STEP,dict(n=9000,stop='cmd'))); sh('l_f'+nm,.05)
    from PIL import Image
    for nm in 'spt':
        q=[k for k in ks if k.endswith(nm)]; ims=[Image.open(P+k+'.png').convert('RGB') for k in q]
        if nm=='p': ims=[i.rotate(90,expand=True) for i in ims]
        for k,i in zip(q,ims): i.save(P+k+'.png')
        sheet(q,'w4'+nm+'.png',w=760 if nm!='t' else 700)
    print(sorted(set(er))[:6]); b.close()
