from scene import *; import scene
SNOW=R('#6f9cc4 #a9cfe6 #def2fa #ffffff'); SAND=R('#4b4a6a #7d7488 #b39f96 #dcc6a2 #f6e9c6'); CR=R('#1d5fae #3f9ee6 #8fd8ff #e6fbff'); LAV=R('#4a0d0a #a3240f #f0601a #ffb03a #fff2a0'); CY=R('#04515e #0a96a0 #25dcd0 #8dffee #f0fffc'); BON=R('#4a4a5c #7d7f8e #b5b6b2 #e6e2cc #ffffff'); SHR=R('#4d0f52 #931f86 #db45ae #ff8fce #ffdcf2')
def glowdot(G,x,y,r,c,a=.5):
    x0,y0=max(0,int(x-r)),max(0,int(y-r)); x1,y1=min(G.w,int(x+r+1)),min(G.h,int(y+r+1))
    if x1<=x0 or y1<=y0: return
    Y,X=np.mgrid[y0:y1,x0:x1]; q=np.clip(1-np.hypot(X-x,Y-y)/r,0,1)**1.7*a*1.25; q=np.floor(q*9+B[Y%4,X%4])/9; lc=np.zeros(q.shape+(3,)); lc[:]=hx(c); G.sub(lc,np.clip(q,0,.95),x0,y0)
def base(W,H,stops,seed): im=Img(W,H); x,y=im.grid(); g=grad(R(stops),H)[:,None,:]+0*x[...,None]; n=vnoise(W,H,80,seed,4,3); im.c=dith(g*(1+(n-.5)[...,None]*.28),8); im.a[:]=1; return im,R(stops)
def far_layers(im,G,L_,rk,top,seed,deco=None):
    W,H=im.w,im.h; x,y=im.grid()
    for k,(b,am,mix) in enumerate(L_):
        nn=vnoise(W,1,120,seed+k,4)[0]; side=np.abs(np.arange(W)/W-.5+.06*k)*2; gy=b-am*side**2+(nn-.5)*230; m=(y+(vnoise(W,H,26,seed+k,3)-.5)*40)>gy[None,:]; L=Img(W,H); rock(L,m,rk,seed+k,52-6*k,30-3*k,0,top,6,36,.1); deco and deco(L,m,k); L.c=L.c*(1-mix)+grad(G,H)[:,None,:]*mix; im.over(L)
def fin_(im,m,name,n,G=None):
    W=im.w; json.dump([int(surf(m,i)) for i in range(W)],open(A+name+'_ground.json','w')); save(im,name+'_water.png',n)
    if G is not None: save(G,name+'_glow.png',90)
def shell(W,H,bed,wl,wr,y0,sd):
    x,y=np.meshgrid(np.arange(W),np.arange(H)); yy=np.arange(H); t=np.clip((yy-y0)/(H-y0),0,1); a=vnoise(H,1,60,sd,4)[0]; b=vnoise(H,1,66,sd+1,4)[0]; saw=lambda p:((yy+p)%96)/96
    L=t**.6*wl*(.4+a)+22*t**.3*(1-saw(10)); R_=t**.55*wr*(.4+b)+26*t**.3*(1-saw(50)); nn=vnoise(W,1,60,sd+2,4)[0]; gy=bed-34*(nn-.3)*2; nm=vnoise(W,H,20,sd+3,3)
    return ((x<L[:,None])|(x>W-R_[:,None]))&(yy>y0)[:,None]|((y+(nm-.5)*28)>gy[None,:])
