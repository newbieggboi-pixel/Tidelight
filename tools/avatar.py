# ชิ้นส่วนตัวละครแบบเปลี่ยนสีได้: ทุกวัสดุใช้ "สีกุญแจ" ที่เกมจะสลับเป็นสีที่ผู้เล่นเลือก แล้วลงเส้นขอบตอนรวมร่าง
from props import *; from species import RP,sw_
K=dict(s=R('#010001 #020001 #030001 #040001'),h=R('#010002 #020002 #030002 #040002'),m=R('#010003 #020003 #030003 #040003'),a=R('#010004 #020004 #030004 #040004'),p=R('#010005 #020005 #030005 #040005')); EY=hx('#010006'); DK=hx('#2a1720'); WH=hx('#ffffff'); GD=R('#8a5a1a #d99a2a #ffd45a #fff0a8')
S,H,M,A_,P=K['s'],K['h'],K['m'],K['a'],K['p']; X,Y=27,30; n=np
lit=lambda r,l=.78,k=.35:(lambda s,v,x,y:ramp(r,l-k*v,x,y,.3))
def cell(): return Img(56,56)
def px(im,x,y,c): im.dot(x,y,c)
OUT=['rain','hoodie','sailor','overall','dress','thai','vest','kimono','diver','varsity','void','royal']
def legs(im,o,g):
    if o=='dress': im.tube([(X-3,50),(X+6,48.5),(X+13,50.5)],lambda s:3.1-.4*s,lit(S)); im.ell(X+15,50,3.6,2.8,A_); return
    im.tube([(X-3,50),(X+6,48),(X+13,51)],lambda s:(4.2 if g==0 else 3.8)-.8*s,lit(P,.75)); im.ell(X+15,50,4,3,R('#5a2f22 #8f5235 #c98755') if o not in('void','royal') else (R('#1a1026 #33204a #5a3a80') if o=='void' else R('#1a1a26 #33364a #5a6080')))
