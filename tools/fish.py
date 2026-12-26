import sys; from px import *; from PIL import Image
pi=np.pi
class Rig:
    """side-view fish, nose right. body coords: q=px behind nose, h=px from spine (down +)"""
    def __init__(s,W,H,L,top,bot,amp=2.5,k=4.2,x0=None,cy=None,anim='swim',i=0,stiff=1.5):
        s.im=Img(W,H); s.L=L; s.x0=x0 or W-10; s.cy=cy or H/2; s.k=k; s.stiff=stiff; s.anim=anim
        n={'swim':8,'bite':4,'fight':6}[anim]; s.ph=i/n*2*pi; s.op=[.35,1,.8,.15][i] if anim=='bite' else (.55 if anim=='fight' and i%3 else .2 if anim=='fight' else 0)
        s.amp=amp*(2.1 if anim=='fight' else .7 if anim=='bite' else 1); s.bend=(np.sin(s.ph)*amp*1.3 if anim=='fight' else 0); s.i=i
        f=lambda P:PchipInterpolator(*np.array(P,float).T); s.t,s.b=f(top),f(bot)
    def yc(s,u): 
        u=np.asarray(u,float); w=.12+np.clip(u,0,1.6)**s.stiff; return s.cy+s.amp*w*np.sin(s.ph-s.k*u)+s.bend*((u-.45)**2*2.2-.3)
    def P(s,q,h): return (s.x0-np.asarray(q,float),s.yc(np.asarray(q,float)/s.L)+h)
    def pts(s,l): return [ (float(a),float(b)) for a,b in (s.P(q,h) for q,h in l)]
    def body(s,fn,a=1.,mouth=None):
        x,y=s.im.grid(); u=(s.x0-x-.5)/s.L; ok=(u>=0)&(u<=1); uu=np.clip(u,0,1); yc=s.yc(uu); d=y+.5-yc; t=s.t(uu); b=s.b(uu); v=np.where(d<0,d/np.maximum(t,.3),d/np.maximum(b,.3)); m=ok&(np.abs(v)<=1)
        if mouth:
            mu,mv,sz=mouth; s.mouth=m&(uu<mu)&(np.abs(v-mv-uu*.5)<=s.op*sz*(1-uu/mu)+.02); 
        c=fn(uu,v,uu*s.L,d,x,y); al=a(uu,v) if callable(a) else a; s.im.fill(m,c,np.where(m,al,0))
        if mouth: s.im.fill(s.mouth,hx('#2a0f1e') if s.op>.3 else hx('#2b2233'))
        s.v,s.u=v,u; return m
    def fin(s,Bp,Ep,fn,flap=1.5,a=1.,scal=0,nr=6,pf=1.):
        w=lambda X,Y,S,T:(X+T*flap*.35*np.cos(s.ph*pf+S*2),Y+T*flap*np.sin(s.ph*pf-1+S*2.2)); g=lambda P:[(np.interp(z,np.linspace(0,1,len(P)),[p[0] for p in P]),np.interp(z,np.linspace(0,1,len(P)),[p[1] for p in P])) for z in np.linspace(0,1,(len(P)-1)*8+1)]; s.im.patch(s.pts(g(Bp)),s.pts(g(Ep)),fn,w,a,scal,nr)
    def eye(s,q,h,r,**k): x,y=s.P(q,h); eye(s.im,float(x),float(y),r,**k)
def lum(v,rim=.12): return .56-.34*v+.1*np.sqrt(np.clip(1-v*v,0,1))+rim*(v<-.72)-.12*(v>.75)
def scales(q,d,w=4,h=3): row=np.floor((d+60)/h); f=((q+(row%2)*w/2)%w)/w; g=((d+60)%h)/h; return -.13*((f<.26)|(g<.3)&(f<.55))+.07*((f>.6)&(g>.5))
def gill(u,v,at,w=.018): e=np.abs(u-at-.05*(1-v*v)); return -.2*((e<w)&(np.abs(v)<.75))

def minnow(an,i):
    r=Rig(56,28,34,[(0,.6),(.12,3),(.4,5),(.75,3),(1,1.2)],[(0,.6),(.15,2.6),(.45,4.4),(.75,2.4),(1,1.2)],1.6,anim=an,i=i,x0=48)
    G=R('#1f4a2a #2f7a3a #56ad4a #93d65f #d2f29a'); Be=R('#8fae7a #cfe3a8 #f4f9d8'); F=R('#2f6f3a #6fb552 #bfe57d')
    r.fin([(32,-1),(32,1)],[(45,-9),(40,0),(45,8)],rays(F,7,.9,.4),1); r.fin([(14,-4),(24,-3)],[(20,-10),(27,-5)],rays(F,4),1); r.fin([(20,3),(27,2)],[(25,8),(30,4)],rays(F,3),1)
    def c(u,v,q,d,x,y):
        l=lum(v)+gill(u,v,.2); k=ramp(G,l,x,y,.3); k=np.where((v>.35)[...,None],ramp(Be,.9-.5*(v-.3),x,y,.3),k)
        k=np.where((np.abs(v-.05-.08*np.sin(u*3))<.16)[...,None]&(u>.2)[...,None],hx('#e9ffd0'),k)       # midrib of the leaf
        vein=(np.abs(((q+np.abs(d)*1.2)%6)-1)<.6)&(np.abs(v)>.2)&(u>.22)&(v<.35); return np.where(vein[...,None],k*.78,k)
    r.body(c,mouth=(.1,.2,.7)); r.fin([(10,1),(12,2)],[(15,6),(18,4)],rays(F,3),2); r.eye(5,-.6,1.7,iris='#fff3b0'); r.im.outline(); return r.im
