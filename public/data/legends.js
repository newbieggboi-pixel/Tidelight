import { keeper } from './hunt.js';
import { BAITS } from './gear.js';
import { activeEvents, seasonOf, weatherOf } from './events.js';

// Journal order follows the voyage. These encounters never enter the random pool.
export const flowers={dough:'layer',shrimp:'spindle',glow:'horse'};
function legend(id,zone,name,title,move_,depth,glow,pull,len,hint) {
  return {...keeper,id,zone,name,title,move_,depth,glow,len,hint,legend:true,
    fight:{...keeper.fight,pull,sta:26,speed:60}};
}
// เหยื่อที่ยอมกิน (ตัวแรก = ชอบสุด) อย่างอื่นไม่กินเลย | กลีบทั้งสามของบุปผายังใช้เหยื่อเดิม
export const treats={tidebloom:['star'],volteel:['squid','star'],frosttitan:['star','abyss'],moonveil:['abyss','star'],wreckking:['abyss']};
export const legends=[
  legend('tidebloom','reef','บุปผาแห่งห้วงลึก','ผู้ปลูกสวนใต้สมุทร','กลีบเงา',24,'#ffa2d5',8.5,135,
    'ฤดูใบไม้ผลิ · เก็บสามกลีบที่ 5 ม. แล้วลงลึก 24 ม. เมื่อเกิดร่างลวง ดึงเฉพาะตอนฝูงปลาสีทองกลับมาหาตัวจริง'),
  legend('volteel','sea','อสรพิษแห่งพายุ','ผู้ปราบอสนี','สนามอัสนี',48,'#ffdf60',17,580,
    'ออกเรือขณะพายุเข้า เล็งแถบฟ้าผ่า ปล่อยนิ้วตั้งแต่เห็นเกล็ดสะสมประจุ รอจนกระแสไฟผ่านไป'),
  legend('frosttitan','ice','ไททันน้ำแข็ง','ผู้ละลายธารน้ำแข็ง','รอกเยือกแข็ง',80,'#8beaff',28,1600,
    'ฤดูหนาว · ตามสัญญาณเคลื่อนที่บนโซนาร์ โยนให้ตรงตอนปล่อยเบ็ด เมื่อรอกเริ่มแข็งให้สลับดึงกับพักตามจังหวะ'),
  legend('moonveil','deep','ผู้กลืนแสงจันทร์','ผู้ฟังเสียงจันทร์','คืนไร้แสง',300,'#b9adff',40,420,
    'คืนจันทร์เต็มดวงทุก 7 วัน เวลา 19:00–04:59 ปิดตะเกียงแล้วปล่อยเหยื่อนิ่ง 3 วินาที เมื่อมืดให้นับสายกระตุก หนึ่งครั้งให้ปล่อย สองครั้งให้ดึงค้างเมื่อวงจันทร์ปรากฏ'),
  legend('wreckking','trench','ราชาแห่งเรือจม','กัปตันแห่งร่องลึก','สมอลาก',800,'#ff9261',56,1280,
    'เปิดหีบหรือค้นโบราณวัตถุในทะเลให้ครบ 3 ชิ้น ใช้โซนาร์เล็งซากเรือ แล้วเร่งดึงรักษาระยะก่อนสายจะเกี่ยวสมอ')
];
export const byZone=z=>legends.find(l=>l.zone===z);
export const byId=id=>legends.find(l=>l.id===id);
export const budding=(l,s)=>l.id==='tidebloom' && s.legends.petals.length<3;
export const targetDepth=(l,s)=>budding(l,s)?5:l.depth;
export function aim(id,t) {
  if(id==='volteel') return .64;
  if(id==='wreckking') return .43;
  if(id==='frosttitan') return .53+.31*Math.sin(t*.94);
  return null;
}
export function blocked(l,s,storm) {
  if(s.legends.won.includes(l.id)) return 'จัดแสดงแล้ว';
  const season=seasonOf(s.day).id;
  if(l.id==='moonveil') {
    if(!activeEvents(s.day,s.min,l.zone).some(e=>e.id==='fullmoon')) return 'รอคืนจันทร์เต็มดวง';
    if(s.lamp) return 'ปิดตะเกียงก่อน';
  }
  if(l.id==='volteel' && (!storm || weatherOf(s.day,s.min<720?0:1,false)!=='storm')) return 'ออกเรือใหม่ช่วงพายุ';
  if(l.id==='frosttitan' && season!=='winter') return 'รอฤดูหนาว';
  if(l.id==='wreckking' && s.legends.maps<3) return 'แผนที่ยังไม่ครบ';
  if(['wreckking','frosttitan'].includes(l.id) && !s.gear.sonar) return 'ต้องติดโซนาร์';
  if(l.id==='tidebloom') {
    if(season!=='spring') return 'รอฤดูใบไม้ผลิ';
    if(budding(l,s) && (!Object.hasOwn(flowers,s.bait) || !s.baits[s.bait] || s.legends.petals.includes(flowers[s.bait]))) return 'เลือกเหยื่อกลีบที่ยังขาด';
  }
  if(!budding(l,s)) {
    const ok=treats[l.id];
    if(!ok.includes(s.bait)) return 'ไม่กินเหยื่อนี้ ใช้'+ok.map(b=>BAITS[b].name).join('หรือ');
    if(!s.baits[s.bait]) return BAITS[s.bait].name+'หมด';
  }
  return '';
}
export function findMap(s,zone,type) {
  if(byZone(zone) && ['chest','relic'].includes(type) && s.legends.maps<3) return ++s.legends.maps;
}
