import numpy as np,cv2; from cut import *
def cells(f):   # แยกเป็นช่อง 8 คอลัมน์ ด้วยองค์ประกอบที่ติดกัน + จุดกึ่งกลางคอลัมน์จริง
    a=load(f); out=[]
    for y0,y1 in rows(a):
        b=a[y0+2:y1-2].astype(int); bg=np.median(np.concatenate([b[:4].reshape(-1,3),b[-4:].reshape(-1,3)]),0); d=np.abs(b-bg).sum(2); m=(d>42).astype(np.uint8); m[:,:5]=0; m[:,-5:]=0
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((2,2),np.uint8)); c,l,s,ct=cv2.connectedComponentsWithStats(m); W=a.shape[1]/8; lab=np.full(l.shape,-1); 
        for i in range(1,c):
            if s[i][4]<25: continue
            lab[l==i]=int((s[i][0]+s[i][2]/2)//W)
        R=[]
        for q in range(8):
            ys,xs=np.where(lab==q)
            if len(xs)==0: R.append(None); continue
            x0,x1,Y0,Y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; M=(lab[Y0:Y1,x0:x1]==q).astype(np.uint8)
            # พื้นหลังคือส่วนที่ต่อถึงขอบเท่านั้น ด้านในที่สีเหมือนพื้น (เสื้อครีม) ถือเป็นชิ้นงาน
            P=np.pad(1-M,1,constant_values=1).copy(); ff=P.copy(); cv2.floodFill(ff,None,(0,0),2); sol=(ff[1:-1,1:-1]!=2); R.append((b[Y0:Y1,x0:x1].astype(np.uint8),sol,M>0,(x0,Y0)))
        out.append(R)
    return out
def pal(im,m,k=14):
    p=im[m].astype(np.float32); cv2.setRNGSeed(1); _,l,c=cv2.kmeans(p,min(k,len(np.unique(p,axis=0))),None,(3,20,1),2,cv2.KMEANS_PP_CENTERS); L=np.full(m.shape,-1); L[m]=l[:,0]; return L,c
def down(im,sol,w,h,k=14,cov=.5):
    L,c=pal(im,sol,k); H,W=sol.shape; o=np.zeros((h,w,4),np.uint8)
    for y in range(h):
        for x in range(w):
            q=L[int(y*H/h):max(int(y*H/h)+1,int(np.ceil((y+1)*H/h))),int(x*W/w):max(int(x*W/w)+1,int(np.ceil((x+1)*W/w)))].ravel(); g=q[q>=0]
            if len(g)<cov*len(q) or not len(g): continue
            o[y,x,:3]=c[np.bincount(g).argmax()]; o[y,x,3]=255
    return o
