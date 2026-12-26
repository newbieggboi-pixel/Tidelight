// ฤดู สภาพอากาศ และเหตุการณ์พิเศษ ทุกอย่างคำนวณจาก "วัน" จึงพยากรณ์ล่วงหน้าได้ตรงเสมอ
export const SEASON_LEN = 7;
export const SEASONS = [
  { id: 'spring', name: 'ใบไม้ผลิ', mote: 'petal', tint: '#ffb7d5', a: .1 }, { id: 'summer', name: 'ฤดูร้อน', mote: null, tint: '#ffe58a', a: .06 },
  { id: 'autumn', name: 'ใบไม้ร่วง', mote: 'leaf', tint: '#e8762a', a: .24 }, { id: 'winter', name: 'ฤดูหนาว', mote: 'snow', tint: '#e8f6ff', a: .34 }
];
export const WEATHER = {
  clear: { name: 'ฟ้าใส', eff: '' }, cloud: { name: 'เมฆมาก', eff: 'ปลาออกจากที่ซ่อนง่ายขึ้นเล็กน้อย', notice: 1.08 }, rain: { name: 'ฝนตก', eff: 'ปลาสนใจเหยื่อไวขึ้น 25%', notice: 1.25 },
  storm: { name: 'พายุ', eff: 'ปลาแรงขึ้น 12% แต่ปลาหายากโผล่บ่อยขึ้น 40%', pull: 1.12, rare: 1.4 }, fog: { name: 'หมอกลง', eff: 'ปลาหายากโผล่บ่อยขึ้น 20%', rare: 1.2 }, snow: { name: 'หิมะตก', eff: 'ปลาใหญ่กว่าปกติเล็กน้อย', size: 1.08 }
};
const ODDS = { spring: 'clear3 cloud2 rain3 storm1 fog1', summer: 'clear5 cloud2 rain1 storm2', autumn: 'clear2 cloud3 rain2 storm1 fog3', winter: 'clear2 cloud2 snow5 fog1' };
export const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const seasonOf = day => SEASONS[Math.floor((day - 1) / SEASON_LEN) % 4];
export const seasonDay = day => (day - 1) % SEASON_LEN + 1;
export function weatherOf(day, half, cold) { if (day === 1 && !cold) return 'clear'; const o = ODDS[cold ? 'winter' : seasonOf(day).id].split(' ').map(s => [s.slice(0, -1), +s.slice(-1)]); let r = rnd(day * 2 + half + (cold ? 777 : 0)) * o.reduce((a, b) => a + b[1], 0); for (const [k, w] of o) if ((r -= w) < 0) return k; return 'clear'; }
// on(day) = วันนี้มีไหม, from-to = นาทีของวัน (ข้ามเที่ยงคืนได้), zones = โซนที่เกิด (null = ทุกโซน)
const SEAZ = ['reef', 'sea', 'ice', 'deep', 'trench'], ALL = ['pond', ...SEAZ];
export const EVENTS = [
  { id: 'meteor', icon: 'meteor', name: 'ฝนดาวตก', from: 1200, to: 180, zones: () => ['reef', 'trench'], on: d => d % 3 === 0, desc: 'วาฬดาวตกโผล่ที่แนวปะการัง และบางสิ่งรออยู่ก้นร่องลึก' },
  { id: 'fullmoon', icon: 'fullmoon', name: 'จันทร์เต็มดวง', from: 1140, to: 300, zones: () => null, on: d => d % 7 === 0, night: 1.5, desc: 'ปลากลางคืนหายากออกมาบ่อยขึ้น 50%' },
  { id: 'migrate', icon: 'migrate', name: 'ฝูงปลาอพยพ', from: 360, to: 1080, zones: d => [ALL[Math.floor(rnd(d * 5.3) * 6)], 'sea'], on: d => rnd(d * 3.7) < .3, school: 2, desc: 'ฝูงปลาใหญ่ผ่านทาง ปลาหนาแน่นเป็นเท่าตัว' },
  { id: 'biolum', icon: 'biolum', name: 'น้ำทะเลเรืองแสง', from: 1200, to: 240, zones: () => SEAZ, on: d => rnd(d * 9.1 + 4) < (seasonOf(d).id === 'summer' ? .5 : .26), glow: 1.9, desc: 'ปลาเรืองแสงโผล่บ่อยขึ้นเกือบเท่าตัว' },
  { id: 'eclipse', icon: 'eclipse', name: 'สุริยุปราคา', from: 540, to: 960, zones: () => null, on: d => d % 10 === 0, rare: 1.7, desc: 'กลางวันมืดชั่วครู่ ปลาตำนานตื่นขึ้น' },
  { id: 'aurora', icon: 'aurora', name: 'แสงเหนือ', from: 1140, to: 300, zones: () => ['ice'], on: d => seasonOf(d).id === 'winter' || d % 4 === 2, desc: 'กระเบนแสงเหนือร่อนใต้แผ่นน้ำแข็ง' },
  { id: 'festival', icon: 'festival', name: 'เทศกาลตกปลา', from: 0, to: 1440, zones: () => null, on: d => seasonDay(d) === 6, sell: 1.3, rare: 1.2, desc: 'ตลาดรับซื้อปลาทุกชนิดแพงขึ้น 30%' }
];
export const EV = Object.fromEntries(EVENTS.map(e => [e.id, e]));
export function activeEvents(day, min, zone) { return EVENTS.filter(e => { const wrap = e.to < e.from, d = wrap && min < e.to ? day - 1 : day; if (d < 1 || !e.on(d)) return false; const z = e.zones(d); if (zone && z && !z.includes(zone)) return false; return wrap ? min >= e.from || min < e.to : min >= e.from && min < e.to; }); }
export const eventsOn = day => EVENTS.filter(e => e.on(day));