VO=R('#120a24 #24133f #43256e #7446a8'); RO=R('#3a0f22 #7a1a34 #b52b48 #e25a66')
def torso(im,o,g,y):
    w0,w1=(7.4,10.2) if g==0 else (6.1,8.6); C={'void':VO,'royal':RO}.get(o,M); wa=1.5 if g else 0
    sh=lambda S_,T,a,b:ramp(C,.86-.4*np.abs(S_-.6)-.2*T,a,b,.4)
    if o=='dress': im.patch([(X-w0,y+5),(X+w0,y+5)],[(X-w0+1,y+14),(X+w0-1,y+14)],sh); im.patch([(X-w0+1,y+13),(X+w0-1,y+13)],[(X-12,52),(X+3,53),(X+13,49)],lambda S_,T,a,b:ramp(M,.85-.25*T-.22*(((S_*6)%1)<.3),a,b,.3)); im.tube([(X-w0+1,y+14),(X+w0-1,y+14)],lambda s:1.4,A_[2]); return
    im.patch([(X-w0,y+5),(X-w0+wa,y+12),(X+w0-wa,y+12),(X+w0,y+5)] and [(X-w0,y+5),(X+w0,y+5)],[(X-w1,52),(X+w1-1,52)],sh)
    if g: im.fill((np.abs(im.grid()[1]-(y+13))<2)&(im.grid()[0]<X-w0-.2)&(im.a>0),C[0])
    xx,yy=im.grid(); on=im.a>0
    if o=='rain': im.fill(on&(xx==X+1)&(yy>y+7),M[0]); [px(im,X+3,y+10+k*5,M[0]) for k in range(3)]
    if o=='hoodie': im.poly([(X-3,y+15),(X+6,y+15),(X+8,y+20),(X-5,y+20)],lambda a,b:ramp(M,.35,a,b)); [im.tube([(X+k,y+7),(X+k,y+12)],lambda s:.5,A_[3]) for k in(1,4)]
    if o=='sailor': im.fill(on&(yy>=y+18)&(yy<=y+19),A_[1])
    if o=='overall': im.fill(on&(yy>y+12),0); im.fill(on&(yy>=y+12),ramp(P,.72-.03*np.abs(xx-X),xx,yy,.3)); im.poly([(X-3,y+8),(X+6,y+8),(X+7,y+13),(X-4,y+13)],lambda a,b:ramp(P,.8,a,b)); [im.tube([(X+k,y+5),(X+k,y+9)],lambda s:1,P[2]) for k in(-3,6)]; [px(im,X+k,y+9,GD[2]) for k in(-2,5)]
    if o=='thai': im.fill(on&(yy>=y+17)&(yy<=y+18),GD[2]); im.fill(on&(yy>y+18),ramp(P,.75-.2*((xx%4)<1),xx,yy,.3)); im.fill(on&(np.abs((xx-X)*.9+(yy-y-11)*1.)<3.2)&(yy<y+17),ramp(A_,.7,xx,yy)); im.fill(on&(np.abs((xx-X)*.9+(yy-y-11)*1.-3.6)<.6)&(yy<y+17),GD[3])
    if o=='vest': im.fill(on&((xx<X-1)|(xx>X+5))&(yy<y+20),ramp(A_,.72-.02*(yy-y),xx,yy,.3)); [im.poly([(X-6,b),(X-3,b),(X-3,b+3),(X-6,b+3)],A_[1]) for b in(y+10,y+15)]
    if o=='kimono': im.tube([(X-5,y+5),(X+1,y+11),(X+3,y+15)],lambda s:1.1,A_[3]); im.tube([(X+7,y+5),(X+3,y+10)],lambda s:1.1,A_[3]); im.fill(on&(yy>=y+14)&(yy<=y+17),ramp(A_,.6-.2*(yy==y+17),xx,yy)); px(im,X+5,y+15,GD[2])
    if o=='diver': im.fill(on&(xx>=X-6)&(xx<=X-4),A_[2]); im.fill(on&(yy>=y+17)&(yy<=y+18),hx('#22262e')); im.fill(on&(xx==X+2)&(yy<y+17),A_[3])
    if o=='varsity': im.fill(on&(xx==X+2),WH); im.fill(on&(yy>=y+19),A_[1]); im.poly([(X-4,y+9),(X-2,y+9),(X-2,y+12),(X-4,y+12)],A_[3])
    if o=='void': [px(im,X+a,y+b,hx(c)) for a,b,c in((-5,9,'#8dffee'),(3,12,'#ffe58a'),(-2,16,'#ff8fe0'),(6,18,'#8dffee'),(-7,19,'#ffe58a'),(1,8,'#ffffff'))]; im.tube([(X+2,y+6),(X+1,52)],lambda s:.6,hx('#c79bf4'))
    if o=='royal': im.fill(on&(xx==X+2),GD[2]); [px(im,X+k,y+9+j*4,GD[3]) for k in(0,4) for j in range(3)]; im.tube([(X-7,y+7),(X+6,y+16)],lambda s:1.2,GD[2])
