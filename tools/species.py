import sys,json; from fish import *; from scene import vor,GR
RP=dict(green='#143d2e #24663a #439646 #86c953 #d4ee86',leaf='#1f4a2a #2f7a3a #56ad4a #93d65f #d2f29a',pink='#5e1740 #a32a5c #e2517a #ff8e9f #ffd3cb',red='#4a0f1c #8d1f2e #d23a3c #ff735a #ffc4a0',orange='#7a2a12 #c9541c #f58a34 #ffc065 #fff0ae',gold='#5e3a0c #a8701a #e6ab2e #ffd95e #fff6b8',yellow='#7c5a14 #c39422 #f0c845 #ffeb94 #fffbdc',teal='#0b4454 #14808a #35bfb0 #8eedcb #e2ffee',aqua='#0e4a6e #1b83a8 #45bcd6 #93e4ea #e4fffb',blue='#142a6e #2754b5 #4f8eea #96c8ff #e2f4ff',navy='#0b1233 #17265c #28408c #4a6cc0 #8fb2ec',violet='#331a5e #5f35a3 #9263d8 #c79bf4 #f1dcff',purple='#210f3a #44206a #7638a0 #b065d0 #e4aaf0',white='#7d8fae #b3c4d8 #dbe8ee #f6fbf9 #ffffff',silver='#33455c #5f7890 #93adbd #c9dbe0 #ffffff',grey='#20242f #3d4453 #636d7d #939daa #cdd5da',stone='#2a2630 #4c4753 #746d76 #a39c9f #d8d0ca',brown='#2c1a1c #54332b #835740 #b5835a #e6bd8a',tan='#5c4030 #92694a #c6986c #ebc99b #fff0cf',black='#07080f #14161f #262a36 #434a5a #7a8496',ice='#2b6f9e #58a8d0 #97d8ee #d3f5fb #ffffff',lava='#4a0d0a #a3240f #f0601a #ffb03a #fff2a0',bone='#5f5648 #998c73 #cdc1a0 #efe7cb #ffffff',lime='#33591a #5f9a22 #a0d43a #d9f77c #fbffd8',magenta='#4d0f52 #931f86 #db45ae #ff8fce #ffdcf2',abyss='#05060f #0c1024 #161d3d #26305e #465590',ghost='#5d7fa6 #93b5d2 #c5dfec #eafaff #ffffff',rust='#3a1c14 #6e3420 #a85a30 #d68d4e #f6cb8c',cyan='#04515e #0a96a0 #25dcd0 #8dffee #f0fffc')
RP={k:R(v) for k,v in RP.items()}
SH=dict(torp=([(0,.06),(.1,.55),(.35,1),(.7,.6),(1,.17)],)*2,disc=([(0,.1),(.12,.62),(.45,1),(.8,.58),(1,.2)],)*2,eel=([(0,.3),(.05,.8),(.2,1),(.6,.85),(1,.16)],)*2,rib=([(0,.4),(.04,.9),(.3,1),(.7,.7),(1,.08)],)*2,box=([(0,.22),(.015,.55),(.05,.85),(.25,1),(.72,.97),(.88,.5),(1,.24)],)*2,
 hump=([(0,.2),(.05,.85),(.16,1.25),(.4,1),(.75,.5),(1,.17)],[(0,.1),(.12,.6),(.4,.95),(.75,.5),(1,.17)]),flat=([(0,.25),(.1,.75),(.3,1),(.7,.5),(1,.2)],[(0,.3),(.1,.5),(.5,.5),(1,.2)]),tri=([(0,.06),(.45,1.25),(.6,1.2),(1,.2)],[(0,.06),(.45,.7),(1,.2)]),gulp=([(0,.25),(.015,.6),(.05,.9),(.2,1),(.34,.55),(.6,.35),(1,.06)],[(0,.3),(.015,.7),(.05,1.05),(.2,1.25),(.34,.6),(.6,.35),(1,.06)]),
 big=([(0,.22),(.015,.55),(.06,.92),(.25,1.05),(.5,.62),(1,.14)],[(0,.22),(.015,.58),(.06,.95),(.25,1.05),(.5,.6),(1,.14)]),arrow=([(0,.04),(.2,.3),(.45,.8),(.7,1),(.9,.55),(1,.22)],)*2,shark=([(0,.08),(.08,.5),(.3,1),(.6,.7),(.9,.24),(1,.2)],[(0,.1),(.05,.4),(.3,.85),(.6,.6),(.9,.2),(1,.18)]),drop=([(0,.22),(.015,.6),(.06,.95),(.2,1.05),(.45,.4),(.7,.2),(1,.08)],)*2)
def pat(name,C2,w=10):
    def f(k,u,v,q,d,x,y,l,im,ph):
        o=lambda m,r=C2,dl=0:np.where(m[...,None],ramp(r,l+dl,x,y,.35),k)
        if name=='bars': return o(((q%w)<w*.45)&(u>.18)&(np.abs(v)<.92))
        if name=='tiger': return o(((q+3*np.sin(d*.5))%w<w*.36)&(v<.45)&(u>.15))
        if name=='cake': return o((q+d*.25)%w<w*.5)
        if name=='lines': return o((np.abs(((v*3+4+.2*np.sin(q*.25))%1)-.5)<.2)&(u>.12))
        if name=='spots': r=np.floor((d+80)/w); return o((((q+(r%2)*w/2)%w-w/2)**2+((d+80)%w-w/2)**2<(w*.3)**2)&(u>.14)&(v<.6))
        if name=='rings': r=np.floor((d+80)/w); z=np.hypot((q+(r%2)*w/2)%w-w/2,(d+80)%w-w/2); return o((z<w*.42)&(z>w*.22)&(u>.16))
        if name=='net': e=scales(q,d,w,w*.7); return o((e<0)&(u>.13),dl=.12)
        if name=='weave': return o((np.floor(q/w)+np.floor((d+80)/w))%2==0)
        if name=='batik': z=np.sin(q*6.28/w+np.sin(d*4.4/w)*1.6)*np.cos(d*6.28/w+np.sin(q*3/w)); return o((z>.35)&(u>.12))
        if name=='cow': return o(vnoise(im.w,im.h,w,7,2)>.55)
        if name=='half': return o(v>.12+.12*np.sin(q*.35),dl=.18)
        if name=='mask': return o(u<.2)
        if name=='stars': 
            h=((np.floor(q).astype(int)*7385609)^(np.floor(d+99).astype(int)*1934966))%37; return np.where((h==3)[...,None],C2[-1],np.where((h==19)[...,None],C2[2],k))
        if name in('veins','plates'):
            r=np.random.default_rng(int(w*7)); n=max(10,int(q.max()/w*4)); p=r.random((n,2))*[[q.max()+1,2*np.abs(d).max()+2]]-[[0,np.abs(d).max()+1]]; D=np.sqrt((q[...,None]-p[:,0])**2+((d[...,None]-p[:,1])*1.15)**2); s=np.sort(D,-1); e=s[...,1]-s[...,0]; i=np.argmin(D,-1)
            k=np.clip(k*(.82+.36*((i*37%7)/7))[...,None],0,255); hot=ramp(C2,.45+.4*np.sin(ph+q*.12),x,y,.3); return np.where((e<1.3)[...,None],hot if name=='veins' else k*.5,k)
        if name=='bones':
            m=(np.abs(d)<1.1)|((((q+np.abs(d)*.5)%7)<1.7)&(np.abs(v)<.8)&(u>.24)&(u<.92)); return np.where(m[...,None],C2[-1] if w<20 else C2[3],k)
        if name=='gears':
            for a,b,r in((.32,0,.55),(.55,-.15,.4),(.72,.1,.3)):
                z=np.hypot(q-a*q.max(),d-b*np.abs(d).max()*.6); R_=r*np.abs(d).max()*.42; t=np.arctan2(d-b*np.abs(d).max()*.6,q-a*q.max())+ph*.25*(1 if a!=.55 else -1); k=np.where((z<R_+3*(np.sin(t*9)>0))[...,None],ramp(C2,.85-.45*(z/R_)-.3*((z<R_*.55)&(z>R_*.42))+.2*(z<R_*.2),x,y),k)
            return k
        if name=='galaxy': n=vnoise(im.w,im.h,18,5,4); b=np.exp(-((v+.1-.4*np.sin(u*6))/.35)**2)*n*1.6; return np.where((b>.5)[...,None],ramp(C2,(b-.5)*1.6,x,y,.8),k)
        if name=='grad': return np.where((B[y%4,x%4]<(u-.25)*1.5)[...,None],ramp(C2,l,x,y,.35),k)
        if name=='eyespot': z=np.hypot(q-q.max()*.72,d); return np.where((z<w*.3)[...,None],hx('#10121f'),np.where((z<w*.55)[...,None],C2[-1],k))
        return k
    return f
