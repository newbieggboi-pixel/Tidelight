import { XMAS_ZONE } from './xmas.js';
// โซน: เพิ่มโซนใหม่ = เพิ่ม 1 ก้อน + ภาพ <id>_water.png, <id>_far.png, <id>_ground.json (และ <id>_glow.png ถ้ามีแสง)
// w = ความกว้างโลก, ppm = พิกเซลต่อเมตร, tiers = ขอบล่างของแต่ละชั้น (เมตร), bed = พื้น (พิกเซล), murk = ความมืดที่ก้น (0-1), fk = สัดส่วนพื้นเดิมต่อพื้นใหม่ (ฉากที่ขยายแล้ว ใช้คงเวลาสู้ปลาและความหนาแน่นปลาเท่าเดิม)
export const ZONES = [
  { id: 'pond', name: 'บึงริมหมู่บ้าน', desc: 'น้ำนิ่ง อุ่น เหมาะกับมือใหม่', cost: 0, ship: 'เรือพาย', w: 760, h: 880, ppm: 6.696, bed: 800, fk: 0.675, boat: 'boat0', bw: 150, boatY: -40, seatX: 70, seatY: -22, murk: .3, dark: '#06202c',
    tiers: [{ to: 34, name: 'น้ำตื้น' }, { to: 72, name: 'กลางน้ำ' }, { to: 115, name: 'ก้นบึง' }], plants: [['weed0', 118], ['weed1', 214], ['kelp', 300], ['weed0', 392], ['weed0', 470], ['weed1', 556], ['kelp', 640]], pads: [16, 330, 452, 604] },
  { id: 'reef', name: 'แนวปะการัง', desc: 'มีนางเงือกมารินรอให้เควสเบ็ดพิเศษ', cost: 900, ship: 'เรือใบ', w: 760, h: 1140, ppm: 6.228, bed: 1060, fk: 0.717, boat: 'boat1', bw: 180, boatY: -98, seatX: 104, seatY: 36, murk: .5, dark: '#060a26', npc: 418, npcImg: ['mermaid', 92, 96, 78], npcName: 'มาริน',
    tiers: [{ to: 48, name: 'ลานปะการัง' }, { to: 105, name: 'ผาปะการัง' }, { to: 164.5, name: 'ซากเรือจม' }], plants: [['anemone', 150], ['anemone', 262], ['anemone', 388], ['weed1', 330], ['anemone', 520], ['anemone', 606]], pads: [] },
  { id: 'sea', name: 'ทะเลเปิด', desc: 'ฉลาม ทูน่า และปลาใหญ่กลางคลื่น', cost: 8000, ship: 'เรือประมง', w: 900, h: 1300, ppm: 4.396, bed: 1192, fk: 0.732, boat: 'boat2', bw: 200, boatY: -108, seatX: 118, seatY: 52, murk: .5, dark: '#050b28', wave: 3,
    tiers: [{ to: 78, name: 'ผิวคลื่น' }, { to: 175, name: 'กลางทะเล' }, { to: 269, name: 'สุสานวาฬ' }], plants: [['kelp', 200], ['kelp', 330], ['weed1', 470], ['kelp', 700]], pads: [] },
  { id: 'ice', name: 'ทะเลหนาว', desc: 'ใต้แผ่นน้ำแข็งและแสงเหนือ', cost: 28000, ship: 'เรือตัดน้ำแข็ง', w: 980, h: 1380, ppm: 4.069, bed: 1270, fk: 0.748, boat: 'boat3', bw: 210, boatY: -118, seatX: 124, seatY: 60, murk: .55, dark: '#061028', cold: true,
    tiers: [{ to: 91, name: 'ใต้น้ำแข็ง' }, { to: 198, name: 'ห้วงน้ำเย็น' }, { to: 309, name: 'วิหารน้ำแข็ง' }], plants: [], pads: [] },
  { id: 'deep', name: 'เขตใต้ทะเลลึก', desc: 'นครจมและสิ่งมีชีวิตเรืองแสง', cost: 85000, ship: 'เรือสำรวจ', w: 1100, h: 1560, ppm: 2.799, bed: 1455, fk: 0.794, boat: 'boat4', bw: 226, boatY: -128, seatX: 136, seatY: 68, murk: .78, dark: '#020412',
    tiers: [{ to: 155, name: 'เขตสนธยา' }, { to: 329, name: 'นครจม' }, { to: 515, name: 'ปล่องน้ำร้อน' }], plants: [], pads: [] },
  { id: 'trench', name: 'ร่องลึกมหาสมุทร', desc: 'บ้านของยักษ์และปลาตำนาน', cost: 240000, ship: 'เรือโบราณ', w: 1200, h: 1480, ppm: 1.24, bed: 1380, boat: 'boat5', bw: 250, boatY: -158, seatX: 150, seatY: 94, murk: .8, dark: '#04020e',
    tiers: [{ to: 340, name: 'ปากเหว' }, { to: 710, name: 'หน้าผาลาวา' }, { to: 1105, name: 'ประตูโบราณ' }], plants: [], pads: [] }
];
export const ALLZ = [...ZONES, XMAS_ZONE];                     // ด่านหลัก + ด่านอีเวนต์
export const ZONE = Object.fromEntries(ALLZ.map(z => [z.id, z]));
