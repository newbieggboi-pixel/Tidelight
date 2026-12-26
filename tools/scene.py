import sys,json; from px import *; from PIL import Image; from scipy.spatial import cKDTree
pi=np.pi; A='../public/assets/'; rg=np.random.default_rng(3)
def save(im,name,col=0):
    a=Image.fromarray(im.rgba()) if isinstance(im,Img) else Image.fromarray(im)
    if col: a=a.quantize(col,method=Image.Quantize.FASTOCTREE,dither=0)
    a.save(A+name)
def vor(w,h,cw,ch,seed=0,jit=.9):
    r=np.random.default_rng(seed); gx,gy=int(w/cw)+3,int(h/ch)+3; p=np.stack(np.meshgrid(np.arange(gx)-1,np.arange(gy)-1),-1).reshape(-1,2)+r.random((gx*gy,2))*jit; p=p*[cw,ch]
    y,x=np.mgrid[0:h,0:w]; q=np.stack([x.ravel()/cw,y.ravel()/ch],1); d,i=cKDTree(p/[cw,ch]).query(q,2); id_=i[:,0]; val=r.random(len(p))[id_]
    return val.reshape(h,w),(d[:,1]-d[:,0]).reshape(h,w),(x.ravel()-p[id_,0]).reshape(h,w)/cw,(y.ravel()-p[id_,1]).reshape(h,w)/ch
def grad(stops,h):
    ys=np.linspace(0,1,len(stops)); return PchipInterpolator(ys,stops)(np.linspace(0,1,h))
def dith(c,n=9): # ordered-dither quantise whole field
    h,w=c.shape[:2]; y,x=np.mgrid[0:h,0:w]; return np.clip(np.floor(c/n+B[y%4,x%4][...,None])*n,0,255)
def rock(im,mask,r,seed,cw=16,ch=11,amb=0.,top=None,topn=5,fade=90,keep=.35):
    v,e,dx,dy=vor(im.w,im.h,cw,ch,seed); x,y=im.grid(); n=vnoise(im.w,im.h,5,seed+1,3); dep=np.zeros((im.h,im.w)); run=np.zeros(im.w)
    for yy in range(im.h): run=np.where(mask[yy],run+1,0); dep[yy]=run
    big=vnoise(im.w,im.h,38,seed+9,3); k=(keep+(1-keep)*np.exp(-dep/fade))*np.clip(.35+big*1.3,0,1.2); l=.46+amb+k*((v-.5)*.3-.2*dy-.12*dx-.26*(e<.13)+.13*((e<.3)&(e>=.13)&(dy<0)))+(n-.5)*.22+(big-.5)*.35
    l+=.18*np.exp(-dep/7)-.12*np.clip(dep/120,0,1); im.fill(mask,ramp(r,l,x,y,.55))
    if top is not None: th=topn*(.4+1.2*vnoise(im.w,im.h,6,seed+5,2)); m=mask&(dep<=th)&(dep>0); im.fill(m,ramp(top,1.05-dep/(th+1)*.75+(n-.5)*.5,x,y,.5))
    return dep
def tint(im,c,k): im.c=im.c*(1-k)+hx(c)*k; return im
def surf(mask,x): ys=np.where(mask[:,int(np.clip(x,0,mask.shape[1]-1))])[0]; return ys[0] if len(ys) else mask.shape[0]
def sw(r,lo=.35,hi=.4,st=0,n=9): return lambda S,V,x,y:ramp(r,lo+hi*S-.22*V-(st*(((S*n)%1)<.3) if st else 0),x,y,.35)
# ---------- flora
def weed(im,x,y,h,r,ph=0,lean=0,n=3,w=2.2,leaf=0):
    for k in range(n):
        o=(k-(n-1)/2)*4; hh=h*(1-.25*abs(k-(n-1)/2)+.1*np.sin(k*7)); P=[(x+o+np.sin(ph+t*4+k)*(t**1.3)*5+lean*t*t,y-hh*t) for t in np.linspace(0,1,7)]
        if leaf:
            for t in np.arange(.15,1,leaf/hh):
                i=t*6; a=int(i); q=np.array(P[a])*(1-(i-a))+np.array(P[min(a+1,6)])*(i-a)
                for s in(-1,1): im.tube([q,(q[0]+s*5,q[1]-3-1.5*np.sin(ph+t*5))],lambda s_:1.3*np.sin(np.clip(s_*3,.3,2.9)),sw(r,.3+.3*t))
        im.tube(P,lambda s:w*(1-s*.75),sw(r))
