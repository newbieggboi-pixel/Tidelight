import {rig,captain} from './tailor.js';
import {sprite} from './winterArt.js';
// ตัวละครหัวโตหันหน้าตรง: ซ้อนชิ้นส่วนจาก av2.bin ทีละพิกเซล เก็บผลไว้ใช้ซ้ำ | ท่า 0 ถือเบ็ด 1 หมุนรอก 2 เงื้อ 3 ดีใจ 4 ยืน (ท่าละ 4 เฟรม) | เดิน 8 เฟรม: 5 หันข้าง 6 หันหลัง 7 หันหน้า
// อัลฟาในแผ่นชิ้นส่วน: 255 สีตายตัว, 254 สีหลัก (ย้อมได้), 253 ผิว | เท้าอยู่แถว 86 กลางตัวอยู่ x 31.5
import { img, meta, px } from './assets.js'; import { SKIN, HUE, EYE } from '../data/style.js';
const PW = 48, PH = 52, COL = 12, OUT = [26, 16, 51], AT = { hair: 0, hat: 24, acc: 32, eye: 40, top: 48, bot: 64, full: 80, bag: 88, rare: 96 }; export const CW = 64, CH = 92, FW = 96, FH = 100;
const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16)], lum = (r, g, b) => r * .3 + g * .59 + b * .11, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// Broad temples, short chin and a two-pixel ear on each side.
const HEAD = [8,6,4,3,2,2,1,1,1,1,0,0,0,0,1,2,3,4,5,7].map(m=>[m,25-m]);
const SH = [['fbbf2c', 'e8941a', 'ffe07a', 2], ['c8383e', '8f2434', 'f4f0e8', 1], ['d79a4e', '8a5a2c', 'f2c987', 0], ['8a5238', '5c3226', 'b97a50', 2], ['7a4ab8', '4f2c86', 'f4f0e8', 1], ['33477e', '1f2a54', 'f4f0e8', 0], ['6cc04a', '3a7a3c', 'a8e47c', 3], ['f08aa6', 'b84f74', 'ffd0dc', 0]].map(([b, d, l, t]) => [rgb(b), rgb(d), rgb(l), t]);
const TS = [1, 1, 1, 1, 1, 1, 0, 2, 2, 2, 2, 0, 2, 2, 2, 2], FS = [0, 1, 2, 1, 0, 0, 2, 0, 2, 2];                      // แขนเสื้อ: 0 กุด 1 สั้น 2 ยาว
const OPEN = ['antler', 'mudcrown', 'coralcrown', 'infernal', 'laurel', 'halo'], SPLIT = [1, 2, 3, 6, 10], TEE = [1, 6], KEEP = [1, 2, 5];                       // หมวกที่เปิดกลางหัว / ชุดเต็มที่เป็นขากางเกง / ชุดที่ใส่เสื้อครีมข้างใน / เสื้อที่ด้านหลังมีลายเหมือนด้านหน้า
const at = (d, x, y) => (y * PW + x) * 4, dark = (d, i) => lum(d[i], d[i + 1], d[i + 2]) < 34;
const parts = new Map(); function part(k, color, back) {                                                            // หยิบ 1 ชิ้น พร้อมย้อมสีหลักถ้าเลือก
  const key = k + '.' + color + (back || ''); let o = parts.get(key); if (o) return o; const A = px.av2, X = k % COL * PW, Y = Math.floor(k / COL) * PH, d = new Uint8ClampedArray(PW * PH * 4); for (let y = 0; y < PH; y++) d.set(A.data.subarray(((Y + y) * A.width + X) * 4, ((Y + y) * A.width + X + PW) * 4), y * PW * 4);
  if (color) { const L = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 254) L.push(lum(d[i], d[i + 1], d[i + 2])); if (L.length) { L.sort((a, b) => a - b); const mid = L[L.length >> 1], R = HUE[color - 1].c.map(rgb); for (let i = 0; i < d.length; i += 4) if (d[i + 3] === 254) { const v = lum(d[i], d[i + 1], d[i + 2]) - mid, t = Math.max(.45, Math.min(2.9, 1.9 + v / (v < 0 ? 34 : 42))), n = Math.min(2, t | 0), q = mix(R[n], R[n + 1], t - n); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; } } }    // สีที่กินพื้นที่มากสุด = สีที่เลือกพอดี เงาและแสงไล่จากตรงนั้น
  if (back) (k < 24 ? hairBack : k < 32 ? hatBack : clothBack)(d, k); if (parts.size > 320) parts.clear(); parts.set(key, d); return d;
}
const tone = (d, f = () => true) => { const L = []; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && !dark(d, i) && f(d, i)) L.push([d[i], d[i + 1], d[i + 2]]); L.sort((a, b) => lum(...a) - lum(...b)); const n = L.length; return n ? [L[n * .18 | 0], L[n * .5 | 0], L[n * .88 | 0]] : null; }, is254 = (d, i) => d[i + 3] === 254;
const flip = d => { for (let y = 0; y < PH; y++) for (let x = 0; x < PW / 2; x++) { const a = at(d, x, y), b = at(d, PW - 1 - x, y); for (let k = 0; k < 4; k++) { const v = d[a + k]; d[a + k] = d[b + k]; d[b + k] = v; } } };
function hairBack(d, k) {                                                                                           // ด้านหลังหัว: ถมช่องหน้าเป็นผม มีลอนเส้นผมลงมา
  flip(d); const [lo, md, hi] = tone(d, is254) || tone(d), set = (x, y, c) => { const i = at(d, x, y); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }, long = [8, 9, 14, 16, 17, 18, 20, 21].includes(k); let end = 35; if (long) for (let y = 36; y < PH; y++) for (const x of [9, 11, 13, 15]) if (d[at(d, x, y) + 3]) end = y;
  for (let y = 14; y <= end; y++) { const hd = HEAD[Math.min(19, y - 19)], l = y < 19 ? 14 : y <= 35 ? 11 + Math.max(2, hd[0]) : 13, r = y < 19 ? 33 : y <= 35 ? 11 + Math.min(23, hd[1]) : 34; for (let x = l; x <= r; x++) { const wasOut = !d[at(d, x, y) + 3]; if (y < 21 && !wasOut) continue; if (y < 19) { if (d[at(d, x, y - 1) + 3] === 0) continue; } const e = y === end || y === end - 1 && (x * 5 + k) % 7 < 2; set(x, y, e || (y > 22 && (x === l || x === r) && wasOut) ? OUT : (x + (y >> 3) + k) % 5 === 0 && (x * 7 + (y >> 2) * 5 + k) % 4 < 2 ? mix(md, lo, .55) : y > end - 5 ? mix(md, lo, .6) : y < 24 && x % 3 ? mix(md, hi, .35) : md); } }
}
function hatBack(d, k) { flip(d); if (k !== 28) return; const [lo, md] = tone(d); for (let y = 6; y < 44; y++) { let a = -1, b = -1; for (let x = 0; x < PW; x++) if (d[at(d, x, y) + 3]) { if (a < 0) a = x; b = x; } for (let x = a + 1; a >= 0 && x < b; x++) { const i = at(d, x, y); if (!d[i + 3] || y > 22 && dark(d, i)) { const c = y > 40 ? OUT : x > 30 ? lo : md; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } } } }
function clothBack(d, k) {                                                                                          // ด้านหลังเสื้อ: กลับด้าน แล้วลบกระดุม ซิป ลายหน้าอก
  flip(d); const f = k >= 80, n = f ? k < 88 ? k - 79 : k - 87 : k - 48; if (k >= 64 && k < 80 || f && n === 5 || !f && KEEP.includes(n)) return; const [lo, md] = f && n === 9 ? [[12, 34, 50], [18, 54, 72]] : f && n === 10 ? [[128, 20, 42], [200, 44, 62]] : tone(d, is254) || tone(d), sea = n === 4; let bot = 0; for (let y = 0; y < PH; y++) if (d[at(d, 20, y) + 3]) bot = y; const wide = f && (n === 7 || n === 9), end = f ? wide ? bot - 3 : 17 : bot - 2;
  for (let y = 2; y <= end; y++) for (let x = wide && y > 14 ? 14 : 16; x <= (wide && y > 14 ? 33 : 31); x++) { const i = at(d, x, y), o = d[i + 3] && dark(d, i); if (o && (x < 18 || x > 29)) continue; if (!d[i + 3] && (y > 4 || x < 18 || x > 29)) continue; const c = sea && y < 8 ? (y === 6 ? [240, 240, 250] : [54, 66, 138]) : x > 29 || y === end || y === 2 ? mix(md, lo, .7) : md; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
}
export const bob = (pose, f) => pose > 4 ? [0, -1, -2, -1][f % 4] : f > 1 ? 1 : 0;
// Objects in av2 include the inside of the garment for inventory icons.
// Front seams in local sprite coordinates. Preserve the star sewn to the straw brim.
const gearStyle = {straw:2, beanie:4, captain:5};
const rise = [0,0,0,1,3,1,4,1,3,3];
const gearLift = {santa:4, icehelm:3, snowking:1, squidhat:2, infernal:5, mudcrown:3};
function rearBrim(style,x,y) {
  const r = Math.abs(x - 23.5);
  switch(style) {
    case 2: return !(x >= 28 && x <= 33 && y <= 28) && y > (r < 10 ? 20 : r < 13 ? 21 : 22);
    case 3: return y > (r < 6 ? 21 : r < 10 ? 22 : 23);
    case 4: return y > (r < 9 ? 25 : 26);
    case 5: return y > (r < 7 ? 23 : 24);
    case 7: return y > (x < 15 ? 23 : x < 26 ? 22 : x < 28 ? 23 : x < 32 ? 24 : 26);
    case 9: return y > (x < 15 ? 27 : x < 23 ? 26 : x < 28 ? 27 : 29);
    default: return false;
  }
}
// Depth of the inner collar, measured from the shoulder anchor at row 48.
const tops = [5,4,5,4,5,5,6,5,6,5,6,5,5,5,4,5];
const suits = [0,5,5,4,5,5,6,5,5,5,5];
// Match the native part grid so seasonal pieces follow the same movement and occlusion.
function seasonal(id,w,h){
 return keep('winter.'+id+'.'+w+'.'+h,()=>{
  const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;
  const ctx=cv.getContext('2d');
  ctx.imageSmoothingQuality='low';ctx.drawImage(sprite(id),0,0,w,h);
  const a=ctx.getImageData(0,0,PW,PH).data;
  for(let i=3;i<a.length;i+=4)a[i]=a[i]>=116?255:0;
  return a;
 });
}
function draw(l, pose, f, hat, winter) {
  const {coat,bob:wig,cap:santa}=winter;
  const [sk, fc, ec, hr, hc, tp, tc, bt, bc, fl, flc, sh, bg, ht, , gl] = l, s = SKIN[sk].c.map(rgb), fish = pose < 3, joy = pose === 3, walk = pose > 4, side = pose === 5, bk = pose === 6, B_ = bk ? 'b' : '', ph = f / 8 * Math.PI * 2, sn = walk ? Math.sin(ph) : 0, cs = walk ? Math.cos(ph) : 0, Y = bob(pose, f), tr = side ? 3 : fish ? 2 : 0; let o = new Uint8ClampedArray(CW * CH * 4); const body = o, anchors=rig(pose,Y,cs);
  const P = (x, y, c) => { x |= 0; if (x < 0 || y < 0 || x >= CW || y >= CH) return; const i = (y * CW + x) * 4; o[i] = c[0]; o[i + 1] = c[1]; o[i + 2] = c[2]; o[i + 3] = 255; }, box = (a, b, c, d, q) => { for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) P(x, y, q); };
  const put = (d, x0, y0, skip, mv) => { for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const i = (y * PW + x) * 4, a = d[i + 3]; if (!a) continue; let X = x + x0, Q = y + y0; if (skip) { const v = skip(x, y); if (v === 1) continue; if (v === 2) { P(X, Q, OUT); continue; } } if (mv) { const m = mv(x, y); X += m[0]; Q += m[1]; } P(X, Q, a === 253 ? s[2] : [d[i], d[i + 1], d[i + 2]]); } };
  const cap = (x0, y0, x1, y1, r, c, c2, cut) => { const dx = x1 - x0, dY = y1 - y0, q = dx * dx + dY * dY + 1e-9, S = []; for (let y = Math.floor(Math.min(y0, y1) - r - 2); y <= Math.max(y0, y1) + r + 2; y++) for (let x = Math.floor(Math.min(x0, x1) - r - 2); x <= Math.max(x0, x1) + r + 2; x++) { const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dY) / q)), e = Math.hypot(x - x0 - t * dx, y - y0 - t * dY); if (e <= r) S.push([x, y, t, x - x0 - t * dx]); else if (e <= r + 1) P(x, y, OUT); } for (const [x, y, t, w] of S) { const C = cut && t < cut[0] ? cut[1] : [c, c2]; P(x, y, cut && Math.abs(t - cut[0]) < .07 ? OUT : w > r - 1.2 ? C[1] : C[0]); } };
  // ขา: ข้างละ [กลางขา, ก้าวไปหน้า-หลัง, ยกเท้า] | หันข้างก้าวสลับหน้าหลัง หันหน้า-หลังยกเท้าสลับ
  const leg = [0, 1].map(i => { const p = ph + i * Math.PI; return side ? [i ? 33 : 30, Math.round(6.5 * Math.cos(p)), Math.round(Math.max(0, -Math.sin(p)) * 4)] : [i ? 36 : 27, 0, walk ? Math.round(Math.max(0, Math.sin(p)) * 4) : 0]; }), order = side ? [1, 0] : [0, 1];
  const limb = i => { const [cx, fx, up] = leg[i], h = 80 - up, far = side && i === 1, c = coat ? [45,29,58] : far ? s[1] : s[2]; for (const pass of [0, 1]) for (let y = 66; y <= h; y++) { const x = cx + Math.round(fx * Math.min(1, (y - 66) / (h - 68))); if (!pass) box(x - 3, y, x + 3, y, OUT); else { box(x - 2, y, x + 2, y, c); P(x + (i || side ? 2 : -2), y, coat ? OUT : s[1]); } } };
  const shoe = i => { const [cx, fx, up] = leg[i], R = side || i, X0 = cx + fx - (R ? 3 : 6), [b, d, li, t] = SH[sh], T = [4, 2, 0, 4][t], y0 = 77 - up, X = q => X0 + (R ? 9 - q : q), lf = y => t === 3 ? (y < 6 ? 2 : -2) : y < 4 ? 2 : y === 4 ? 1 : 0; for (let y = T; y < 9; y++) for (let q = lf(y); q <= 9; q++) P(X(q), y0 + y, q === lf(y) || q === 9 || y === T || y === 8 || q < lf(y - 1) ? OUT : y >= 7 && t === 1 || y === T + 1 && t === 2 || y === 5 && q === 3 && t === 2 ? li : q >= 8 || y === 7 && t !== 1 ? d : b);
    if(t===2){
      // Folded cuffs and a darker outsole follow the ankle through the stride.
      for(let j=2;j<=8;j++){
        P(X(j),y0+1,j<6?li:d); P(X(j),y0+2,d);
      }
      for(let j=1;j<=8;j++)P(X(j),y0+7,d);
      P(X(2),y0+5,li);P(X(3),y0+5,li);
    }
    if (t === 1 && !bk) for (const q of [[3, 5], [5, 5], [4, 4]]) P(X(q[0]), y0 + q[1], li); if (t === 3) for (const q of [0, 3]) { P(X(q), y0 + 6, d); P(X(q), y0 + 7, d); } if (sh === 2) for (const q of [2, 4, 6]) P(X(q), y0 + 6, d); if (sh === 4) { P(X(6), y0 + 4, [255, 208, 74]); P(X(6), y0 + 5, [255, 208, 74]); } };
  // กางเกง: ใต้เป้าแยกเป็นสองขา เอียงและย่นตามขาจริง | กระโปรงพลิ้วเล็กน้อย
  const lower = (d, y0, cr, split, skip) => {
    const top = Math.min(Y, 0) === Y && walk ? Y : Y > 0 ? 0 : Y; if (!walk) return put(d, 8, y0 + (fl ? Y : top), skip);
    if (!split) return put(d, 8, y0 + Y, skip, (x, y) => y > cr + 1 ? [Math.round((side ? -cs : sn) * Math.min(1.4, (y - cr) / 5)), 0] : [0, 0]);
    let end = 0; for (let y = 0; y < PH; y++) for (let x = 12; x < 36; x++) if (d[at(d, x, y) + 3]) end = y;
    for (const i of order) { const [cx, fx, up] = leg[i], cv = cx - (i ? 36 : 27), dp = 80 - y0 - cr, L = Math.max(2, end - cr - Math.round(up * Math.min(1, (end - cr) / 10))); for (let j = 1 + (Y < 0 ? Y : 0); j <= L; j++) { const y = cr + Math.max(1, Math.round((j - Y) / (L - Y) * (end - cr))), k = Math.min(1, j / dp), dx = Math.round(fx * k + cv * Math.min(1, j / 4)); let a = 99, b = -1; for (let x = i ? 24 : 8; x < (i ? 40 : 24); x++) if (d[at(d, x, y) + 3]) { a = Math.min(a, x); b = Math.max(b, x); } for (let x = a; x <= b; x++) { const q = at(d, x, y); if (!d[q + 3]) continue; const c = [d[q], d[q + 1], d[q + 2]], ed = x === a || x === b || j === L; P(x + 8 + dx, y0 + cr + j, ed ? OUT : side && i ? mix(c, OUT, .28) : c); } } }
    put(d, 8, y0 + Y, (x, y) => y > cr ? 1 : skip ? skip(x, y) : 0);
  };
  const slv = fl ? FS[fl - 1] : TS[tp], tee = TEE.includes(fl) && fl === 1 || fl === 6, q = slv === 2 ? 1.6 : 0, ys = slv ? 58 : 54, cl = fl ? part(fl > 8 ? AT.rare + fl - 9 : AT.full + fl - 1, fl > 8 ? 0 : flc, B_) : part(AT.top + tp, tc, B_), noArm = fish || joy || side, CR = [[255, 243, 220], [222, 196, 170]];
  let sl = null; if (slv) { const A = [], n = new Map(); let all = 0; for (let y = 6; y < 13; y++) for (let x = 33; x < 39; x++) { const i = at(cl, x, y); if (!cl[i + 3] || dark(cl, i) || cl[i + 3] === 253) continue; const k = [cl[i], cl[i + 1], cl[i + 2]]; all++; if (cl[i + 3] === 254) A.push(k); n.set(k.join(), (n.get(k.join()) || 0) + 1); } A.sort((a, b) => lum(...a) - lum(...b)); const E = [...n.keys()].map(k => k.split(',').map(Number)).sort((a, b) => lum(...a) - lum(...b)), c = fl === 9 ? [20, 62, 82] : fl === 7 ? tone(cl, is254)[1] : A.length > all * .35 ? A[A.length >> 1] : E[E.length * .8 | 0] || s[2]; sl = [slv === 2 ? .8 : .42, [c, mix(c, OUT, .24)]]; } else if (tee) sl = [.42, CR];
  if (side) { limb(1); shoe(1); if(!coat)cap(34, 57 + Y, 34 + cs * 5.5, 65.5 - Math.abs(cs) * 1.5 + Y, 2, s[1], s[1], sl && [sl[0], [sl[1][1], sl[1][1]]]); limb(0); shoe(0); } else for (const i of [0, 1]) { limb(i); shoe(i); }
  const wrist = (slv === 2 ? 67 : 64.5) + Y;
  const lift = i => walk && !side ? Math.round(Math.max(0, i ? sn : -sn) * 3) : 0;                                      // แขนแกว่งสลับกับขา
  if(coat)sl=[.68,[[181,20,45],[115,8,39]]];
  if (!coat&&!noArm) { cap(22.3 + q, ys + Y, 20.6 - q * .45 + lift(0) * .4, wrist - lift(0), 2.3, s[2], s[1], tee || slv === 2 ? sl : null); cap(40.7 - q, ys + Y, 42.4 + q * .45 - lift(1) * .4, wrist - lift(1), 2.3, s[2], s[1], tee || slv === 2 ? sl : null); } else if (!coat&&fish) { cap(22.3 + q, ys + Y, 20.6 - q * .45, wrist, 2.3, s[2], s[1], tee || slv === 2 ? sl : null); }
  // Build the underlayer from the same joints as the sleeves and waistband.
  const {shoulder,waist,chin}=anchors;
  for(let y=shoulder-3;y<=waist+4;y++){
    const inset=y<shoulder?shoulder-y:y<waist-3?0:1;
    box(23+inset,y,40-inset,y,OUT);
    box(24+inset,y,39-inset,y,tee?CR[0]:s[2]);
  }
  box(28,chin-2,35,shoulder,OUT);
  box(29,chin-2,34,shoulder,s[1]);
  const bagY=waist-2+Number(walk&&f%4===2);
  const bagX=side?Math.round(cs*1.4)-3:-3;
  if(bg&&!bk)put(part(AT.bag+bg-1,0),bagX,bagY);
  const wide = fl ? { 3: 24, 7: 23, 9: 23, 10: 20 }[fl] || 17 : 30, skip = noArm ? (x, y) => { if (y > wide || !slv) return 0; if (x > 32) return x === 33 ? 2 : 1; if ((joy || side) && x < 15) return x === 14 ? 2 : 1; return 0; } : null, arm = walk && !side && slv ? (x, y) => y <= (fl ? 17 : 30) && y > 6 && (x < 15 || x > 32) ? [0, -Math.round(lift(x > 32 ? 1 : 0) * Math.min(1, (y - 6) / 8))] : [0, 0] : null;
  if(coat){
    captain({P,box,cap,body:anchors,side,bk,fish,joy,lift,s,cs});
  } else {
  if (!fl) lower(part(AT.bot + bt, bc, B_), 61, 7, bt < 8); if (fl) { lower(cl, 48, 19, SPLIT.includes(fl), arm ? (x, y) => y <= 17 && (x < 15 || x > 32) ? 1 : 0 : skip); if (arm) put(cl, 8, 48 + Y, (x, y) => y <= 17 && (x < 15 || x > 32) ? 0 : 1, arm); } else put(cl, 8, 48 + Y, skip, arm);
  }
  // The rear collar sits behind the neck. Leave the front seam and drawstrings in front.
  if (!bk) {
    const end = 48 + Y + (coat ? 7 : Math.max(5,fl ? suits[fl] : tops[tp]));
    for (let x = 27; x <= 36; x++) {
      const r = Math.abs(x - 31.5);
      const seam = end - (r > 3 ? 2 : r > 1 ? 1 : 0);
      const start = (r > 3 ? 52 : r > 2 ? 51 : 49) + Y;
      if (start > seam) continue;
      for (let y = start; y <= seam; y++)
        P(x,y,y === anchors.chin+1 || r > 3 ? s[1] : s[2]);
      P(x,seam+1,OUT);
    }
  }
  if(bg){
    // Route the satchel strap outside the neck and the centre of the coat.
    if(bk)put(part(AT.bag+bg-1,0),17,bagY);
    else if(!side){
      for(let i=0;i<12;i++){
        const x=24-Math.floor(i/3);
        P(x,shoulder+i,OUT);P(x+1,shoulder+i,[153,82,46]);
        P(x+2,shoulder+i,i===6?[255,204,96]:OUT);
      }
    }
  }
  if (side&&!coat) cap(29.5, 57 + Y, 29.5 - cs * 6, 65.5 - Math.abs(cs) * 2 + Y, 2.2, s[2], s[1], sl);
  // หัว วาดบนแผ่นแยก แล้วหมุนหน้าไปตามทิศที่มอง
  const hx = 19, hy = anchors.chin-19, style = ht || gearStyle[hat] || 0;
  const hatP = style > 1 ? part(AT.hat + style - 2, 0, B_) : null;
  const cover = santa || hatP || hat && !OPEN.includes(hat);
  const by = santa ? 17 : hat === 'diver' ? 23 : style===6 ? 21 : 17;
  const brimX = 8 + Number(side), brimY = anchors.crown - rise[style];
  // Only the outside tips of the rear brim can extend beyond the skull.
  if (hatP) put(hatP,brimX,brimY,(x,y) =>
    rearBrim(style,bk ? 47-x : x,y) && (x < 11 || x > 36) ? 0 : 1);
  o = new Uint8ClampedArray(CW * CH * 4);
  HEAD.forEach(([a, b], i) => { if (side) b = Math.min(b, 22); const u = HEAD[i - 1] || [99, -1], n = HEAD[i + 1] || [99, -1], ur = side ? Math.min(22, u[1]) : u[1], nr = side ? Math.min(22, n[1]) : n[1]; for (let x = a; x <= b; x++) P(hx + x, hy + i, x === a || x === b || x < u[0] || x > ur || x < n[0] || x > nr ? OUT : (bk && i>15)||i===18||x===b-1||x===a+1?s[1]:s[2]); }); if (!bk) for (const [a, b] of [[2, 10], [2, 11], [3, 11], [3, 12], ...(side ? [] : [[23, 10], [23, 11], [22, 11], [22, 12]])]) P(hx + a, hy + b, s[1]);
  // The bob uses the native hair mask. Inventory portraits include a face and a neck.
  if(hr<24||wig){
    const hair=part(wig?9:hr,wig?8:hc,B_);
    put(hair,8,anchors.crown,(x,y)=>{
      if(!cover)return 0;
      const edge=Math.abs(x-23.5);
      if(y<by || (style===6 && edge>11) || (edge>14 && y<28))return 1;
      return 0;
    });
  }
  if (tr) { const H = o; o = new Uint8ClampedArray(H.length); for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const u = (x - 31.5) / 13.5, g = Math.abs(u) >= 1 ? x : Math.round(x - tr * (1 - u * u)), i = (y * CW + x) * 4, j = (y * CW + g) * 4; if (H[j + 3]) { o[i] = H[j]; o[i + 1] = H[j + 1]; o[i + 2] = H[j + 2]; o[i + 3] = 255; } }
    for (let y = 0; y < CH; y++) for (let x = 1; x < CW; x++) { const I = q => (y * CW + q) * 4; if (!o[I(x) + 3] || !dark(o, I(x)) || dark(o, I(x - 1)) && o[I(x - 1) + 3]) continue; let b = x; while (b + 1 < CW && o[I(b + 1) + 3] && dark(o, I(b + 1))) b++; if (b - x < 2 || b - x > 5 || b > 46) continue; const L = o[I(x - 1) + 3] ? x - 1 : b + 1; if (!o[I(L) + 3]) continue; for (let q = o[I(x - 1) + 3] ? x : x + 1; q < b; q++) for (let k = 0; k < 3; k++) o[I(q) + k] = o[I(L) + k]; } }
  if (!bk) { face(fc, ec, hx + tr, hy, joy ? 2 : -1, f === 3 && !walk && pose !== 1); if (gl) put(part(AT.eye + gl - 1, 0), 8 + (tr ? tr - 1 : 0), anchors.crown); }
  function face(k, e, x, y, force, blink) {
    const ck = mix(s[2], [244, 110, 104], .55), I_ = e ? rgb(EYE[e].c[0]) : OUT, B = (a, b, c, d, q_) => box(x + a, y + b, x + c, y + d, q_), D = (L, q_ = OUT) => L.forEach(([a, b]) => P(x + a, y + b, q_)), M = [150, 40, 52], T = [232, 92, 92]; if (force >= 0) k = force; B(5 + tr, 14, 7 + tr, 15, ck); B(18, 14, 20 - (tr > 2 ? 2 : 0), 15, ck);
    const std = () => {
      for (const a of [7,16]) {
        if(blink){ B(a,12,a+2,12,OUT);continue; }
        B(a,10,a+2,13,OUT); B(a+1,12,a+2,13,e?I_:[99,64,91]);
        B(a,10,a,10,[255,249,231]);
      }
    };
    if (k === 0) { std();D([[11,15],[12,16],[13,16],[14,15]],mix(s[0],OUT,.4)); }
if (k === 1) { std(); D([[5, 13], [7, 13], [6, 15], [18, 13], [20, 13], [19, 15]], mix(s[1], [180, 70, 50], .5)); D([[11, 15], [12, 16], [13, 16], [14, 15]]); }
    if (k === 2) { D([[7, 12], [8, 11], [9, 11], [10, 12], [15, 12], [16, 11], [17, 11], [18, 12]]); B(11, 14, 14, 16, M); B(12, 16, 13, 16, T); D([[11, 14], [14, 14]]); }
    if (k === 3) { std(); D([[6, 8], [7, 8], [8, 9], [9, 9], [16, 9], [17, 9], [18, 8], [19, 8]]); D([[11, 16], [12, 16], [13, 16]]); }
    if (k === 4) { B(7, 12, 10, 12, OUT); B(15, 12, 18, 12, OUT); D([[12, 15], [13, 15], [12, 16], [13, 16]], M); if (f > 1) { D([[21, 14], [22, 13], [23, 14], [22, 15]], [190, 226, 240]); P(x + 22, y + 14, [255, 255, 255]); } }
    if (k === 5) { for (const a of [7, 16]) { B(a, 10, a + 2, 13, OUT); P(x + a + 1, y + 11, [255, 255, 255]); if (e) P(x + a + 1, y + 12, I_); } B(12, 15, 13, 17, M); }
    if (k === 6) { if (blink) std(); else for (const a of [7, 15]) { B(a, 9, a + 3, 13, OUT); if (e) B(a + 1, 11, a + 2, 13, I_); D([[a + 1, 10], [a + 2, 10], [a + 1, 11], [a + 3, 12]], [255, 255, 255]); } D([[10, 15], [11, 16], [12, 15], [13, 15], [14, 16], [15, 15]]); }
    if (k === 7) { D([[7, 10], [8, 11], [9, 12], [8, 13], [7, 14], [18, 10], [17, 11], [16, 12], [17, 13], [18, 14]]); B(11, 14, 14, 17, M); B(12, 16, 13, 17, T); }
    if (k === 8) { std(); D([[7, 8], [8, 7], [9, 7], [16, 7], [17, 7], [18, 8]]); for (const a of [4, 6, 19, 21]) B(a, 14, a, 15, [214, 70, 76]); D([[11, 16], [12, 15], [13, 15], [14, 16]]); }
  }
  if (hatP) put(hatP,brimX,brimY,(x,y) => {
    if (bk) x = 47 - x;
    if (rearBrim(style,x,y)) return 1;
    // Frame the cheeks without drawing the hood lining over the eyes.
    if (style === 6 && !bk && y>38)return 1;
    if (style === 6 && !bk && y >= 30 && y <= 38) {
      const inset = [14,14,14,14,14,15,16,17,18][y-30];
      if (x >= inset && x <= 47-inset) return 1;
    }
    return rearBrim(style,x,y+1) && style !== 2 ? 2 : 0;
  });
  if(santa)put(seasonal(bk?'back3':3,40,27),bk?8:16,anchors.crown+1);

  const H = o; o = body; for (let i = 0; i < H.length; i += 4) if (H[i + 3]) { o[i] = H[i]; o[i + 1] = H[i + 1]; o[i + 2] = H[i + 2]; o[i + 3] = 255; }
  // แขนที่จับเบ็ด / ชูมือ อยู่หน้าเสื้อ
  if (fish) { const j = pose === 1 ? [0, 1, 0, -1][f] : 0; if (pose === 1) cap(28, 62 + Y, 38, 64 + j, 1.7, s[2], s[1], sl); cap(40, 56 + Y, 45.6, 62, 2.2, s[2], s[1], sl); } if (joy) { const j = f % 2; cap(22, 57 + Y, 14.5, 45 + j, 2.3, s[2], s[1], sl); cap(41, 57 + Y, 48.5, 45 + j, 2.3, s[2], s[1], sl); }
  return new ImageData(o, CW, CH);
}
const cache = new Map(), keep = (k, f) => { let c = cache.get(k); if (!c) { c = f(); cache.set(k, c); if (cache.size > 360) cache.delete(cache.keys().next().value); } return c; };
export const cell = (l, pose, f, hat = '', winter = {}) => { hat = !winter.cap && l[13] === 0 && hat || ''; const mask=Number(!!winter.coat)+2*!!winter.bob+4*!!winter.cap+8*!!winter.pearl; return keep(l.join() + '.' + pose + f + hat + '.' + mask, () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; c.getContext('2d').putImageData(draw(l, pose, f, hat, winter), 0, 0); return c; }); };
const deco = (sheet, id) => { const d = meta.deco[sheet], i = d.ids.indexOf(id); return i < 0 ? null : [img[sheet], i * d.w, 0, d.w, d.h]; };
// ตัวเต็มพร้อมของแต่งสเตตัส 96x100: กลางตัว x 47.5 เท้าแถว 92
const full = document.createElement('canvas'), fx = full.getContext('2d'); full.width = FW; full.height = FH;
export function figure(l, w, pose, f) {
  fx.clearRect(0, 0, FW, FH); const y = bob(pose, f), b = deco('backs', w.back), c = cell(l, pose, f, w.hat,w), h = l[13] === 0 && !gearStyle[w.hat] && deco('hats', w.hat), bx = pose === 5 ? -4 : 0;
  if (b && pose !== 6) fx.drawImage(...b, bx, 24 + y, 96, 80); fx.drawImage(c, 16, 6); if (b && pose === 6) { fx.drawImage(...b, 0, 24 + y, 96, 80); fx.drawImage(c, 0, 0, CW, 49 + y, 16, 6, CW, 49 + y); }
  if (h && !w.cap) {
    const dx = 24 + Number(pose === 5), dy = 6 + y - (gearLift[w.hat] || 0);
    if (w.hat === 'squidhat') {
      // Keep the cap centred and curve the hanging arms away from the eye.
      for (const [row,height,shift] of [[0,34,2],[34,2,3],[36,2,4],[38,2,5],[40,24,6]])
        fx.drawImage(h[0],h[1],row,48,height,dx-shift,dy+row,48,height);
    } else fx.drawImage(...h,dx,dy,48,64);
  }
  const ac = l[14];
  if(w.pearl){
    fx.imageSmoothingEnabled=false;
    fx.drawImage(sprite(4),pose===6?29:54,37+y,12,12);
  } else if (ac) {
    const pin = keep('pin.' + ac + '.' + (pose === 6), () => {
      const d = part(AT.acc + ac - 1,0).slice();
      if (pose === 6) flip(d);
      const cv = document.createElement('canvas');
      cv.width = PW; cv.height = PH;
      cv.getContext('2d').putImageData(new ImageData(d,PW,PH),0,0);
      return cv;
    });
    fx.drawImage(pin,24 + Number(pose === 5 || pose < 3),18 + y);
  }
  return full;
}
export const CROP = { all: [6, -4, 52, 92], cast: [6, -4, 52, 92], top: [14, 49, 36, 25], bot: [16, 57, 32, 30], full: [12, 49, 40, 38], foot: [16, 66, 32, 21], bag: [2, 46, 46, 40], head: [6, -4, 52, 56] };      // กรอบภาพตัวเลือก [x, y, กว้าง, สูง] ในช่องคน
export function one(l, cv, pose = 4, w = {}, crop = 'all') { const [x, y, W, H] = crop === "all" && deco("backs", w.back) ? [-16,-6,FW,FH] : CROP[crop]; cv.width = W; cv.height = H; cv.getContext('2d').drawImage(figure(l, w, pose, 0), -16 - x, -6 - y); }
export const headOnly = (l, cv, w) => one(l, cv, 4, w, 'head');
