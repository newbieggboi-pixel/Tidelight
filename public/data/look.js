// ตัวละคร: ตัวเลือกทั้งหมด (ลำดับต้องตรงกับแถวภาพใน av_*.png ดู tools/avatar.py) | สีแต่ละชุดไล่ มืด -> สว่าง 4 ระดับ
const P = s => s.split('|').map(q => { const [name, ...c] = q.trim().split(' '); return { name, c }; });
export const SKIN = P('ขาวชมพู a8655c e8a08c fbd0bc ffe9dc|พีช a85f45 df9a72 f8c79c ffe3c0|น้ำผึ้ง 8a4a2c c98352 e8b07c fbd6a6|แทน 6e3820 a86638 cf8f58 ecb984|น้ำตาล 4a2418 7d472c a96c44 cc9466|เข้ม 2e1814 542e24 7c4a38 a56e54|ฟ้าทะเล 2a5a86 4f94bc 86c6dc c2ecf2|เขียวตะไคร่ 2f5c3e 5a946a 92c796 c9ebc0|ม่วงดารา 4a3480 7a5cb4 ab90d8 d8c6f4');
export const HUE = P('ดำ 14121c 2a2836 464458 6e6c86|น้ำตาลเข้ม 2c1a1f 55303a 7d4a45 a56a5c|น้ำตาล 4a2a1a 7a4a2a a87040 d09a62|ทอง 8a5a1a d09a34 f2cc5e fff0a8|ส้ม 7a2a12 c9541c f58a34 ffc065|แดง 5a0f1c a3242e e0484a ff8a78|ชมพู 8a2a58 d2588c ff92b8 ffcade|ม่วง 3a1f66 6a40aa 9a70da ccaaf8|น้ำเงิน 142a6e 2754b5 4f8eea 96c8ff|ฟ้า 0e4a6e 1b83a8 45bcd6 a4ecf0|เขียว 1a4a2e 2f8048 5cb864 aee68c|เทา 33405a 66788e 9cb0c0 d8e4ea|ขาว 8494b0 bccada e6eef4 ffffff');
export const EYE = P('ดำ 3a2a36|น้ำตาล 8a5030|เขียว 3aa05a|ฟ้า 3a8ee0|เทา 7a8a9e|ม่วง 9a5ae0|แดง e04050|ทอง e8b020');
export const HAIR = ['สั้น', 'บ๊อบ', 'ยาวตรง', 'หางม้า', 'แกละ', 'หยิก', 'ตั้งแหลม', 'มวย', 'โมฮอว์ก', 'ถักเปีย', 'ลอนยาว', 'ปัดข้าง', 'หน้าม้ายาว', 'พิกซี่', 'ไม่มีผม'];
export const EYES = ['จุดกลม', 'กลมโต', 'ขนตางอน', 'ง่วง', 'ตาแมว', 'ยิ้ม', 'นิ่ง'];
export const MOUTH = ['ยิ้ม', 'เฉย', 'ยิ้มโชว์ฟัน', 'ปากแมว', 'แลบลิ้น'];
export const EXTRA = ['ไม่มี', 'แก้มแดง', 'กระ', 'แว่น', 'แว่นดำ', 'เครา', 'หนวด', 'ผ้าปิดตา', 'พลาสเตอร์'];
export const OUTFIT = ['เสื้อกันฝน', 'ฮู้ด', 'กะลาสี', 'เอี๊ยม', 'เดรส', 'ชุดไทย', 'เสื้อกั๊ก', 'ยูกาตะ', 'ชุดดำน้ำ', 'แจ็กเก็ต', 'คลุมดารา', 'กัปตันหลวง'];
export const RARE_FIT = { 10: 'void', 11: 'royal' };                                 // ชุดหายากจากพ่อค้าลึกลับ
// ลำดับช่องในเซฟ: [เพศ, ผิว, ทรงผม, สีผม, ตา, สีตา, ปาก, เสริม, ชุด, สีหลัก, สีรอง, สีกางเกง]
export const FIELDS = [2, SKIN.length, HAIR.length, HUE.length, EYES.length, EYE.length, MOUTH.length, EXTRA.length, OUTFIT.length, HUE.length, HUE.length, HUE.length];
export const LOOK0 = [0, 1, 0, 1, 0, 0, 0, 0, 0, 3, 9, 8];
export const cleanLook = (a, own = []) => FIELDS.map((n, i) => { const v = Math.floor(+(Array.isArray(a) ? a[i] : NaN)); return v >= 0 && v < n && !(i === 8 && RARE_FIT[v] && !own.includes(RARE_FIT[v])) ? v : LOOK0[i]; });
export const randomLook = own => { const r = n => Math.floor(Math.random() * n), l = FIELDS.map(r); l[1] = Math.random() < .85 ? r(6) : 6 + r(3); if (Math.random() < .5) l[7] = 0; return cleanLook(l, own); };