def branch(im,x,y,h,r,seed,a=-pi/2,w=3,d=0):
    g=np.random.default_rng(seed); ex,ey=x+np.cos(a)*h,y+np.sin(a)*h
    if d<4:
        for k,s in enumerate((-1,1)): branch(im,ex,ey,h*(.62+.2*g.random()),r,seed*3+k+1,a+s*(.35+.35*g.random()),w*.75,d+1)
    im.tube([(x,y),(x+np.cos(a)*h*.5+g.random()*1.5,y+np.sin(a)*h*.5),(ex,ey)],lambda s:w*(1-.25*s)+.2,lambda S,V,X,Y:ramp(r,.35+.12*d-.25*V,X,Y,.35))
    if d==4 or h<4: im.ell(ex,ey,1.4,1.4,r[-1:])
def brain(im,cx,cy,rx,r):
    ry=rx*.72; x,y=im.grid(); u=(x+.5-cx)/rx; v=(y+.5-cy)/ry; q=u*u+v*v; m=(q<=1)&(v<.55); w=np.sin(u*9+3*np.sin(v*6+cx))*np.cos(v*8+2*np.sin(u*5)); im.fill(m,ramp(r,.5+.3*np.sqrt(np.clip(1-q,0,1))-.45*v-.15*u-.22*(w>.25),x,y,.4))
def tubes(im,x,y,h,r,seed,n=5):
    g=np.random.default_rng(seed)
    for k in np.argsort(-np.abs(np.arange(n)-n/2)):
        X=x+(k-(n-1)/2)*6; H=h*(.55+.5*g.random()); w=2.6+g.random()*1.2; im.tube([(X*.3+x*.7,y),(X,y-H*.5),(X+(k-(n-1)/2)*1.2,y-H)],lambda s:w*(.7+.4*s),lambda S,V,X_,Y:ramp(r,.55-.3*V+.1*S,X_,Y,.4)); im.ell(X+(k-(n-1)/2)*1.2,y-H,w+1,1.7,r[-1:]); im.ell(X+(k-(n-1)/2)*1.2,y-H,w-.4,.9,r[:1])
def fan(im,x,y,R_,r,seed):
    X,Y=im.grid(); dx,dy=X-x,y-Y; d=np.hypot(dx,dy); a=np.arctan2(dy,dx); n=vnoise(im.w,im.h,9,seed,2); m=(d<R_*(.75+.4*n))&(dy>0)&(np.abs(a-pi/2)<1.15); net=(np.abs(np.sin(a*15+d*.06))>.35)&(((d+n*8)%5)>1.3); im.fill(m&~net,ramp(r,.4+.5*d/R_,X,Y,.4))
    for s in np.linspace(-.95,.95,6): im.tube([(x,y),(x+np.sin(s)*R_*.5,y-np.cos(s)*R_*.5),(x+np.sin(s*1.1)*R_*.85,y-np.cos(s*1.1)*R_*.85)],lambda q:1.6*(1-q)+.4,r[1])
def table(im,x,y,w,h,r):
    im.tube([(x,y),(x,y-h)],lambda s:3.5-1*s+2*(s>.85),lambda S,V,X,Y:ramp(r,.35-.2*V,X,Y)); X,Y=im.grid(); u=(X+.5-x)/w; t=y-h+np.abs(u)**2*3; m=(np.abs(u)<1)&(Y>=t-3-2*np.sin(X*.9)*.5)&(Y<=t+3*(1-u*u)); im.fill(m,ramp(r,.95-(Y-t+4)/8,X,Y,.5))
def anem(im,x,y,r,tip,ph=0,n=11,h=11):
    im.ell(x,y,7,4,r)
    for k in range(n): a=-pi/2+(k-(n-1)/2)*.21; ex,ey=x+np.cos(a)*h+np.sin(ph+k*.6)*2,y+np.sin(a)*h; im.tube([(x+np.cos(a)*4,y-1),(x+np.cos(a)*h*.65,y+np.sin(a)*h*.7),(ex,ey)],lambda s:1.1-.2*s,sw(r,.4,.4)); im.ell(ex,ey,1.4,1.3,hx(tip))
