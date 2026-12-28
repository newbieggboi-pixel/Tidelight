import {holidayBoat} from './holidayBoat.js';
// One set of cutouts for the prize grid, pier, avatar, and fishing renderer.
// Atlas bounds exclude padding. The rod grip and line stay on the game's hand/tip.
import { img } from './assets.js';
const rects={
 1:[61,57,414,400],2:[560,78,415,336],3:[1045,83,451,325],
 4:[2,130,124,124],6:[258,130,124,124],
 7:[1144,600,270,301],8:[538,555,463,436],
 back3:[1476,96,662,487]
};
const cache=new Map(),icons=new Map();
export function sprite(id){
 if(id===5||id===10)return holidayBoat(id,180,104);
 if(cache.has(id))return cache.get(id);
 const [x,y,w,h]=rects[id],cv=document.createElement('canvas');
 cv.width=w;cv.height=h;
 const c=cv.getContext('2d'),sheet=id===4||id===6?'keepsakes':String(id).startsWith('back')?'captain-back':'captain';
 c.drawImage(img['fair_'+sheet],x,y,w,h,0,0,w,h);
 // Ignore faint matte noise between the opaque sprite and its transparent gutter.
 const pixels=c.getImageData(0,0,w,h),a=pixels.data;
 for(let i=3;i<a.length;i+=4)a[i]=a[i]<120?0:255;
 c.putImageData(pixels,0,0);
 cache.set(id,cv);
 return cv;
}
export function prizeURL(id){
 if(!icons.has(id)){
  const cv=document.createElement('canvas'),s=sprite(id),c=cv.getContext('2d');
  cv.width=cv.height=144;
  const k=138/Math.max(s.width,s.height);
  c.drawImage(s,(144-s.width*k)/2,(144-s.height*k)/2,s.width*k,s.height*k);
  icons.set(id,cv.toDataURL());
 }
 return icons.get(id);
}
export function winterRod(c,id,x,y,tx,ty,time){
 const dx=tx-x,dy=ty-y;
 // Grip and tip in source coordinates, including the short butt behind the hand.
 const [gx,gy,ex,ey]=id===8?[68,369,442,23]:[18,105,114,11];
 const scale=Math.hypot(dx,dy)/Math.hypot(ex-gx,ey-gy);
 c.save();c.translate(x,y);
 // Narrow only across the pole so its grip and line tip stay fixed.
 c.rotate(Math.atan2(dy,dx));
 c.scale(1,id===8 ? .63 : .85);
 c.rotate(-Math.atan2(ey-gy,ex-gx));
 c.scale(scale,scale);c.drawImage(sprite(id),-gx,-gy);c.restore();
 if(id===8){
  const sway=Math.round(Math.sin(time*2)*2);
  c.save();c.translate(tx,ty);c.rotate(sway*.08);
  c.fillStyle='#ffd368';c.fillRect(0,0,1,9);
  c.drawImage(sprite(7),-5,7,11,12);c.restore();
 }
}
