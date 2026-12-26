# ซ่อมชิ้นส่วนหลังแกะ: เอาหูขาวออก เปิดช่องหน้าให้เห็นตาครบ และกำหนดว่าพิกเซลไหนย้อมสีได้ | หัวอยู่ x 11-36, y 19-38 ในช่อง ตาอยู่แถว 29-32
import numpy as np,cv2,colorsys
OUT=np.array([26,16,51]); W0,W1,WY=16,31,28
lum=lambda p:p[...,0]*.3+p[...,1]*.59+p[...,2]*.11
def hsv(p): return np.array([colorsys.rgb_to_hsv(*(q/255.)) for q in p.reshape(-1,3)]).reshape(p.shape)
def nb8(m): return cv2.dilate(m.astype(np.uint8),np.ones((3,3),np.uint8))>0
def nb4(m): return cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3)))>0
def drop(o,n):
    c,l,s,_=cv2.connectedComponentsWithStats((o[...,3]>0).astype(np.uint8),connectivity=8)
    for i in range(1,c):
        if s[i][4]<n: o[l==i]=0
def gold(p): return (p[...,0]>200)&(p[...,1]>130)&(p[...,2]<120)&(p[...,0]-p[...,2]>110)
def hair(i,o):
    o=o.copy(); P=lambda:o[...,:3].astype(float); p=P(); h=hsv(p); L=lum(p); a=o[...,3]>0; yy,xx=np.mgrid[:52,:48]
    long_=i in(8,9,11,12,14,16,17,18,20,21); X0,X1=(17,30) if long_ else (W0,W1)
    if i not in(15,8,12):                                                  # หูครีมที่ติดมา: ผมยาวถมเป็นผม ผมสั้นเอาออก
        warm=a&(h[...,0]<.17)&(h[...,1]<(.36 if i not in(3,11) else .22))&(h[...,1]>(.09 if i==4 else 0))&(L>175)&(yy>=(31 if i in(4,22) else 25))&((xx<=18)|(xx>=29)); warm|=(o[...,3]==253)&(yy>=(31 if i in(4,22) else 0))
        if i==22: warm&=xx>=29
        if long_: c=np.median(p[a&(L>46)&~warm],0); o[warm,:3]=(c*.86).astype(np.uint8); o[warm,3]=254
        else: o[warm]=0
    if long_:                                                              # ปอยผมข้างหน้า: บีบออกด้านข้างให้พ้นตา ไม่ตัดขาด
        q=o.copy()
        for sd in(0,1):
            r=o if not sd else o[:,::-1]; e=X0-1 if not sd else 47-X1-1; g=r[28:47,:24,3]>0; xs=np.where(g.any(0))[0]
            if not len(xs) or xs.max()<=e: continue
            x0,x1=xs.min(),xs.max(); n0=max(1,x0-2); w=e-n0+1; n=r.copy(); n[28:47,:24]=0        # ใช้อัตราบีบเดียวกันทุกแถว ลายผมจะไม่แตก
            for k in range(w): n[28:47,n0+k]=r[28:47,x0+min(x1-x0,int((k+.5)*(x1-x0+1)/w))]
            t=n if not sd else n[:,::-1]
            if sd: q[28:47,24:]=t[28:47,24:]
            else: q[28:47,:24]=t[28:47,:24]
        o[:]=q
    if i<3: o[a&(L>200)&(h[...,1]<.3)&(yy>=20)]=0
    if i==15:       # ผมขาวกลางศีรษะแตกเป็นเส้น วาดใหม่ให้เป็นผมแสกกลางเรียบ ๆ
        for y in range(12,28):
            xs=np.where(o[y,:,3]>0)[0]
            if not len(xs): continue
            for x in range(14,34):
                u=abs(x-23.5)/9.5
                if y<=18 and not 18<=x<=29: continue
                top=13+u*u*4.5; bot=20+u*u*9
                if y<top-1: 
                    if 18<=x<=29: o[y,x]=0
                elif y<top: o[y,x]=[*OUT,255]
                elif y<=bot: o[y,x]=[*((196,184,212) if y>bot-2 or 23<=x<=24 and y>top+2 else (250,246,250) if y<top+3 and u<.8 else (232,226,238)),255]
                elif y<=bot+1: o[y,x]=[*OUT,255]
                elif 16<=x<=31: o[y,x]=0
    # ช่องหน้า: ตาและแก้มต้องโล่งเสมอ แล้วเก็บขอบให้คม
    w=(yy>=WY)&(yy<=38)&(xx>=X0)&(xx<=X1); cut=w&(o[...,3]>0); o[w]=0; e=(o[...,3]>0)&nb4(cut)&~w; o[e]=[*OUT,255]
    for _ in range(2):
        a=o[...,3]>0; dk=a&(lum(P())<46); lt=a&~dk; o[dk&~nb8(lt)]=0
    drop(o,12); a=o[...,3]>0; p=P(); L=lum(p); med=np.median(L[a&(L>50)]); ed=a&nb4(~a); o[ed&(L<med*.62)]=[*OUT,255]
    p=P(); a=o[...,3]>0; body=a&(np.abs(p-OUT).sum(2)>12); body&=~((lum(p)<40)&(med>90)); ac=np.zeros_like(a)
    if i in(13,18,19): ac=a&gold(p)
    if i==10: ac=a&(p[...,0]>150)&(p[...,1]<90)
    sk=a&(o[...,3]==253)&(yy<31) if i in(4,22) else ac&False
    if i in(4,22): q=hsv(p); sk=a&(q[...,0]<.11)&(q[...,1]>.2)&(q[...,1]<.5)&(p[...,0]>215)&(yy>=16)&(xx>26); 
    o[a,3]=255; o[body&~ac&~sk,3]=254; o[sk]=[251,204,160,253]; return o
