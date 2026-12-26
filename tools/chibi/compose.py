import pickle,sys; from ds import *; from bake import CW,CH,OUT
W,H=64,92
def rgb(h): return np.array([int(h[i:i+2],16) for i in(0,2,4)])
SK=[[rgb(c) for c in q.split()] for q in('a8655c e8a08c fbd0bc ffe9dc','a85f45 df9a72 f8c79c ffe3c0','8a4a2c c98352 e8b07c fbd6a6','6e3820 a86638 cf8f58 ecb984','4a2418 7d472c a96c44 cc9466','2e1814 542e24 7c4a38 a56e54')]
HEAD=[(8,17),(6,19),(5,20),(4,21),(4,21),(3,22),(3,22),(3,22),(1,24),(0,25),(0,25),(0,25),(0,25),(0,25),(1,24),(3,22),(3,22),(4,21),(5,20),(7,18)]
class Cv:
    def __init__(s): s.p=np.zeros((H,W,4),np.uint8)
    def px(s,x,y,c): 
        if 0<=x<W and 0<=y<H: s.p[y,x]=[*c,255]
    def rect(s,x0,y0,x1,y1,c): s.p[y0:y1+1,x0:x1+1]=[*c,255]
    def img(s,o,x,y,sk=None):
        for yy,xx in zip(*np.where(o[...,3]>0)):
            v=o[yy,xx]; s.px(xx+x,yy+y,sk[2] if v[3]==253 else v[:3])
def cap(cv,x0,y0,x1,y1,r,c,sh):   # แขน/ขา แคปซูลมีเส้นขอบ
    ys,xs=np.mgrid[0:H,0:W]; dx,dy=x1-x0,y1-y0; t=np.clip(((xs-x0)*dx+(ys-y0)*dy)/(dx*dx+dy*dy+1e-9),0,1); d=np.hypot(xs-x0-t*dx,ys-y0-t*dy); cv.p[d<=r+1]=[*OUT,255]; m=d<=r; cv.p[m]=[*c,255]; cv.p[m&(xs-x0-t*dx>r-1.2)]=[*sh,255]
def headd(cv,x,y,sk):
    for i,(a,b) in enumerate(HEAD):
        for q in range(a,b+1):
            pa,pb=HEAD[i-1] if i else (99,-1); na,nb_=HEAD[i+1] if i<19 else (99,-1); e=q in(a,b) or not(pa<=q<=pb) or not(na<=q<=nb_); cv.px(x+q,y+i,OUT if e else sk[2])
    for q in((2,10),(2,11),(3,11),(3,12),(23,10),(23,11),(22,11),(22,12)): cv.px(x+q[0],y+q[1],sk[1])
def face(cv,x,y,sk,f=0):
    ck=(sk[2]*.45+np.array([244,110,104])*.55).astype(int); [cv.rect(x+a,y+14,x+a+2,y+15,ck) for a in(5,18)]
    [cv.rect(x+a,y+10,x+a+1,y+13,OUT) for a in(8,16)]
SHOE=[('fbbf2c','e8941a','ffe07a',2),('c8383e','8f2434','f4f0e8',1),('d79a4e','8a5a2c','f2c987',0),('8a5238','5c3226','b97a50',2),('7a4ab8','4f2c86','f4f0e8',1),('33477e','1f2a54','f4f0e8',0),('6cc04a','3a7a3c','a8e47c',3),('f08aa6','b84f74','ffd0dc',0)]
def shoe(cv,x,y,k,fl):        # กว้าง 10 สูง 9 ปลายเท้าหันออก
    b,d,l,t=SHOE[k]; b,d,l=rgb(b),rgb(d),rgb(l); T={2:0,1:2,0:4,3:4}[t]; X=lambda q:x+(9-q if fl else q)
    for yy in range(T,9):
        a0,a1=((2,9) if yy<4 else (1,9) if yy==4 else (0,9)) if t!=3 else ((2,9) if yy<6 else (-2,9)); up=(2,9) if yy-1<4 else (1,9) if yy-1==4 else (0,9)
        if t==3: up=(2,9) if yy-1<6 else (-2,9)
        for q in range(a0,a1+1):
            e=q in(a0,a1) or yy in(T,8) or q<up[0]; c=OUT if e else (l if (yy>=7 and t==1) or (yy==T+1 and t==2) or (yy==5 and q==3 and t==2) else d if q>=8 or (yy==7 and t!=1) else b); cv.px(X(q),y+yy,c)
    if t==1: [cv.px(X(q),y+5,l) for q in(3,5)]; cv.px(X(4),y+4,l)
    if t==3: [cv.px(X(q),y+yy,d) for q in(0,3) for yy in(6,7)]
    if k==2: [cv.px(X(q),y+6,d) for q in range(2,8,2)]
    if k==4: cv.px(X(6),y+4,rgb('ffd04a')); cv.px(X(6),y+5,rgb('ffd04a'))