PK=R('#5e1740 #a32a5c #e2517a #ff8e9f #ffd3cb'); OR=R('#7a2a12 #c9541c #f58a34 #ffc065 #fff0ae'); VI=R('#331a5e #5f35a3 #9263d8 #c79bf4 #f1dcff'); YE=R('#7c5a14 #c39422 #f0c845 #ffeb94 #fffbdc'); TE=R('#0b4454 #14808a #35bfb0 #8eedcb #e2ffee'); BL=R('#142a6e #2754b5 #4f8eea #96c8ff #e2f4ff'); GR=R('#143d2e #24663a #439646 #86c953 #d4ee86'); RD=R('#5b1420 #a02530 #dd4a43 #ff8b6a #ffd0a4')
# ---------- under water
def wall(W,H,x,y,y0,sd):
    yy=np.arange(H); t=np.clip((yy-y0)/(H-y0),0,1); saw=lambda q,p:((q+p)%74)/74
    a=vnoise(H,1,46,sd,4)[0]; b=vnoise(H,1,52,sd+1,4)[0]
    L=t**.6*62*(.45+a)+20*t**.3*(1-saw(yy,10)); R_=t**.55*96*(.4+b)+24*t**.3*(1-saw(yy,44)); on=yy>y0
    return ((x<L[:,None])|(x>W-R_[:,None]))&on[:,None]
def pond():
    W,H=760,620; im=Img(W,H); x,y=im.grid(); G=R('#a8ecc4 #63cbab #339c94 #1f6d78 #154a5e #0e2f47 #091d33'); g=grad(G,H)[:,None,:]+0*x[...,None]; n=vnoise(W,H,60,2,4,3); g=g*(1+(n-.5)[...,None]*.3); im.fill(x>=0,dith(g,8))
    for k,(b,am,mix,sd) in enumerate(((330,150,.72,5),(410,130,.5,9),(480,110,.28,14))):          # distant layers
        nn=vnoise(W,1,110,sd,4)[0]; side=np.abs(np.arange(W)/W-.52)*2; gy=b-am*side**2.2+(nn-.5)*150; m=y>gy[None,:]; L=Img(W,H); rock(L,m,R('#13323a #1f4b4d #33695c #56906c #8dba85'),sd,46-k*4,26-k*3,.02*k,R('#2c6b4c #4f9a5a #8cc96f'),6,34,.12)
        for q in range(16): 
            X=rg.integers(0,W); weed(L,X,gy[X]+4,30+rg.random()*70,R('#1f5a45 #3a8a58 #73bb6c'),q,rg.random()*8-4,3,2.6)
        mc=grad(G,H)[:,None,:]; L.c=L.c*(1-mix)+mc*mix; im.over(L)
    # sunken shrine
    S=R('#1f2a33 #34474e #54706c #7f9a86 #b4c5a0'); L=Img(W,H); base=512
    for X in (505,585): 
        L.poly([(X-9,base),(X-7,base-92),(X+7,base-92),(X+9,base)],lambda a,b:ramp(S,.62-(a-X)*.03+.18*(vnoise(W,H,4,7,2)-.5)-.2*((b%17)<2),a,b,.5)); L.poly([(X-13,base+4),(X-11,base-10),(X+11,base-10),(X+13,base+4)],lambda a,b:ramp(S,.7-(b-base+10)*.03,a,b)); L.poly([(X-11,base-90),(X-13,base-98),(X+13,base-98),(X+11,base-90)],lambda a,b:ramp(S,.8,a,b))
    L.poly([(478,base-98),(484,base-110),(520,base-114),(545,base-132),(570,base-114),(606,base-110),(612,base-98)],lambda a,b:ramp(S,.75-.02*(b-base+118)+.3*(vnoise(W,H,5,8,2)-.5)-.18*((b%6)<1),a,b,.6)); L.poly([(541,base-130),(545,base-150),(549,base-130)],lambda a,b:ramp(R('#8a6a1c #d8b040 #fff0a0'),.7-(a-545)*.1,a,b)); L.outline(.4)
    for X in range(486,606,7): L.tube([(X,base-108),(X+np.sin(X)*2,base-100),(X+1,base-94+8*np.sin(X*3))],lambda s:1.5-s,sw(GR,.3,.3))
    im.over(tint(L,'#1b5560',.22))
    # near basin
    X=np.arange(W); nn=vnoise(W,1,46,31,4)[0]; gy=548-26*(nn-.3)*2-40*np.clip((90-X)/90,0,1)-60*np.clip((X-630)/130,0,1); gy=np.round(gy/3)*3; nm=vnoise(W,H,16,33,3); m=((y+ (nm-.5)*22)>gy[None,:])|wall(W,H,x,y,110,41)
    L=Img(W,H); rock(L,m,R('#1c1a22 #33303a #52504f #7b7666 #a99f80 #d3c8a0'),40,18,12,.02,GR,6); im.over(L)
    for a,b,l in ((150,.5,60),(330,-.1,74)):                                                   # logs
        Y=surf(m,a)+2; im.tube([(a,Y-3),(a+l*.5,Y-7),(a+l,Y-10+b*8)],lambda s:7-2*s,lambda S_,V,p,q:ramp(R('#2a1a18 #4a2f24 #70492f #9a6c42 #c79b63'),.55-.35*V-.18*(((V*3+np.sin(S_*20)*.4)%1)<.25),p,q,.5)); im.ell(a+l,Y-10+b*8,2.5,5,R('#70492f #c79b63 #e8cf95')); [im.ell(a+10+k*11,Y-12,3,1.8,GR) for k in range(4)]
    for a in (255,428,632): 
        Y=surf(m,a)+3; P=R('#4b2016 #83391f #b9602f #dd9150 #f4c888'); im.ell(a,Y-9,10,9,P); im.ell(a,Y-19,6,2.4,P,bias=.2); im.ell(a,Y-19,4,1.2,hx('#2a1210')); [im.dot(a-8+k,Y-11+(k%4>1),'#f4c888') for k in range(16)]
    for k in range(46):
        a=int(rg.integers(4,756)); Y=surf(m,a)+2; 
        if Y<120: continue
        weed(im,a,Y,18+rg.random()*46,(GR,R('#3b2c1a #6d5a24 #a89a38 #dcd36a'),R('#4a1c3a #843058 #c45c74 #f0a090'))[int(k%5==0)+(k%7==0)],k,rg.random()*10-5,rg.integers(2,5),2,leaf=5 if k%3==0 else 0)
    json.dump([int(surf(m,i)) for i in range(W)],open(A+'pond_ground.json','w')); save(im,'pond_water.png',200)