def ribs(im,x,y,n,s,r,skull=1):
    im.tube([(x-n*13*s,y-16*s),(x,y-40*s),(x+n*13*s,y-30*s)],lambda z:5*s,sw(r,.6,.1,.25,n*2))
    for k in range(n*2): a=x+(k-n+.5)*12*s; h=(46-abs(k-n+.5)*3.4)*s; im.tube([(a,y-36*s+abs(k-n)*1.2*s),(a-14*s,y-36*s-h*.25),(a-16*s,y-h*.1),(a-4*s,y+4*s)],lambda z:3*s*(1-z*.55),sw(r,.75,-.25))
    if skull: X=x+n*13*s+24*s; im.ell(X,y-30*s,30*s,19*s,r); im.tube([(X+10*s,y-26*s),(X+62*s,y-10*s)],lambda z:12*s*(1-z*.7),sw(r,.7,-.1)); im.tube([(X-4*s,y-10*s),(X+54*s,y+2*s)],lambda z:5*s*(1-z*.6),sw(r,.55,0)); im.ell(X+4*s,y-33*s,7*s,6*s,hx('#0a0c1e')); [im.tube([(X+(22+j*7)*s,y-(13-j*2)*s),(X+(21+j*7)*s,y-(5-j*1.5)*s)],lambda z:1.8*s*(1-z),r[-1]) for j in range(6)]
def crystal(im,x,y,h,r,G=None,c='#8fd8ff',seed=0,n=6):
    g=np.random.default_rng(seed)
    for k in range(n): a=(k-(n-1)/2)*.24+g.random()*.12; l=h*(1-abs(k-(n-1)/2)*.17)*(.8+.3*g.random()); w=max(3,l*.12); tx,ty=x+np.sin(a)*l,y-np.cos(a)*l; bx=x+(k-(n-1)/2)*w*.9; im.polyf([(bx-w,y+3),(tx-w*.6,ty+w*1.6),(tx,ty),(tx+w*.7,ty+w*1.4),(bx+w,y+3)],r[1]); im.polyf([(bx-w,y+3),(tx-w*.6,ty+w*1.6),(tx,ty),(bx-w*.1,y+3)],r[2]); im.tube([(bx-w*.5,y),(tx-w*.2,ty+3)],lambda z:.6,r[3])
    if G is not None: glowdot(G,x,y-h*.5,h*.9,c,.35)
def vent(im,G,x,y,h,seed):
    g=np.random.default_rng(seed); D=R('#0d0a14 #221a2a #3d3040 #62505a #8b7672')
    for k,o in enumerate((-14,12,0)): hh=h*(.6+.4*(k==2)); im.tube([(x+o*1.4,y+4),(x+o,y-hh*.5),(x+o*.8+g.random()*6-3,y-hh)],lambda z:(13-7*z+1.5*np.sin(z*22)),sw(D,.5,.15,.2,12)); X,Y=x+o*.8,y-hh; im.ell(X,Y,6,2.6,LAV[2:]); glowdot(G,X,Y-4,34,'#ff8a3a',.6); [im.ell(X+np.sin(j*1.3)*(2+j),Y-8-j*8,4+j*1.6,4+j*1.3,R('#1b2036 #2c3450 #46506e'),a=.6-.06*j) for j in range(8)]
def worms(im,G,x,y,n,seed):
    g=np.random.default_rng(seed)
    for k in range(n): X=x+(k-n/2)*5+g.random()*3; h=18+g.random()*26; im.tube([(X,y+2),(X+g.random()*4-2,y-h*.6),(X+g.random()*8-4,y-h)],lambda z:1.8,sw(R('#8d7f86 #c9bdb8 #f6eee0'),.6)); im.ell(X+1,y-h-3,3,5,RD); 
def shroom(im,G,x,y,h,r,c,seed=0):
    im.tube([(x,y+3),(x+h*.08,y-h*.5),(x,y-h)],lambda z:h*.06*(1.5-z*.6)+.6,sw(r,.35,.3)); im.ell(x,y-h,h*.42,h*.22,r,bias=.08); im.ell(x,y-h+h*.1,h*.36,h*.07,r[-1:]); [im.dot(x+np.cos(a)*h*.26,y-h-np.sin(a)*h*.1,'#ffffff') for a in(.4,1.4,2.5)]; glowdot(G,x,y-h,h*1.05,c,.55)
