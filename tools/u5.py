from h import *
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; K=[]
    for n,w,h in(('port',390,740),('small',667,320),('tab',1024,700)):
        pg=page(b,w,h,er=er,cloud=False); pg.tap('#go'); time.sleep(.6); pg.evaluate("dev.setState({v:2,t:1,coins:900000,day:9,min:700,rods:['bamboo','storm'],rod:'storm',gear:{reel:5,line:6,sonar:3,box:2},zones:['pond','reef','sea'],zone:'sea',depth:30,dex:{minnow:{n:1,s:1}}});dev.home()"); time.sleep(.5); pg.screenshot(path=P+f'g_{n}1.png'); pg.locator('.hb',has_text='ร้านคันเบ็ด').tap(); time.sleep(.5); pg.screenshot(path=P+f'g_{n}2.png'); pg.tap('[data-a=close]'); pg.evaluate("void dev.sail('sea')"); time.sleep(3.5); pg.screenshot(path=P+f'g_{n}3.png'); K+=[f'g_{n}{i}' for i in(1,2,3)]
    print(er); b.close()
from PIL import Image
o=Image.new('RGB',(1560,1500)); y=0
for r in range(3):
    im=[Image.open(P+k+'.png').convert('RGB') for k in K[r*3:r*3+3]]; im=[i.resize((512,int(i.height*512/i.width))) for i in im] if r else [i.resize((330,626)) for i in im]
    for j,i in enumerate(im): o.paste(i,(j*(im[0].width+8),y))
    y+=im[0].height+8
o.crop((0,0,1560,y)).save(P+'G.png')
