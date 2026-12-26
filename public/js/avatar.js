// ตัวละครหัวโตหันหน้าตรง: ซ้อนชิ้นส่วนจาก av2.bin ทีละพิกเซล เก็บผลไว้ใช้ซ้ำ | ท่า 0 ถือเบ็ด 1 หมุนรอก 2 เงื้อ 3 ดีใจ 4 ยืน 5 เดิน (ท่าละ 4 เฟรม)
// อัลฟาในแผ่นชิ้นส่วน: 255 สีตายตัว, 254 สีหลัก (ย้อมได้), 253 ผิว | เท้าอยู่แถว 86 กลางตัวอยู่ x 31.5
import { img, meta, px } from './assets.js'; import { SKIN, HUE, EYE } from '../data/style.js';
const PW = 48, PH = 52, COL = 12, OUT = [26, 16, 51], AT = { hair: 0, hat: 24, acc: 32, eye: 40, top: 48, bot: 64, full: 80, bag: 88, rare: 96 }; export const CW = 64, CH = 92, FW = 96, FH = 100;
const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16)], lum = (r, g, b) => r * .3 + g * .59 + b * .11, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const HEAD = [[8, 17], [6, 19], [5, 20], [4, 21], [4, 21], [3, 22], [3, 22], [3, 22], [1, 24], [0, 25], [0, 25], [0, 25], [0, 25], [0, 25], [1, 24], [3, 22], [3, 22], [4, 21], [5, 20], [7, 18]];
const SH = [['fbbf2c', 'e8941a', 'ffe07a', 2], ['c8383e', '8f2434', 'f4f0e8', 1], ['d79a4e', '8a5a2c', 'f2c987', 0], ['8a5238', '5c3226', 'b97a50', 2], ['7a4ab8', '4f2c86', 'f4f0e8', 1], ['33477e', '1f2a54', 'f4f0e8', 0], ['6cc04a', '3a7a3c', 'a8e47c', 3], ['f08aa6', 'b84f74', 'ffd0dc', 0]].map(([b, d, l, t]) => [rgb(b), rgb(d), rgb(l), t]);
const TS = [1, 1, 1, 1, 1, 1, 0, 2, 2, 2, 2, 0, 2, 2, 2, 2], FS = [0, 1, 2, 1, 0, 0, 2, 0, 2, 2];                      // แขนเสื้อ: 0 กุด 1 สั้น 2 ยาว
const parts = new Map(); function part(k, color) {                                                                  // หยิบ 1 ชิ้น พร้อมย้อมสีหลักถ้าเลือก
  const key = k + '.' + color; let o = parts.get(key); if (o) return o; const A = px.av2, X = k % COL * PW, Y = Math.floor(k / COL) * PH, d = new Uint8ClampedArray(PW * PH * 4); for (let y = 0; y < PH; y++) d.set(A.data.subarray(((Y + y) * A.width + X) * 4, ((Y + y) * A.width + X + PW) * 4), y * PW * 4);
  if (color) { const L = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 254) L.push(lum(d[i], d[i + 1], d[i + 2])); if (L.length) { L.sort((a, b) => a - b); const lo = L[L.length * .08 | 0], hi = L[L.length * .94 | 0], R = HUE[color - 1].c.map(rgb); for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 254) { const t = Math.max(0, Math.min(1, (lum(d[i], d[i + 1], d[i + 2]) - lo) / (hi - lo + 1e-6))) * 3, n = Math.min(2, t | 0), q = mix(R[n], R[n + 1], t - n); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } } }
  if (parts.size > 260) parts.clear(); parts.set(key, d); return d;
}
function draw(l, pose, f, hat) {
  const [sk, fc, ec, hr, hc, tp, tc, bt, bc, fl, flc, sh, bg, ht, ac, gl] = l, o = new Uint8ClampedArray(CW * CH * 4), s = SKIN[sk].c.map(rgb), fish = pose < 3, joy = pose === 3, walk = pose === 5, dy = walk ? -(f % 2) : f > 1 ? 1 : 0, look = walk || fish ? 2 : 0;
  const P = (x, y, c) => { if (x < 0 || y < 0 || x >= CW || y >= CH) return; const i = (y * CW + x) * 4; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; }, box = (a, b, c, d, q) => { for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) P(x, y, q); };
  const put = (d, x0, y0, skip) => { for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const i = (y * PW + x) * 4, a = d[i + 3]; if (!a) continue; if (skip) { const v = skip(x, y); if (v === 1) continue; if (v === 2) { P(x + x0, y + y0, OUT); continue; } } P(x + x0, y + y0, a === 253 ? s[2] : [d[i], d[i + 1], d[i + 2]]); } };
  const cap = (x0, y0, x1, y1, r, c, c2, cut) => { const dx = x1 - x0, dY = y1 - y0, q = dx * dx + dY * dY + 1e-9, S = []; for (let y = Math.floor(Math.min(y0, y1) - r - 2); y <= Math.max(y0, y1) + r + 2; y++) for (let x = Math.floor(Math.min(x0, x1) - r - 2); x <= Math.max(x0, x1) + r + 2; x++) { const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dY) / q)), e = Math.hypot(x - x0 - t * dx, y - y0 - t * dY); if (e <= r) S.push([x, y, t, x - x0 - t * dx]); else if (e <= r + 1) P(x, y, OUT); } for (const [x, y, t, w] of S) { const C = cut && t < cut[0] ? cut[1] : [c, c2]; P(x, y, cut && Math.abs(t - cut[0]) < .07 ? OUT : w > r - 1.2 ? C[1] : C[0]); } };
  // ขาและรองเท้า (เดิน = ยกเท้าสลับข้าง)
  const up = [walk && f === 1 ? 3 : 0, walk && f === 3 ? 3 : 0]; [24, 33].forEach((x, i) => { box(x, 68, x + 6, 80 - up[i], OUT); box(x + 1, 68, x + 5, 80 - up[i], s[2]); box(i ? x + 5 : x + 1, 68, i ? x + 5 : x + 1, 80 - up[i], s[1]); });
  [21, 33].forEach((X0, i) => { const [b, d, li, t] = SH[sh], T = [4, 2, 0, 4][t], y0 = 77 - up[i], X = q => X0 + (i ? 9 - q : q), lf = y => t === 3 ? (y < 6 ? 2 : -2) : y < 4 ? 2 : y === 4 ? 1 : 0; for (let y = T; y < 9; y++) for (let q = lf(y); q <= 9; q++) P(X(q), y0 + y, q === lf(y) || q === 9 || y === T || y === 8 || q < lf(y - 1) ? OUT : y >= 7 && t === 1 || y === T + 1 && t === 2 || y === 5 && q === 3 && t === 2 ? li : q >= 8 || y === 7 && t !== 1 ? d : b);
    if (t === 1) for (const q of [[3, 5], [5, 5], [4, 4]]) P(X(q[0]), y0 + q[1], li); if (t === 3) for (const q of [0, 3]) { P(X(q), y0 + 6, d); P(X(q), y0 + 7, d); } if (sh === 2) for (const q of [2, 4, 6]) P(X(q), y0 + 6, d); if (sh === 4) { P(X(6), y0 + 4, [255, 208, 74]); P(X(6), y0 + 5, [255, 208, 74]); } });
  // ตัว แขน เสื้อผ้า
  const Y = dy, slv = fl ? FS[fl - 1] : TS[tp], q = slv === 2 ? 1.6 : 0, ys = slv ? 58 : 54, cl = fl ? part(fl > 8 ? AT.rare + fl - 9 : AT.full + fl - 1, fl > 8 ? 0 : flc) : part(AT.top + tp, tc);
  if (!joy) cap(22.3 + q, ys + Y, 20.6 + q, 64.5 + Y, 2.3, s[2], s[1]); if (!joy && !fish) cap(40.7 - q, ys + Y, 42.4 - q, 64.5 + Y, 2.3, s[2], s[1]);
  box(24, 50 + Y, 39, 68, OUT); box(25, 51 + Y, 38, 67, s[2]); box(28, 47 + Y, 35, 52 + Y, OUT); box(29, 47 + Y, 34, 53 + Y, s[1]);
  const wide = fl ? 17 : 30, skip = fish || joy ? (x, y) => { if (y > wide || !slv) return 0; if (x > 32) return x === 33 ? 2 : 1; if (joy && x < 15) return x === 14 ? 2 : 1; return 0; } : null; if (!fl) put(part(AT.bot + bt, bc), 8, 61 + (Y > 0 ? 0 : Y)); put(cl, 8, 48 + Y, skip);
  if (bg) { for (let i = 0; i < 15; i++) for (const k of [-1, 2, 0, 1]) P(39 - i + k, 52 + i + Y, k === 0 || k === 1 ? [138, 74, 48] : OUT); put(part(AT.bag + bg - 1, 0), -1, 62 + Y); }
  // หัว
  const hx = 19, hy = 29 + Y; HEAD.forEach(([a, b], i) => { const u = HEAD[i - 1] || [99, -1], n = HEAD[i + 1] || [99, -1]; for (let x = a; x <= b; x++) P(hx + x, hy + i, x === a || x === b || x < u[0] || x > u[1] || x < n[0] || x > n[1] ? OUT : s[2]); }); for (const [a, b] of [[2, 10], [2, 11], [3, 11], [3, 12], [23, 10], [23, 11], [22, 11], [22, 12]]) P(hx + a, hy + b, s[1]);
  face(fc, ec, hx + look, hy, pose === 3 ? 2 : -1, f === 3 && !walk && pose !== 1);
  function face(k, e, x, y, force, blink) {
    const ck = mix(s[2], [244, 110, 104], .55), I_ = e ? rgb(EYE[e].c[0]) : OUT, B = (a, b, c, d, q_) => box(x + a, y + b, x + c, y + d, q_), D = (L, q_ = OUT) => L.forEach(([a, b]) => P(x + a, y + b, q_)), M = [150, 40, 52], T = [232, 92, 92]; if (force >= 0) k = force; B(5, 14, 7, 15, ck); B(18, 14, 20, 15, ck);
    const std = () => { if (blink) return D([[7, 12], [8, 13], [9, 13], [10, 12], [15, 12], [16, 13], [17, 13], [18, 12]]); for (const a of [8, 16]) { B(a, 10, a + 1, 13, OUT); if (e) B(a, 12, a + 1, 13, I_); } };
    if (k === 0) std(); if (k === 1) { std(); D([[5, 13], [7, 13], [6, 15], [18, 13], [20, 13], [19, 15]], mix(s[1], [180, 70, 50], .5)); D([[11, 15], [12, 16], [13, 16], [14, 15]]); }
    if (k === 2) { D([[7, 12], [8, 11], [9, 11], [10, 12], [15, 12], [16, 11], [17, 11], [18, 12]]); B(11, 14, 14, 16, M); B(12, 16, 13, 16, T); D([[11, 14], [14, 14]]); }
    if (k === 3) { std(); D([[6, 8], [7, 8], [8, 9], [9, 9], [16, 9], [17, 9], [18, 8], [19, 8]]); D([[11, 16], [12, 16], [13, 16]]); }
    if (k === 4) { B(7, 12, 10, 12, OUT); B(15, 12, 18, 12, OUT); D([[12, 15], [13, 15], [12, 16], [13, 16]], M); if (f > 1) { D([[21, 14], [22, 13], [23, 14], [22, 15]], [190, 226, 240]); P(x + 22, y + 14, [255, 255, 255]); } }
    if (k === 5) { for (const a of [7, 16]) { B(a, 10, a + 2, 13, OUT); P(x + a + 1, y + 11, [255, 255, 255]); if (e) P(x + a + 1, y + 12, I_); } B(12, 15, 13, 17, M); }
    if (k === 6) { if (blink) std(); else for (const a of [7, 15]) { B(a, 9, a + 3, 13, OUT); if (e) B(a + 1, 11, a + 2, 13, I_); D([[a + 1, 10], [a + 2, 10], [a + 1, 11], [a + 3, 12]], [255, 255, 255]); } D([[10, 15], [11, 16], [12, 15], [13, 15], [14, 16], [15, 15]]); }
    if (k === 7) { D([[7, 10], [8, 11], [9, 12], [8, 13], [7, 14], [18, 10], [17, 11], [16, 12], [17, 13], [18, 14]]); B(11, 14, 14, 17, M); B(12, 16, 13, 17, T); }
    if (k === 8) { std(); D([[7, 8], [8, 7], [9, 7], [16, 7], [17, 7], [18, 8]]); for (const a of [4, 6, 19, 21]) B(a, 14, a, 15, [214, 70, 76]); D([[11, 16], [12, 15], [13, 15], [14, 16]]); }
  }
  if (hr < 24) put(part(AT.hair + hr, hc), 8, 10 + Y); if (gl) put(part(AT.eye + gl - 1, 0), 8 + (look ? 1 : 0), 10 + Y); if (ac) put(part(AT.acc + ac - 1, 0), 8, 10 + Y); if (ht > 1) put(part(AT.hat + ht - 2, 0), 8, 10 + Y);
  // แขนที่จับเบ็ด / ชูมือ อยู่หน้าเสื้อ สีแขนเสื้อหยิบจากตัวเสื้อจริง
  if (fish || joy) {
    let A = []; if (slv) { for (let y = 5; y < 13; y++) for (let x = 33; x < 38; x++) { const i = (y * PW + x) * 4; if (cl[i + 3] && lum(cl[i], cl[i + 1], cl[i + 2]) > 46) A.push([cl[i], cl[i + 1], cl[i + 2]]); } A.sort((a, b) => lum(...a) - lum(...b)); } const c1 = A[A.length * .6 | 0] || s[2], cut = slv ? [slv === 2 ? .8 : .42, [c1, A[A.length * .2 | 0] || c1]] : null;
    if (fish) { const j = pose === 1 ? [0, 1, 0, -1][f] : 0; if (pose === 1) cap(28, 62 + Y, 38, 64 + j, 1.7, s[2], s[1], cut); cap(40, 56 + Y, 45.6, 62, 2.2, s[2], s[1], cut); } else { const j = f % 2; cap(22, 57 + Y, 14.5, 45 + j, 2.3, s[2], s[1], cut); cap(41, 57 + Y, 48.5, 45 + j, 2.3, s[2], s[1], cut); }
  }
  return new ImageData(o, CW, CH);
}
const cache = new Map(), keep = (k, f) => { let c = cache.get(k); if (!c) { c = f(); cache.set(k, c); if (cache.size > 160) cache.delete(cache.keys().next().value); } return c; };
export const cell = (l, pose, f) => keep(l.join() + '.' + pose + f, () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; c.getContext('2d').putImageData(draw(l, pose, f), 0, 0); return c; });
const deco = (sheet, id) => { const d = meta.deco[sheet], i = d.ids.indexOf(id); return i < 0 ? null : [img[sheet], i * d.w, 0, d.w, d.h]; };
// ตัวเต็มพร้อมของแต่งสเตตัส 96x100: กลางตัว x 47.5 เท้าแถว 92
const full = document.createElement('canvas'), fx = full.getContext('2d'); full.width = FW; full.height = FH;
export function figure(l, w, pose, f) { fx.clearRect(0, 0, FW, FH); const y = pose === 5 ? -(f % 2) : f > 1 ? 1 : 0; let p = deco('backs', w.back); if (p) fx.drawImage(...p, 0, 24 + y, 96, 80); fx.drawImage(cell(l, pose, f), 16, 6); if (l[13] === 0 && (p = deco('hats', w.hat))) fx.drawImage(...p, 24, 4 + y, 48, 64); return full; }
export const CROP = { all: [6, 0, 52, 88], cast: [10, 10, 44, 77], top: [14, 49, 36, 25], bot: [16, 57, 32, 30], full: [12, 49, 40, 38], foot: [16, 66, 32, 21], bag: [2, 46, 46, 40], head: [11, 5, 42, 46] };      // กรอบภาพตัวเลือก [x, y, กว้าง, สูง] ในช่องคน
export function one(l, cv, pose = 4, w = {}, crop = 'all') { const [x, y, W, H] = CROP[crop]; cv.width = W; cv.height = H; cv.getContext('2d').drawImage(figure(l, w, pose, 0), -16 - x, -6 - y); }
export const headOnly = (l, cv, w) => one(l, cv, 4, w, 'head');
