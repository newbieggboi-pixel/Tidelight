from PIL import Image
A='/home/claude/fish/game/assets/'; o=Image.new('RGB',(1520,1250),(90,150,190)); I=lambda n:Image.open(A+n).convert('RGBA')
def P(i,p,s=1): i=i.resize((i.width*s,i.height*s),0); o.paste(i,p,i)
P(I('sky_day.png').crop((0,0,760,230)),(0,0)); P(I('harbor.png'),(0,0)); P(I('sky_night.png'),(760,0)); h=I('harbor.png'); d=Image.blend(h.convert('RGB'),Image.new('RGB',h.size,(14,20,60)),.62); o.paste(d,(760,0),h); P(I('harbor_lights.png'),(760,0))
P(I('angler.png'),(0,370),2); P(I('rods.png').crop((0,0,672,192)),(460,370)); P(I('boat0.png'),(1140,370),2); P(I('boat1.png'),(1140,500),2); P(I('icons.png'),(0,840),2); P(I('splash.png'),(0,910),2); P(I('ink.png'),(0,1040)); P(I('hook.png'),(740,1040),3); P(I('lamp.png'),(780,1040),3); P(I('bang.png'),(860,1040),3); P(I('meteor.png'),(960,1040),2); P(I('spark.png'),(1220,1040),3); P(I('bubbles.png'),(1220,1100),3)
o.save('/home/claude/fish/prev/props.png')