def column(im,x,y,h,w,r,seed=0,broken=0):
    n=vnoise(im.w,im.h,5,seed,2); im.poly([(x-w,y),(x-w*.8,y-h),(x+w*.8,y-h+broken*6),(x+w,y)],lambda a,b:ramp(r,.72-.06*np.abs(a-x+w*.3)/w*8*.6-.16*(((a-x+40)%5)<1.3)+.3*(n-.5),a,b,.4)); broken or im.polyf([(x-w*1.4,y-h),(x-w*1.2,y-h-7),(x+w*1.2,y-h-7),(x+w*1.4,y-h)],r[3]); im.polyf([(x-w*1.4,y+3),(x-w*1.2,y-6),(x+w*1.2,y-6),(x+w*1.4,y+3)],r[2])
def sea_():
    W,H=900,980; im,G=base(W,H,'#b4f4f0 #55c9e4 #2a93d2 #1f66b4 #1a4590 #152c6c #101c4c #0b1234',5); RK=R('#1a2448 #2f3f6a #51618a #7d8aa6 #aeb3b8')
    def dc(L,m,k): [weed(L,int(X),surf(m,X)+4,60+rg.random()*(150 if k else 90),R('#2a3a1a #5d6a22 #9f9a30 #e0cf62'),q,0,2,3,12) for q,X in enumerate(rg.integers(5,W-5,9))]
    far_layers(im,G,((520,230,.76),(640,300,.55),(760,300,.32)),RK,R('#3d6b6a #6aa08a #b0cf98'),21,dc)
    L=Img(W,H); ribs(L,520,868,6,1.25,BON); L.outline(.3); im.over(tint(L,'#152c6c',.18))
    m=shell(W,H,874,70,120,150,61); L=Img(W,H); rock(L,m,RK,50,24,16,.05,SAND,11); im.over(L); x,y=im.grid(); nn=vnoise(W,H,30,8,3,3); s=m&(y>850); im.fill(s,ramp(SAND,.75-(y-850)*.004+.35*(nn-.5)-.1*(((y+x*.12+nn*30)%9)<2),x,y,.5),1.)
    for k in range(9): X=int(20+rg.random()*70) if k<5 else int(W-20-rg.random()*90); Y=surf(m,X)+2; weed(im,X,Y,130+rg.random()*150,R('#2a3a1a #5d6a22 #9f9a30 #e0cf62'),k,0,3,3.4,10) if Y<H-40 else 0
    for k in range(30):
        X=int(rg.integers(60,W-60)); Y=surf(m,X)+2; k%5==0 and brain(im,X,Y-3,9+rg.random()*8,(OR,VI,TE)[k%3]); k%5==1 and fan(im,X,Y,22+rg.random()*14,(PK,OR,VI)[k%3],k); k%5==2 and weed(im,X,Y,26+rg.random()*40,TE,k,0,4,2.4); k%5==3 and [im.ell(X+j*9,Y-2,5+j,3.6,SAND) for j in range(2)]; k%5==4 and [im.poly([(X+np.cos(a)*r,Y-3+np.sin(a)*r*.45) for q in range(10) for a,r in[(q*pi/5,8 if q%2==0 else 3.5)]],OR[3])]
    fin_(im,m,'sea',220)