def lotus(an,i):
    r=Rig(68,56,34,[(0,1),(.1,7),(.4,15),(.75,10),(1,3)],[(0,1),(.12,8),(.45,15),(.78,9),(1,3)],1.6,anim=an,i=i,x0=56)
    P=R('#8c2f63 #cf5b8f #f08db0 #ffbfd0 #ffe6ea'); G=R('#2f6b52 #4fa06b #8fd08a #d2f0b0'); 
    pet=lambda S,T,x,y: ramp(P,.95-.75*(1-T)-.2*(((S*5)%1)<.2),x,y,.4)
    for a,e in (((30,-3),[(38,-17),(47,-13),(46,-6)]),((30,3),[(46,5),(47,12),(39,16)]),((31,0),[(48,-6),(53,0),(48,6)])): r.fin([(29,-3),(29,3)],e,pet,1.4)
    r.fin([(9,-13),(17,-15),(24,-11)],[(12,-21),(20,-25),(28,-19)],pet,1,scal=.35,nr=3); r.fin([(15,14),(23,11)],[(20,22),(28,17)],pet,1,scal=.3,nr=2)
    def c(u,v,q,d,x,y):
        l=lum(v)+scales(q,d,5,4)+gill(u,v,.32); k=ramp(P,l+.08,x,y,.4); m=(v<-.25+.18*np.sin(q*.75)); k=np.where(m[...,None],ramp(G,lum(v)+scales(q,d,5,4)-.05,x,y,.4),k); return np.where((v>.5)[...,None],ramp(R('#e59ab0 #ffd9da #fff4ea'),1.2-v*.7,x,y),k)
    r.body(c,mouth=(.13,.12,.4)); r.fin([(15,2),(16,6)],[(24,1),(25,10)],pet,2.5,scal=.2,nr=3); r.eye(8,-4,3.2,iris='#ffe27a')
    x,y=r.P(11,3); [r.im.dot(x+a,y+b,'#ff7f9d') for a,b in((0,0),(1,0),(0,1),(-1,0))]; r.im.outline(); return r.im
def catfish(an,i):
    r=Rig(98,52,62,[(0,1.5),(.06,5),(.2,9),(.4,8.5),(.75,4.5),(1,2.2)],[(0,2),(.08,6),(.28,10),(.5,7),(.75,4),(1,2)],3,anim=an,i=i,x0=80)
    M=R('#241a24 #46333a #6c4e48 #947059 #bf9a74'); F=R('#3a2832 #6a4a48 #9b7460'); Be=R('#9a8370 #cdb893 #efe0bd')
    r.fin([(60,-2),(61,2)],[(74,-10),(77,0),(73,9)],rays(F,7),1.5); r.fin([(17,-9),(25,-8)],[(24,-20),(30,-12)],rays(F,4),1); r.fin([(30,7),(58,2)],[(35,14),(48,12),(62,7)],rays(F,12),1.5)
    def c(u,v,q,d,x,y):
        n=vnoise(r.im.w,r.im.h,7,3,2)[::1]; l=lum(v)-.05+.35*(n-.5)+gill(u,v,.27); k=ramp(M,l,x,y,.5); k=np.where(((v>.35)&(u<.6))[...,None],ramp(Be,1.1-v*.6,x,y),k)
        return np.where(((np.sin(q*.55+np.sin(d*.9)*2)>.86)&(v<.2)&(u>.3))[...,None],hx('#2b1f2a'),k)
    r.body(c,mouth=(.13,.3,.55)); r.fin([(17,6),(20,8)],[(29,13),(31,9)],rays(F,4),2)
    w=lambda t:np.sin(r.ph+t)
    for (q,h),e in (((3,-1),(-13,-13)),((2,2),(-15,1)),((4,5),(-10,13)),((7,7),(-1,18))):
        x,y=map(float,r.P(q,h)); r.im.tube([(x,y),(x-e[0]*.5,y+e[1]*.55+w(0)*1.5),(x-e[0],y+e[1]+w(1.4)*3)],lambda s:.9-.6*s,'#c79c74' if h<4 else '#a87e62')
    r.eye(11,-4,1.9,iris='#f7e08a'); r.im.outline(); return r.im
def glass(an,i):
    r=Rig(66,42,40,[(0,1),(.12,5),(.35,11),(.7,6),(1,1.8)],[(0,1),(.15,5),(.4,9),(.72,6),(1,1.8)],2,anim=an,i=i,x0=56)
    C=R('#5fb6d8 #93d8ea #c9f2f7 #ffffff'); fa=lambda S,T:.62-.22*T
    r.fin([(38,-1),(38,1)],[(50,-11),(45,0),(50,10)],rays(C,7,.9,.5,.3),1.2,a=fa); r.fin([(12,-10),(22,-8)],[(20,-18),(29,-12)],rays(C,5,.9,.5,.3),1,a=fa); r.fin([(18,8),(33,3)],[(25,15),(36,7)],rays(C,6,.9,.5,.3),1.2,a=fa)
    def c(u,v,q,d,x,y): return ramp(C,.35+.5*np.abs(v)**2+.3*(v<-.6),x,y,.4)
    r.body(c,a=lambda u,v:.34+.38*np.abs(v)**3,mouth=(.1,.1,.6))
    im=r.im
    for q in np.arange(9,39,.5): x,y=r.P(q,0); im.dot(x,y,'#ffffff',.95)
    for q in range(13,36,3):
        t=float(r.t(q/40))*.72; b=float(r.b(q/40))*.7
        for s in np.linspace(0,1,12): x,y=r.P(q+s*3,-t*s); im.dot(x,y,'#eafcff',.85); x,y=r.P(q+s*3,b*s); im.dot(x,y,'#eafcff',.85)
    x,y=map(float,r.P(12,3)); im.ell(x,y,3.4,3,R('#a33a6a #ea6d8f #ffc0c0')); im.ell(x-5,y+1,3,2.2,R('#2f8f9c #6fe0d0 #d8fff0'))
    def shine(q0): 
        for h in range(-8,4): x,y=r.P(q0+h*.6,h); im.dot(x,y,'#ffffff',.9 if h%5 else .4)
    shine(20+4*np.sin(r.ph)); r.eye(6,-1.5,2.6,iris='#ffffff',ring='#2b6f8d'); im.outline(.8,'#3f8fb8',.55,.15,.85); return im
