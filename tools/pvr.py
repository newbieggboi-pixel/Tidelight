from PIL import Image
A='../game/assets/'; o=Image.new('RGB',(1500,1500),(30,90,115))
def P(i,x,y,s): i=i.convert('RGBA'); i=i.resize((int(i.width*s),int(i.height*s)),0); o.paste(i,(x,y),i)
b=Image.open(A+'rods_big.png').convert('RGBA'); 
for j in range(14): P(b.crop((0,j*132,236,j*132+132)),(j%5)*300,(j//5)*170,1.25)
r=Image.open(A+'rods.png').convert('RGBA'); P(r.crop((0,112*5,784,112*6)),0,520,1); P(r.crop((0,112*13,784,112*14)),780,520,.9)
P(Image.open(A+'mermaid.png'),0,650,2); P(Image.open(A+'icons2.png'),0,860,2); P(Image.open(A+'bolt.png'),760,640,1); P(Image.open(A+'eclipse.png'),850,660,2); P(Image.open(A+'motes.png'),1000,660,3); P(Image.open(A+'aurora.png'),700,930,1)
o.crop((0,0,1500,1100)).save('../prev/rods.png')
