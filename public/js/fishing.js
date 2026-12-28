import {costume} from './collection.js';
import {specimen} from './rules.js';
import {giant,attraction,trait,mythicScale} from '../data/giants.js';
import {V} from './render.js';
import {challenge,fightDistance,celebrations,eligible} from '../data/fair.js';
import {byZone,flowers,blocked,budding,targetDepth,aim} from '../data/legends.js';
import {weatherId, SIM, level} from './state.js';
import { keeper, bottom } from '../data/hunt.js';
import { record, push, rpc, cloud, clash } from './save.js';
import { fightGear, fightRandom, catchBonus } from './rules.js';
let castId=0;
function ticket() {
  const n=++castId, code=cloud.code;
  F.scent=0; F.worn=SIM.on?costume.worn:[]; F.ticket=null; F.requesting=!!code;
  F.huntCast=!F.boss && F.z.id==='pond' && S.depth>=bottom
    ? (F.ring && S.hunt===1 ? 'keeper' : !S.hunt && S.bait==='dough' && phase()==='day' ? 'carrier' : '') : '';
  F.signal=null;
  F.racing=!!(F.contest && !F.boss && !F.tracking && !F.ring);
  if(F.racing) F.huntCast='contest';
  if(F.tracking && !F.boss) {
    const l=byZone(F.z.id), reason=blocked(l,S,F.storm), target=aim(l.id,F.t);
    const miss=target!=null && Math.abs(F.power-target)>.115;
    if(reason || miss || S.depth!==targetDepth(l,S)) {
      F.phase='idle'; F.requesting=false;
      on.huntHint?.(reason || (miss?'พลาดจุดสัญญาณ ลองโยนใหม่':'เปิดสมุดแล้วตามรอยใหม่เพื่อตั้งความลึก'));
      return;
    }
    F.huntCast=budding(l,S)?flowers[S.bait]:l.id;
    F.signal={power:F.power,at:F.t,depth:S.depth,bait:S.bait};
  }
  F.huntWait=0;
  if(SIM.on) { F.ticket=crypto.randomUUID(); F.requesting=false; return; }
  const issue=async()=>{
    if(!F.huntCast) {
      const issued=await rpc('tl_giant_cast',{p_code:code,p_zone:F.z.id});
      if(n===castId && code===cloud.code && issued) {
        F.worn=issued.worn;
        costume.worn=issued.worn;
      }
      return issued?.ticket;
    }
    const kind=F.huntCast;
    if(!await push() || n!==castId || !F.on || clash || code!==cloud.code) return null;
    if(F.racing) return rpc('tl_contest',{p_code:code,p_zone:F.z.id});
    return rpc(F.signal?'tl_legend_cast':'tl_hunt_cast',{p_code:code,p_kind:kind});
  };
  if(code && !clash) issue().then(id=>{
    if(n===castId && code===cloud.code) F.ticket=id;
  }).catch(()=>{}).finally(()=>{ if(n===castId) F.requesting=false; });
}
// การตกปลา: ประชากรปลาในน้ำ พฤติกรรมว่าย/ตอด/กัด โยนเบ็ด และเชื่อมกับ fight.js
import { S, T, N, g, pas, has, mod, power, speed, tough, passives, bossPull, phase, weather, events, fishNow, rollSize, ORDER, rodPower } from './state.js'; import * as TR from './trip.js'; import { FISH, RARITY } from '../data/fish.js'; import { ZONE } from '../data/zones.js'; import { newFight, stepFight, HI } from './fight.js'; import { meta } from './assets.js'; import { sfx } from './audio.js';
export const BX = 12;                                                             // ตำแหน่งเรือ
export const F = { on: false, phase: 'idle', z: null, fish: [], hook: { x: 0, y: 0, vx: 0, vy: 0 }, power: 0, press: false, up: false, down: false, fx: [], bub: [], ink: [], shake: 0, t: 0, vy: 0, rough: 1, pole: 0, twitch: 0, suitor: null, fight: null, bob: 0, msg: null, caught: null, evT: 8 };
const R = (a, b) => a + Math.random() * (b - a), RI = (a, b) => Math.floor(R(a, b + .999)), cl = (v, a, b) => Math.min(b, Math.max(a, v));
export let on = {}; export const listen = o => { on = o; };
const gnd = x => meta[F.z.id + '_ground'][cl(Math.round(x), 0, F.z.w - 1)];
export const maxM = () => Math.min(F.z.xmas ? 1e4 : Math.max(g('line').depth, S.zones.includes(F.z.id) ? 0 : F.z.tiers[0].to), F.z.tiers.at(-1).to);
export const tierOf = m => { const i = F.z.tiers.findIndex(t => m <= t.to); return i < 0 ? F.z.tiers.length - 1 : i; };
export function hand() { const b = Math.round(Math.sin(F.t * (F.rough > 1 ? 1.9 : 1.3)) * 1.4 * (F.rough || 1)); return { x: BX + F.z.seatX + 14, y: F.z.boatY + F.z.seatY + 41 + b, b }; }
export function rodFrame() { if (F.phase === 'charge') return 1; if (F.pole > 0) return 2; if (F.phase === 'fight') { const T = F.fight.T; return T < 28 ? 0 : T < 45 ? 3 : T < 62 ? 4 : T < 82 ? 5 : 6; } return F.bob > .02 ? 3 : 0; }
export function tip() { const h = hand(), f = meta.rods.frames[rodFrame()]; return { x: h.x + f[1], y: h.y + f[2] }; }
export function enter(zone) { F.contest=F.racing=false; F.tracking=false; F.storm=weatherId(zone)==='storm'; F.ring=false; F.huntCast=''; F.local=F.destination==null?null:FISH.filter(f=>f.zone===zone&&eligible(f))[F.destination]?.id;
  F.destination=null; F.z = ZONE[zone]; S.zone = zone; Object.assign(F, { on: true, phase: 'idle', fish: [], suitor: null, fight: null, fx: [], ink: [], bub: [], evT: 6, caught: null, press: false, boss: null, bossT: 0 }); if (meta.fish) S.depth = cl(S.depth, 40 / F.z.ppm, maxM()); for (let t = 0; t < F.z.tiers.length; t++) { let n = 0; while (F.fish.filter(f => f.tier === t).length < quota(t) && n++ < 30) spawn(t, true); } restHook(); TR.ground(gnd, () => maxM() * F.z.ppm); TR.start(zone); }
