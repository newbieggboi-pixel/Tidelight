# ท่ายืนและท่าเดินของตัวละคร (ใช้ที่ท่าเรือและหน้าแต่งตัว) ช่องละ 56x72: 4 เฟรมลำตัว + 4 เฟรมแขน | หัว ผม หน้า ใช้ชุดเดียวกับท่านั่ง
from avatar import *
import avatar as V
SHO=R('#5a2f22 #8f5235 #c98755'); CH=72
def leg(im,x0,x1,g,far,col,top=50,r=None,up=0,kn=0):
    r=r or (3.9 if g==0 else 3.4); im.tube([(x0,top),(x0+(x1-x0)*.5+kn,58-up*.4),(x1,66-up)],lambda s:r-.7*s,lit(col,.5 if far else .8,.34))
def shoes(im,x,o,far,up=0):
    c={'void':R('#1a1026 #33204a #5a3a80'),'royal':R('#1a1a26 #33364a #5a6080'),'dress':A_,'kimono':R('#4a2a1a #8a5a34 #c98f58'),'thai':S,'diver':R('#16181e #2c3140 #56607a'),'rain':M}.get(o,SHO)
    im.ell(x+1.6,67.4-up,4.2,2.5,c if not far else c[:max(2,len(c)-1)]); 
    if o not in('thai','kimono'): im.tube([(x-1.4,69.3-up),(x+5,69.3-up)],lambda s:.5,hx('#2a1720'))