def reef():
    W,H=760,840; im=Img(W,H); x,y=im.grid(); G=R('#a6fbe6 #4fdcdf #25afd6 #1b7cbb #1b5196 #17316d #0f1c4a #0a1030'); g=grad(G,H)[:,None,:]+0*x[...,None]; n=vnoise(W,H,70,2,4,3); g=g*(1+(n-.5)[...,None]*.26); im.fill(x>=0,dith(g,8))
    pals=(PK,OR,VI,YE,TE,BL,RD)
    def deco(L,m,X,s,k):
        Y=surf(m,X)+2
        if Y<150 or Y>=H: return
        p=pals[k%7]; t=k%6
        if t==0: branch(L,X,Y,9*s,p,k+3,w=2.6*s)
        elif t==1: brain(L,X,Y-3*s,12*s,p)
        elif t==2: tubes(L,X,Y,24*s,p,k)
        elif t==3: fan(L,X,Y,30*s,p,k)
        elif t==4: table(L,X,Y,20*s,15*s,p)
        else: anem(L,X,Y-2,p,'#%02x%02x%02x'%tuple(p[-1].astype(int)),k)
    for k,(b,am,mix,sd) in enumerate(((330,190,.74,5),(440,250,.52,9),(590,240,.3,15))):
        nn=vnoise(W,1,95,sd,4)[0]; side=np.abs(np.arange(W)/W-.45-.05*k)*2; gy=b-am*side**2+(nn-.5)*190; m=(y+(vnoise(W,H,22,sd,3)-.5)*34)>gy[None,:]; L=Img(W,H); rock(L,m,R('#1c2350 #34406f #5a6690 #8d92ad #c9c3c4'),sd,44-k*4,26-k*3,0,R('#a34a78 #e27f86 #ffc29a'),5,34,.12)
        for q in range(15): deco(L,m,int(rg.integers(5,755)),1.1+.2*k,int(rg.integers(0,99)))
        L.c=L.c*(1-mix)+grad(G,H)[:,None,:]*mix; im.over(L)
    # shipwreck
    L=Img(W,H); D=R('#1b1420 #3a2730 #5f4038 #8b6147 #b98d62'); bx,by=440,742
    L.poly([(bx-120,by-62),(bx-96,by-10),(bx-60,by+14),(bx+70,by+14),(bx+112,by-22),(bx+126,by-66),(bx+100,by-54),(bx+20,by-40),(bx-60,by-44)],lambda a,b:ramp(D,.6-.004*(b-by+60)+.35*(vnoise(W,H,6,3,3)-.5)-.24*(((b-(a-bx)**2*.0012)%9)<1.6)-.1*(((a+np.floor((b-(a-bx)**2*.0012)/9)*13)%31)<1),a,b,.5))
    for a,b,r_ in ((-30,-14,9),(28,-10,6),(74,-24,7)): L.ell(bx+a,by+b,r_,r_*.8,hx('#0a0c1e'))
    L.tube([(bx-20,by-40),(bx-32,by-100),(bx-50,by-150)],lambda s:4-1.5*s,sw(D,.6,-.1,.15,14)); L.tube([(bx-66,by-112),(bx-14,by-122)],lambda s:2+0*s,sw(D,.55,0)); L.patch([(bx-62,by-108),(bx-18,by-117)],[(bx-54,by-70),(bx-38,by-82),(bx-24,by-66)],lambda S,T,a,b:ramp(R('#4a4460 #7c7690 #b3abb4'),.7-.35*T-.2*(((S*5)%1)<.2),a,b,.5)); L.outline(.35); im.over(tint(L,'#17316d',.3))
    X=np.arange(W); nn=vnoise(W,1,50,31,4)[0]; gy=772-34*(nn-.3)*2-50*np.clip((90-X)/90,0,1)-80*np.clip((X-630)/130,0,1); nm=vnoise(W,H,18,33,3); m=((y+(nm-.5)*30)>gy[None,:])|wall(W,H,x,y,130,47)
    L=Img(W,H); rock(L,m,R('#1d1838 #372f5b #5d4f7d #8a789c #bda6b4 #ecd6c8'),40,20,14,.04,R('#8b3a78 #d1628a #ff9d92 #ffdcae'),4); im.over(L)
    for k in range(54):
        a=int(rg.integers(14,748)); deco(im,m,a,.75+rg.random()*.55,int(rg.integers(0,999)))
    for k in range(16): a=int(rg.integers(80,650)); weed(im,a,surf(m,a)+2,24+rg.random()*40,TE if k%2 else R('#5a1f5e #94357e #d9649a'),k,0,3,2.2)
    json.dump([int(surf(m,i)) for i in range(W)],open(A+'reef_ground.json','w')); save(im,'reef_water.png',230)
