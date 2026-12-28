// Use the exact hand, line and bend frames from the base rod atlas.
// The large shop row and all seven fishing frames share the same material rules.
const cache=new Map();
export function eventRod(sheet,layout,item,frame=-1){
 const key=item+':'+frame;
 if(cache.has(key))return cache.get(key);
 const big=frame<0, [w,h]=big?layout.big:[layout.cell,layout.cell];
 const cv=document.createElement('canvas');
 cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d',{willReadFrequently:true});
 function read(id){
   ctx.clearRect(0,0,w,h);
   ctx.drawImage(sheet,Math.max(0,frame)*w,layout.ids.indexOf(id)*h,w,h,0,0,w,h);
   return ctx.getImageData(0,0,w,h);
 }
 const north=item===6;
 const base=read(north?'moonblade':'xstar'),d=base.data;
 const trim=read(north?'frost':'candy').data;
 const scale=big?196:66, ox=big?40:layout.ox,oy=big?104:layout.oy;
 for(let i=0;i<d.length;i+=4){
   const x=(i/4)%w-ox,y=Math.floor(i/4/w)-oy,t=Math.hypot(x,y)/scale;
   const [r,g,b,a]=[d[i],d[i+1],d[i+2],d[i+3]];
   if(north){
     // Violet grip, moonstone reel, and a mint-to-lilac ribbon of ice.
     if(!a&&t>.31&&trim[i+3])d.set(trim.subarray(i,i+4),i);
     if(!d[i+3])continue;
     const v=Math.max(d[i],d[i+1],d[i+2]);
     const mint=t<.3?Number(v>175):.5+.5*Math.cos((t-.38)*14);
     const light=Math.max(0,(v-210)/45);
     d[i]=v*(.76-.51*mint+.34*light);
     d[i+1]=v*(.41+.56*mint+.27*light);
     d[i+2]=Math.min(255,v*1.09);
   }else if(a&&g>r&&g>b){
     // Keep the fir sprigs and gold star. Inlay the shaft with peppermint.
     if(t>.29&&trim[i+3])d.set(trim.subarray(i,i+4),i);
     else { d[i]=g*.1;d[i+1]=g;d[i+2]=g*.78; }
   }
 }
 ctx.putImageData(base,0,0);
 cache.set(key,cv);
 return cv;
}