def collar(im,o,g,y,f):
    w=(0,1,2,1)[f]
    if o=='rain': im.tube([(X-8,y+5),(X+1,y+7),(X+8,y+5)],lambda s:2.6,lambda S_,V,a,b:ramp(A_,.65-.3*V-.2*(((S_*5)%1)<.25),a,b,.3)); im.tube([(X-8,y+5),(X-13,y+7+w*.5),(X-17,y+6+w)],lambda s:2.4-.6*s,lit(A_,.7,.3))
    elif o=='hoodie': im.ell(X-7,y+5,5,3.4,M); im.tube([(X-7,y+6),(X+1,y+7),(X+7,y+5)],lambda s:1.6,M[1])
    elif o=='sailor': im.poly([(X-9,y+4),(X+8,y+4),(X+3,y+11),(X-8,y+10)],lambda a,b:ramp(A_,.6-.03*(b-y),a,b)); im.tube([(X-8,y+9),(X+2,y+10)],lambda s:.5,WH); im.poly([(X,y+9),(X+6,y+9),(X+3,y+14)],hx('#e8433f'))
    elif o=='dress': im.tube([(X-6,y+5),(X+1,y+6.5),(X+7,y+5)],lambda s:1.4,A_[3])
    elif o=='thai': im.tube([(X-5,y+5),(X+1,y+7),(X+6,y+5)],lambda s:1,GD[2])
    elif o=='varsity': im.tube([(X-7,y+5),(X+1,y+6.5),(X+7,y+5)],lambda s:1.6,A_[2])
    elif o=='diver': im.tube([(X-6,y+5),(X+1,y+6.5),(X+6,y+5)],lambda s:1.6,hx('#22262e'))
    elif o=='void': im.tube([(X-9,y+4),(X+1,y+7),(X+9,y+4)],lambda s:2.8,lit(VO,.8)); im.ell(X+3,y+7,1.8,1.8,R('#1b8f9a #35d0c8 #8dffee')); im.patch([(X-9,y+5),(X-6,y+5)],[(X-17,y+18+w),(X-9,y+22)],lambda S_,T,a,b:ramp(VO,.7-.3*T,a,b))
    elif o=='royal': im.tube([(X-7,y+5),(X+1,y+7),(X+7,y+5)],lambda s:2,lit(R('#c9d3dc #ffffff'),.9)); im.ell(X-8,y+7,3.4,2.2,GD)
def arms(im,o,g,pose,f,y):
    C={'void':VO,'royal':RO,'varsity':A_}.get(o,M); bare=o in('dress','overall','vest','thai'); cut=.42 if bare else .88
    def fn(s,v,a,b): c=ramp(C,.74-.3*v-(.0 if bare else .35*(s>.88)),a,b,.3); return np.where((s>cut)[...,None],ramp(S,.8-.35*v,a,b,.3),c) if bare else c
    ar=lambda Q:(im.tube(Q,lambda s:(3.1 if g==0 else 2.7)-.5*s,fn),im.ell(Q[-1][0]+.5,Q[-1][1],2.4,2.4,S))
    if pose=='hold': ar([(X-3,y+9),(X+3,y+14),(X+11,y+10)])
    if pose=='reel': a=f/4*2*pi; ar([(X-3,y+9),(X+3,y+14),(X+11,y+9)]); im.ell(X+15,y+11,2.6,2.6,ST); im.dot(X+15+np.cos(a)*2.4,y+11+np.sin(a)*2.4,'#ffffff')
    if pose=='wind': ar([(X-2,y+8),(X-8,y+3),(X-9,y-6)])
    if pose=='happy': ar([(X-5,y+8),(X-13,y+2),(X-14,y-8)]); ar([(X+5,y+8),(X+13,y+2),(X+14,y-8)])
