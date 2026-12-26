# นำภาพบอสที่วาดมาจากข้างนอก (แถวละตัว 6 เฟรม หันซ้าย พิกเซลจริง = 3 px) มาจัดเป็นแผ่นของเกม: หันขวา ขยาย 2 เท่าแบบเก็บขอบคม
import sys,json,numpy as np; from scipy import ndimage as N; from PIL import Image
A='../game/assets/fish/'; SRC,GRID,COLS='art/bosses_1.png',3,6; ROWS=['b_pond','b_reef']
def up2(a,th=60):                      # Scale2x แบบทนสีใกล้เคียง
    h,w=a.shape[:2]; p=np.pad(a.astype(int),((1,1),(1,1),(0,0)),'edge'); P=p[1:-1,1:-1]; U,D,L,R=p[:-2,1:-1],p[2:,1:-1],p[1:-1,:-2],p[1:-1,2:]
    eq=lambda x,y:(np.abs(x-y).sum(-1)<th)|((x[...,3]==0)&(y[...,3]==0)); o=np.repeat(np.repeat(P,2,0),2,1)
    for dy,dx,V,H,V2,H2 in((0,0,U,L,D,R),(0,1,U,R,D,L),(1,0,D,L,U,R),(1,1,D,R,U,L)):
        m=eq(V,H)&~eq(V,H2)&~eq(H,V2); q=o[dy::2,dx::2]; q[m]=V[m]
    return o.astype(np.uint8)
def clean(f,n=16):                     # ลอกเศษพื้นหลังสีเทาจากขอบเข้ามา หยุดเมื่อเจอเส้นขอบเข้มของตัวปลา
    a=f.astype(int); s=a[...,:3].max(-1)-a[...,:3].min(-1); L=a[...,:3].mean(-1); g=(s<20)&(L>84)&(L<206); o=a[...,3]>0
    for _ in range(n):
        p=np.pad(~o,1,constant_values=True); e=p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]; k=o&e&g
        if not k.any(): break
        o&=~k
    l,c=N.label(o,np.ones((3,3))); z=N.sum(o,l,range(1,c+1)); o=np.isin(l,1+np.where(z>40)[0]); b=np.pad(o&(L>120)&(s<60),1); b=b[:-2,1:-1]|b[2:,1:-1]|b[1:-1,:-2]|b[1:-1,2:]
    f=f.copy(); f[~o]=0; f[~o&b]=(34,32,48,255); return f        # เติมเส้นขอบให้หนวดเคราที่ถูกลอกพื้นหลังออก
def frames():
    im=Image.open(SRC).convert('RGBA'); n=im.resize((im.width//GRID,im.height//GRID),0) if False else Image.fromarray(np.asarray(im)[GRID//2::GRID,GRID//2::GRID]); W,H=n.width//COLS,n.height//len(ROWS)
    return {b:[clean(np.asarray(n.crop((c*W,r*H,c*W+W,r*H+H)).transpose(Image.FLIP_LEFT_RIGHT))) for c in range(COLS)] for r,b in enumerate(ROWS)}
if __name__=='__main__':
    m=json.load(open(A+'fish.json'))
    for b,F in frames().items():
        F=[up2(f) for f in F]; al=np.max([f[...,3] for f in F],0)>0; ys,xs=np.where(al); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; F=[f[y0:y1,x0:x1] for f in F]; h,w=F[0].shape[:2]; o=np.zeros((h*3,w*6,4),np.uint8)
        for r,seq in enumerate(([0,1,2,3,4,5],[0,2,1,0],[0,1,2,3,4,5])):
            for c,k in enumerate(seq): o[r*h:r*h+h,c*w:c*w+w]=F[k]
        Image.fromarray(o).quantize(200,method=Image.Quantize.FASTOCTREE,dither=0).save(A+b+'.png'); m[b]=dict(w=int(w),h=int(h),swim=6,bite=4,fight=6); print(b,w,h)
    json.dump(m,open(A+'fish.json','w'),separators=(',',':'))
