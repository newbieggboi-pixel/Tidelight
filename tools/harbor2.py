# ท่าเรือมุมสูง 960x480: ลานสองระดับ แถวหลังฐาน y=262 แถวหน้าฐาน y=358 ถนนกลางลงสะพาน ฝั่งขวาน้ำเว้าเข้ามาให้เรือจอด | ส่วนที่เป็นทะเลปล่อยโปร่ง เกมวาดน้ำเคลื่อนไหวไว้ข้างใต้
from props import *
W,H=960,480; B_,F_=262,358; QE,QR,STEP=398,322,604      # ขอบท่าซ้าย / ขอบท่าขวา / จุดหักมุม
im=Img(W,H); li=Img(W,H); x,y=im.grid(); rg=np.random.default_rng(5); PV=R('#8d7a6c #b39d86 #d8c4a2 #f0e2bf'); LAWN=R('#2f6b52 #4a9258 #6fb060 #9fd07c')
VI=R('#3b1f5c #6b3a96 #a05cc4 #d79be8'); CR=R('#b98a86 #e6bfae #fbe3cc #fff6e6'); RB=R('#6b0f2c #b81f45 #ef4a68 #ff9aa8 #ffe0e2')
def glow(cx,cy,r,a=.1,c='#ffb04a'): [li.ell(cx,cy,q,q,hx(c),a=a) for q in(r*.45,r*.72,r)]
def wn(L,a,b,w=13,h=15):
    a,b=int(a),int(b); L.poly([(a-1,b-1),(a+w,b-1),(a+w,b+h),(a-1,b+h)],WD[4]); g=(x>=a)&(x<a+w)&(y>=b)&(y<b+h); L.fill(g,ramp(BL,.55+.4*(((x+y)%14)<4),x,y)); bar=g&((x==a+w//2)|(y==b+h//2)); L.fill(bar,WD[4]); li.fill(g&~bar,hx('#ffcf6a'),.95)
    for k in range(1,5): r_=(x>=a-k*3)&(x<a+w+k*3)&(y>=b-k*3)&(y<b+h+k*3); li.fill(r_&(li.a<.05),hx('#ff9d3a'),.16-.035*k)
    L.poly([(a-2,b+h),(a+w+1,b+h),(a+w,b+h+3),(a-1,b+h+3)],WD[2]); [L.ell(a+1+k*3,b+h-1,1.6,1.5,(PK,YE,RD)[k%3]) for k in range(w//3)]
def shade(a,b,Y,h=7): im.fill((np.abs((x-(a+b)/2)/((b-a)/2+5))**4+np.abs((y-Y-1)/h)**2<1),hx('#1d3340'),.3)
def house(X0,Y,w,h,wall,roof,rh,ov=7,win=(),door=None,plank=1,dormer=0,chim=0,extra=None):
    shade(X0-4,X0+w+4,Y); L=Img(W,H)
    if chim: L.poly([(X0+w-20,Y-h-rh-8),(X0+w-10,Y-h-rh-8),(X0+w-10,Y-h),(X0+w-20,Y-h)],lambda a,b:ramp(ST,.7-.2*((b%5)<1)-.1*((a+(b//5)*3)%6<1),a,b))
    L.poly([(X0,Y-h),(X0+w,Y-h),(X0+w,Y),(X0,Y)],lambda a,b:ramp(wall,.8-.0035*(a-X0)-.28*np.exp(-(b-(Y-h))/6)-(.2*(((b if plank==1 else a)%6)<1))+(vnoise(W,H,4,9,2)-.5)*.3-.12*(b>Y-7),a,b,.4))
    for a in(X0,X0+w): L.tube([(a,Y-h),(a,Y)],lambda s:2,sw(WD,.55,0))
    L.tube([(X0,Y-1),(X0+w,Y-1)],lambda s:2.4,sw(ST,.6,0)); rf=[(X0-ov,Y-h+3),(X0+w*.12,Y-h-rh),(X0+w*.88,Y-h-rh),(X0+w+ov,Y-h+3)]
    def rr(a,b): row=np.floor((b-(Y-h-rh))/5); u=((a+(row%2)*4)%8)/8; v=((b-(Y-h-rh))%5)/5; return ramp(roof,.82-(b-(Y-h-rh))/rh*.28-.3*(v>.78)-.16*(u<.14)+.08*(np.sin(row*3+np.floor((a+(row%2)*4)/8)*7)),a,b,.35)
    L.poly(rf,rr); L.tube([(X0+w*.12-3,Y-h-rh),(X0+w*.88+3,Y-h-rh)],lambda s:2.2,sw(roof,.75,0)); L.tube([(X0-ov,Y-h+4),(X0+w+ov,Y-h+4)],lambda s:1.5,sw(WD,.5,0))
    if dormer: a=X0+w*.5; b=Y-h-rh*.35; L.poly([(a-9,b),(a-9,b-11),(a+9,b-11),(a+9,b)],PL[2]); L.poly([(a-13,b-9),(a,b-21),(a+13,b-9)],rr); wn(L,a-5,b-9,10,8)
    for q in win: wn(L,X0+q[0],Y+q[1],*(q[2:] or (13,15)))
    if door: a=X0+door; L.poly([(a-8,Y-1),(a-8,Y-20),(a-5,Y-25),(a+5,Y-25),(a+8,Y-20),(a+8,Y-1)],lambda p,q:ramp(WD,.5-.25*((p%4)<1)-.01*(q-Y+25),p,q)); L.dot(a+5,Y-11,'#ffd04a'); L.tube([(a-9,Y),(a-9,Y-21),(a,Y-27),(a+9,Y-21),(a+9,Y)],lambda s:1,WD[4])
    if extra: extra(L)
    L.outline(.3); im.over(L)
# ---------- ฉากหลัง: ภูเขา เนิน ป่า
G0=B_-20
for b,am,sd,c in((112,64,3,R('#7fa9cf #98bfd6 #bcdcdc')),(146,46,8,R('#4f8a94 #68a596 #93c7a2')),(190,34,15,LAWN)):
    n=vnoise(W,1,130,sd+2,5)[0]; gy=b-(n-.45)*am*1.7; m=y>gy[None,:]; im.fill(m&(y<G0+60),ramp(c,.8-(y-gy[None,:])*.011+(vnoise(W,H,16,sd,3,2)-.5)*.6,x,y,.7))
    if sd>3: [(pine(im,a,gy[a]+5,14+rg.random()*16,c) if q%3 else tree(im,a,gy[a]+4,16+rg.random()*12,c,q)) for q,a in enumerate(rg.integers(0,W,84))]
# ---------- พื้น: สนาม ถนนสองเส้น และลานกลาง
land=(y>=G0)&np.where(x<STEP,y<QE,y<QR); im.fill(land,ramp(LAWN,.62+(vnoise(W,H,9,21,3)-.5)*.75-.1*((x*7+y*13)%23==0),x,y,.55))
wob=(vnoise(W,H,14,31,2)-.5)*7; road=((y>B_-3+wob*.2)&(y<B_+30+wob*.5))|((np.abs(x-502)<62+wob)&(y>B_))|((y>F_+3+wob*.4)&(x<STEP))|((y>QR-22+wob*.3)&(x>=STEP-6)); road&=land
v,e,dx,dy=vor(W,H,13,17,8); im.fill(road,ramp(PV,.7+(v-.5)*.34-.32*(e<.13)-.1*dy-.0006*(y-B_),x,y,.4)); ed=cv2.dilate((~road&land).astype(np.uint8),np.ones((3,3)))>0; im.fill(ed&road,PV[0],.75)
for a,b in [(int(rg.integers(0,W)),int(rg.integers(B_+30,F_+8))) for _ in range(420)]:
    if land[b,a] and not road[b,a]: im.dot(a,b,('#fff6d0','#ff9ec0','#ffd04a','#d8f0a0','#d8f0a0')[(a+b)%5]); 
# ลานวงกลมกลางทาง
q=np.hypot((x-502)/46,(y-318)/15); im.fill(q<1,ramp(PV,.95-.35*((q>.86))-.22*((q>.5)&(q<.58))-.12*(((np.arctan2(y-318,x-502)*12/pi)%2)<.18),x,y,.35))
# ---------- กำแพงท่าและขอบหิน
v,e,dx,dy=vor(W,H,18,11,8)
for m,y0 in(((x<STEP)&(y>=QE)&(y<QE+22),QE),((x>=STEP)&(y>=QR)&(y<QR+22),QR)): im.fill(m,ramp(ST,.62-(y-y0)*.014+(v-.5)*.3-.2*dy-.3*(e<.13),x,y,.5)); im.fill(m&(y>y0+15+3*vnoise(W,1,8,3,2)[0][None,:]),ramp(GR,.5-(y-y0-15)*.04,x,y,.6),.85); im.fill(m&(y<y0+5),ramp(PL,.85-(y-y0)*.13-.2*((x%17)<1),x,y))
im.fill((x>=STEP-5)&(x<STEP)&(y>=QR)&(y<QE+2),ramp(PL,.8-.2*((y%13)<1)-.05*(x-STEP+5),x,y)); im.fill((x>=STEP)&(x<STEP+3)&(y>=QR+22)&(y<QE+22),ramp(ST,.35,x,y))
for m,y0 in((x<STEP,QE+22),(x>=STEP,QR+22)): im.fill(m&(y>=y0)&(y<y0+2+(np.sin(x*.35)+np.sin(x*.13))*.7),hx('#d8fff4'),.75)
def lp(a,Y): 
    L=Img(W,H); L.tube([(a,Y),(a,Y-46)],lambda s:1.5,sw(ST,.4,0)); L.ell(a,Y,4,1.8,ST[1]); L.ell(a,Y-50,4.6,5.6,R('#e8862a #ffd45a #fff6c0 #ffffff')); L.poly([(a-6,Y-54),(a,Y-61),(a+6,Y-54)],ST[1]); L.outline(.3); im.over(L); li.ell(a,Y-50,5,6,hx('#fff0b0')); glow(a,Y-48,28); li.ell(a,Y,30,9,hx('#ffb04a'),a=.13)
# ---------- แถวหลัง
[tree(im,a,B_-2,s,GR,a) for a,s in((30,46),(84,38),(128,44),(196,38),(382,40),(412,34),(590,40),(752,38),(840,44),(888,40),(938,46))]
lp(216,B_+2); lp(400,B_+2); lp(604,B_+2); lp(746,B_+2)
house(244,B_,104,62,R('#4a7a80 #6fa7a0 #a4d2bd #d8f0d8'),OR,34,win=((10,-50),(82,-50),(10,-26),(82,-26)),door=52,dormer=1)
house(630,B_,96,50,PL,RD,34,win=((12,-36),(70,-36)),door=48,plank=0,dormer=1,chim=1)
def museum(a0,Q,w=106):
    shade(a0-8,a0+w+8,Q); L=Img(W,H); M=R('#8a8aa0 #b9b6bd #e2dccf #fff8e6')
    L.poly([(a0,Q-62),(a0+w,Q-62),(a0+w,Q),(a0,Q)],lambda a,b:ramp(M,.6-.15*((b%9)<1)-.1*(((a+(b//9)*7)%15)<1)-.2*np.exp(-(b-Q+62)/7),a,b,.4)); L.poly([(a0-8,Q-62),(a0+w/2,Q-98),(a0+w+8,Q-62)],lambda a,b:ramp(M,.75-.004*(a-a0),a,b,.4)); L.poly([(a0+10,Q-65),(a0+w/2,Q-90),(a0+w-10,Q-65)],lambda a,b:ramp(BL,.55,a,b)); L.ell(a0+w/2-2,Q-74,12,6,YE); L.poly([(a0+w/2-12,Q-74),(a0+w/2-21,Q-80),(a0+w/2-21,Q-68)],YE[2]); L.dot(a0+w/2+5,Q-76,'#10121f'); L.poly([(a0-9,Q-66),(a0+w+9,Q-66),(a0+w+7,Q-60),(a0-7,Q-60)],M[3])
    for k in range(5): c=a0+8+k*22.5; L.poly([(c-5,Q-58),(c+5,Q-58),(c+4,Q-4),(c-4,Q-4)],lambda a,b:ramp(M,.95-.09*np.abs(a-c+1.5)-.12*(((a-c+20)%3)<1),a,b,.3)); L.poly([(c-7,Q-60),(c+7,Q-60),(c+6,Q-56),(c-6,Q-56)],M[3]); L.poly([(c-6,Q-4),(c+6,Q-4),(c+7,Q),(c-7,Q)],M[2])
    L.poly([(a0+44,Q-1),(a0+44,Q-34),(a0+62,Q-34),(a0+62,Q-1)],BL[0]); [L.poly([(a0-6-k*3,Q+k*3),(a0+w+6+k*3,Q+k*3),(a0+w+8+k*3,Q+3+k*3),(a0-8-k*3,Q+3+k*3)],M[3-k]) for k in(0,1)]; L.outline(.3); im.over(L); g=(x>a0+45)&(x<a0+61)&(y>Q-33)&(y<Q); li.fill(g,ramp(R('#2ad6b8 #8eedff #e8fff8'),.4+.5*np.sin(x*.5+y*.4)*.5,x,y),.8)
museum(449,B_)
def sonar(c,Q):
    shade(c-24,c+24,Q); L=Img(W,H); L.poly([(c-24,Q),(c-20,Q-70),(c+20,Q-70),(c+24,Q)],lambda a,b:ramp(R('#4f6a8a #86a5b8 #c5dcdc #f4fff6'),.85-np.abs(a-c+5)*.022-.16*((b%8)<1)-.09*(((a+(b//8)*5)%11)<1),a,b,.4)); L.fill((np.abs(x-c)<23)&(y>Q-52)&(y<Q-44),RD[2]); L.ell(c,Q-70,24,17,BL); L.fill((np.abs(x-c)<=24)&(y>=Q-71)&(y<Q-66),ST[3]); L.tube([(c+2,Q-86),(c+4,Q-104)],lambda s:1.2,ST[2]); L.patch([(c-14,Q-112),(c+12,Q-122)],[(c-4,Q-100),(c+12,Q-106)],lambda S_,T,a,b:ramp(ST,.95-.5*T,a,b,.4)); L.tube([(c+2,Q-112),(c-6,Q-126)],lambda s:.7,ST[4]); L.ell(c-6,Q-127,2,2,RD); li.ell(c-6,Q-127,3,3,hx('#ff6b5a')); L.poly([(c-8,Q),(c-8,Q-22),(c+8,Q-22),(c+8,Q)],WD[2]); L.outline(.3); wn(L,c-15,Q-41,10,12); wn(L,c+5,Q-41,10,12); im.over(L)
sonar(796,B_)
# ---------- แถวหน้า
[tree(im,a,Y,s,GR,a) for a,Y,s in((20,322,48),(92,312,40),(142,F_-4,40),(56,F_+6,50))]
def stall(a0,Q,w=92):
    shade(a0-6,a0+w+6,Q); L=Img(W,H); L.poly([(a0+4,Q-52),(a0+w-4,Q-52),(a0+w-4,Q),(a0+4,Q)],lambda a,b:ramp(WD,.35-.15*((a%7)<1),a,b)); [L.tube([(a,Q-56),(a,Q)],lambda s:2,sw(WD,.65,0)) for a in(a0+3,a0+w-3)]; L.poly([(a0,Q-22),(a0+w,Q-22),(a0+w-3,Q),(a0+3,Q)],lambda a,b:ramp(WD,.75-.25*(((b-Q+22)%7)<1),a,b)); L.poly([(a0+3,Q-29),(a0+w-3,Q-29),(a0+w,Q-21),(a0,Q-21)],lambda a,b:ramp(R('#8fd0e6 #d8f6ff #ffffff'),.6+.5*(vnoise(W,H,3,4,2)-.5),a,b,.5))
    for k,p in enumerate((RD,TE,OR,BL,YE)): a=a0+13+k*16; L.ell(a,Q-28,6,3.2,p); L.poly([(a-5,Q-28),(a-9,Q-31),(a-9,Q-25)],p[2]); L.dot(a+3,Q-29,'#10121f')
    aw=lambda S_,T,a,b:np.where((((S_*8)%2)<1)[...,None],ramp(R('#9ab0cc #e2ebf0 #ffffff'),.95-.45*T,a,b,.3),ramp(RD,.85-.4*T,a,b,.3)); L.patch([(a0+4,Q-68),(a0+w-4,Q-68)],[(a0-8,Q-44),(a0+w+8,Q-44)],aw,scal=.12,nr=16); L.outline(.3); im.over(L); [(im.ell(a,Q-39,3,3.6,R('#e8862a #ffd45a #fff6c0')),li.ell(a,Q-39,4,4.6,hx('#ffe08a')),li.ell(a,Q-37,15,15,hx('#ff9d3a'),a=.2)) for a in(a0+16,a0+46,a0+76)]
_b=im.rgba().copy()
stall(252,F_)
def board(a0,Q): 
    shade(a0-6,a0+50,Q,5); L=Img(W,H); [L.tube([(a,Q-46),(a,Q)],lambda s:2,sw(WD,.6,0)) for a in(a0,a0+44)]; L.poly([(a0-3,Q-48),(a0+47,Q-48),(a0+47,Q-14),(a0-3,Q-14)],lambda a,b:ramp(WD,.6-.2*(((b-Q)%8)<1),a,b)); L.poly([(a0-9,Q-47),(a0+22,Q-62),(a0+53,Q-47)],lambda a,b:ramp(GR,.75-.2*((b%4)<1),a,b)); [(L.poly([(a,b),(a+c,b+1),(a+c,b+d),(a,b+d)],PL[3]),[L.fill((y==b+3+k*3)&(x>a+1)&(x<a+c-2),PL[0]) for k in range(int(d/4))],L.dot(a+c//2,b,'#dd4a43')) for a,b,c,d in((a0+2,Q-44,11,14),(a0+17,Q-43,12,11),(a0+32,Q-44,11,15),(a0+6,Q-28,13,11),(a0+24,Q-29,11,12))]; L.outline(.3); im.over(L)
board(174,F_)
# ร้านรูบี้: ผนังครีมชมพู หลังคาม่วง กันสาดลายชมพู มีทับทิมใหญ่บนหลังคา
def gem(L,cx,cy,r):
    P=[(cx-r*.62,cy-r*.75),(cx+r*.62,cy-r*.75),(cx+r,cy-r*.2),(cx,cy+r),(cx-r,cy-r*.2)]; L.poly(P,RB[2]); L.poly([P[0],(cx-r*.3,cy-r*.2),P[4]],RB[3]); L.poly([P[0],P[1],(cx+r*.3,cy-r*.2),(cx-r*.3,cy-r*.2)],RB[4]); L.poly([P[1],P[2],(cx+r*.3,cy-r*.2)],RB[2]); L.poly([(cx-r*.3,cy-r*.2),(cx+r*.3,cy-r*.2),P[3]],RB[2]); L.poly([(cx+r*.3,cy-r*.2),P[2],P[3]],RB[1]); L.poly([P[4],(cx-r*.3,cy-r*.2),P[3]],RB[3])
def rx(L):
    aw=lambda S_,T,a,b:np.where((((S_*7)%2)<1)[...,None],ramp(CR,.95-.4*T,a,b,.3),ramp(RB[1:4],.85-.45*T,a,b,.3)); L.poly([(380,F_-33),(429,F_-33),(429,F_-13),(380,F_-13)],lambda a,b:ramp(R('#3b1f5c #54307c #7a4aa0'),.7-.3*((a%9)<1),a,b)); [gem(L,388+k*16,F_-20,5.6) for k in range(3)]; L.poly([(377,F_-14),(431,F_-14),(431,F_-9),(377,F_-9)],WD[3]); L.patch([(376,F_-50),(456,F_-50)],[(369,F_-34),(463,F_-34)],aw,scal=.14,nr=14); gem(L,416,F_-82,17)
house(374,F_,84,48,CR,VI,26,ov=6,win=(),door=68,plank=0,extra=rx); gem(li,416,F_-82,17); glow(416,F_-80,38,.12,'#ff6b8a'); li.fill((x>=380)&(x<428)&(y>=F_-32)&(y<F_-14),hx('#ff9ab8'),.35)
for a,Y,p in((234,F_+2,WD),(243,F_+3,WD),(356,F_+2,BL),(622,B_+36,WD),(860,QR-4,WD),(872,QR-3,BL),(110,QE-8,WD)): L=Img(W,H); L.fill((np.abs(x-a)<6)&(y>Y-15)&(y<=Y),ramp(p,.75-(x-a+6)*.04-.3*((y-Y+15)%6==1),x,y)); L.outline(.3); im.over(L)
_m=(np.abs(im.rgba().astype(int)-_b.astype(int)).sum(2)>0)&(np.arange(H)[:,None]<F_-8)       # ร้านแถวหน้า ใช้บังคนที่เดินถนนแถวหลัง
# แปลงดอกไม้ข้างถนนกลาง และม้านั่ง
for a,b in((558,300),(570,342)): im.ell(a,b,15,5.5,WD[1]); [im.ell(a-11+k*3.7,b-2-(k%2)*2,2.4,2.4,(PK,YE,RD,GR,PK)[(k+a)%5]) for k in range(7)]
def bench(a,b): L=Img(W,H); [L.tube([(a+q,b-5),(a+q,b)],lambda s:1.1,ST[1]) for q in(2,20)]; L.poly([(a,b-7),(a+22,b-7),(a+23,b-3),(a-1,b-3)],lambda p,q:ramp(WD,.8-.3*((q%3)<1),p,q)); L.poly([(a,b-15),(a+22,b-15),(a+22,b-9),(a,b-9)],lambda p,q:ramp(WD,.7-.3*((q%3)<1),p,q)); L.outline(.3); im.over(L)
bench(752,B_+36); bench(120,F_+22)
lp(232,QE-6);  lp(590,QE-6); lp(728,QR-4); lp(836,QR-4); lp(64,QE-6)
for a in(150,330,418,592): L=Img(W,H); L.ell(a,QE+1,4,2,ST[4]); L.tube([(a,QE+1),(a,QE+8)],lambda s:3,sw(ST,.6,-.2)); L.outline(.3); im.over(L)
# ---------- สะพานไม้ มองจากมุมสูง
L=Img(W,H); p0,p1=424,580; e0,e1=QE+2,452
for a in range(p0+4,p1+4,24): L.tube([(a,e1),(a,476)],lambda s:4,lambda S_,V,p,q:ramp(WD,.5-.25*V-.3*S_,p,q,.4))
L.poly([(p0+14,e0),(p1-14,e0),(p1+6,e1),(p0-6,e1)],lambda a,b:ramp(WD,.78+(vnoise(W,H,5,4,2,3)-.5)*.35-.3*(((b-e0)%8)<1.1)-.003*(b-e0),a,b,.4)); L.poly([(p0-6,e1),(p1+6,e1),(p1+6,e1+8),(p0-6,e1+8)],lambda a,b:ramp(WD,.42-.15*((a%23)<1),a,b)); L.outline(.3); im.over(L)
for a in range(p0+4,p1+4,24): im.fill((np.abs(np.hypot((x-a)/6.5,(y-476)/2.2)-1)<.3),hx('#d8fff4'),.7)
for a in(p0-1,p1+1): L=Img(W,H); L.tube([(a,e1-14),(a,e1+16)],lambda s:4.6,sw(WD,.7,-.3)); L.ell(a,e1-14,5,2.4,WD[4]); [L.tube([(a-5,e1-6+k*3),(a+5,e1-5+k*3)],lambda s:1.2,HAT[2-k%2]) for k in range(3)]; L.outline(.3); im.over(L)
save(im,'harbor.png',250); save(li,'harbor_lights.png')

from PIL import Image as _I; from px import *
_o=np.asarray(_I.open('/home/claude/fish/game/assets/harbor.png').convert('RGBA')).copy(); _o[~_m]=0; _I.fromarray(_o).save('/home/claude/fish/game/assets/harbor_front.png')