def snake(an,i):
    r=Rig(120,50,88,[(0,2),(.05,5),(.16,8),(.4,7.5),(.75,5.5),(1,2.4)],[(0,2),(.06,4.5),(.2,7),(.45,7),(.75,5),(1,2.4)],4,5.2,anim=an,i=i,x0=108,cy=28)
    S=R('#1c2a26 #33483a #57704b #87986a #bcbf8c'); M=R('#1f5a2c #3a8a35 #74bd45 #b9e56a'); F=R('#2b3f35 #566f4c #8d9a62')
    r.fin([(24,-6),(80,-4)],[(30,-12),(55,-14),(88,-9)],rays(F,18,.9,.45),1.5); r.fin([(40,6),(80,4)],[(46,11),(66,12),(88,8)],rays(F,14),1.5); r.fin([(85,-3),(85,3)],[(97,-8),(102,0),(97,8)],rays(F,7),1.5)
    def c(u,v,q,d,x,y):
        l=lum(v)+scales(q,d,4,3)+gill(u,v,.2); k=ramp(S,l,x,y,.4); ch=np.abs(((q-np.abs(d)*.9)%13)-5)<2.6; k=np.where((ch&(np.abs(v)<.8)&(u>.24))[...,None],ramp(S,l-.32,x,y,.4),k); return np.where((v>.55)[...,None],ramp(R('#9aa27a #dcd9ac'),1.3-v*.8,x,y),k)
    r.body(c,mouth=(.13,.15,.6))
    rg=np.random.default_rng(4)
    for q in range(12,76,5):                                   # moss tufts grow along the back
        x,y=map(float,r.P(q,-float(r.t(q/88))+.5)); w=2.6+rg.random()*2; r.im.ell(x,y,w+1,w*.7,M); 
        for z in range(3): h=2+rg.random()*4; r.im.tube([(x+z*1.6-2,y),(x+z*1.6-2+np.sin(r.ph+q)*1.2-1.5,y-h)],lambda s:.5+0*s,M[2+z%2])
    for q in (22,47,68): x,y=map(float,r.P(q,-float(r.t(q/88))-3)); r.im.ell(x,y,1.8,1.8,R('#d9668b #ff9fb2 #fff0d8')); r.im.dot(x,y,'#ffd84a')
    r.fin([(20,2),(22,5)],[(33,4),(33,11)],rays(F,5),2.5); r.eye(9,-2.6,2,iris='#ffb43a'); r.im.outline(); return r.im
def moon(an,i):
    r=Rig(84,66,40,[(0,2),(.08,9),(.35,16),(.7,10),(1,3)],[(0,2),(.1,10),(.4,17),(.75,10),(1,3)],2,anim=an,i=i,x0=62,cy=36)
    N=R('#12123a #25246a #3f3c9c #6a62cf #a9a4f2'); G=R('#f6b93f #ffe07a #fff6c8 #ffffff'); F=R('#2a2870 #554ec0 #9d9aff #e2e4ff')
    r.fin([(37,-3),(37,3)],[(50,-15),(53,-4),(46,0),(53,5),(50,15)],rays(F,9,.4,.95),1.8,a=.95); r.fin([(12,-14),(26,-11)],[(20,-27),(33,-19)],rays(F,6,.4,.95),1.3,scal=.25); r.fin([(16,15),(27,12)],[(24,26),(34,18)],rays(F,5,.4,.95),1.3,scal=.25)
    def c(u,v,q,d,x,y):
        k=ramp(N,lum(v)+scales(q,d,5,4)*.7+gill(u,v,.34),x,y,.4); st=np.isin((np.floor(q)*7+np.floor(d+40)*13)%47,(3,)); k=np.where((st&(v<.1))[...,None],hx('#dfe6ff'),k)
        o=np.hypot(q-23,d-1)<9.6; n=np.hypot(q-18.5,d+1.8)<7.8; k=np.where((o&~n)[...,None],ramp(G,.98-np.abs(d-2)/16,x,y,.3),k); return k
    r.body(c,mouth=(.18,.25,.45))
    for t in range(5):
        if r.op>.3: x,y=r.P(1.5+t*1.4,3+t*.7); r.im.dot(x,y,'#ffffff')
    sw=np.sin(r.ph)*2; x,y=map(float,r.P(8,-10)); lx,ly=x+15,y-6+sw
    r.im.tube([(x,y),(x+5,y-12),(x+13,y-14+sw*.5),(lx,ly-5)],lambda s:1.1-.5*s,'#6a62cf')
    r.im.ell(lx,ly,5,5.6,G,bias=.15); r.im.poly([(lx-3,ly-6),(lx+3,ly-6),(lx+2,ly-4),(lx-2,ly-4)],'#8a5a2a'); r.im.poly([(lx-2,ly+4),(lx+2,ly+4),(lx+1,ly+6),(lx-1,ly+6)],'#8a5a2a'); [r.im.dot(lx+o,ly+z,'#e89a2a',.6) for o in(-2,2) for z in(-2,0,2)]
    r.fin([(17,3),(18,8)],[(27,3),(29,13)],rays(F,5,.4,.95),2.5); r.eye(9,-4,3.6,iris='#fff0a0',ring='#0c0c2a'); r.im.outline(); return r.im
