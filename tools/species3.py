import species as SS; from species import *
def tree_top(im,x,y,s,p):
    im.poly([(x-15*s,y+4*s),(x-15*s,y-8*s),(x+15*s,y-8*s),(x+15*s,y+4*s)],lambda X,Y:ramp(RP['rust'],.75-.2*((Y%4)<1),X,Y)); im.poly([(x-20*s,y-7*s),(x,y-24*s),(x+20*s,y-7*s)],lambda X,Y:ramp(RP['white'],.95-(Y-y+24*s)*.02/s,X,Y)); im.poly([(x-4*s,y+4*s),(x-4*s,y-4*s),(x+4*s,y-4*s),(x+4*s,y+4*s)],RP['gold'][3]); im.poly([(x+8*s,y-14*s),(x+8*s,y-26*s),(x+13*s,y-26*s),(x+13*s,y-11*s)],RP['red'][1]); [im.dot(x+(10+k)*s,y-(30+k*4)*s,'#ffffff',.7) for k in range(3)]
def over(fn,ex):
    def d(an,i):
        im=fn(an,i); ex(im,i); im.outline(); return im
    return d
def find(im,c):
    m=np.abs(im.c-hx(c)).sum(-1)<3; ys,xs=np.where(m&(im.a>.5)); return (xs.mean(),ys.mean()) if len(xs) else None
def rednose(im,i):
    ys,xs=np.where((im.a>.5)&(np.abs(im.c-RP['brown'][3]).sum(-1)<200)); k=xs>=xs.max()-2; x,y=xs[k].mean(),ys[k].mean(); im.ell(x,y,5,5,hx('#ff5a4a')); im.dot(x-2,y-2,'#ffffff')
def lights(im,i):
    ys,xs=np.where(im.a>.5); r=np.random.default_rng(5); idx=r.choice(len(xs),26,replace=False)
    for k,j in enumerate(idx): c=('#ffd95e','#ff5a5a','#7ff0ff','#ffffff')[(k+i)%4]; [im.dot(xs[j]+a,ys[j]+b,c) for a,b in((0,0),(1,0),(0,1),(1,1))]
def santahat(L,H,q=.13,z=1.):
    def f(im,x,y,s):
        im.tube([(x+4*s,y),(x-2*s,y-12*s),(x-14*s,y-14*s)],lambda t:7*s*(1-t*.75),sw_(RP['red'],.65)); im.tube([(x-8*s,y+1*s),(x,y-1*s),(x+9*s,y+2*s)],lambda t:2.8*s,RP['white'][3:]); im.ell(x-15*s,y-13*s,3.4*s,3.4*s,RP['white'])
    return f
