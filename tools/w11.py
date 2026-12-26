from w5 import *; from statdb import q; import sys   # สำรวจทุกหน้าต่างทุกขนาดจอแนวนอน: ล้นจอ ตัวหนังสือถูกตัด ปุ่มเล็ก
SZ=[(763,203),(667,375),(844,390),(1024,768),(1366,768),(1920,1080),(2560,1440),(390,844)]
V=dict(market='U.marketView',quest='U.questView',rod='U.rodView',tackle='U.tackleView',sonar='U.sonarView',inn='U.innView',map='U.mapView',cog='U.cogView',box='U.boxView',bait='U.baitView',marin='U.marinView',dex='U.dexView',home='U.homeView',museum='U2.museumView',wear='U2.wearView',santa='U2.santaView',mate='U2.mateView',merch='U3.merchView',ruby='U3.rubyView')
CK="""()=>{const A=document.getElementById('app').getBoundingClientRect(),out=[],root=document.getElementById('modal').hidden?document.getElementById('app'):document.getElementById('modal');const rot=document.getElementById('app').classList.contains('rot');
for(const e of root.querySelectorAll('button,a,input,h1,h2,.pill,.bd')){const r=e.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(e).visibility==='hidden')continue;const sc=e.closest('.bd,#stl,#stg');const n=(e.id||e.dataset.a||e.className||e.tagName)+':'+(e.innerText||'').slice(0,14).replace(/\\n/g,' ');
 if(!sc||e.className==='bd'){if(r.left<A.left-1||r.right>A.right+1||r.top<A.top-1||r.bottom>A.bottom+1)out.push('นอกจอ '+n)}
 if(e.className==='bd'&&e.scrollWidth>e.clientWidth+2)out.push('ล้นข้าง '+e.scrollWidth+'>'+e.clientWidth);
 if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2&&!e.querySelector('canvas,img'))out.push('ข้อความล้นปุ่ม '+n);
 const s=Math.min(r.width,r.height);if(e.tagName==='BUTTON'&&s<28)out.push('ปุ่มเล็ก '+Math.round(s)+' '+n)}return [...new Set(out)]}"""
only=sys.argv[1:] 
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]
    for w,h in SZ:
        nm=f'{w}x{h}'; 
        if only and nm not in only: continue
        q("delete from game.signups"); pg=page(b,w=w,h=h,er=er); W=pg.wait_for_timeout; ks=[]; pg.evaluate(OFF,True)
        def sh(k,w_=260):
            W(w_); r=pg.evaluate(CK); r and print(nm,k,r[:6]); f=f'L_{nm}_{k}'; pg.screenshot(path=P+f+'.png'); ks.append(f)
        sh('title'); pg.tap('#gc'); sh('acc0',500); pg.evaluate("document.querySelector('[data-a=at][data-v=make]').click()"); sh('acc1'); pg.evaluate("dev.U.close()"); pg.tap('#go'); sh('create',900); pg.evaluate("document.querySelector('[data-a=made]').click()"); W(1200); pg.evaluate(R); pg.evaluate("dev.home()"); W(300); pg.evaluate("document.querySelector('[data-a=shut]')?.click()"); sh('harbor',2600)
        for k,v in V.items(): pg.evaluate(f"dev.U.close();dev.U.open(dev.{v})"); sh(k)
        q("insert into game.staff select id,'admin' from game.players on conflict do nothing"); pg.evaluate("dev.U.close();dev.U.open(dev.U.cogView);document.querySelector('[data-a=login]').click()"); sh('acc2',700); pg.evaluate("import('/js/admin.js').then(m=>m.openStats())"); sh('stats',1200)
        pg.evaluate("dev.U.close();dev.sail('pond')"); W(2600); sh('sea'); pg.evaluate('dev.U.open(dev.U2.bossView)'); sh('boss')
        from PIL import Image; 
        T=[Image.open(P+k+'.png').convert('RGB') for k in ks]; T=[i.rotate(90,expand=True) if h>w else i for i in T]; cw=640; T=[i.resize((cw,int(i.height*cw/i.width)),Image.LANCZOS) for i in T]; H=T[0].height
        for part in range(0,len(T),12):
            s=Image.new('RGB',(cw*3+16,(H+8)*4)); [s.paste(i,((n%3)*(cw+8),(n//3)*(H+8))) for n,i in enumerate(T[part:part+12])]; s.save(P+f'S_{nm}_{part//12}.png')
        pg.context.close()
    print('errors',sorted(set(er))[:6]); b.close()
