import json; from scene import *
WD=R('#2c1a1c #4d2e27 #774a35 #a56f48 #cf9d68 #edcb93'); SK=R('#a85f45 #df9a72 #f8c79c #ffe3c0'); HAT=R('#8a5a24 #c98f3c #edc168 #ffe6a0'); COAT=R('#8a4a10 #d98a1a #f9bf35 #ffe277'); TEAL=R('#0f4a56 #1c8285 #43bdaa #98ecd0'); HAIR=R('#2c1a1f #55303a #7d4a45'); ST=R('#2b2f45 #4a536e #75839b #a7b5bf #dbe4df'); PL=R('#8d6e5c #c7a583 #ecd6ad #fff3d2'); SL=R('#22324f #35527a #5480a8 #86b4cd #c5e6e8')
def man(pose,f,hat=1):
    im=Img(56,56); bob=(0,0,1,1)[f]; x,y=27,30+bob; 
    im.tube([(x-3,50),(x+6,48),(x+13,51)],lambda s:4.2-.8*s,sw(R('#27304f #3f4f78 #6a80a8'),.55,0)); im.ell(x+15,50,4,3,R('#5a2f22 #8f5235 #c98755'))
    im.patch([(x-7,y+5),(x+7,y+5)],[(x-10,52),(x+9,52)],lambda S,T,a,b:ramp(COAT,.85-.4*np.abs(S-.6)-.2*T-.25*(np.abs(S-.62)<.05),a,b,.4))
    [im.dot(x+3,y+10+k*5,'#8a4a10') for k in range(3)]
    im.ell(x+1,y-3,9.5,8.6,SK,light=(.15,-.6)); im.ell(x-6,y-3,4.5,7,HAIR); im.tube([(x-8,y-7),(x+1,y-8.5),(x+9,y-6)],lambda s:2,HAIR[1])
    bl=pose=='hold' and f==3
    for ex in(x+3,x+8): im.fill((im.grid()[0]==ex)&(im.grid()[1]>=y-4+bl)&(im.grid()[1]<=y-2),hx('#2a1720'))
    im.dot(x+1,y,'#f58a7a'); im.dot(x+2,y,'#f58a7a'); im.dot(x+9,y,'#f58a7a'); 
    if pose=='happy': im.ell(x+6,y+1.5,2,1.6,hx('#8a2f35'))
    else: im.dot(x+5,y+1,'#8a3f35'); im.dot(x+6,y+1,'#8a3f35')
    im.tube([(x-8,y+5),(x+1,y+7),(x+8,y+5)],lambda s:2.6,lambda S,V,a,b:ramp(TEAL,.65-.3*V-.2*(((S*5)%1)<.25),a,b,.3)); w=(0,1,2,1)[f]; im.tube([(x-8,y+5),(x-13,y+7+w*.5),(x-17,y+6+w)],lambda s:2.4-.6*s,sw(TEAL,.6,-.1,.2,3))
    if not hat: im.ell(x-1,y-8,8.6,5.4,HAIR); im.tube([(x-7,y-8),(x+1,y-11),(x+9,y-7)],lambda s:2.6,lambda S,V,a,b:ramp(HAIR,.75-.3*V,a,b)); im.tube([(x+4,y-9),(x+9,y-6)],lambda s:1.6,HAIR[1])
    if hat: im.ell(x+1,y-8.5,15.5,3.8,HAT,bias=.05); im.tube([(x-13,y-7),(x+1,y-5.6),(x+15,y-7)],lambda s:.6+0*s,HAT[0]); im.ell(x,y-12.5,8,6,HAT); im.fill((im.grid()[1]>=y-11)&(im.grid()[1]<=y-9.5)&(np.abs(im.grid()[0]-x)<8),hx('#d8403e')); [im.tube([(x-9+k*5,y-9),(x-11+k*6,y-7.5)],lambda s:.5,HAT[1]) for k in range(5)]
    ar=lambda P:(im.tube(P,lambda s:3.1-.5*s,lambda S,V,a,b:ramp(COAT,.7-.3*V-.35*(S>.88),a,b,.3)),im.ell(P[-1][0]+.5,P[-1][1],2.4,2.4,SK))
    if pose=='hold': ar([(x-3,y+9),(x+3,y+14),(x+11,y+10)])
    if pose=='reel': a=f/4*2*pi; ar([(x-3,y+9),(x+3,y+14),(x+11,y+9)]); im.ell(x+15,y+11,2.6,2.6,ST); im.dot(x+15+np.cos(a)*2.4,y+11+np.sin(a)*2.4,'#ffffff')
    if pose=='wind': ar([(x-2,y+8),(x-8,y+3),(x-9,y-6)])
    if pose=='happy': ar([(x-5,y+8),(x-13,y+2),(x-14,y-8)]); ar([(x+5,y+8),(x+13,y+2),(x+14,y-8)])
    im.outline(.32); return im