def char(PT,sk=1,hair=0,hat=None,acc=None,gl=None,top=0,bot=0,full=None,sh=0,bag=None,f=0):
    c=Cv(); s=SK[sk]; g=lambda k:PT[k]
    for x in(24,33): c.rect(x,68,x+6,80,OUT); c.rect(x+1,68,x+5,80,s[2]); c.rect(x+5 if x>30 else x+1,68,x+5 if x>30 else x+1,80,s[1])
    shoe(c,21,77,sh,0); shoe(c,33,77,sh,1)
    long=(full in(2,6)) if full is not None else top in(7,8,9,10,12,13,14,15); q=1.6 if long else 0
    cap(c,22.3+q,54,20.6+q,64.5,2.3,s[2],s[1]); cap(c,40.7-q,54,42.4-q,64.5,2.3,s[2],s[1]); c.rect(24,50,39,68,OUT); c.rect(25,51,38,67,s[2]); c.rect(28,47,35,52,OUT); c.rect(29,47,34,53,s[1])
    if full is not None: c.img(g(f'full{full}'),8,48,s)
    else: c.img(g(f'bot{bot}'),8,61,s); c.img(g(f'top{top}'),8,48,s)
    if bag is not None:
        for i in range(15): x,y=26+i,52+i; [c.px(39-i+q,52+i,rgb('8a4a30') if q<2 else OUT) for q in(-1,0,1,2)]
        c.img(g(f'bag{bag}'),-1,62,s)
    headd(c,19,29,s); face(c,19,29,s,f)
    if hair is not None: c.img(g(f'hair{hair}'),8,10,s)
    if gl is not None: c.img(g(f'eye{gl}'),8,10,s)
    if acc is not None: c.img(g(f'acc{acc}'),8,10,s)
    if hat is not None: c.img(g(f'hat{hat}'),8,10,s)
    return c.p
def sheet(L,out,cols=12,S=3,bg=(70,140,150)):
    s=np.full((H*((len(L)+cols-1)//cols),W*cols,3),bg,np.uint8)
    for i,o in enumerate(L): y,x=i//cols*H,i%cols*W; t=s[y:y+H,x:x+W]; m=o[...,3]>0; t[m]=o[m][:,:3]
    Image.fromarray(s).resize((s.shape[1]*S,s.shape[0]*S),0).save('/home/claude/fish/prev/'+out)
if __name__=='__main__':
    PT=dict(zip(*pickle.load(open('/home/claude/fish/ref/parts.pkl','rb'))))
    L=[char(PT,i%6,i,top=i%16,bot=(i*5)%16,sh=i%8) for i in range(24)]+[char(PT,1,0,hat=i,top=i+8,bot=i,sh=i) for i in range(8)]+[char(PT,2,8,acc=i,full=i,sh=i) for i in range(8)]+[char(PT,3,5,gl=i,top=i,bot=8+i,sh=i,bag=i) for i in range(8)]
    sheet(L[:12]+L[24:40]+L[14:16]+L[40:42],'cp.png',cols=8,S=4)
