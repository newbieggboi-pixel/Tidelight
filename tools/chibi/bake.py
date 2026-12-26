# แกะชิ้นส่วนจากภาพอ้างอิงของเจ้าของเกม -> แผ่นชิ้นส่วน 48x44 ต่อช่อง | ช่องอัลฟา: 255 ปกติ, 254 = สีหลัก (ย้อมได้), 253 = ผิว (ย้อมตามสีผิว)
import json,struct,zlib,colorsys,pickle,os,fix; from ds import *
CW,CH=48,52; OUT=np.array([26,16,51]); lum=lambda p:p[...,0]*.3+p[...,1]*.59+p[...,2]*.11
def hsv(p): return np.array([colorsys.rgb_to_hsv(*(q/255.)) for q in p.reshape(-1,3)]).reshape(p.shape)
def nb(m): q=np.pad(m,1); return q[:-2,1:-1],q[2:,1:-1],q[1:-1,:-2],q[1:-1,2:]
def clean(o):       # ตัดขอบเรืองสีอ่อน แล้วเติมเส้นขอบเข้มให้ครบ
    o=np.pad(o,((2,2),(2,2),(0,0))).copy()
    for _ in range(2):
        a=o[...,3]>0; ed=a&~(np.logical_and.reduce(nb(a))); near=np.logical_or.reduce(nb(a&(lum(o[...,:3].astype(float))<75))); k=ed&(lum(o[...,:3].astype(float))>105)&near
        if _==1: k&=(np.add.reduce([q.astype(int) for q in nb(a)])<=2)
        o[k]=0
    a=o[...,3]>0
    for i in range(1,(lambda r:r[0])(cv2.connectedComponents(a.astype(np.uint8)))):       # เศษเล็ก
        l=cv2.connectedComponents(a.astype(np.uint8))[1]
        if i<=l.max() and (l==i).sum()<5: o[l==i]=0
    a=o[...,3]>0; ed=a&~(np.logical_and.reduce(nb(a))); lt=ed&(lum(o[...,:3].astype(float))>=75); g=~a&np.logical_or.reduce(nb(lt)); o[g]=[*OUT,255]; dk=(o[...,3]>0)&(lum(o[...,:3].astype(float))<48); o[dk,:3]=(o[dk,:3]*.35+OUT*.65).astype(np.uint8)
    ys,xs=np.where(o[...,3]>0); return o[ys.min():ys.max()+1,xs.min():xs.max()+1]
def main(o,keep=0,tol=.09):     # หาสีหลักของชิ้น
    p=o[...,:3].astype(float); H=hsv(p); a=(o[...,3]==255)&(lum(p)>44); col=a&(H[...,1]>.22)
    if col.sum()>=.42*a.sum() and not keep:
        h=np.histogram(H[...,0][col],36,(0,1),weights=None)[0]; h=h+np.roll(h,1)+np.roll(h,-1); c=(h.argmax()+.5)/36; d=np.abs(H[...,0]-c); d=np.minimum(d,1-d); m=col&(d<tol)
    else: m=a&(H[...,1]<=.3)
    o[m,3]=254; return o
def put(o,cx,y,al=0):
    c=np.zeros((CH,CW,4),np.uint8); h,w=o.shape[:2]; x0=int(round(cx-w/2)); 
    for yy in range(h):
        for xx in range(w):
            if o[yy,xx,3] and 0<=yy+y<CH and 0<=xx+x0<CW: c[yy+y,xx+x0]=o[yy,xx]
    return c
