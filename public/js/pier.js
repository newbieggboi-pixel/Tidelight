// คนที่ท่าเรือ: เราเดินไปหน้าร้านก่อนเปิดหน้าต่าง และเพื่อนในห้องมายืนด้วย | เพื่อนส่งมาแค่ชื่อจุดที่ไป เครื่องเราคำนวณการเดินเอง (ประหยัดโควตา)
import { live } from './net.js'; 
// จุดยืน [x, y, หันหน้า] ในพิกัดภาพท่าเรือ | y 284 = ถนนแถวหลัง, 380 = ถนนแถวหน้า, มากกว่า 398 = บนสะพานไม้ | ย้ายระดับผ่านถนนกลางเท่านั้น
import {harbor} from './ports.js';
const original = { pier: [502, 444, 1], quest: [226, 380, -1], sell: [298, 380, 1], store: [444, 380, -1], shop: [296, 284, 1], museum: [502, 286, 1], bed: [678, 284, 1], merch: [512, 384, 1], sail: [556, 442, 1] };
export const SPOT={...original};
export function setPort(port){
 if(harbor.id===port.id)return;
 harbor.id=port.id;harbor.spots=port.spots;
 Object.assign(SPOT,original,port.spots);
 pals.clear();
}
export const PLACE = { quest: 'ที่กระดานเควส', sell: 'ที่ตลาดปลา', store: 'ที่ร้านรูบี้', shop: 'ที่ร้านอุปกรณ์', museum: 'ที่พิพิธภัณฑ์', bed: 'ที่ที่พัก', merch: 'คุยกับพ่อค้าลึกลับ', sail: 'กำลังลงเรือ' };
const OFF = [[34, -8], [-36, -4], [-66, -12]], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;      // ที่ว่างของเพื่อนคนที่ 1-3 ไม่ให้ยืนทับกัน
const body = (x, y, d = 1) => ({ x, y, d, u: 0, end: d, path: [], v: 0, run: 0, to: 'pier' });
export const me = body(...SPOT.pier); let cb = null; const pals = new Map();
function route(b, k, x, y, d) {                                                                          // ขึ้น-ลงสะพานต้องผ่านปลายสะพานด้านถนน
  const P = [], lv = q => q < 330 ? 0 : q < 398 ? 1 : 2; if (lv(b.y) !== lv(y)) { const mid = q => harbor.id==='pond'?Math.min(546, Math.max(458, q)):SPOT.pier[0], g0 = mid(Math.abs(b.x - 502) < 60 ? b.x : x), g1 = mid(x); P.push([g0, b.y], [g1, y]); } P.push([x, y]); let L = 0, px = b.x, py = b.y; for (const [a, c] of P) { L += Math.hypot(a - px, c - py); px = a; py = c; }
  b.to = k; b.end = d; b.path = L < 2 ? [] : P; b.v = L / Math.min(1.9, Math.max(.25, L / 165)); if (!b.path.length) b.d = d;
}
function move(b, dt) { let s = b.v * dt; b.run += s; while (b.path.length && s > 0) { const [x, y] = b.path[0], l = Math.hypot(x - b.x, y - b.y); if (Math.abs(x - b.x) > 1) b.d = x > b.x ? 1 : -1; b.u = Math.abs(y - b.y) > Math.abs(x - b.x) ? Math.sign(y - b.y) : 0; if (l <= s) { b.x = x; b.y = y; s -= l; b.path.shift(); } else { b.x += (x - b.x) / l * s; b.y += (y - b.y) / l * s; s = 0; } } if (!b.path.length) b.d = b.end; }
export const walking = () => me.path.length > 0;
export function skip() { if (!walking()) return; const p = me.path.at(-1); me.x = p[0]; me.y = p[1]; me.path = []; me.d = me.end; const f = cb; cb = null; f?.(); }
export function go(k, f) { if (walking() && me.to === k && cb) return skip(); cb = f || null; route(me, k, ...SPOT[k]); if (calm || !me.path.length) { if (me.path.length) skip(); else { const q = cb; cb = null; q?.(); } } }
export const place = k => { cb = null; me.path = []; [me.x, me.y, me.d] = SPOT[k]; me.to = k; };
export function tick(dt) {
  if (me.path.length) { move(me, dt); if (!me.path.length) { const f = cb; cb = null; f?.(); } }
  const L = live(); for (const i of pals.keys()) if (!L.some(p => p.i === i)) pals.delete(i);
  L.forEach((p, n) => { let b = pals.get(p.i); if (p.z || p.fresh) { if (b) b.sea = true; else if (p.z) pals.set(p.i, { ...body(...SPOT.sail), sea: true }); return; } if (!b) pals.set(p.i, b = body(120, 380)); const k = SPOT[p.p] ? p.p : 'pier'; if (b.sea) { [b.x, b.y] = SPOT.sail; b.sea = false; b.key = ''; } const key = k + n; if (b.key !== key) { b.key = key; const [x, y, d] = SPOT[k], [ox, oy] = OFF[n % 3]; route(b, k, y > 398 ? Math.min(566, x + ox) : x + (n % 2 ? -1 : 1) * 20 * (n + 1), y > 398 ? y + oy : y, k === 'pier' ? -1 : d); } move(b, dt); });
}
export const crowd = () => [{ b: me }, ...live().filter(p => pals.has(p.i) && !p.z && !p.fresh).map(p => ({ b: pals.get(p.i), p }))];