hs=lambda s,v,a,b:ramp(H,.78-.32*v-.16*(((s*7)%1)<.3),a,b,.3)
def cap(im,k=0): im.ell(X-6,Y-3,4.5,7,H); im.ell(X-1,Y-8,8.6,5.4,H); im.tube([(X-7,Y-8),(X+1,Y-11),(X+9,Y-7)],lambda s:2.6,hs)
def fringe(im): im.tube([(X+4,Y-9),(X+9,Y-6)],lambda s:1.6,H[1])
def tail(im,Q,r0=3.2,r1=.8): im.tube(Q,lambda s:r0*(1-s)+r1*s+1.2*np.sin(s*pi),hs)
HAIR_=['short','bob','long','pony','twin','curly','spiky','bun','mohawk','braid','wavy','swept','bangs','pixie','bald']
def hback(im,h,f):
    w=(0,.7,1.4,.7)[f]
    if h=='long': im.patch([(X-10,Y-8),(X+3,Y-8)],[(X-14-w,Y+17),(X-4-w,Y+19)],lambda S_,T,a,b:ramp(H,.7-.2*T-.2*(((S_*6)%1)<.3),a,b,.3))
    if h=='wavy': im.patch([(X-11,Y-8),(X+4,Y-8)],[(X-16-w,Y+14),(X-3-w,Y+17)],lambda S_,T,a,b:ramp(H,.72-.2*T-.2*(((S_*5+T*.4)%1)<.3),a,b,.3),wob=lambda x,y,S_,T:(x+np.sin(T*11+w)*2.2*T,y))
    if h=='pony': tail(im,[(X-8,Y-9),(X-16,Y-6),(X-18-w,Y+4),(X-15-w,Y+12)],2.6,.6)
    if h=='twin': tail(im,[(X-8,Y-7),(X-16,Y-3),(X-17-w,Y+8),(X-14-w,Y+14)],2.4,.6); tail(im,[(X+10,Y-7),(X+15,Y-2),(X+15-w,Y+7),(X+13-w,Y+11)],1.8,.5)
    if h=='curly': [im.ell(X-1+np.cos(a)*9.5,Y-5+np.sin(a)*8.6,5,4.8,H) for a in np.linspace(2.1,5.6,8)]
    if h=='bob': im.ell(X-4,Y-1,8.4,9.4,H)
def hfront(im,h,f):
    w=(0,.5,1,.5)[f]
    if h=='bald': return
    if h=='mohawk': im.ell(X-3,Y-9,6,3,H,a=1); [im.polyf([(X-9+k*3.6,Y-8),(X-10+k*3.8,Y-17-(2-abs(k-2))*1.6),(X-5+k*3.6,Y-9)],lambda a,b:ramp(H,.95-(b-Y+20)*.05,a,b,.3)) for k in range(5)]; return
    if h=='spiky': cap(im); [im.polyf([(X-12+k*4,Y-7),(X-13+k*4.6,Y-16-(k%2)*3),(X-6+k*4,Y-9)],lambda a,b:ramp(H,.98-(b-Y+19)*.05,a,b,.3)) for k in range(5)]; [im.polyf([(X+1+k*3,Y-9),(X+4+k*3,Y-4.5),(X+5+k*3,Y-9)],H[1]) for k in range(3)]; return
    if h=='curly': [im.ell(X-9+k*3.8,Y-9.5-np.sin(k/4*pi)*3,3.6,3.4,H) for k in range(5)]; im.ell(X-8,Y-2,3.6,5.4,H); [im.ell(X+k,Y-7.5,1.9,1.6,H) for k in(2,6,9)]; return
    cap(im)
    if h=='bun': im.ell(X-5,Y-15,4.8,4.4,H); im.tube([(X-8,Y-11.5),(X-2,Y-12)],lambda s:.8,A_[2])
    if h=='bob': im.tube([(X-7,Y-6),(X-8,Y+1),(X-5,Y+6)],lambda s:3.2-.6*s,hs); im.tube([(X+9,Y-7),(X+10.5,Y-1),(X+9.5,Y+4)],lambda s:1.5,hs)
    if h in('long','wavy'): im.tube([(X-7,Y-6),(X-8.6,Y+3),(X-8-w,Y+11)],lambda s:2.8-1*s,hs); im.tube([(X+9,Y-8),(X+10.4,Y-2),(X+9.6,Y+3)],lambda s:1.3,hs)
    if h=='braid': im.tube([(X-7,Y-4),(X-8,Y+4),(X-5,Y+12+w)],lambda s:2.3+.8*np.sin(s*24)-1*(s>.92),hs); px(im,X-5,Y+12,A_[2])
    if h in('pony','twin'): im.ell(X-8,Y-8,1.8,1.8,A_); h=='twin' and im.ell(X+9.5,Y-7.5,1.5,1.5,A_)
    if h=='swept': im.polyf([(X-6,Y-12),(X+3,Y-13),(X+11,Y-8),(X+9,Y-3.5),(X+4,Y-7),(X-3,Y-7)],lambda a,b:ramp(H,.95-(b-Y+13)*.06-(a-X)*.012,a,b,.3)); return
    if h=='bangs': im.polyf([(X-6,Y-12),(X+4,Y-12.5),(X+10,Y-8),(X+9.6,Y-4),(X+7,Y-5),(X+5,Y-1.5),(X+3,Y-5),(X,Y-4.4),(X-3,Y-5)],lambda a,b:ramp(H,.92-(b-Y+13)*.055,a,b,.3)); return
    if h=='pixie': [im.polyf([(X-3+k*3.4,Y-10),(X-1+k*3.6,Y-4.6+(k%2)),(X+1+k*3.4,Y-10)],H[2-(k%2)]) for k in range(4)]; return
    if h=='bob': im.polyf([(X-4,Y-10),(X+9,Y-9),(X+9.4,Y-5.6),(X-3,Y-5.6)],lambda a,b:ramp(H,.8-.25*((a%3)<1),a,b,.2)); return
    fringe(im)