def lit(c): return lambda S,T,x,y:ramp(c,.55+.42*T-.15*(((S*7)%1)<.25),x,y,.3)
def mk(L,H,sh='torp',c='blue',b=None,f=None,tail='fork',dor='fin',pec='fin',anal=1,p=(),ex=(),eye_=None,amp=None,k=4.4,op=(.1,.15,.6),ts=1.,al=1.,sc=0,e2='#f3d35a',tint='#0b1030',stiff=1.5,lo=.0):
    C=RP[c]; Be=RP[b] if b else None; Fc=RP[f or c]; top,bot=SH[sh]; pats=[pat(n,RP[r],w) for n,r,w in p]; s=max(.55,L/62); amp=amp or 1.2+L*.022; S9=lambda P:[(u,max(.7,t*H)) for u,t in P]
    def draw(an,i):
        mx=int(L*.62+26+((90 if any(e[0]=='neck' for e in ex) else 40) if any(e[0] in('mam','nose','sword','neck') for e in ex) else 0)); W=int(L+mx*1.25); hh=int(H*2+L*(.95 if any(e[0]=='neck' for e in ex) else .62)+46); r=Rig(W,hh,L,S9(top),S9(bot),amp,k,anim=an,i=i,x0=W-int(mx*.55),stiff=stiff); im=r.im; t_=lambda q:float(r.t(np.clip(q/L,0,1))); b_=lambda q:float(r.b(np.clip(q/L,0,1))); T0=max(1.2,t_(L*.96)); h=H*ts; ry=rays(Fc,9,.85,.4); far=rays(Fc,7,.5,.2); w=lambda a=0:np.sin(r.ph+a)
        B=[(L-2,-T0),(L-2,T0)]; q=L
        # tail
        if tail=='fork': r.fin(B,[(q+h*1.05,-h*.95),(q+h*.5,0),(q+h*1.05,h*.95)],ry,1.5*s)
        if tail=='lunate': r.fin([(L-2,-T0),(L-2,0)],[(q+h*.8,-h*1.35),(q+h*.3,-h*.1)],ry,1.5*s); r.fin([(L-2,0),(L-2,T0)],[(q+h*.3,h*.1),(q+h*.75,h*1.2)],ry,1.5*s)
        if tail=='shark': r.fin([(L-3,-T0),(L-2,0)],[(q+h*1.15,-h*1.5),(q+h*.35,-h*.1)],ry,1.5*s); r.fin([(L-2,0),(L-3,T0)],[(q+h*.35,0),(q+h*.55,h*.7)],ry,1.5*s)
        if tail=='fan': r.fin(B,[(q+h*.7,-h),(q+h*1.15,-h*.45),(q+h*1.2,h*.45),(q+h*.7,h)],ry,1.6*s,scal=.1,nr=7)
        if tail=='round': r.fin(B,[(q+h*.35,-h*.7),(q+h*.85,-h*.4),(q+h*.95,0),(q+h*.85,h*.4),(q+h*.35,h*.7)],ry,1.4*s)
        if tail=='lyre': r.fin(B,[(q+h*2,-h*1.1),(q+h*.7,-h*.35),(q+h*.7,h*.35),(q+h*2,h*1.1)],ry,2.2*s)
        if tail=='veil': r.fin(B,[(q+h*.9,-h*1.7),(q+h*2,-h*.9),(q+h*2.2,h*.4),(q+h*1.4,h*1.8)],ry,4*s,scal=.16,nr=8)
        if tail=='trident': [r.fin([(L-2,a*T0*.5-1),(L-2,a*T0*.5+1)],[(q+h*1.3,a*h*1.1-2),(q+h*1.45,a*h*1.1),(q+h*1.3,a*h*1.1+2)],ry,1.8*s) for a in(-1,0,1)]
        if tail=='flame': r.fin(B,[(q+h*.8,-h*1.1),(q+h*1.7,-h*.5),(q+h*1.2,0),(q+h*1.9,h*.35),(q+h*.8,h)],lit(Fc),3*s,scal=.3,nr=5)
        if tail=='leaf': [r.fin([(L-2,-1),(L-2,1)],[(q+np.cos(a)*h*1.2+np.sin(a)*2,np.sin(a)*h*1.2-2),(q+np.cos(a)*h*1.6,np.sin(a)*h*1.6),(q+np.cos(a)*h*1.2-np.sin(a)*2,np.sin(a)*h*1.2+2)],ry,1.5*s) for a in(-1.1,-.5,0,.5,1.1)]
        if tail in('whip','bulb'): P=[r.P(L-3+h*z*.6,w(-z)*z*1.3) for z in range(6)]; im.tube([(float(a),float(b)) for a,b in P],lambda z:max(1.2,T0)*(1-z*.75),sw_(C)); tail=='bulb' and im.ell(*map(float,P[-1]),3.2*s,3*s,RP['cyan' if f is None else f],bias=.2)
        # dorsal / anal
        A=lambda a,e,k_=6:[(L*z,-t_(L*z)+1) for z in np.linspace(a,e,k_)]; V=lambda a,e,k_=5:[(L*z,b_(L*z)-1) for z in np.linspace(a,e,k_)]
        if dor=='fin': r.fin(A(.3,.58),[(L*.42,-t_(L*.42)-h*.75),(L*.62,-t_(L*.6)-h*.35)],ry,1*s)
        if dor=='shark': r.fin(A(.32,.55),[(L*.52,-t_(L*.5)-h*1.05),(L*.6,-t_(L*.55)-h*.25)],ry,.4*s)
        if dor=='long': r.fin(A(.2,.92,9),[(L*.24,-t_(L*.24)-h*.45),(L*.55,-t_(L*.55)-h*.5),(L*.96,-t_(L*.95)-h*.3)],rays(Fc,18,.85,.4),1.6*s,scal=.12,nr=12)
        if dor=='sail': r.fin(A(.16,.75,8),[(L*.2,-t_(L*.2)-h*1.5),(L*.42,-t_(L*.42)-h*1.9),(L*.68,-t_(L*.68)-h*1.3),(L*.82,-t_(L*.8)-h*.4)],rays(Fc,14,.35,.95),2.4*s,scal=.1,nr=12)
        if dor=='twin': r.fin(A(.24,.4),[(L*.32,-t_(L*.3)-h*.9),(L*.44,-t_(L*.42)-h*.35)],ry,1*s); r.fin(A(.55,.75),[(L*.66,-t_(L*.65)-h*.7),(L*.82,-t_(L*.8)-h*.4)],ry,1*s)
        if dor=='spikes':
            for z in np.linspace(.12,.82,max(5,int(L/11))): x,y=map(float,r.P(L*z,-t_(L*z)+1)); im.tube([(x,y),(x-3*s,y-h*(.55+.3*np.sin(z*9))-1)],lambda q_:1.9*s**.6*(1-q_)+.4,lit(Fc))
        if dor=='plume': [r.fin([(L*(.18+j*.05),-t_(L*.2)+1),(L*(.21+j*.05),-t_(L*.22)+1)],[(L*(.5+j*.16),-t_(L*.3)-h*(1.5-j*.25)),(L*(.6+j*.16),-t_(L*.3)-h*(1.1-j*.25))],ry,3*s) for j in(2,1,0)]
        if dor=='flame': r.fin(A(.14,.85,8),[(L*.2,-t_(L*.2)-h*.8),(L*.5,-t_(L*.5)-h*1.1),(L*.9,-t_(L*.85)-h*.7)],lit(Fc),3*s,scal=.45,nr=9)
        if dor=='leaf': x,y=map(float,r.P(L*.42,-t_(L*.42)+1)); im.tube([(x,y),(x-1,y-h*1.1)],lambda z:1.2*s,Fc[1]); im.patch([(x-h*1.5,y-h*1.05+w()),(x+h*1.5,y-h*1.05-w())],[(x-h*1.1,y-h*1.7),(x,y-h*2.1),(x+h*1.1,y-h*1.7)],rays(Fc,9,.8,.55))
        if anal==1: r.fin(V(.62,.82),[(L*.72,b_(L*.7)+h*.55),(L*.88,b_(L*.85)+h*.3)],ry,1*s)
        if anal==2: r.fin(V(.36,.92,8),[(L*.42,b_(L*.42)+h*.5),(L*.7,b_(L*.7)+h*.55),(L*.96,b_(L*.95)+h*.3)],rays(Fc,16,.85,.4),1.6*s,scal=.12,nr=10)
        if anal==3: r.fin(V(.45,.8),[(L*.62,b_(L*.6)+h*1.7),(L*1.02,b_(L*.8)+h*1.1)],ry,3.4*s,scal=.15,nr=6)
        for e in ex:
            n=e[0]; a=e[1] if len(e)>1 else None
            if n=='pecfar': r.fin([(L*.24,b_(L*.24)*.3),(L*.33,b_(L*.3)*.3)],[(L*.5,-H*1.5),(L*.62,-H*1.2)],far,4*s)
            if n=='wing2': r.fin([(L*.2,0),(L*.4,0)],[(L*.36,-h*2.6),(L*.6,-h*2.4),(L*.72,-h*1.3)],far,5*s,scal=.1,nr=7)
            if n=='antler': 
                for m in(-1,1): x,y=map(float,r.P(L*.1,-t_(L*.1)+2)); im.tube([(x,y),(x-4*s+m*3*s,y-10*s),(x-9*s+m*6*s,y-19*s)],lambda z:1.7*s*(1-z*.6),sw_(RP[a or 'bone'])); [im.tube([(x-(2+j*3)*s+m*(1.5+j*2)*s,y-(7+5*j)*s),(x+(3-j)*s+m*(1.5+j*2)*s,y-(12+5*j)*s)],lambda z:1.1*s*(1-z*.6),RP[a or 'bone'][3]) for j in(0,1)]
            if n=='hammer': x,y=map(float,r.P(L*.05,0)); im.ell(x+1*s,y,3.6*s,h*1.15,C); eye(im,x+2*s,y-h*.95,1.9*s,iris=e2); eye(im,x+2*s,y+h*.95,1.9*s,iris=e2)
        # body
        def col(u,v,q_,d,x,y):
            l=lum(v)+lo+(scales(q_,d,sc,sc*.72) if sc else 0)+gill(u,v,.2 if L<150 else .17)*.8; k_=ramp(C,l,x,y,.4)
            for f_ in pats: k_=f_(k_,u,v,q_,d,x,y,l,im,r.ph)
            if Be is not None: k_=np.where((v>.42+.5*np.clip(u-.55,0,1))[...,None],ramp(Be,1.2-v*.62,x,y,.35),k_)
            return k_
        r.body(col,a=al,mouth=op)
        teeth=any(e[0]=='teeth' for e in ex)
        if teeth:
            n=int(op[0]*L/3)
            for j in range(1,max(3,n)):
                q_=j*3.; vc=op[1]+q_/L*.5; hh_=b_(q_) if vc>0 else t_(q_); yy=vc*hh_; g=r.op*op[2]*hh_*(1-q_/L/op[0]); 
                for o in(-1,1):
                    for z in range(1+int(s>1.3)): x,y=r.P(q_,yy+o*g-o*z); im.dot(x,y,'#ffffff')
        # pectoral
        if pec=='fin': r.fin([(L*.24,b_(L*.24)*.25),(L*.27,b_(L*.25)*.65)],[(L*.42,b_(L*.3)*.3),(L*.43,b_(L*.3)*1.1)],ry,2.4*s)
        if pec=='big': r.fin([(L*.24,b_(L*.25)*.3),(L*.31,b_(L*.3)*.7)],[(L*.46,b_(L*.3)+h*.9),(L*.62,b_(L*.4)+h*.55)],ry,3.4*s,scal=.12,nr=6)
        if pec=='wing': r.fin([(L*.2,1),(L*.4,2)],[(L*.4,h*2.5),(L*.62,h*2.2),(L*.74,h*1.2)],ry,5*s,scal=.1,nr=8)
        if pec=='thread': [im.tube([r.P(L*.24,b_(L*.24)*.6),r.P(L*.42,b_(L*.4)+h*.6+w(j)*2),r.P(L*.7,b_(L*.4)+h*(1+j*.3)+w(j-1)*4)],lambda z:.9*s*(1-z*.6),Fc[3]) for j in(0,1)]
        if pec=='legs': [im.tube([r.P(L*a,b_(L*a)-2),r.P(L*a+4,b_(L*a)+h*.7),r.P(L*a-2,b_(L*a)+h*1.5+w(j)*1.5)],lambda z:1.8*s*(1-z*.5),sw_(Fc)) for j,a in enumerate((.26,.36,.62))]
        if pec=='lobe': [ (im.tube([r.P(L*a,b_(L*a)*.7),r.P(L*a+7*s,b_(L*a)+h*.35)],lambda z:min(3*s,H*.22+1),sw_(C)),r.fin([(L*a+4*s,b_(L*a)+h*.2),(L*a+9*s,b_(L*a)+h*.2)],[(L*a+7*s,b_(L*a)+h*.95),(L*a+17*s,b_(L*a)+h*.7)],ry,2*s)) for a in(.27,.56)]
        # extras in front
        for e in ex:
            n=e[0]; c2=RP[e[1]] if len(e)>1 and isinstance(e[1],str) else Fc; z_=e[2] if len(e)>2 else 1.; x0,y0=map(float,r.P(1,op[1]*H*.4)); S7=s*z_
            if n=='sword': im.tube([(x0-2,y0),(x0+16*S7,y0-1*S7),(x0+34*S7,y0-3*S7)],lambda z:2.6*s*(1-z)+.5,sw_(c2))
            if n=='saw': im.tube([(x0-2,y0),(x0+30*S7,y0-1)],lambda z:2.8*s*(1-z*.4),sw_(c2)); [im.tube([(x0+(3+j*4)*S7,y0+o*2*s),(x0+(4+j*4)*S7,y0+o*5*s)],lambda z:1.1*s*(1-z)+.3,'#ffffff') for j in range(7) for o in(-1,1)]
            if n=='horn': x,y=map(float,r.P(L*.07,-t_(L*.07)+2)); im.tube([(x,y),(x+15*S7,y-7*S7),(x+32*S7,y-13*S7)],lambda z:2.6*s*(1-z)+.5,lambda S,V_,X,Y:ramp(c2,.75-.3*V_-.3*(((S*10+V_*.4)%1)<.35),X,Y,.2))
            if n=='horns': [im.tube([(lambda a:(float(a[0]),float(a[1])))(r.P(L*(.1+j*.05),-t_(L*.1)+2)),(lambda a:(float(a[0])-6*S7,float(a[1])-9*S7))(r.P(L*(.1+j*.05),-t_(L*.1))),(lambda a:(float(a[0])+1*S7,float(a[1])-17*S7))(r.P(L*(.1+j*.05),-t_(L*.1)))],lambda z:2.8*s*(1-z)+.5,sw_(c2)) for j in(1,0)]
            if n=='nose': im.tube([(x0-6*s,y0-H*.35),(x0+8*S7,y0-H*.42),(x0+24*S7,y0-H*.3)],lambda z:3.6*s*(1-z*.8),sw_(c2))
            if n=='beak': im.poly([(x0-5*s,y0-4*s),(x0+4*S7,y0+1*s),(x0-4*s,y0+5*s)],lambda X,Y:ramp(c2,.8-(Y-y0)*.05,X,Y))
            if n=='whisk': [im.tube([(x0-2*s-j*2*s,y0+1*s),(x0+(6-j*3)*S7,y0+(5+j*3)*s+w(j)*1.4),(x0+(10-j*5)*S7,y0+(12+j*4)*s+w(1+j)*2.4)],lambda z:1.2*s**.7*(1-z*.6),c2[3-j%2]) for j in range(3)]
            if n=='tusk': [im.tube([(x0-(5+j*4)*s,y0+2*s),(x0-(1+j*4)*s,y0+10*S7),(x0+(5-j*4)*s,y0+15*S7)],lambda z:2.3*s*(1-z*.8),sw_(RP['bone'])) for j in(1,0)]
            if n=='mam': [im.tube([(x0-(4+j*5)*s,y0+2*s),(x0+(4-j*5)*s,y0+13*S7),(x0+(16-j*5)*S7,y0+12*S7),(x0+(23-j*5)*S7,y0+1*S7)],lambda z:2.8*s*(1-z*.85),sw_(RP['bone'])) for j in(1,0)]
            if n=='lure': x,y=map(float,r.P(L*.12,-t_(L*.12)+1)); lx,ly=x+18*S7,y-7*S7+w()*2; im.tube([(x,y),(x+4*S7,y-13*S7),(x+13*S7,y-15*S7),(lx,ly-3*s)],lambda z:1.2*s**.7,sw_(C)); im.ell(lx,ly,3.8*S7**.8+1,3.8*S7**.8+1,c2,bias=.25)
            if n=='crown': S0=s; s_=min(s,H/11); x,y=map(float,r.P(L*.12,-t_(L*.12)+1)); [im.poly([(x+(o-3)*s_*z_,y+2*s_),(x+o*s_*z_*1.3,y-h_*s_*z_),(x+(o+3)*s_*z_,y+2*s_)],c2[2+(o==0)]) for o,h_ in((-6,7),(6,7),(0,11))]; im.ell(x,y-3*s_*z_,1.3*s_,1.3*s_,hx('#ff5a7a'))
            if n=='mane': [im.tube([r.P(L*(.12+.022*j),-t_(L*.15)*np.cos(j*.33)),r.P(L*(.24+.03*j),-t_(L*.2)*1.3*np.cos(j*.33)-3),r.P(L*(.36+.02*j),-t_(L*.2)*1.5*np.cos(j*.33)+w(j)*3)],lambda z:min(2.2*s,H*.13)*(1-z)+.5,sw_(c2,.4+.15*(j%3))) for j in range(10)]
            if n=='fur':
                for j in range(int(L*1.5)):
                    a=(j*.618%1)*.74+.1; v_=((j*.381)%1)*1.9-.9; hh_=t_(L*a) if v_<0 else b_(L*a); x,y=map(float,r.P(L*a,v_*hh_)); im.tube([(x,y),(x-3*s,y+5*s)],lambda z:.9*s**.6*(1-z*.5),c2[int(np.clip(2.6-v_*1.5+(j%3-1)*.7,0,4))])
                for j in range(int(L/5)): a=.12+.7*j/(L/5); x,y=map(float,r.P(L*a,b_(L*a)-2)); im.tube([(x,y),(x-2*s+w(j)*1.5,y+(6+4*(j%3))*s)],lambda z:1.7*s*(1-z)+.4,c2[1+j%3])
            if n=='orcap': x,y=map(float,r.P(L*.19,-H*.3)); im.ell(x,y,L*.055,H*.13,RP['white'][2:]); x,y=map(float,r.P(L*.55,-t_(L*.55)*.72)); im.ell(x,y,L*.09,H*.1,RP['silver'][1:4])
            if n=='leafs': [im.patch([(lambda g:(float(g[0]),float(g[1])))(r.P(L*a,o*(t_(L*a) if o<0 else b_(L*a))-o)) for a in(z,z+.03)],[(lambda g:(float(g[0]),float(g[1])))(r.P(L*(z+.05+d_),o*((t_(L*z) if o<0 else b_(L*z))+h*(1+.4*np.sin(z*20)))+w(z*9)*2)) for d_ in(0,.1)],lit(c2)) for z in(.16,.32,.5,.68,.86) for o in(-1,1)]
            if n=='ice': [im.poly([(lambda g:(float(g[0])+3*s,float(g[1])+2))(r.P(L*z,-t_(L*z))),(lambda g:(float(g[0])-5*s,float(g[1])-h*(1.1-abs(z-.4))))(r.P(L*z,-t_(L*z))),(lambda g:(float(g[0])-3*s,float(g[1])+2))(r.P(L*z,-t_(L*z)))],c2[2+j%3]) for j,z in enumerate(np.linspace(.18,.8,max(5,int(L/16))))]
            if n=='belt': [im.dot(*r.P(L*z,b_(L*z)*.62),c2[-1]) or (s>1 and im.dot(*r.P(L*z+1,b_(L*z)*.62),c2[-1])) for z in np.linspace(.14,.92,max(8,int(L/8)))]
            if n=='dome': x,y=map(float,r.P(L*.14,-t_(L*.14)*.45)); im.ell(x,y,L*.15,H*.85,hx('#bff4ff'),a=.45); im.ell(x-2,y+2,3.2*s,3.6*s,RP['lime']); im.ell(x-2,y+1,1.7*s,1.6*s,hx('#10121f')); im.dot(x+5*s,y-5*s,'#ffffff'); im.dot(x+4*s,y-6*s,'#ffffff')
            if n=='neck': g=s*.5; x,y=map(float,r.P(8*g,-H*.3)); W_=w()*3*g; im.tube([(x-16*g,y+10*g),(x+10*g,y+2*g),(x+26*g,y-16*g+W_*.5),(x+34*g,y-38*g+W_),(x+50*g,y-46*g+W_)],lambda z:np.interp(z,[0,.3,1],[13*g,8*g,5*g]),sw_(C)); hx1,hy1=x+55*g,y-46*g+W_; im.ell(hx1,hy1,10*g,7*g,C); im.tube([(hx1+2*g,hy1),(hx1+18*g,hy1+4*g)],lambda z:5.5*g*(1-z*.5),sw_(C)); r.op>.3 and im.tube([(hx1+4*g,hy1+7*g),(hx1+17*g,hy1+11*g)],lambda z:2.5*g*(1-z*.5),C[1]); eye(im,hx1+1*g,hy1-2*g,2.8*g,iris='#ff735a'); [im.dot(hx1+(8+3*j)*g,hy1+7*g,'#ffffff') for j in range(4)]
            if n=='pals': x,y=map(float,r.P(L*.45,-t_(L*.45)))
            if n=='maskf': x,y=map(float,r.P(L*.07,-H*.1)); im.ell(x,y,L*.07+3,H*.95,c2,bias=.15); [im.ell(x+o,y-H*.15,1.8*s,2.4*s,hx('#0a0810')) for o in(-3.4*s,2.4*s)]
            if n=='tri3': x,y=map(float,r.P(L*.1,-t_(L*.1)+1)); im.tube([(x-8*s,y+4*s),(x+30*S7,y-16*S7)],lambda z:1.4*s,sw_(c2)); [im.tube([(x+22*S7,y-12*S7),(x+(26+o)*S7,y-(16+o*.6)*S7-o*2),(x+(40+o*2)*S7,y-(21+o*2)*S7)],lambda z:1.3*s*(1-z*.6),c2[3]) for o in(-4,0,4)]
        if eye_ is not None and eye_[0]>0: r.eye(L*eye_[1],-H*eye_[2],eye_[0],iris=e2)
        im.outline(tint=tint,a=1. if al==1 else .75,thr=.2); return im
    return draw