def jade(an,i):
    r=Rig(172,70,122,[(0,1),(.04,4),(.14,10),(.35,14),(.7,12),(1,4)],[(0,2),(.05,6),(.16,13),(.4,16),(.7,12),(1,4)],4,4.6,anim=an,i=i,x0=152,cy=34)
    J=R('#0f4a45 #1b7a68 #35a981 #74d6a0 #c4f5c8'); Au=R('#7a4a12 #c98a20 #f3c44a #fff0a4'); F=R('#8a2f2a #d5603a #ffae55 #ffe9a0')
    r.fin([(118,-4),(118,4)],[(130,-12),(143,-9),(146,0),(143,10),(130,12)],rays(F,10,.35,.95),2); r.fin([(78,-11),(114,-5)],[(92,-24),(110,-21),(128,-11)],rays(F,13,.35,.95),2,scal=.12,nr=7); r.fin([(74,12),(114,5)],[(88,27),(108,24),(128,12)],rays(F,13,.35,.95),2,scal=.12,nr=7)
    def c(u,v,q,d,x,y):
        w,h=9,6.5; row=np.floor((d+65)/h); a=((q+(row%2)*w/2)%w)/w; b=((d+65)%h)/h; e=np.hypot(a-.15,(b-.5)*.95); l=lum(v)+.22-(e*.42); k=ramp(J,l,x,y,.35); k=np.where((e>.79)[...,None],ramp(Au,.85-.35*(v+.3),x,y,.3),k)
        hd=u<.17-.03*np.abs(v); hk=ramp(J,lum(v)+.12*np.sin(q*.8+d*.5)+gill(u,v,.12),x,y,.4); k=np.where(hd[...,None],hk,k); k=np.where(((np.abs(u-.165+.03*np.abs(v))<.008))[...,None],Au[2],k); return np.where(((v>.6)&hd)[...,None],ramp(Au,.9,x,y),k)
    r.body(c,mouth=(.1,-.1,.6)); w=lambda t:np.sin(r.ph+t)
    for h,e in ((4,(14,9)),(6,(9,15))): x,y=map(float,r.P(1,h)); r.im.tube([(x,y),(x+e[0]*.5,y+e[1]*.3+w(0)*2),(x+e[0],y+e[1]+w(1)*3)],lambda s:1.2-.8*s,'#f3c44a')
    x,y=map(float,r.P(15,-9)); [r.im.tube([(x+o,y),(x+o-3,y-h*.6),(x+o-7+w(.5),y-h)],lambda s:1.5*(1-s)+.4,Au[2-(o==0)]) for o,h in ((6,6),(2,9),(-3,7))]   # crown
    r.fin([(24,8),(27,12)],[(47,13),(44,25)],rays(F,6,.35,.95),3); r.eye(10,-3,2.8,iris='#ffd75a'); r.im.outline(); return r.im
def candy(an,i):
    r=Rig(72,42,40,[(0,1),(.1,5),(.38,9),(.75,5.5),(1,2)],[(0,1),(.12,5),(.42,9),(.75,5),(1,2)],2,anim=an,i=i,x0=60)
    A=R('#8d1f4d #d8385e #ff6f7d #ffb0a8'); W=R('#c9a9c9 #f2dbe6 #fffaf4'); T=R('#0f7c8c #27b7b5 #7ff0d8 #e0fff2')
    tw=lambda S,T_,x,y: ramp(T,.35+.6*T_-.3*(((S*5+T_*.4)%1)<.4),x,y,.3)
    r.fin([(38,-1.5),(38,1.5)],[(49,-12),(46,-4),(50,0),(46,4),(49,12)],tw,1.5,scal=.1); r.fin([(9,-7),(34,-4)],[(12,-12),(24,-15),(38,-8)],tw,1,scal=.2,nr=8); r.fin([(17,8),(34,4)],[(22,13),(37,8)],tw,1,scal=.2,nr=6)
    def c(u,v,q,d,x,y):
        s=((q+d*1.1)%11)<5.5; l=lum(v)+gill(u,v,.28); return np.where(s[...,None],ramp(A,l+.05,x,y,.35),ramp(W,l+.25,x,y,.35))
    r.body(c,mouth=(.09,.1,.8)); r.fin([(14,1),(15,4)],[(22,0),(23,8)],tw,3); r.eye(7,-2,2.4,iris='#7ff0d8'); r.im.outline(); return r.im
