import {kitIcon} from './avatar.js';
import {holidayBoat} from './holidayBoat.js';
// One set of cutouts for the prize grid, pier, avatar, and fishing renderer.
// Atlas bounds exclude padding. The rod grip and line stay on the game's hand/tip.
import {eventRod} from './eventRods.js';
import { img,meta } from './assets.js';
const rects={

 7:[1144,600,270,301],

};
const cache=new Map(),icons=new Map();
export function sprite(id){
 if(id===5||id===10)return holidayBoat(id,180,104);
 if(cache.has(id))return cache.get(id);
 if(id>=1&&id<=4){const icon=kitIcon(id);cache.set(id,icon);return icon;}
 if(id===6||id===8)return eventRod(img.rods_big,meta.rods,id);
 const [x,y,w,h]=rects[id],cv=document.createElement('canvas');
 cv.width=w;cv.height=h;
 const c=cv.getContext('2d'),sheet='captain';
 c.drawImage(img['fair_'+sheet],x,y,w,h,0,0,w,h);
 // Ignore faint matte noise between the opaque sprite and its transparent gutter.
 const pixels=c.getImageData(0,0,w,h),a=pixels.data;
 for(let i=3;i<a.length;i+=4)a[i]=a[i]<120?0:255;
 c.putImageData(pixels,0,0);
 cache.set(id,cv);
 return cv;
}
export function prizeURL(id){
 if((id===6||id===8)&&!icons.has(id))icons.set(id,sprite(id).toDataURL());
 if(!icons.has(id)){
  const cv=document.createElement('canvas'),s=sprite(id),c=cv.getContext('2d');
  cv.width=cv.height=144;
  c.imageSmoothingEnabled=id>4;
  const k=138/Math.max(s.width,s.height);
  c.drawImage(s,(144-s.width*k)/2,(144-s.height*k)/2,s.width*k,s.height*k);
  icons.set(id,cv.toDataURL());
 }
 return icons.get(id);
}