RODS=[R('#4a2f1e #8a5c34 #c4915a'),R('#1c4a36 #3a9460 #8fdc92'),R('#16335e #3478c4 #8fccff'),R('#4a1650 #a03aa4 #f08be0'),R('#7a4a08 #f0b02a #fff3b0')]
def rods():
    F=[('idle',-62,0),('wind',-128,-6),('throw',-14,-4),('b1',-58,9),('b2',-55,19),('b3',-52,30),('b4',-48,42)]; W=96; tips=[]; sh=np.zeros((W*5,W*len(F),4),np.uint8)
    for lv in range(5):
        for k,(n,a,b) in enumerate(F):
            im=Img(W,W); L=62+lv*2; ox,oy=34,70; a_=np.radians(a); P=[]
            for t in np.linspace(0,1,9): c=a_+np.radians(b)*t**2*2.2; P.append((P[-1][0]+np.cos(c)*L/8,P[-1][1]+np.sin(c)*L/8) if P else (ox,oy))
            back=(ox-np.cos(a_)*7,oy-np.sin(a_)*7); im.tube([back,(ox,oy)],lambda s:1.7,R('#6b3f28 #c98a58')[0]); im.tube(P,lambda s:1.5*(1-s)+.45,lambda S,V,x,y:np.where((((S*4+.12)%1)<.07)[...,None],hx('#fff3d0'),ramp(RODS[lv],.7-.35*V+.2*S,x,y,.2)))
            im.ell(ox+np.cos(a_)*5+1,oy+np.sin(a_)*5+3,3.2,3.2,ST if lv<3 else R('#7a4a08 #f0b02a #fff3b0')); im.outline(.35); sh[lv*W:lv*W+W,k*W:k*W+W]=im.rgba(); lv or tips.append([n,round(P[-1][0]-ox,1),round(P[-1][1]-oy,1)])
    Image.fromarray(sh).save(A+'rods.png'); json.dump(dict(cell=W,ox=34,oy=70,frames=tips),open(A+'rods.json','w'))
def boats():
    im=Img(150,64); x,y=im.grid(); hull=[(6,20),(18,46),(34,56),(112,56),(130,44),(145,16),(126,24),(76,28),(28,26)]
    im.poly(hull,lambda a,b:ramp(WD,.78-(b-20)*.011+.35*(vnoise(150,64,5,3,2)-.5)-.28*(((b+(a-76)**2*.0015)%8)<1.4),a,b,.4)); im.tube([(5,20),(28,27),(76,30),(126,25),(146,15)],lambda s:2.4,lambda S,V,a,b:ramp(WD,.95-.25*V,a,b,.2)); 
    for a in(40,100): im.poly([(a-5,28),(a+5,28),(a+4,24),(a-4,24)],WD[3])
    im.tube([(20,38),(76,44),(134,36)],lambda s:1.6,lambda S,V,a,b:ramp(TEAL,.7-.2*V,a,b)); im.outline(); save(im,'boat0.png')
    im=Img(180,130); hull=[(4,74),(16,102),(34,116),(140,116),(160,100),(176,66),(150,78),(90,84),(34,82)]; x,y=im.grid()
    im.tube([(62,84),(62,8)],lambda s:2-.6*s,sw(WD,.7,0)); im.patch([(59,14),(59,70)],[(26,60),(14,72)],lambda S,T,a,b:np.where((((S*6)%2)<1)[...,None],ramp(R('#c9a9a0 #f3dfcd #fff9ec'),.9-.45*T,a,b,.4),ramp(RD,.8-.35*T,a,b,.4))); im.poly([(62,6),(75,10),(62,14)],'#ffd84a')
    im.poly(hull,lambda a,b:np.where(((b+(a-90)**2*.0015)>104)[...,None],ramp(RD,.75-(b-100)*.02,a,b,.4),ramp(R('#8a9ab8 #c3d2de #eef6f2 #ffffff'),.95-(b-70)*.013-.25*(((b+(a-90)**2*.0015)%9)<1.2),a,b,.4))); im.tube([(3,74),(34,83),(90,87),(150,79),(177,65)],lambda s:2.6,lambda S,V,a,b:ramp(WD,.85-.25*V,a,b,.2))
    for a in(122,138,154): im.ell(a,95-(a-122)*.12,3.4,3.4,ST); im.ell(a,95-(a-122)*.12,2.1,2.1,hx('#8eedff'))
    im.outline(); save(im,'boat1.png')