def ice_():
    W,H=980,1060; im,G=base(W,H,'#d8fbf6 #93dfe8 #55b4d6 #347fb4 #255a92 #1b3f74 #142b58 #0d1b3c',7); RK=R('#1b2f52 #2f4f7c #5277a2 #86a8c4 #bcd6e2')
    far_layers(im,G,((560,250,.76),(700,320,.54),(840,330,.3)),RK,SNOW,31,lambda L,m,k:[crystal(L,int(X),surf(m,X)+4,40+rg.random()*50,CR,None,seed=q) for q,X in enumerate(rg.integers(10,W-10,7))])
    L=Img(W,H); [column(L,X,948,150-30*(j%2),11,R('#33507a #5b80a6 #93b6cc #cfe6ee #ffffff'),j,j%2) for j,X in enumerate((470,530,590,650))]; L.polyf([(452,800),(460,784),(560,752),(660,784),(668,800)],lambda a,b:ramp(R('#33507a #5b80a6 #93b6cc #cfe6ee #ffffff'),.8-(b-752)*.006-.2*((b%8)<1.3),a,b)); [L.tube([(X,800),(X+1,812+9*np.sin(X))],lambda z:2.2*(1-z)+.3,CR[3]) for X in range(462,664,9)]; L.outline(.35); im.over(tint(L,'#1b3f74',.3))
    m=shell(W,H,956,76,130,170,71); x,y=im.grid(); nn=vnoise(W,1,42,77,4)[0]; hang=np.clip((np.arange(W)-640)/90,0,1)*(70+210*nn**1.4*1.6); hm=(y+(vnoise(W,H,18,78,3)-.5)*26)<hang[None,:]
    L=Img(W,H); rock(L,m,RK,60,26,17,.04,SNOW,9); im.over(L); L=Img(W,H); rock(L,hm,R('#3f8fc4 #74bfe2 #aee3f4 #e2fbff #ffffff'),64,44,40,.05,None,5,200,.7); im.over(L,0,0,.94)
    for k in range(16): X=int(rg.integers(660,970)); h_=int(hang[X]); im.tube([(X,h_-14),(X+1,h_+10+rg.random()*34)],lambda z:5*(1-z)+.5,sw(R('#74bfe2 #aee3f4 #ffffff'),.8,0))
    Gl=Img(W,H)
    for k in range(26): X=int(rg.integers(20,W-20)); Y=surf(m,X)+3; Y<H-60 and (crystal(im,X,Y,18+rg.random()*46,(CR,R('#5a4ab8 #9a86ee #cfc4ff #ffffff'),R('#0a96a0 #25dcd0 #8dffee #f0fffc'))[k%3],Gl if k%2 else None,('#8fd8ff','#b9a8ff','#8dffee')[k%3],k,4+k%3))
    for k in range(18): X=int(rg.integers(60,W-60)); weed(im,X,surf(m,X)+2,20+rg.random()*36,(TE,R('#2f5f86 #5f9cc0 #a9dcec #ffffff'))[k%2],k,0,4,2)
    fin_(im,m,'ice',220,Gl)
