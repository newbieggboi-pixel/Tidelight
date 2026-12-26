# ของแต่งสเตตัสชุดเดิม วาดใหม่ให้พอดีหัวโตหันหน้าตรง: หมวกขยายจากโค้ดเดิม ปีก/ผ้าคลุมกางสองข้าง | ผลลัพธ์ hats.png 48x64, backs.png 96x80
import sys,json,pickle; sys.path[:0]=['/home/claude/fish/tools','/home/claude/fish/tools/chibi']
import numpy as np; from PIL import Image; import props3 as P3; from px import Img,hx; from bake import CW,CH,OUT,clean
class S(Img):          # กระดานที่ย่อขยายพิกัด: x' = (x-ax)*k+bx
    def __init__(s,w,h,k,a,b): super().__init__(w,h); s.k,s.pa,s.pb=k,a,b
    def T(s,P): P=np.array(P,float); return (P-s.pa)*s.k+s.pb
    def grid(s): x,y=Img.grid(s); return (x-s.pb[0])/s.k+s.pa[0],(y-s.pb[1])/s.k+s.pa[1]
    def fn(s,f): return (lambda x,y:f((np.asarray(x)-s.pb[0])/s.k+s.pa[0],(np.asarray(y)-s.pb[1])/s.k+s.pa[1])) if callable(f) else f
    def ell(s,cx,cy,rx,ry,*a,**q): c=s.T((cx,cy)); Img.ell(s,c[0],c[1],rx*s.k,ry*s.k,*a,**q)
    def tube(s,pts,rad,fn,*a,**q): Img.tube(s,s.T(pts),lambda t:np.asarray(rad(t))*s.k,(lambda S_,V,x,y:fn(S_,V,(x-s.pb[0])/s.k+s.pa[0],(y-s.pb[1])/s.k+s.pa[1])) if callable(fn) else fn,*a,**q)
    def patch(s,B,E,fn,*a,**q): Img.patch(s,s.T(B),s.T(E),(lambda S_,V,x,y:fn(S_,V,(x-s.pb[0])/s.k+s.pa[0],(y-s.pb[1])/s.k+s.pa[1])) if callable(fn) else fn,*a,**q)
    def polyf(s,pts,fn,a=1.): Img.polyf(s,s.T(pts),s.fn(fn),a)
    def poly(s,pts,fn,a=1.):
        import cv2; m=np.zeros((s.h,s.w),np.uint8); cv2.fillPoly(m,[np.round(s.T(pts)).astype(np.int32)],1); x,y=Img.grid(s); f=s.fn(fn); c=f(x,y) if callable(f) else (hx(f) if isinstance(f,str) else f); Img.fill(s,m>0,c,a)
    def dot(s,x,y,c,a=1.): p=s.T((x+.5,y+.5)); Img.dot(s,p[0],p[1],c,a)
def fin(im,ol=True):
    o=im.rgba(); 
    if ol: a=o[...,3]>140; q=np.pad(a,1); n=(q[:-2,1:-1]|q[2:,1:-1]|q[1:-1,:-2]|q[1:-1,2:])&~a; o[n]=[*OUT,255]
    return o
def main():
    N,at=pickle.load(open('/home/claude/fish/ref/parts.pkl','rb')); PT=dict(zip(N,at)); ids=list(P3.hats); H=[]
    for k in ids:
        if k in('straw','captain','beanie'):
            o=np.pad(PT['hat'+{'straw':'0','captain':'3','beanie':'2'}[k]],((12,0),(0,0),(0,0))); o[o[...,3]>0,3]=255
            if k=='beanie': p=o[...,:3].astype(float); m=(o[...,3]>0)&(p[...,0]>90)&(p[...,0]>p[...,1]*1.4); l=p[...,0:1]/255; o[...,:3][m]=(np.array([40,60,80])+l*np.array([60,170,160]))[m].clip(0,255)
            H.append(o); continue
        im=S(CW,CH+12,{'diver':1.12,'icehelm':1.25,'halo':1.35,'squidhat':1.3}.get(k,1.36),(27.5,27),(23.5,12+{'diver':27.5,'santa':27.5,'laurel':29,'squidhat':29,'infernal':29,'icehelm':28}.get(k,28.5))); P3.hats[k](im); H.append(fin(im,k not in('diver',)))
    Image.fromarray(np.concatenate(H,1)).save('/home/claude/fish/game/assets/hats.png')
    BI=list(P3.backs); B=[]
    for k in BI:
        im=S(96,80,1.3 if k in('mantawing','angelwing','starcape') else 1.15,(P3.bx,P3.by),(46,34)); P3.backs[k](im); o=fin(im)
        if k in('mantawing','angelwing','starcape','weedcape'): m=o[:,::-1].copy(); z=o[...,3]>0; m[z]=o[z]; o=m
        B.append(o)
    Image.fromarray(np.concatenate(B,1)).save('/home/claude/fish/game/assets/backs.png')
    p='/home/claude/fish/game/assets/deco.json'; d=json.load(open(p)); d['hats'].update(w=CW,h=CH+12,ids=ids); d['backs'].update(w=96,h=80,ids=BI); json.dump(d,open(p,'w')); print(ids,BI)
if __name__=='__main__': main()
