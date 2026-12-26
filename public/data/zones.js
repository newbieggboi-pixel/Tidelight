import { XMAS_ZONE } from './xmas.js';
// โซน: เพิ่มโซนใหม่ = เพิ่ม 1 ก้อน + ภาพ <id>_water.png, <id>_far.png, <id>_ground.json (และ <id>_glow.png ถ้ามีแสง)
// w = ความกว้างโลก, ppm = พิกเซลต่อเมตร, tiers = ขอบล่างของแต่ละชั้น (เมตร), bed = พื้น (พิกเซล), murk = ความมืดที่ก้น (0-1)
export const ZONES = [
  { id: 'pond', name: 'บึงริมหมู่บ้าน', desc: 'น้ำนิ่ง อุ่น เหมาะกับมือใหม่', cost: 0, ship: 'เรือพาย', w: 760, h: 620, ppm: 34, bed: 540, boat: 'boat0', bw: 150, boatY: -40, seatX: 70, seatY: -22, murk: .3, dark: '#06202c',
    tiers: [{ to: 4.4, name: 'น้ำตื้น' }, { to: 9.4, name: 'กลางน้ำ' }, { to: 15, name: 'ก้นบึง' }], plants: [['weed0', 118], ['weed1', 214], ['kelp', 300], ['weed0', 392], ['weed0', 470], ['weed1', 556], ['kelp', 640]], pads: [16, 330, 452, 604] },
  { id: 'reef', name: 'แนวปะการัง', desc: 'มีนางเงือกมารินรอให้เควสเบ็ดพิเศษ', cost: 900, ship: 'เรือใบ', w: 760, h: 840, ppm: 21, bed: 760, boat: 'boat1', bw: 180, boatY: -98, seatX: 104, seatY: 36, murk: .5, dark: '#060a26', npc: 418, npcImg: ['mermaid', 92, 96, 78], npcName: 'มาริน',
    tiers: [{ to: 10, name: 'ลานปะการัง' }, { to: 22, name: 'ผาปะการัง' }, { to: 34.5, name: 'ซากเรือจม' }], plants: [['anemone', 150], ['anemone', 262], ['anemone', 388], ['weed1', 330], ['anemone', 520], ['anemone', 606]], pads: [] },
  { id: 'sea', name: 'ทะเลเปิด', desc: 'ฉลาม ทูน่า และปลาใหญ่กลางคลื่น', cost: 8000, ship: 'เรือประมง', w: 900, h: 980, ppm: 12.5, bed: 872, boat: 'boat2', bw: 200, boatY: -108, seatX: 118, seatY: 52, murk: .5, dark: '#050b28', wave: 3,
    tiers: [{ to: 20, name: 'ผิวคลื่น' }, { to: 45, name: 'กลางทะเล' }, { to: 69, name: 'สุสานวาฬ' }], plants: [['kelp', 200], ['kelp', 330], ['weed1', 470], ['kelp', 700]], pads: [] },
  { id: 'ice', name: 'ทะเลหนาว', desc: 'ใต้แผ่นน้ำแข็งและแสงเหนือ', cost: 28000, ship: 'เรือตัดน้ำแข็ง', w: 980, h: 1060, ppm: 8.6, bed: 950, boat: 'boat3', bw: 210, boatY: -118, seatX: 124, seatY: 60, murk: .55, dark: '#061028', cold: true,
    tiers: [{ to: 32, name: 'ใต้น้ำแข็ง' }, { to: 70, name: 'ห้วงน้ำเย็น' }, { to: 109, name: 'วิหารน้ำแข็ง' }], plants: [], pads: [] },
  { id: 'deep', name: 'เขตใต้ทะเลลึก', desc: 'นครจมและสิ่งมีชีวิตเรืองแสง', cost: 85000, ship: 'เรือสำรวจ', w: 1100, h: 1260, ppm: 2.75, bed: 1155, boat: 'boat4', bw: 226, boatY: -128, seatX: 136, seatY: 68, murk: .78, dark: '#020412',
    tiers: [{ to: 125, name: 'เขตสนธยา' }, { to: 265, name: 'นครจม' }, { to: 415, name: 'ปล่องน้ำร้อน' }], plants: [], pads: [] },
  { id: 'trench', name: 'ร่องลึกมหาสมุทร', desc: 'บ้านของยักษ์และปลาตำนาน', cost: 240000, ship: 'เรือโบราณ', w: 1200, h: 1480, ppm: 1.24, bed: 1380, boat: 'boat5', bw: 250, boatY: -158, seatX: 150, seatY: 94, murk: .8, dark: '#04020e',
    tiers: [{ to: 340, name: 'ปากเหว' }, { to: 710, name: 'หน้าผาลาวา' }, { to: 1105, name: 'ประตูโบราณ' }], plants: [], pads: [] }
];
export const ALLZ = [...ZONES, XMAS_ZONE];                     // ด่านหลัก + ด่านอีเวนต์
export const ZONE = Object.fromEntries(ALLZ.map(z => [z.id, z]));