def head(im): im.ell(X+1,Y-3,9.5,8.6,S,light=(.15,-.6)); im.ell(X-5.4,Y-1.6,1.8,2.2,S)
EYES=['dot','big','lash','sleepy','cat','smile','calm']; MOUTH=['smile','flat','grin','cat','tongue']; EXTRA=['none','blush','freckle','glasses','shades','beard','stache','patch','plaster']
def eyes(im,e,b,g):
    for i,ex in enumerate((X+3,X+8)):
        y=Y-4
        if b: [px(im,ex+k,y+1,DK) for k in(0,1)]; continue
        if e=='dot': [px(im,ex,y+k,DK) for k in range(3)]
        if e in('big','lash','cat'): [px(im,ex+k,y+j,DK if j==0 else EY) for k in(0,1) for j in range(3)]; px(im,ex,y+1,WH); px(im,ex+1,y+2,DK)
        if e=='lash': px(im,ex-1,y-1,DK); px(im,ex+2,y-1,DK) if i else 0
        if e=='cat': px(im,ex+2 if i else ex-1,y-1,DK)
        if e=='sleepy': [px(im,ex+k,y,DK) for k in(-1,0,1)]; [px(im,ex+k,y+1,EY) for k in(0,1)]
        if e=='smile': px(im,ex-1,y+1,DK); px(im,ex,y,DK); px(im,ex+1,y+1,DK)
        if e=='calm': [px(im,ex+k,y,DK) for k in(0,1)]; px(im,ex,y+1,EY); px(im,ex+1,y+1,EY); px(im,ex,y+2,WH); px(im,ex+1,y+2,EY)
    if g==0: [px(im,X+k,Y-6,H[0]) for k in(2,3,4,8,9)]
def mouth(im,m,happy):
    if happy: im.ell(X+6,Y+1.5,2,1.6,hx('#8a2f35')); return
    c=hx('#8a3f35')
    if m=='smile': px(im,X+5,Y+1,c); px(im,X+6,Y+1,c); px(im,X+7,Y,c)
    if m=='flat': px(im,X+5,Y+1,c); px(im,X+6,Y+1,c)
    if m=='grin': [px(im,X+4+k,Y,WH) for k in range(4)]; [px(im,X+5+k,Y+1,c) for k in range(2)]
    if m=='cat': [px(im,X+a,Y+b,c) for a,b in((4,0),(5,1),(6,0),(7,1),(8,0))]
    if m=='tongue': [px(im,X+4+k,Y,c) for k in range(4)]; px(im,X+6,Y+1,hx('#ff7a8a')); px(im,X+7,Y+1,hx('#ff7a8a'))
