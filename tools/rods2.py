from species import *; from props import ST,WD,YE,PK,VI,BL,RD,OR,TE,GR,A; import json
F=[('idle',-62,0),('wind',-128,-6),('throw',-14,-4),('b1',-58,9),('b2',-55,19),('b3',-52,30),('b4',-48,42)]
J=lambda n:RP[n]
RD_=[('bamboo','tan','brown','silver','nodes'),('jadeite','green','brown','silver','wrap'),('ocean','blue','navy','silver','wave'),('nightf','violet','black','silver','star1'),('sun','orange','red','gold','sun'),
 ('dragon','teal','red','gold','dragon'),('frost','ice','navy','silver','ice'),('abyss','abyss','purple','cyan','lamp'),('storm','navy','gold','gold','bolt'),('cosmos','purple','gold','magenta','cosmos'),
 ('coralsong','pink','teal','gold','coral'),('moonblade','silver','navy','ice','moon'),('seasons','leaf','brown','gold','season'),('starfall','magenta','navy','gold','comet'),('candy','white','red','green','candy'),('xstar','green','red','gold','xtree'),('voidrod','abyss','purple','magenta','tent')]
def rod(spec,s,W,H,ox,oy,L,ang,bend,big=0):
    n,c,h,rl,orn=spec; C,Hh,Rl=J(c),J(h),J(rl); im=Img(W,H); a_=np.radians(ang); P=[(ox,oy)]
    for t in np.linspace(0,1,9)[1:]: k=a_+np.radians(bend)*t**2*2.2; P.append((P[-1][0]+np.cos(k)*L/8,P[-1][1]+np.sin(k)*L/8))
    at=lambda t:(np.interp(t*8,range(9),[p[0] for p in P]),np.interp(t*8,range(9),[p[1] for p in P])); dr=lambda t:(lambda p,q:np.arctan2(q[1]-p[1],q[0]-p[0]))(at(max(0,t-.04)),at(min(1,t+.04))); nm=lambda t,o:(at(t)[0]-np.sin(dr(t))*o,at(t)[1]+np.cos(dr(t))*o)
    th=1.9*s; body=lambda S,V,x,y:ramp(C,.72-.34*V-.24*(((S*12)%1)<.16)*(orn=='nodes')-.2*(((S*22+V*.5)%1)<.3)*(orn in('wrap','dragon'))+.2*np.sin(S*30)*(orn=='wave'),x,y,.3) if orn!='candy' else np.where((((S*14+V*.35)%1)<.5)[...,None],ramp(RP['red'],.75-.35*V,x,y),ramp(RP['white'],.9-.3*V,x,y))
    # ornament behind
    if orn=='coral':
        for k,t in enumerate(np.linspace(.12,.8,7)): x,y=at(t); g=1-t*.55; b0=dr(t)+(-1 if k%2 else 1)*1.0; e=(x+np.cos(b0)*8*s*g,y+np.sin(b0)*8*s*g); im.tube([(x,y),e],lambda z:1.5*s*g*(1-z*.4),C[2]); [im.tube([((x+e[0])/2,(y+e[1])/2),((x+e[0])/2+np.cos(b0+o)*5*s*g,(y+e[1])/2+np.sin(b0+o)*5*s*g)],lambda z:.9*s*g,C[3]) for o in(-.8,.8)]; im.ell(e[0],e[1],1.5*s*g,1.5*s*g,C[4])
    if orn=='ice': [im.polyf([nm(t-.03,0),(lambda p:(p[0]+np.cos(dr(t))*3*s,p[1]+np.sin(dr(t))*3*s))(nm(t,o*(9-6*t)*s)),nm(t+.05,0)],C[2+k%3]) for k,(t,o) in enumerate(((.1,-1),(.2,1),(.3,-1),(.42,1),(.54,-1),(.66,1),(.78,-1)))]
    if orn=='bolt': Q=[nm(t,(-1)**k*(5.5-3*t)*s) for k,t in enumerate(np.linspace(.06,.96,11))]; [im.tube([Q[k],Q[k+1]],lambda z:1.1*s,J('yellow')[3]) for k in range(10)]
    if orn=='season': [ (lambda p:(im.ell(p[0],p[1],3.4*s*g,2.6*s*g,J(col))))(nm(t,o*3.4*s*g)) for t,o,col in((.14,-1,'pink'),(.2,1,'pink'),(.34,-1,'leaf'),(.41,1,'leaf'),(.55,-1,'orange'),(.62,1,'red'),(.76,-1,'white'),(.83,1,'ice')) for g in[1-t*.45]]
    im.tube(P,lambda z:th*(1-z)+.45*s**.5,body)
    # handle
    b=lambda d:(ox-np.cos(a_)*d*s,oy-np.sin(a_)*d*s); f=lambda d:(ox+np.cos(a_)*d*s,oy+np.sin(a_)*d*s); im.tube([b(9),f(5)],lambda z:2.5*s,lambda S,V,x,y:ramp(Hh,.65-.35*V-.25*(((S*7)%1)<.3),x,y,.3)); im.ell(*b(9.5),2.9*s,2.9*s,Rl); im.tube([f(5),f(6.5)],lambda z:2.7*s,Rl[3])
    rx,ry=f(8)[0]-np.sin(a_)*5*s,f(8)[1]+np.cos(a_)*5*s; im.tube([f(8),(rx,ry)],lambda z:1*s,Rl[1]); im.ell(rx,ry,4.4*s,4.4*s,Rl); im.ell(rx,ry,2.4*s,2.4*s,Rl[1]); im.ell(rx,ry,1*s,1*s,Rl[4]); im.tube([(rx,ry),(rx-5*s,ry+3*s)],lambda z:.8*s,Rl[3]); im.ell(rx-5.4*s,ry+3.2*s,1.5*s,1.5*s,Hh)
    for t in(.32,.52,.7,.86): x,y=nm(t,2.4*s*(1.2-t*.6)); im.ell(x,y,1.5*s*(1.25-t*.6),1.5*s*(1.25-t*.6),Rl[3]); s>1.4 and im.ell(x,y,.7*s*(1.25-t*.6),.7*s*(1.25-t*.6),Rl[0])
    X,Y=P[-1]
    if orn=='star1': [im.dot(*nm(t,0),'#ffffff') or im.ell(*nm(t,0),1.2*s,1.2*s,hx('#fff6b8')) for t in(.2,.4,.58,.75)]
    if orn=='sun': x,y=at(.13); [im.polyf([(x+np.cos(q-.25)*3.6*s,y+np.sin(q-.25)*3.6*s),(x+np.cos(q)*8*s,y+np.sin(q)*8*s),(x+np.cos(q+.25)*3.6*s,y+np.sin(q+.25)*3.6*s)],J('gold')[3]) for q in np.arange(8)*pi/4]; im.ell(x,y,4.4*s,4.4*s,J('gold'),bias=.15)
    if orn=='dragon': x,y=at(.18); D=dr(.18); u=lambda p,q:(x+(np.cos(D)*p-np.sin(D)*q)*s,y+(np.sin(D)*p+np.cos(D)*q)*s); [im.tube([u(-3,-2),u(-7,-7-j*2),u(-12,-8-j*3)],lambda z:1.5*s*(1-z)+.3,J('gold')[3-j]) for j in(0,1)]; im.ell(x,y,6.5*s,4.6*s,C); im.tube([u(3,0),u(10,-1)],lambda z:3.2*s*(1-z*.4),sw_(C)); im.tube([u(3,3),u(9,4)],lambda z:1.5*s,C[1]); im.ell(*u(1,-2),1.4*s,1.4*s,hx('#ffd95e')); im.dot(*u(1,-2),'#a01818'); [im.tube([u(8,-1),u(12,4+j*2),u(9,9+j*2)],lambda z:.6*s,J('gold')[3]) for j in(0,1)]; [im.polyf([nm(t-.03,0),nm(t,-4.5*s*(1.2-t)),nm(t+.03,0)],J('gold')[3]) for t in np.linspace(.32,.8,8)]
    if orn=='lamp': x,y=at(.2); [im.ell(*nm(t,0),1.5*s*(1.1-t*.5),1.5*s*(1.1-t*.5),J('cyan')[3]) for t in(.3,.42,.54,.66,.78)]; [im.tube([at(.12),nm(.16+k*.03,(5+k)*s*o),nm(.24+k*.05,(6-k)*s*o)],lambda z:1.3*s*(1-z*.7),J('purple')[2+k]) for k in range(2) for o in(-1,1)]; im.ell(x,y,3.6*s,3.6*s,J('cyan'),bias=.2)
    if orn=='bolt': x,y=at(.12); im.polyf([(x-2*s,y-8*s),(x+4*s,y-8*s),(x+1*s,y-2*s),(x+5*s,y-2*s),(x-3*s,y+9*s),(x-1*s,y+1*s),(x-5*s,y+1*s)],J('yellow')[3])
    if orn=='cosmos':
        for k,t in enumerate((.1,.3,.5,.7)): x,y=nm(t,(-1)**k*5*s*(1.1-t*.6)); r=(3.6-3*t)*s; im.ell(x,y,r,r,(J('orange'),J('cyan'),J('magenta'),J('ice'))[k],bias=.05); k==1 and im.tube([(x-r*1.9,y+r*.6),(x,y),(x+r*1.9,y-r*.6)],lambda z:.7*s,J('gold')[4])
        im.fill((im.a>0)&((im.grid()[0]*7+im.grid()[1]*13)%23==0),hx('#ffffff'))
    if orn=='moon': x,y=at(.2); gx,gy=im.grid(); m=(np.hypot(gx-x,gy-y)<9*s)&(np.hypot(gx-x-4*s,gy-y-3*s)>8*s); im.fill(m,ramp(J('white'),.95-(gy-y)/(20*s),gx,gy)); im.ell(X,Y,2*s,2*s,J('white'))
    if orn=='comet': x,y=at(.16); im.polyf([(x+np.cos(k*pi/5-pi/2)*(8 if k%2==0 else 3.6)*s,y+np.sin(k*pi/5-pi/2)*(8 if k%2==0 else 3.6)*s) for k in range(10)],J('gold')[3]); im.ell(x,y,2.4*s,2.4*s,J('yellow')[4]); [im.ell(*nm(t,np.sin(t*30)*2.6*s),1.3*s*(1.1-t*.6),1.3*s*(1.1-t*.6),J(('gold','magenta','cyan')[k%3])[4]) for k,t in enumerate(np.linspace(.3,.95,10))]
    if orn=='candy': x,y=at(.12); im.tube([(x-5*s,y+2*s),(x-7*s,y-8*s),(x+1*s,y-12*s),(x+5*s,y-5*s)],lambda z:1.9*s,lambda S,V,X,Y:np.where((((S*6)%1)<.5)[...,None],RP['red'][2],RP['white'][3])); im.ell(x,y,3*s,3*s,RP['green'],bias=.1); [im.ell(x+o*3*s,y+1*s,1.4*s,1.4*s,RP['red']) for o in(-1,1)]
    if orn=='tent':
        for k,o in enumerate((-1,1)): Q=[nm(t,o*np.sin(t*17+k*.4)*(6.4-5*t)*s) for t in np.linspace(.03,.8,16)]; im.tube(Q,lambda z:2*s*(1-z*.75),lambda S,V,X,Y:np.where((V*o>.35)[...,None]&((((S*20)%1)<.45)[...,None]),RP['pink'][4],ramp(RP['violet'],.7-.3*V,X,Y,.3)))
        x,y=at(.14); im.ell(x,y,5.4*s,5.4*s,RP['purple']); im.ell(x,y,3.6*s,3.6*s,RP['yellow'],bias=.15); im.tube([(x,y-2.8*s),(x,y+2.8*s)],lambda z:.8*s,hx('#1a1026')); im.ell(X,Y,2*s,2*s,RP['pink'],bias=.2)
    if orn=='xtree':
        for k,t in enumerate(np.linspace(.12,.9,12)): a,b=nm(t,(-1)**k*(6.5-5.5*t)*s); im.polyf([nm(t-.03,0),(a,b),nm(t+.05,0)],RP['green'][2+k%2]); im.ell(a,b,1.3*s*(1.1-t*.6),1.3*s*(1.1-t*.6),RP[('red','gold','cyan')[k%3]][3])
        x,y=at(.1); im.polyf([(x+np.cos(k*pi/5-pi/2)*(8 if k%2==0 else 3.6)*s,y+np.sin(k*pi/5-pi/2)*(8 if k%2==0 else 3.6)*s) for k in range(10)],RP['gold'][3]); im.ell(X,Y,2.2*s,2.2*s,RP['gold'],bias=.2)
    if orn in('ice','coral'): im.ell(*at(.1),2.8*s,2.8*s,J('cyan' if orn=='coral' else 'white'),bias=.15)
    im.outline(.32); return im,(X,Y)
W=112; ox,oy=42,78; tips=[]; sh=np.zeros((W*len(RD_),W*len(F),4),np.uint8); BW,BH=236,132; bs=np.zeros((BH*2*0+BH*len(RD_),BW,4),np.uint8)
for j,sp in enumerate(RD_):
    for k,(n,a,b) in enumerate(F):
        im,(X,Y)=rod(sp,.95,W,W,ox,oy,66,a,b); sh[j*W:j*W+W,k*W:k*W+W]=im.rgba(); j or tips.append([n,round(X-ox,1),round(Y-oy,1)])
    im,_=rod(sp,2.5,BW,BH,40,104,196,-30,3,1); bs[j*BH:j*BH+BH]=im.rgba()
Image.fromarray(sh).quantize(200,method=Image.Quantize.FASTOCTREE,dither=0).save(A+'rods.png'); Image.fromarray(bs).quantize(220,method=Image.Quantize.FASTOCTREE,dither=0).save(A+'rods_big.png'); json.dump(dict(cell=W,ox=ox,oy=oy,frames=tips,big=[BW,BH],ids=[r[0] for r in RD_]),open(A+'rods.json','w'))