def puffer(an,i):
    big=an=='fight'; k=1.35 if big else 1.
    r=Rig(76,64,34,[(0,2),(.1,7*k),(.42,14*k),(.78,7*k),(1,2.4)],[(0,2),(.12,8*k),(.48,15*k),(.8,8*k),(1,2.4)],1.2,anim=an,i=i,x0=58)
    O=R('#8a2d14 #d25a1c #f88f2e #ffc65a #fff0a8'); Be=R('#e2b48a #ffe8c0 #fffdf0'); P=R('#3b1b52 #6f379a #a869d6 #e0b4ff'); F=R('#c2491c #ff9c3a #ffe08a')
    im=r.im; cx,cy=map(float,r.P(16,0)); n=22
    for a in np.linspace(0,2*pi,n,endpoint=False):
        rx,ry=(17,14*k); L=(7 if big else 4)*(1+.15*np.sin(a*5+r.ph)); x,y=cx+np.cos(a)*rx*.95,cy+np.sin(a)*ry*.98; 
        if np.cos(a)>.86 or np.cos(a)<-.9: continue
        im.tube([(x-np.cos(a)*3,y-np.sin(a)*3),(x+np.cos(a)*L,y+np.sin(a)*L)],lambda s:1.7*(1-s)+.3,lambda S,V,x,y:ramp(P,.25+S*.75,x,y,.2))
    r.fin([(32,-2),(32,2)],[(43,-8),(46,0),(43,8)],rays(F,6),2)
    def c(u,v,q,d,x,y):
        l=lum(v); k=ramp(O,l,x,y,.4); k=np.where((v>.25+.1*np.sin(q))[...,None],ramp(Be,1.25-v*.7,x,y),k); g=((q*.9+d*.3)%8-3.5)**2+((d*.9-q*.3+40)%8-3.5)**2<3.2; return np.where((g&(v<.2)&(u>.28))[...,None],ramp(P,l-.05,x,y,.3),k)
    r.body(c,mouth=(.14,.1,.35))
    for a,b in ((9,-9*k+2),(18,-6),(24,3),(15,9),(27,-6)): x,y=map(float,r.P(a,b)); im.tube([(x,y),(x-3,y-1.5 if b<0 else y+1.5)],lambda s:1.1*(1-s)+.3,P[3])
    r.fin([(15,0),(16,5)],[(24,-3),(26,7)],rays(F,5),4,pf=1); r.eye(8,-4,3.4,iris='#9ff0c0'); im.outline(); return im
def horse(an,i):
    im=Img(60,88); n={'swim':8,'bite':4,'fight':6}[an]; ph=i/n*2*pi; w=np.sin(ph)*(3.4 if an=='fight' else 1.4); w2=np.cos(ph)*(2.5 if an=='fight' else 1); op=[0,1,1,0][i] if an=='bite' else 0
    C=R('#7a1f3e #c23d55 #f06d62 #ffa678 #ffe0ae'); T=R('#0c5e6e #1d9a9a #5fd8bd #c9ffe0'); cx=26; f=lambda S,V,x,y:ramp(C,.55+.3*V*-1-.28*(((S*17)%1)<.28)+.1*(V<-.6),x,y,.3)
    fin=lambda S,Q,x,y:ramp(T,.35+.6*Q-.3*(((S*7)%1)<.35),x,y,.3)
    im.patch([(cx-7,30),(cx-7,44)],[(cx-18+w2,25+w),(cx-20+w2,37),(cx-16+w2,48-w)],fin,scal=.2,nr=6)
    im.tube([(cx+1,16),(cx-3,27),(cx-1,38),(cx+2,49),(cx-1+w,60),(cx+8+w,67),(cx+15+w,62),(cx+12+w,56),(cx+8+w,59)],lambda s:np.interp(s,[0,.12,.32,.5,.7,1],[5,6.5,8.5,6,3.4,1.2]),f)
    x,y=im.grid(); b=(im.a>0)&(x>cx+1)&(x<cx+7)&(y>26)&(y<46); im.fill(b&(y%4!=0),ramp(R('#ffc08a #ffe9c0 #fffbe8'),.7,x,y,.4)); im.fill(b&(y%4==0),hx('#e88a68'))
    for px_,py,l,a in ((cx-5,13,7,-2.3),(cx-1,10,8,-1.9),(cx+4,10,7,-1.4),(cx-7,20,7,-2.9)):                      # coral crown
        ex,ey=px_+np.cos(a)*l+w*.4,py+np.sin(a)*l; im.tube([(px_,py+3),(ex,ey)],lambda s:1.7-.8*s,T[1]); [im.tube([((px_+ex)/2,(py+ey)/2),((px_+ex)/2+np.cos(a+o)*l*.55,(py+ey)/2+np.sin(a+o)*l*.55)],lambda s:1.1-.4*s,T[2]) for o in(.8,-.8)]; im.dot(ex,ey,T[3])
    im.ell(cx+1,14,8,7.4,C); im.tube([(cx+6,16),(cx+13,18),(cx+21,19+op)],lambda s:np.interp(s,[0,.6,.85,1],[3.6,2,2.2,2.8+op]),lambda S,V,x,y:ramp(C,.62-.3*V,x,y,.3)); im.dot(cx+22,19,'#5a1430'); op and im.ell(cx+21,20,1.8,2.2,hx('#3a0c22'))
    for k in range(5): im.ell(cx-7+k*.6,24+k*5,1.7,1.7,T)
    im.patch([(cx-1,18),(cx-2,22)],[(cx-9,16+w2*2),(cx-9,24-w2)],fin); eye(im,cx+4,13,2.9,iris='#fff0a0'); im.outline(); im.c=np.roll(im.c,6,0); im.a=np.roll(im.a,6,0); return im