# ---------- sky and far shores
def cloud(w,h,seed,r=R('#7fa6cf #a9c9e6 #d3e8f5 #f4fbff #ffffff')):
    g=np.random.default_rng(seed); im=Img(w,h); x,y=im.grid(); F=np.zeros((h,w)); hh=np.full((h,w),-9.)
    for k in range(int(w/7)):
        u=g.random(); cx=w*(.12+.76*u); R_=h*(.16+.26*np.sin(u*pi)*g.random()+.05); cy=h*.8-R_*.6-h*.28*np.sin(u*pi)*g.random(); d=1-((x-cx)**2+((y-cy)*1.1)**2)/R_**2; z=np.sqrt(np.clip(d,0,1)); l=.5-.5*(y-cy)/R_-.22*(x-cx)/R_; b=(d>0)&(y<h*.82+np.sin(x*.4)); new=b&(z+k*.02>hh); F[new]=l[new]; hh[new]=(z+k*.02)[new]
    im.fill(hh>-5,ramp(r,F*.85+.1+.25*(1-y/h),x,y,.7)); return im
def skies():
    W,H=760,230
    for n,G in (('day',R('#3f8fd8 #6fb8ea #a5dcf2 #d8f3ee #fbf6dc')),('dusk',R('#3b2f6e #7d4a8f #d56c8a #ff9e7a #ffd894')),('night',R('#080c26 #101a42 #1c2f63 #2d4c80 #4d7398'))):
        im=Img(W,H); x,y=im.grid(); g=grad(G,H)[:,None,:]+0*x[...,None]; im.fill(x>=0,dith(g,10))
        if n=='night':
            mw=vnoise(W,H,40,6,4,2); b=np.exp(-((y-60-(x-380)*.12)/34.)**2)*mw; im.c+=(b*np.clip(b-.25,0,1)*2)[...,None]*hx('#8f7fd0')*.9; im.c=dith(im.c,9)
            for k in range(210): a,b=rg.integers(0,W),int(H*rg.random()**1.5*.9); im.dot(a,b,('#ffffff','#bcd4ff','#ffe9b8')[k%3],.4+.6*rg.random()); k%17==0 and [im.dot(a+p,b+q,'#cfe0ff',.6) for p,q in((1,0),(-1,0),(0,1),(0,-1))]
        save(im,f'sky_{n}.png',64)
    for k,(w,h) in enumerate(((150,46),(104,32),(196,54))): save(cloud(w,h,k+5),f'cloud{k}.png')
    s=Img(44,44); x,y=s.grid(); d=np.hypot(x-21.5,y-21.5); 
    for r,a in((21,.12),(17,.2),(14,.3)): s.fill(d<r,hx('#fff3b0'),a)
    s.fill(d<11,hx('#ffe27a')); s.fill(d<9,hx('#fff8d0')); save(s,'sun.png')
    s=Img(44,44); 
    for r,a in((21,.08),(17,.12)): s.fill(d<r,hx('#cfe0ff'),a)
    s.fill(d<12,ramp(R('#8fa0cc #c3cfe8 #eef3ff #ffffff'),.75-(y-21)*.015-(x-21)*.02+.4*(vnoise(44,44,6,3,2)-.5),x,y,.4)); [s.ell(21+a,21+b,r_,r_*.9,hx('#a9b8dc')) for a,b,r_ in((-4,-3,2.6),(4,3,3),(3,-6,1.6),(-3,6,1.8))]; save(s,'moon.png')
