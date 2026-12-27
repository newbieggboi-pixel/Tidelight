# ขยายฉากให้ลึกขึ้น: เก็บก้นทะเลเดิมทุกพิกเซล เลื่อนลง E แล้วเติมน้ำเปิดด้านบน | ต้นฉบับอยู่ใน art/shallow | รัน: python3 deepen.py [โฟลเดอร์ assets]
import os,sys,json; os.environ.setdefault('PYTHONHASHSEED','0'); H_=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H_)
import numpy as np,cv2; from PIL import Image; from px import vnoise,B; from scene import grad,R
SRC=H_+'/art/shallow/'; OUT=(sys.argv[1] if len(sys.argv)>1 else H_+'/../public/assets')+'/'
# โซน: (E พิกเซลที่เพิ่ม, c แถวที่สีน้ำกลับมาเท่าเดิม, สีน้ำเดิม, ขนาดลายน้ำ, seed, ความแรง)
Z=dict(pond=(260,240,'#a8ecc4 #63cbab #339c94 #1f6d78 #154a5e #0e2f47 #091d33',60,2,.3),reef=(300,300,'#a6fbe6 #4fdcdf #25afd6 #1b7cbb #1b5196 #17316d #0f1c4a #0a1030',70,2,.26),sea=(320,400,'#b4f4f0 #55c9e4 #2a93d2 #1f66b4 #1a4590 #152c6c #101c4c #0b1234',80,5,.28),
 ice=(320,420,'#d8fbf6 #93dfe8 #55b4d6 #347fb4 #255a92 #1b3f74 #142b58 #0d1b3c',80,7,.28),deep=(300,480,'#3f86b0 #235a92 #193c74 #132857 #0e1c42 #0a1330 #070c22 #040717',80,9,.28),xmas=(480,340,'#a9d8f0 #6aa9da #3f78b8 #2b5596 #203f78 #182c5a #101d42',80,13,.28))
def taper(m,n=46):                                                          # ปลายสาหร่ายที่เคยชนผิวน้ำ ตัดให้แหลม
    k=m.copy()
    for y in range(n):
        d=cv2.distanceTransform(m[y:y+1].astype(np.uint8),cv2.DIST_L1,3)[0]; w=d.max() if m[y].any() else 0; k[y]=m[y]&(d>=(1-y/n)*8)
    return k
for z,(E,c,st,sc,sd,am) in Z.items():
    im=Image.open(SRC+z+'_water.png').convert('RGB'); o=np.asarray(im).astype(float); H,W,_=o.shape; g=grad(R(st),H).astype(float); n0=vnoise(W,H,sc,sd,4,3)[...,None]; old=np.clip(g[:,None,:]*(1+(n0-.5)*am),0,255)
    T=E+c; yy=np.arange(T); gy=np.stack([np.interp(yy*(c/T),np.arange(H),g[:,k]) for k in range(3)],1); nt=vnoise(W,T,sc,sd+50,4,3)[...,None]; f=np.clip((yy-E+20)/110,0,1)[:,None,None]; f=f*f*(3-2*f); nn=nt.copy(); nn[E:]=nt[E:]*(1-f[E:])+n0[:c]*f[E:]
    new=gy[:,None,:]*(1+(nn-.5)*am); diff=np.abs(o-old).max(2); thing=cv2.morphologyEx((diff>20).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))>0
    thing=cv2.morphologyEx(thing.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0; m=thing[:c].copy(); hang=np.zeros((H,W),bool)
    if z=='ice':
        l,lab,s,_=cv2.connectedComponentsWithStats((thing&(np.mgrid[:H,:W][1]>600)&(np.mgrid[:H,:W][0]<330)).astype(np.uint8)); hang=np.isin(lab,[k for k in range(1,l) if s[k][1]<6]); m[:9]=False; m&=~(cv2.dilate(hang.astype(np.uint8),np.ones((9,9),np.uint8))>0)[:c]; drop=cv2.connectedComponentsWithStats(m.astype(np.uint8)); m=np.isin(drop[1],[k for k in range(1,drop[0]) if drop[2][k][4]>60])
    if z=='ice': hang=cv2.morphologyEx(hang.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))>0
    if z=='sea': m=taper(m)
    a=np.clip(np.arange(c)/c,0,1)[:,None,None]; body=o[:c]+(gy[E:][:,None,:]-g[:c][:,None,:])*.85                  # ของในช่วงบนเข้มลงเท่าน้ำรอบตัว
    top=new.copy(); top[E:]=np.where(m[...,None],body,new[E:]); d=(B[np.mgrid[:T,:W][0]%4,np.mgrid[:T,:W][1]%4]-.5)[...,None]*8; water=np.ones((T,W),bool); water[E:]=~m; top=np.where(water[...,None],np.round((top+d)/8)*8,top)
    r=np.concatenate([top,o[c:]],0); fade=np.arange(c-60,c)
    if z!='ice': r[E+c-60:E+c]=np.where(((np.arange(60)/60)[:,None]>B[np.mgrid[:60,:W][0]%4,np.mgrid[:60,:W][1]%4])[...,None],o[c-60:c],r[E+c-60:E+c])
    if z=='ice': r[:H][hang]=o[hang]
    q=Image.fromarray(np.clip(r,0,255).astype(np.uint8)); q.save(OUT+z+'_water.png',optimize=True)
    json.dump([v+E for v in json.load(open(SRC+z+'_ground.json'))],open(OUT+z+'_ground.json','w'))
    if os.path.exists(SRC+z+'_glow.png'): G=np.asarray(Image.open(SRC+z+'_glow.png').convert('RGBA')); Image.fromarray(np.concatenate([np.zeros((E,W,4),np.uint8),G],0)).quantize(200,method=2,dither=0).save(OUT+z+'_glow.png',optimize=True)
    print(z,r.shape,'ก้นเดิมเท่ากัน',np.abs(np.asarray(q.convert('RGB')).astype(int)[E+c:]-o[c:]).max(),'diff น้ำ',np.percentile(diff[:60],50))
