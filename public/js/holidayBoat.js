// Borrow the shallow draught and sheer line of the wooden starter boat.
// The spring point for the rod is always the zone seat, even on the smallest hull.
import {img} from './assets.js';
const fleet=new Map();
export function holidayBoat(id,width,seat){
 const key=[id,width,seat].join();
 if(fleet.has(key))return fleet.get(key);
 const boat=document.createElement('canvas');
 boat.width=width;boat.height=96;
 const c=boat.getContext('2d');
 c.imageSmoothingEnabled=false;
 if(id===10){
   // Seat the presents behind the angler. Keep the runners at the waterline.
   const split=seat-24;
   c.drawImage(img.boat6,0,28,102,102,0,20,split,76);
   c.drawImage(img.boat6,102,28,108,102,split,20,width-split,76);
 }else{
   const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
   const ink='#30213c',snow='#fff6e0',red='#c72b39',wine='#862138',gold='#eda346',pine='#17544e';
   const right=seat-25,left=Math.max(12,right-59),span=right-left;
   const stack=left+5;
   // Copper stack, pennant, weathered planks and snow cap.
   rect(ink,stack,14,10,20);rect(wine,stack+1,14,8,19);
   rect(red,stack+2,15,4,15);rect(gold,stack+1,18,8,3);
   rect(ink,stack-2,11,14,5);rect('#70627b',stack,12,10,2);
   rect(ink,right-8,4,2,28);rect(gold,right-9,3,4,3);
   for(let i=0;i<8;i++)rect(i===7?wine:red,right-6,6+i,13-Math.min(i,7-i),1);
   rect(snow,right-3,7,2,5);rect(snow,right-5,9,6,1);
   rect(ink,left,29,span,36);rect('#b46539',left+2,31,span-4,32);
   for(let y=32;y<=56;y+=5)rect('#db8944',left+2,y,span-4,3);
   const count=span>48?4:2, gap=Math.floor((span-4)/count);
   for(let i=0;i<count;i++){
     const x=left+3+i*gap;
     rect(ink,x,35,gap-2,14);rect('#14709b',x+1,36,gap-4,11);
     rect('#75d5ed',x+1,36,gap-4,6);rect(snow,x+2,36,3,4);
     rect('#ffe998',x,49,gap-2,1);
   }
   for(let j=0;j<9;j++){
     const k=Math.min(5,j);
     rect(j===8?ink:j<2?snow:j===2?'#beddea':j<6?red:wine,left-k,23+j,span+k*2,1);
   }
   rect(pine,left-2,31,span+4,3);
   for(let i=0;i<span;i+=7){
     rect(ink,left+i,33,4,4);rect(i%2?'#ff9461':'#fff472',left+i+1,33,2,3);
   }
   // Retain the original hull's own pixel shading. Set the rubbing strake in brass.
   const hull=document.createElement('canvas');hull.width=width;hull.height=64;
   const pen=hull.getContext('2d');pen.imageSmoothingEnabled=false;
   pen.drawImage(img.boat0,0,0,width,64);
   const pixels=pen.getImageData(0,0,width,64),p=pixels.data;
   for(let i=0;i<p.length;i+=4){
     if(!p[i+3])continue;
     if(p[i+1]>p[i]){p[i]=251;p[i+1]=174;p[i+2]=50}
     else if(p[i]>66){p[i]*=1.14;p[i+1]*=.81;p[i+2]*=.77}
   }
   pen.putImageData(pixels,0,0);
   c.drawImage(hull,0,31);
   for(let x=17;x<width-14;x++){
     let y=15;while(y<60&&!p[(y*width+x)*4+3])y++;
     if(y===60)continue;
     rect(snow,x,30+y,1,2);
     const drop=Math.round(3*Math.sin(Math.PI*(x-17)/24)**2);
     rect(pine,x,36+y+drop,1,3);
     if((x-17)%12===0)rect((x-17)%24?gold:red,x-1,37+y+drop,3,4);
   }
   // Lifebuoy and brass centre fitting.
   for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){
     const r=Math.hypot(x,y);
     if(r>9||r<4)continue;
     rect(r>8||r<5?ink:Math.min(Math.abs(x),Math.abs(y))<3?snow:y>0?wine:red,left+13+x,73+y,1,1);
   }
   const bolt=Math.floor(width*.78);
   rect(ink,bolt,70,7,7);rect(gold,bolt+1,71,5,5);rect(snow,bolt+2,71,2,2);
 }
 fleet.set(key,boat);
 return boat;
}