def tree(im,x,y,s,r,k=0):
    im.tube([(x,y),(x,y-s*.6)],lambda t:s*.07+.4,R('#4a2f26 #7a5038')[0]); g=np.random.default_rng(k)
    for i in range(7): a=g.random()*6.28; q=.28*s*g.random()**.5; im.ell(x+np.cos(a)*q,y-s*.72+np.sin(a)*q*.8,s*.24,s*.21,r,d=.7)
def pine(im,x,y,h,r):
    X,Y=im.grid(); t=(Y-(y-h))/h; w=(t*.32+((t*5)%1)*.09)*h; m=(t>=0)&(t<=1)&(np.abs(X-x)<=w); im.fill(m,ramp(r,.65-(X-x)/(w+1)*.3-((t*5)%1)*.35,X,Y,.6))
def palm(im,x,y,h,lean=8):
    im.tube([(x,y),(x+lean*.3,y-h*.5),(x+lean,y-h)],lambda s:2.2-.8*s,sw(R('#5a3b2a #8b6241 #c49a68'),.6,0,.3,10)); 
    for a in (-2.9,-2.35,-1.8,-1.2,-.7,-.15,.3,2.9): L=h*.5; X,Y=x+lean,y-h; im.tube([(X,Y),(X+np.cos(a)*L*.6,Y+np.sin(a)*L*.5-2),(X+np.cos(a)*L,Y+np.sin(a)*L*.5+5)],lambda s:2*np.sin(np.clip(s*2.6+.5,0,3.1)),sw(GR,.4,.35,.2,8))
