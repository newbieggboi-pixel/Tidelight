// พรประจำเที่ยว: หายเมื่อกลับท่า | st = สเตตัส %, ps = พาสซีฟ, max = เลือกซ้ำได้กี่ครั้ง
export const BOONS = [
  { id: 'rare', name: 'ตาไวกว่าใคร', desc: 'โอกาสพบปลา Rare ขึ้นไป +35%', icon: 'star', st: { rare: 35 }, max: 3 }, { id: 'tough', name: 'สายเหนียวพิเศษ', desc: 'ความทนสาย +30%', icon: 'line', st: { tough: 30 }, max: 3 }, { id: 'power', name: 'แรงฮึด', desc: 'แรงสู้ +14%', icon: 'rodshop', st: { power: 14 }, max: 3 }, { id: 'reel', name: 'น้ำมันหล่อลื่นรอก', desc: 'ความเร็วรอก +22%', icon: 'reel', st: { reel: 22 }, max: 3 },
  { id: 'size', name: 'ฤดูอ้วนท้วน', desc: 'ปลาตัวใหญ่ขึ้น 9%', icon: 'box', st: { size: 9 }, max: 3 }, { id: 'cash', name: 'นักสะสมใจดี', desc: 'ได้เหรียญทันที 18% ของราคาทุกตัวที่ตกได้', icon: 'coin', st: { cash: 18 }, max: 3 }, { id: 'xp', name: 'สมุดบันทึกหนาขึ้น', desc: 'EXP +35%', icon: 'exp', st: { xp: 35 }, max: 2 }, { id: 'win', name: 'มือไว', desc: 'เวลาตวัดนานขึ้น 35%', icon: 'rod', st: { win: 35 }, max: 2 }, { id: 'notice', name: 'กลิ่นเย้ายวน', desc: 'ปลาสนใจเหยื่อไวขึ้น 45%', icon: 'shrimp', st: { notice: 45 }, max: 2 },
  { id: 'twin', name: 'เงาแฝด', desc: 'มีโอกาส 14% ได้ปลาเพิ่มอีกตัว', icon: 'migrate', st: { twin: 14 }, max: 2 }, { id: 'grace', name: 'ผู้พิทักษ์สาย', desc: 'สายที่กำลังจะขาดติดกลับเอง 1 ครั้งต่อการสู้', icon: 'heart', ps: 'grace', max: 1 }, { id: 'zap', name: 'ไฟฟ้าสถิต', desc: 'ปลาพุ่งจบทุกครั้ง แรงลดอีก 15%', icon: 'storm', ps: 'zap', max: 1 }, { id: 'freeze', name: 'น้ำเย็นจัด', desc: 'ทุก 6 วินาที ปลาแข็งไป 1.4 วินาที', icon: 'snow', ps: 'freeze', max: 1 }, { id: 'breath', name: 'น้ำนิ่ง', desc: 'แรงพุ่งของปลาลดลง 30%', icon: 'cloud', ps: 'breath', max: 1 },
  { id: 'bait', name: 'เหยื่อไม่มีวันหมด', desc: 'เหยื่อไม่ลดตลอดเที่ยวนี้', icon: 'worm', ps: 'nobait', max: 1 }, { id: 'map', name: 'แผนที่ลายแทง', desc: 'เห็นจุดลับทุกจุด และโผล่เพิ่ม 1 จุด', icon: 'boon', ps: 'compass', max: 1 }
];
export const BOON = Object.fromEntries(BOONS.map(b => [b.id, b]));
export const BOON_AT = [3, 7, 12, 18, 25, 33, 42, 52];
export const SPOTS = { chest: 'หีบสมบัติจม', shrine: 'ศาลเจ้าใต้น้ำ', nest: 'รังปลาหายาก', vortex: 'วังวนฝูงปลา', relic: 'โถโบราณ' };
// เหตุการณ์สุ่ม: a และ b คือทางเลือก (ผลอยู่ใน js/trip.js ชื่อเดียวกัน)
export const HAPPEN = [
  { id: 'trader', name: 'เรือพ่อค้าเร่', icon: 'boat', text: 'เรือลำเล็กเทียบข้าง พ่อค้าเปิดลังเหยื่อให้ดู', a: 'ซื้อลังเหยื่อ', b: 'ขอฟังข่าวลือ' },
  { id: 'gull', name: 'นกนางนวลจอมขโมย', icon: 'migrate', text: 'นกนางนวลร่อนลงบนกล่องปลา มองคุณสลับกับปลา', a: 'ให้ปลาตัวเล็กสุด', b: 'ไล่ไป' },
  { id: 'bottle', name: 'ขวดจดหมาย', icon: 'quest', text: 'ขวดแก้วเก่าลอยมาชนข้างเรือ ข้างในมีกระดาษม้วน', a: 'เปิดอ่าน', b: 'เก็บไปขาย' },
  { id: 'squall', name: 'ลมกระโชก', icon: 'storm', text: 'ลมแรงพัดมาจากข้างหน้า ปลาใหญ่มักตามลมแบบนี้มา', a: 'ฝ่าลมไป', b: 'ลอยลำรอ' },
  { id: 'shadow', name: 'เงาใต้ท้องเรือ', icon: 'lure', text: 'เงาตัวใหญ่ว่ายวนช้า ๆ ใต้เรือ', a: 'โปรยเหยื่อล่อ', b: 'นั่งเงียบ ๆ' },
  { id: 'whalesong', name: 'เพลงของวาฬ', icon: 'fullmoon', text: 'เสียงทุ้มต่ำดังมาจากข้างล่าง น้ำสั่นเบา ๆ', a: 'ฟังจนจบ', b: 'ขี่กระแสน้ำไป' },
  { id: 'net', name: 'อวนเก่าติดปลา', icon: 'line', text: 'อวนขาดลอยมา ข้างในมีปลาดิ้นอยู่', a: 'ตัดอวนปล่อยปลา', b: 'เก็บปลาในอวน' },
  { id: 'rival', name: 'ลุงนักตกปลาท้าแข่ง', icon: 'rodshop', text: '“ไอ้หนู ตกปลา Rare ขึ้นไปให้ได้ใน 2 นาทีสิ ถ้าทำได้ลุงจ่าย”', a: 'รับคำท้า', b: 'ขอเคล็ดลับแทน' }
];