export function leave() { F.contest=F.racing=false; F.destination=null; F.on = false; F.boss = null; F.fight = null; F.suitor = null; }
function restHook() { const t = tip(); F.hook.x = t.x + 1; F.hook.y = t.y + 22; }
const quota = t => SIM.on ? +(!SIM.f.hunt && t === SIM.f.tier) : (F.z.id === 'pond' || F.z.id === 'reef' ? 6 : 5) * (events(F.z.id).some(e => e.school) ? 1.7 : 1) / (F.z.fk || 1) + (t === 1 ? 1 : 0);
function spawn(tier, inside, min = 0) {
  if (SIM.on) { if (!SIM.f.hunt && !F.fish.some(q => q.s === SIM.f)) add(SIM.f, inside); return; }                                                    // ปลาทั่วไปว่ายข้ามชั้นได้ ชั้นลึกจึงไม่เหลือแต่ปลาหายาก
  const ev = events(F.z.id), wt = weather(F.z.id), pool = [], w = [], isN = phase() === 'night';
  for (const f of FISH) {
    if (f.zone !== F.z.id || !fishNow(f)) continue; const o = ORDER.indexOf(f.rarity), big = o >= 4; if (o < min) continue; if ((big || f.event) && F.fish.some(q => q.s === f)) continue;
    let k = f.tier === tier || min ? 1 : o < 2 && !f.event ? (f.tier === tier - 1 ? .42 : f.tier === tier + 1 ? .16 : 0) : 0; if (!k) continue;
    if (o >= 3 && has('whisper')) k *= 1.6; if (o >= 2) { k *= (wt.rare || 1) * (1 + mod('rare') / 100); for (const e of ev) k *= e.rare || 1; } if (f.time === 'night' && isN) for (const e of ev) k *= e.night || 1; if (f.glow) for (const e of ev) k *= e.glow || 1;
    if (f.season || f.weather) k *= (big ? 4 : 1.7) * (pas('season') ? 2.5 : 1); if (f.event) k *= pas('twin') ? 2.5 : 1; if(f.id===F.local) k*=3;
    if(pas('trail_bamboo')&&!S.dex[f.id]) k*=1.5;
    if(pas('trail_jadeite')&&f.id===F.local) k*=1.8;
    if(pas('trail_ocean')&&f.tier===1) k*=1.6;
    if(pas('trail_nightf')&&f.time==='night') k*=1.8;
    if(pas('trail_sun')&&f.time==='day') k*=1.6;
    pool.push(f); w.push(RARITY[f.rarity].w * k);
  }
  if (!pool.length) return; let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while ((r -= w[i]) > 0 && i < w.length - 1) i++; add(pool[i], inside, 0, tier);
}
export function add(s, inside, size, tier = s.tier) {
  const z = F.z, a = (tier ? z.tiers[tier - 1].to : .9) * z.ppm, b = z.tiers[tier].to * z.ppm, m = meta.fish[s.id], n = Math.random() < .55 ? RI(1, s.school) : 1, bx = R(z.bw + 40, z.w - 150); let y0 = R(a + (s.move === 'bottom' ? (b - a) * .35 : 14), Math.max(a + 20, b - 24)); if (s.id === 'whale') y0 = z.tiers[2].to * .71 * z.ppm; y0 = Math.min(y0, Math.max(a + 20, z.bed - m.box[3] * .5 - 16));
  for (let i = 0; i < n; i++) { const sz = size || rollSize(z.id), sc = cl(Math.sqrt(sz), .85, 1.22), d = Math.random() < .5 ? 1 : -1; const f = { s, tier, sz, sc, weatherSize:weather(z.id).size||1, spawnDay:S.day, spawnMin:S.min, x: bx + i * R(-34, 34), y: y0 + i * R(-12, 12), y0, dir: d, v: 0, vy: 0, t: R(0, 9), ph: R(0, 6), mode: 'swim', life: R(32, 75) + (s.event ? 60 : 0), al: inside ? 1 : 0, w: m.box[2] * sc, h: m.box[3] * sc, a, b, dash: 0 }; F.fish.push(f); }
}
const SP = { dart: 20, float: 7, slow: 12, bottom: 9, hover: 4, glide: 22, fast: 58, slither: 17 };
function swim(f, dt) {
  const s = f.s; f.t += dt * (f.mode === 'flee' ? 2.4 : 1); f.life -= dt; let sp = SP[s.move];
  if (s.move === 'dart') { f.dash -= dt; if (f.dash < -R(.8, 2.4)) f.dash = R(.25, .6); sp *= f.dash > 0 ? 3 : .5; }
  if (f.mode === 'flee') { sp = 130; f.al -= dt * .8; }
  if (f.life < 0) f.al -= dt * .7; else if (f.mode !== 'flee') f.al = Math.min(1, f.al + dt * .9);
  if (SIM.on && F.phase === 'wait' && f.mode === 'swim' && Math.abs(F.hook.x - f.x) > 60) { f.dir = F.hook.x > f.x ? 1 : -1; sp = 70; }          // โหมดจำลอง: ว่ายมาหาเบ็ดเลย ไม่ต้องรอสุ่มผ่าน
  f.v += (f.dir * sp - f.v) * Math.min(1, dt * 3); f.x += f.v * dt;
  const wob = s.move === 'hover' ? 16 : s.move === 'float' ? 8 : 5, ty = f.y0 + Math.sin(f.t * .55 + f.ph) * wob; f.y += (Math.min(ty, gnd(f.x) - f.h / 2 - 1) - f.y) * Math.min(1, dt * 1.6);
  const nx = f.x + f.dir * (f.w * .5 + 8); if (f.mode === 'swim' && (nx < 24 || nx > F.z.w - 24 || gnd(nx) < f.y + 6 || Math.random() < dt * .05)) f.dir = nx < F.z.bw + 50 ? 1 : nx > F.z.w - 170 ? -1 : -f.dir;
}
export const mouth = f => ({ x: f.x + f.dir * (f.w * .5 - 3), y: f.y + (f.s.id === 'horse' ? -f.h * .3 : 1) });
function approach(f) {
  if(f.rollTicket!==F.ticket) {
    f.rollTicket=F.ticket;
    f.roll=specimen(F.ticket,f.s,F.worn,f.weatherSize);
  }
  return f.roll;
}
function reveal(f) {
  const {s,mu}=approach(f);
  const sc=giant(s)?1.65:cl(Math.sqrt(s),.85,1.22);
  f.w*=sc/f.sc; f.h*=sc/f.sc;
  Object.assign(f,{sz:s,sc,mu});
}
function emerge(f,h,dir) {
  const scale=mythicScale[f.s.id];
  if(!scale) return;
  // Target widths reference a 60px ordinary fish, bounded by the mobile viewport.
  const k=Math.min(60*scale/f.w,V.W*.74/f.w,V.H*.52/f.h);
  f.sc*=k; f.w*=k; f.h*=k;
  f.x=h.x-dir*(f.w/2+155); f.y=h.y-38; f.emerge=0;
}
const pref = f => f.s.rarity==='mythic' ? f.s.bait[S.bait] || 0 : attraction(S.bait,f.s.kg*approach(f).s**2.6) ?? ordinary(f);
const ordinary = f => S.bait==='petal' ? (f.s.id===F.local ? 1.6 : .12) : f.s.bait[S.bait] ?? .04;
// ---------- บอส: เรียกมา -> ว่ายเข้าหาเบ็ด -> ตอดหลอกกินเหยื่อ -> กัดจริง
export function callBoss(b) { for (const f of F.fish) flee(f); const m = meta.fish[b.id], z = F.z, sc = Math.min(1, z.w / 900); const f = { s: b, tier: 1, sz: 1, sc, x: z.w - 60, y: Math.min(z.bed * .55, 420), y0: Math.min(z.bed * .55, 420), dir: -1, v: 0, vy: 0, t: 0, ph: 0, mode: 'swim', life: 9999, al: 0, w: m.box[2] * sc, h: m.box[3] * sc, a: 0, b: z.bed, dash: 0 }; F.fish.push(f); F.boss = { f, b, tries: 3, t: 0 }; F.suitor = null; F.shake = 1; sfx.thunder(); }
function bossGone(why) { if (!F.boss) return; const b = F.boss.b; F.boss.f.mode = 'flee'; F.boss.f.life = 2; F.boss = null; on.bossLost?.(b, why); }
export const lucky = s => { for (let i = 0; i < (s.big ? 1 : 2); i++) { const n = F.fish.length; spawn(tierOf(Math.min(S.depth, maxM())), false, s.big ? 3 : 2); for (const f of F.fish.slice(n)) { f.x = cl(F.hook.x + R(-120, 160), F.z.bw + 60, F.z.w - 80); f.life = 90; } } };
export const shoal = s => { const p = FISH.filter(f => f.zone === F.z.id && fishNow(f) && ORDER.indexOf(f.rarity) < 3); for (let i = 0; i < 7; i++) { const n = F.fish.length, f0 = p[Math.random() * p.length | 0]; if (!f0) return; add(f0, false); for (const f of F.fish.slice(n)) { f.x = cl(s.x + R(-110, 110), F.z.bw + 60, F.z.w - 60); f.y0 = f.y = cl(s.y + R(-50, 30), 24, Math.max(30, gnd(f.x) - f.h)); f.life = 60; } } };
function hunt(dt) {                                                               // ปลาเห็นเหยื่อ -> เข้ามาดู -> ตอด -> กัดจริง
  const h = F.hook; let q = F.suitor; const lure = (g('sonar').lure || 1) * (weather(F.z.id).notice || 1) * (1 + mod('notice') / 220), glowRod = pas('lureglow'); if (F.boss && !q && F.boss.t <= 0) { q = F.suitor = F.boss.f; q.mode = 'look'; q.n = 3 + RI(0, 1); q.tm = .4; q.wait = 0; }
  if(F.racing && !F.boss && !q) {
    if(h.y<Math.min(35,S.depth*F.z.ppm*.6) || (F.huntWait+=dt)<1.1) return;
    const draw=challenge(F.ticket,F.z.id,FISH);
    const spec=FISH.find(s=>s.id===draw.id);
    const event=celebrations[F.contest-1];
    add({...spec,school:1,glow:event[3]},true,draw.size);
    q=F.suitor=F.fish.at(-1);
    const dir=h.x>F.z.w/2?1:-1;
    Object.assign(q,{x:h.x-dir*140,y:h.y+20,dir,mode:'look',n:1,tm:.4,wait:0,mark:'contest'});
    on.huntHint?.('สายพันธุ์เทศกาล · '+event[2]+' '+spec.name);
    return;
  }
  if(F.signal && F.huntCast && !F.boss && !q) {
    const l=byZone(F.z.id), why=blocked(l,S,F.storm), moon=l.id==='moonveil';
    if(why || S.depth!==F.signal.depth || S.bait!==F.signal.bait) {
      reelIn(); on.huntHint?.(why||'เหยื่อหรือระดับสายเปลี่ยน ลองตามรอยใหม่'); return;
    }
    if(gnd(h.x)-8<S.depth*F.z.ppm-4) { reelIn(); on.huntHint?.('น้ำตื้นเกินไป ลองโยนใหม่'); return; }
    if(Math.abs(h.y-S.depth*F.z.ppm)>4 || moon && (F.twitch>0 || F.up || F.down)) {
      F.huntWait=0; return;
    }
    if((F.huntWait+=dt)<(moon?3:.85)) return;
    const spec=budding(l,S)?FISH.find(f=>f.id===F.huntCast):l;
    add({...spec,school:1},true,1);
    q=F.suitor=F.fish.at(-1);

    const dir=h.x>F.z.w/2?1:-1;
    Object.assign(q,{x:h.x-dir*150,y:h.y-48,dir,mode:'look',n:l===spec?2:1,tm:.5,wait:0,mark:F.huntCast});
    emerge(q,h,dir);
    on.huntHint?.(l===spec?l.move_+' · รอตวัดเมื่อกัดจริง':'กลีบเรืองแสงลอยมาแล้ว');
    return;
  }
  if(F.huntCast && !q && !F.boss) {
    if(S.depth<bottom || h.y<bottom*F.z.ppm-3) { F.huntWait=0; return; }
    if((F.huntWait+=dt)<1.2) return;
    const guardian=F.huntCast==='keeper', spec=guardian?keeper:FISH.find(f=>f.id==='coin');
    if(!guardian && phase()!=='day') { reelIn(); on.huntHint?.('แสงแดดลับแล้ว ลองใหม่ตอนกลางวัน'); return; }
    add(spec,true,1);
    q=F.suitor=F.fish.at(-1);
    const dir=h.x>F.z.w/2?1:-1;
    Object.assign(q,{x:h.x-dir*150,y:h.y-58,dir,mode:'look',n:guardian?2:1,tm:.5,wait:0,mark:F.huntCast});
    emerge(q,h,dir);
    on.huntHint?.(guardian?'สองเสียงลวง รอจังหวะกัดจริง':'มีวงทองติดครีบปลา!');
  }
  if (S.lamp && !glowRod) for (const f of F.fish) if (f.s.lightShy && f.mode !== 'flee' && Math.hypot(f.x - h.x, f.y - h.y) < 120) { flee(f); if (q === f) q = F.suitor = null; on.shy?.(); }
  if(!q && !F.boss && !F.huntCast) {
    F.scent=(F.scent||0)+dt;
    if(F.scent<(S.bait==='marlin'?5:S.bait==='krill'?3:0)) return;
  }
  if (!q && !F.boss) { for (const f of F.fish) if (!f.mark && f.mode === 'swim' && f.al > .8) { const d = Math.hypot(f.x - h.x, f.y - h.y) - f.w * .3; if (d < 105 * lure * (F.twitch > 0 ? 1.35 : 1) && Math.random() < pref(f) * (pas('honey')?1.5:pas('jellyrod')&&f.s.glow?3:1) * RARITY[f.s.rarity].shy * (glowRod && ORDER.indexOf(f.s.rarity) > 1 ? 1.8 : 1) * (1 + mod('notice') / 100) * dt * (F.twitch > 0 ? 1.5 : .85)) { reveal(f); F.suitor = q = f; f.mode = 'look'; f.n = RI(...f.s.bite.nibble); f.tm = .3; break; } } return; } if (!q) return;
  if(q.s.hunt) q.emerge=Math.min(1,q.emerge+dt*.64);
  q.al = 1; q.life = Math.max(q.life, 5); q.t += dt;
  if (q.mode === 'look' || q.mode === 'back') {
    const off = q.mode === 'back' ? 20 : 4; if (Math.abs(h.x - q.x) > 12) q.dir = h.x > q.x ? 1 : -1; const m = mouth(q), dx = h.x - q.dir * off - m.x, dy = h.y - m.y, d = Math.hypot(dx, dy), v = Math.min(d * 2.6 + 14, q.s.boss ? 190 : 86); if (d > 2) { q.x += dx / d * v * dt; q.y += dy / d * v * dt; } q.tm -= dt; q.wait = (q.wait || 0) + dt;
    if (q.wait > 9 && !q.s.boss && !q.mark) { q.mode = 'swim'; q.y0 = q.y; q.wait = 0; F.suitor = null; return; }
    if (d < 6 && q.tm <= 0) { if (q.s.boss && q.n > 0 && Math.random() < .5) { q.n--; q.mode = 'fake'; q.tm = .8; F.bob = 1.1; sfx.fake(); on.fake?.(); if (S.bait !== 'worm' && Math.random() < .35) useBait(); } else if (q.n > 0 || Math.random() < q.s.bite.fake && !pas('song') && !pas('jingle')) { q.n--; q.mode = 'nib'; q.tm = .24; F.bob = .5; sfx.nib(); on.nib?.(); if (navigator.vibrate) navigator.vibrate(12); } else { q.mode = 'bite'; q.tm = q.win = q.s.bite.win * (pas('song') ? 1.6 : 1) * (1 + mod('win') / 100); F.bob = 1.6; sfx.bite(); on.bite?.(q); if (navigator.vibrate) navigator.vibrate([40, 30, 60]); } }
  } else if (q.mode === 'fake') { q.tm -= dt; const m = mouth(q); q.x += (h.x - m.x) * dt * 7; q.y += (h.y - m.y + Math.sin(F.t * 22) * 4) * dt * 7; if (q.tm <= 0) { q.mode = 'back'; q.tm = R(.5, 1); } }
  else if (q.mode === 'nib') { q.tm -= dt; const m = mouth(q); q.x += (h.x - m.x) * dt * 9; q.y += (h.y - m.y) * dt * 9; if (q.tm <= 0) { q.mode = 'back'; q.tm = q.s.bite.gap * R(.7, 1.3); } }
  else if (q.mode === 'bite') { q.tm -= dt; const m = mouth(q); h.y += 14 * dt; q.x += (h.x - m.x) * dt * 14; q.y += (h.y - m.y) * dt * 14; if (q.tm <= 0) { spook(q); F.suitor = null; F.lock = .6; F.bob = 0; if (!q.mark && S.bait !== 'worm' && Math.random() < .5) useBait(); on.miss?.(); sfx.lost(); } }
}
function spook(q) { if(q.mark) { F.huntWait=0; flee(q); return; } if (!q.s.boss) return flee(q); F.boss.tries--; F.boss.t = 1.6; if (F.boss.tries <= 0) return bossGone('spook'); q.mode = 'swim'; q.y0 = Math.min(F.z.bed * .7, F.hook.y + 90); q.dir = 1; on.bossTry?.(F.boss.tries); }
function flee(f) { f.mode = 'flee'; f.dir = f.x > F.hook.x ? 1 : -1; f.life = 2; }
function useBait() { if (S.bait === 'worm' || has('nobait') || (pas('mushroom') && Math.random()<.35)) return; record('bait',S.bait); S.baits[S.bait]--; if (S.baits[S.bait] <= 0) { S.baits[S.bait] = 0; on.noBait?.(S.bait); S.bait = 'worm'; } on.hud?.(); }
export function press() {
  if (!F.on || F.press) return; F.press = true; if (F.phase === 'fight' && F.fight) F.fight.taps++;
  if (F.phase === 'idle') {
    if(F.ring && !F.boss && S.depth<bottom) { on.huntHint?.('ปล่อยสายลงถึง 115 ม. ก่อนโยน'); F.press=false; return; }
    if ((!F.ring || F.boss) && S.box.length >= g('box').cap) { on.full?.(); F.press = false; return; } F.phase = 'charge'; F.power = 0; F.cT = 0; }
  else if (F.phase === 'wait') {
    const q = F.suitor; if (F.lock > 0) return;
    if (q?.mode === 'bite') { F.suitor = null; if(!q.mark) useBait(); else if(q.s.legend && !has('nobait') && --S.baits[S.bait]<=0) { on.noBait?.(S.bait); S.bait='worm'; } const t = tip(), d = F.racing ? fightDistance : Math.hypot(F.hook.x - t.x, (F.hook.y - 6) * (F.z.fk || 1)) + 10; const gear=fightGear(q.s,q.sz,F.worn);
      if(!q.mark&&!q.s.boss) q.mu=specimen(F.ticket,q.s,F.worn).mu;
      if(gear.overload) on.huntHint?.('เกินพิกัด '+gear.cap+' กก. · ผ่อนสายตอนปลาพุ่ง');
      F.trace={contest:F.racing,hunt:q.mark==='contest'?undefined:q.mark,signal:F.signal?{...F.signal,still:F.huntWait}:undefined,id:q.s.id,s:q.sz,d,ticket:F.ticket,frames:[],spawnDay:q.spawnDay,spawnMin:q.spawnMin,hookDay:S.day,hookMin:S.min,partyPower:N.power};
      F.fight = newFight(q.s,q.sz,gear,d,fightRandom(F.ticket)); F.fight.ext = true; F.ff = q; F.f0 = { x: F.hook.x, y: F.hook.y }; F.off = { x: 0, y: 0 }; F.phase = 'fight'; F.bob = 0; q.mode = 'fight'; sfx.hook(); on.hook?.(q); }
    else if (q && ['nib', 'back', 'fake'].includes(q.mode)) { spook(q); F.suitor = null; F.lock = .5; on.early?.(); sfx.lost(); }
    else { F.twitch = 1.6; F.bob = .35; F.hook.vy = -46; sfx.click(); }
  }
}
export function release() { if (!F.press) return; F.press = false; if (F.phase === 'charge') { ticket(); if(F.phase==='idle') return; F.phase = 'fly'; F.pole = .5; const t = tip(); F.hook.x = t.x; F.hook.y = t.y; const X = BX + F.z.bw + 24 + F.power * Math.min(560, F.z.w - F.z.bw - 190), T = .75; F.hook.vx = (X - t.x) / T; F.hook.vy = (2 - t.y - .5 * 420 * T * T) / T; sfx.cast(); on.cast?.(F.power); } }
export function reelIn() { if (F.phase === 'wait') { if (F.suitor) { F.suitor.mode = F.suitor.mark?'flee':'swim'; F.suitor.y0 = F.suitor.y; F.suitor = null; } F.phase = 'back'; } }
export function splash(x, big) { F.fx.push({ k: 'splash', x, t: 0, s: big ? 1.6 : 1 }); (big ? sfx.big : sfx.splash)(); }
const bubble = (x, y, n = 1) => { for (let i = 0; i < n && F.bub.length < 90; i++) F.bub.push({ x: x + R(-8, 8), y: y + R(-6, 6), k: RI(0, 3), v: R(16, 38), p: R(0, 6) }); };
export function finish() { F.phase = 'idle'; F.caught = null; F.fight = null; F.ff = null; }
export function step(dt) {
  F.t += dt; F.zap = Math.max(0, (F.zap || 0) - dt); F.frz = Math.max(0, (F.frz || 0) - dt); F.pole -= dt; F.twitch -= dt; F.lock = (F.lock || 0) - dt; F.bob = Math.max(0, F.bob - dt * (F.suitor?.mode === 'bite' ? .3 : 1.6)); F.shake = Math.max(0, F.shake - dt * 2.5);
  const z = F.z, h = F.hook, mv = (F.down ? 1 : 0) - (F.up ? 1 : 0);
  if (mv && !F.suitor?.mark && (F.phase === 'idle' || F.phase === 'wait')) { S.depth = cl(S.depth + mv * dt * (z.bed * .2 / z.ppm), Math.min(.6, 20 / z.ppm), maxM()); on.hud?.(); }
  for (const f of F.fish) if (f.mode === 'swim' || f.mode === 'flee') swim(f, dt);
  F.fish = F.fish.filter(f => f.al > -.02 || f === F.ff);
  if (F.boss) F.boss.t -= dt; if (F.ticket && !F.huntCast && (F.phase === 'wait' || F.phase === 'fight')) TR.nearSpots(h, dt, F.phase === 'wait', F.ticket);
  F.sT = (F.sT || 0) - dt; if (F.sT < 0 && !F.boss) { F.sT = 1.1; const c = [0, 0, 0]; for (const f of F.fish) { c[f.tier]++; if (f.mode === 'swim' && !fishNow(f.s) && Math.random() < .2) f.life = 0; } c.forEach((n, t) => { if (n < quota(t)) spawn(t); }); if (!SIM.on && Math.random() < (pas('twin') ? .08 : .032)) { const e = FISH.filter(f => f.event && f.zone === z.id && fishNow(f) && !F.fish.some(q => q.s === f)); if (e.length) add(e[Math.random() * e.length | 0]); } }
  if (Math.random() < dt * 1.2) bubble(R(60, z.w - 60), R(Math.max(60, F.vy), F.vy + 360));
  for (const b of F.bub) { b.y -= b.v * dt; b.x += Math.sin(F.t * 3 + b.p) * 6 * dt; } F.bub = F.bub.filter(b => b.y > 3);
  for (const e of F.fx) e.t += dt; F.fx = F.fx.filter(e => e.t < .72); for (const i of F.ink) i.t += dt; F.ink = F.ink.filter(i => i.t < 3.6);
  if (F.phase === 'idle' || F.phase === 'charge') { const t = tip(); h.x += (t.x + 1 - h.x) * .4; h.y += (Math.min(t.y + 24, -4) - h.y) * .4; }
  if (F.phase === 'charge') { F.cT += dt; F.power = 1 - Math.abs(1 - (F.cT / .95) % 2); }
  if (F.phase === 'fly') { h.vy += 420 * dt; h.x += h.vx * dt; h.y += h.vy * dt; if (h.y >= 2) { h.y = 2; h.vy = 0; F.phase = 'wait'; splash(h.x); on.land?.(); } }
  if (F.phase==='wait' && !F.ticket) {
    if(!F.requesting) { reelIn(); on.offline?.(); }
    return;
  }
  if (F.phase === 'wait') { const ty = Math.min(S.depth * z.ppm, gnd(h.x) - 8), v = ty > h.y ? Math.max(78, ty * .32) : -Math.max(g('reel').speed * 1.2, ty * .2); h.vy += (0 - h.vy) * Math.min(1, dt * 5); if (Math.abs(ty - h.y) > 2) h.y += cl((ty - h.y) * 4, -Math.abs(v), Math.abs(v)) * dt; h.y += h.vy * dt; h.y = Math.max(3, h.y); hunt(dt); }
  if (F.phase === 'back') { const t = tip(), dx = t.x - h.x, dy = (h.y > 4 ? 4 : t.y + 20) - h.y, d = Math.hypot(dx, dy), v = 170 + g('reel').speed * 1.8 + h.y * .5; if (d < 8 || h.y <= 5 && Math.abs(dx) < 40) { if (h.y > 0) splash(h.x); F.phase = 'idle'; } else { h.x += dx / d * v * dt; h.y += dy / d * v * dt; } }
  if (F.phase === 'fight') fightStep(dt);
}
function fightStep(dt) {
  const flags=(F.press?1:0) | (S.lamp && !pas('lureglow')?2:0) | (F.fight.aided?4:0);
  F.fight.aided=false;
  F.trace.frames.push([dt,flags,F.fight.taps]);
  const f = F.fight, q = F.ff, k = f.k, out = stepFight(f, dt, F.press, { light: S.lamp && !pas('lureglow') }), t = tip(); if (SIM.on && out) SIM.log.push({ id: q.s.id, out, sec: f.age, hp: f.hp, sta: f.sta, rod: S.rod, reel: S.gear.reel, line: S.gear.line, lv: level().l });
  for (const e of f.ev) { on.fight?.(e, q); if (e === 'tell') sfx.tell(); if (e === 'zap') { sfx.zap(); F.zap = .35; } if (e === 'freeze') { sfx.freeze(); F.frz = 1.4; } if (e === 'burst') { sfx.burst(); bubble(q.x, q.y, 9); if (q.s.boss ? f.ph === 2 && ['ink', 'mud'].includes(q.s.fx) && !has('tentacle') : k.kind === 'ink' && !has('tentacle')) { sfx.ink(); for (let i = 0; i < 4; i++) F.ink.push({ x: R(.12, .88), y: R(.15, .85), t: -i * .07, s: R(2.2, 3.4) }); } } }
  for (const e of f.ev) if (f.boss || f.spec.hunt) { if (e === 'phase') { F.shake = 1; sfx.thunder(); bubble(q.x, q.y, 24); } if(e==='tug') { sfx.nib(); F.shake=.45; navigator.vibrate?.(45); } if (e === 'warn') sfx.warn(); if (e === 'cmd') sfx.bite(); if (e === 'cmdok') { sfx.win(); F.zap = .35; } if (e === 'cmdfail') { F.shake = 1; sfx.snap(); } if (e === 'feint') sfx.nib(); } if (f.ev.includes('grace')) sfx.freeze();
  const p = 1 - f.d / f.d0, X = F.f0.x + (t.x + 20 - F.f0.x) * p, Y = F.f0.y + (9 - F.f0.y) * p, b = f.mode === 'burst'; let ox = Math.sin(f.age * 2.1) * 10, oy = Math.sin(f.age * 1.7) * 7;
  if (b) { ox += f.dash * (k.kind === 'glide' || k.kind === 'jump' ? 80 : 42); if (f.boss ? f.ph === 1 : k.kind === 'dive' || k.kind === 'titan') oy += f.boss ? 110 : 54; if (k.kind === 'jump') oy -= Math.min(150, Y); if (k.kind === 'inflate') { ox *= .3; oy -= 14; } } if (f.mode === 'anchor') { ox = oy = 0; } if (f.cmd && f.spec.hunt) { ox=46*Math.sin(f.age*4); oy=28*Math.cos(f.age*4); } else if (f.cmd) { ox = Math.sin(f.age * 9) * 14; oy = Math.cos(f.age * 7) * 10; }
  if(f.cmd && q.s.id==='wreckking') {
    ox=95-f.cmd.gap*1.5; oy=80-f.cmd.gap;
  }
  F.off.x += (ox - F.off.x) * Math.min(1, dt * 3.4); F.off.y += (oy - F.off.y) * Math.min(1, dt * 3.4); const nx = cl(X + F.off.x, t.x - 10, F.z.w - 60), ny = cl(Y + F.off.y, k.kind === 'jump' && b ? -16 : 7, Math.max(12, gnd(nx) - q.h * .4)); if (q.y > 2 && ny <= 2 || q.y < -2 && ny >= -2) splash(nx, true); q.x = nx; q.y = ny;
  q.dir = b && f.dash > 0 ? 1 : -1; q.t += dt * (b ? 2.6 : f.mode === 'rest' || f.mode === 'anchor' ? .8 : 1.7); if (b && Math.random() < dt * 14) bubble(q.x, q.y); const m = mouth(q); F.hook.x = m.x; F.hook.y = m.y; if (q.y < 14 && Math.random() < dt * 2.4) F.fx.push({ k: 'splash', x: q.x, t: .28, s: .8 });
  if (F.press) { F.rc = (F.rc || 0) - dt; if (F.rc < 0) { F.rc = .1 - g('reel').speed / 2600; sfx.click(); } } if (f.T > f.hi) { F.wn = (F.wn || 0) - dt; if (F.wn < 0) { F.wn = .13; sfx.warn(); if (navigator.vibrate) navigator.vibrate(18); } }
  if(out==='land' && F.signal && q.mark) {
    F.tracking=false;
    if(!q.s.legend) {
      const bait=F.signal.bait;
      if(!has('nobait') && --S.baits[bait]<=0) S.bait='worm';
      S.legends.petals.push(q.s.id);
    }
  }
  if(out==='land' && q.s.hunt) {
    F.fish=F.fish.filter(e=>e!==q); F.phase='card'; F.press=false; F.ff=F.fight=null; F.ring=false;
    record('land',null,F.trace); on.keeper?.(q.s); return;
  }
  if(out==='land' && q.mark==='carrier') {
    if(!has('nobait') && --S.baits.dough<=0) S.bait='worm';
    S.hunt=1;
  }
  if (out === 'land' && q.s.boss) { F.fish = F.fish.filter(e => e !== q); splash(q.x, true); F.phase = 'card'; F.press = false; F.boss = null; F.ff = null; const a = f.age; F.fight = null; record('land',null,F.trace); on.bossWin?.(q.s, a); return; }
  if (out === 'land') { F.fish = F.fish.filter(e => e !== q); splash(q.x, q.sz > 1.1 || k.pull > 2); F.phase = 'card'; F.press = false; F.caught = { id: q.s.id, s: q.sz, ...trait(q.mu), twin: catchBonus(F.ticket,F.worn).twin }; record('land',null,F.trace); on.caught?.(F.caught); }
  else if (out) { q.mode = 'flee'; q.dir = 1; q.life = 2; S.st.lost++; F.phase = 'back'; F.ff = null; F.fight = null; if (out === 'snap') { F.shake = 1; sfx.snap(); } else sfx.lost(); if (q.s.boss) bossGone(out); else { on.lost?.(out, q); if(q.s.legend && !has('nobait')) record('bait',F.signal.bait); if(q.s.legend) on.huntHint?.('ร่องรอยยังอยู่ โยนซ้ำได้เลย'); if(q.mark==='keeper') on.huntHint?.('แหวนยังอยู่ โยนซ้ำที่ 115 ม. ได้เลย'); } }
}
