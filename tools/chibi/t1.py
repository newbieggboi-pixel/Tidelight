from ds import *
def show(L,out,S=5,cols=8,cw=36,ch=34):
    n=len(L); s=np.full((ch*((n+cols-1)//cols),cw*cols,3),(214,236,226),np.uint8)
    for i,o in enumerate(L):
        if o is None: continue
        h,w=o.shape[:2]; y,x=i//cols*ch+(ch-h)//2,i%cols*cw+(cw-w)//2; t=s[y:y+h,x:x+w]; m=o[...,3]>0; t[m]=o[m][:,:3]
    Image.fromarray(s).resize((s.shape[1]*S,s.shape[0]*S),0).save('/home/claude/fish/prev/'+out)
if __name__=='__main__':
    H=cells('head.png'); C=cells('cloth.png'); P=4.75; L=[]
    for r in(1,2,3,4,5,6,7): L+=[None if q is None else down(q[0],q[1],round(q[1].shape[1]/P),round(q[1].shape[0]/P)) for q in H[r]]
    show(L,'t1.png'); L=[]
    for r,(w,h) in((0,(27,18)),(1,(27,20)),(2,(19,14)),(3,(23,11)),(4,(27,27)),(5,(21,9)),(6,(14,12)),(8,(12,14))): L+=[None if q is None else down(q[0],q[1],w,h) for q in C[r]]
    show(L,'t2.png',cw=30,ch=29)
