// ด่านคริสต์มาส: เปิดตามวันที่จริง (แก้ช่วงวันได้ที่นี่) | เข้าได้ทุกเลเวล ปลาแรงตามเบ็ดของผู้เล่น ราคา = ด่านหลักล่าสุด x MUL
export const XMAS = { from: '2026-12-20', to: '2027-01-10', mul: 1.5 };
export const xmasOpen = (d = new Date()) => { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return k >= XMAS.from && k <= XMAS.to; };
// k: c = จำนวนที่ตกได้, r = Rare ขึ้นไป, e = Epic ขึ้นไป, b = ล้มบอส, dex = จำนวนชนิด, id = ชนิดที่ระบุ, give = ส่งปลา
export const XQ = [
  { id: 'x1', text: 'ตกปลาในบึงคริสต์มาส 5 ตัว', k: 'c', need: 5, deco: 'santa' }, { id: 'x2', text: 'นำปลาขนมปังขิงมาให้ 2 ตัว', k: 'give', fish: 'ginger', need: 2, deco: 'snowglobe' },
  { id: 'x3', text: 'ตกปลา Rare ขึ้นไป 2 ตัว', k: 'r', need: 2, rod: 'candy' }, { id: 'x4', text: 'ตกกวางเรนเดียร์ทะเล 1 ตัว', k: 'id', fish: 'reindeer', need: 1, deco: 'antler' },
  { id: 'x5', text: 'พบปลาคริสต์มาส 9 ชนิด', k: 'dex', need: 9, deco: 'bell' }, { id: 'x6', text: 'ตกปลาในบึงคริสต์มาส 30 ตัว', k: 'c', need: 30, deco: 'xtree' },
  { id: 'x7', text: 'ตกปลา Epic ขึ้นไป 3 ตัว', k: 'e', need: 3, deco: 'snowpal' }, { id: 'x8', text: 'ล้มบอสราชาหิมะจอมซน', k: 'b', need: 1, rod: 'xstar' }
];
export const XMAS_ZONE = { id: 'xmas', name: 'บึงคริสต์มาส', desc: 'หมู่บ้านหิมะใต้น้ำ ซานต้ารอแจกเควส', cost: 0, ship: 'เลื่อนหิมะ', w: 900, h: 1300, ppm: 2.766, bed: 1192, fk: 0.597, boat: 'boat6', bw: 210, boatY: -100, seatX: 124, seatY: 26, murk: .42, dark: '#06123a', snow: true, xmas: true, npc: 452, npcImg: ['santa', 96, 100, 90], npcName: 'ซานต้า', glow: true,
  tiers: [{ to: 129, name: 'ใต้น้ำแข็ง' }, { to: 276, name: 'ยอดต้นไม้' }, { to: 423, name: 'หมู่บ้านหิมะ' }], plants: [], pads: [] };
