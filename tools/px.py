import numpy as np, cv2
from scipy.interpolate import PchipInterpolator
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
def hx(s):
    s=s.strip('#'); return np.array([int(s[i:i+2],16) for i in (0,2,4)],float)
def R(s): return np.array([hx(c) for c in s.split()])
def ramp(r,l,x,y,d=.45):
    n=len(r); l=np.broadcast_to(l,np.shape(x)); i=np.floor(np.clip(l,0,.999)*n+(B[np.asarray(y).astype(int)%4,np.asarray(x).astype(int)%4]-.5)*d).astype(int)
    return r[np.clip(i,0,n-1)]
class Img:
    def __init__(s,w,h): s.w,s.h=w,h; s.c=np.zeros((h,w,3)); s.a=np.zeros((h,w))
    def layer(s,x,y,rgb,a=1.):
        x=np.floor(np.asarray(x)).astype(int).ravel(); y=np.floor(np.asarray(y)).astype(int).ravel()
        rgb=np.broadcast_to(rgb,(x.size,3)) if np.ndim(rgb)<2 else np.reshape(rgb,(-1,3)); a=np.broadcast_to(a,x.shape) if np.ndim(a)==0 else np.ravel(a)
        m=(x>=0)&(y>=0)&(x<s.w)&(y<s.h)&(a>0)
        if not m.any(): return
        x0,x1,y0,y1=x[m].min(),x[m].max()+1,y[m].min(),y[m].max()+1; lc=np.zeros((y1-y0,x1-x0,3)); la=np.zeros((y1-y0,x1-x0)); lc[y[m]-y0,x[m]-x0]=rgb[m]; la[y[m]-y0,x[m]-x0]=a[m]; s.sub(lc,la,x0,y0)
    def sub(s,lc,la,x0,y0):
        h,w=la.shape; C=s.c[y0:y0+h,x0:x0+w]; A=s.a[y0:y0+h,x0:x0+w]; oa=la+A*(1-la); k=oa>0; n=C.copy(); n[k]=(lc*la[...,None]+C*(A*(1-la))[...,None])[k]/oa[k][:,None]; s.c[y0:y0+h,x0:x0+w]=n; s.a[y0:y0+h,x0:x0+w]=oa
    def polyf(s,pts,fn,a=1.):
        P=np.round(np.array(pts)).astype(np.int32); x0,y0=np.maximum(P.min(0),0); x1=min(s.w,P[:,0].max()+1); y1=min(s.h,P[:,1].max()+1)
        if x1<=x0 or y1<=y0: return
        m=np.zeros((y1-y0,x1-x0),np.uint8); cv2.fillPoly(m,[P-[x0,y0]],1); y,x=np.mgrid[y0:y1,x0:x1]; c=fn(x,y) if callable(fn) else (hx(fn) if isinstance(fn,str) else fn); lc=np.zeros((y1-y0,x1-x0,3)); lc[:]=c; s.sub(lc,(m>0)*float(a),x0,y0)
    def comp(s,lc,la):
        oa=la+s.a*(1-la); k=oa>0
        s.c[k]=(lc*la[...,None]+s.c*(s.a*(1-la))[...,None])[k]/oa[k][:,None]; s.a=oa
    def over(s,o,x=0,y=0,alpha=1.):
        x,y=int(round(x)),int(round(y)); x0,y0=max(0,x),max(0,y); x1,y1=min(s.w,x+o.w),min(s.h,y+o.h)
        if x1<=x0 or y1<=y0: return
        s.sub(o.c[y0-y:y1-y,x0-x:x1-x].copy(),o.a[y0-y:y1-y,x0-x:x1-x]*alpha,x0,y0)
    def dot(s,x,y,c,a=1.):
        x,y=int(np.floor(x)),int(np.floor(y))
        if 0<=x<s.w and 0<=y<s.h:
            c=hx(c) if isinstance(c,str) else c; oa=a+s.a[y,x]*(1-a); s.c[y,x]=(c*a+s.c[y,x]*s.a[y,x]*(1-a))/oa; s.a[y,x]=oa
    def grid(s): 
        y,x=np.mgrid[0:s.h,0:s.w]; return x,y
    def fill(s,mask,rgb,a=1.):
        lc=np.zeros_like(s.c); la=np.where(mask,a,0.)*1.; lc[:]=rgb; s.comp(lc,la)
    def poly(s,pts,fn,a=1.):
        m=np.zeros((s.h,s.w),np.uint8); cv2.fillPoly(m,[np.round(np.array(pts)).astype(np.int32)],1); m=m>0
        x,y=s.grid(); c=fn(x,y) if callable(fn) else (hx(fn) if isinstance(fn,str) else fn); s.fill(m,c,a); return m
    def ell(s,cx,cy,rx,ry,r,light=(-.5,-.7),a=1.,d=.45,bias=0):
        x0,y0=max(0,int(cx-rx-1)),max(0,int(cy-ry-1)); x1,y1=min(s.w,int(cx+rx+2)),min(s.h,int(cy+ry+2))
        if x1<=x0 or y1<=y0: return
        y,x=np.mgrid[y0:y1,x0:x1]; u=(x+.5-cx)/rx; v=(y+.5-cy)/ry; q=u*u+v*v; m=q<=1
        nz=np.sqrt(np.clip(1-q,0,1)); l=.42+bias+.3*nz+(u*light[0]+v*light[1])*.42
        lc=np.zeros(m.shape+(3,)); lc[:]=ramp(r,l,x,y,d) if np.ndim(r)==2 else r; s.sub(lc,m*float(a),x0,y0)
    def tube(s,pts,rad,fn,a=1.,n=None):
        """pts Nx2 control -> smooth curve; rad(s) half width; fn(s,v,x,y)->rgb"""
        pts=np.array(pts,float); t=np.linspace(0,1,len(pts)); 
        L=np.abs(np.diff(pts,axis=0)).sum(); n=n or int(L*3)+8; q=np.linspace(0,1,n)
        P=np.stack([PchipInterpolator(t,pts[:,i])(q) for i in (0,1)],1); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.stack([-T[:,1],T[:,0]],1)
        r=np.maximum(np.broadcast_to(rad(q),q.shape),.35); k=int(r.max()*5)+4; v=np.linspace(-1,1,k); S,V=np.meshgrid(q,v,indexing='ij')
        X=P[:,0][:,None]+N[:,0][:,None]*V*r[:,None]; Y=P[:,1][:,None]+N[:,1][:,None]*V*r[:,None]
        c=fn(S,V,np.floor(X),np.floor(Y)) if callable(fn) else hx(fn) if isinstance(fn,str) else fn
        s.layer(X,Y,np.broadcast_to(c,X.shape+(3,)),a); return P
    def patch(s,Bp,Ep,fn,wob=None,a=1.,scal=0,nr=6):
        """fin: base polyline->edge polyline"""
        Bp,Ep=np.array(Bp,float),np.array(Ep,float); f=lambda P,q:np.stack([np.interp(q,np.linspace(0,1,len(P)),P[:,i]) for i in (0,1)],-1)
        L=max(np.abs(np.diff(Bp,axis=0)).sum(),np.abs(np.diff(Ep,axis=0)).sum()); H=np.abs(Ep.mean(0)-Bp.mean(0)).sum()+np.abs(Ep-Ep.mean(0)).max()
        q=np.linspace(0,1,int(L*3)+12); t=np.linspace(0,1,int(H*3)+12); S,T=np.meshgrid(q,t,indexing='ij'); b=f(Bp,q)[:,None]; e=f(Ep,q)[:,None]
        if scal: e=b+(e-b)*(1-scal*np.abs(((q*nr)%1)-.5)*2)[:,None,None]
        P=b*(1-T[...,None])+e*T[...,None]; X,Y=P[...,0],P[...,1]
        if wob: X,Y=wob(X,Y,S,T)
        c=fn(S,T,np.floor(X),np.floor(Y)); al=a(S,T) if callable(a) else a
        s.layer(X,Y,np.broadcast_to(c,X.shape+(3,)),np.broadcast_to(al,X.shape))
    def outline(s,k=.3,tint='#0b1030',mix=.35,thr=.3,a=1.):
        p=np.pad(s.a,1); pc=np.pad(s.c,((1,1),(1,1),(0,0))); acc=np.zeros((s.h,s.w,3)); w=np.zeros((s.h,s.w))
        for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            na=p[1+dy:1+dy+s.h,1+dx:1+dx+s.w]; g=na>=thr; acc+=pc[1+dy:1+dy+s.h,1+dx:1+dx+s.w]*g[...,None]; w+=g
        m=(s.a<thr)&(w>0); s.c[m]=(acc[m]/w[m][:,None])*k*(1-mix)+hx(tint)*mix; s.a[m]=np.maximum(s.a[m],a)
    def rgba(s): return np.dstack([np.clip(s.c,0,255),np.clip(s.a,0,1)*255]).round().astype(np.uint8)
    def save(s,p): 
        from PIL import Image; Image.fromarray(s.rgba()).save(p)