def ray(an,i):
    im=Img(140,124); n={'swim':8,'bite':4,'fight':6}[an]; ph=i/n*2*pi; A=15 if an=='fight' else 10; f=np.sin(ph); cx,cy=76,60-np.sin(ph+.6)*2
    D=R('#10163f #1c2a6e #2f479f #5274cf #93b4f2'); S_=R('#ffe58a #ffffff'); op=an=='bite' and i in(1,2)
    def star(base):
        def g(S,T,x,y):
            l=base+.16*(1-S)-.16*T-.1*(np.abs(((S*5)%1)-.5)>.4)*(T>.15); c=ramp(D,l,x,y,.5); xi,yi=np.asarray(x).astype(int),np.asarray(y-np.round(cy-60)).astype(int); h=((xi*7385609)^(yi*1934966))%61; c=np.where(((h==3)&(T>.1)&(T<.9))[...,None],S_[0],c); c=np.where(((h==29)&(T<.9))[...,None],S_[1],c); return np.where(((S<.06)|(T>.95))[...,None],hx('#9fd8ff'),c)
        return g
    w=lambda s:(lambda X,Y,S,T:(X-4*np.cos(ph)*T**2,Y+s*A*f*T**1.7))
    im.patch([(cx+19,cy-4),(cx+4,cy-7),(cx-14,cy-6),(cx-28,cy-1)],[(cx-4,cy-41),(cx-9,cy-43),(cx-13,cy-41),(cx-15,cy-38)],star(.4),w(-1))
    x0,y0=cx-26,cy+1; im.tube([(x0,y0),(x0-18,y0+np.sin(ph)*3),(x0-36,y0+np.sin(ph-1)*7)],lambda s:2.6*(1-s)+.5,lambda S,V,x,y:ramp(D,.7-.3*V,x,y)); ty=y0+np.sin(ph-1)*7; im.poly([(x0-36,ty-5),(x0-42,ty),(x0-36,ty+5),(x0-31,ty)],'#ffe58a'); im.dot(x0-37,ty-1,'#ffffff')
    im.ell(cx-3,cy,29,9.5,D,bias=.05)
    for s in(-1,1): im.tube([(cx+21,cy+3*s),(cx+30,cy+5*s),(cx+37,cy+(3 if not op else 7)*s+1)],lambda q:3-1.2*q,lambda S,V,x,y:ramp(D,.75-.3*V-.2*(S>.8),x,y))
    if op: im.ell(cx+26,cy+1,3.5,3.5,hx('#1a0a24'))
    im.patch([(cx+20,cy+3),(cx+4,cy+5),(cx-14,cy+5),(cx-28,cy+2)],[(cx-6,cy+43),(cx-11,cy+46),(cx-15,cy+44),(cx-18,cy+41)],star(.62),w(1))
    for k in range(4): im.tube([(cx+13-k*4,cy-5),(cx+10-k*4,cy)],lambda s:.6+0*s,D[0])
    for a,b,big in ((-6,-3,1),(-14,1,0),(-20,-2,1),(-1,2,0)): im.dot(cx+a,cy+b,'#ffffff'); big and [im.dot(cx+a+dx,cy+b+dy,'#ffe58a') for dx,dy in((1,0),(-1,0),(0,1),(0,-1))]
    eye(im,cx+20,cy-4,2.4,iris='#ffe58a'); im.outline(); return im
def stone(an,i):
    r=Rig(116,74,74,[(0,4),(.06,12),(.2,20),(.5,22),(.8,11),(1,5)],[(0,5),(.08,12),(.25,18),(.5,18),(.8,10),(1,5)],1.8,3.4,anim=an,i=i,x0=96,cy=40)
    S=R('#2a2630 #474350 #6b6672 #969097 #c6bfbd #ebe5d8'); K=R('#7b2a12 #e0641e #ffb03a #fff2a0'); C=R('#1b5b78 #38a3bd #8fe6ea #f0ffff'); F=R('#3a3542 #66606c #a19a9d')
    r.fin([(71,-4),(71,4)],[(84,-15),(89,-6),(86,0),(89,7),(84,15)],lambda S_,T,x,y:ramp(S,.8-.4*T-.25*(((S_*5)%1)<.2),x,y,.3),1.4); r.fin([(34,16),(52,12)],[(42,28),(58,20)],rays(F,4),1)
    im=r.im
    for q,h,l,w in ((18,-17,13,4),(27,-20,19,5),(37,-20,15,5),(46,-18,11,4),(54,-14,8,3)):                          # crystal spines
        x,y=map(float,r.P(q,h)); tx,ty=x-l*.45,y-l; im.poly([(x-w,y+4),(tx,ty),(x+w,y+4)],hx('#38a3bd')); im.poly([(x-w,y+4),(tx,ty),(x-1,y+4)],hx('#8fe6ea')); im.tube([(x-w+1,y+2),(tx,ty+1)],lambda s:.5+0*s,'#f0ffff')
    rg=np.random.default_rng(11); pts=rg.random((26,2))*[[74,42]]+[[0,-22]]
    def c(u,v,q,d,x,y):
        D=np.sqrt((q[...,None]-pts[:,0])**2+((d[...,None]-pts[:,1])*1.15)**2); o=np.sort(D,-1); id_=np.argmin(D,-1); e=o[...,1]-o[...,0]; dy=d-pts[id_,1]; dx=q-pts[id_,0]
        l=.5+(id_*37%7)/7*.2-.02*dy+.012*dx-.18*v+.16*((e<3.2)&(dy<0))-.05*(vnoise(im.w,im.h,3,5,2)>.6); k=ramp(S,l,x,y,.4); g=e<1.15; hot=ramp(K,.35+.5*(.5+.5*np.sin(r.ph+q*.12))*(1-np.abs(v)*.5)+(.25 if an=='fight' else 0),x,y,.4); return np.where(g[...,None],np.where((np.abs(v)<.82)[...,None],hot,S[0]),k)
    r.body(c,mouth=(.13,.3,.3)); r.fin([(24,4),(26,11)],[(40,5),(41,20)],lambda S_,T,x,y:ramp(S,.85-.4*T-.25*(((S_*4)%1)<.25),x,y,.3),2.2)
    x,y=map(float,r.P(13,-9)); im.poly([(x-6,y-1),(x+7,y+2),(x+6,y+4),(x-5,y+3)],S[1]); r.eye(12,-4,3,iris='#ffb03a'); im.outline(); return im
