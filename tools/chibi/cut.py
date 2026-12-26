import numpy as np,cv2; from PIL import Image
R='/home/claude/fish/ref/'
def load(f): return np.asarray(Image.open(R+f).convert('RGB')).astype(np.uint8)
def rows(a):   # แถวคั่นด้วยเส้นเขียวเต็มความกว้าง
    g=np.abs(a.astype(int)-np.array([150,210,190])).sum(2)<70; r=g[:,20:-20].mean(1)>.7; ys=[i for i in range(len(r)) if r[i]]; out=[]; p=0
    for y in ys+[a.shape[0]]:
        if y-p>40: out.append((p+1,y-1))
        p=y
    return out
def items(a,y0,y1,n=8):
    b=a[y0+2:y1-2].astype(int); bg=np.median(b[:6].reshape(-1,3),0); d=np.abs(b-bg).sum(2); m=(d>75); m[:, :6]=0; m[:,-6:]=0
    k=cv2.dilate(m.astype(np.uint8),np.ones((5,5))); c,l,s,_=cv2.connectedComponentsWithStats(k); W=a.shape[1]/n; box={}
    for i in range(1,c):
        x,y,w,h,A=s[i]
        if A<60: continue
        q=int((x+w/2)//W); X=box.setdefault(q,[1e9,1e9,0,0]); box[q]=[min(X[0],x+2),min(X[1],y+2),max(X[2],x+w-2),max(X[3],y+h-2)]
    return [(q,[int(v) for v in b_]) for q,b_ in sorted(box.items())],bg,m
if __name__=='__main__':
    for f in('head.png','cloth.png'):
        a=load(f); rr=rows(a); print(f,len(rr),rr)
        for i,(y0,y1) in enumerate(rr):
            it,bg,_=items(a,y0,y1); print(i,bg,[(q,b[2]-b[0],b[3]-b[1]) for q,b in it])
