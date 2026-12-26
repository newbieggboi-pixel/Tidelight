import json,sys; from PIL import Image; from prevav import comp
A='../game/assets/'; o=Image.new('RGB',(1500,900),(40,110,130)); I=lambda n:Image.open(A+n+'.png').convert('RGBA'); d=json.load(open(A+'deco.json'))
def P(i,x,y,s=3): i=i.resize((i.width*s,i.height*s),0); o.paste(i,(x,y),i)
def part(n,i): q=d[n]; k=q['ids'].index(i); return I({'ui':'icons3'}.get(n,n)).crop((k*q['w'],0,k*q['w']+q['w'],q['h']))
P(I('merchant'),0,0); m=comp([1,1,2,7,2,5,0,1,10,3,9,8])
for k,h in enumerate(('squidhat','halo')): P(m,k*180,350); P(part('hats',h),k*180,350)
b=part('backs','ghostlamp'); P(b,400-24,350-12); P(comp([0,2,6,8,1,3,0,0,11,3,9,8]),400,350); P(part('deck','idol'),600,350); [P(part('charm',c),760+k*110,370) for k,c in enumerate(('abysseye','hourglass'))]
[P(part('ui',c),k*95,540) for k,c in enumerate(('ruby','squidman','shop','look','horn','seal','potion','sack'))]
r=I('rods_big'); P(r.crop((0,16*132,236,17*132)),780,480); P(I('rods').crop((0,16*112,112,17*112)),1150,0)
o.save('../prev/merch.png')
