// คนที่ท่าเรือ: เราเดินไปหน้าร้านก่อนเปิดหน้าต่าง และเพื่อนในห้องมายืนด้วย | เพื่อนส่งมาแค่ชื่อจุดที่ไป เครื่องเราคำนวณการเดินเอง (ประหยัดโควตา)
import { live } from './net.js'; import { merchant } from '../data/merchant.js';
// จุดยืน [x, y, หันหน้า] ในพิกัดภาพท่าเรือ | y 247 = ทางเดินหน้าร้าน, y มากกว่า 254 = บนสะพานไม้
export const SPOT = { pier: [380, 291, 1], quest: [138, 247, -1], sell: [206, 247, 1], shop: [256, 247, 1], museum: [541, 247, 1], bed: [655, 247, 1], merch: [374, 291, -1], sail: [448, 290, 1] };
export const PLACE = { quest: 'ที่กระดานเควส', sell: 'ที่ตลาดปลา', shop: 'ที่ร้านอุปกรณ์', museum: 'ที่พิพิธภัณฑ์', bed: 'ที่ที่พัก', merch: 'คุยกับพ่อค้าลึกลับ', sail: 'กำลังลงเรือ' };
const OFF = m => [[36, -6], [72, 2], m ? [54, -30] : [-44, -4]], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;      // ที่ว่างของเพื่อนคนที่ 1-3 ไม่ให้ยืนทับกัน
const body = (x, y, d = 1) => ({ x, y, d, end: d, path: [], v: 0, run: 0, to: 'pier' });
export const me = body(...SPOT.pier); let cb = null; const pals = new Map();
function route(b, k, x, y, d) {                                                                          // ขึ้น-ลงสะพานต้องผ่านปลายสะพานด้านถนน
  const P = [], up = q => q > 254; if (up(b.y) !== up(y)) { const gx = Math.min(446, Math.max(376, up(y) ? x : b.x)); P.push([gx, 255], [gx, 247]); if (up(y)) P.reverse(); } P.push([x, y]); let L = 0, px = b.x, py = b.y; for (const [a, c] of P) { L += Math.hypot(a - px, c - py); px = a; py = c; }
  b.to = k; b.end = d; b.path = L < 2 ? [] : P; b.v = L / Math.min(1.15, Math.max(.2, L / 190)); if (!b.path.length) b.d = d;
}
function move(b, dt) { let s = b.v * dt; b.run += s; while (b.path.length && s > 0) { const [x, y] = b.path[0], l = Math.hypot(x - b.x, y - b.y); if (Math.abs(x - b.x) > 1) b.d = x > b.x ? 1 : -1; if (l <= s) { b.x = x; b.y = y; s -= l; b.path.shift(); } else { b.x += (x - b.x) / l * s; b.y += (y - b.y) / l * s; s = 0; } } if (!b.path.length) b.d = b.end; }
export const walking = () => me.path.length > 0;
export function skip() { if (!walking()) return; const p = me.path.at(-1); me.x = p[0]; me.y = p[1]; me.path = []; me.d = me.end; const f = cb; cb = null; f?.(); }
export function go(k, f) { if (walking() && me.to === k && cb) return skip(); cb = f || null; route(me, k, ...SPOT[k]); if (calm || !me.path.length) { if (me.path.length) skip(); else { const q = cb; cb = null; q?.(); } } }
export const place = k => { cb = null; me.path = []; [me.x, me.y, me.d] = SPOT[k]; me.to = k; };
export function tick(dt) {
  if (me.path.length) { move(me, dt); if (!me.path.length) { const f = cb; cb = null; f?.(); } }
  const L = live(); for (const i of pals.keys()) if (!L.some(p => p.i === i)) pals.delete(i);
  L.forEach((p, n) => { let b = pals.get(p.i); if (p.z || p.fresh) { if (b) b.sea = true; else if (p.z) pals.set(p.i, { ...body(...SPOT.sail), sea: true }); return; } if (!b) pals.set(p.i, b = body(40, 247)); const k = SPOT[p.p] ? p.p : 'pier'; if (b.sea) { [b.x, b.y] = SPOT.sail; b.sea = false; b.key = ''; } const M = merchant().on, key = k + n + M; if (b.key !== key) { b.key = key; const [x, y, d] = SPOT[k], [ox, oy] = OFF(M)[n % 3]; route(b, k, Math.min(716, y > 254 ? Math.min(462, x + ox) : x + (n % 2 ? -1 : 1) * 20 * (n + 1)), y > 254 ? Math.max(260, y + oy) : y, k === 'pier' ? -1 : d); } move(b, dt); });
}
export const crowd = () => [{ b: me }, ...live().filter(p => pals.has(p.i) && !p.z && !p.fresh).map(p => ({ b: pals.get(p.i), p }))];
