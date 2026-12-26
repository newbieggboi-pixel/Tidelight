from w1 import *
STEP="""(o)=>{const F=dev.F;let i=0;for(;i<o.n;i++){
 if(F.phase==='idle')dev.press();else if(F.phase==='charge'&&F.power>.4)dev.release();else if(F.phase==='wait'){if(o.stop==='fake'&&F.suitor?.mode==='fake'&&F.suitor.tm<.5)return 'fake';if(F.suitor?.mode==='bite'&&F.suitor.tm<F.suitor.win-.3)dev.press();else dev.release()}
 else if(F.phase==='fight'){const f=F.fight,c=f.cmd;let w;if(c){w=c.w>0?false:c.k==='mash'?(i%10<5):c.k==='hold';if(o.stop==='cmd'&&c.w<=0&&c.t<1.2)return c.k;}else w=f.T<72&&!((f.mode==='tell'||f.mode==='burst')&&f.load>.45)||f.T<24;if(o.stop==='p'+f.ph&&f.mode==='burst'&&f.t<.6)return 'ph'+f.ph;w?dev.press():dev.release()}
 else if(F.phase==='card')return 'card';dev.step(1/60)}return F.phase+' '+(F.fight?F.fight.ph+' '+F.fight.hp:'')}"""
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(); er=[]; pg=page(b,er=er); pg.evaluate(R); pg.tap('#go'); time.sleep(1); ks=[]
        def sh(k,w=.15): time.sleep(w); pg.screenshot(path=P+k+'.png'); ks.append(k)
        pg.evaluate("dev.U.close();dev.sail('sea')"); time.sleep(3)
        pg.tap('#bBoss'); time.sleep(.3); sh('b_view'); pg.tap('[data-a=bossgo]'); time.sleep(1.5); sh('b_come')
        for st in('fake','p0','p1','cmd','p2','x'):
            r=pg.evaluate(STEP,dict(n=60*150,stop=st)); print(st,r); sh('b_'+st,.05 if st!='x' else 1)
        print(pg.evaluate("[dev.S.boss,dev.S.bm,dev.S.own,dev.S.xp,dev.T.bosses]")); pg.tap('[data-a=cardok]'); time.sleep(.3)
        for z in('pond','xmas'):
            pg.evaluate(f"dev.home()"); time.sleep(.6); sh('b_trip') if z=='pond' else 0; pg.evaluate("dev.U.close()"); pg.evaluate(f"dev.sail('{z}')"); time.sleep(3)
            print(pg.evaluate("dev.T.spots.map(s=>[s.t,s.x|0,s.y|0,dev.F.z.bed])"))
            pg.evaluate("()=>{const F=dev.F,s=dev.T.spots.find(s=>s.t!=='shrine')||dev.T.spots[0];s.seen=true;dev.S.depth=(s.y)/F.z.ppm;F.phase='wait';F.hook.x=s.x;F.hook.y=s.y-20;F.hook.vy=0;dev.T.spots.forEach(q=>q.seen=true)}"); sh('b_sp'+z,.5)
            time.sleep(.6); print(pg.evaluate("[dev.T.found,document.querySelector('#toast').innerText]"))
        sheet(ks,'w2.png'); print(sorted(set(er))[:8]); b.close()
