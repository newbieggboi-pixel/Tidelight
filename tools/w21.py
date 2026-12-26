from h import *; from w5 import R as RICH; from statdb import q
q("delete from game.signups")
JS="""async()=>{const A=await import('/js/avatar.js'),S=await import('/data/style.js'),D=await import('/data/deco.js');const c=document.createElement('canvas'),x=c.getContext('2d');c.width=96*12;c.height=100*8;x.fillStyle='#46909a';x.fillRect(0,0,c.width,c.height);let n=0;const P=(l,w,p,f)=>{x.drawImage(A.figure(l,w,p,f),n%12*96,(n/12|0)*100);n++};
let B0;const C=S.CAST.map(q=>q.l);C.forEach(l=>P(l,{},4,0));C.forEach((l,i)=>P(l,{},[0,1,2,3][i%4],i%4));B0=['angelwing','starcape','octopack'].map((b,i)=>[5,6,7].forEach(p=>P(C[i],{back:b,hat:['santa','antler','laurel'][i]},p,2)));
const H=D.DECO.filter(d=>d.slot==='hat').map(d=>d.id),B=D.DECO.filter(d=>d.slot==='back').map(d=>d.id);H.forEach((h,i)=>P([i%6,0,0,i,0,i,0,i,0,0,0,i%8,0,0,0,0],{hat:h},4,0));B.forEach((h,i)=>P([i%6,0,0,i+9,0,i,0,i,0,0,0,i%8,0,1,0,0],{back:h},4,0));[9,10].forEach(v=>P([1,0,0,4,0,0,0,0,0,v,0,3,0,1,0,0],{},4,0));[9,10].forEach(v=>P([1,0,0,4,0,0,0,0,0,v,0,3,0,1,0,0],{},0,0));
for(let i=0;i<9;i++)P([i,i,i%8,i,i+1,i,i+1,i+4,i+3,0,0,i%8,0,1,0,0],{},4,0);return c.toDataURL()}"""
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; pg=page(b,w=384,h=684,er=er); W=pg.wait_for_timeout; import base64; open(P+'zz.png','wb').write(base64.b64decode(pg.evaluate(JS).split(',')[1])); pg.tap('#go'); W(900); ks=[]
    for t in('cast','face','hair','hat','top','bot','full','foot'): pg.tap(f'[data-a=lt][data-v={t}]'); W(200); pg.evaluate('document.querySelector("#modal .bd").scrollTop=90') if t in('hair','top') else 0; W(150); pg.screenshot(path=P+f'u_{t}.png'); __import__('PIL.Image').Image.open(P+f'u_{t}.png').rotate(90,expand=True).save(P+f'u_{t}.png'); ks.append('u_'+t)
    sheet(ks,'ua.png'); print(er); b.close()
from PIL import Image
a=Image.open(P+'zz.png').convert('RGB'); a.resize((a.width*2,a.height*2),0).save(P+'zz.png')