if __name__=='__main__':
    H=cells('head.png'); C=cells('cloth.png'); P=4.75; at=[]; N=[]
    def add(k,o): N.append(k); at.append(o)
    # ---- ผม: ช่องหน้า (สีครีม) ทะลุ หูเป็นสีผิว
    KX={11:1.13,13:1.2,19:1.14,22:1.1,4:1.04}; HX={11:2.4,13:2.6,19:0,22:-1.5,4:0,12:0}; HY={8:2,9:1,10:0,11:2,12:-2,13:-3,14:2,15:-2,16:1,17:1,18:0,19:-5,20:-7,22:1,23:4}
    for r in(2,3,4):
        for q in range(8):
            i=(r-2)*8+q; im,sol,raw,_=H[r][q]; o=down(im,sol,round(sol.shape[1]/P*KX.get(i,1)),round(sol.shape[0]/P)); p=o[...,:3].astype(float); hv=hsv(p); a=o[...,3]>0
            cream=a&(p[...,0]>243)&(p[...,1]>232)&(p[...,2]>205)&(p[...,2]<240); f=cream.astype(np.uint8); n,l,s,_c=cv2.connectedComponentsWithStats(f,connectivity=4)
            for j in range(1,n):
                if (s[j][4]>25 or r!=2) and i!=15: o[l==j]=0
            o=clean(o) if r!=2 else np.pad(o,((0,0),(0,0),(0,0)))
            if r==2: 
                a=o[...,3]>0; l_=lum(o[...,:3].astype(float)); out=a&~np.logical_and.reduce(nb(a|((o[...,3]==0)&(cv2.floodFill(np.pad((~a).astype(np.uint8),1,constant_values=1),None,(0,0),2)[1][1:-1,1:-1]!=2))))&(l_>105); o[out]=0
            p=o[...,:3].astype(float); hv=hsv(p); a=o[...,3]>0; sk=a&(hv[...,0]>.02)&(hv[...,0]<.1)&(hv[...,1]>.12)&(hv[...,1]<.5)&(p[...,0]>225)
            if q in(3,) and r in(2,3): sk&=False
            if i in(14,8): sk&=False
            if i==15:       # ผมขาวกลืนพื้นหลัง: เติมช่องกลางศีรษะ
                for y in range(2,12):
                    xs=np.where(o[y,:,3]>0)[0]
                    for x in range(xs.min(),xs.max()):
                        if o[y,x,3]==0 and 7<=x<=24 and not(y>8 and 10<x<21): o[y,x]=[236,230,234,255]
            o=main(o,keep=i in(4,15,20)); o[sk]=[251,204,160,253]; add(f'hair{i}',put(o,24+HX.get(i,0),12+HY.get(i,0)))
    json.dump(N,open('/tmp/n.json','w')); pickle.dump((N,at),open('/tmp/hair.pkl','wb'))
    HT={0:(0,2),1:(0,3),2:(0,1),3:(0,6),4:(0,6),5:(-1,5),6:(0,3),7:(1,0)}
    for q in range(8):
        im,sol,_,_c=H[5][q]; kx,ky=((1,1),(1,1),(1.12,1),(1.05,1),(1.22,1.3),(1.06,1),(1.12,1.05),(1,1))[q]; o=clean(down(im,sol,round(sol.shape[1]/P*kx),round(sol.shape[0]/P*ky)))
        if q==4: p=o[...,:3].astype(int); o[(o[...,3]>0)&(p[...,0]<175)&(p[...,0]-p[...,2]>45)]=0       # ฮู้ด: เจาะช่องหน้า
        add(f'hat{q}',put(o,24+HT[q][0],4+HT[q][1]))
    for q in range(8):
        im,sol,_,_c=H[6][q]; k=(5.4,8,P,6.6,7.4,6.2,4.6,6.6)[q]; o=clean(down(im,sol,round(sol.shape[1]/k*(1.24 if q==2 else 1.12 if q==6 else 1)),round(sol.shape[0]/k))); add(f'acc{q}',fix.acc(q,put(o,*((24,8),(33,13),(24,11),(32,16),(31,8),(24,8),(29,8),(33,13))[q])))
    for q in range(8): im,sol,_,_c=H[7][q]; k=4.7 if q==3 else 5.2; o=clean(down(im,sol,round(sol.shape[1]/k),round(sol.shape[0]/k))); add(f'eye{q}',put(o,24+(0,0,0,-1,2.5,0,0,0)[q],(27,28,25,24,19,28,27,26)[q]))
    # ---- เสื้อผ้า: y ในช่องนับจากคอ (แถว 2 = คอเสื้อ)
    for r in(0,1):
        for q in range(8): im,sol,_,_c=C[r][q]; h=(19,21)[r]; o=main(clean(down(im,sol,max(20,round(sol.shape[1]*(.2 if r or q==7 else .195))),h)),keep=(r,q) in((0,7),(0,4))); add(f'top{r*8+q}',put(o,23.6,2-(2 if (r,q) in((1,2),(1,4)) else 0)))
    for q in range(8): im,sol,_,_c=C[2][q]; o=main(clean(down(im,sol,round(min(sol.shape[1]*.172,21)),(12,16,16,16,12,16,16,12)[q]))); add(f'bot{q}',put(o,23.6,2))
    for q in range(8): im,sol,_,_c=C[3][q]; o=main(clean(down(im,sol,round(sol.shape[1]*.185),(13,13,13,13,14,13,13,14)[q]))); add(f'bot{q+8}',put(o,23.6+(1 if q==4 else 0),2))
    for q in range(8): im,sol,_,_c=C[4][q]; o=main(clean(down(im,sol,round(sol.shape[1]*(.2,.21,.205,.2,.19,.2,.21,.2)[q]),(29,27,29,27,27,28,30,28)[q])),keep=q in(3,4)); add(f'full{q}',put(o,23.6,2-(3 if q==5 else 0)))
    for q in range(8): im,sol,_,_c=C[6][q]; o=main(clean(down(im,sol,15,round(15*sol.shape[0]/sol.shape[1])))); add(f'bag{q}',put(o,24,2))
    # เส้นขอบที่ไม่ได้ติดกับเนื้อผม (กรอบคาง) ไม่เอา
    for i in range(24):
        o=at[N.index(f'hair{i}')]; a=o[...,3]>0; dk=a&(lum(o[...,:3].astype(float))<44); lt=(a&~dk&(o[...,3]!=253)).astype(np.uint8); near=cv2.dilate(lt,np.ones((3,3),np.uint8))>0; o[dk&~near]=0
    for i,n in enumerate(N):
        if n[:4]=='hair': at[i]=fix.hair(int(n[4:]),at[i])
        elif n[:3] in('top','bot','ful'): at[i]=fix.cloth(n,at[i])
    # ชุดหายากจากพ่อค้าลึกลับ: คลุมดารา (ดำเขียวเรืองแสง) และกัปตันหลวง (แดงทอง)
    def tint(o,R_,sel=254): o=o.copy(); m=o[...,3]==sel; l=lum(o[...,:3].astype(float)); lo,hi=np.percentile(l[m],[8,94]); t=np.clip((l-lo)/(hi-lo+1e-6),0,1)*3; R_=np.array(R_,float); i=np.minimum(t.astype(int),2); f=(t-i)[...,None]; o[m,:3]=(R_[i]*(1-f)+R_[i+1]*f)[m].astype(np.uint8); return o
    v=tint(at[N.index('full6')],[[8,20,34],[14,44,62],[24,86,98],[70,220,200]]); p=v[...,:3].astype(int); g=(v[...,3]==255)&(p[...,0]>190)&(p[...,2]<140); v[g,:3]=[160,255,236]; v[v[...,3]==254,3]=255; add('full8',v)
    t=tint(at[N.index('top12')],[[74,10,28],[128,20,42],[186,36,56],[238,92,92]]); b_=at[N.index('bot6')].copy(); b_=main(b_); b_=tint(b_,[[150,146,170],[204,200,214],[238,234,240],[255,255,255]]); r_=np.zeros_like(t); r_[13:]=b_[:-13]; m=t[...,3]>0; r_[m]=t[m]; r_[r_[...,3]==254,3]=255; add('full9',r_)
    pickle.dump((N,at),open('/home/claude/fish/ref/parts.pkl','wb'))
    # แผ่นรวม: 12 ช่องต่อแถว -> av2.bin (ค่าสีต้องตรงทุกหน่วย ดู js/pix.js)
    cols=12; rw=(len(at)+cols-1)//cols; A=np.zeros((rw*CH,cols*CW,4),np.uint8)
    for i,o in enumerate(at): A[i//cols*CH:(i//cols+1)*CH,i%cols*CW:(i%cols+1)*CW]=o
    d=b'TIDE'+struct.pack('>II',A.shape[1],A.shape[0])+zlib.compress(A.tobytes(),9); open('/home/claude/fish/game/assets/av2.bin','wb').write(d); Image.fromarray(A).save('/home/claude/fish/game/assets/av2.png'); print('av2.bin',len(d)); json.dump(N,open('/home/claude/fish/ref/names.json','w')); print(len(N))
    S=4; cols=12; s=np.full((CH*((len(at)+cols-1)//cols),CW*cols,3),(200,224,216),np.uint8)
    for i,o in enumerate(at): y,x=i//cols*CH,i%cols*CW; t=s[y:y+CH,x:x+CW]; m=o[...,3]>0; t[m]=o[m][:,:3]
    s[::CH]=150; s[:,::CW]=150; Image.fromarray(s).resize((s.shape[1]*3,s.shape[0]*3),0).save('/home/claude/fish/prev/b1.png'); print(s.shape)