STEP=dict(near=((6.5,0,1),(0,0,.5),(-6.5,1.5,.5),(.5,4.5,3)),far=((-6.5,1.5,.5),(.5,4.5,3),(6.5,0,1),(0,0,.5)))      # เฟรมเดิน: (เลื่อนเท้า, ยก, งอเข่า)
def body(im,r,c,walk=False):
    o,g=OUT[r//2],r%2; y=Y+((1,0,1,0) if walk else (0,0,1,1))[c%4]; far,near=(X+4.6,X+5.6),(X-3.4,X-3.6); wf,wn=(STEP['far'][c%4],STEP['near'][c%4]) if walk else ((0,0,0),(0,0,0))
    if walk: far,near=(X+2.6,X+1.4+wf[0]),(X-1.4,X-1.4+wn[0])
    C={'void':VO,'royal':RO}.get(o,M); xx,yy=im.grid()
    for (a,b),fr,(_,up,kn) in((far,1,wf),(near,0,wn)):
        kw=dict(up=up,kn=kn)
        if o in('dress','kimono'): leg(im,a,b,g,fr,S,r=2.9,**kw)
        elif o=='thai': leg(im,a,b,g,fr,S,r=3.1,**kw); im.tube([(a,50),(a+(b-a)*.6+kn*.8,59.5-up*.5)],lambda s:4.8-.9*s,lit(P,.5 if fr else .78))
        elif o=='rain': leg(im,a,b,g,fr,P,**kw); im.tube([(b-(b-a)*.25+kn*.3,61.5-up*.8),(b,66-up)],lambda s:3.5,lit(M,.5 if fr else .75))
        else: leg(im,a,b,g,fr,M if o=='diver' else P,**kw)
        shoes(im,b,o,fr,up)
    # แขนข้างไกล โผล่หลังลำตัว
    w0=7.4 if g==0 else 6.1; sw=(-5,0,5,0)[c%4] if walk else 0; q=[(X+w0-.6,y+8),(X+w0+2.6+sw*.4,y+14),(X+w0+2.2+sw,y+19-abs(sw)*.35)]; bare=o in('dress','overall','vest','thai'); cut=.42 if bare else .88; AC=A_ if o=='varsity' else C
    im.tube(q,lambda s:2.4-.4*s,lambda s,v,a,b:np.where((s>cut)[...,None],ramp(S,.5-.3*v,a,b,.3),ramp(AC,.45-.3*v,a,b,.3))); im.ell(q[-1][0],q[-1][1]+.5,2,2,S[:3])
    T=Img(56,CH)
    if o=='dress':
        sh=lambda S_,T_,a,b:ramp(M,.86-.4*np.abs(S_-.6)-.2*T_,a,b,.4); w=(0,.6,1.1,.6)[c%4]
        T.patch([(X-w0,y+5),(X+w0,y+5)],[(X-w0+1,y+14),(X+w0-1,y+14)],sh); T.patch([(X-w0+1,y+13),(X+w0-1,y+13)],[(X-12-w*.5,61),(X+12-w*.5,61)],lambda S_,T_,a,b:ramp(M,.85-.22*T_-.22*(((S_*6)%1)<.3),a,b,.3)); T.tube([(X-12-w*.5,60.5),(X,61.6),(X+12-w*.5,60.5)],lambda s:.9,A_[3]); T.tube([(X-w0+1,y+14),(X+w0-1,y+14)],lambda s:1.4,A_[2])
    else: torso(T,o,g,y)
    im.over(T); w1=10.2 if g==0 else 8.6
    fold=lambda K_,l=.8,n=5:lambda S_,T_,a,b:ramp(K_,l-.36*np.abs(S_-.6)-.14*T_-.16*(((S_*n)%1)<.22),a,b,.3)
    if o=='kimono': im.patch([(X-w1,50),(X+w1-1,50)],[(X-w1+.8,64),(X+w1-1.2,64)],fold(M,.82,3)); im.tube([(X+3,51),(X+4.6,64)],lambda s:.5,M[0]); im.tube([(X-w1+1,63.6),(X+w1-1.4,63.6)],lambda s:.7,A_[2])
    if o=='rain': im.patch([(X-w1,50),(X+w1-1,50)],[(X-w1-2,58),(X+w1+1,58)],fold(M,.84,4)); im.tube([(X-w1-2,57.8),(X+w1+1,57.8)],lambda s:.6,M[1]); im.tube([(X+1.5,51),(X+1.5,57)],lambda s:.5,M[0])
    if o=='void': w=(0,.6,1.2,.6)[c%4]; im.patch([(X-w1,50),(X+w1-1,50)],[(X-w1-3-w,66),(X+w1+1-w*.5,66)],fold(VO,.8,5)); [im.dot(X+a,b,hx(k)) for a,b,k in((-7,55,'#ffe58a'),(-2,59,'#8dffee'),(5,56,'#ff8fe0'),(8,62,'#ffffff'),(-9,63,'#8dffee'))]; im.tube([(X+1,51),(X+1,66)],lambda s:.6,hx('#c79bf4')); im.tube([(X-w1-3-w,65.6),(X+w1+1-w*.5,65.6)],lambda s:.7,VO[3])
    if o=='royal': im.patch([(X-w1,50),(X-1,50)],[(X-w1-2,61),(X-3.5,61)],fold(RO,.8,3)); im.patch([(X+3.5,50),(X+w1-1,50)],[(X+6.5,60),(X+w1+.6,60)],fold(RO,.62,2)); im.tube([(X-w1-2,60.8),(X-3.5,60.8)],lambda s:.6,GD[2]); im.tube([(X+6.5,59.8),(X+w1+.6,59.8)],lambda s:.6,GD[2])
def arm(im,r,c,walk=False):
    o,g=OUT[r//2],r%2; f=c%4; y=Y+((1,0,1,0) if walk else (0,0,1,1))[f]; sw=(-6.5,0,6.5,0)[f] if walk else 0; collar(im,o,g,y,f)
    C={'void':VO,'royal':RO,'varsity':A_}.get(o,M); bare=o in('dress','overall','vest','thai'); cut=.42 if bare else .86; w0=7.4 if g==0 else 6.1
    Q=[(X-w0+2.6,y+8.5),(X-w0+.4+sw*.4,y+14.5),(X-w0+2.6+sw,y+20-abs(sw)*.3)]; wide=o in('kimono','void')
    fn=lambda s,v,a,b:np.where((s>cut)[...,None] if not wide else (s>2)[...,None],ramp(S,.84-.35*v,a,b,.3),ramp(C,.86-.36*v,a,b,.3)); rr=3.1 if g==0 else 2.7
    im.tube(Q,(lambda s:rr+1.5*s) if wide else (lambda s:rr-.5*s),fn); im.ell(Q[-1][0]+.4,Q[-1][1]+(3 if wide else 1),2.3,2.2,S)
def make(name,walk):
    o=np.zeros((24*CH,8*56,4),np.uint8)
    for r in range(24):
        for c in range(8): im=Img(56,CH); (body if c<4 else arm)(im,r,c,walk); o[r*CH:r*CH+CH,c*56:c*56+56]=im.rgba()
    assert set(np.unique(o[...,3]))<={0,255}; Image.fromarray(o).save(A+name+'.png',optimize=True)
if __name__=='__main__': make('av_stand',False); make('av_walk',True)