def fx():
    n=8; W,H=72,56; sh=np.zeros((H,W*n,4),np.uint8); g=np.random.default_rng(2); dr=[(g.uniform(-1,1),g.uniform(.5,1),g.uniform(.8,2.3)) for _ in range(26)]
    for f in range(n):
        im=Img(W,H); t=(f+.6)/n
        for vx,vy,r in dr: X=36+vx*32*t; Y=48-vy*74*t+78*t*t; Y<50 and im.ell(X,Y,r*(1.25-t*.7),r*(1.5-t*.8),R('#7fe3dc #c9fbf0 #ffffff'))
        if f<5: h=(12,26,30,20,8)[f]; [im.tube([(36+s*(5+3*f),50),(36+s*(8+4*f),50-h*.6),(36+s*(12+5*f),50-h)],lambda q:3.2*(1-q)+.4,sw(R('#6fd6dc #b8f6ee #ffffff'),.4,.6)) for s in(-1,1,-.35,.35)]
        x,y=im.grid(); q=np.hypot((x-36)/(10+24*t),(y-50)/(2+2.4*t)); im.fill((q<1)&(q>.78),hx('#ffffff'),.9-.6*t); sh[:,f*W:f*W+W]=im.rgba()
    Image.fromarray(sh).save(A+'splash.png')
    n=6; W=120; sh=np.zeros((W,W*n,4),np.uint8); nz=vnoise(W,W,17,5,4)
    for f in range(n): im=Img(W,W); x,y=im.grid(); d=np.hypot(x-60,y-60)/(16+f*5.2)+(np.roll(nz,f*4,0)-.5)*1.5; im.fill(d<1,ramp(R('#07060f #120d24 #241a42 #3d2c63'),d*.8,x,y,.8),.97-.05*f); sh[:,f*W:f*W+W]=im.rgba()
    Image.fromarray(sh).save(A+'ink.png')
    im=Img(16*4,16); [ (im.ell(8+16*k,8,r,r,hx('#bff6f4'),a=.35),im.ell(8+16*k,8,r-1.1,r-1.1,hx('#5fd0d6'),a=.3) if r>2 else 0,im.dot(8+16*k-r*.4,8-r*.4,'#ffffff')) for k,r in enumerate((1.6,2.6,3.8,5.4))]; save(im,'bubbles.png')
    im=Img(14*4,14)
    for k,r in enumerate((2,4,6,3)): c=(7+14*k,7); [im.dot(c[0]+dx*q,c[1]+dy*q,'#ffffff' if q<r/2 else '#ffe58a') for q in range(r+1) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))]
    save(im,'spark.png')
    im=Img(26,34); im.poly([(9,2),(17,2),(16,21),(10,21)],lambda a,b:ramp(R('#c22a2a #ff5a3c #ffb03a #fff0a0'),1-(b-2)/22,a,b,.4)); im.ell(13,28,3.6,3.6,R('#c22a2a #ff5a3c #ffb03a')); im.outline(.2); save(im,'bang.png')
    im=Img(10,24); im.tube([(6,2),(6,15),(5,20),(2.5,20),(1.5,15)],lambda s:.6,ST[4]); im.dot(2.5,16,ST[4]); im.ell(5,2,1.6,1.6,ST); im.ell(5,6,1.7,2.6,ST); im.outline(.3); save(im,'hook.png')
    im=Img(20,26); im.fill((im.grid()[0]==10)&(im.grid()[1]<5),hx('#caa86a')); im.poly([(5,5),(15,5),(14,8),(6,8)],WD[2]); im.ell(10,14,6,6.6,R('#e8862a #ffd45a #fff6c0 #ffffff'),bias=.1); [im.tube([(a,8),(a*1.3-3,14),(a,20)],lambda s:.5,'#8a5a24') for a in(5.5,14.5)]; im.poly([(6,20),(14,20),(13,23),(7,23)],WD[2]); im.outline(.3); save(im,'lamp.png')
    im=Img(120,64)
    for k in range(60): t=k/60; im.ell(8+t*88,56-t*44,.6+t*2.4,.6+t*2.2,R('#7a3fb0 #d862b8 #ff9f8a #ffe08a')[min(3,int(t*4))],a=.25+.75*t)
    im.ell(98,11,5,5,R('#ffe08a #ffffff'),bias=.3); save(im,'meteor.png')
