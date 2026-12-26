from species import *; from scene import save,vor,surf; import scene; from zones2 import *; from props import ST,WD,A,YE,PK,VI,BL,RD,OR,TE,GR,SK
J=lambda n:RP[n]; import json
def sheet(name,w,h,L):
    ids=list(L); o=np.zeros((h,w*len(ids),4),np.uint8)
    for k,i in enumerate(ids): im=Img(w,h); L[i](im); im.outline(.32); o[:,k*w:k*w+w]=im.rgba()
    Image.fromarray(o).save(A+name+'.png'); return dict(w=w,h=h,ids=ids)
X,Y=28,19    # กลางศีรษะในช่อง 56x56 (คนอยู่ x=27,y=30)
star=lambda im,x,y,r,c:im.polyf([(x+np.cos(k*pi/5-pi/2)*(r if k%2==0 else r*.45),y+np.sin(k*pi/5-pi/2)*(r if k%2==0 else r*.45)) for k in range(10)],c)
def H_straw(im): im.ell(X,Y+2.5,15.5,3.8,J('tan'),bias=.05); im.ell(X-1,Y-1.5,8,6,J('gold')); im.tube([(X-8,Y+1),(X,Y+2),(X+7,Y+1)],lambda s:1,J('red')[2])
def H_beanie(im): im.ell(X-1,Y-1,9.5,8,J('teal')); im.tube([(X-10,Y+3),(X,Y+4.5),(X+9,Y+3)],lambda s:2.4,lambda S,V,x,y:ramp(J('cyan'),.8-.3*(((S*9)%1)<.4),x,y)); im.ell(X-2,Y-10,3.6,3.6,J('white'))
def H_santa(im): im.tube([(X+3,Y+1),(X-3,Y-9),(X-14,Y-7)],lambda t:8*(1-t*.72),sw_(J('red'),.65)); im.tube([(X-10,Y+3),(X,Y+4.6),(X+10,Y+3)],lambda s:2.8,J('white')[3]); im.ell(X-15,Y-5,3.6,3.6,J('white'))
def H_antler(im): im.tube([(X-9,Y+2),(X,Y-2),(X+9,Y+2)],lambda s:1.5,J('red')[2]); [ (im.tube([(X+o*5,Y),(X+o*8,Y-9),(X+o*13,Y-16)],lambda t:1.7*(1-t*.5),J('brown')[3]),im.tube([(X+o*7.5,Y-7),(X+o*3,Y-14)],lambda t:1.2,J('brown')[4]),im.tube([(X+o*10,Y-12),(X+o*15,Y-11)],lambda t:1.1,J('brown')[4])) for o in(-1,1)]
def crown(im,c,j,sp): im.polyf([(X-10,Y+4),(X-11,Y-5),(X-6,Y),(X-1,Y-9),(X+4,Y),(X+9,Y-5),(X+8,Y+4)],lambda x,y:ramp(J(c),.95-(y-Y+9)*.045,x,y)); [im.ell(a,Y+1.5,1.5,1.5,J(j)) for a in(X-6,X-1,X+4)]; [im.ell(X+a,Y+b,1.6,1.6,J(sp)) for a,b in((-11,-6),(-1,-10),(9,-6))]
def H_mud(im): crown(im,'rust','lime','green'); [im.tube([(X+a,Y+3),(X+a-1,Y+8)],lambda t:1.2,J('green')[2]) for a in(-9,-4,6)]
def H_coral(im): crown(im,'pink','cyan','orange'); [(im.tube([(X+a,Y-1),(X+a*1.5,Y-13)],lambda t:1.7*(1-t*.4),J('orange')[2]),im.ell(X+a*1.5,Y-13,1.8,1.8,J('orange'))) for a in(-6,1,7)]
def H_captain(im): im.ell(X,Y-3,12,5.5,J('white')); im.tube([(X-9,Y+2),(X,Y+3),(X+9,Y+2)],lambda s:2.6,J('navy')[1]); im.ell(X+6,Y+5,8,2.2,J('black')); star(im,X+3,Y-2,4,J('gold')[3])
def H_ice(im): [im.polyf([(X+a-3,Y+4),(X+a*1.25,Y-h),(X+a+3,Y+4)],J('ice')[2+k%3]) for k,(a,h) in enumerate(((-9,8),(9,8),(-5,14),(5,14),(0,19)))]; im.tube([(X-10,Y+3),(X,Y+4),(X+10,Y+3)],lambda s:2,J('blue')[2])
def H_diver(im): im.ell(X,Y+7,14,14,hx('#bff4ff'),a=.33); x,y=im.grid(); q=np.hypot(x+.5-X,y+.5-Y-7); im.fill((q<14.5)&(q>12.3),ramp(J('gold'),.8-(y-Y)*.02,x,y)); im.ell(X-11,Y+7,3.4,3.4,J('gold')); im.ell(X,Y-8,3.6,2.6,J('gold')); im.dot(X+6,Y+1,'#ffffff'); im.dot(X+7,Y+2,'#ffffff')
def H_infernal(im): im.tube([(X-10,Y+3),(X,Y+4),(X+10,Y+3)],lambda s:2.6,J('black')[2]); [im.tube([(X+o*7,Y+1),(X+o*13,Y-7),(X+o*9,Y-16)],lambda t:3.2*(1-t)+.5,sw_(J('lava'))) for o in(-1,1)]; im.ell(X,Y+1,3,3,J('lava'),bias=.2); [im.tube([(X+a,Y),(X+a*1.1,Y-h)],lambda t:2.4*(1-t)+.4,lit(J('lava'))) for a,h in((-3,9),(3,9),(0,13))]
def H_snowking(im): crown(im,'gold','red','ice'); [im.tube([(X-1-np.cos(a)*5,Y-14-np.sin(a)*5),(X-1+np.cos(a)*5,Y-14+np.sin(a)*5)],lambda t:.8,J('ice')[3]) for a in(0,1.05,2.1)]
def H_laurel(im): [im.ell(X+np.cos(a)*11,Y+2+np.sin(a)*7,2.8,1.8,J('lime' if k%2 else 'green')) for k,a in enumerate(np.linspace(-2.9,-.25,11))]; star(im,X,Y-6,4,J('gold')[3])
def H_squid(im): im.polyf([(X-9,Y+4),(X-10,Y-6),(X-5,Y-17),(X+2,Y-19),(X+8,Y-8),(X+9,Y+4)],lambda x,y:ramp(J('violet'),.9-(x-X+10)*.022-(y-Y+18)*.006,x,y)); im.patch([(X-8,Y-10),(X-5,Y-16)],[(X-16,Y-12),(X-11,Y-20)],rays(J('magenta'),4,.8,.5)); [im.tube([(X+a,Y+3),(X+a+(-2 if k%2 else 1),Y+8),(X+a-1,Y+12)],lambda t:1.7*(1-t*.6),J('violet')[2+k%2]) for k,a in enumerate((-9,-6,-3))]; [(im.ell(X+a,Y-3,2.6,3,J('yellow'),bias=.2),im.dot(X+a,Y-3,'#1a1026'),im.dot(X+a,Y-4,'#1a1026')) for a in(-2,5)]
def H_halo(im): x,y=im.grid(); q=((x+.5-X)/11)**2+((y+.5-Y+11)/4)**2; im.fill((q<1)&(q>.5),ramp(J('gold'),.95-(x-X+10)*.02,x,y)); [im.ell(X+np.cos(a)*11,Y-11+np.sin(a)*4,1.6,1.6,J(c),bias=.2) for a,c in((0,'red'),(2.1,'cyan'),(4.2,'magenta'))]
hats=dict(straw=H_straw,beanie=H_beanie,santa=H_santa,antler=H_antler,mudcrown=H_mud,coralcrown=H_coral,captain=H_captain,icehelm=H_ice,diver=H_diver,infernal=H_infernal,snowking=H_snowking,laurel=H_laurel,squidhat=H_squid,halo=H_halo)
bx,by=36,44    # กลางหลังในช่อง 72x72 (วางเลื่อน -8,-4 จากช่องคน)
def B_octo(im): im.ell((bx-7)-10,(by-5)-2,9,10,J('magenta')); eye(im,(bx-7)-13,(by-5)-4,2.4); [im.tube([((bx-7)-14+k*3,(by-5)+6),((bx-7)-17+k*4,(by-5)+13),((bx-7)-13+k*4,(by-5)+16)],lambda t:1.7*(1-t*.5),J('magenta')[3]) for k in range(4)]
def B_cape(im): im.patch([(bx-4,by-8),(bx+4,by-8)],[(bx-26,by+18),(bx-14,by+23),(bx+2,by+20)],lambda S,T,x,y:np.where((((np.asarray(x).astype(int)*7+np.asarray(y).astype(int)*13)%31)==0)[...,None],hx('#fff6b8'),ramp(J('navy'),.7-.3*T-.2*(((S*5)%1)<.25),x,y))); im.tube([(bx-5,by-9),(bx+6,by-9)],lambda s:1.8,J('gold')[3])
def B_manta(im): [im.patch([(bx-3,by-5+o*2),(bx-3,by+3+o*2)],[(bx-30,by-20+o*16),(bx-22,by+2+o*14)],lambda S,T,x,y:ramp(J('blue'),.75-.3*T,x,y,.5)) for o in(1,0)]; [im.dot(bx-14-k*4,by-8+k%3*4,'#ffe58a') for k in range(4)]
def B_weed(im): [im.tube([((bx-7)-6+k*3,(by+0)-8),((bx-7)-12+k*3,(by+0)+4),((bx-7)-10+k*3.4,(by+0)+18)],lambda t:2.2*(1-t*.5),sw_(J('green' if k%2 else 'leaf'),.5+.1*k)) for k in range(5)]; im.ell((bx-7)-6,(by+0)-7,3,3,J('orange'))
def B_angel(im): [[im.tube([(bx-3,by-4),(bx-12-k*2,by-14+k*5+o*3),(bx-26+k*2,by-18+k*8+o*4)],lambda t:3.4*(1-t*.75),J('white')[4-(k%2)]) for k in range(4)] for o in(1,0)]; [im.dot(bx-14-k*3,by-12+k*5,'#ffe58a') for k in range(4)]
def B_shell(im): im.patch([((bx-9)-3,(by-6)+7),((bx-9)+1,(by-6)+7)],[((bx-9)-20,(by-6)-1),((bx-9)-15,(by-6)-12),((bx-9)-3,(by-6)-15),((bx-9)+7,(by-6)-8)],rays(J('pink'),7,.6,.95),scal=.12,nr=7); im.ell((bx-9)-1,(by-6)+7,3,2.4,J('gold'))
def B_lamp(im): im.tube([(bx-4,by),(bx-14,by-10),(bx-16,by-22)],lambda t:1,J('brown')[1]); im.tube([(bx-16,by-22),(bx-16,by-18)],lambda t:.7,J('gold')[2]); im.ell(bx-16,by-9,11,11,hx('#8dffee'),a=.22); im.polyf([(bx-21,by-17),(bx-11,by-17),(bx-9,by-4),(bx-23,by-4)],lambda x,y:ramp(J('purple'),.8-(x-bx+23)*.03,x,y)); im.ell(bx-16,by-10,4,5,J('cyan'),bias=.25); im.dot(bx-18,by-11,'#0b2e38'); im.dot(bx-15,by-11,'#0b2e38')
backs=dict(octopack=B_octo,starcape=B_cape,mantawing=B_manta,weedcape=B_weed,angelwing=B_angel,shellpack=B_shell,ghostlamp=B_lamp)
def D_lantern(im): im.tube([(24,55),(24,14),(33,12)],lambda s:1.7,sw_(J('brown'),.7)); im.ell(33,22,6.5,8,J('orange'),bias=.2); im.ell(33,22,3.4,4.6,J('yellow')[4]); im.polyf([(27,15),(39,15),(36,11),(30,11)],J('brown')[1]); im.polyf([(29,29),(37,29),(35,32),(31,32)],J('brown')[1])
def D_tree(im): im.tube([(24,55),(24,46)],lambda s:2.6,J('brown')[2]); [im.polyf([(24-w,y),(24,y-17),(24+w,y)],lambda a,b:ramp(J('green'),.8-(a-24+w)/w*.2-(b-y+17)*.012,a,b,.6)) for w,y in((17,48),(13,37),(9,26))]; [im.ell(a,b,1.7,1.7,J(c)) for a,b,c in((14,46,'red'),(24,44,'gold'),(33,46,'cyan'),(18,35,'gold'),(29,34,'red'),(24,25,'cyan'))]; star(im,24,9,6,J('gold')[3])
def D_figure(im): im.tube([(20,54),(22,40),(26,28)],lambda s:6*(1-s*.4),sw_(J('gold'),.6)); im.ell(28,20,6.5,7,J('gold'),bias=.1); im.tube([(24,14),(15,24),(16,38)],lambda s:3.6*(1-s*.5),J('gold')[1]); im.tube([(26,30),(36,26),(42,18)],lambda s:2,J('gold')[3]); im.ell(43,16,3,3,J('cyan'),bias=.2)
def D_cat(im): im.ell(22,44,9,10,J('orange')); im.ell(27,30,8.4,7.6,J('orange'),bias=.05); [im.polyf([(27+o*6-3,26),(27+o*7,17),(27+o*6+3,26)],J('orange')[2]) for o in(-1,1)]; im.tube([(14,48),(6,40),(8,28)],lambda s:2.4,sw_(J('orange'))); [(im.dot(a,30,'#10121f'),im.dot(a,31,'#10121f')) for a in(27,32)]; im.dot(30,33,'#ff8e9f'); [im.tube([(15+k*4,38),(16+k*4,43)],lambda s:.8,J('orange')[0]) for k in range(3)]; im.tube([(20,37),(32,36)],lambda s:1.3,J('red')[2]); im.ell(28,38,1.6,1.6,J('gold'))
def D_flag(im): im.tube([(14,55),(14,6)],lambda s:1.6,sw_(J('brown'),.7)); im.patch([(15,8),(15,27)],[(42,11),(38,18),(43,28)],lambda S,T,x,y:ramp(J('black'),.55-.2*np.sin(T*7),x,y)); im.ell(27,16,4.6,4.4,J('white')); im.dot(25,16,'#10121f'); im.dot(29,16,'#10121f'); im.tube([(22,23),(32,20)],lambda s:.9,J('white')[3]); im.tube([(22,20),(32,23)],lambda s:.9,J('white')[3])
def D_snowman(im): im.ell(24,46,10,9,J('white')); im.ell(24,32,7.6,7,J('white')); im.ell(24,20,6,5.6,J('white')); im.tube([(29,21),(36,22)],lambda s:1.6*(1-s)+.3,J('orange')[2]); im.dot(26,18,'#10121f'); im.dot(29,18,'#10121f'); im.tube([(17,27),(30,27)],lambda s:1.9,J('red')[2]); im.polyf([(18,16),(30,16),(28,6),(20,6)],J('black')[1]); im.tube([(15,16),(33,16)],lambda s:1.2,J('black')[2]); im.tube([(17,32),(7,26)],lambda s:.8,J('brown')[2])
def D_chest(im): im.polyf([(7,54),(7,38),(41,38),(41,54)],lambda x,y:ramp(J('brown'),.75-.22*((y%6)<1),x,y)); im.polyf([(7,38),(9,29),(39,29),(41,38)],lambda x,y:ramp(J('brown'),.9-(y-29)*.03,x,y)); [im.polyf([(a,54),(a,29),(a+4,29),(a+4,54)],J('gold')[2]) for a in(12,32)]; im.ell(24,40,3.4,4,J('gold'),bias=.1); [im.ell(a,28,3,2.4,J('gold')) for a in(16,22,28,33)]; im.ell(25,25,2.4,2.4,J('cyan'))
def D_scope(im): [im.tube([(24,38),(24+o*11,55)],lambda s:1.4,J('brown')[2]) for o in(-1,0,1)]; im.tube([(10,42),(40,26)],lambda s:3.4+1.8*s,lambda S,V,x,y:np.where((((S*4)%1)<.18)[...,None],J('gold')[3],ramp(J('navy'),.75-.35*V,x,y))); im.ell(41,25.5,4.4,5.4,J('ice'))
def D_idol(im): im.polyf([(9,54),(12,46),(36,46),(39,54)],J('stone')[2]); im.ell(24,36,11,11,J('teal')); [im.tube([(16+k*4,42),(13+k*5.4,48),(15+k*5,53)],lambda t:1.8*(1-t*.4),J('teal')[1+k%2]) for k in range(5)]; im.polyf([(14,32),(24,8),(34,32)],lambda x,y:ramp(J('teal'),.85-(x-14)*.02,x,y)); [im.ell(a,33,3,3.4,J('yellow'),bias=.25) for a in(19,29)]; [im.dot(a,b,'#10121f') for a in(19,29) for b in(32,33,34)]; im.ell(24,20,2.4,2.4,J('red'),bias=.2)
deck=dict(lantern=D_lantern,xtree=D_tree,figurehead=D_figure,shipcat=D_cat,pirate=D_flag,snowpal=D_snowman,chest=D_chest,telescope=D_scope,idol=D_idol)
def C_clover(im): [im.ell(16+np.cos(a)*6,14+np.sin(a)*6,5,5,J('green')) for a in(.785,2.356,3.927,5.498)]; im.tube([(16,18),(20,29)],lambda s:1.2,J('green')[1])
def C_shell(im): im.patch([(14,26),(18,26)],[(3,14),(9,5),(16,3),(23,5),(29,14)],rays(J('orange'),7,.6,.95),scal=.1,nr=7); im.ell(16,26,3.4,2.6,J('orange'))
def C_compass(im): im.ell(16,16,13,13,J('gold')); im.ell(16,16,9.6,9.6,J('white')[2:]); im.polyf([(16,8),(19,16),(16,24),(13,16)],J('navy')[1]); im.polyf([(16,8),(19,16),(13,16)],J('red')[2])
def C_tooth(im): im.polyf([(7,6),(25,6),(17,29)],lambda x,y:ramp(J('bone'),.95-(x-7)*.02,x,y)); im.tube([(5,6),(27,6)],lambda s:2.6,J('gold')[2])
def C_globe(im): im.polyf([(7,29),(9,22),(23,22),(25,29)],J('red')[2]); im.ell(16,14,11,11,J('ice')[2:],bias=-.05); im.polyf([(11,20),(16,8),(21,20)],J('green')[2]); [im.dot(a,b,'#ffffff') for a,b in((9,10),(13,6),(22,9),(24,15),(8,16),(19,5))]
def C_bell(im): im.polyf([(6,23),(9,12),(16,5),(23,12),(26,23)],lambda x,y:ramp(J('gold'),.9-(x-6)*.025,x,y)); im.tube([(5,24),(27,24)],lambda s:2,J('gold')[3]); im.ell(16,27.5,2.8,2.4,J('gold')); im.tube([(9,5),(16,7),(23,5)],lambda s:2.2,J('red')[2])
def C_pearl(im): im.ell(16,20,13,8,J('violet')); im.ell(16,14,7.4,7.4,J('ghost')[1:],bias=.15); im.tube([(3,17),(16,22),(29,17)],lambda s:1.8,J('violet')[3])
def C_anchor(im): im.tube([(16,8),(16,28)],lambda s:2,J('silver')[2]); im.tube([(9,12),(23,12)],lambda s:1.7,J('silver')[3]); im.tube([(5,19),(8,27),(16,29),(24,27),(27,19)],lambda s:2.2,J('silver')[2]); x,y=im.grid(); q=np.hypot(x-15.5,y-5.5); im.fill((q<4.4)&(q>2),J('silver')[3])
def C_eye(im): im.polyf([(2,16),(9,8),(16,6),(23,8),(30,16),(23,24),(16,26),(9,24)],lambda x,y:ramp(J('purple'),.85-(x-2)*.018,x,y)); im.ell(16,16,8,8,J('yellow'),bias=.1); im.tube([(16,9),(16,23)],lambda s:2.2*np.sin(s*pi)+.4,hx('#1a1026')); im.dot(13,12,'#ffffff')
def C_sand(im): im.polyf([(7,4),(25,4),(17,16),(25,28),(7,28),(15,16)],hx('#bfeaf4')); im.polyf([(10,8),(22,8),(16,16)],J('violet')[3]); im.polyf([(9,27),(23,27),(16,20)],J('violet')[2]); [im.tube([(5,y),(27,y)],lambda s:1.7,J('gold')[2]) for y in(4,28)]
charm=dict(clover=C_clover,seashell=C_shell,compass=C_compass,tooth=C_tooth,snowglobe=C_globe,bell=C_bell,pearl=C_pearl,anchor=C_anchor,abysseye=C_eye,hourglass=C_sand)
def S_chest(im): D=Img(48,56); D_chest(D); im.over(D,-4,-18)
def S_shrine(im): [im.polyf([(20+o*11-3,38),(20+o*11-3,14),(20+o*11+3,14),(20+o*11+3,38)],J('stone')[3]) for o in(-1,1)]; im.polyf([(4,14),(9,8),(31,8),(36,14)],J('stone')[4]); im.ell(20,24,6,7,J('gold'),bias=.2); star(im,20,23,4,'#ffffff')
def S_nest(im): [im.tube([(4+k*4,36),(6+k*4,20-(k%3)*5)],lambda s:1.8*(1-s*.5),J('violet')[2+k%2]) for k in range(9)]; im.ell(20,31,7,5,J('gold')); im.dot(17,29,'#ffffff')
def S_vortex(im): x,y=im.grid(); q=np.hypot(x-20,(y-20)*1.05); a=np.arctan2(y-20,x-20); m=(q<17)&(np.sin(a*3+q*.7)>-.1); im.fill(m,ramp(J('cyan'),1-q/20,x,y,.6))
def S_relic(im): im.polyf([(12,38),(9,20),(14,8),(26,8),(31,20),(28,38)],lambda x,y:ramp(J('teal'),.8-(x-9)*.022,x,y)); im.tube([(11,16),(29,16)],lambda s:1.5,J('gold')[3]); im.tube([(10,30),(30,30)],lambda s:1.5,J('gold')[3]); im.ell(20,23,4,4,J('magenta'),bias=.2)
spots=dict(chest=S_chest,shrine=S_shrine,nest=S_nest,vortex=S_vortex,relic=S_relic)
def I_friends(im): [ (im.ell(a,b+8,r*1.5,r*1.3,J(c)),im.ell(a,b,r,r,SK)) for a,b,r,c in((9,11,4.4,'teal'),(20,11,4.4,'magenta'),(14.5,14,5,'gold'))]
def I_trade(im): [im.polyf([(14-o*10,14-o*6-3),(14+o*4,14-o*6-3),(14+o*4,14-o*6-7),(14+o*11,14-o*6),(14+o*4,14-o*6+7),(14+o*4,14-o*6+3),(14-o*10,14-o*6+3)],J(c)[2]) for o,c in((1,'teal'),(-1,'orange'))]
def I_museum(im): im.polyf([(2,11),(14,2),(26,11)],J('white')[2]); [im.polyf([(a,24),(a,12),(a+4,12),(a+4,24)],J('white')[1]) for a in(4,12,20)]; im.polyf([(2,24),(26,24),(26,27),(2,27)],J('white')[2]); im.ell(14,8,3,1.8,J('orange'))
def I_wardrobe(im): im.ell(14,17,13,4,J('tan')); im.ell(14,12,7.4,6.6,J('gold')); im.tube([(7,14),(21,14)],lambda s:1.3,J('red')[2]); star(im,22,7,5,J('cyan')[3])
def I_boss(im): im.ell(14,12,10,9.4,J('bone')); im.polyf([(9,18),(19,18),(18,25),(10,25)],J('bone')[3]); [im.ell(14+o*4.4,12,2.8,3.2,hx('#8d1f2e')) for o in(-1,1)]; im.polyf([(14,15),(12.6,18),(15.4,18)],hx('#1a1a2c')); [im.fill((im.grid()[0]==a)&(im.grid()[1]>20)&(im.grid()[1]<25),hx('#5f5648')) for a in(12,14,16)]; [im.polyf([(14+o*6,6),(14+o*11,0),(14+o*10,9)],J('red')[2]) for o in(-1,1)]
def I_exp(im): star(im,14,14,12,J('cyan')[2]); star(im,14,14,7,J('cyan')[4])
def I_gift(im): im.polyf([(4,12),(24,12),(24,26),(4,26)],lambda x,y:ramp(J('red'),.75-(x-4)*.015,x,y)); im.polyf([(2,8),(26,8),(26,13),(2,13)],J('red')[3]); im.polyf([(12,8),(16,8),(16,26),(12,26)],J('gold')[3]); [im.ell(14+o*4.6,5,4,2.8,J('gold')) for o in(-1,1)]
def I_boon(im): im.ell(14,14,12,12,hx('#ffe58a'),a=.35); star(im,14,14,10,J('gold')[3]); im.ell(14,14,3,3,hx('#ffffff'))
def I_heart(im): im.ell(9,10,5.6,5.6,J('pink')); im.ell(19,10,5.6,5.6,J('pink')); im.polyf([(4,12),(24,12),(14,25)],J('pink')[2])
def I_chat(im): im.ell(14,12,11.5,8.6,J('white')[1:]); im.polyf([(8,18),(7,26),(15,19)],J('white')[2]); [im.ell(a,12,1.5,1.5,J('navy')[1]) for a in(9,14,19)]
def I_xmas(im): D=Img(48,56); D_tree(D); q=Image.fromarray(D.rgba()).crop((4,2,44,56)).resize((21,28),0); a=np.asarray(q).astype(float); im.sub(a[...,:3].copy(),a[...,3]/255,3,0)
def gem(im,x,y,s): im.polyf([(x-9*s,y-3*s),(x-5*s,y-9*s),(x+5*s,y-9*s),(x+9*s,y-3*s),(x,y+10*s)],J('red')[2]); im.polyf([(x-9*s,y-3*s),(x-5*s,y-9*s),(x-3*s,y-3*s)],J('red')[3]); im.polyf([(x-5*s,y-9*s),(x+5*s,y-9*s),(x+3*s,y-3*s),(x-3*s,y-3*s)],J('red')[4]); im.polyf([(x+5*s,y-9*s),(x+9*s,y-3*s),(x+3*s,y-3*s)],J('pink')[2]); im.polyf([(x-9*s,y-3*s),(x-3*s,y-3*s),(x,y+10*s)],J('pink')[2]); im.polyf([(x+3*s,y-3*s),(x+9*s,y-3*s),(x,y+10*s)],J('red')[1])
def I_ruby(im): gem(im,14,14,1.25); im.dot(9,7,'#ffffff'); im.dot(10,7,'#ffffff')
def I_squid(im): im.polyf([(6,16),(14,1),(22,16)],lambda x,y:ramp(J('violet'),.9-(x-6)*.03,x,y)); im.ell(14,16,8.6,7,J('violet')); [im.tube([(8+k*3,20),(7+k*3.4,24),(8+k*3.2,27)],lambda t:1.5*(1-t*.4),J('violet')[2]) for k in range(5)]; [im.ell(a,16,2.8,3.2,J('yellow'),bias=.25) for a in(10,18)]; [im.dot(a,b,'#10121f') for a in(10,18) for b in(15,16,17)]
def I_shop(im): im.polyf([(4,12),(24,12),(24,26),(4,26)],J('tan')[3]); im.polyf([(2,12),(5,4),(23,4),(26,12)],lambda x,y:np.where((((x//4)%2)==0)[...,None],J('red')[2],J('white')[3])); im.polyf([(7,16),(13,16),(13,26),(7,26)],J('brown')[1]); im.polyf([(16,16),(22,16),(22,21),(16,21)],J('cyan')[3])
def I_look(im): im.ell(14,12,8,8,SK); im.ell(12,7,8,5,J('brown')); im.ell(7,11,3,6,J('brown')); [im.dot(a,b,'#2a1720') for a in(14,19) for b in(11,12,13)]; im.polyf([(5,27),(8,20),(20,20),(23,27)],J('teal')[2])
def I_horn(im): im.tube([(3,20),(12,18),(24,8)],lambda t:1.4+4.6*t**2,lit(J('gold'))); im.ell(24.5,8,2,5.4,J('brown')); im.tube([(6,17),(12,12)],lambda t:1,J('red')[2])
def I_seal(im): im.polyf([(7,2),(21,2),(21,26),(7,26)],J('yellow')[4]); im.ell(14,11,4.6,4.6,J('violet')); im.dot(14,11,'#ffffff'); [im.tube([(10,18+k*3),(18,18+k*3)],lambda t:.6,J('red')[1]) for k in range(2)]
def I_potion(im): im.ell(14,18,9,8.6,J('cyan')); im.polyf([(11,3),(17,3),(17,11),(11,11)],J('ghost')[3]); im.polyf([(10,1),(18,1),(18,5),(10,5)],J('brown')[2]); im.dot(10,15,'#ffffff'); im.dot(10,16,'#ffffff'); star(im,15,19,4,J('yellow')[4])
def I_sack(im): im.ell(14,18,10,9,J('brown')); im.polyf([(9,9),(12,3),(17,3),(19,9)],J('brown')[3]); im.tube([(8,10),(20,10)],lambda t:1.3,J('gold')[2]); im.ell(14,19,4,4,J('gold'),bias=.2)
ui=dict(friends=I_friends,trade=I_trade,museum=I_museum,wardrobe=I_wardrobe,boss=I_boss,exp=I_exp,gift=I_gift,boon=I_boon,heart=I_heart,chat=I_chat,xmas=I_xmas,ruby=I_ruby,squidman=I_squid,shop=I_shop,look=I_look,horn=I_horn,seal=I_seal,potion=I_potion,sack=I_sack)
def santa():
    W,H=96,100; o=np.zeros((H,W*4,4),np.uint8)
    for f in range(4):
        p=f/4*2*pi; im=Img(W,H); w=np.sin(p); im.ell(48,88,38,10,J('ghost')); im.ell(48,84,34,8,J('white'))
        im.ell(46,66,20,18,J('red')); im.tube([(28,72),(46,78),(64,72)],lambda s:3,J('black')[1]); im.polyf([(42,71),(51,72),(51,79),(42,78)],J('gold')[3]); im.tube([(46,52),(46,68)],lambda s:2.6,J('white')[3]); im.tube([(32,82),(46,86),(60,82)],lambda s:3,J('white')[3])
        im.tube([(62,60),(74,54-w*3),(78,42-w*5)],lambda s:5.4-1*s,sw_(J('red'))); im.ell(79,40-w*5,4,4,J('white')); im.tube([(30,60),(22,68),(26,76)],lambda s:5.4,sw_(J('red'))); im.ell(17,74,12,13,J('brown')); im.ell(17,62,5,3,J('brown')); im.ell(20,60,3,3,J('gold'))
        im.ell(48,42,12,11.6,SK,light=(.2,-.6)); im.ell(50,51,12.5,10,J('white')); im.ell(52,45,3.4,2.4,J('white')); im.ell(56,43,2.6,2.4,J('pink')[1:]); [im.fill((im.grid()[0]==a)&(im.grid()[1]>=38+(f==3)*2)&(im.grid()[1]<=40),hx('#2a1720')) for a in(51,58)]; im.tube([(48,49),(54,51),(59,48)],lambda s:.8,J('red')[1])
        im.tube([(52,32),(42,18),(28,22)],lambda t:10*(1-t*.72),sw_(J('red'),.65)); im.tube([(36,35),(48,31),(61,35)],lambda s:3.4,J('white')[3]); im.ell(27,23,4.4,4.4,J('white')); im.outline(); o[:,f*W:f*W+W]=im.rgba()
    Image.fromarray(o).save(A+'santa.png')
lit2=lambda r,l=.78,k=.35:(lambda s,v,x,y:ramp(r,l-k*v,x,y,.3))
def merchant():
    W,H=100,112; o=np.zeros((H,W*4,4),np.uint8); VD=R('#0d0818 #1a1030 #2e1c4e #4a2f78 #7450a8'); HD=R('#2a1450 #5a2c92 #8d52c8 #bd86ea #e8c8ff')
    for f in range(4):
        q=f/4*2*pi; w=np.sin(q); im=Img(W,H); b=round(np.sin(q)*1)
        im.ell(82,60,17,17,hx('#ff6a8a'),a=.16); im.ell(82,60,10,10,hx('#ff9ab0'),a=.2)
        im.patch([(36,46+b),(62,46+b)],[(20+w,107),(38,110),(56,109),(74-w,107)],lambda S,T,x,y:np.where(((np.asarray(x).astype(int)*7+np.asarray(y).astype(int)*17)%53==0)[...,None],hx('#ffe58a'),ramp(VD,.75-.35*T-.25*(((S*7)%1)<.3),x,y,.4)))
        im.tube([(24+w,103),(48,107),(72-w,103)],lambda s:1.2,J('gold')[2]); im.tube([(49,50+b),(48,106)],lambda s:.9,J('gold')[1])
        im.tube([(60,54+b),(72,60),(81,50)],lambda s:5-1.6*s,lit2(VD,.85)); im.tube([(81,49),(86,44),(83,39)],lambda s:2*(1-s*.6),HD[3])
        im.tube([(82,40),(82,48)],lambda s:.7,J('gold')[2]); im.polyf([(76,50),(88,50),(90,68),(74,68)],J('purple')[1]); im.polyf([(78,53),(86,53),(87,65),(77,65)],hx('#ffb0c0')); gem(im,82,59,.52); im.tube([(74,69),(90,69)],lambda s:1.4,J('gold')[2]); im.tube([(77,49),(87,49)],lambda s:1.4,J('gold')[2])
        im.tube([(38,54+b),(28,66),(34,76)],lambda s:5-1*s,lit2(VD,.7)); im.tube([(34,76),(40,79),(44,75)],lambda s:2*(1-s*.6),HD[2])
        im.patch([(38,20+b),(46,8+b)],[(24+w*1.5,20+b),(28+w*1.5,4+b)],rays(HD,5,.7,.4)); im.patch([(56,8+b),(63,20+b)],[(74-w*1.5,4+b),(77-w*1.5,20+b)],rays(HD,5,.6,.3))
        im.polyf([(35,40+b),(36,24+b),(42,10+b),(50,2+b),(58,10+b),(65,24+b),(66,40+b)],lambda x,y:ramp(HD,.9-(x-34)*.014-(y-b)*.004+.12*(((x*3+y*5)%17)<2),x,y,.5)); im.ell(50.5,38+b,16,11,HD)
        for k in range(6): a=38+k*5; s=np.sin(q+k*1.1)*1.6; im.tube([(a,45+b),(a-1+s,54+b),(a+1.6*s,63+b+(k%2)*4)],lambda t:2.7*(1-t*.62),lambda S,V,x,y:np.where(((V>.3)&(((S*5)%1)<.45))[...,None],HD[4],ramp(HD,.66-.3*V-.1*(k%2),x,y,.3)))
        for a in(44,58): im.ell(a,36+b,5.6,6,hx('#180c2c')); 
        if f!=3:
            for a in(44,58): im.ell(a,36+b,4.4,4.8,J('yellow'),bias=.25); im.tube([(a-3,36+b),(a+3,36+b)],lambda s:1.3*np.sin(s*pi)+.3,hx('#1a1026'))
        else: [im.tube([(a-3,36+b),(a+3,37+b)],lambda s:.6,J('yellow')[3]) for a in(44,58)]
        im.tube([(35,47+b),(50,52+b),(66,47+b)],lambda s:2.6,lit2(VD,.95)); im.ell(50,52+b,2.6,2.6,J('red'),bias=.25)
        im.outline(); o[:,f*W:f*W+W]=im.rgba()
    Image.fromarray(o).save(A+'merchant.png')
def sleigh():
    im=Img(210,130); C=lambda a,b:ramp(J('red'),.85-(b-64)*.011-.15*(((a+b*.4)%26)<1.5),a,b,.4)
    im.polyf([(24,52),(20,84),(30,104),(160,104),(178,86),(186,66),(168,76),(120,80),(70,78),(44,62)],C); im.tube([(24,52),(44,62),(70,78),(120,80),(168,76),(186,64)],lambda s:3,lambda S,V,x,y:ramp(J('gold'),.85-.3*V,x,y)); im.tube([(24,52),(16,42),(22,32),(30,38)],lambda s:3,J('gold')[3]); im.tube([(184,66),(198,58),(200,44),(190,42)],lambda s:3,J('gold')[3]); im.tube([(26,92),(90,98),(172,90)],lambda s:2,J('gold')[3]); im.tube([(6,116),(100,120),(180,116),(202,100),(196,88)],lambda s:2.6,J('gold')[2]); [im.tube([(a,104),(a,118)],lambda s:2,J('gold')[2]) for a in(50,100,150)]
    [(im.polyf([(x,y),(x,y-h),(x+w,y-h),(x+w,y)],J(c)[2]),im.polyf([(x+w/2-2,y),(x+w/2-2,y-h),(x+w/2+2,y-h),(x+w/2+2,y)],J(d)[3]),im.ell(x+w/2-3,y-h-2,3,2,J(d)),im.ell(x+w/2+3,y-h-2,3,2,J(d))) for x,y,w,h,c,d in((40,74,22,20,'green','red'),(58,78,18,26,'blue','gold'),(76,79,22,16,'violet','white'))]; [im.ell(40+k*17,88+np.sin(k)*2,2.4,2.4,J(('gold','cyan','lime')[k%3])) for k in range(9)]; [im.ell(a,b,8,3.4,J('white')) for a,b in((112,79),(140,78),(166,74))]; im.outline(); save(im,'boat6.png')
def xmas_():
    W,H=900,820; im,G=base(W,H,'#a9d8f0 #6aa9da #3f78b8 #2b5596 #203f78 #182c5a #101d42',13); Gl=Img(W,H); RK=R('#1d2f56 #34508a #5a7cb4 #94b4da #d2e6f6'); SN=R('#7fa6cf #bcd8ee #eaf6ff #ffffff')
    def dc(L,m,k):
        for q,X_ in enumerate(rg.integers(10,W-10,9)): y=surf(m,X_)+6; scene.pine(L,X_,y,50+rg.random()*50,J('teal')); [ (L.ell(X_+np.sin(j*2.3)*(4+j*2.4),y-44+j*7,2,2,J(('red','gold','cyan')[j%3])),glowdot(Gl,X_+np.sin(j*2.3)*(4+j*2.4),y-44+j*7,9,('#ff5a5a','#ffd95e','#7ff0ff')[j%3],.4)) for j in range(6)]
    far_layers(im,G,((430,190,.7),(560,240,.45),(650,250,.2)),RK,SN,61,dc)
    def house(x,y,w,h,c):
        im.polyf([(x-w,y),(x-w,y-h),(x+w,y-h),(x+w,y)],lambda a,b:ramp(J(c),.6-.18*((b%7)<1),a,b)); im.polyf([(x-w-8,y-h+3),(x,y-h-w*.9),(x+w+8,y-h+3)],lambda a,b:ramp(SN,.95-(b-y+h+w)*.012,a,b)); [im.ell(x-w-6+k*(2*w+12)/7,y-h+4,3,4,SN) for k in range(8)]
        for a,b in((-.5,-.62),(.5,-.62)): X_,Y_=x+a*w,y+b*h; im.polyf([(X_-6,Y_-7),(X_+6,Y_-7),(X_+6,Y_+7),(X_-6,Y_+7)],J('gold')[4]); im.fill((np.abs(im.grid()[0]-int(X_))<1)&(np.abs(im.grid()[1]-Y_)<7),J('brown')[1]); glowdot(Gl,X_,Y_,30,'#ffb84a',.6)
        im.polyf([(x-6,y),(x-6,y-18),(x+6,y-18),(x+6,y)],J('brown')[1]); im.ell(x,y-22,5,5,J('green')); im.ell(x,y-22,2,2,J('red')); im.polyf([(x+w*.4,y-h-w*.3),(x+w*.4,y-h-w*.9),(x+w*.65,y-h-w*.9),(x+w*.65,y-h-w*.2)],J('rust')[2])
    house(250,706,40,58,'rust'); house(360,712,30,44,'red'); house(720,708,42,60,'teal')
    T=530; im.tube([(T,716),(T,660)],lambda s:12,sw_(J('brown'))); 
    for w,y in((112,670),(94,602),(74,538),(54,478),(34,424)): im.polyf([(T-w,y),(T-w*.4,y-52),(T,y-90),(T+w*.4,y-52),(T+w,y)],lambda a,b:ramp(J('green'),.72-(a-T+w)/w*.18-(b-y+90)*.003+.25*np.sin(a*.5+b*.3)*.4,a,b,.7)); [im.ell(T-w+k*w/5,y+np.sin(k*2)*2,w/8,3.4,SN) for k in range(11)]
    r=np.random.default_rng(4)
    for k in range(74): t=r.random(); y=360+t*305; w=(y-335)*.34; x=T+(r.random()*2-1)*w; c=('red','gold','cyan','magenta')[k%4]; im.ell(x,y,4.4,4.4,J(c),bias=.1); glowdot(Gl,x,y,18,('#ff5a5a','#ffd95e','#7ff0ff','#ff8fe0')[k%4],.5)
    for j in range(5): [im.dot(T-w0+q*w0*2/60,y0+np.sin(q/60*pi)*18,'#fff2a0') for w0,y0 in[((30,48,66,84,100)[j],400+j*62)] for q in range(61)]
    star(im,T,336,24,J('gold')[3]); star(im,T,336,12,J('gold')[4]); glowdot(Gl,T,336,95,'#ffe58a',.8)
    m=shell(W,H,712,80,120,150,101); L=Img(W,H); rock(L,m,RK,110,26,18,.05,SN,12); im.over(L); x,y=im.grid()
    for k in range(20): X_=int(r.integers(30,W-30)); Y_=surf(m,X_)+3
    for k in range(26):
        X_=int(r.integers(40,W-40)); Y_=surf(m,X_)+3
        if Y_>H-30: continue
        if k%4==0: im.tube([(X_,Y_),(X_,Y_-34),(X_+4,Y_-44),(X_+13,Y_-43),(X_+15,Y_-34)],lambda s:3.6,lambda S,V,a,b:np.where((((S*8+V*.3)%1)<.5)[...,None],ramp(J('red'),.7-.3*V,a,b),ramp(J('white'),.9-.3*V,a,b)))
        if k%4==1: w=9+r.random()*8; c,d=(('red','gold'),('green','white'),('violet','gold'))[k%3]; im.polyf([(X_-w,Y_),(X_-w,Y_-w*1.5),(X_+w,Y_-w*1.5),(X_+w,Y_)],lambda a,b:ramp(J(c),.75-(a-X_+w)*.012,a,b)); im.polyf([(X_-2,Y_),(X_-2,Y_-w*1.5),(X_+2,Y_-w*1.5),(X_+2,Y_)],J(d)[3]); [im.ell(X_+o*4,Y_-w*1.5-2,4,2.6,J(d)) for o in(-1,1)]
        if k%4==2: crystal(im,X_,Y_,22+r.random()*30,CR,Gl,'#8fd8ff',k,5)
        if k%4==3: weed(im,X_,Y_,24+r.random()*34,J('green'),k,0,4,2.4)
    fin_(im,m,'xmas',230,Gl)
    W,H=760,130; im=Img(W,H); x,y=im.grid()
    for b,am,sd,mx in((60,80,3,.4),(92,56,8,.1)): n=vnoise(W,1,110,sd,5)[0]; gy=b-(n-.45)*am*1.5; f=vnoise(W,H,12,sd,4,.7); im.fill(y>gy[None,:],ramp(SN,.95-(y-gy[None,:])*.011-.45*(f>.6)-mx*.3,x,y,.6)); [scene.pine(im,a,gy[a]+5,12+r.random()*20,J('teal')) for a in r.integers(5,755,34)]
    for a,c in((180,'red'),(215,'teal'),(420,'rust'),(452,'red'),(600,'teal')): im.polyf([(a-13,122),(a-13,106),(a+13,106),(a+13,122)],J(c)[2]); im.polyf([(a-17,108),(a,92),(a+17,108)],SN[3]); im.polyf([(a-4,118),(a-4,111),(a+4,111),(a+4,118)],J('gold')[4])
    im.fill(y>=122,ramp(R('#3f78b8 #6aa9da #bfe4f6 #ffffff'),.35+.5*(vnoise(W,H,3,4,2,7)>.62)+(y-122)*.03,x,y,.6)); save(im,'xmas_far.png',110)
if __name__=='__main__':
    d=dict(hats=sheet('hats',56,56,hats),backs=sheet('backs',72,72,backs),deck=sheet('deck',48,56,deck),charm=sheet('charm',32,32,charm),spots=sheet('spots',40,40,spots),ui=sheet('icons3',28,28,ui)); json.dump(d,open(A+'deco.json','w')); merchant(); len(sys.argv)>1 or (santa(),sleigh(),xmas_())