SP3=dict(
# บึง
guppy=mk(26,5,'torp','aqua','silver',f='orange',tail='veil',dor='sail',p=[('grad','violet',8)],eye_=(1.9,.14,.1),ts=1.7),
padcrab=crab(26,'red','rust',.9),
jarfrog=mk(34,14,'big','leaf','yellow',f='green',tail=0,dor=0,anal=0,pec='legs',p=[('spots','green',8)],eye_=(4,.16,.75),ts=.7,op=(.2,.25,.5)),
gar=mk(92,8,'arrow','green','lime',f='green',tail='round',dor='fin',p=[('net','lime',7)],ex=[('sword','green',.5),T],eye_=(2.4,.08,.2),ts=1.1),
padray=rayf(.62,'leaf','lime',tail='#ff8e9f',edge='#d4ee86',horn=0,e2='#ffe58a',veins='lime'),
coin=mk(76,15,'torp','gold','yellow',f='orange',tail='fan',dor='long',pec='big',p=[('rings','yellow',10)],ex=[('whisk','gold',.6)],eye_=(3,.12,.2),ts=.9),
teapot=mk(62,24,'box','white','ice',f='blue',tail='round',dor='leaf',p=[('batik','blue',14)],ex=[('horn','blue',.5)],eye_=(3.4,.2,.2),ts=.5,op=(.08,.2,.2)),
swan=mk(120,13,'torp','white','ghost',f='ghost',tail='veil',dor='plume',anal=3,pec='wing',ex=[('crown','gold',1.),('belt','gold')],eye_=(3,.08,.2),ts=1.4,e2='#ffd95e'),
# ปะการัง
cleaner=mk(38,7,'arrow','red','white',f='pink',tail='fan',dor='spikes',pec='legs',p=[('lines','white',6)],ex=[('whisk','white',1.2)],eye_=(2.2,.12,.3),ts=.9),
bluetang=mk(46,16,'disc','blue','navy',f='yellow',tail='fork',dor='long',anal=2,p=[('mask','navy',9)],eye_=(2.8,.16,.2),ts=.62),
skirt=mk(66,7,'flat','magenta','orange',f='pink',tail='round',dor=0,anal=0,pec=0,p=[('spots','yellow',9)],ex=[('leafs','pink'),('horns','yellow',.4)],eye_=(2,.07,.3),amp=4,ts=1.3),
zebracuttle=squid(76,14,'white','teal',arm=8,mantle=.62,spots='black',tl=.8),
fivecolor=mk(110,8,'eel','magenta','yellow',f='cyan',tail='round',dor='long',anal=2,p=[('cake','cyan',22),('rings','yellow',8)],eye_=(2.6,.06,.3),amp=8,k=7,stiff=.75),
napoleon=mk(108,28,'hump','teal','aqua',f='blue',tail='round',dor='long',anal=2,p=[('net','lime',10)],eye_=(3.6,.15,.25),ts=.6),
porcelain=rayf(1.12,'blue','white',tail='#ffffff',edge='#e2f4ff',e2='#ffe58a',veins='white'),
phoenix=mk(118,13,'torp','lava','gold',f='lava',tail='flame',dor='plume',anal=3,pec='wing',p=[('net','gold',7)],ex=[('crown','gold',.9),('wing2',)],eye_=(3,.08,.2),ts=1.4,e2='#fff2a0'),
# ทะเลเปิด
skip=mk(70,12,'torp','navy','silver',f='navy',tail='lunate',dor='twin',p=[('lines','silver',8)],eye_=(2.8,.12,.1),ts=.9),
moonjelly=jelly(26,40,'ghost','violet',n=9),
sparrow=mk(76,9,'torp','magenta','pink',f='violet',tail='fork',dor='fin',pec='wing',ex=[('wing2',)],eye_=(2.8,.11,.15),ts=1.2),
barracuda=mk(142,11,'arrow','silver','white',f='grey',tail='fork',dor='twin',p=[('tiger','grey',13)],ex=[T],eye_=(3.2,.09,.2),ts=1.3,op=(.13,.2,.8)),
grouper=mk(150,38,'big','brown','tan',f='brown',tail='round',dor='spikes',p=[('cow','rust',17)],eye_=(5,.14,.35),ts=.6,op=(.14,.25,.5),e2='#ffb03a'),
thresher=mk(170,22,'shark','violet','white',f='violet',tail='lyre',dor='shark',pec='big',ex=[T],eye_=(3.6,.1,.2),ts=1.25,op=(.13,.45,.5)),
starshark=mk(236,38,'shark','navy','ice',f='navy',tail='shark',dor='shark',pec='big',p=[('spots','ice',13),('stars','ghost',9)],eye_=(3.6,.1,.05),ts=.85,op=(.08,.3,.4),e2='#8dffee'),
raindragon=mk(240,15,'eel','aqua','white',f='white',tail='veil',dor='long',anal=0,pec='lobe',p=[('net','white',9)],ex=[('antler','ice'),('mane','white'),('whisk','ice',.8)],eye_=(4,.05,.35),amp=13,k=8.5,stiff=.65,ts=1.1,e2='#4f8eea'),
# ทะเลหนาว
krill=mk(40,7,'arrow','pink','white',f='pink',tail='fan',dor=0,pec='legs',ex=[('whisk','pink',1.2),('belt','cyan')],eye_=(2.6,.12,.3),ts=.8),
capelin=mk(60,7,'torp','teal','silver',f='silver',tail='fork',p=[('half','silver',9)],eye_=(2.6,.12,.1),ts=1.2),
iceeel=mk(150,10,'eel','ghost','ice',f='ice',tail='round',dor='long',anal=2,p=[('bones','ice',9)],al=.75,eye_=(3,.06,.3),amp=9,k=7,stiff=.7,e2='#4f8eea'),
rabbitsquid=squid(88,19,'white','pink',arm=8,web=1,ears=1,mantle=.55,tl=.8,e2='#ff8fce'),
sealion=mk(150,28,'drop','navy','ice',f='cyan',tail='fan',dor=0,pec='big',anal=0,ex=[('whisk','white',.8),('mane','cyan')],eye_=(5,.13,.2),ts=.85,e2='#10121f'),
icepiranha=mk(92,34,'disc','ice','blue',f='blue',tail='fork',dor='spikes',p=[('plates','ice',14)],ex=[T,('ice','ice')],eye_=(5,.17,.25),ts=.5,op=(.2,.2,.55),e2='#ff735a'),
glacierturtle=turtle(150,'ice','blue','white',spike=1,f='ice',e2='#4f8eea'),
selkie=mk(190,24,'torp','navy','ghost',f='violet',tail='veil',dor='plume',anal=3,pec='wing',p=[('stars','cyan',9)],ex=[('mane','cyan'),('crown','ice',.8)],eye_=(4,.09,.2),ts=1.1,e2='#8dffee'),
# ใต้ทะเลลึก
neon=mk(48,7,'torp','abyss','abyss',f='magenta',tail='fork',p=[('lines','magenta',5)],ex=[('belt','cyan')],eye_=(3,.13,.1),ts=1.1,e2='#8dffee'),
inksaw=mk(128,14,'flat','black','grey',f='violet',tail='shark',dor='twin',ex=[('saw','silver',.9)],eye_=(3,.1,.3),ts=1.1),
glasscuke=mk(90,17,'box','ghost','pink',f='pink',tail='round',dor=0,anal=0,pec='legs',al=.7,p=[('rings','pink',13)],eye_=(2.4,.08,.4),ts=.6,amp=3),
sirenjelly=jelly(34,60,'violet','cyan',n=11,crown=5),
lighthouse=mk(196,24,'shark','stone','yellow',f='stone',tail='shark',dor='shark',pec='big',ex=[('lure','gold',1.2),('belt','gold'),T],eye_=(3.8,.1,.25),ts=1.,op=(.14,.5,.5),e2='#ffd95e'),
spineel=mk(210,13,'eel','abyss','cyan',f='cyan',tail='flame',dor='spikes',anal=0,p=[('bones','cyan',9)],ex=[T],eye_=(3.6,.05,.3),amp=13,k=8,stiff=.7,e2='#8dffee'),
jadenaut=nautilus(46,'teal','gold',arm='lime'),
ivory=mk(220,38,'torp','bone','white',f='gold',tail='trident',dor='sail',pec='lobe',p=[('plates','bone',22)],ex=[('tusk',None,1.),('crown','gold',1.2),('belt','cyan')],eye_=(5,.12,.2),ts=.8,e2='#25dcd0'),
# ร่องลึก
batfish=mk(120,16,'torp','purple','black',f='purple',tail='fork',dor='fin',pec='wing',ex=[('wing2',),T,('horns','purple',.4)],eye_=(4,.12,.2),ts=1.1,e2='#ff735a'),
lavashrimp=mk(140,20,'arrow','lava','black',f='lava',tail='fan',dor='spikes',pec='legs',p=[('veins','black',16)],ex=[('whisk','lava',1.2),('horn','lava',.4)],eye_=(4,.1,.3),ts=.8,amp=5),
cyclops=mk(150,54,'disc','magenta','purple',f='purple',tail='fan',dor='spikes',anal=2,p=[('veins','purple',18)],eye_=(19,.32,.05),ts=.42,op=(.05,.7,.1),e2='#fff2a0'),
starjelly=jelly(48,86,'magenta','gold',n=13,crown=11),
wyvernray=rayf(1.95,'teal','lime',tail='#d9f77c',edge='#8eedcb',e2='#ff735a',veins='lime'),
tyranno=mk(250,46,'big','green','tan',f='green',tail='whip',dor='spikes',pec='legs',anal=0,p=[('tiger','leaf',20)],ex=[T],eye_=(6,.12,.45),ts=.62,op=(.24,.1,.8),e2='#ffb03a'),
warhorse=mk(214,28,'drop','navy','gold',f='gold',tail='whip',dor='sail',pec='big',anal=0,p=[('plates','navy',20)],ex=[('nose','navy',.6),('horns','gold',.7),('mane','red'),('belt','gold')],eye_=(5,.1,.25),ts=.9,e2='#ff735a'),
worldserpent=mk(340,26,'eel','green','lime',f='lime',tail='flame',dor='spikes',anal=0,pec=0,p=[('net','lime',14)],ex=[('horns','bone',.6),('mane','leaf'),T],eye_=(6,.05,.3),amp=20,k=9,stiff=.6,op=(.1,.15,.8),e2='#ff735a'),
# คริสต์มาส
ginger=mk(48,14,'disc','rust','tan',f='rust',tail='round',dor='fin',p=[('lines','white',9),('spots','pink',12)],eye_=(2.8,.18,.2),ts=.6,e2='#ffffff'),
bauble=mk(38,17,'disc','red','gold',f='gold',tail='fan',dor='fin',p=[('lines','gold',9)],eye_=(3,.2,.15),ts=.5),
candycane=mk(104,8,'eel','white','white',f='red',tail='round',dor='long',p=[('cake','red',11)],eye_=(2.6,.07,.3),amp=7,k=6.5,stiff=.8,e2='#86c953'),
bellshrimp=mk(56,10,'arrow','gold','red',f='red',tail='fan',dor='spikes',pec='legs',p=[('bars','red',12)],ex=[('whisk','gold',.9)],eye_=(2.8,.12,.3),ts=.8),
stocking=mk(70,15,'gulp','red','white',f='white',tail='round',dor=0,pec='fin',p=[('mask','white',9)],eye_=(3,.08,.5),ts=.7,amp=4,e2='#ffffff'),
flakejelly=jelly(26,40,'ice','white',n=8,crown=9),
snowman=mk(58,24,'disc','white','white',f='red',tail='fan',dor='fin',ex=[('horn','orange',.45)],eye_=(3.4,.2,.15),ts=.45,e2='#262a36'),
pinefish=over(mk(110,34,'tri','green','leaf',f='leaf',tail='leaf',dor='flame',p=[('net','leaf',11)],ex=[('crown','gold',.7)],eye_=(3.6,.18,.05),ts=.55,e2='#ffd95e'),lights),
cabin=turtle(120,'tan','rust','white',top=tree_top),
reindeer=over(mk(150,22,'drop','brown','bone',f='red',tail='fan',dor='plume',pec='big',ex=[('antler','bone'),('mane','white')],eye_=(4,.1,.2),ts=.8,e2='#ffffff'),rednose),
giftsled=mk(150,36,'box','red','gold',f='gold',tail='trident',dor='sail',pec='big',p=[('bars','gold',46),('lines','gold',9)],ex=[('crown','gold',1.),('belt','cyan')],eye_=(4.6,.13,.2),ts=.6),
angel=mk(180,20,'torp','white','gold',f='gold',tail='veil',dor='plume',anal=3,pec='wing',p=[('stars','gold',9)],ex=[('wing2',),('crown','gold',1.2),('belt','gold')],eye_=(4,.08,.2),ts=1.3,e2='#4f8eea'),
# บอส
# ใช้ภาพจาก bossimport.py แทน: b_pond=mk(236,46,'big','brown','tan',f='green',tail='round',dor='spikes',pec='lobe',anal=2,p=[('cow','green',24)],ex=[('whisk','tan',1.6),('crown','gold',1.),('fur','green'),T],eye_=(6,.13,.4),ts=.6,op=(.24,.2,.5),e2='#ffd95e'),
# ใช้ภาพจาก bossimport.py แทน: b_reef=mk(250,54,'hump','pink','tan',f='orange',tail='fan',dor='spikes',pec='wing',anal=1,p=[('plates','pink',26)],ex=[('antler','orange'),('leafs','magenta'),('crown','gold',1.),T],eye_=(7,.13,.2),ts=.55,op=(.16,.3,.5),e2='#8dffee'),
b_sea=mk(310,48,'shark','navy','white',f='navy',tail='shark',dor='sail',pec='big',p=[('veins','yellow',34)],ex=[('horn','yellow',.8),('horns','yellow',.6),T],eye_=(6,.1,.2),ts=1.,op=(.18,.45,.62),e2='#ffd95e'),
b_ice=mk(310,58,'big','ice','white',f='blue',tail='trident',dor='spikes',pec='lobe',p=[('plates','ice',30)],ex=[('ice','ice'),('tusk',None,1.4),('horns','blue',.8),('fur','white')],eye_=(7,.12,.35),ts=.6,op=(.16,.25,.5),e2='#ff735a'),
b_deep=squid(330,56,'black','cyan',arm=11,mantle=.4,web=1,ears=1,spots='cyan',e2='#ff735a'),
b_trench=mk(330,72,'big','black','lava',f='lava',tail='flame',dor='flame',pec='lobe',anal=0,p=[('veins','lava',36)],ex=[('horns','lava',1.2),('mane','lava'),('tusk',None,1.),('crown','lava',.7),T],eye_=(9,.13,.35),ts=.55,op=(.24,.15,.65),e2='#fff2a0'),
b_xmas=mk(300,60,'big','white','ice',f='red',tail='fan',dor='spikes',pec='big',p=[('stars','cyan',9)],ex=[('fur','ice'),('antler','brown'),('crown','gold',.8),('belt','red'),T],eye_=(8,.13,.3),ts=.55,op=(.2,.22,.45),e2='#ff735a'),
)
SS.SP.update(SP3)
if __name__=='__main__':
    only=sys.argv[1:] or list(SP3); res={}
    for k in only:
        fr=[[SS.SP[k](a,i).rgba() for i in range(n)] for a,n in(('swim',8),('bite',4),('fight',6))]; al=np.max([f[...,3] for r in fr for f in r],0)>8; ys,xs=np.where(al); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; w,h=x1-x0,y1-y0; sh=np.zeros((h*3,w*8,4),np.uint8)
        for y,r in enumerate(fr):
            for x,f in enumerate(r): sh[y*h:y*h+h,x*w:x*w+w]=f[y0:y1,x0:x1]
        im=Image.fromarray(sh); im=im.quantize(120,method=Image.Quantize.FASTOCTREE,dither=0) if w*h>9000 else im; im.save(f'../game/assets/fish/{k}.png'); res[k]=dict(w=int(w),h=int(h),swim=8,bite=4,fight=6)
    m=json.load(open('../game/assets/fish/fish.json')); m.update(res); json.dump(m,open('../game/assets/fish/fish.json','w'),separators=(',',':'))
