import json,numpy as np; from PIL import Image
A='../public/assets/'; m=json.load(open(A+'fish/fish.json')); items=[]
for k,v in m.items():
    c=np.asarray(Image.open(A+f'fish/{k}.png').convert('RGBA').crop((0,0,v['w'],v['h']))); ys,xs=np.where(c[...,3]>20); b=[int(xs.min()),int(ys.min()),int(xs.max()-xs.min()+1),int(ys.max()-ys.min()+1)]; v['box']=b; t=Image.fromarray(c[b[1]:b[1]+b[3],b[0]:b[0]+b[2]]); f=max(1,int(np.ceil(max(t.width/170,t.height/110)))); t=t.resize((t.width//f,t.height//f),0); items.append((k,t))
items.sort(key=lambda q:-q[1].height); W=1024; x=y=rh=0; pos={}; o=Image.new('RGBA',(W,3000))
for k,t in items:
    if x+t.width>W: x=0; y+=rh+1; rh=0
    o.paste(t,(x,y)); pos[k]=[x,y,t.width,t.height]; x+=t.width+1; rh=max(rh,t.height)
o=o.crop((0,0,W,y+rh)); o.quantize(256,method=Image.Quantize.FASTOCTREE,dither=0).save(A+'thumbs.png'); json.dump(pos,open(A+'thumbs.json','w'),separators=(',',':')); json.dump(m,open(A+'fish/fish.json','w'),separators=(',',':')); print(len(m),o.size)