# ---------- icons 28px
def icons():
    S=28; names=[]; cells=[]
    def ic(name,fn): im=Img(S,S); fn(im); im.outline(.28); names.append(name); cells.append(im)
    bead=lambda im,P,r,rad:im.tube(P,lambda s:rad*(.75+.25*np.cos(s*40)),lambda S_,V,x,y:ramp(r,.7-.35*V-.2*(((S_*8)%1)<.25),x,y,.3))
    ic('worm',lambda im:(bead(im,[(5,20),(9,11),(14,17),(19,9),(23,14)],PK,2.6),im.dot(23,13,'#2a1720')))
    ic('dough',lambda im:(im.ell(14,16,9,7.5,HAT),[im.dot(a,b,'#fff6d0') for a,b in((10,12),(14,10),(18,14),(12,17))],im.ell(19,9,3.5,3,HAT)))
    ic('shrimp',lambda im:(bead(im,[(21,8),(12,7),(6,13),(9,20),(16,22)],OR,3.4),im.patch([(15,21),(17,24)],[(22,18),(23,25)],rays(OR,3)),im.tube([(21,8),(25,5),(26,2)],lambda s:.5,OR[3]),im.tube([(21,8),(26,9)],lambda s:.5,OR[3]),im.dot(20,7,'#10121f'),[im.tube([(9+k*2,13+k*2),(12+k*2,15+k*1)],lambda s:.6,OR[1]) for k in range(3)]))
    ic('glow',lambda im:(im.ell(14,14,10,10,hx('#43e6c4'),a=.35),im.ell(14,14,7,7.6,R('#0f8d8a #2ad6b8 #b0ffe0 #ffffff'),bias=.15),im.tube([(14,21),(11,25)],lambda s:.8,TE[2]),im.tube([(15,21),(18,25)],lambda s:.8,TE[2])))
    ic('lure',lambda im:(im.poly([(4,14),(10,8),(20,9),(24,14),(20,19),(10,20)],lambda x,y:np.where((y<14)[...,None],ramp(RD,.95-(y-8)*.06,x,y),ramp(ST,1.25-(y-10)*.05,x,y))),im.dot(20,12,'#10121f'),im.dot(21,12,'#ffffff'),im.patch([(5,13),(5,15)],[(1,8),(0,14),(1,20)],rays(R('#c98a20 #ffe58a'),3)),im.tube([(14,20),(14,24),(11,24)],lambda s:.6,ST[3])))
    ic('star',lambda im:(im.poly([(14+np.cos(a)*r,15+np.sin(a)*r) for k in range(10) for a,r in [(-pi/2+k*pi/5,11 if k%2==0 else 5)]],lambda x,y:ramp(R('#d862b8 #ff9f8a #ffe08a #ffffff'),1-(np.hypot(x-13,y-12)/14),x,y,.4)),im.dot(12,11,'#ffffff')))
    ic('rod',lambda im:(im.tube([(4,24),(14,13),(23,4)],lambda s:1.7*(1-s)+.6,sw(R('#4a2f1e #8a5c34 #d9a86a'),.5,.4)),im.ell(10,20,3.6,3.6,ST),im.tube([(23,4),(25,12),(24,18)],lambda s:.4,'#ffffff'),im.ell(24,19,1.6,1.6,RD)))
    ic('reel',lambda im:(im.ell(13,14,9.5,9.5,ST),im.ell(13,14,6,6,R('#7a4a08 #f0b02a #fff3b0')),im.ell(13,14,2.3,2.3,ST[0]),im.tube([(13,14),(22,20)],lambda s:1.4,ST[4]),im.ell(23,21,2.6,2.6,RD)))
    ic('line',lambda im:(im.fill((np.abs(im.grid()[0]-13.5)<7)&(np.abs(im.grid()[1]-14)<7),ramp(BL,.55+.35*((im.grid()[1]%3)==0)-.03*(im.grid()[0]-13),*im.grid())),[im.poly([(4,y),(23,y),(23,y+3),(4,y+3)],WD[3]) for y in(4,21)],im.tube([(20,12),(25,15),(24,24)],lambda s:.5,BL[3])))
    ic('sonar',lambda im:(im.poly([(4,4),(24,4),(24,22),(4,22)],ST[1]),im.poly([(6,6),(22,6),(22,18),(6,18)],'#0b3a3a'),[im.fill((np.abs(np.hypot(im.grid()[0]-14,im.grid()[1]-18)-r)<.6)&(im.grid()[1]<=18)&(np.abs(im.grid()[0]-14)<8)&(im.grid()[1]>5),hx('#3ae0a0'),.8) for r in(4,8,12)],im.ell(17,11,1.6,1.4,hx('#d6ff9a')),im.dot(9,20,'#ff6b5a'),im.dot(12,20,'#ffe27a'),im.tube([(14,22),(14,26)],lambda s:2.5,ST[2])))
    ic('box',lambda im:(im.poly([(3,11),(25,11),(24,24),(4,24)],lambda x,y:ramp(BL,.8-(y-11)*.035-.2*(x>19),x,y,.3)),im.poly([(2,6),(26,6),(26,11),(2,11)],lambda x,y:ramp(R('#a7b5bf #eef6f2 #ffffff'),.95-(y-6)*.1,x,y)),im.poly([(12,10),(16,10),(16,14),(12,14)],'#f0b02a'),im.tube([(8,6),(9,2),(19,2),(20,6)],lambda s:.9,ST[2])))
    ic('coin',lambda im:(im.ell(14,14,10.5,10.5,R('#a8650f #e89c1e #ffd04a #fff0a0'),bias=.12),im.fill((np.abs(np.hypot(im.grid()[0]-13.5,im.grid()[1]-13.5)-7.6)<.55),hx('#c67c14')),im.patch([(9,14),(10,14)],[(5+4,9),(9,19)],rays(R('#a8650f'),2)),im.ell(15,14,4.2,2.6,hx('#a8650f')),im.poly([(11,14),(7,11),(7,17)],hx('#a8650f')),im.dot(17,13,'#fff0a0')))
    ic('book',lambda im:(im.poly([(4,5),(22,3),(24,23),(6,25)],lambda x,y:ramp(TE,.6-.012*(x-4)-.01*(y-5),x,y)),im.poly([(7,24),(24,22),(24,25),(8,27)],'#fff6e0'),im.ell(14,13,4.6,3,OR),im.poly([(10,13),(6,10),(6,16)],OR[2]),im.dot(16,12,'#10121f')))
    ic('quest',lambda im:(im.poly([(6,4),(22,4),(22,24),(6,24)],lambda x,y:ramp(PL,.95-(y-4)*.012,x,y)),[im.poly([(9,a),(19-a%3,a),(19-a%3,a+1),(9,a+1)],'#a5795a') for a in(10,14,18)],im.ell(14,4,3,3,RD),im.ell(6,24,2.4,2.4,PL),im.ell(22,24,2.4,2.4,PL)))
    ic('bed',lambda im:(im.poly([(3,14),(25,14),(25,21),(3,21)],lambda x,y:ramp(VI,.7-(y-14)*.05,x,y)),im.poly([(3,8),(5,8),(5,24),(3,24)],WD[3]),im.poly([(23,12),(25,12),(25,24),(23,24)],WD[3]),im.ell(9,13,4,2.6,R('#c3cfe8 #ffffff')),im.ell(20,6,3.6,3.6,hx('#ffe58a')),im.ell(21.5,5,2.8,2.8,hx('#22324f'))))
    ic('boat',lambda im:(im.poly([(3,17),(25,17),(21,24),(7,24)],lambda x,y:ramp(WD,.85-(y-17)*.07,x,y)),im.poly([(13,3),(13,15),(22,15)],lambda x,y:ramp(R('#c9a9a0 #fff9ec'),.8,x,y)),im.poly([(12,5),(12,15),(5,15)],RD[2]),im.tube([(12.5,2),(12.5,17)],lambda s:.7,WD[1])))
    ic('cog',lambda im:([im.tube([(14+np.cos(a)*6,14+np.sin(a)*6),(14+np.cos(a)*11,14+np.sin(a)*11)],lambda s:2.2,ST[2]) for a in np.arange(8)*pi/4],im.ell(14,14,8.4,8.4,ST),im.ell(14,14,3.2,3.2,hx('#22304a'))))
    ic('sell',lambda im:(im.ell(13,16,9,8.6,WD),im.poly([(8,8),(18,8),(16,4),(10,4)],WD[3]),im.tube([(8,8.5),(18,8.5)],lambda s:1,RD[2]),im.ell(13,17,4.4,4.4,R('#a8650f #ffd04a #fff0a0'))))
    ic('lampon',lambda im:(im.ell(14,13,10,10,hx('#ffe58a'),a=.4),im.ell(14,13,6,6.6,R('#e8862a #ffd45a #fff6c0 #ffffff'),bias=.15),im.poly([(9,5),(19,5),(17,8),(11,8)],WD[2]),im.poly([(10,18),(18,18),(17,22),(11,22)],WD[2])))
    o=np.zeros((S,S*len(names),4),np.uint8); [o.__setitem__((slice(None),slice(k*S,k*S+S)),c.rgba()) for k,c in enumerate(cells)]; Image.fromarray(o).save(A+'icons.png'); json.dump(names,open(A+'icons.json','w'))
