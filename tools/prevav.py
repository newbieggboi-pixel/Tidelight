import re,numpy as np; from PIL import Image
src=open('/home/claude/fish/game/data/look.js').read(); pal=lambda n:[[tuple(int(c[i:i+2],16) for i in(0,2,4)) for c in q.split()[1:]] for q in re.search(r"const %s = P\('([^']+)'\)"%n,src)[1].split('|')]
SK,HU,EY=pal('SKIN'),pal('HUE'),pal('EYE'); A='/home/claude/fish/game/assets/'; I={k:np.asarray(Image.open(A+f'av_{k}.png')) for k in('body','arm','hback','hfront','face')}
def comp(l,pose=0,f=0):
    g,sk,hs,hc,ey,ec,mo,ex,of,c1,c2,c3=l; o=np.zeros((56,56,4),int); dy=(0,0,1,1)[f]
    def lay(k,r,c,d=0):
        t=I[k][r*56:r*56+56,c*56:c*56+56].astype(int); t=np.roll(t,d,0) if d else t; m=t[...,3]>0; o[m]=t[m]
    p=pose*4+f; b=(f==3 and pose==0)
    lay('hback',hs,f,dy); lay('body',of*2+g,p); lay('face',6,4,dy); lay('face',ey,g*0+(1 if b else 0)+(2 if g else 0),dy); lay('face',5 if pose==3 else mo,4,dy); lay('face',ex,5,dy); lay('hfront',hs,f,dy); lay('arm',of*2+g,p)
    M={1:SK[sk],2:HU[hc],3:HU[c1],4:HU[c2],5:HU[c3]}; r=o.copy()
    k=(o[...,3]>0)&(o[...,1]==0)&(o[...,0]<5)&(o[...,2]<7)&(o[...,0]>0)
    for y,x in zip(*np.where(k)): i,m=o[y,x,0]-1,o[y,x,2]; r[y,x,:3]=EY[ec][0] if m==6 else M[m][i]
    a=r[...,3]>0; q=r.copy()
    for y in range(56):
        for x in range(56):
            if not a[y,x]:
                n=[r[y+d,x+e,:3] for d,e in((0,1),(0,-1),(1,0),(-1,0)) if 0<=y+d<56 and 0<=x+e<56 and a[y+d,x+e]]
                if n: q[y,x,:3]=np.mean(n,0)*.32*.65+np.array([11,16,48])*.35; q[y,x,3]=255
    return Image.fromarray(q.astype('uint8'))
if __name__=='__main__':
    o=Image.new('RGB',(1500,1180),(46,120,140)); rg=np.random.default_rng(3)
    def P(i,x,y,s=3): i=i.resize((56*s,56*s),0); o.paste(i,(x,y),i)
    B=[0,1,0,1,1,3,0,0,0,3,9,8]
    for k in range(15): l=B[:]; l[2]=k; l[3]=(1,3,5,0,6,2,8,7,4,1,3,0,11,10,0)[k]; l[0]=k%2; P(comp(l),(k%8)*184,(k//8)*160)
    for k in range(12):
        for g in(0,1): l=B[:]; l[0]=g; l[2]=(0,2)[g]; l[8]=k; l[9]=(3,8,12,5,6,7,11,5,0,5,0,0)[k]; l[10]=(9,3,8,3,12,3,10,3,4,12,0,0)[k]; l[11]=(8,0,8,8,8,5,2,7,0,0,0,0)[k]; P(comp(l,g*3 if k%3==0 else 0,0),k*122,330+g*150)
    for k in range(9): l=B[:]; l[4]=k%7; l[5]=k%8; l[6]=k%5; l[7]=k; l[1]=k; l[3]=k; l[2]=(0,1,11,12,6,0,13,0,3)[k]; l[0]=k%2; P(comp(l,(0,0,0,0,1,2,3,0,0)[k]),k*160,640)
    for k in range(9): l=[int(rg.integers(n)) for n in(2,6,15,13,7,8,5,9,12,13,13,13)]; P(comp(l),k*160,820)
    for k in range(4): P(comp([1,0,4,6,2,3,0,1,4,6,12,0],0,k),k*160,1000); P(comp([0,4,8,5,4,7,2,8,9,5,12,0],1,k),640+k*160,1000)
    o.save('/home/claude/fish/prev/av.png')
