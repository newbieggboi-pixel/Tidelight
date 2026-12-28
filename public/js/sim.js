// โหมดจำลองจับ Mythic (แอดมิน): เล่นบนสำเนาเซฟ ใช้ระบบตอด กัด สู้ ชุดเดียวกับเกมจริง
// ขณะเปิดอยู่ save.js ไม่บันทึกและไม่ส่งอะไรขึ้นเซิร์ฟเวอร์ จบแล้วสลับเซฟจริงตัวเดิมกลับมา
import { S, SIM, swap, clean, xpNeed, fishNow, weatherId } from './state.js'; import { F, maxM } from './fishing.js'; import { T } from './state.js';
import { FISH } from '../data/fish.js'; import { ZONE, ZONES } from '../data/zones.js'; import { RODS } from '../data/rods.js'; import { BAITS } from '../data/gear.js'; import { keeper, bottom } from '../data/hunt.js'; import { legends, blocked, flowers, treats } from '../data/legends.js';
const order = z => ZONES.findIndex(q => q.id === z);
export const list = [keeper, ...legends, ...FISH.filter(f => f.rarity === 'mythic')].sort((a, b) => order(a.zone) - order(b.zone));      // Mythic ใหม่ในข้อมูลปลาจะขึ้นเองที่นี่
export const deep = f => f === keeper ? bottom : f.legend ? f.depth : ZONE[f.zone].tiers[f.tier].to;                                    // สายต้องยาวอย่างน้อยเท่านี้จึงตกได้แน่
let real = null;
// หาวันเวลาที่ปลาตัวนี้ออกจริง แล้วหยุดเวลาไว้ตรงนั้น
function when(f) {
  const d0 = S.day, b0 = S.bait; if (f.legend) S.bait = treats[f.id][0]; const back = r => { S.bait = b0; return r; }; for (let d = d0; d < d0 + 400; d++) for (let m = 0; m < 1440; m += 30) { S.day = d; S.min = m; if (f === keeper ? m === 720 : f.legend ? !blocked(f, S, weatherId(f.zone) === 'storm') : fishNow(f)) return back(true); }
  S.day = d0; S.min = 720; return back(false);
}
export function begin(f, o) {
  real = S; const s = clean(structuredClone(S)); swap(s); SIM.on = true; SIM.f = f; SIM.o = o; SIM.log = SIM.log.slice(-40); SIM.from = SIM.log.length;
  s.zones = ZONES.slice(0, order(f.zone) + 1).map(z => z.id); s.zone = f.zone; s.rods = RODS.map(r => r.id); s.rod = o.rod; s.gear = { ...s.gear, reel: o.reel, line: o.line, sonar: Math.max(1, s.gear.sonar) };
  s.xp = 0; for (let l = 1; l < o.lv; l++) s.xp += xpNeed(l); if (!o.wear) s.wear = Object.fromEntries(Object.keys(s.wear).map(k => [k, ''])); s.seal = 0; s.esc = null; s.lamp = false; s.bm = {}; s.quests = []; s.rq = {}; fill(); s.bait = o.bait; when(f);
}
function fill() { S.box = []; for (const k in BAITS) if (k !== 'worm') S.baits[k] = 99; S.hunt = SIM.f === keeper ? 1 : 0; S.legends = { won: [], maps: 3, petals: Object.values(flowers) }; T.spots = []; T.boons = []; T.need = 0; T.ev = 1e9; }
export function arm() {                                       // เรียกทุกเฟรมตอนว่าง: เตรียมรอบต่อไปให้พร้อมเสมอ
  fill(); if (SIM.f.hunt) { S.depth = Math.min(deep(SIM.f), maxM()); if (SIM.f === keeper) F.ring = true; else F.tracking = true; }
}
export function entered() { arm(); if (!SIM.f.hunt) { const z = F.z.tiers; S.depth = Math.min((z[SIM.f.tier - 1].to + z[SIM.f.tier].to) / 2, maxM()); } }
export function end() { if (!SIM.on) return; F.ring = F.tracking = false; swap(real); real = null; SIM.on = false; }
