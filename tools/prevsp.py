import sys; from species import *
def sheet(keys,out,S=2,W=1500,row=0):
    x=y=6; rh=0; o=Image.new('RGB',(W,3000),(38,96,128))
    for k in keys:
        m=json.load(open('../game/assets/fish/fish.json'))[k]; i=Image.open(f'../game/assets/fish/{k}.png').convert('RGBA'); 
        for fr in ((0,0),(1,1)) if row else ((0,0),):
            c=i.crop((fr[1]*m['w'],fr[0]*m['h'],(fr[1]+1)*m['w'],(fr[0]+1)*m['h'])); c=c.resize((int(c.width*S),int(c.height*S)),0)
            if x+c.width>W: x=6; y+=rh+6; rh=0
            o.paste(c,(x,y),c); x+=c.width+8; rh=max(rh,c.height)
    o.crop((0,0,W,y+rh+6)).save(out)
if __name__=='__main__': a,b=map(int,sys.argv[1].split(':')); sheet(NEW[a:b],'../prev/sp.png',float(sys.argv[2]) if '.' in sys.argv[2] else int(sys.argv[2]))
