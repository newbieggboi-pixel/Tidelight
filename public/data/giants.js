// Shared by the browser and replay. A cast has one roll, even after a missed bite.
export const variants={
 gold:['ทองคำ',3,'sepia(1) saturate(4) brightness(1.25)'],
 glow:['เรืองแสง',2,'sepia(1) hue-rotate(112deg) saturate(4) brightness(1.45)'],
 bolt:['สายฟ้า',4,'sepia(1) hue-rotate(190deg) saturate(6) contrast(1.4)'],
 frost:['ผลึกน้ำแข็ง',3,'sepia(1) hue-rotate(150deg) saturate(2) brightness(1.5)'],
 aurora:['ออโรรา',6,'sepia(1) hue-rotate(245deg) saturate(5) brightness(1.25)']
};
export const trait=mu=>typeof mu==='string' && Object.hasOwn(variants,mu)?{mu}:{};
export const label=mu=>trait(mu).mu?' · '+variants[mu][0]+' ×'+variants[mu][1]:'';
export const affinity={sun:'gold',jellyrod:'glow',storm:'bolt',xstar:'frost',rainbow:'aurora'};
export const limited={
 1:'ชุดกัปตัน · พิกัดรับน้ำหนัก +8%',2:'ผมม่วง · โอกาสเรืองแสงกลางคืน +1%',
 3:'หมวกซานต้า · โอกาสผลึกน้ำแข็งฤดูหนาว +1%',4:'กิ๊บมุก · โอกาสทองคำ +0.5%',
 6:'Legendary · แรงสู้ +6% และเพิ่มโอกาสออโรราเป็นสองเท่า',
 8:'Mythic · แรงสู้ +12% พิกัด +25% และโอกาสผลึกน้ำแข็งสองเท่า · แตะสลับดึงและพัก'
};
export const rodItem=w=>w.includes(8)?8:w.includes(6)?6:0;
export const capacity=(power,w=[])=>Math.round(8*power**2.25*(rodItem(w)===8?1.25:1)*(w.includes(1)?1.08:1));
export function mutation(u,env,rod,w=[]) {
 const chances=[
  ['aurora',env.aurora,.004,rodItem(w)===6,0],
  ['bolt',env.storm,.01,false,0],
  ['frost',env.winter,.012,rodItem(w)===8,w.includes(3)?.01:0],
  ['glow',env.night,.02,false,w.includes(2)?.01:0],
  ['gold',true,.008,false,w.includes(4)?.005:0]
 ];
 for(const [id,on,p,boost,extra] of chances)
   if(on && (u-=p*(boost||affinity[rod]===id?2:1)+extra)<0) return id;
}
export const mythicScale={ringkeeper:4,tidebloom:3,volteel:5,frosttitan:6,wreckking:5.5,moonveil:4.5};
export const giant=s=>s>1.38*2**(1/2.6)-.001;
export const attraction=(bait,kg)=>bait==='krill'?(kg>=2?.46:0):bait==='marlin'?(kg>=20?.3:0):null;