def cloth(name,o):
    o=o.copy(); p=o[...,:3].astype(float); a=o[...,3]>0; m=o[...,3]==254; L=lum(p); h=hsv(p); k=name.rstrip('0123456789'); n=int(name[len(k):])
    if m.any():
        q=p[m]; mh=hsv(np.median(q,0)[None,None])[0,0]
        if not(.08<mh[0]<.18 and mh[1]>.5): m&=~gold(p)
    if name in('bot6','bot2','bot13','top9','top12'): m=a&~gold(p)&(np.abs(p-OUT).sum(2)>14)&(L<150)           # ผ้าสีเข้ม: ทั้งผืนคือสีหลัก
    if name=='full2': m=a&(np.abs(p-OUT).sum(2)>14)&(L<110)
    if name=='bot12':                                                      # ผ้าพันเอว: ดอกสีเนื้อดูเหมือนผิว เปลี่ยนเป็นครีมกับชมพู และย้อมทั้งผืน
        f=a&(p[...,0]>215)&(p[...,1]>130)&(p[...,2]>110)&(p[...,0]>p[...,2]+15); o[f,:3]=np.where((p[f][:,1:2]>190),[255,240,220],[255,150,150]); m=a&~f&(np.abs(p-OUT).sum(2)>14)
    if name=='full0': m&=~((np.mgrid[:52,:48][0]>15)&(np.mgrid[:52,:48][1]>27)&(L>120))
    o[a,3]=255; o[m,3]=254; return o
def acc(q,o):
    if q!=2: o=o.copy(); o[28:39,16:31]=0; drop(o,4); return o                                                      # หูฟัง: ขยับที่ครอบออกด้านข้างให้พ้นตา
    o=o.copy(); r=o.copy(); y0=20
    for sd in(0,1):
        t=r if not sd else r[:,::-1]; xs=np.where((t[y0:,:24,3]>0).any(0))[0]; x0,x1=xs.min(),xs.max(); e=15; n0=max(3,x0-1); w=e-n0+1; n=t.copy(); n[y0:,:24]=0
        for k in range(w): n[y0:,n0+k]=t[y0:,x0+min(x1-x0,int((k+.5)*(x1-x0+1)/w))]
        n=n if not sd else n[:,::-1]
        if sd: o[y0:,24:]=n[y0:,24:]
        else: o[y0:,:24]=n[y0:,:24]
    return o