def extra(im,x):
    pk=hx('#f58a7a')
    if x=='blush': [px(im,X+a,Y+b,pk) for a,b in((1,-1),(2,-1),(1,0),(10,-1),(9,0),(10,0))]
    if x=='freckle': [px(im,X+a,Y+b,S[1]) for a,b in((1,-1),(3,0),(2,1),(9,-1),(8,0))]
    if x=='glasses': [px(im,X+a,Y+b,hx('#3a4a6e')) for a,b in[(k,-5) for k in(2,3,4,7,8,9)]+[(k,-1) for k in(2,3,4,7,8,9)]+[(1,-4),(1,-3),(1,-2),(5,-4),(5,-3),(5,-2),(6,-3),(10,-4),(10,-3),(10,-2)]]
    if x=='shades': [im.polyf([(X+a,Y-5),(X+a+4,Y-5),(X+a+3,Y-2),(X+a+1,Y-2)],hx('#1a1f33')) for a in(1,6)]; [px(im,X+a,Y-4,hx('#7ab8ff')) for a in(2,7)]; im.tube([(X-5,Y-5),(X+1,Y-5)],lambda s:.4,hx('#1a1f33'))
    if x=='beard': im.polyf([(X-3,Y-1),(X+3,Y+1),(X+9,Y-0),(X+9,Y+4),(X+4,Y+7),(X-2,Y+4)],lambda a,b:ramp(H,.75-(b-Y)*.05,a,b,.3)); px(im,X+5,Y+2,hx('#8a3f35')); px(im,X+6,Y+2,hx('#8a3f35'))
    if x=='stache': [px(im,X+a,Y+b,H[1]) for a,b in((3,0),(4,-1),(5,-1),(6,-1),(7,-1),(8,-1),(9,0))]
    if x=='patch': im.ell(X+3.6,Y-2.6,2.4,2.4,hx('#1a1a26')); im.tube([(X-6,Y-6),(X+2,Y-4)],lambda s:.4,hx('#1a1a26')); im.tube([(X+5,Y-5),(X+9,Y-8)],lambda s:.4,hx('#1a1a26'))
    if x=='plaster': [px(im,X+a,Y+b,c) for a,b,c in((0,0,hx('#e8b98a')),(1,0,WH),(2,0,hx('#e8b98a')),(1,-1,hx('#e8b98a')),(1,1,hx('#e8b98a')))]
def sheet(cols,rows,fn,name):
    o=np.zeros((rows*56,cols*56,4),np.uint8)
    for r in range(rows):
        for c in range(cols): im=cell(); fn(im,r,c); o[r*56:r*56+56,c*56:c*56+56]=im.rgba()
    assert set(np.unique(o[...,3]))<={0,255},name; Image.fromarray(o).save(A+name+'.png'); return o
PO=('hold','reel','wind','happy')
def body(im,r,c): o,g=OUT[r//2],r%2; y=Y+(0,0,1,1)[c%4]; legs(im,o,g); T=cell(); torso(T,o,g,y); im.over(T)
def arm(im,r,c): o,g=OUT[r//2],r%2; f=c%4; y=Y+(0,0,1,1)[f]; collar(im,o,g,y,f); arms(im,o,g,PO[c//4],f,y)
if __name__=='__main__':
    sheet(16,24,body,'av_body'); sheet(16,24,arm,'av_arm'); sheet(4,15,lambda im,r,c:hback(im,HAIR_[r],c),'av_hback'); sheet(4,15,lambda im,r,c:hfront(im,HAIR_[r],c),'av_hfront')
    def face(im,r,c):
        if c<4: eyes(im,EYES[r],c&1,c>>1) if r<7 else 0
        elif c==4: mouth(im,MOUTH[r],0) if r<5 else mouth(im,'',1) if r==5 else head(im) if r==6 else 0
        elif c==5: extra(im,EXTRA[r])
    sheet(6,9,face,'av_face'); json.dump(dict(out=OUT,hair=HAIR_,eyes=EYES,mouth=MOUTH,extra=EXTRA),open(A+'avatar.json','w'))