def fars():
    W,H=760,130; im=Img(W,H); x,y=im.grid(); X=np.arange(W)
    for b,am,sd,c in((58,60,3,R('#6d9bc0 #86b3cc #a9cdd6')),(78,46,8,R('#4f8a94 #67a59b #8fc3a5')),(96,30,12,R('#2f6b5d #468a63 #74b26c'))):
        n=vnoise(W,1,120,sd,5)[0]; gy=b-(n-.4)*am*1.6; m=y>gy[None,:]; nn=vnoise(W,H,14,sd,3,2); im.fill(m,ramp(c,.75-(y-gy[None,:])*.012+(nn-.5)*.7,x,y,.7))
        if sd>3: 
            for q in range(W//(7 if sd==12 else 6)): a=int(rg.integers(0,W)); pine(im,a,gy[a]+4,10+rg.random()*(16 if sd==12 else 7),c) if q%3 else tree(im,a,gy[a]+3,12+rg.random()*9,c,q)
    # tiny village
    for a,w,rf in((560,15,RD),(580,12,OR),(596,17,BL),(540,11,OR)): Y=108-(a%7); im.fill((np.abs(x-a)<w/2)&(y>Y-9)&(y<Y+8),hx('#ecd9b4')); im.poly([(a-w/2-2,Y-8),(a,Y-17),(a+w/2+2,Y-8)],lambda p,q:ramp(rf,.6,p,q)); im.dot(a,Y-3,'#5a3b2a'); im.dot(a,Y-2,'#5a3b2a')
    im.fill(y>=118,ramp(R('#2c5f45 #4f9250 #8cc460'),.8-(y-118)*.05+(vnoise(W,H,5,4,2)-.5),x,y,.7))
    for q in range(120): a=rg.integers(0,W); h=6+rg.random()*15; im.tube([(a,H),(a+rg.random()*4-2,H-h)],lambda s:.9-.5*s,GR[2+q%3]); q%6==0 and im.tube([(a,H-h-4),(a,H-h+2)],lambda s:1.3+0*s,'#7a4a2a')
    save(im,'pond_far.png',160)
    im=Img(W,H); 
    for cx,w,h,sd in((130,190,70,3),(610,240,84,5),(400,110,34,9)):
        n=vnoise(W,1,40,sd,4)[0]; t=np.clip(1-((X-cx)/(w/2))**2,0,None); gy=H-6-h*t**.8*(.55+.9*n); m=(y>gy[None,:])&(t[None,:]>0); L=Img(W,H); rock(L,m,R('#4a5a78 #6f86a0 #9fb3b8 #d4d2bd #f6ecd0'),sd,13,10,.08,GR,12 if h>40 else 7); im.over(tint(L,'#a5dcf2',.12 if h>40 else .3))
        for q in range(int(w/9)): a=int(cx+(rg.random()-.5)*w*.75); tree(im,a,gy[a]+4,10+rg.random()*8,GR,q)
    palm(im,60,118,34); palm(im,86,121,26,-7); palm(im,530,120,38,-9); palm(im,700,121,30)
    for t in range(6): im.fill((np.abs(x-642)<6-t*.35)&(y>34-0+t*7-7)&(y<=34+t*7+1),hx('#fff6e4') if t%2 else hx('#dd4a43'))                                # lighthouse
    im.fill((np.abs(x-642)<6.5)&(y>74)&(y<82),hx('#fff6e4')); im.fill((np.abs(x-642)<7)&(y>=25)&(y<28),hx('#3a3f55')); im.fill((np.abs(x-642)<4)&(y>=17)&(y<25),hx('#ffe27a')); im.poly([(636,17),(642,10),(648,17)],hx('#dd4a43'))
    im.fill((y>=122),ramp(R('#1b7cbb #35a9cf #6fd6df #c4f7ea'),.35+.5*(vnoise(W,H,3,4,2,7)>.62)+(y-122)*.03,x,y,.6)); save(im,'reef_far.png',160)
def water():
    F=8; W=128; H=14; sh=np.zeros((H*F,W,4),np.uint8)
    for f in range(F):
        im=Img(W,H); x,y=im.grid(); ph=f/F*2*pi; t=4+1.6*np.sin(x/W*4*pi+ph)+1.1*np.sin(x/W*10*pi-ph*1)+.8*np.sin(x/W*6*pi+ph*2); d=y-t
        im.fill(d>=0,hx('#7fe3dc'),.42); im.fill((d>=0)&(d<1.2),hx('#ffffff'),.95); im.fill((d>=1.2)&(d<2.6),hx('#c9fbf0'),.75); im.fill((d>4)&(d<5.3)&(np.sin(x/W*14*pi+ph*2)>.45),hx('#e8fff8'),.6); sh[f*H:f*H+H]=im.rgba()
    Image.fromarray(sh).save(A+'surface.png')
    im=Img(150,300); x,y=im.grid(); u=(x-30-y*.28)/ (18+y*.12); al=np.clip(1-np.abs(u),0,1)*np.clip(1-y/300,0,1)**1.2*.34; al=np.floor(al*12+B[y%4,x%4])/12; im.fill(al>0,hx('#eafff2'),al); save(im,'beam.png')
    im=Img(256,256); x,y=im.grid(); d=np.hypot(x-127.5,y-127.5)/128; al=np.clip(1-d,0,1)**1.3; al=np.floor(al*11+B[y%4,x%4])/11; im.fill(al>0,hx('#ffffff'),np.clip(al,0,1)); save(im,'glow.png')
def sea():
    F=6; W=256; H=96; sh=np.zeros((H*F,W,3)); n=np.stack([vnoise(W,H,7,3,3,3.4,True),vnoise(W,H,5,9,3,4.2,True)])
    y,x=np.mgrid[0:H,0:W]
    for f in range(F):
        k=.5+.5*np.sin(f/F*2*pi+n[1]*9); v=n[0]*.7+k*.3; g=grad(R('#2a93b8 #2388b4 #1d74a6 #175f92'),H)[:,None,:]+0*x[...,None]; c=dith(g,7); c[v>.6]=hx('#4fb9cf'); c[(v>.69)&(y%2==0)]=hx('#c9fbf0'); c[v<.33]=hx('#175f92'); sh[f*H:f*H+H]=c
    save(np.dstack([sh,np.full(sh.shape[:2],255)]).astype(np.uint8),'sea.png',32)
def flora():
    def sheet(name,w,h,fn,n=6):
        sh=np.zeros((h,w*n,4),np.uint8)
        for f in range(n): im=Img(w,h); fn(im,f/n*2*pi); im.outline(.35,a=.9); sh[:,f*w:f*w+w]=im.rgba()
        Image.fromarray(sh).save(A+name)
    sheet('weed0.png',52,96,lambda im,p:weed(im,26,94,82,GR,p,0,4,3,6)); sheet('weed1.png',44,70,lambda im,p:weed(im,22,68,58,R('#4a1c3a #843058 #c45c74 #f0a090'),p,0,4,2.6)); sheet('kelp.png',56,130,lambda im,p:weed(im,28,128,116,R('#2a3a1a #5d6a22 #9f9a30 #e0cf62'),p,0,3,3.4,8)); sheet('anemone.png',44,36,lambda im,p:anem(im,22,31,PK,'#fff0c0',p,15,20))
    im=Img(96,40); 
    for X,Y,w in((26,9,24),(66,12,19),(48,6,14)):
        x,y=im.grid(); u=(x-X)/w; v=(y-Y)/4.2; m=(u*u+v*v<1)&~((np.abs(v)<.35+u*.0)&(u>.55)); im.fill(m,ramp(GR,.75-v*.35-.2*(np.abs(np.sin(np.arctan2(v,u)*5))<.2),x,y,.4)); im.tube([(X,Y+3),(X+3,Y+18),(X-1,39)],lambda s:.9-.3*s,GR[1])
    for a in(-1.1,-.55,0,.55,1.1): im.patch([(46,6),(50,6)],[(48+np.sin(a)*11-2,6-np.cos(a)*9+2),(48+np.sin(a)*13,4-np.cos(a)*10),(48+np.sin(a)*11+2,6-np.cos(a)*9+2)],lambda S,T,x,y:ramp(PK,.95-.6*(1-T),x,y,.4))
    s=Img(96,52); s.over(im,0,12); [s.patch([(46,18),(50,18)],[(48+np.sin(a)*8-2,18-np.cos(a)*13+2),(48+np.sin(a)*10,16-np.cos(a)*14),(48+np.sin(a)*8+2,18-np.cos(a)*13+2)],lambda S,T,x,y:ramp(PK,1-.55*(1-T),x,y,.4)) for a in(-.8,.8,-.3,.3,0)]; s.ell(48,14,2,1.5,hx('#ffd84a')); s.outline(.35); save(s,'lotuspad.png')
if __name__=='__main__':
    for f in (sys.argv[1:] or ['pond','reef','skies','fars','water','flora']): globals()[f]()