def sail(an,i):
    r=Rig(196,88,104,[(0,1),(.06,5),(.2,10),(.4,10),(.8,4),(1,2)],[(0,1),(.07,5),(.22,10),(.45,9),(.8,4),(1,2)],3.4,4,anim=an,i=i,x0=150,cy=52)
    Bk=R('#3a1450 #6b2370 #b13b76 #f0686a #ffa35c'); Be=R('#ffb870 #ffe2a0 #fffbe0'); Sx=R('#5a1f78 #a53187 #ef5a77 #ff9a55 #ffe07a'); im=r.im
    up=.62 if an=='bite' else 1.
    def sf(S,T,x,y): l=.1+.85*T-.13*(((S*16)%1)<.28); k=ramp(Sx,l,x,y,.6); sp=(((S*16)%2)<.5)&(((T*5+np.floor(S*8))%1)<.3)&(T<.8); return np.where(sp[...,None],hx('#3a1450'),k)
    r.fin([(16,-7),(78,-3)],[(18,-24*up),(32,-43*up),(56,-41*up),(76,-24*up),(86,-9)],sf,3,scal=.08,nr=16)
    r.fin([(102,-2),(102,2)],[(122,-22),(112,-3),(112,3),(122,21)],lambda S,T,x,y:ramp(Bk,.75-.35*T-.15*(((S*8)%1)<.3),x,y),2); r.fin([(62,7),(76,4)],[(74,17),(80,7)],lambda S,T,x,y:ramp(Bk,.7-.3*T,x,y),1)
    b0=r.pts([(4,1)])[0]; im.tube([b0,(b0[0]+18,b0[1]-1),(b0[0]+38,b0[1]-3)],lambda s:2.6*(1-s)+.5,lambda S,V,x,y:ramp(Bk,.55-.4*V+.25*S,x,y,.2))
    def c(u,v,q,d,x,y):
        l=lum(v)+gill(u,v,.24)*.7; k=ramp(Bk,l+.05+.25*(v+.4)*(v>-.4),x,y,.5); k=np.where((v>.42)[...,None],ramp(Be,1.2-v*.6,x,y),k); bar=((q%9)<2)&(v<.25)&(u>.3); return np.where(bar[...,None],ramp(Be,.55-.3*np.abs(v),x,y,.3),k)
    r.body(c,mouth=(.09,.35,.5)); r.fin([(26,7),(30,8)],[(44,24),(42,18)],lambda S,T,x,y:ramp(Bk,.7-.4*T,x,y),2); r.eye(10,-2.5,2.7,iris='#fff0b0'); im.outline(); return im
def ink(an,i):
    r=Rig(196,76,134,[(0,3),(.04,8),(.1,10),(.18,7),(.5,7),(.85,3.6),(1,1)],[(0,3),(.04,7),(.1,9),(.18,7),(.5,7),(.85,3.6),(1,1)],9,8.4,anim=an,i=i,x0=152,cy=38,stiff=.75)
    if an=='fight': r.amp=13
    D=R('#0d0a1e #1f1838 #3a2a5c #5f4488 #9170bd'); T=R('#0f8d8a #2ad6b8 #b0ffe0'); im=r.im
    r.fin([(24,-6),(126,-3)],[(28,-15),(60,-18),(100,-14),(140,-6)],lambda S,Q,x,y:np.where((Q>.85)[...,None],T[1],ramp(D,.75-.3*Q-.25*(((S*26)%1)<.35),x,y,.3)),3,scal=.25,nr=13)
    r.fin([(50,6),(126,3)],[(56,13),(90,14),(138,7)],lambda S,Q,x,y:ramp(D,.7-.3*Q-.25*(((S*20)%1)<.35),x,y,.3),3,scal=.25,nr=10)
    def c(u,v,q,d,x,y):
        l=lum(v)+scales(q,d,5,3)*.7; k=ramp(D,l,x,y,.4); k=np.where(((v>.4))[...,None],ramp(R('#4a3a70 #7d64a6 #bfa8dc'),1.15-v*.7,x,y),k); rr=np.hypot(((q-26)%14)-7,(d+.5)*1.2); s=(q>24)&(u<.94); k=np.where((s&(rr<3.6)&(rr>1.9))[...,None],T[1],k); return np.where((s&(rr<=1.2))[...,None],T[2],k)
    x,y=map(float,r.P(2,2))
    for j,(ex,ey) in enumerate(((30,-15),(36,-6),(38,4),(32,12),(24,18))):
        w=np.sin(r.ph+j*1.3); o=1.25 if r.op>.5 else 1; im.tube([(x-6,y-3+j*1.4),(x+ex*.4,y+ey*.75*o),(x+ex*.8,y+ey*o*.9+w*3),(x+ex,y+ey*.8+w*4)],lambda s:2.8*(1-s)+.6,lambda S,V,X,Y:np.where((V>.3)[...,None]&(((S*9)%1)<.45)[...,None],T[2],ramp(D,.8-.35*V-.2*S,X,Y,.3)))
    r.body(c); r.eye(13,-3,3.3,iris='#2ad6b8',ring='#07060f'); x,y=map(float,r.P(13,-3)); [im.dot(x,y+k,'#07060f') for k in range(-3,3)]; im.outline(tint='#05040f'); return im
