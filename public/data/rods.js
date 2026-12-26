// คันเบ็ด: ลำดับใน RODS ต้องตรงกับแถวภาพ rods.png / rods_big.png | event = ได้จากเควสของมารินในแนวปะการัง
export const RODS = [
  { id: 'bamboo', name: 'คันไม้ไผ่', rarity: 'common', power: 1, cost: 0, look: 'ไผ่ปล้องเบามือ คู่ใจนักตกปลาทุกคน' },
  { id: 'jadeite', name: 'คันหยกเขียว', rarity: 'common', power: 1.6, cost: 150, look: 'พันด้ายเขียวตลอดคัน ดีดตัวไว' },
  { id: 'ocean', name: 'คันครามทะเล', rarity: 'uncommon', power: 2.5, cost: 620, look: 'ลายคลื่นขาวน้ำเงินไหลตามคัน' },
  { id: 'nightf', name: 'คันราตรี', rarity: 'rare', power: 3.8, cost: 2100, look: 'ฝังดาวสี่ดวงบนคันม่วง' },
  { id: 'sun', name: 'คันสุริยัน', rarity: 'rare', power: 5.6, cost: 6200, look: 'ดวงอาทิตย์ทองเหนือด้ามจับ' },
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
  { id: 'voidrod', name: 'คันหนวดเงา', rarity: 'legendary', power: 6, scale: 1.08, event: 'merchant', look: 'หนวดสองเส้นพันคันเบ็ด ดวงตามองปลาก่อนคุณเสมอ', passive: { id: 'siphon', name: 'ดูดแรง', desc: 'ทุกครั้งที่ปลาพุ่งจบ แรงปลาลดอีก 10% และสายฟื้น 12%' } }
];
export const ROD = Object.fromEntries(RODS.map((r, i) => [r.id, Object.assign(r, { i })]));
// เควสเบ็ดของมาริน: ทำทีละขั้นตามลำดับ
export const ROD_QUESTS = {
  coralsong: [{ t: 'catch', zone: 'reef', need: 6, text: 'ตกปลาในแนวปะการัง 6 ตัว' }, { t: 'deliver', id: 'puffer', need: 2, text: 'นำปักเป้าเม่นส้มมาให้ 2 ตัว' }, { t: 'catch', zone: 'reef', rar: 'rare', need: 1, text: 'ตกปลาระดับ Rare ขึ้นไปในแนวปะการัง 1 ตัว' }],
  moonblade: [{ t: 'catch', time: 'night', need: 8, text: 'ตกปลาตอนกลางคืน 8 ตัว' }, { t: 'catch', id: 'ray', need: 1, text: 'ตกกระเบนคลุมดาว 1 ตัว' }, { t: 'catch', event: 'fullmoon', need: 3, text: 'ตกปลา 3 ตัวในคืนจันทร์เต็มดวง' }, { t: 'catch', rar: 'epic', time: 'night', need: 1, text: 'ตกปลาระดับ Epic ขึ้นไปตอนกลางคืน 1 ตัว' }],
  seasons: [{ t: 'catch', season: 'spring', need: 1, text: 'ตกปลาประจำฤดูใบไม้ผลิ 1 ตัว' }, { t: 'catch', season: 'summer', need: 1, text: 'ตกปลาประจำฤดูร้อน 1 ตัว' }, { t: 'catch', season: 'autumn', need: 1, text: 'ตกปลาประจำฤดูใบไม้ร่วง 1 ตัว' }, { t: 'catch', season: 'winter', need: 1, text: 'ตกปลาประจำฤดูหนาว 1 ตัว' }],
  starfall: [{ t: 'catch', id: 'whale', need: 1, text: 'ตกวาฬดาวตก 1 ตัว' }, { t: 'catch', rar: 'legendary', need: 2, text: 'ตกปลาระดับ Legendary ขึ้นไป 2 ตัว' }, { t: 'catch', zone: 'trench', rar: 'epic', need: 1, text: 'ตกปลาระดับ Epic ขึ้นไปในร่องลึกมหาสมุทร 1 ตัว' }]
};
