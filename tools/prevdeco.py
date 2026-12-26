from PIL import Image
import numpy as np, json
A='../game/assets/'; o=Image.new('RGB',(1700,1840),(30,90,115)); I=lambda n:Image.open(A+n+'.png').convert('RGBA')
def P(i,x,y,s=1): i=i.resize((int(i.width*s),int(i.height*s)),0); o.paste(i,(x,y),i)
an=I('angler').crop((0,0,56,56)); h=I('hats'); b=I('backs')
for k in range(12): P(an,k*136,10,2.4); P(h.crop((k*56,0,k*56+56,56)),k*136,10,2.4)
for k in range(6): P(b.crop((k*72,0,k*72+72,72)),k*180-19+20,150-10,2.4); P(an,k*180+20,150,2.4)
P(I('deck'),0,330,2); P(I('charm'),780,330,2); P(I('spots'),1300,330,2); P(I('icons3'),0,450,2.4); P(I('santa'),900,420,2); P(I('boat6'),0,560,2)
r=I('rods_big'); P(r.crop((0,14*132,236,15*132)),440,560,1.6); P(r.crop((0,15*132,236,16*132)),840,640,1.6); P(I('xmas_far'),0,860); z=I('xmas_water'); g=I('xmas_glow')
a=np.asarray(z).astype(float); a[...,:3]*=.75; q=np.asarray(g).astype(float); a[...,:3]=np.clip(a[...,:3]+q[...,:3]*q[...,3:]/255,0,255); P(Image.fromarray(a.astype('uint8')),0,1000)
m=json.load(open(A+'fish/fish.json'))
for n,x in (('reindeer',940),('pinefish',1280)): v=m[n]; P(I('fish/'+n).crop((0,0,v['w'],v['h'])),x,1050,2)
o.save('../prev/deco.png')
