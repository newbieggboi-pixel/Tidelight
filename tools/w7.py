from w2 import *
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; ks=[]; pg=page(b,er=er,cloud=False); W=pg.wait_for_timeout
    def sh(k,w=400): W(w); pg.screenshot(path=P+k+'.png'); ks.append(k)
    pg.evaluate(R.replace("xmas:12,sea:12","xmas:12,sea:12,reef:12")); pg.tap('#go'); W(800)
    for z in('pond','reef'):
        pg.evaluate(f"dev.U.close();dev.sail('{z}')"); W(2800); pg.tap('#bBoss'); sh('nb_v'+z); pg.tap('[data-a=bossgo]'); W(1200)
        for st in('fake','p0','cmd','p2','x'): r=pg.evaluate(STEP,dict(n=9000,stop=st)); print(z,st,r); st!='cmd' and sh(f'nb_{z}{st}',60 if st!='x' else 900)
        pg.evaluate("document.querySelector('[data-a=cardok]')?.click()"); W(200); pg.evaluate("dev.home()"); W(500); pg.evaluate("dev.U.close()")
    pg.evaluate("dev.U.open(dev.U2.museumView)"); sh('nb_mus'); sheet(ks,'nb.png'); print(er); b.close()