def whale(an,i):
    r=Rig(300,150,196,[(0,4),(.015,14),(.06,25),(.2,37),(.4,38),(.72,18),(.92,7),(1,5)],[(0,5),(.015,12),(.06,23),(.2,35),(.42,33),(.72,16),(.92,7),(1,5)],7,3.2,anim=an,i=i,x0=276,cy=76,stiff=1.9)
    r.amp=min(r.amp,11); im=r.im
    N=R('#0b0d33 #161a56 #26307f #3f55ab #6f8ed6 #b3d0ff'); G=R('#7a3fb0 #d862b8 #ff9f8a #ffe08a #ffffff'); Be=R('#7f94cf #b5cdf2 #e8f4ff')
    fl=lambda S,T,x,y:np.where((T>.9)[...,None],hx('#b3d0ff'),ramp(N,.7-.3*T-.12*(((S*7)%1)<.2),x,y,.5))
    r.fin([(192,-5),(192,0)],[(204,-26),(226,-34),(236,-27),(214,-6)],lambda S,T,x,y:ramp(N,.4-.2*T,x,y),4); r.fin([(192,-1),(192,5)],[(214,0),(243,-8),(240,6),(208,18)],fl,5)
    r.fin([(128,-20),(148,-13)],[(146,-34),(156,-16)],fl,1)
    rg=np.random.default_rng(8); st=rg.random((95,2)); nb=vnoise(300,150,26,12,4)
    def c(u,v,q,d,x,y):
        l=.44-.2*v+.38*(v<-.9)+.12*(np.abs(v+.8)<.1)-.1*(v>.8); k=ramp(N,l,x,y,.8)
        n=nb[np.clip((d+70).astype(int),0,149),np.clip(q.astype(int),0,299)]; band=np.exp(-((v+.28-.35*np.sin(u*5+.6))/.24)**2)*np.clip((u-.06)/.2,0,1); z=band*(n*1.5); k=np.where((z>.4)[...,None],ramp(G,(z-.4)*1.05+.02,x,y,1.1),k)
        for a,b in st: 
            m=(np.abs(q-a*190)<.5)&(np.abs(d-(b*62-36))<.5)&(v<.3); k[m]=hx('#ffffff')
        be=(v>.4+1.9*np.clip(u-.36,0,1)**1.3); g=((d*1.0+q*.1)%5)<1.4; return np.where(be[...,None],ramp(Be,1.15-v*.75-.3*g,x,y,.3),k)
    r.body(c,mouth=(.2,.3,.22))
    for q in np.linspace(0,42,90): x,y=r.P(q,11+q*.05-6*np.sin(q/42*pi)*.4); r.op<.4 and im.dot(x,y,'#0b0d33')
    for a,b,s in ((60,-18,3),(96,-14,2),(118,-6,3),(80,-27,2),(150,-7,2),(36,-20,2)):
        x,y=map(float,r.P(a,b)); [im.dot(x+dx*k,y+dy*k,'#ffffff' if k<2 else '#ffe08a') for k in range(s) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))]
    r.fin([(56,17),(74,20)],[(76,52),(92,50),(98,42)],fl,5); r.eye(44,-1,3.6,iris='#ffe08a',ring='#0b0d33'); im.outline(tint='#070a26'); return im
FISH=dict(minnow=minnow,lotus=lotus,catfish=catfish,glass=glass,snake=snake,moon=moon,jade=jade,candy=candy,puffer=puffer,horse=horse,ray=ray,stone=stone,sail=sail,ink=ink,whale=whale)
if __name__=='__main__':
    import json; meta={}; only=sys.argv[1:]; tiles=[]
    try: meta=json.load(open('../public/assets/fish/fish.json'))
    except Exception: pass
    for k,f in FISH.items():
        if only and k not in only: continue
        rows=[[f(a,i) for i in range(n)] for a,n in(('swim',8),('bite',4),('fight',6))]; w,h=rows[0][0].w,rows[0][0].h
        sh=np.zeros((h*3,w*8,4),np.uint8)
        for y,rw in enumerate(rows):
            for x,im in enumerate(rw): sh[y*h:y*h+h,x*w:x*w+w]=im.rgba()
        Image.fromarray(sh).save(f'../public/assets/fish/{k}.png'); meta[k]=dict(w=w,h=h,swim=8,bite=4,fight=6); tiles.append((k,rows))
    json.dump(meta,open('../public/assets/fish/fish.json','w'),indent=0)
    S=3; W=1500; out=Image.new('RGBA',(W,2400),(58,120,150,255)); x=y=8; rh=0
    for k,rows in tiles:
        for im in (rows[0][1],rows[1][1],rows[2][2]):
            t=Image.fromarray(im.rgba()).resize((im.w*S,im.h*S),0)
            if x+t.width>W: x=8; y+=rh+6; rh=0
            out.paste(t,(x,y),t); x+=t.width+4; rh=max(rh,t.height)
    out.crop((0,0,W,min(2400,y+rh+8))).save('../prev/fish.png')