def harbor():
    W,H=760,360; im=Img(W,H); li=Img(W,H); x,y=im.grid(); X=np.arange(W); Q=236                                       # quay level
    for b,am,sd,c in((96,70,3,R('#7fa9cf #98bfd6 #bcdcdc')),(128,54,8,R('#4f8a94 #68a596 #93c7a2')),(166,40,15,R('#2f6b52 #4a9258 #80bc66 #b3dc82'))):
        n=vnoise(W,1,130,sd+2,5)[0]; gy=b-(n-.45)*am*1.7; m=y>gy[None,:]; im.fill(m&(y<Q+4),ramp(c,.8-(y-gy[None,:])*.011+(vnoise(W,H,16,sd,3,2)-.5)*.6,x,y,.7))
        if sd>3: [ (pine(im,a,gy[a]+5,14+rg.random()*16,c) if q%3 else tree(im,a,gy[a]+4,16+rg.random()*12,c,q)) for q,a in enumerate(rg.integers(0,W,70))]
    def house(X0,Y,w,h,wall,roof,rh,ov=7,win=(),door=None,plank=1,dormer=0,chim=0):
        L=Img(W,H); 
        if chim: L.poly([(X0+w-20,Y-h-rh-8),(X0+w-10,Y-h-rh-8),(X0+w-10,Y-h),(X0+w-20,Y-h)],lambda a,b:ramp(ST,.7-.2*((b%5)<1)-.1*((a+(b//5)*3)%6<1),a,b))
        L.poly([(X0,Y-h),(X0+w,Y-h),(X0+w,Y),(X0,Y)],lambda a,b:ramp(wall,.8-.0035*(a-X0)-.28*np.exp(-(b-(Y-h))/6)-(.2*(((b if plank==1 else a)%6)<1))+(vnoise(W,H,4,9,2)-.5)*.3-.12*(b>Y-7),a,b,.4))
        for a in(X0,X0+w): L.tube([(a,Y-h),(a,Y)],lambda s:2,sw(WD,.55,0)); 
        L.tube([(X0,Y-1),(X0+w,Y-1)],lambda s:2.4,sw(ST,.6,0))
        rf=[(X0-ov,Y-h+3),(X0+w*.12,Y-h-rh),(X0+w*.88,Y-h-rh),(X0+w+ov,Y-h+3)]
        def rr(a,b): row=np.floor((b-(Y-h-rh))/5); u=((a+(row%2)*4)%8)/8; v=((b-(Y-h-rh))%5)/5; return ramp(roof,.82-(b-(Y-h-rh))/rh*.28-.3*(v>.78)-.16*(u<.14)+.08*(np.sin(row*3+np.floor((a+(row%2)*4)/8)*7)),a,b,.35)
        L.poly(rf,rr); L.tube([(X0+w*.12-3,Y-h-rh),(X0+w*.88+3,Y-h-rh)],lambda s:2.2,sw(roof,.75,0)); L.tube([(X0-ov,Y-h+4),(X0+w+ov,Y-h+4)],lambda s:1.5,sw(WD,.5,0))
        if dormer: a=X0+w*.5; b=Y-h-rh*.35; L.poly([(a-9,b),(a-9,b-11),(a+9,b-11),(a+9,b)],PL[2]); L.poly([(a-13,b-9),(a,b-21),(a+13,b-9)],rr); wn(L,a-5,b-9,10,8)
        for q in win: wn(L,X0+q[0],Y+q[1],*(q[2:] or (13,15)))
        if door: a=X0+door; L.poly([(a-8,Y-1),(a-8,Y-20),(a-5,Y-25),(a+5,Y-25),(a+8,Y-20),(a+8,Y-1)],lambda p,q:ramp(WD,.5-.25*((p%4)<1)-.01*(q-Y+25),p,q)); L.dot(a+5,Y-11,'#ffd04a'); L.tube([(a-9,Y),(a-9,Y-21),(a,Y-27),(a+9,Y-21),(a+9,Y)],lambda s:1,WD[4])
        L.outline(.3); im.over(L)
    def wn(L,a,b,w=13,h=15):
        a,b=int(a),int(b); L.poly([(a-1,b-1),(a+w,b-1),(a+w,b+h),(a-1,b+h)],WD[4]); g=(x>=a)&(x<a+w-0)&(y>=b)&(y<b+h); L.fill(g,ramp(BL,.55+.4*(((x+y)%14)<4),x,y)); bar=g&((x==a+w//2)|(y==b+h//2)); L.fill(bar,WD[4]); li.fill(g&~bar,hx('#ffcf6a'),.95); 
        for k in range(1,5): r_=(x>=a-k*3)&(x<a+w+k*3)&(y>=b-k*3)&(y<b+h+k*3); li.fill(r_&(li.a<.05),hx('#ff9d3a'),.16-.035*k)
        L.poly([(a-2,b+h),(a+w+1,b+h),(a+w,b+h+3),(a-1,b+h+3)],WD[2]); [L.ell(a+1+k*3,b+h-1,1.6,1.5,(PK,YE,RD)[k%3]) for k in range(w//3)]
    house(612,Q,96,50,PL,RD,34,win=((12,-36),(70,-36)),door=48,plank=0,dormer=1,chim=1)                     # inn
    house(262,Q,104,62,R('#4a7a80 #6fa7a0 #a4d2bd #d8f0d8'),OR,34,win=((10,-50),(82,-50),(10,-26),(82,-26)),door=52,dormer=1)          # tackle
    # museum
    L=Img(W,H); M=R('#8a8aa0 #b9b6bd #e2dccf #fff8e6'); a0,w=488,106
    L.poly([(a0,Q-62),(a0+w,Q-62),(a0+w,Q),(a0,Q)],lambda a,b:ramp(M,.6-.15*((b%9)<1)-.1*(((a+(b//9)*7)%15)<1)-.2*np.exp(-(b-Q+62)/7),a,b,.4)); L.poly([(a0-8,Q-62),(a0+w/2,Q-98),(a0+w+8,Q-62)],lambda a,b:ramp(M,.75-.004*(a-a0),a,b,.4)); L.poly([(a0+10,Q-65),(a0+w/2,Q-90),(a0+w-10,Q-65)],lambda a,b:ramp(BL,.55,a,b)); L.ell(a0+w/2-2,Q-74,12,6,YE); L.poly([(a0+w/2-12,Q-74),(a0+w/2-21,Q-80),(a0+w/2-21,Q-68)],YE[2]); L.dot(a0+w/2+5,Q-76,'#10121f')
    L.poly([(a0-9,Q-66),(a0+w+9,Q-66),(a0+w+7,Q-60),(a0-7,Q-60)],M[3]); 
    for k in range(5): c=a0+8+k*22.5; L.poly([(c-5,Q-58),(c+5,Q-58),(c+4,Q-4),(c-4,Q-4)],lambda a,b:ramp(M,.95-.09*np.abs(a-c+1.5)-.12*(((a-c+20)%3)<1),a,b,.3)); L.poly([(c-7,Q-60),(c+7,Q-60),(c+6,Q-56),(c-6,Q-56)],M[3]); L.poly([(c-6,Q-4),(c+6,Q-4),(c+7,Q),(c-7,Q)],M[2])
    L.poly([(a0+44,Q-1),(a0+44,Q-34),(a0+62,Q-34),(a0+62,Q-1)],BL[0]); L.outline(.3); im.over(L); g=(x>a0+45)&(x<a0+61)&(y>Q-33)&(y<Q); li.fill(g,ramp(R('#2ad6b8 #8eedff #e8fff8'),.4+.5*np.sin(x*.5+y*.4)*.5,x,y),.8)
    # sonar tower
    L=Img(W,H); c=428; L.poly([(c-24,Q),(c-20,Q-70),(c+20,Q-70),(c+24,Q)],lambda a,b:ramp(R('#4f6a8a #86a5b8 #c5dcdc #f4fff6'),.85-np.abs(a-c+5)*.022-.16*((b%8)<1)-.09*(((a+(b//8)*5)%11)<1),a,b,.4)); L.fill((np.abs(x-c)<23)&(y>Q-52)&(y<Q-44),RD[2]); L.ell(c,Q-70,24,17,BL); L.fill((np.abs(x-c)<=24)&(y>=Q-71)&(y<Q-66),ST[3]); L.tube([(c+2,Q-86),(c+4,Q-104)],lambda s:1.2,ST[2]); L.patch([(c-14,Q-112),(c+12,Q-122)],[(c-4,Q-100),(c+12,Q-106)],lambda S_,T,a,b:ramp(ST,.95-.5*T,a,b,.4)); L.tube([(c+2,Q-112),(c-6,Q-126)],lambda s:.7,ST[4]); L.ell(c-6,Q-127,2,2,RD); li.ell(c-6,Q-127,3,3,hx('#ff6b5a')); L.poly([(c-8,Q),(c-8,Q-22),(c+8,Q-22),(c+8,Q)],WD[2]); L.outline(.3); wn(L,c-15,Q-41,10,12); wn(L,c+5,Q-41,10,12); im.over(L)
    # market stall
    L=Img(W,H); a0,w=156,92; L.poly([(a0+4,Q-52),(a0+w-4,Q-52),(a0+w-4,Q),(a0+4,Q)],lambda a,b:ramp(WD,.35-.15*((a%7)<1),a,b)); [L.tube([(a,Q-56),(a,Q)],lambda s:2,sw(WD,.65,0)) for a in(a0+3,a0+w-3)]; L.poly([(a0,Q-22),(a0+w,Q-22),(a0+w-3,Q),(a0+3,Q)],lambda a,b:ramp(WD,.75-.25*(((b-Q+22)%7)<1),a,b)); L.poly([(a0+3,Q-29),(a0+w-3,Q-29),(a0+w,Q-21),(a0,Q-21)],lambda a,b:ramp(R('#8fd0e6 #d8f6ff #ffffff'),.6+.5*(vnoise(W,H,3,4,2)-.5),a,b,.5))
    for k,p in enumerate((RD,TE,OR,BL,YE)): a=a0+13+k*16; L.ell(a,Q-28,6,3.2,p); L.poly([(a-5,Q-28),(a-9,Q-31),(a-9,Q-25)],p[2]); L.dot(a+3,Q-29,'#10121f')
    def aw(S_,T,a,b): return np.where((((S_*8)%2)<1)[...,None],ramp(R('#9ab0cc #e2ebf0 #ffffff'),.95-.45*T,a,b,.3),ramp(RD,.85-.4*T,a,b,.3))
    L.patch([(a0+4,Q-68),(a0+w-4,Q-68)],[(a0-8,Q-44),(a0+w+8,Q-44)],aw,scal=.12,nr=16); L.outline(.3); im.over(L); [ (im.ell(a,Q-39,3,3.6,R('#e8862a #ffd45a #fff6c0')),li.ell(a,Q-39,4,4.6,hx('#ffe08a')),li.ell(a,Q-37,15,15,hx('#ff9d3a'),a=.2)) for a in(a0+16,a0+46,a0+76)]
    # quest board
    L=Img(W,H); a0=92; [L.tube([(a,Q-46),(a,Q)],lambda s:2,sw(WD,.6,0)) for a in(a0,a0+44)]; L.poly([(a0-3,Q-48),(a0+47,Q-48),(a0+47,Q-14),(a0-3,Q-14)],lambda a,b:ramp(WD,.6-.2*(((b-Q)%8)<1),a,b)); L.poly([(a0-9,Q-47),(a0+22,Q-62),(a0+53,Q-47)],lambda a,b:ramp(GR,.75-.2*((b%4)<1),a,b)); [ (L.poly([(a,b),(a+c,b+1),(a+c,b+d),(a,b+d)],PL[3]),[L.fill((y==b+3+k*3)&(x>a+1)&(x<a+c-2),PL[0]) for k in range(int(d/4))],L.dot(a+c//2,b,'#dd4a43')) for a,b,c,d in((a0+2,Q-44,11,14),(a0+17,Q-43,12,11),(a0+32,Q-44,11,15),(a0+6,Q-28,13,11),(a0+24,Q-29,11,12))]; L.outline(.3); im.over(L)
    # quay + promenade
    im.fill((y>=Q)&(y<Q+16),ramp(R('#8d7a6c #b39d86 #d8c4a2 #f0e2bf'),.72-(y-Q)*.02-.22*(((x+(y//4)*9)%18)<1)-.2*((y%4)==0),x,y,.4)); m=(y>=Q+16)&(y<Q+46); v,e,dx,dy=vor(W,H,20,11,8); im.fill(m,ramp(ST,.62-(y-Q-16)*.012+(v-.5)*.3-.2*dy-.3*(e<.13),x,y,.5)); im.fill((y>=Q+14)&(y<Q+19),ramp(PL,.8-(y-Q-14)*.13,x,y)); im.fill(m&(y>Q+36+4*vnoise(W,1,8,3,2)[0][None,:]),ramp(GR,.5-(y-Q-36)*.03,x,y,.6),.85)
    def lp(a): L=Img(W,H); L.tube([(a,Q+2),(a,Q-52)],lambda s:1.5,sw(ST,.4,0)); L.ell(a,Q-57,4.6,5.6,R('#e8862a #ffd45a #fff6c0 #ffffff')); L.poly([(a-6,Q-61),(a,Q-68),(a+6,Q-61)],ST[1]); L.outline(.3); im.over(L); li.ell(a,Q-57,5,6,hx('#fff0b0')); [li.ell(a,Q-55,r_,r_,hx('#ffb04a'),a=.1) for r_ in(12,20,28)]
    [lp(a) for a in(148,376,480,606,718,44)]
    for a in (30,60,722,742): tree(im,a,Q+1,44,GR,a)
    for a,p in((246,WD),(255,WD),(372,BL),(600,WD)): L=Img(W,H); L.fill((np.abs(x-a)<6)&(y>Q-13)&(y<Q+2),ramp(p,.75-(x-a+6)*.04-.3*((y-Q+13)%6==1),x,y)); L.outline(.3); im.over(L)
    # pier
    L=Img(W,H); p0,p1=282,474
    for a in range(p0+6,p1,30): L.tube([(a,Q+58),(a,Q+112)],lambda s:4,lambda S_,V,p,q:ramp(WD,.5-.25*V-.3*S_,p,q,.4))
    L.poly([(p0+14,Q+16),(p1-14,Q+16),(p1+10,Q+66),(p0-10,Q+66)],lambda a,b:ramp(WD,.78+(vnoise(W,H,5,4,2,3)-.5)*.35-.3*(((b-Q-16)%8)<1.1)-.004*(b-Q),a,b,.4)); L.poly([(p0-10,Q+66),(p1+10,Q+66),(p1+10,Q+74),(p0-10,Q+74)],lambda a,b:ramp(WD,.42-.15*((a%23)<1),a,b)); L.outline(.3); im.over(L)
    for a in (p0-4,p1+4): L=Img(W,H); L.tube([(a,Q+50),(a,Q+82)],lambda s:4.6,sw(WD,.7,-.3)); L.ell(a,Q+50,5,2.4,WD[4]); [L.tube([(a-5,Q+58+k*3),(a+5,Q+59+k*3)],lambda s:1.2,HAT[2-k%2]) for k in range(3)]; L.outline(.3); im.over(L)
    save(im,'harbor.png',250); 
    g=li.a>0; save(li,'harbor_lights.png')
def men():
    P=['hold','reel','wind','happy']; o=np.zeros((56*4,56*4,4),np.uint8)
    for r_,p in enumerate(P):
        for f in range(4): o[r_*56:r_*56+56,f*56:f*56+56]=man(p,f,0).rgba()
    Image.fromarray(o).save(A+'angler.png')
if __name__=='__main__':
    for f in (sys.argv[1:] or ['men','rods','boats','fx','icons','harbor']): globals()[f]()
