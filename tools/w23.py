from h import *; from statdb import q; import base64,sys   # ตรวจชิ้นส่วนแบบขยาย: python3 w23.py ชื่อชุด
q("delete from game.signups")
SETS=dict(hair="for(let i=0;i<25;i++)P(L({3:i,12:0}),4,0,[6,2,52,54])",
 hairc="for(const i of [0,3,4,8,9,11,13,15,16,18,20,22])for(const c of [1,4,6,10,13])P(L({3:i,4:c}),4,0,[8,4,48,50])",
 top="for(let i=0;i<16;i++)P(L({5:i,12:0}),4,0,[12,44,40,44])", topc="for(let i=0;i<16;i++)for(const c of [1,4,6,9,11,13])P(L({5:i,6:c,12:0}),4,0,[12,46,40,26])",
 bot="for(let i=0;i<16;i++)for(const c of [0,4,6,9,13])P(L({7:i,8:c,12:0}),4,0,[14,56,36,32])", full="for(let i=1;i<11;i++)for(const c of [0,4,6,9,11,13])P(L({9:i,10:c,12:0}),4,0,[10,44,44,44])",
 hat="for(let i=0;i<10;i++)for(const h of [0,9,13,20])P(L({13:i,3:h}),4,0,[4,0,56,54])", acc="for(let i=0;i<9;i++)for(const h of [0,8,17])P(L({14:i,3:h}),4,0,[4,0,56,54]);for(let i=0;i<9;i++)for(const h of [0,20])P(L({15:i,3:h}),4,0,[4,0,56,54])",
 bag="for(let i=0;i<9;i++)P(L({12:i}),4,0,[0,40,56,48]);for(let i=0;i<8;i++)P(L({11:i,12:0}),4,0,[14,60,36,28])",
 walk="for(const c of [0,1,3,7,9,6])for(const p of [5,6,7])for(let f=0;f<8;f++)P(S.CAST[c].l,p,f,[6,8,50,82])", back="for(let i=0;i<25;i++)P(L({3:i}),6,0,[6,2,52,60])", bcl="for(const p of [5,6])for(let i=0;i<26;i++)P(L(i<16?{5:i,7:i}:{9:i-15}),p,1,[8,40,48,50])",
 fish="for(const c of [0,1,3,6,7,9])for(const p of [0,1,2,3])for(let f=0;f<4;f+=2)P(S.CAST[c].l,p,f,[2,0,60,90])")
JS="""async([code,cols,z])=>{const A=await import('/js/avatar.js'),S=await import('/data/style.js');const L=o=>{const l=[1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0];for(const k in o)l[k]=o[k];return l},T=[];const P=(l,p,f,r)=>{let c;try{c=A.cell(l,p,f)}catch(e){return}T.push([c,r])};eval(code);const [x,y,w,h]=T[0][1],W=Math.max(...T.map(t=>t[1][2])),H=Math.max(...T.map(t=>t[1][3])),c=document.createElement('canvas'),g=c.getContext('2d');c.width=cols*(W+2)*z;c.height=Math.ceil(T.length/cols)*(H+2)*z;g.imageSmoothingEnabled=false;g.fillStyle='#4a9aa0';g.fillRect(0,0,c.width,c.height);T.forEach(([q,r],i)=>g.drawImage(q,...r,(i%cols)*(W+2)*z,(i/cols|0)*(H+2)*z,r[2]*z,r[3]*z));return c.toDataURL()}"""
COL=dict(hair=(9,4),hairc=(10,4),top=(8,5),topc=(12,4),bot=(10,4),full=(12,3),hat=(10,3),acc=(9,3),bag=(9,4),walk=(16,3),back=(9,4),bcl=(14,3),fish=(12,3))
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; pg=page(b,er=er)
    for k in sys.argv[1:] or SETS: open(P+f'q_{k}.png','wb').write(base64.b64decode(pg.evaluate(JS,[SETS[k],*COL[k]]).split(',')[1]))
    print(er); b.close()