def rays(r,n=8,l0=.75,l1=.35,edge=0,dk=.22,d=.3):
    def f(S,T,x,y):
        l=l0+(l1-l0)*T-dk*(((S*n)%1)<.34); 
        if edge: l=np.where(T>.88,l+edge,l)
        return ramp(r,l,x,y,d)
    return f
def eye(im,x,y,r,iris='#f3d35a',pup='#10121f',ring='#1a1a2c',hl='#ffffff'):
    X,Y=im.grid(); q=np.hypot(X+.5-x,Y+.5-y); im.fill(q<=r+.9,hx(ring)); im.fill(q<=r,hx(iris)); im.fill(np.hypot(X+.5-x-.3,Y+.5-y)<=r*.6,hx(pup)); im.dot(x-r*.35,y-r*.5,hl)
def vnoise(w,h,sc,seed=0,oct=4,sx=1.,tilex=False):
    rg=np.random.default_rng(seed); out=np.zeros((h,w)); amp=1; tot=0
    for o in range(oct):
        gw=max(2,int(np.ceil(w/(sc*sx)))+2); gh=max(2,int(np.ceil(h/sc))+2); g=rg.random((gh,gw)); 
        if tilex: gw=max(2,int(round(w/(sc*sx)))); g=rg.random((gh,gw)); g=np.concatenate([g,g[:,:1]],1); xs=np.arange(w)/w*gw
        else: xs=np.arange(w)/(sc*sx)
        ys=np.arange(h)/sc; x0=np.floor(xs).astype(int); y0=np.floor(ys).astype(int); fx=xs-x0; fy=ys-y0; fx=fx*fx*(3-2*fx); fy=(fy*fy*(3-2*fy))[:,None]
        x1=np.minimum(x0+1,g.shape[1]-1); y1=np.minimum(y0+1,g.shape[0]-1); a=g[y0][:,x0]*(1-fx)+g[y0][:,x1]*fx; b=g[y1][:,x0]*(1-fx)+g[y1][:,x1]*fx
        out+=amp*(a*(1-fy)+b*fy); tot+=amp; amp*=.5; sc=max(1.5,sc/2)
    return out/tot
