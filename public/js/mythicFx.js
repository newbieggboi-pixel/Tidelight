// Native canvas pixels. Sample a fixed animation clock, never the fishing RNG.
const tau = Math.PI * 2;
const {sin, cos, round} = Math;
const ink = '#101e40', pearl = '#fffadc', gold = '#ffbc48', aqua = '#60f7ef';
const rings = {stop:'#ff9076', hold:aqua, mash:gold};

export function mythicFx(c, fish, beat, x, y, hx, hy, time) {
  const tick = Math.floor(time * 12), t = tick / 12;
  const rx = fish.w * .51, ry = fish.h * .45;
  const live = beat && beat.w <= 0;
  const strength = beat ? 1 - Math.max(0,beat.w / beat.w0) : 0;
  c.save();
  c.translate(round(x),round(y));
  c.globalAlpha = Math.min(1, (fish.emerge ?? 1) * 2) * (fish.al ?? 1);
  const rect = (x,y,w,h,color) => {
    c.fillStyle = color;
    c.fillRect(round(x),round(y),w,h);
  };
  function spark(x,y,color,r=3) {
    rect(x-r,y-1,2*r+1,3,color);
    rect(x-1,y-r,3,2*r+1,color);
    rect(x-1,y-1,3,3,pearl);
  }
  function stroke(x,y,u,v,color,size) {
    const n = Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))) || 1;
    for(let j=0;j<=n;j++) rect(x+(u-x)*j/n-(size>>1),y+(v-y)*j/n-(size>>1),size,size,color);
  }
  switch(fish.s.id) {
    case 'ringkeeper': {
      // A turning seal with three stones for the three commands.
      const tint = rings[beat?.k] || aqua;
      const radius = live ? 1+.05*sin(t*(beat.k==='mash'?14:6)) : 1.22-.22*strength;
      for(let i=0;i<96;i++) {
        const a = i*tau/96+t*.55;
        const u = cos(a)*rx*radius, v = sin(a)*ry*radius+u*.14;
        if(i%16<2) continue;
        rect(u-2,v-1,5,3,'#985327');
        rect(u-2,v-1,4,1,i%4===0?pearl:gold);
        if(i%16===9) spark(u,v,tint,5);
      }
      for(let j=0;j<3;j++){
        const a=j*tau/3-t;
        spark(cos(a)*rx*1.35,sin(a)*ry*1.32,tint,4);
      }
      break;
    }
    case 'moonveil': {
      // During blackout the only bright marks follow actual line impulses.
      if(beat) {
        if(beat.pulse) for(let i=0;i<24;i++){
          const a=i*tau/24;
          rect(hx-x+cos(a)*17,hy-y+sin(a)*9,2,2,'#c2bbff');
        }
        break;
      }
      for(let i=0;i<24;i++){
        const p=(i*.37+t*.42)%1, a=i*2.4+p*1.7;
        const u=cos(a)*rx*(1.45-p),v=sin(a)*ry*(1.5-p);
        if(i%6) rect(u,v,2,2,'#ced2ff');
        else for(let j=-7;j<=7;j++){
          const w=round(Math.sqrt(49-j*j));
          const span=Math.min(2*w+1,Math.abs(j)>5?6:3);
          rect(u-w-1,v+j,span+2,1,'#9380ce');
          rect(u-w,v+j,span,1,pearl);
        }
      }
      break;
    }
    case 'volteel': {
      // Small arcs collect along the scales before branching out from the eel.
      const frame=Math.floor(tick/2);
      for(let i=0;i<(live?6:3);i++){
        const a=i*tau/(live?6:3)+.35+sin(frame+i)*.24;
        let u=rx*.68*cos(a), v=ry*.55*sin(a);
        const reach=live?82:17+strength*28;
        for(let j=1;j<=5;j++){
          const d=reach*j/5, bend=sin(frame*43+i*31+j*8)*reach*.19;
          const px=(rx*.68+d)*cos(a)-bend*sin(a), py=(ry*.55+d)*sin(a)+bend*cos(a);
          stroke(u,v,px,py,'#196ade',live?5:3);
          stroke(u,v,px,py,live?'#6effff':aqua,live?3:1);
          if(live) stroke(u,v,px,py,pearl,1);
          if(live && j===3) stroke(px,py,px+24*cos(a+1),py+24*sin(a+1),aqua,2);
          u=px;v=py;
        }
        spark(u,v,gold,live?5:2);
      }
      break;
    }
    case 'wreckking': {
      // Broken bow on the hook side. The cable tightens as clearance falls.
      const side=hx<x?-1:1, danger=beat?1-beat.gap/100:0;
      const draw=beat?strength:0;
      const tipX=hx-x+side*(24+52*(1-danger)+44*(1-draw));
      const tipY=hy-y+fish.h*(.54-.22*danger)+18*(1-draw);
      const tar='#100f26', iron='#394061', copper='#bb663e', brass='#ffbc69';
      // Splinters and glints of lost treasure instead of a tether between attacks.
      for(let i=0;i<19;i++){
        const p=(i*.317+t*.39)%1;
        const u=side*(rx*(.42+i%5*.22)+22*p+9*sin(i+t*3));
        const v=ry*(1.48-1.65*p)+6*cos(i+t);
        if(i%3===0) {
          rect(u,v,5,3,'#824337'); rect(u+1,v,3,1,brass);
        } else if(i%4===1) spark(u,v,'#ff7544',2);
        else {rect(u,v,3,3,'#45669a');rect(u,v,2,1,'#b0f6ff');}
      }
      if(!beat) break;
      c.globalAlpha *= Math.min(1,draw*3,(beat.t ?? 1)*5);
      const wood=(u,v,w,h,color)=>rect(tipX+side*u-(side<0?w:0),tipY+v,w,h,color);
      const spar=(u,v,end,z,color,size)=>stroke(tipX+side*u,tipY+v,tipX+side*end,tipY+z,color,size);
      // Listing mast, torn pennant, stays and ragged sail.
      spar(78,25,108,-98,tar,10);
      spar(78,25,108,-98,'#714036',6);
      spar(76,25,106,-98,copper,2);
      spar(8,4,104,-82,iron,2);
      spar(39,16,102,-74,'#695053',1);
      for(let j=0;j<18;j++){
        const dy=round(4*sin(j*.4-t*2));
        wood(109+j*3,-96+dy,3,13-j%5,'#862338');
        wood(109+j*3,-96+dy,3,2,'#f36646');
      }
      for(let j=0;j<34;j++){
        const h=17+round(10*sin(j*.36)+4*cos(j*2.7))+j%4;
        wood(62+3*j,-50-round(j*.48),3,h,j%6===1?'#8e3b46':j<17?'#6c2c40':'#4f263e');
      }
      spar(55,-50,171,-68,tar,7);
      spar(55,-52,171,-70,'#99573c',2);
      // Individual strakes, broken railing and brass gun ports.
      for(let j=0;j<7;j++){
        const u=26+20*j,v=10+round(9*sin(j*.7));
        spar(u,v,u+5,v-23-j%3*4,tar,6);
        spar(u-1,v,u+4,v-23-j%3*4,copper,2);
        if(j!==2) spar(u+5,v-23,u+24,v-21,'#674039',4);
      }
      for(let j=0;j<25;j++){
        const u=j*7,v=round(17*sin(j*.16));
        const keel=Math.max(0,6-Math.ceil(Math.max(0,j-20)*1.25));
        wood(u,v,7,6+9*keel,tar);
        for(let k=0;k<keel;k++){
          if(j<k || (j+3*k)%17===0) continue;
          wood(u,v+5+k*9,7,7,k%2?'#482634':'#633139');
          wood(u,v+5+k*9,7,1,'#a35139');
          if(j%3===0) wood(u+2,v+7+k*9,2,2,tar);
        }
        wood(u,v,7,4,'#9b5234'); wood(u,v,7,1,brass);
      }
      for(let j=0;j<5;j++){
        const u=41+j*28,v=round(17*sin(u*.023))+15;
        wood(u,v,15,13,tar);wood(u+2,v-2,11,17,tar);
        wood(u+2,v,11,13,copper); wood(u+3,v+1,9,10,tar);
        wood(u+4,v+4,7,6,'#ef6537');wood(u+5,v+6,5,4,brass);
        wood(u+7,v+2,1,9,tar);
      }
      // Broken stern castle, a hanging lantern and wisps rising from the wreck.
      for(let j=0;j<8;j++){
        const u=126+j*6, v=-27-3*j;
        wood(u,v,6,34,tar);wood(u,v+2,6,3,copper);
        wood(u,v+7,6,23,'#482634');
        wood(u,v+23,6,2,'#a35139');
        if(j%2) {
          wood(u,v+9,6,11,tar);wood(u+1,v+10,4,8,'#e0532c');wood(u+1,v+13,4,5,brass);
        }
      }
      spar(117,-27,179,-53,tar,6);
      spar(117,-30,179,-56,brass,1);
      spar(169,-43,169,-5,iron,2);
      wood(162,-13,15,15,tar);
      wood(164,-12,11,12,copper);wood(165,-11,9,9,gold);wood(167,-9,5,6,pearl);
      for(let j=0;j<24;j++){
        const p=(j*.41+t*.63)%1, u=22+(j*31)%145+5*sin(t*3+j);
        const v=22-p*58+12*cos(j);
        wood(u,v,2,3,p<.5?'#ffa458':'#47c3bc');
        if(j%4===0) wood(u-1,v,4,1,'#bcfff1');
      }
      // Alternate broad and edge-on links along a sagging cable.
      const dx=hx-x-tipX,dy=hy-y-tipY;
      const count=Math.ceil(Math.hypot(dx,dy)/8);
      let prevX=tipX, prevY=tipY;
      for(let i=0;i<=count;i++){
        const p=i/count,u=tipX+dx*p,v=tipY+dy*p+sin(Math.PI*p)*(live?3:14);
        const hot=live && (tick+i)%6<2;
        if(i) {
          stroke(prevX,prevY,u,v,tar,4);
          stroke(prevX,prevY,u,v,hot?gold:'#8890a8',2);
        }
        prevX=u;prevY=v;
        if(i%2===0){
          rect(u-6,v-4,13,9,tar);rect(u-4,v-5,9,11,tar);
          rect(u-5,v-3,11,7,hot?brass:'#8290ab');rect(u-3,v-1,7,3,tar);
          rect(u-3,v-3,6,1,pearl);
        } else {
          stroke(u+side*3,v+3,u-side*3,v-3,tar,4);
          stroke(u+side*3,v+3,u-side*3,v-3,hot?gold:'#97a1ae',2);
        }
      }
      if(live) for(let j=0;j<9;j++){
        const p=(tick+j*3)%10/10;
        rect(tipX+sin(j*3.7)*p*27,tipY-p*32,2,3,j%2?gold:pearl);
      }
      break;
    }
    case 'tidebloom': {
      const real=live && beat.step===beat.real;
      for(let i=0;i<22;i++){
        const a=i*2.4+t*(real?-1.5:.9), r=1.14+.24*sin(i+t*3);
        const u=rx*cos(a)*r, v=ry*sin(a)*r;
        const s=sin(i+t*4)>0?1:-1;
        rect(u-3,v-2,7,5,'#922b65');
        rect(u-2,v-3,5,5,'#ff71aa');
        rect(u+s,v-4,3,4,'#ffcad6');
        rect(u-s*3,v+1,3,2,'#ff9997');
        if(real && i%4===0) spark(u,v,gold,4);
      }
      break;
    }
    case 'frosttitan': {
      const ice=Math.min(1,beat?.ice || 0);
      for(let i=0;i<20;i++){
        const u=((i*83+tick*2)%320)-160,v=((i*37+tick*4)%190)-95;
        if(i%5===0) spark(u,v,'#84dfff');
        else rect(u,v,2,3,'#c4faff');
      }
      // Faceted ice splinters spiral inward as the reel freezes.
      for(let i=0;i<9;i++){
        const a=t*.82+i*tau/9, r=1.43-.35*ice+.09*sin(3*t+i);
        const u=cos(a)*rx*r, v=sin(a)*ry*r;
        const height=round(6+3*(i%3)+ice*12);
        for(let j=-height;j<=height;j++){
          const w=round((1-Math.abs(j)/height)*(3+ice*3)), k=u+j*.65*sin(a-.6);
          rect(k-w-1,v+j,w*2+3,1,'#235598');
          rect(k-w,v+j,w*2+1,1,j>0?'#2596e2':'#68dafa');
          rect(k-w,v+j,w+1,1,j<0?pearl:'#9afaff');
        }
      }
      break;
    }
  }
  c.restore();
}