def sw_(r,lo=.6,hi=.05): return lambda S,V,x,y:ramp(r,lo+hi*S-.3*V,x,y,.35)
def ph_(an,i): n={'swim':8,'bite':4,'fight':6}[an]; return i/n*2*pi,(an=='bite' and i in(1,2)),(1.7 if an=='fight' else 1)
def squid(L,R_,c,f,arm=8,web=0,ears=0,e2='#ffd75a',spots=None,mantle=.5,tl=1.):
    C,Fc=RP[c],RP[f]; Sp=RP[spots] if spots else None
    def d(an,i):
        p,op,A=ph_(an,i); W,H=int(L*1.35)+20,int(R_*5+L*.45)+20; im=Img(W,H); s=max(.7,L/70); cy=H/2+np.sin(p)*1.5*s; xh=W-10-L*(1-mantle)*tl; pulse=1+.08*np.sin(p); hx0=xh-L*mantle          # head joint xh, mantle to the left
        im.patch([(hx0+4,cy-2),(hx0+L*.2,cy-R_*.6)],[(hx0-L*.05,cy-R_*1.4+np.sin(p)*2*s),(hx0+L*.24,cy-R_*1.7-np.sin(p)*3*s)],rays(Fc,6),scal=.1,nr=6); im.patch([(hx0+4,cy+2),(hx0+L*.2,cy+R_*.6)],[(hx0-L*.05,cy+R_*1.4-np.sin(p)*2*s),(hx0+L*.24,cy+R_*1.7+np.sin(p)*3*s)],rays(Fc,6),scal=.1,nr=6)
        ends=[]
        for j in range(arm):
            a=(j-(arm-1)/2)/(arm/2)*(.62 if not op else 1.05); l=L*(1-mantle)*(.95-.12*(j%3))*tl; w=np.sin(p+j*1.1)*R_*.35*A; P=[(xh-2,cy+a*R_*.8),(xh+l*.35,cy+a*R_*1.7+w*.3),(xh+l*.7,cy+a*R_*2.1+w),(xh+l,cy+a*R_*1.7-w*.8)]; ends.append(P)
        if web: im.patch([(xh-2,cy-R_*.8),(xh-2,cy+R_*.8)],[(e[2][0]*.7+e[1][0]*.3,e[2][1]*.7+e[1][1]*.3) for e in ends],rays(Fc,arm*2,.45,.2),scal=.12,nr=arm)
        for j,P in enumerate(ends): im.tube(P,lambda z:max(1,R_*.17)*(1-z*.75)+.4,lambda S,V,x,y:np.where((V>.25)[...,None]&(((S*L/9)%1)<.4)[...,None],Fc[-1],ramp(C,.75-.35*V-.15*S,x,y,.3)))
        def mc(S,V,x,y):
            k=ramp(C,.6-.36*V+.12*(V<-.7),x,y,.5)
            if Sp is not None: z=np.hypot(((x-hx0)%11)-5.5,((y-cy+50+((x-hx0)//11%2)*5)%11)-5.5); k=np.where((z<2.6)[...,None],ramp(Sp,.7,x,y),k)
            return k
        im.tube([(hx0,cy),(hx0+L*mantle*.5,cy),(xh,cy)],lambda z:np.interp(z,[0,.12,.45,.85,1],[1,R_*.5,R_*pulse,R_*.92,R_*.72]),mc); 
        if ears: [im.patch([(xh-L*.22,cy+o*R_*.6),(xh-L*.1,cy+o*R_*.6)],[(xh-L*.34,cy+o*R_*(1.8+.5*np.sin(p))),(xh-L*.14,cy+o*R_*(2.1+.5*np.sin(p)))],rays(Fc,5),scal=.1,nr=3) for o in(-1,1)]
        im.ell(xh-1,cy,R_*.75,R_*.85,C); eye(im,xh-1,cy-R_*.1,max(2,R_*.34),iris=e2); im.outline(); return im
    return d
def jelly(R_,H_,c,f,n=7,crown=0,frill=1):
    C,Fc=RP[c],RP[f]
    def d(an,i):
        p,op,A=ph_(an,i); W,H=int(R_*2.9)+14,int(R_*1.5+H_)+20; im=Img(W,H); cx=W/2; q=.12*np.sin(p)*A; rx,ry=R_*(1+q),R_*.95*(1-q); cy=ry+8
        for j in range(n): x=cx+(j-(n-1)/2)*rx*1.7/n; im.tube([(x,cy)]+[(x+np.sin(p+j*.9-z*2.2)*R_*.16*z*A,cy+H_*z*(.75+.25*((j*3)%4)/3)) for z in(.3,.6,1)],lambda z:1.5*(1-z*.6)+R_*.02,lambda S,V,x_,y:ramp(Fc,.85-.45*S,x_,y,.3),a=.85)
        if frill:
            for j in range(3): x=cx+(j-1)*rx*.45; im.tube([(x,cy-2)]+[(x+np.sin(p*1+z*5+j)*R_*.18,cy+H_*.62*z) for z in(.25,.5,.75,1)],lambda z:R_*.17*(1-z)+1,lambda S,V,x_,y:ramp(C,.9-.35*S-.3*(((S*9+V)%1)<.35),x_,y,.4),a=.8)
        x,y=im.grid(); u=(x+.5-cx)/rx; v=(y+.5-cy)/ry; m=(u*u+v*v<1)&(v<.12+.1*np.cos(u*14)); l=.35+.55*np.sqrt(np.clip(1-u*u-v*v,0,1))-.25*v-.12*(np.abs(np.sin(np.arctan2(u,1.2-v)*7))<.2); im.fill(m,ramp(C,l,x,y,.5),.86); g=((u/.5)**2+((v+.38)/.4)**2<1)&(np.abs(np.sin(np.arctan2(v+.38,u)*2+.6))>.45); im.fill(g,ramp(Fc,.85,x,y),.8)
        im.dot(cx-rx*.45,cy-ry*.62,'#ffffff'); im.dot(cx-rx*.4,cy-ry*.67,'#ffffff')
        if crown: [im.tube([(cx+np.sin(a)*rx*.75,cy-np.cos(a)*ry*.75),(cx+np.sin(a)*rx*1.3,cy-np.cos(a)*ry*1.3)],lambda z:2.2*(1-z)+.4,lit(Fc)) for a in np.linspace(-1.2,1.2,crown)]
        [im.ell(cx+o*rx*.3,cy-ry*.05,1.6+R_*.03,2+R_*.03,hx('#10121f')) for o in(-1,1)]; im.outline(a=.8); return im
    return d
def turtle(L,c,s1,s2,top=None,f=None,e2='#fff0a0',spike=0):
    C,S1,S2=RP[c],RP[s1],RP[s2]
    def d(an,i):
        p,op,A=ph_(an,i); W,H=int(L*1.7)+16,int(L*1.35)+16; im=Img(W,H); s=L/60; cx,cy=W*.46,H*.6+np.sin(p)*1.5*s; w=np.sin(p)*A
        def fl(x,y,dx,dy,r): im.patch([(x-r,y),(x+r,y)],[(x+dx-r*.9,y+dy),(x+dx+r*.2,y+dy*1.15)],lambda S,T,a,b:np.where((((np.floor(a/4)+np.floor(b/4))%2)<1)[...,None],ramp(C,.7-.3*T,a,b),ramp(C,.5-.25*T,a,b)))
        fl(cx+L*.24,cy-2,-L*.14,-L*.3-w*L*.12,L*.08); fl(cx-L*.34,cy+3,-L*.2,L*.12+w*3,L*.05)
        im.tube([(cx+L*.36,cy),(cx+L*.55,cy-L*.06),(cx+L*.66,cy-L*.07)],lambda z:L*np.interp(z,[0,.6,1],[.075,.1,.085]),sw_(C)); im.ell(cx+L*.68,cy-L*.075,L*.105,L*.095,C); op and im.poly([(cx+L*.7,cy-L*.03),(cx+L*.8,cy-L*.05),(cx+L*.78,cy+L*.02)],'#3a1020'); eye(im,cx+L*.71,cy-L*.1,max(1.5,L*.026),iris=e2)
        x,y=im.grid(); u=(x+.5-cx)/(L*.46); v=(y+.5-cy)/(L*.33); m=(u*u+v*v<1)&(v<.3); val,e,dx,dy=vor(W,H,L*.17,L*.15,3); im.fill(m,ramp(S1,.72-.5*(v+.5)+(val-.5)*.25-.12*dx,x,y,.45)); im.fill(m&(e<.16),ramp(S2,.75-.4*v,x,y)); im.fill((u*u*.92+((v-.3)/.16)**2<1),ramp(S2,.8-.2*u,x,y,.4))
        fl(cx+L*.2,cy+L*.1,-L*.22,L*.32+w*L*.16,L*.1); fl(cx-L*.26,cy+L*.1,-L*.18,L*.14-w*3,L*.055)
        if spike: [im.poly([(cx+z*L-3*s,cy-L*.32*np.sqrt(max(0,1-(z/.46)**2))+3),(cx+z*L-2*s,cy-L*.32*np.sqrt(max(0,1-(z/.46)**2))-7*s),(cx+z*L+3*s,cy-L*.32*np.sqrt(max(0,1-(z/.46)**2))+3)],RP[f or s2][3]) for z in(-.3,-.15,0,.15,.3)]
        if top: top(im,cx,cy-L*.31,s,p)
        im.outline(); return im
    return d
def nautilus(R_,c1,c2,arm='pink',glow=0):
    A1,A2,Ar=RP[c1],RP[c2],RP[arm]
    def d(an,i):
        p,op,A=ph_(an,i); W=int(R_*3.6)+12; H=int(R_*2.5)+14; im=Img(W,H); cx,cy=R_*1.2+6,H/2+np.sin(p)*1.5; x,y=im.grid()
        for j in range(9): a=(j-4)*.17*(1.5 if op else 1); l=R_*(1.25-.1*(j%3)); im.tube([(cx+R_*.75,cy+R_*.35+j*R_*.05-R_*.2),(cx+R_*.8+l*.5,cy+R_*.3+a*l*.7+np.sin(p+j)*2),(cx+R_*.8+l,cy+R_*.3+a*l+np.sin(p+j-1)*4)],lambda z:R_*.08*(1-z*.7)+.4,sw_(Ar))
        dx,dy=x+.5-cx,y+.5-cy; r=np.hypot(dx,dy)/R_; a=np.arctan2(dy,dx); sp=(np.log(np.maximum(r,.03))/.19-a/(2*pi)*1.0)%1; m=r<1+.06*np.cos(a); l=.75-.35*(dy/R_)-.2*(dx/R_)*.3-.35*(sp<.16); k=ramp(A1,l,x,y,.45); band=(np.sin(a*9+r*5)>.25)&(r>.38); k=np.where(band[...,None],ramp(A2,l,x,y,.4),k); im.fill(m,k); im.ell(cx+R_*.8,cy+R_*.25,R_*.36,R_*.42,Ar); eye(im,cx+R_*.86,cy+R_*.12,R_*.15+1,iris='#ffe58a'); im.outline(); return im
    return d
def crab(L,c,f,leg=1.,iso=0):
    C,Fc=RP[c],RP[f]
    def d(an,i):
        p,op,A=ph_(an,i); W,H=int(L*2.3)+10,int(L*1.35)+12; im=Img(W,H); cx,cy=W/2,H*.52+np.sin(p); s=L/50
        if iso:
            for j in range(7): x=cx-L*.55+j*L*.17; im.tube([(x,cy+L*.1),(x-L*.05+np.sin(p+j)*3,cy+L*.34),(x+np.sin(p+j)*5,cy+L*.5)],lambda z:1.6*s*(1-z*.5),Fc[2])
            for j in range(9): a=j/8; hh=L*.34*np.sin(.35+a*2.35); im.ell(cx-L*.72+a*L*1.3,cy-L*.02,L*.13,hh,C,light=(-.9,-.6)); 
            [im.tube([(cx+L*.62,cy-L*.08*o),(cx+L*.85,cy-L*.2*o+np.sin(p)*2),(cx+L*1.05,cy-L*.12*o+np.sin(p+1)*4)],lambda z:1.3*s*(1-z*.6),Fc[3]) for o in(1,-1)]; im.patch([(cx-L*.74,cy-6*s),(cx-L*.74,cy+6*s)],[(cx-L*1.0,cy-14*s),(cx-L*1.0,cy+14*s)],rays(Fc,5)); eye(im,cx+L*.6,cy-L*.06,3*s,iris='#ff6b5a')
        else:
            for o in(-1,1):
                for j in range(4): a=.2+j*.33; im.tube([(cx+o*L*.3,cy),(cx+o*L*(.65+.05*j)*leg,cy-L*(.32-.12*j)+np.sin(p+j*1.5)*2),(cx+o*L*(.95-.07*j)*leg,cy+L*(.2+.1*j)+np.sin(p+j*1.5)*3)],lambda z:2.3*s*(1-z*.6),sw_(Fc))
                cl=.35 if op else .12; X,Y=cx+o*L*.62,cy-L*.42+np.sin(p+o)*2; im.tube([(cx+o*L*.3,cy-3),(cx+o*L*.55,cy-L*.12),(X,Y+4)],lambda z:3*s,sw_(C)); im.ell(X,Y,7*s,5.5*s,C); [im.tube([(X,Y),(X+o*4*s*q,Y-9*s),(X+o*(2+cl*22*q)*s,Y-15*s)],lambda z:2.6*s*(1-z*.7),sw_(C)) for q in(-1,1)]
            im.ell(cx,cy,L*.42,L*.27,C,bias=.05); x,y=im.grid(); im.fill((np.hypot((x-cx)/(L*.42),(y-cy)/(L*.27))<.8)&(vnoise(W,H,5*s,4,2)>.62),Fc[3]); [ (im.tube([(cx+o*L*.13,cy-L*.2),(cx+o*L*.15,cy-L*.36)],lambda z:1.3*s,C[2]),im.ell(cx+o*L*.15,cy-L*.38,2.8*s,2.8*s,hx('#10121f')),im.dot(cx+o*L*.15-1,cy-L*.4,'#ffffff')) for o in(-1,1)]
        im.outline(); return im
    return d
def rayf(S_,c,spot,tail='#ffe58a',edge='#9fd8ff',horn=1,e2='#ffe58a',veins=None):
    D=RP[c]; Sp=RP[spot]; Ve=RP[veins] if veins else None
    def d(an,i):
        p,op,A=ph_(an,i); z=S_; im=Img(int(142*z),int(128*z)); f=np.sin(p); cx,cy=77*z,63*z-np.sin(p+.6)*2; A=A*9*z
        def st(base):
            def g(S,T,x,y):
                l=base+.16*(1-S)-.16*T-.1*(np.abs(((S*5)%1)-.5)>.4)*(T>.15); k=ramp(D,l,x,y,.5); xi,yi=np.asarray(x).astype(int),np.asarray(y).astype(int); 
                if Ve is not None: k=np.where((np.abs(np.sin(S*9+T*5+np.sin(T*11)))<.13)[...,None],ramp(Ve,.55+.4*np.sin(p+T*6),x,y,.3),k)
                h=((xi*7385609)^(yi*1934966))%53; k=np.where(((h==3)&(T<.92))[...,None],Sp[-1],k); return np.where(((S<.06)|(T>.95))[...,None],hx(edge),k)
            return g
        w=lambda s:(lambda X,Y,S,T:(X-4*z*np.cos(p)*T**2,Y+s*A*f*T**1.7)); q=lambda P:[(cx+a*z,cy+b*z) for a,b in P]
        im.patch(q([(19,-4),(4,-7),(-14,-6),(-28,-1)]),q([(-4,-41),(-9,-43),(-13,-41),(-15,-38)]),st(.4),w(-1)); x0,y0=cx-26*z,cy+1; im.tube([(x0,y0),(x0-18*z,y0+np.sin(p)*3),(x0-38*z,y0+np.sin(p-1)*7)],lambda s:(2.6*(1-s)+.5)*z,sw_(D)); ty=y0+np.sin(p-1)*7; im.ell(x0-38*z,ty,4*z,4*z,hx(tail))
        im.ell(cx-3*z,cy,29*z,9.5*z,D,bias=.05)
        if horn: [im.tube([(cx+21*z,cy+3*s*z),(cx+30*z,cy+5*s*z),(cx+37*z,cy+((3 if not op else 7)*s+1)*z)],lambda t:(3-1.2*t)*z,sw_(D)) for s in(-1,1)]
        im.patch(q([(20,3),(4,5),(-14,5),(-28,2)]),q([(-6,43),(-11,46),(-15,44),(-18,41)]),st(.62),w(1)); [im.tube([(cx+(13-k*4)*z,cy-5*z),(cx+(10-k*4)*z,cy)],lambda s:.6*z,D[0]) for k in range(4)]; eye(im,cx+20*z,cy-4*z,2.4*z,iris=e2); im.outline(); return im
    return d
def island(im,x,y,s,p):
    im.ell(x,y+2*s,17*s,6*s,RP['tan']); im.ell(x,y,14*s,5*s,RP['green'])
    for a,h,l in((-4,17,-5),(5,22,6)):
        im.tube([(x+a*s,y),(x+(a+l*.4)*s,y-h*.6*s),(x+(a+l)*s,y-h*s)],lambda z:1.6*s*(1-z*.4),RP['brown'][3]); [im.tube([(x+(a+l)*s,y-h*s),(x+(a+l)*s+np.cos(t)*6*s,y-h*s+np.sin(t)*4*s-2*s),(x+(a+l)*s+np.cos(t)*10*s,y-h*s+np.sin(t)*5*s+4*s)],lambda z:1.5*s*np.sin(np.clip(z*2.6+.5,0,3.1)),sw_(RP['green'],.75)) for t in(-2.8,-2.1,-1.5,-.9,-.3)]
def castle(im,x,y,s,p):
    St=RP['stone']
    for a,h,w in((-13,14,5),(13,16,5),(0,24,8)): im.poly([(x+(a-w)*s,y+4*s),(x+(a-w)*s,y-h*s),(x+(a+w)*s,y-h*s),(x+(a+w)*s,y+4*s)],lambda X,Y:ramp(St,.75-(X-x-a*s)*.03/s-.2*((Y%5)<1),X,Y)); [im.poly([(x+(a+o)*s-1.4*s,y-h*s),(x+(a+o)*s-1.4*s,y-(h+3)*s),(x+(a+o)*s+1.4*s,y-(h+3)*s),(x+(a+o)*s+1.4*s,y-h*s)],St[3]) for o in(-w+1.5,0,w-1.5)]; im.ell(x+a*s,y-(h-6)*s,1.6*s,2.4*s,hx('#7affd9'))
T=('teeth',)
SP=dict(
# --- บึง
tadpole=mk(24,10,'big','grey','white',tail='whip',dor='long',pec=0,anal=0,eye_=(2.6,.2,.25),ts=.5,amp=2.4),
rice=mk(26,5.5,'arrow','gold','yellow',tail='fork',p=[('lines','brown',5)],eye_=(1.8,.16,.1),ts=1.1),
loach=mk(56,6,'eel','tan','bone',f='brown',tail='round',dor='fin',p=[('weave','brown',5)],ex=[('whisk','tan',.6)],eye_=(1.7,.09,.35),amp=4,k=6),
umbrella=mk(34,11,'disc','brown','tan',f='leaf',tail='round',dor='leaf',p=[('spots','lime',9)],eye_=(2.7,.22,.2),ts=.85),
silk=mk(38,14,'disc','silver','ice',f='orange',tail='fan',dor='long',anal=2,pec='thread',p=[('tiger','aqua',9)],eye_=(2.8,.2,.15),ts=.75,e2='#ff8a4a'),
betta=mk(38,8,'torp','red',f='violet',tail='veil',dor='plume',anal=3,p=[('grad','violet',9)],eye_=(2.2,.13,.2),ts=1.35,sc=4,e2='#7ff0d8'),
softshell=turtle(40,'leaf','brown','tan'),
firefly=mk(36,7,'torp','navy','abyss',f='lime',tail='bulb',dor='fin',ex=[('belt','lime')],eye_=(2.6,.15,.15),ts=1,e2='#d9f77c'),
dew=mk(46,10,'tri','ice','white',f='ice',tail='fork',dor=0,ex=[('ice','ice')],p=[('net','white',6)],eye_=(2.5,.17,.1),e2='#4f8eea'),
maple=mk(42,11,'disc','orange','yellow',f='red',tail='leaf',dor='spikes',p=[('veins','red',9)],eye_=(2.6,.18,.15),ts=1.05),
sakura=mk(84,16,'torp','white','pink',f='pink',tail='veil',dor='fin',pec='big',p=[('cow','pink',15),('net','white',7)],ex=[('whisk','pink',.6)],eye_=(2.8,.1,.2),ts=.85,e2='#ffd3cb'),
bolt=mk(128,9,'eel','navy','yellow',f='yellow',tail='flame',dor='long',anal=2,p=[('tiger','yellow',13)],ex=[('belt','yellow')],eye_=(2.8,.06,.3),amp=8,k=8,stiff=.7,e2='#fff6b8'),
naga=mk(150,12,'eel','teal','gold',f='gold',tail='flame',dor='flame',anal=0,pec='big',p=[('net','gold',8)],ex=[('horns','gold',.55),('whisk','gold',.6),('crown','gold',.8)],eye_=(3.2,.07,.3),amp=9,k=7,stiff=.7,e2='#ff5a4a',op=(.1,.15,.55)),
# --- ปะการัง
layer=mk(38,12,'disc','orange','white',f='orange',tail='round',dor='long',p=[('bars','white',14)],eye_=(2.6,.17,.15),ts=.75),
spindle=mk(44,6,'torp','silver','white',f='grey',tail='fork',p=[('lines','blue',6)],eye_=(2.2,.12,.1),ts=1.2),
milkbox=mk(44,13,'box','white',f='yellow',tail='fan',dor='fin',p=[('cow','black',12)],eye_=(3,.2,.3),ts=.65,op=(.08,.2,.3)),
goat=mk(58,10,'torp','pink','white',f='gold',tail='fork',dor='twin',p=[('stripe','gold',9),('lines','gold',9)],ex=[('whisk','gold',.8)],eye_=(2.8,.14,.35),ts=.95),
parrot=mk(62,15,'box','teal','yellow',f='magenta',tail='lyre',dor='long',p=[('net','blue',8),('mask','orange',9)],ex=[('beak','yellow',1.1)],eye_=(3,.17,.3),ts=.7,e2='#ff8a4a'),
batik=mk(60,17,'tri','blue','orange',f='orange',tail='fan',dor='spikes',p=[('batik','yellow',13)],eye_=(2.8,.26,.35),ts=.7),
lion=mk(64,13,'torp','red','white',f='orange',tail='round',dor='plume',anal=1,pec='wing',p=[('bars','white',9)],ex=[('wing2',),('horns','red',.4)],eye_=(2.8,.13,.3),ts=1.05),
rainbowocto=squid(66,13,'orange','cyan',arm=8,mantle=.4,spots='violet'),
lampjelly=jelly(18,34,'yellow','pink'),
leafy=mk(78,8,'eel','lime','yellow',f='orange',tail='whip',dor=0,anal=0,pec=0,p=[('bars','leaf',10)],ex=[('nose','lime',.7),('leafs','leaf')],eye_=(2.4,.1,.3),ts=1.2,amp=3,k=3.4),
siren=mk(92,12,'torp','aqua','tan',f='magenta',tail='veil',dor='plume',anal=3,pec='big',p=[('net','cyan',7)],ex=[('mane','magenta')],eye_=(2.8,.08,.2),ts=1.35,e2='#8dffee'),
isle=turtle(108,'teal','stone','green',top=island),
# --- ทะเลเปิด
flying=mk(62,8,'torp','blue','white',f='aqua',tail='fork',dor=0,pec='wing',ex=[('wing2',)],eye_=(2.8,.12,.15),ts=1.15),
wavy=mk(60,10,'torp','teal','silver',f='gold',tail='lunate',dor='twin',p=[('tiger','navy',8)],eye_=(2.8,.13,.1),ts=.95),
starsquid=squid(96,12,'ghost','pink',arm=8,spots='violet'),
mahi=mk(108,17,'hump','teal','gold',f='blue',tail='lunate',dor='long',anal=2,p=[('stars','blue',9),('half','gold',9)],eye_=(3,.1,.1),ts=.95),
needle=mk(120,6,'torp','silver','white',f='aqua',tail='fork',dor=0,ex=[('sword','silver',.7)],eye_=(2.6,.06,.15),ts=1.5),
ironjack=mk(92,22,'hump','grey','silver',f='yellow',tail='lunate',dor='twin',p=[('plates','grey',15)],eye_=(3.6,.13,.2),ts=.8),
tuna=mk(130,24,'torp','navy','silver',f='yellow',tail='lunate',dor='shark',anal=3,ex=[],eye_=(3.6,.1,.15),ts=.85),
mola=mk(84,46,'disc','silver','white',f='grey',tail='round',dor='shark',anal=3,p=[('cow','grey',18)],eye_=(4,.16,.12),ts=.55,op=(.06,.15,.18),amp=1.5),
flathat=mk(110,10,'flat','grey','white',f='black',tail='fan',dor='long',p=[('lines','black',9)],ex=[('pals',)],eye_=(2.8,.09,.3),ts=1.1),
opah=mk(88,36,'disc','red','pink',f='red',tail='lunate',dor='long',anal=2,p=[('spots','white',12)],eye_=(4.4,.15,.1),ts=.6,e2='#ffd95e'),
leather=turtle(92,'navy','navy','aqua',spike=1,f='aqua'),
hammerhead=mk(156,18,'shark','silver','white',f='grey',tail='shark',dor='shark',pec='big',anal=1,ex=[('hammer',),T],eye_=(0,0,0),ts=1.15,op=(.12,.75,.35)),
blade=mk(140,17,'torp','navy','silver',f='navy',tail='lunate',dor='shark',ex=[('sword','ice',1.25)],eye_=(4,.08,.15),ts=1.15,e2='#93e4ea'),
oar=mk(210,10,'rib','silver','white',f='red',tail='whip',dor='long',anal=0,pec='thread',p=[('bars','ice',15)],ex=[('mane','red'),('crown','red',.4)],eye_=(3.2,.04,.2),amp=11,k=8.5,stiff=.7,ts=1.2),
cloudray=rayf(1.35,'white','ice',tail='#ffffff',edge='#ffffff',e2='#4f8eea'),
tigershark=mk(186,26,'shark','grey','white',f='grey',tail='shark',dor='shark',pec='big',p=[('tiger','black',14)],ex=[T],eye_=(3.4,.1,.25),ts=1.05,op=(.16,.45,.5),e2='#cdd5da'),
stormmarlin=mk(160,18,'torp','violet','ice',f='yellow',tail='lunate',dor='sail',p=[('veins','yellow',22)],ex=[('sword','yellow',1.1)],eye_=(3.6,.08,.15),ts=1.1),
loong=mk(230,14,'eel','red','gold',f='gold',tail='flame',dor='flame',anal=0,pec='lobe',p=[('net','orange',9)],ex=[('antler','bone'),('whisk','gold',.8),('mane','gold')],eye_=(4,.05,.35),amp=13,k=8.5,stiff=.65,op=(.08,.2,.7)),
orca=mk(200,34,'shark','black','white',f='black',tail='fork',dor='shark',pec='big',anal=0,p=[('eyespot','white',0)],ex=[T,('orcap',)],eye_=(2.6,.13,.1),ts=1.05,op=(.14,.3,.35),lo=-.12),
leviathan=mk(300,22,'eel','navy','teal',f='cyan',tail='lunate',dor='spikes',anal=2,pec='big',p=[('net','cyan',14)],ex=[('horns','cyan',.4),('horn','ice',.35),T],eye_=(5,.05,.25),amp=17,k=8,stiff=.65,op=(.1,.15,.7),e2='#ffd95e'),
# --- ทะเลหนาว
cod=mk(78,15,'torp','tan','white',f='brown',tail='fan',dor='twin',p=[('spots','brown',8)],ex=[('whisk','tan',.5)],eye_=(3.2,.15,.25),ts=.8),
snowscale=mk(56,8,'torp','ice','white',f='blue',tail='fork',sc=5,eye_=(2.6,.13,.1),ts=1.1),
clearblood=mk(76,12,'big','ghost',f='ghost',tail='round',dor='long',p=[('bones','ice',12)],al=.72,eye_=(3.4,.14,.3),ts=.85,e2='#ff735a'),
tuxedo=mk(64,15,'disc','black','white',f='orange',tail='round',dor='fin',pec='big',ex=[('beak','orange',1)],eye_=(3,.15,.3),ts=.7,e2='#ffffff',lo=-.05),
snowball=mk(44,22,'disc','white','ice',f='blue',tail='fan',dor='spikes',eye_=(3.6,.2,.15),ts=.45,op=(.1,.15,.25),e2='#4f8eea'),
snowcrab=crab(46,'orange','red',1.15),
aurorasalmon=mk(104,18,'torp','violet','pink',f='teal',tail='fork',dor='fin',p=[('grad','teal',9),('stars','cyan',9)],eye_=(3.2,.11,.15),ts=.85),
wolf=mk(128,15,'big','grey','silver',f='navy',tail='round',dor='long',anal=2,p=[('tiger','navy',15)],ex=[T,('ice','ice')],eye_=(3.6,.1,.35),amp=5,op=(.14,.1,.8),e2='#93e4ea'),
sealfish=mk(92,21,'drop','silver','white',f='grey',tail='fan',dor=0,pec='big',anal=0,p=[('spots','grey',11)],ex=[('whisk','white',.5)],eye_=(5,.13,.2),ts=.8,e2='#262a36',amp=3.4),
halibut=mk(100,30,'disc','ice','white',f='blue',tail='fan',dor='long',anal=2,p=[('plates','ice',16)],eye_=(3.4,.14,.42),ts=.55,amp=4),
crystaljelly=jelly(28,52,'ice','cyan',n=9,crown=7),
narwhal=mk(160,26,'shark','silver','white',f='grey',tail='fork',dor=0,pec='big',anal=0,p=[('spots','navy',13)],ex=[('horn','bone',1.25)],eye_=(3,.12,.05),ts=.9,op=(.1,.45,.2),e2='#10121f'),
sturgeon=mk(168,16,'arrow','teal','bone',f='teal',tail='shark',dor='ridge',ex=[('ice','lime'),('whisk','tan',.5),('nose','teal',.45)],p=[('plates','teal',16)],eye_=(3,.1,.3),ts=1.1),
elder=mk(210,30,'shark','stone','grey',f='stone',tail='shark',dor='fin',pec='big',p=[('cow','grey',16)],ex=[T],eye_=(3.4,.1,.25),ts=.85,op=(.13,.5,.4),e2='#d3f5fb'),
prismsquid=squid(140,17,'ice','violet',arm=9,spots='white',e2='#ff8fce'),
walrus=mk(136,33,'big','brown','tan',f='brown',tail='fan',dor=0,pec='big',anal=0,p=[('lines','rust',9)],ex=[('tusk',None,1.1),('whisk','bone',.7)],eye_=(3.4,.12,.45),ts=.7,op=(.08,.3,.25)),
yeti=mk(150,32,'big','ice','ice',f='blue',tail='fan',dor=0,ex=[('fur','white'),('horns','blue',.6),T],eye_=(5,.13,.3),ts=.75,op=(.15,.25,.6),e2='#4f8eea'),
auroraray=rayf(1.6,'violet','cyan',tail='#8dffee',edge='#8dffee',e2='#8dffee',veins='cyan'),
pearl=mk(216,38,'shark','white','ghost',f='ice',tail='fork',dor=0,pec='big',anal=0,p=[('stars','pink',9)],ex=[('belt','pink')],eye_=(3.4,.13,.05),ts=.8,op=(.13,.35,.2),e2='#4f8eea'),
mammoth=mk(236,46,'big','rust','brown',f='brown',tail='fan',dor='spikes',pec='lobe',ex=[('fur','rust'),('mam',None,1.05),('nose','brown',.8)],eye_=(5,.13,.35),ts=.7,op=(.1,.3,.35),e2='#ffb03a'),
# --- ใต้ทะเลลึก
tinylamp=mk(44,8,'big','navy','abyss',f='blue',tail='fork',ex=[('belt','cyan')],eye_=(3.8,.15,.15),ts=.9,e2='#8dffee'),
hatchet=mk(42,20,'tri','silver','ice',f='grey',tail='fork',dor='fin',ex=[('belt','aqua')],eye_=(4,.18,.15),ts=.55,op=(.14,-.1,.5)),
viper=mk(110,10,'eel','abyss','navy',f='blue',tail='fork',dor='fin',ex=[T,('lure','cyan',.6),('belt','blue')],eye_=(3.2,.07,.35),amp=6,k=6,op=(.13,.1,1.25),e2='#8dffee'),
flameshrimp=mk(70,11,'arrow','red','orange',f='orange',tail='fan',dor='spikes',pec='legs',p=[('bars','orange',9)],ex=[('whisk','orange',1.8),('sword','red',.3)],eye_=(3,.1,.3),amp=3,ts=.85),
rattail=mk(128,18,'drop','stone','silver',f='grey',tail='whip',dor='fin',anal=2,sc=5,eye_=(5.4,.1,.25),amp=6,e2='#93e4ea',ts=.8),
crownjelly=jelly(30,48,'red','orange',n=9,crown=9),
violetangler=mk(82,28,'big','purple','black',f='violet',tail='fan',dor='spikes',ex=[('lure','magenta',1.1),T],eye_=(3,.17,.4),ts=.6,op=(.24,.15,.75),e2='#ff8fce',lo=-.05),
pouch=mk(190,20,'gulp','black','abyss',f='abyss',tail='bulb',dor='long',anal=0,pec=0,ex=[('belt','pink')],eye_=(2.6,.03,.6),amp=11,k=7,stiff=.8,op=(.2,.1,.95),ts=.6,e2='#ffd3cb'),
nautil=nautilus(34,'bone','rust'),
tripod=mk(90,11,'torp','grey','silver',f='bone',tail='lyre',dor='fin',pec='legs',anal=0,eye_=(2.8,.1,.2),ts=1.5),
dumbo=squid(84,20,'magenta','pink',arm=8,web=1,ears=1,mantle=.55,tl=.8),
glasshead=mk(80,16,'big','rust','black',f='grey',tail='fork',dor='fin',ex=[('dome',)],eye_=(1.6,.04,-.1),ts=.8,lo=-.1),
goblin=mk(180,20,'shark','pink','white',f='red',tail='shark',dor='fin',pec='big',ex=[('nose','pink',1.),T],eye_=(2.8,.1,.3),ts=1.,op=(.14,.55,.8),e2='#10121f'),
blackdragon=mk(176,13,'eel','black','abyss',f='red',tail='fork',dor='long',anal=2,ex=[T,('lure','red',.7),('belt','red'),('whisk','red',.7)],eye_=(3.6,.06,.3),amp=10,k=7,stiff=.7,op=(.12,.1,1.1),e2='#ff735a',ts=1.1),
vampire=squid(110,21,'red','purple',arm=8,web=1,ears=1,mantle=.42,e2='#8dffee'),
coela=mk(170,30,'torp','navy','aqua',f='navy',tail='trident',dor='twin',pec='lobe',sc=8,p=[('cow','ice',9)],eye_=(5,.1,.2),ts=.8,e2='#ffd95e'),
isopod=crab(82,'silver','grey',iso=1),
wraith=mk(150,18,'drop','ghost','white',f='ghost',tail='veil',dor='plume',anal=3,pec='wing',al=.72,p=[('mask','white',9)],eye_=(5,.1,.15),ts=1.3,amp=8,e2='#25dcd0',op=(.12,.3,.6)),
goldeye=squid(280,24,'red','orange',arm=10,mantle=.42,e2='#ffd95e'),
clockwork=mk(230,42,'box','gold','rust',f='teal',tail='fan',dor='sail',pec='big',p=[('plates','rust',26),('gears','teal',9)],ex=[('horn','gold',.5),('belt','cyan')],eye_=(8,.12,.25),ts=.62,op=(.1,.25,.45),e2='#25dcd0'),
# --- ร่องลึก
ember=mk(110,24,'hump','black','lava',f='lava',tail='flame',dor='flame',p=[('veins','lava',17)],eye_=(4,.12,.25),ts=.8,e2='#ffb03a'),
glowbone=mk(130,20,'torp','abyss','abyss',f='cyan',tail='fork',dor='spikes',p=[('bones','cyan',9)],ex=[T],eye_=(4.6,.1,.2),e2='#25dcd0',op=(.14,.2,.7)),
razor=mk(160,20,'arrow','black','grey',f='silver',tail='lunate',dor='sail',anal=3,p=[('lines','silver',9)],eye_=(3.6,.12,.25),ts=1.,e2='#ff735a'),
maskeel=mk(220,14,'eel','purple','abyss',f='magenta',tail='flame',dor='long',anal=2,p=[('rings','magenta',15)],ex=[('maskf','bone')],eye_=(0,0,0),amp=13,k=8,stiff=.7),
meteorite=mk(130,42,'hump','stone','violet',f='stone',tail='fan',dor='spikes',p=[('veins','violet',20)],ex=[('ice','violet')],eye_=(5,.13,.25),ts=.5,e2='#c79bf4'),
blindlamp=mk(150,46,'big','stone','abyss',f='brown',tail='fan',dor='spikes',pec='lobe',ex=[('lure','gold',1.3),T],eye_=(0,0,0),ts=.55,op=(.28,.1,.85)),
frill=mk(236,17,'eel','brown','tan',f='red',tail='shark',dor='fin',anal=2,ex=[('mane','red'),T],eye_=(4.4,.06,.25),amp=12,k=6.5,stiff=.8,op=(.12,.15,.9),e2='#d9f77c'),
shadowray=rayf(1.9,'black','red',tail='#ff5a4a',edge='#a3240f',e2='#ff735a',veins='red'),
fortress=turtle(168,'stone','grey','teal',top=castle),
eclipsenaut=nautilus(62,'black','lava',arm='orange'),
ironjaw=mk(210,42,'big','rust','stone',f='brown',tail='shark',dor='fin',p=[('mask','silver',9),('plates','rust',26)],ex=[('beak','silver',1.7),T],eye_=(6,.12,.35),ts=.7,op=(.17,.25,.7),e2='#ff735a'),
megalodon=mk(290,48,'shark','navy','white',f='navy',tail='shark',dor='shark',pec='big',p=[('cow','grey',22)],ex=[T],eye_=(4.4,.1,.2),ts=.95,op=(.18,.45,.62),e2='#10121f'),
youngkraken=squid(210,34,'violet','magenta',arm=9,mantle=.4,spots='magenta'),
amethyst=mk(190,38,'tri','violet','magenta',f='magenta',tail='trident',dor='spikes',p=[('plates','violet',18)],ex=[('ice','magenta'),('horn','violet',.5)],eye_=(5,.15,.2),ts=.7,e2='#ffdcf2'),
plesio=mk(230,34,'drop','teal','lime',f='teal',tail='fan',dor=0,pec='big',anal=3,p=[('spots','lime',16)],ex=[('neck',)],eye_=(0,0,0),ts=.7,amp=5),
magmadragon=mk(300,24,'eel','black','lava',f='lava',tail='flame',dor='flame',anal=0,pec='lobe',p=[('veins','lava',22)],ex=[('antler','lava'),('mane','lava'),T],eye_=(6,.05,.3),amp=17,k=8,stiff=.65,op=(.1,.15,.8),e2='#fff2a0'),
bonewhale=mk(290,50,'shark','abyss','abyss',f='bone',tail='fork',dor=0,pec='big',anal=0,p=[('bones','bone',30),('mask','bone',9)],ex=[T],eye_=(7,.12,.1),ts=.8,op=(.17,.4,.4),e2='#25dcd0'),
warlord=mk(236,42,'torp','navy','gold',f='gold',tail='trident',dor='sail',pec='big',p=[('net','gold',15)],ex=[('crown','gold',.6),('tri3','gold',.55),('whisk','gold',.8)],eye_=(5,.12,.2),ts=.8,e2='#25dcd0'),
kraken=squid(330,48,'purple','lava',arm=10,mantle=.38,spots='lava',e2='#ffb03a'),
stareater=mk(330,70,'big','abyss','violet',f='violet',tail='veil',dor='sail',pec='wing',anal=0,p=[('galaxy','magenta',9),('stars','ghost',9)],ex=[('horns','gold',.9),('crown','gold',.6),('belt','cyan'),T],eye_=(9,.12,.2),ts=.55,op=(.2,.2,.65),e2='#ffd95e',amp=10),
)
NEW=list(SP)
def orcap(k): return k
if __name__=='__main__':
    from multiprocessing import Pool
    only=sys.argv[1:] or NEW
    def one(k):
        fr=[[SP[k](a,i).rgba() for i in range(n)] for a,n in(('swim',8),('bite',4),('fight',6))]; al=np.max([f[...,3] for r in fr for f in r],0)>8; ys,xs=np.where(al); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; w,h=x1-x0,y1-y0; sh=np.zeros((h*3,w*8,4),np.uint8)
        for y,r in enumerate(fr):
            for x,f in enumerate(r): sh[y*h:y*h+h,x*w:x*w+w]=f[y0:y1,x0:x1]
        im=Image.fromarray(sh); im=im.quantize(120,method=Image.Quantize.FASTOCTREE,dither=0) if w*h>9000 else im; im.save(f'../public/assets/fish/{k}.png'); return k,dict(w=int(w),h=int(h),swim=8,bite=4,fight=6)
    globals()['one']=one
    with Pool(2) as P: res=P.map(one,only,chunksize=1) if False else [one(k) for k in only]
    meta=json.load(open('../public/assets/fish/fish.json')); meta.update(dict(res)); json.dump(meta,open('../public/assets/fish/fish.json','w'),separators=(',',':'))
