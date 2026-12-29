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
      // Rusted chains tighten as the remaining clearance drops.
      const danger=beat?1-beat.gap/100:0;
      for(const side of [-1,1]){
        const ax=side*(rx+32-50*danger),ay=ry*.45+10*sin(t*2+side);
        for(let j=1;j<=13;j++){
          const u=ax+side*j*4, v=ay-9*j-10;
          const w=j%2?3:5;
          rect(u-w,v-6,w*2+1,13,ink);
          rect(u-w+1,v-5,w*2-1,10,'#c07854');
          rect(u-w+2,v-4,w*2-3,7,ink);
          rect(u-w+1,v-5,2,7,'#fada93');
        }
        for(const pad of [1,0]){
          const color=pad?ink:danger>.7?'#ff6650':'#eaa665';
          rect(ax-2-pad,ay-19-pad,5+pad*2,32+pad*2,color);
          rect(ax-10-pad,ay-12-pad,21+pad*2,4+pad*2,color);
          for(const s of [-1,1]){
            stroke(ax,ay+12,ax+s*13,ay+4,color,4+pad*2);
            rect(ax+s*13-3-pad,ay-2-pad,7+pad*2,8+pad*2,color);
          }
        }
        rect(ax-1,ay-17,1,26,pearl);
        rect(ax-5,ay-24,11,9,ink);
        rect(ax-4,ay-23,9,7,gold);
        rect(ax-2,ay-22,5,4,ink);
        for(const s of [-1,1]) for(let j=0;j<6;j++)
          rect(ax+13*s-j,ay-6+j,1+j*2,1,'#fada93');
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
