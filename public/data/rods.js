// คันเบ็ด: ลำดับใน RODS ต้องตรงกับแถวภาพ rods.png / rods_big.png | event = ได้จากเควสของมารินในแนวปะการัง
export const ports=[
 {zone:'pond',shop:['jadeite','ocean','nightf','dragon'],secret:['lilyfrog']},
 {zone:'reef',shop:['sakura','honey','mushroom','rainbow'],secret:['jellyrod','coralsong']},
 {zone:'sea',shop:['abyss','storm','sailwind'],secret:['lava','seasons']}
];
export function rodAllowed(id,zones,quests={}) {
 const port=ports.find(p=>p.shop.includes(id)||p.secret.includes(id));
 return !port || zones.includes(port.zone) || !!quests[id];
}
const special=(id,name,rarity,power,cost,look,title,desc,npc)=>({
 id,name,rarity,power,look,passive:{id,name:title,desc},...(npc?{npc,event:true}:{cost})
});
export const RODS = [
  { id: 'bamboo', passive:{id:'trail_bamboo',name:'ไผ่ริมบึง',desc:'ปลาที่ยังไม่ลงสมุดเกิดบ่อยขึ้น 50%'}, name: 'คันไม้ไผ่', rarity: 'common', power: 1, cost: 0, look: 'ไผ่ปล้องเบามือ คู่ใจนักตกปลาทุกคน' },
  { id: 'jadeite', passive:{id:'trail_jadeite',name:'ตามรอยฝูง',desc:'ปลาประจำจุดเกิดบ่อยขึ้นอีก 80%'}, name: 'คันหยกเขียว', rarity: 'common', power: 1.6, cost: 150, look: 'พันด้ายเขียวตลอดคัน ดีดตัวไว' },
  { id: 'ocean', passive:{id:'trail_ocean',name:'เกลียวคลื่น',desc:'ปลาในชั้นกลางเกิดบ่อยขึ้น 60%'}, name: 'คันครามทะเล', rarity: 'uncommon', power: 2.5, cost: 620, look: 'ลายคลื่นขาวน้ำเงินไหลตามคัน' },
  { id: 'nightf', passive:{id:'trail_nightf',name:'ดาวนำทาง',desc:'ปลากลางคืนเกิดบ่อยขึ้น 80%'}, name: 'คันราตรี', rarity: 'rare', power: 3.8, cost: 2100, look: 'ฝังดาวสี่ดวงบนคันม่วง' },
  { id: 'sun', passive:{id:'trail_sun',name:'แสงแรก',desc:'ปลากลางวันเกิดบ่อยขึ้น 60%'}, name: 'คันสุริยัน', rarity: 'rare', power: 5.6, cost: 6200, look: 'ดวงอาทิตย์ทองเหนือด้ามจับ' },
  { id: 'dragon', name: 'คันมังกรวารี', rarity: 'epic', power: 8.5, cost: 15000, look: 'หัวมังกรคาบคัน สันหลังทองเรียงถึงปลาย', passive: { id: 'breath', name: 'ลมหายใจมังกร', desc: 'ตอนปลาพุ่ง แรงพุ่งลดลง 30%' } },
  { id: 'frost', name: 'คันเหมันต์', rarity: 'epic', power: 12, cost: 38000, look: 'ผลึกน้ำแข็งงอกตลอดคัน', passive: { id: 'freeze', name: 'แช่แข็ง', desc: 'ทุก 6 วินาที ปลาถูกแช่แข็งหมดแรง 1.4 วินาที' } },
  { id: 'abyss', name: 'คันเงาห้วงลึก', rarity: 'legendary', power: 19, cost: 100000, look: 'หนวดม่วงโอบไข่มุกเรืองแสง', passive: { id: 'lureglow', name: 'แสงล่อห้วงลึก', desc: 'ปลา Rare ขึ้นไปสนใจเหยื่อไวขึ้น 80% และปลาไม่หนีแสงโคม' } },
  { id: 'storm', name: 'คันเทพสายฟ้า', rarity: 'legendary', power: 28, cost: 240000, look: 'สายฟ้าทองพันรอบคันคราม', passive: { id: 'zap', name: 'อัสนีบาต', desc: 'ทุกครั้งที่ปลาพุ่งจบ ฟ้าผ่าลดแรงปลา 15%' } },
  { id: 'cosmos', name: 'คันห้วงดารา', rarity: 'mythic', power: 44, cost: 650000, look: 'ดาวเคราะห์สี่ดวงโคจรรอบคันกาแล็กซี', passive: { id: 'gravity', name: 'หลุมดำ', desc: 'ปลาดึงสายหนีไม่ได้ สายซ่อมตัวเองเร็ว 4 เท่า และปลาใหญ่ขึ้น 12%' } },
  { id: 'coralsong', name: 'คันปะการังขับขาน', rarity: 'epic', power: 7, event: true, look: 'กิ่งปะการังชมพูแตกยอดจริง', passive: { id: 'song', name: 'บทเพลงปะการัง', desc: 'ปลาไม่ตอดหลอก และมีเวลาตวัดนานขึ้น 60%' } },
  { id: 'moonblade', name: 'คันคมจันทรา', rarity: 'legendary', power: 14, event: true, look: 'จันทร์เสี้ยวเงินคมเหมือนดาบ', passive: { id: 'moon', name: 'คมจันทร์', desc: 'ตอนกลางคืนสู้แรงได้เพิ่ม 45%' } },
  { id: 'seasons', name: 'คันสี่ฤดู', rarity: 'legendary', power: 22, event: true, look: 'ดอกไม้ ใบไม้ และหิมะผลิบนคันเดียว', passive: { id: 'season', name: 'พรสี่ฤดู', desc: 'ปลาประจำฤดูและอากาศโผล่บ่อยขึ้น 2.5 เท่า' } },
  { id: 'starfall', name: 'คันดาวร่วง', rarity: 'mythic', power: 36, event: true, look: 'ดาวทองดวงเดียวที่ยังไม่ดับ', passive: { id: 'twin', name: 'ดาวคู่', desc: 'มีโอกาส 18% ได้ปลาเพิ่มอีกตัว และปลาเหตุการณ์โผล่บ่อยขึ้น 2.5 เท่า' } },
  { id: 'candy', name: 'คันแคนดี้เคน', rarity: 'epic', power: 5, scale: .95, event: 'santa', look: 'ลูกกวาดแดงขาว แรงโตตามเบ็ดที่ดีที่สุดของคุณ', passive: { id: 'sweet', name: 'หวานล่อปลา', desc: 'ปลาสนใจเหยื่อไวขึ้น 50% และได้ EXP เพิ่ม 20%' } },
  { id: 'xstar', name: 'คันดาวคริสต์มาส', rarity: 'legendary', power: 7, scale: 1.12, event: 'santa', look: 'ต้นสนประดับไฟ แรงกว่าเบ็ดที่ดีที่สุดของคุณ 12% เสมอ', passive: { id: 'gift', name: 'ของขวัญทุกสายเบ็ด', desc: 'มีโอกาส 20% ได้ของขวัญเป็นเหรียญเท่าราคาปลาตัวนั้น' } },
  { id: 'voidrod', name: 'คันหนวดเงา', rarity: 'legendary', power: 6, scale: 1.08, event: 'merchant', look: 'หนวดสองเส้นพันคันเบ็ด ดวงตามองปลาก่อนคุณเสมอ', passive: { id: 'siphon', name: 'ดูดแรง', desc: 'ทุกครั้งที่ปลาพุ่งจบ แรงปลาลดอีก 10% และสายฟื้น 12%' } },
  special('sakura','คันซากุระ','epic',6,7800,'กลีบบานเหนือกิ่งไม้','กล่อมคลื่น','ลดแรงดิ้น 25% ใน 5 วินาทีแรก'),
  special('jellyrod','คันแมงกะพรุน','legendary',10,0,'หนวดสีฟ้าใต้ร่มใส','ชีพจรแสง','ล่อปลาเรืองแสงดีขึ้น 3 เท่า แรงสู้กับปลาเรืองแสง +40%','นักวิจัยมีนา'),
  special('honey','คันรวงผึ้ง','epic',6.4,9000,'รอกหกเหลี่ยมสีอำพัน','กลิ่นหวาน','ปลาสนใจเหยื่อเร็วขึ้น 50%'),
  special('mushroom','คันเห็ดป่า','epic',7,11000,'ดอกเห็ดแดงคู่รอกไม้','เก็บเสบียง','โอกาสประหยัดเหยื่อปกติ 35%'),
  special('lava','คันลาวา','legendary',20,0,'แมกมาใต้รอยแตกหินดำ','หลอมแรง','แรงสู้ +50% ตอนปลาพุ่งหนี','ช่างเตาหินดำ'),
  special('rainbow','คันเมฆสายรุ้ง','legendary',11,33000,'เมฆก้อนกลมกับแถบรุ้ง','ฟ้าเปิด','ตัดโทษแรงดึงจากอากาศเลวร้าย'),
  special('lilyfrog','คันกบบัว','epic',5,0,'เพื่อนตัวจิ๋วบนใบบัว','บึงบ้านเกิด','แรงสู้ที่บึง +60%','ลุงสาย'),
  special('sailwind','คันใบเรือแดง','legendary',16,69000,'ใบเรือรับลม','ตามลม','แรงสู้ +55% ตอนฝนตกหรือพายุ'),
  {id:'auroraPole',item:6,event:'limited',name:'เบ็ดแสงเหนือ',rarity:'legendary',power:22,
   passive:{id:'polarLight',name:'แสงเหนือ',desc:'แรงสู้ +6% · โอกาสออโรรา ×2'}},
  {id:'christmasPole',item:8,event:'limited',name:'เบ็ดคริสมาส',rarity:'mythic',power:36,
   passive:{id:'winterTide',name:'จังหวะหิมะ',desc:'แรงสู้ +12% · พิกัด +25% · โอกาสผลึกน้ำแข็ง ×2 · แตะสลับดึงและพัก'}},
];
export const ROD = Object.fromEntries(RODS.map((r, i) => [r.id, Object.assign(r, { i })]));
// เควสเบ็ดของมาริน: ทำทีละขั้นตามลำดับ
export const ROD_QUESTS = {
  lilyfrog:[{t:'catch',zone:'pond',need:5,text:'ตกปลาในบึง 5 ตัว'},{t:'catch',id:'tadpole',need:1,text:'ตามหาลูกอ๊อด 1 ตัว'}],
  jellyrod:[{t:'catch',zone:'reef',glow:true,need:2,text:'สำรวจปลาเรืองแสง 2 ตัวที่แนวปะการังตอนกลางคืน เช่น กระเบนคลุมดาว'},{t:'catch',id:'ray',need:1,text:'ตามหากระเบนคลุมดาวอีก 1 ตัว'}],
  lava:[{t:'catch',zone:'sea',need:4,text:'เก็บตัวอย่างจากทะเลเปิด 4 ตัว'},{t:'catch',zone:'sea',storm:true,need:1,text:'ตกปลาในทะเลเปิดขณะมีพายุ 1 ตัว'}],
  coralsong: [{ t: 'catch', zone: 'reef', need: 6, text: 'ตกปลาในแนวปะการัง 6 ตัว' }, { t: 'deliver', id: 'puffer', need: 2, text: 'นำปักเป้าเม่นส้มมาให้ 2 ตัว' }, { t: 'catch', zone: 'reef', rar: 'rare', need: 1, text: 'ตกปลาระดับ Rare ขึ้นไปในแนวปะการัง 1 ตัว' }],
  moonblade: [{ t: 'catch', time: 'night', need: 8, text: 'ตกปลาตอนกลางคืน 8 ตัว' }, { t: 'catch', id: 'ray', need: 1, text: 'ตกกระเบนคลุมดาว 1 ตัว' }, { t: 'catch', event: 'fullmoon', need: 3, text: 'ตกปลา 3 ตัวในคืนจันทร์เต็มดวง' }, { t: 'catch', rar: 'epic', time: 'night', need: 1, text: 'ตกปลาระดับ Epic ขึ้นไปตอนกลางคืน 1 ตัว' }],
  seasons: [{ t: 'catch', season: 'spring', need: 1, text: 'ตกปลาประจำฤดูใบไม้ผลิ 1 ตัว' }, { t: 'catch', season: 'summer', need: 1, text: 'ตกปลาประจำฤดูร้อน 1 ตัว' }, { t: 'catch', season: 'autumn', need: 1, text: 'ตกปลาประจำฤดูใบไม้ร่วง 1 ตัว' }, { t: 'catch', season: 'winter', need: 1, text: 'ตกปลาประจำฤดูหนาว 1 ตัว' }],
  starfall: [{ t: 'catch', id: 'whale', need: 1, text: 'ตกวาฬดาวตก 1 ตัว' }, { t: 'catch', rar: 'legendary', need: 2, text: 'ตกปลาระดับ Legendary ขึ้นไป 2 ตัว' }, { t: 'catch', zone: 'trench', rar: 'epic', need: 1, text: 'ตกปลาระดับ Epic ขึ้นไปในร่องลึกมหาสมุทร 1 ตัว' }]
};