def deep_():
    W,H=1100,1260; im,G=base(W,H,'#3f86b0 #235a92 #193c74 #132857 #0e1c42 #0a1330 #070c22 #040717',9); RK=R('#0f1430 #1c2347 #313a62 #505a80 #7c84a0'); Gl=Img(W,H)
    AT=R('#1a3350 #2c5674 #4d8296 #86b6b2 #d0e4c8')
    def dc(L,m,k):
        if k==1:
            for X in(180,240,310,760,830,910): column(L,X,surf(m,X)+8,90+40*((X//10)%3),9,AT,X,(X//10)%2)
            for X,h,w in((520,190,60),(600,250,44),(452,130,40)):
                Y=surf(m,X)+20; L.polyf([(X-w,Y),(X-w,Y-h),(X-w*.5,Y-h-18),(X,Y-h-40),(X+w*.5,Y-h-18),(X+w,Y-h),(X+w,Y)],lambda a,b:ramp(AT,.55-(a-X)*.004-.16*((b%13)<1.5)-.1*(((a+(b//13)*7)%19)<1.3),a,b,.5))
                for yy in range(int(Y-h+14),int(Y-20),26):
                    for o in range(int(-w+12),int(w-10),18):
                        if (yy*7+o*3)%5<3: L.polyf([(X+o-3,yy),(X+o+3,yy),(X+o+3,yy+9),(X+o-3,yy+9)],CY[3]); glowdot(Gl,X+o,yy+4,13,'#3ff0d8',.55)
    far_layers(im,G,((640,300,.7),(900,240,.45),(1010,300,.22)),RK,R('#1b4a5a #2a7f86 #57c4b4'),41,dc)
    m=shell(W,H,1160,96,150,140,81); L=Img(W,H); rock(L,m,RK,70,28,18,.0,R('#123f4a #1f7f80 #4fd0b8'),7); im.over(L)
    for k,X in enumerate((300,690,860)): vent(im,Gl,X,surf(m,X)+4,90+20*k,k)
    for k in range(9): X=int(rg.integers(110,W-150)); worms(im,Gl,X,surf(m,X)+2,5+k%5,k)
    for k in range(34): X=int(rg.integers(20,W-20)); Y=surf(m,X)+3; Y<H-50 and shroom(im,Gl,X,Y,14+rg.random()*38,(CY,SHR,VI,R('#1f5a45 #3a9a68 #7fe08c #e2ffd0'))[k%4],('#25dcd0','#ff5ac0','#a07aff','#7fe08c')[k%4],k)
    for k in range(20): X=int(rg.integers(60,W-60)); Y=surf(m,X)+2; branch(im,X,Y,8+rg.random()*5,(R('#1b2a5e #3558a8 #5f9ae0 #c0eaff'),SHR)[k%2],k+3,w=2.4); glowdot(Gl,X,Y-18,22,('#5fa0ff','#ff7ac8')[k%2],.3)
    fin_(im,m,'deep',220,Gl)
def trench_():
    W,H=1200,1480; im,G=base(W,H,'#2a5a86 #1a3a66 #15264e #11183a #0d102a #090a1c #060612 #030308',11); RK=R('#0d0b18 #1d1830 #342b4a #544767 #81718a'); Gl=Img(W,H)
    far_layers(im,G,((700,420,.7),(980,420,.45),(1230,360,.2)),RK,R('#2a1a4a #5a3a8a #a07ad0'),51,lambda L,m,k:[crystal(L,int(X),surf(m,X)+6,60+rg.random()*70,R('#3a1a7a #7a4ad8 #b99aff #f0e6ff'),Gl,'#8a5aff',q,6) for q,X in enumerate(rg.integers(30,W-30,5))])
    L=Img(W,H); GT=R('#15182c #2a3150 #46507a #7480a4 #b8c0d0'); X0,Y0=640,1378                                    # ประตูโบราณ
    L.ell(X0,Y0-150,150,170,GT); L.ell(X0,Y0-140,116,140,hx('#05030c')); [L.polyf([(X0+o*150-22,Y0),(X0+o*150-22,Y0-170),(X0+o*150+22,Y0-170),(X0+o*150+22,Y0)],lambda a,b:ramp(GT,.7-np.abs(a-X0-o*150)*.02-.18*((b%22)<2),a,b,.4)) for o in(-1,1)]
    for j in range(13): a=pi+j/12*pi; X,Y=X0+np.cos(a)*133,Y0-145+np.sin(a)*155; L.ell(X,Y,5,6,CY[2:]); glowdot(Gl,X,Y,22,'#25dcd0',.6)
    [L.tube([(X0-104,Y0-60-j*34),(X0,Y0-74-j*34+8*np.sin(j)),(X0+104,Y0-60-j*34)],lambda z:1.6,SHR[2]) for j in range(5)]; glowdot(Gl,X0,Y0-130,130,'#8a3aff',.5); L.outline(.3); im.over(tint(L,'#0d102a',.15))
    L=Img(W,H); ribs(L,300,1392,8,1.7,BON); L.outline(.3); im.over(tint(L,'#11183a',.3))
    m=shell(W,H,1386,150,210,120,91); L=Img(W,H); D=rock(L,m,RK,80,30,20,.0,R('#2a1a4a #5a3a8a #a07ad0'),6); v,e,_,_=vor(W,H,92,70,17); n=vnoise(W,H,14,5,3); c=m&(e<.035+.03*n)&(D>12)&(vnoise(W,H,90,27,3)>.5); x,y=im.grid(); im.over(L); im.fill(c,ramp(LAV,.45+.5*n,x,y,.5)); g=cv2.GaussianBlur(c.astype(np.float32),(0,0),7); lc=np.zeros_like(im.c); lc[:]=hx('#ff6a1a'); Gl.comp(lc,np.clip(g*1.1,0,.5)*(y>520)); im.c=np.where((c&(y<520))[...,None],RK[1],im.c)
    for k in range(26): X=int(rg.integers(16,W-16)); Y=surf(m,X)+4; Y<H-50 and crystal(im,X,Y,24+rg.random()*70,(R('#3a1a7a #7a4ad8 #b99aff #f0e6ff'),R('#5a0a3a #c02a7a #ff7ac8 #ffe0f4'),R('#04515e #0a96a0 #8dffee #ffffff'))[k%3],Gl,('#8a5aff','#ff4aa8','#25dcd0')[k%3],k,4+k%4)
    for k in range(16): X=int(rg.integers(160,W-220)); shroom(im,Gl,X,surf(m,X)+3,20+rg.random()*50,(SHR,CY)[k%2],('#ff5ac0','#25dcd0')[k%2],k)
    fin_(im,m,'trench',220,Gl)
def fars2():
    W,H=760,130; X=np.arange(W); V=lambda im,q,c,k=.5: im.fill(im.grid()[1]>=122,ramp(c,.35+.5*(vnoise(W,H,3,q,2,7)>.62)+(im.grid()[1]-122)*.03,*im.grid(),.6))
    im=Img(W,H); 
    for a,s,c in((130,1,RD),(560,1.5,BL)): im.polyf([(a-16*s,112),(a+18*s,112),(a+13*s,122),(a-12*s,122)],c[1]); [im.polyf([(a+o*s,110),(a+o*s,110-h*s),(a+(o+10)*s,110-3*s)],R('#f3dfcd #ffffff')[j%2]) for j,(o,h) in enumerate(((-12,18),(-2,26),(8,16)))]
    for a,sg in((360,1),(420,1)): im.tube([(a,122),(a+3,108)],lambda z:3-1*z,R('#27406e #4a6ca0')[0]); [im.tube([(a+3,109),(a+3+o*9,103),(a+3+o*15,106)],lambda z:2.6*(1-z)+.5,R('#27406e #4a6ca0')[1]) for o in(-1,1)]
    im.ell(680,124,40,20,R('#5f86a8 #86a8bc #a8c4c4')); V(im,4,R('#1c62b0 #2f8fd0 #62c4e4 #d4f6f4')); save(im,'sea_far.png',90)
    im=Img(W,H); x,y=im.grid()
    for b,am,sd,mx in((56,90,3,.45),(84,76,8,.15)): n=vnoise(W,1,100,sd,5)[0]; gy=b-(n-.45)*am*1.7; mk_=y>gy[None,:]; f=vnoise(W,H,11,sd,4,.7); im.fill(mk_,ramp(R('#5a7ea8 #86a9c8 #bcd8e8 #f2fcff #ffffff'),.95-(y-gy[None,:])*.012-.5*(f>.55)*(y>gy[None,:]+8)-mx*.3,x,y,.6))
    for a,w,h in((90,70,54),(300,44,34),(520,96,72),(690,50,40)): P=[(a-w*.5,124),(a-w*.42,124-h*.5),(a-w*.12,124-h),(a+w*.1,124-h*.82),(a+w*.3,124-h*.9),(a+w*.5,124)]; im.polyf(P,lambda p,q:ramp(R('#4f9cc8 #8fcfe8 #d6f4fc #ffffff'),.9-(p-a+w*.5)/w*.5-(q-124+h)/h*.15,p,q,.6)); im.polyf([P[2],P[3],(a+w*.06,124),(a-w*.05,124)],R('#8fcfe8')[0])
    V(im,5,R('#2a7fb0 #55b4d6 #a8e4ee #ffffff')); save(im,'ice_far.png',90)
    im=Img(W,H); x,y=im.grid()
    for a,w,h in((60,60,90),(150,36,54),(470,50,76),(620,90,104),(715,40,60)): t=np.clip(1-np.abs((x-a)/(w/2)),0,1); n=vnoise(W,H,9,a,3); mk_=(124-y)<h*t**.45*(.75+.5*n); L=Img(W,H); rock(L,mk_&(y<126),R('#1a2036 #2e3856 #4c5a7c #7c8aa0 #aeb8bc'),a,12,14,.04,R('#2f5f56 #57937a'),4); im.over(L)
    im.polyf([(613,32),(627,32),(624,8),(616,8)],PL_:=hx('#dbe4df')); [im.tube([(300+o,124),(306+o*.4,84)],lambda z:1.6,hx('#3a4766')) for o in(-22,22,-8,10)]; im.polyf([(280,84),(332,84),(328,74),(284,74)],hx('#56688c')); im.polyf([(296,74),(312,74),(306,48),(302,48)],hx('#e0604a')); im.ell(304,47,3,3,hx('#ffe27a')); V(im,6,R('#123c6a #1f5f92 #3f93b4 #a8dce0')); save(im,'deep_far.png',90)
    im=Img(W,H); D=R('#120f22 #241e3c #40375c #665a80 #9a8caa')
    for a,w,h in((70,120,110),(210,50,64),(400,40,46),(560,60,84),(690,130,120)): t=np.clip(1-np.abs((x-a)/(w/2)),0,1); n=vnoise(W,H,9,a,3); L=Img(W,H); rock(L,((124-y)<h*t**.4*(.7+.6*n))&(y<126),D,a,14,16,.02,R('#4a2f7a #8a62c0'),4); im.over(L)
    for a in(300,480): im.polyf([(a-12,124),(a-9,70),(a+9,70),(a+12,124)],lambda p,q:ramp(D,.8-(p-a+12)*.03,p,q)); im.ell(a,60,11,14,D,bias=.1); im.ell(a+3,59,2,2,hx('#ff6a4a')); im.polyf([(a-13,54),(a,36),(a+13,54)],D[3])
    V(im,7,R('#15204a #263c78 #4f6cae #b8c8e8')); save(im,'trench_far.png',90)
def boats2():
    WD_=R('#2c1a1c #4d2e27 #774a35 #a56f48 #cf9d68 #edcb93'); WDk=R('#1c1420 #38283a #5a4050 #86606a #c0929a'); 
    def hull(im,W_,top,h,c1,c2,band,rail,seed): x0,x1=4,W_-4; pts=[(x0,top+2),(x0+13,top+h*.7),(x0+30,top+h),(x1-32,top+h),(x1-12,top+h*.65),(x1,top-9),(x1-28,top+3),(W_*.5,top+9),(x0+30,top+8)]; im.poly(pts,lambda a,b:np.where((b>top+h*.62)[...,None],ramp(c2,.8-(b-top-h*.6)*.02,a,b,.4),ramp(c1,.95-(b-top)*.012-.2*((b%9)<1.2)-.1*(((a+(b//9)*11)%29)<1),a,b,.4))); im.tube([(x0,top+1),(x0+30,top+8),(W_*.5,top+10),(x1-28,top+3),(x1,top-10)],lambda z:2.6,lambda S,V,a,b:ramp(rail,.85-.25*V,a,b,.2)); im.tube([(x0+10,top+h*.5),(W_*.5,top+h*.62),(x1-14,top+h*.42)],lambda z:1.8,band)
    def win(im,X,Y,w,h): im.polyf([(X,Y),(X+w,Y),(X+w,Y+h),(X,Y+h)],lambda a,b:ramp(BL,.55+.4*(((a+b)%12)<4),a,b))
    WH=R('#8a9ab8 #c3d2de #eef6f2 #ffffff'); STl=R('#2b2f45 #4a536e #75839b #a7b5bf #dbe4df')
    im=Img(200,140); hull(im,200,84,42,R('#0f4a56 #1c8285 #43bdaa #98ecd0'),RD,'#fff6e0',WD_,1); im.polyf([(24,92),(24,48),(78,48),(82,92)],lambda a,b:ramp(WH,.95-(a-24)*.008-.12*((b%8)<1),a,b)); im.polyf([(18,48),(86,48),(82,41),(22,41)],RD[2]); [win(im,a,56,12,12) for a in(30,48,65)]; im.tube([(50,41),(50,6)],lambda z:1.6,STl[3]); im.tube([(50,10),(94,30)],lambda z:1.2,STl[3]); [im.tube([(50,8),(a,82)],lambda z:.4,STl[4]) for a in(16,96)]; im.polyf([(51,6),(66,11),(51,16)],'#ffd84a'); im.outline(); save(im,'boat2.png')
    im=Img(210,150); hull(im,210,92,44,RD,R('#1b2036 #2f3a5c #56688c'),'#ffffff',WH,2); im.polyf([(20,100),(22,40),(74,40),(84,64),(88,100)],lambda a,b:ramp(WH,.95-(a-20)*.007-.12*((b%10)<1),a,b)); im.polyf([(14,41),(80,41),(74,33),(20,33)],OR[2]); [win(im,a,47,12,10) for a in(28,45,61)]; [win(im,a,74,10,10) for a in(30,50,68)]; im.polyf([(36,33),(39,12),(54,12),(57,33)],lambda a,b:np.where((b<19)[...,None],STl[0],ramp(OR,.8-(a-36)*.02,a,b))); im.tube([(84,64),(84,18)],lambda z:1.2,STl[3]); im.ell(84,16,4,3,YE); [im.ell(a,100+3*np.sin(a),7,3,SNOW) for a in range(30,190,26)]; im.outline(); save(im,'boat3.png')
    im=Img(226,160); hull(im,226,100,46,R('#2a3350 #4a5a80 #7f92b4 #c0d0e0'),R('#7a5a10 #c9971f #f3cf4a'),'#25dcd0',STl,3); im.polyf([(22,108),(26,58),(86,58),(96,108)],lambda a,b:ramp(WH,.95-(a-22)*.006-.12*((b%9)<1),a,b)); im.polyf([(34,58),(38,38),(74,38),(80,58)],lambda a,b:ramp(STl,.85-(a-34)*.008,a,b)); [win(im,a,43,9,9) for a in(42,54,66)]; [win(im,a,70,11,12) for a in(34,52,70)]; im.ell(56,36,14,10,BL); im.tube([(56,28),(56,6)],lambda z:1.3,STl[3]); im.patch([(44,10),(66,2)],[(52,22),(68,16)],lambda S,T,a,b:ramp(STl,.95-.4*T,a,b)); im.ell(196,82,17,13,YE); im.ell(202,81,7,7,hx('#8eedff')); im.tube([(178,74),(178,90)],lambda z:2,STl[1]); im.outline(); save(im,'boat4.png')
    im=Img(250,190); hull(im,250,126,52,WDk,R('#1c1230 #3a2560 #6a48a0'),'#ffd84a',R('#7a4a08 #f0b02a #fff3b0'),4)
    for a,h in((62,104),(26,74)): im.tube([(a,134),(a,134-h-18)],lambda z:2.6,sw(WDk,.7,0)); im.patch([(a-3,134-h-6),(a-3,134-h+58)],[(a-26 if a>40 else a-14,134-h+6),(a-34 if a>40 else a-20,134-h+54)],lambda S,T,p,q:ramp(R('#1c1230 #3a2560 #6a48a0 #a480d8'),.8-.4*T-.18*(((S*6)%1)<.2),p,q,.5)); im.patch([(a+3,134-h-6),(a+3,134-h+58)],[(a+24,134-h+4),(a+30,134-h+50)],lambda S,T,p,q:ramp(R('#1c1230 #3a2560 #6a48a0 #a480d8'),.9-.35*T-.18*(((S*6)%1)<.2),p,q,.5))
    im.ell(66,72,8,8,YE); im.ell(67,70,3,3,hx('#1c1230')); im.tube([(244,114),(250,104)],lambda z:4*(1-z*.5),YE[2]); im.tube([(228,118),(228,96)],lambda z:1.2,YE[1]); im.ell(228,92,5,6,R('#0a96a0 #25dcd0 #f0fffc')); im.polyf([(63,12),(84,18),(63,24)],RD[2]); [im.ell(a,150-(a-120)**2*.0008,4.6,4.6,YE) for a in(110,136,162,188)]; [im.ell(a,150-(a-120)**2*.0008,2.6,2.6,hx('#25dcd0')) for a in(110,136,162,188)]; im.outline(); save(im,'boat5.png')
if __name__=='__main__':
    for f in (sys.argv[1:] or ['sea_','ice_','deep_','trench_','fars2','boats2']): globals()[f]()
