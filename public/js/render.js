import {sprite,winterRod} from './winterArt.js';
import {variants} from '../data/giants.js';
import {harbor} from './ports.js';
import {CAST} from '../data/style.js';
import {merchantMotion} from './merchantMotion.js';
const dock={hour:-1,start:0};
// วาดฉากด้วย Canvas ความละเอียดพิกเซลจริง แล้วขยายแบบไม่เบลอ
import {baitIcons} from '../data/fair.js';
import {costume,dressed,styledWear} from './collection.js';
import { byZone,aim } from '../data/legends.js';
import { img, meta, itemTile } from './assets.js'; import { S, T as TRIP, g, has, dark as night, dusk, eclipse, season, weatherId, hasEvent } from './state.js'; import { F, BX, tip, hand, rodFrame, mouth, tierOf, maxM } from './fishing.js'; import { HI } from './fight.js'; import { ZONES } from '../data/zones.js'; import { ROD } from '../data/rods.js'; import { SLOTS } from '../data/deco.js'; import { R as NET, live } from './net.js'; import { loadPeer } from './assets.js'; import { figure, FW, FH } from './avatar.js'; import { merchant } from '../data/merchant.js'; import { crowd } from './pier.js';
export const HV = { w: 960, h: 480, cx: 480 };        // ภาพท่าเรือมุมสูง
export const V = { W: 640, H: 300, s: 3, cx: 0, cy: 0, css: 1 }; let cv, c; const mk = () => { const a = document.createElement('canvas'); return [a, a.getContext('2d')]; }; const [dk, d] = mk(), [tm, tc] = mk();
export function init(canvas) { cv = canvas; c = cv.getContext('2d', { alpha: false }); }
const atVillage=()=>harbor.id==='pond';
export function resize(w, h, harbor) {
  const dpr = Math.min(3, window.devicePixelRatio || 1), dw = w * dpr, dh = h * dpr, mw = harbor ? (atVillage()?660:946) : 500, mx = harbor ? HV.w - 4 : 756; let s = Math.min(dw / mw, dh / (harbor ? 300 : 272)); if (Math.floor(s) >= 2 && dw / Math.floor(s) <= mx) s = Math.floor(s); s = Math.max(s, dw / mx);
  V.s = s; V.W = Math.ceil(dw / s); V.H = Math.ceil(dh / s); V.css = s / dpr; cv.width = V.W; cv.height = V.H; cv.style.width = V.W * V.css + 'px'; cv.style.height = V.H * V.css + 'px'; tm.width = 1; dk.width = V.W; dk.height = V.H; c.imageSmoothingEnabled = false; d.imageSmoothingEnabled = false;
}
const I = Math.round;
function tinted(im, w, h, col, a, warm) {                                          // ย้อมสีกลางคืนเฉพาะตัวภาพ
  if (a < .02 && warm < .02) return im; tm.width = w; tm.height = h; tc.drawImage(im, 0, 0); tc.globalCompositeOperation = 'source-atop'; if (warm > .02) { tc.fillStyle = `rgba(255,120,70,${warm * .24})`; tc.fillRect(0, 0, w, h); } tc.fillStyle = col; tc.globalAlpha = a; tc.fillRect(0, 0, w, h); return tm;
}
let ct = 0; const met = [];
function sky(y0, h, par, dt) {
  const n = night(), k = dusk(), W = V.W, sw = Math.min(760, W), sx = I(Math.max(0, Math.min(760 - sw, par))); const S_ = (i, a) => { if (a > .01) { c.globalAlpha = a; c.drawImage(i, sx, 0, sw, 230, 0, y0, W, h); } }; S_(img.sky_day, 1); S_(img.sky_night, n); S_(img.sky_dusk, k * .92); c.globalAlpha = 1;
  const m = S.min, day = (m - 300) / 840, mo = ((m + 1440 - 1100) % 1440) / 700; const wx = weatherId(F.on ? F.z.id : null), gray = { cloud: .3, rain: .55, storm: .8, fog: .55, snow: .4 }[wx] || 0, ec = eclipse(); if (day > 0 && day < 1) { const X = I(W * (.08 + .84 * day)), Y = I(y0 + h * (.84 - .72 * Math.sin(day * 3.14))); if (ec > .5) c.drawImage(img.eclipse, X - 30, Y - 30); else { c.globalAlpha = 1 - gray; c.drawImage(img.sun, X - 22, Y - 22); c.globalAlpha = 1; } } if (mo > 0 && mo < 1) { c.globalAlpha = Math.min(1, n + .1); const X = I(W * (.1 + .8 * mo)), Y = I(y0 + h * (.8 - .6 * Math.sin(mo * 3.14))); if (hasEvent('fullmoon')) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; c.drawImage(img.glow, X - 80, Y - 80, 160, 160); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(img.moon, X - 33, Y - 33, 66, 66); } else c.drawImage(img.moon, X - 22, Y - 22); c.globalAlpha = 1; } if (F.on && hasEvent('aurora', F.z.id)) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = n * (.75 + .25 * Math.sin(ct * .6)); c.drawImage(img.aurora, I(Math.sin(ct * .1) * 40) - 60, y0 + I(h * .06)); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  if (F.on ? hasEvent('meteor', F.z.id) : hasEvent('meteor')) { if (Math.random() < dt * 1.5) met.push({ x: Math.random() * W * 1.1, y: y0 - 60, v: 190 + Math.random() * 120 }); for (const e of met) { e.x -= e.v * dt; e.y += e.v * .46 * dt; c.globalAlpha = Math.max(0, 1 - (e.y - y0) / (h * .8)); c.save(); c.translate(I(e.x), I(e.y)); c.scale(-1, -1); c.drawImage(img.meteor, -98, -11); c.restore(); } c.globalAlpha = 1; for (let i = met.length; i--;) if (met[i].y > y0 + h || met[i].x < -120) met.splice(i, 1); } if (gray) { c.globalAlpha = gray * (1 - n * .5); c.fillStyle = wx === 'storm' ? '#39435c' : wx === 'fog' ? '#c8d4d8' : '#93a5b4'; c.fillRect(0, y0, W, h); c.globalAlpha = 1; }
  ct += dt; [['cloud0', .5, .08, 3.2], ['cloud2', .2, .24, 2], ['cloud1', .8, .3, 4.4], ['cloud0', 1.15, .4, 2.6]].forEach(([k_, x, y, v]) => { const i = img[k_], X = ((x * 700 + ct * v - par * .15) % (W + 260) + W + 260) % (W + 260) - 200; c.globalAlpha = .95 - n * .72; c.drawImage(i, I(X), I(y0 + h * y)); }); c.globalAlpha = 1;
}
// ---------- อากาศ: ฝน หิมะ กลีบดอกไม้ ใบไม้ หมอก ฟ้าแลบ
let drops = [], flash = 0, bolt = null; export const onThunder = { f: null };
function air(t, dt, floor, zone) {
  const { W } = V, wx = weatherId(zone), kind = wx === 'rain' || wx === 'storm' ? 'rain' : wx === 'snow' ? 'snow' : season().mote, want = floor < 10 ? 0 : { rain: wx === 'storm' ? 90 : 55, snow: 46, petal: 12, leaf: 12 }[kind] || 0;
  while (drops.length < want) drops.push({ x: Math.random() * W * 1.3, y: Math.random() * floor, k: kind, p: Math.random() * 6, z: .7 + Math.random() * .6 }); const M = { rain: 0, snow: 1, petal: 2, leaf: 3 };
  drops = drops.filter(o => { const r = o.k === 'rain'; o.y += (r ? 330 : o.k === 'snow' ? 26 : 20) * o.z * dt; o.x += (r ? -110 : Math.sin(t * 1.4 + o.p) * 16 - 10) * dt; if (o.y > floor) { if (o.k !== kind || drops.length > want) return false; o.y = -8; o.x = Math.random() * W * 1.3; } c.globalAlpha = r ? .6 : .95; c.drawImage(img.motes, M[o.k] * 16, 0, 16, 16, I(o.x), I(o.y), r ? 16 : I(16 * (o.k === 'snow' ? .5 * o.z + .2 : .75)), r ? 16 : I(16 * (o.k === 'snow' ? .5 * o.z + .2 : .75))); return true; }); c.globalAlpha = 1;
  if (wx === 'storm') { if (Math.random() < dt * .16) { flash = 1; bolt = { x: Math.random() * W, t: .3 }; onThunder.f?.(); } } if (bolt && (bolt.t -= dt) > 0 && floor > 60) c.drawImage(img.bolt, I(bolt.x) - 35, I(Math.min(0, floor - 190)), 70, 170); if (flash > 0) { flash -= dt * 3; c.globalAlpha = Math.max(0, flash) * .4; c.fillStyle = '#e8f0ff'; c.fillRect(0, 0, W, V.H); c.globalAlpha = 1; }
  if (wx === 'fog' && floor > 10) { c.fillStyle = '#dfe9ea'; for (let i = 0; i < 4; i++) { c.globalAlpha = .13; c.fillRect(0, I(floor - 70 + i * 16 + Math.sin(t * .4 + i) * 6), W, 74 - i * 16); } c.globalAlpha = 1; }
}
const st = {}; function seasonal(im, w, h) { const s = season(), k = im.src + s.id; if (s.a < .05) return im; if (!st[k]) { for (const q in st) if (q.startsWith(im.src)) delete st[q]; const [a, x] = mk(); a.width = w; a.height = h; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = s.a; x.fillStyle = s.tint; x.fillRect(0, 0, w, h); st[k] = a; } return st[k]; }
// ---------- คน + ของแต่ง (ภาพเดียว 96x100 จาก avatar.js) และของประดับเรือ
const part = (slot, id) => { const d = meta.deco[SLOTS[slot].sheet], i = d.ids.indexOf(id); return i < 0 ? null : [img[SLOTS[slot].sheet], i * d.w, 0, d.w, d.h]; };
const shadow = (x, y, w) => { c.fillStyle = 'rgba(24,10,20,.46)'; for (const [d, k] of [[-2, .62], [-1, .86], [0, 1], [1, .86], [2, .62]]) c.fillRect(I(x - w * k / 2), y + d, I(w * k), 1); };
const trim = (w, x, y, n, k) => { const p = part('boat', w.boat); if (!p) return; const [a, q] = trim.c ||= mk(); a.width = 48; a.height = 56; q.drawImage(...p, 0, 0, 48, 56); c.drawImage(tinted(a, 48, 56, '#0a1440', n, k), I(x), I(y)); };
// ---------- เพื่อนในโซนเดียวกัน: เรือหันหน้าเข้าหาเราจากอีกฝั่ง พิกัดกลับซ้ายขวา
export const names = [];
function mates(t, z, X, Y, bob, na, w, layer) {
  if (!layer) names.length = 0; let k = 0; for (const p of live()) {
    if (p.z !== z.id) continue; const px = z.w - 10 - k * I(z.bw * .62), by = z.boatY + Math.round(Math.sin(t * 1.3 + k + 1) * 1.6) - Y - k * 4, mx = v => px - v - X, R_ = meta.rods, fight = p.p === 'fight', rf = p.p === 'charge' ? 1 : fight ? 4 : 0, fm = R_.frames[rf], hx = z.seatX + 14, hy = z.seatY + 41, out = ['wait', 'fight', 'fly', 'back'].includes(p.p); k++;
    if (!layer) { if (by < V.H && by > -230 && px - X > -20 && px - z.bw - 60 - X < V.W) { c.save(); c.translate(I(px - X), I(by)); c.scale(-1, 1); trim(p.w, z.seatX - 72, z.seatY - 2, na, w); c.drawImage(tinted(figure(p.k, p.w, fight ? 1 : p.p === 'card' ? 3 : 0, I(t * (fight ? 9 : 2.2)) % 4), FW, FH, '#0a1440', na, w), I(z.seatX - 48), z.seatY - 27); if (p.p !== 'card') c.drawImage(img.rods, rf * R_.cell, ROD[p.r].i * R_.cell, R_.cell, R_.cell, hx - R_.ox, hy - R_.oy, R_.cell, R_.cell); const bi = img[z.boat]; c.drawImage(tinted(bi, bi.width, bi.height, '#0a1440', na, w), 0, 0); c.restore(); } names.push({ p, x: mx(z.seatX), y: by + z.seatY - 14 }); }
    else if (out) { const x0 = mx(hx + fm[1]), y0 = by + hy + fm[2], x1 = mx(p.hx), y1 = p.hy - Y, N = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0; c.fillStyle = '#d6f3ea'; c.globalAlpha = .55; for (let i = 0; i <= N; i += 1) { const u = i / N; c.fillRect(I(x0 + (x1 - x0) * u), I(y0 + (y1 - y0) * u + Math.sin(u * 3.14) * (fight ? 0 : 8)), 1, 1); } c.globalAlpha = 1; if (fight && p.f) { const im = img['f_' + p.f.id]; if (!im) loadPeer(p.f.id); else { const m = meta.fish[p.f.id], b = m.box, sc = Math.min(1.2, Math.max(.8, Math.sqrt(p.s))); c.save(); c.translate(I(x1), I(y1)); c.globalAlpha = .9; c.drawImage(im, (I(t * 11) % m.fight) * m.w, 2 * m.h, m.w, m.h, I(-(b[0] + b[2]) * sc), I(-(b[1] + b[3] / 2) * sc), I(m.w * sc), I(m.h * sc)); c.restore(); } } else c.drawImage(img.hook, I(x1 - 6), I(y1)); }
  }
}
function spots(t, X, Y, vis) { const m = meta.deco.spots, map = has('compass'); for (const s of TRIP.spots) { const x = s.x - X, y = s.y - Y; if (!vis(x, y, 60)) continue; const a = s.fade ?? 1; if (s.seen || map) { c.globalAlpha = a * (s.seen ? 1 : .55); c.drawImage(img.spots, m.ids.indexOf(s.t) * 40, 0, 40, 40, I(x - 20), I(y - 22 + Math.sin(t * 2 + s.x) * 1.5), 40, 40); if (s.p > 0 && !s.done) { c.fillStyle = '#06222a'; c.fillRect(I(x - 16), I(y - 34), 32, 5); c.fillStyle = '#ffd04a'; c.fillRect(I(x - 15), I(y - 33), I(30 * Math.min(1, s.p)), 3); } } for (let i = 0; i < 3; i++) { const k = (t * .5 + i / 3 + s.x) % 1; c.globalAlpha = a * (1 - k) * .9; c.drawImage(img.motes, 64, 0, 16, 16, I(x - 8 + Math.sin(i * 2.6 + s.x + t) * 14), I(y - 4 - k * 38), 16, 16); } } c.globalAlpha = 1; }
export function harborScene(t, dt) {
  const { W, H } = V, HW = HV.w, HH = HV.h, n = night(), oy = H > HH ? I((H - HH) * .55) : H - HH, ox = I(Math.max(0, Math.min(HW - W, HV.cx - W / 2))); V.ox = ox; V.oy = oy; sky(0, Math.max(200, oy + 200), ox, dt); const w = dusk(), wy = oy + 330;
  const f = I(t * 3) % 6; for (let y = wy; y < H; y += 96) for (let x = -((ox + I(t * 5)) % 256); x < W; x += 256) c.drawImage(img.sea, 0, f * 96, 256, 96, x, y, 256, 96); if (n > .02) { c.fillStyle = `rgba(10,16,56,${n * .62})`; c.fillRect(0, wy, W, H); } if (w > .02) { c.fillStyle = `rgba(255,130,80,${w * .2})`; c.fillRect(0, wy, W, H); }
  const town=harbor.id,reef=town==='reef',village=atVillage();
  if(town==='sea'){
    c.save();c.globalAlpha=.24;c.drawImage(img.sky_dusk,0,0,W,Math.max(200,oy+200));c.restore();
  }
  const art=village?seasonal(img.harbor, HW, HH):img['port_'+town];
  c.drawImage(tinted(art, HW, HH, '#0c1440', n * .6, w), -ox, oy);
  // ทุกคนบนท่า เรียงตามความลึก: ใครอยู่ใกล้จอกว่าวาดทับ
  const all = crowd().map((q, i) => ({ y: q.b.y, f: () => { const { b, p } = q, wk = b.path.length > 0, fr = wk ? I(b.run / 5.5) % 8 : I(t * 2.2 + i * .7) % 4, x = I(b.x) - ox, y = oy + I(b.y); shadow(x, y + 3, 36); const im = tinted(figure(p ? p.k : dressed(S.av), p ? p.w : styledWear(S.wear), wk ? b.u < 0 ? 6 : b.u > 0 ? 7 : 5 : 4, fr), FW, FH, '#0c1440', n * .45, w); if (b.d < 0 && !(wk && b.u)) { c.save(); c.translate(x, 0); c.scale(-1, 1); c.drawImage(im, -48, y - 91); c.restore(); } else c.drawImage(im, x - 48, y - 91); } }));
  const visit=merchant(), visiting=S.st.caught>=10 && visit.on;
  if(visiting && dock.hour!==visit.k){
    dock.hour=visit.k;
    dock.start=visit.left<13000?t-6.5:t;
  }
  const elapsed=t-dock.start;
  if(!village){
    // Residents use the same pose cells and walk speed as the existing cast.
    const residents=reef?[[1,230,390,380],[4,301,469,281]]:[[5,305,465,278],[3,520,645,278]];
    residents.forEach(([index,a,b,y],i)=>{
      const time=(t*30+i*161)%(2*(b-a)+120), len=b-a, left=time>len+60;
      const pos=left?time-len-60:time, walking=pos<len;
      // Leave room for the reef stall and its chest, without snapping the NPC.
      const clear=reef && !i && visiting ? Math.min(1,elapsed/3,visit.left/3000) : 0;
      const distance=(left?len-Math.min(len,pos):Math.min(len,pos));
      const x=I(a+distance*(1-.64*clear))-ox;
      all.push({y,f:()=>{
        shadow(x,oy+y+2,34);
        const actor=figure(CAST[index].l,{},walking?5:4,Math.floor(t*(walking?8:2))%(walking?8:4));
        c.save();c.translate(x,oy+y);if(left&&walking)c.scale(-1,1);
        c.drawImage(tinted(actor,FW,FH,'#0c1440',n*.45,w),-48,-91);c.restore();
      }});
    });
  }
  if(village) all.push({ y: 330, f: () => c.drawImage(tinted(seasonal(img.harbor_front, HW, HH), HW, HH, '#0c1440', n * .6, w), -ox, oy) });      // ร้านแถวหน้าบังคนที่ถนนแถวหลัง
  const b = I(Math.sin(t * 1.3) * 1.5), bz = S.zones.length - 1, bi = img['boat' + bz], zz = ZONES[bz], by = 468 - bi.height, bx = reef ? 385-bi.width : 618; all.push({ y: 399, f: () => {
    if(costume.worn[4]===5){
      const width=Math.min(180,bi.width);
      c.drawImage(sprite(5),bx-ox+Math.round((bi.width-width)/2),oy+468+b-Math.round(width*.88),width,Math.round(width*.88));
      return;
    }
    trim(S.wear, bx + zz.seatX - 72 - ox, oy + by + b + zz.seatY - 2, n * .5, w); c.drawImage(tinted(bi, bi.width, bi.height, '#0c1440', n * .5, w), bx - ox, oy + by + b); } });
  if(visiting) {
    const m=merchantMotion(town,t,elapsed,visit.left/1000);
    const bx=m.boat-ox-65, by=oy+m.deck-27;
    // The rider shares the boat's heave until his feet land on the planks.
    all.push({y:421,f:()=>{
      const hull=img.boat0;
      c.drawImage(tinted(hull,hull.width,hull.height,'#0c1440',n*.5,w),bx,by,130,55);
    }});
    all.push({y:m.y,f:()=>{
      const x=m.x-ox, y=oy+m.y, fr=m.frame;
      if(m.cross>0) shadow(x,y,Math.round(48*m.cross));
      if(m.setup>0){
        const size=Math.round(36*m.setup), cx=m.chest-ox;
        shadow(cx,y,size);
        c.drawImage(img.fair_icons,0,144,48,48,cx-(size>>1),y-size,size,size);
      }
      // Foot baselines differ between cells. The two stride drawings face
      // opposite ways, so mirror one instead of changing direction every step.
      c.save(); c.translate(x,y-m.lift); if(m.flip)c.scale(-1,1);
      const sheet=img.fair_squid;
      c.drawImage(tinted(sheet,sheet.width,sheet.height,'#0c1440',n*.45,w),
        fr%3*96,Math.floor(fr/3)*96,96,96,-40,-[71,71,71,73,73,72][fr],80,80);
      c.restore();
      if(m.cross<1){
        c.save(); c.globalAlpha=1-m.cross;
        const hull=img.boat0;
        c.drawImage(tinted(hull,hull.width,hull.height,'#0c1440',n*.5,w),0,29,150,35,bx,by+25,130,30);
        c.restore();
      }
    }});
  }
  all.sort((p, q) => p.y - q.y).forEach(q => q.f()); names.length = 0; for (const { b, p } of crowd()) names.push({ p, y0: b.y, x: b.x - ox, y: oy + b.y - 74 });
  if(!village&&n>.02){
    c.save();c.globalCompositeOperation='lighter';
    const lights=reef?[[206,213],[383,213],[593,213],[760,213],[420,311],[529,311],[845,311],[200,312]]:[[84,106],[208,218],[405,219],[596,219],[70,310],[229,311],[565,309],[600,345],[708,252]];
    for(const [x,y] of lights){
      c.globalAlpha=n*(x===84?.65+.32*Math.sin(t*2):.43+.04*Math.sin(t*3+x));
      c.drawImage(glowOf('#ffc466'),x-42-ox,oy+y-42,84,84);
    }
    c.restore();
  }
  if (village && n > .02) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = n; c.drawImage(img.harbor_lights, -ox, oy); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  air(t, dt, H, null);
}
const [cc, cx_] = mk(); function cell(i, s, a, b) { cc.width = cc.height = s; cx_.drawImage(i, a * s, b * s, s, s, 0, 0, s, s); return cc; }
const plantY = {}; const gy = (z, x) => { const k = z.id + x; if (!(k in plantY)) { const a = meta[z.id + '_ground']; plantY[k] = Math.max(a[x - 4], a[x], a[x + 4]) + 3; } return plantY[k]; };
export function fishFrame(f) { const m = meta.fish[f.s.id]; if (f.mode === 'fight') return [2, I(f.t * (f.s.legend ? m.swimFps+3 : 11)) % m.fight]; if (f.mode === 'bite' || f.mode === 'nib' || f.mode === 'fake') return [1, f.mode === 'nib' ? 1 : 1 + I(f.t * 8) % 2]; return [0, I(f.t * (f.s.move === 'fast' ? 12 : m.swimFps || 7.5)) % m.swim]; }
function echo() {
  if(!F.tracking || F.boss || !['idle','charge'].includes(F.phase)) return;
  const z=F.z, l=byZone(z.id), power=aim(l.id,F.t);
  if(power!=null) return {x:BX+z.bw+24+power*Math.min(560,z.w-z.bw-190),y:l.depth*z.ppm,id:l.id};
}
function drawFish(f, sx, sy) {
  const m = meta.fish[f.s.id], [r, q] = fishFrame(f), w = m.w * f.sc, h = m.h * f.sc, bx = m.box, ox = (bx[0] + bx[2] / 2) * f.sc, oy = (bx[1] + bx[3] / 2) * f.sc; c.save(); c.translate(I(sx), I(sy)); if (f.dir < 0) c.scale(-1, 1);
  if (f.mode === 'fight') { const F_ = F.fight; if (F_.mode === 'tell' && I(F.t * 16) % 2) c.filter = 'brightness(1.7)'; if (F_.cmd && !f.s.legend && I(F.t * 12) % 2) c.filter = { stop: 'brightness(1.3) sepia(.9) hue-rotate(-50deg) saturate(4)', hold: 'brightness(1.4) sepia(.6) hue-rotate(150deg) saturate(3)', mash: 'brightness(1.5) saturate(.4)' }[F_.cmd.k]; if (F_.mode === 'frozen') c.filter = 'saturate(.3) brightness(1.4) hue-rotate(20deg)'; c.rotate((F_.mode === 'burst' ? .22 : .1) * Math.sin(F.t * 9)); }
  if(f.mu && c.filter==='none') c.filter=variants[f.mu][2];
  if(f.s.hunt && f.emerge<1) {
    // Pan out from the silhouette before the first nibble. Keep the mouth anchored.
    const zoom=1+Math.max(0,Math.min(.8,V.W*.9/f.w-1,V.H*.74/f.h-1))*Math.sin(Math.PI*f.emerge);
    c.translate((1-zoom)*f.w*.5,0);
    c.scale(zoom,zoom);
    c.filter='brightness('+(.07+.93*f.emerge)+')';
  }
  c.globalAlpha = Math.max(0, Math.min(1, f.al)) * (f.s.alpha && f.mode !== 'fight' ? f.s.alpha : 1); if(f.mark==='contest' && F.contest) {
    const slot=F.contest-1, span=Math.max(62,f.w);
    c.scale(-1,1);
    c.drawImage(img.fair_catch,slot%2*144,Math.floor(slot/2)*96,144,96,-span*.5,-span/3,span,span*2/3);
  } else c.drawImage(img['f_' + f.s.id], q * m.w, r * m.h, m.w, m.h, I(-ox), I(-oy), I(w), I(h));
  if(f.mu) {
    c.filter='none';
    c.fillStyle={gold:'#ffe364',bolt:'#c2caff',glow:'#81ffcd',frost:'#dcffff',aurora:'#ffafff'}[f.mu];
    for(let i=0;i<6;i++){
      const a=i*1.047+F.t*(f.mu==='bolt'?6:1.4);
      const x=I(Math.cos(a)*f.w*.42), y=I(Math.sin(a)*f.h*.45);
      c.fillRect(x-2,y,5,1); c.fillRect(x,y-2,1,5);
    }
  }
  if(f.mark==='carrier') c.drawImage(img['hunt-ring'],-13,-f.h*.5-10,20,20);
  c.restore();
}
export function fishScene(t, dt) {
  const z = F.z, WW = z.w, { W, H } = V, n = night(), w = dusk(), under = F.phase !== 'idle' && F.phase !== 'charge' && F.phase !== 'card';
  // The amber deck sits higher. Offset the hand, rod and visible line together,
  // keeping the simulated cast and the hook position independent of skins.
  const amber=costume.worn[4]===5,deckLift=amber?15:0;
  const aw=Math.min(z.bw,166),ah=I(aw*.78),seat=I(aw*.81);
  const deckShift=amber?seat-z.seatX:0;
  const follow=!under?1:F.phase==='fly'?Math.max(0,F.pole*2):0;
  const h=amber&&follow?{x:F.hook.x+deckShift*follow,y:F.hook.y-deckLift*follow}:F.hook;
  const titan=F.suitor?.s.hunt?F.suitor:null;
  const fy = under ? Math.max(0, F.ff && F.fight ? F.ff.y + (F.ff.s.hunt ? 0 : F.fight.boss ? 62 : 30) : titan ? titan.y*.5+h.y*.5 : h.y) : Math.min(120, S.depth * z.ppm * .3), tx = Math.max(0, Math.min(WW - W, under ? (F.ff && F.fight ? F.ff.x : titan ? h.x-titan.dir*titan.w*.38 : h.x) - W * (F.ff && F.fight ? .46 : .52) : 0)), ty = Math.max(-H * .62, Math.min(under ? 1e5 : z.boatY + z.seatY - 52, z.h - 2 - H, fy - H * (under ? .5 + .2 * Math.max(0, 1 - fy / 190) : .62))); const e = 1 - Math.exp(-dt * 3.2); V.cx += (tx - V.cx) * e; V.cy += (ty - V.cy) * e; const sh = F.shake > 0 ? (Math.random() - .5) * 6 * F.shake : 0, X = I(V.cx + sh), Y = I(V.cy), wl = -Y, rough = { storm: 3, rain: 1.5 }[weatherId(z.id)] || 1; F.vy = Y; F.rough = Math.max(rough, z.wave && rough > 1 ? 4 : rough);
  if (wl > 0) { sky(wl - 230 < 0 ? wl - 230 : 0, Math.max(230, wl), X, dt); const far = tinted(seasonal(img[z.id + '_far'], 760, 130), 760, 130, '#0a1440', n * .62, w); c.drawImage(far, -I((760 - W) * X / Math.max(1, WW - W)), wl - 128); if (z.npc) { const nx = z.npc - X, [ni, nw, nh, ny] = z.npcImg; if (nx > -60 && nx < W + 60) c.drawImage(img[ni], (I(t * 3) % 4) * nw, 0, nw, nh, I(nx - nw / 2), wl - ny, nw, nh); } air(t, dt, wl, z.id); }
  const wi = img[z.id + '_water']; const top = Math.max(0, Y); c.drawImage(wi, X, top, W, Math.min(H, wi.height - top), 0, Math.max(0, wl), W, Math.min(H, wi.height - top)); if (wi.height - top < H) { c.fillStyle = '#1a1626'; c.fillRect(0, wi.height - Y, W, H); }
  const dayl = (1 - n) * ({ storm: .25, rain: .5, fog: .5, cloud: .7 }[weatherId(z.id)] || 1) * (z.bed * (z.fk || 1) > 1100 ? .5 : 1); if (dayl > .1) { c.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const x = i * 150 - 60 + Math.sin(t * .22 + i * 2) * 26 - X * .9; c.globalAlpha = dayl * (.55 + .4 * Math.sin(t * .5 + i * 1.7)); c.drawImage(img.beam, I(x), Math.max(wl, wl)); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  const vis = (x, y, r) => x > -r && x < W + r && y > -r && y < H + r;
  for (const [p, px] of z.plants) { const im = img[p], fw = im.width / 6, y = gy(z, px) - im.height - Y, x = px - fw / 2 - X; if (vis(x, y, 130)) c.drawImage(im, (I(t * 5 + px) % 6) * fw, 0, fw, im.height, I(x), I(y), fw, im.height); }
  for (const f of F.fish) if (f !== F.ff) { const x = f.x - X, y = f.y - Y; if (vis(x, y, Math.max(f.w,160))) drawFish(f, x, y); }
  spots(t, X, Y, vis);
  for (const b of F.bub) c.drawImage(img.bubbles, b.k * 16, 0, 16, 16, I(b.x - X - 8), I(b.y - Y - 8), 16, 16);
  // เรือ คน คันเบ็ด
  const ha = hand(), by = z.boatY + ha.b - Y, bx = BX - X, bi = img[z.boat], na = n * .42; const pose = F.phase === 'fight' ? (F.press ? 1 : 0) : F.phase === 'charge' ? 2 : F.phase === 'card' ? 3 : F.phase === 'back' ? 1 : 0;
  mates(t, z, X, Y, ha.b, na, w, 0); mates(t, z, X, Y, ha.b, na, w, 1);
  if (by < H && by > -200) {
    const man = () => { trim(S.wear, bx + z.seatX - 72, by + z.seatY - 2, na, w); c.drawImage(tinted(figure(dressed(S.av), styledWear(S.wear), pose, I(t * (pose === 1 ? 10 : 2.2)) % 4), FW, FH, '#0a1440', na, w), I(bx + z.seatX - 48), I(by + z.seatY - 27)); }; const rf = rodFrame(), R_ = meta.rods, lv = g('rod').i;
    const ax=I(bx),ay=I(by-z.boatY-ah+5);
    // Face the bow and the free casting space to the right.
    const hull=()=>{c.save();c.translate(ax+aw,ay);c.scale(-1,1);c.drawImage(sprite(5),0,0,aw,ah);c.restore()};
    if(amber)hull();
    c.save();c.translate(deckShift,-deckLift);
    man();
    if(F.phase!=='card'){
      const skin=costume.worn[7]===8?8:costume.worn[5]===6?6:0;
      if(skin){
        const end=tip();
        winterRod(c,skin,I(ha.x-X),I(ha.y-Y),I(end.x-X),I(end.y-Y),t);
      }else c.drawImage(img.rods, rf * R_.cell, lv * R_.cell, R_.cell, R_.cell, I(ha.x - X - R_.ox), I(ha.y - Y - R_.oy), R_.cell, R_.cell);
    }
    c.restore();
    c.save();
    if(amber){
      // The gunwale is in front of the boots, while the cabin stays behind the angler.
      c.beginPath();c.rect(ax,ay+I(ah*.76),aw,ah);c.clip();
      hull();
    }else if(costume.worn[4]===10){
      const small=z.bw===150;
      c.drawImage(tinted(img.boat6,210,130,'#0a1440',na,w),I(bx+z.seatX-(small?78:124)),I(by+z.seatY-26),small?155:210,130);
    }else c.drawImage(tinted(bi, bi.width, bi.height, '#0a1440', na, w), I(bx), I(by)); c.restore();
  }
  const tp = tip(), T = F.fight ? F.fight.T : 30;                                    // สายเบ็ด (เส้นเดียวที่ต้องวาดสด เพราะโค้งตามแรงตึง)
  if (F.phase !== 'card') { const x0 = tp.x - X + deckShift, y0 = tp.y - Y - deckLift, x1 = h.x - X, y1 = h.y - Y, sag = F.phase === 'fight' ? Math.max(0, 46 - T) * .8 : F.phase === 'wait' ? 10 : 2, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag; const hot = F.fight ? Math.max(0, 1 - F.fight.hp) : 0; c.fillStyle = F.fight ? `rgb(255,${I(255 - 190 * hot)},${I(245 - 200 * hot)})` : '#f4fff6'; c.globalAlpha = .9; const N = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.3 | 0; for (let i = 0; i <= N; i++) { const u = i / N, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), q = u * u; c.fillRect(I(a * x0 + b * mx + q * x1), I(a * y0 + b * my + q * y1), 1, 1); } c.globalAlpha = 1; }
  if (F.ff && F.fight) {
    const x=F.ff.x-X,y=F.ff.y-Y, cmd=F.fight.cmd;
    if(cmd && F.ff.s.id==='tidebloom') {
      for(const side of [-1,1]) drawFish({...F.ff,al:.48},x+side*70,y+side*38*Math.sin(t*4));
    }
    drawFish(F.ff,x,y);
  }
  if (F.phase !== 'card' && F.phase !== 'fight') { const jy = F.bob > 0 ? Math.sin(t * 40) * F.bob * 1.6 : 0; c.drawImage(img.hook, I(h.x - X - 6), I(h.y - Y + jy)); if(F.ring && !F.boss) c.drawImage(img['hunt-ring'],I(h.x-X-10),I(h.y-Y+11+jy),20,20); else { if(S.bait==='petal') c.drawImage(...itemTile(baitIcons.petal),I(h.x-X-9),I(h.y-Y+13+jy),17,17); else { let bi_ = meta.icons.indexOf(S.bait), bs = img.icons; if (bi_ < 0) { bi_ = meta.icons2.indexOf(S.bait); bs = img.icons2; } c.drawImage(bs, bi_ * 28, 0, 28, 28, I(h.x - X - 9), I(h.y - Y + 13 + jy), 17, 17); } } }
  if (S.lamp && F.phase !== 'card' && h.y > -30) c.drawImage(img.lamp, I(h.x - X - 10), I(h.y - Y - 30));
  if (wl > -20 && wl < H + 20) { const fr = I(t * 7) % 8; for (const p of z.pads) if (vis(p - X, wl, 100)) c.drawImage(img.lotuspad, I(p - X - 48), I(wl - 15 + Math.sin(t * 1.1 + p) * 1.2)); for (let x = -((X + 5000) % 128); x < W; x += 128) c.drawImage(img.surface, 0, fr * 14, 128, 14, x, wl - 5, 128, 14); }
  for (const e of F.fx) { const fr = Math.min(7, e.t / .72 * 8 | 0); if (e.t >= 0) c.drawImage(img.splash, fr * 72, 0, 72, 56, I(e.x - X - 36 * e.s), I(wl - 50 * e.s), 72 * e.s, 56 * e.s); }
  // ความมืด + แสง
  const deep = H + Y, a0 = n * .4, a1 = Math.min(.93, (z.murk + n * .42) * Math.min(1, Math.max(0, deep) / z.bed) ** 1.1 + n * .38); d.globalCompositeOperation = 'copy'; const gr = d.createLinearGradient(0, 0, 0, H), at = Math.max(0, Math.min(1, Y / z.bed)); gr.addColorStop(0, `rgba(6,12,40,${wl > 0 ? a0 * .55 : Math.min(.9, (z.murk + n * .42) * at ** 1.1 + n * .38)})`); gr.addColorStop(1, z.dark + Math.round(a1 * 255).toString(16).padStart(2, '0')); d.fillStyle = gr; d.fillRect(0, 0, W, H); d.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a = 1) => { d.globalAlpha = a; d.drawImage(img.glow, I(x - r), I(y - r), r * 2, r * 2); }; if (under || F.phase === 'charge') hole(h.x - X, h.y - Y, S.lamp ? 150 : 62, S.lamp ? 1 : .5); if (n > .1) hole(bx + z.seatX, by + z.seatY + 20, 90, .8 * n); if (pasGlow() && under) hole(h.x - X, h.y - Y, 130, .8); const gl = F.fish.filter(f => f.s.glow && f.al > .1); for (const f of gl) hole(f.x - X, f.y - Y, f.w * .75 + 16, .75 * f.al); for (const s of TRIP.spots) if (s.seen) hole(s.x - X, s.y - Y, 46, .8); if (F.ff && F.fight) hole(F.ff.x - X, F.ff.y - Y, 70 + F.ff.w * .55, .85); d.globalAlpha = 1; c.drawImage(dk, 0, 0);
  c.globalCompositeOperation = 'lighter'; if (img[z.id + '_glow']) { c.globalAlpha = .8 + .2 * Math.sin(t * 1.3); c.drawImage(img[z.id + '_glow'], X, top, W, Math.min(H, wi.height - top), 0, Math.max(0, wl), W, Math.min(H, wi.height - top)); c.globalAlpha = 1; } if (hasEvent('biolum', z.id)) for (let i = 0; i < 34; i++) { const bx_ = ((i * 197.3 + Math.sin(t * .3 + i) * 30 - X) % (W + 40) + W + 40) % (W + 40) - 20, by_ = ((i * 131.7 - Y - t * 5) % (H + 40) + H + 40) % (H + 40) - 20; if (by_ > wl) { c.globalAlpha = .5 + .5 * Math.sin(t * 2.2 + i * 1.9); c.drawImage(img.motes, 64, 0, 16, 16, I(bx_), I(by_), 16, 16); } } c.globalAlpha = 1; const lum = n * .5 + .18 + (z.bed * (z.fk || 1) > 1100 ? .25 : 0); for (const f of gl) { c.globalAlpha = .3 * lum * f.al; const r = f.w * .6 + 20; c.drawImage(glowOf(f.s.glow), I(f.x - X - r), I(f.y - Y - r), r * 2, r * 2); } if (S.lamp && under) { c.globalAlpha = .16 + .2 * n; c.drawImage(glowOf('#ffd890'), I(h.x - X - 80), I(h.y - Y - 96), 160, 160); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (F.zap > 0 && F.ff) { c.globalAlpha = F.zap / .35; c.drawImage(img.bolt, I(F.ff.x - X - 35), I(F.ff.y - Y - 150)); c.globalAlpha = 1; } if (F.frz > 0 && F.ff) for (let i = 0; i < 8; i++) c.drawImage(img.motes, 16, 0, 16, 16, I(F.ff.x - X - 8 + Math.cos(i * .8 + t) * F.ff.w * .4), I(F.ff.y - Y - 8 + Math.sin(i * .8 + t) * F.ff.h * .5), 16, 16);
  for (const i of F.ink) if (i.t > 0) { const f = Math.min(5, i.t * 9 | 0), r = 60 * i.s; c.globalAlpha = Math.min(1, (3.6 - i.t) / 1.4); c.drawImage(img.ink, f * 120, 0, 120, 120, I(i.x * W - r), I(i.y * H - r), I(r * 2), I(r * 2)); } c.globalAlpha = 1;
  if(costume.worn[6]&&F.phase==='fight') for(let j=0;j<7;j++)
    c.drawImage(sprite(7),I(h.x-X+35*Math.cos(t+j)),I(h.y-Y+26*Math.sin(t+j)),12,12);
  const mark=echo(), beat=F.fight?.cmd;
  if(mark?.id==='volteel') {
    c.globalAlpha=.6+.35*Math.sin(t*9);
    c.drawImage(img.bolt,I(Math.min(W-40,mark.x-X)-35),wl-144,70,150);
    c.globalAlpha=1;
  }
  if(F.ff?.s.id==='tidebloom' && (!beat || beat.w<=0 && beat.step===beat.real)) {
    for(let i=0;i<5;i++){
      const x=I(F.ff.x-X+Math.cos(t*3+i*1.25)*67),y=I(F.ff.y-Y+Math.sin(t*3+i*1.25)*39);
      c.fillStyle='#ffbf44'; c.fillRect(x-5,y-2,9,5); c.fillRect(x+4,y-3,3,7);
      c.fillStyle='#ffffae'; c.fillRect(x-4,y-2,6,2);
    }
  }
  if(beat && F.ff.s.id==='moonveil') {
    c.fillStyle='rgba(2,4,20,.96)'; c.fillRect(0,0,W,H);
    const x=I(h.x-X),y=I(h.y-Y);
    c.strokeStyle=beat.pulse?'#fffbe3':'#a9b3e6'; c.lineWidth=beat.pulse?3:1;
    c.beginPath(); c.moveTo(tp.x-X,tp.y-Y);
    c.quadraticCurveTo(x-45,y+(beat.pulse?-65:38),x,y); c.stroke(); c.lineWidth=1;
    c.drawImage(img.hook,x-6,y);
  }
  if(beat && F.ff.s.id==='volteel' && beat.w<=0) c.drawImage(img.bolt,I(h.x-X-35),I(h.y-Y-140));
  if(beat && F.ff.s.id==='frosttitan') for(let i=0;i<6+beat.ice*16;i++)
    c.drawImage(img.motes,16,0,16,16,I(h.x-X-8+44*Math.cos(i*2+t)),I(h.y-Y-8+32*Math.sin(i*2+t)),16,16);
  if (F.fight?.boss && F.fight.ph === 2 && F.fight.spec.fx === 'heat') { c.globalAlpha = .13 + .07 * Math.sin(t * 5); c.fillStyle = '#ff4a10'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  const q = F.suitor; if (q && q.mode === 'fake') { c.filter = 'grayscale(1) brightness(.75)'; c.drawImage(img.bang, I(h.x - X - 13), I(h.y - Y - 46)); c.filter = 'none'; } if (q && q.mode === 'bite') c.drawImage(img.bang, I(h.x - X - 13), I(h.y - Y - 50 + Math.sin(t * 24) * 3)); else if (q && q.mode === 'nib') c.drawImage(img.spark, 14, 0, 14, 14, I(h.x - X - 7), I(h.y - Y - 18), 14, 14);
  if (F.fight && (F.fight.mode === 'tell' || F.fight.mode === 'burst')) c.drawImage(img.bang, I(h.x - X - 13 + F.ff.dir * 14), I(Math.max(44, h.y - Y - 46 + Math.sin(t * 24) * 3)));
  if (F.phase === 'idle' || F.phase === 'charge' || F.phase === 'wait') { const y = S.depth * z.ppm - Y; if (y > wl + 6 && y < H) { c.fillStyle = '#fff6c0'; for (let x = I(t * 6) % 9 - 9; x < W; x += 9) { c.globalAlpha = .35; c.fillRect(x, I(y), 4, 1); } c.globalAlpha = 1; } }
}
const pasGlow = () => g('rod').passive?.id === 'lureglow'; const gc = {}; function glowOf(col) { if (!gc[col]) { const [a, x] = mk(); a.width = a.height = 256; x.drawImage(img.glow, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 256, 256); gc[col] = a; } return gc[col]; }
let pingT = 0, pings = [];
export function sonar(cv2, t, onRare) {
  const x = cv2.getContext('2d'), w = cv2.width, h = cv2.height, lv = S.gear.sonar, z = F.z; x.fillStyle = '#06282c'; x.fillRect(0, 0, w, h); x.fillStyle = '#0d4a48'; for (let i = 1; i < 4; i++) x.fillRect(0, I(h * i / 4), w, 1); const wd = z.bed + 60, fx = v => I(v / z.w * w), fy = v => I(v / wd * h), a = meta[z.id + '_ground']; x.fillStyle = '#1c7a66'; for (let i = 0; i < w; i++) { const y = fy(a[I(i / w * (z.w - 1))]); x.fillRect(i, y, 1, h - y); }
  const sw = (t * 46) % (w + 14); x.fillStyle = 'rgba(80,255,190,.22)'; x.fillRect(I(sw), 0, 2, h); const R = { rare: '#5cc4ff', epic: '#d490ff', legendary: '#ffc93c', mythic: '#ff6f8b', boss: '#ff5a4a' };
  for (const f of F.fish) { if (f.al < .4) continue; const X = fx(f.x), Y = fy(f.y), big = lv >= 2 ? (f.w > 150 ? 6 : f.w > 90 ? 4 : f.w > 45 ? 3 : 2) : 2, r = R[f.s.rarity]; x.fillStyle = lv >= 4 && r ? r : f.s.rarity === 'uncommon' && lv >= 4 ? '#8ce36b' : '#a8ffd2'; x.fillRect(X - (big >> 1), Y - (big > 3 ? 1 : 0), big, big > 3 ? 3 : 2); if (lv >= 3 && r) { const k = (t * 1.3) % 1, q = 3 + k * 6; x.strokeStyle = lv >= 4 ? r : '#ffe58a'; x.globalAlpha = 1 - k; x.strokeRect(I(X - q) + .5, I(Y - q) + .5, I(q * 2), I(q * 2)); x.globalAlpha = 1; if (!f.png) { f.png = 1; onRare(f); } } }
  x.fillStyle = '#ffd04a'; for (const s of TRIP.spots) if (!s.done && (s.seen || has('compass')) && (t * 2 | 0) % 2) x.fillRect(fx(s.x) - 1, fy(s.y) - 1, 3, 3);
  const mark=echo();
  if(mark) {
    const mx=fx(mark.x),my=fy(mark.y),r=4+I(t*6)%6;
    x.strokeStyle=x.fillStyle='#fff593'; x.strokeRect(mx-r+.5,my-r+.5,r*2,r*2);
    x.fillRect(mx-3,my-1,7,3); x.fillRect(mx-1,my-3,3,7);
  }
  x.fillStyle = '#ff7a5c'; const hy = fy(Math.max(0, F.hook.y)), hx = fx(F.hook.x); if (F.phase === 'wait' || F.phase === 'fight') { x.fillRect(hx, 0, 1, hy); x.fillRect(hx - 1, hy, 3, 2); } x.fillStyle = 'rgba(255,240,160,.5)'; x.fillRect(0, fy(S.depth * z.ppm), w, 1);
}

