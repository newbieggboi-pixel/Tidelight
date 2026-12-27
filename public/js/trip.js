// เที่ยวแบบ Roguelite: พร จุดลับ เหตุการณ์สุ่ม ทั้งหมดอยู่แค่ในเที่ยวนี้ กลับท่าแล้วล้าง (เงิน ปลา ของแต่ง ยังอยู่)
import { S, T, g, mod, has, gainXp, give, xpOf, latest, base, kg } from './state.js'; import { BOONS, BOON, BOON_AT, HAPPEN, SPOTS } from '../data/trip.js'; import { RELICS, DECO_BY } from '../data/deco.js'; import { ZN, FISH } from '../data/fish.js'; import { ORDER } from './state.js'; import { ZONE } from '../data/zones.js'; import { BAITS } from '../data/gear.js'; import { XMAS } from '../data/xmas.js';
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], N = n => Math.round(n).toLocaleString('en-US');
export let hook = {}; export const wire = o => { hook = o; };
export const unit = z => z === 'xmas' ? Math.round(ZN[latest()][1] * XMAS.mul) : ZN[z][1];                    // ราคาปลาพื้นฐานของโซน ใช้เป็นหน่วยรางวัล
export function start(zone) { Object.assign(T, { on: true, zone, n: 0, boons: [], st: {}, spots: [], ev: R(70, 100), used: [], coins: 0, news: 0, xp: 0, best: null, lucky: 0, need: 0, bet: 0, found: 0, bosses: 0, choice: null }); for (let i = 0; i < 3 + (Math.random() < .5 ? 1 : 0) + (has('chest') ? 1 : 0); i++) addSpot(!i && zone==='trench' && S.legends.maps<3 ? 'chest' : undefined); }
export function end() { const r = T.on ? { zone: T.zone, n: T.n, coins: T.coins, news: T.news, xp: T.xp, best: T.best, found: T.found, boons: [...T.boons], bosses: T.bosses } : null; T.on = false; T.boons = []; T.st = {}; T.spots = []; if (r) { r.bonus = Math.round(unit(r.zone) * (r.found * 1.2 + r.news * .5 + (r.n >= 10 ? 1.5 : 0))); if (r.n + r.found) S.coins += r.bonus; } return r; }
let gndOf = () => 1e9, reach = () => 1e9; export const ground = (f, m) => { gndOf = f; reach = m; };
export function addSpot(type) {
  const z = ZONE[T.zone]; if (T.spots.length > 6) return; const t = type || (T.spots.some(s => s.t === 'shrine') ? pick(['chest', 'chest', 'nest', 'vortex', 'relic']) : 'shrine');
  for (let i = 0; i < 40; i++) { const x = R(z.bw + 90, Math.min(z.w - 60, z.bw + 560)), bot = Math.min(gndOf(x) - 16, reach() - 6), y = ['vortex'].includes(t) ? R(60, bot) : i < 25 ? bot : R(60, bot); if (y < 50 || T.spots.some(s => Math.abs(s.x - x) < 90)) continue; T.spots.push({ t, x, y, seen: false, p: 0, done: false }); return; }
}
export function nearSpots(h, dt, live, ticket) {                                             // เรียกทุกเฟรมขณะสายอยู่ในน้ำ
  for (const s of T.spots) { if (s.done) continue; const d = Math.hypot(s.x - h.x, s.y - h.y); if (!s.seen && d < 95) { s.seen = true; hook.say?.('พบ' + SPOTS[s.t] + '! หย่อนเบ็ดไปแตะ'); } if (live && s.seen && d < 30) { s.p += dt / .7; if (s.p >= 1) { s.done = true; T.found++; open(s,ticket); } } else s.p = Math.max(0, s.p - dt); }
  T.spots = T.spots.filter(s => !s.done || (s.fade = (s.fade ?? 1) - dt * 1.5) > 0);
}
export const nextBoon = () => BOON_AT.find(n => n > T.n);
function coins(n) { n = Math.round(n); S.coins += n; T.coins += n; S.st.earned += n; return N(n); }
function xp(n) { n = Math.round(n * (1 + mod('xp') / 100)); T.xp += n; hook.xp?.(gainXp(n)); return n; }
import { fightRandom } from './rules.js';
// The client previews the same reward the server calculates from its cast ticket.
export function spotPrize(type,ticket,index) {
  const random=fightRandom(ticket);
  for(let i=1;i<index;i++) { random(); random(); }
  const u=unit(T.zone);
  if(type==='chest') {
    const kinds=Object.keys(BAITS).filter(b=>b!=='worm').slice(0,3+ZN[T.zone][2]);
    return {bait:kinds[Math.floor(random()*kinds.length)],coins:Math.round(u*(2.5+random()*2.5))};
  }
  if(type==='relic') {
    const list=RELICS.filter(r=>!S.own.includes(r));
    if(list.length && random()<.4) return {relic:list[Math.floor(random()*list.length)]};
    return {coins:Math.round(u*(4+random()*3))};
  }
  return {};
}
function open(s,ticket) {
  const prize=spotPrize(s.t,ticket,T.found);
  xp(12 * (1 + ZN[T.zone][2]));
  if (s.t === 'chest') { const k = prize.bait; S.baits[k] = (S.baits[k] || 0) + 4; hook.got?.('หีบสมบัติจม', `ได้ ${coins(prize.coins)} เหรียญ และ${BAITS[k].name} 4 ชิ้น`); }
  else if (s.t === 'relic') { const id=prize.relic; if (id) { give(id); hook.got?.('โถโบราณ', 'ข้างในมีของแต่ง: ' + DECO_BY[id].name, id); } else hook.got?.('โถโบราณ', `ข้างในมีเหรียญเก่า ${coins(prize.coins)} เหรียญ`); }
  else if (s.t === 'shrine') { T.need++; hook.got?.('ศาลเจ้าใต้น้ำ', 'เลือกพรเพิ่มได้ 1 อย่าง'); }
  else if (s.t === 'nest') { T.lucky += 2; hook.got?.('รังปลาหายาก', 'ปลา Rare ขึ้นไป 2 ตัวว่ายออกมาแล้ว'); hook.lucky?.(s); }
  else { hook.got?.('วังวนฝูงปลา', 'ปลาทั้งฝูงว่ายมารอบเบ็ด'); hook.shoal?.(s); }
  hook.spot?.(s.t,{index:T.found,ticket});
}
export function caught(c, f, coin) { T.n++; T.coins += coin; const p = base(f) * c.s ** 1.7; if (!T.best || p > T.best.p) T.best = { id: c.id, s: c.s, p }; if (BOON_AT.includes(T.n)) T.need++; if (T.bet > 0 && ORDER.indexOf(f.rarity) >= 2) { T.bet = 0; hook.got?.('ชนะเดิมพัน', `ลุงจ่ายให้ ${coins(unit(T.zone) * 6)} เหรียญ`); } }
export function offerBoons() { if (T.choice) return T.choice; const o = BOONS.filter(b => T.boons.filter(x => x === b.id).length < b.max && !(b.ps && (b.ps !== 'nobait') && has(b.ps))); const r = []; while (r.length < 3 && o.length) r.push(o.splice(Math.floor(Math.random() * o.length), 1)[0].id); return T.choice = r; }
export function takeBoon(id) { if (!T.choice?.includes(id) || T.need < 1) return; T.need--; T.choice = null; T.boons.push(id); if (id === 'map') addSpot(); }
const free = () => { const o = BOONS.filter(b => T.boons.filter(x => x === b.id).length < b.max); const b = pick(o); T.boons.push(b.id); return b.name; };
export function tick(dt) { if (!T.on) return null; if (T.bet > 0 && (T.bet -= dt) <= 0) hook.say?.('หมดเวลาเดิมพัน ลุงหัวเราะแล้วพายเรือไป'); return (T.ev -= dt) <= 0; }
export function happen() { T.ev = R(95, 135); const o = HAPPEN.filter(e => !T.used.includes(e.id) && !(e.id === 'gull' && !S.box.length)); if (!o.length) return null; const e = pick(o); T.used.push(e.id); return { ...e, cost: Math.round(unit(T.zone) * 1.5) }; }
export function choose(e, a) {
  const u = unit(T.zone), i = ZN[T.zone][2], K = Object.keys(BAITS).filter(b => b !== 'worm')[Math.min(6, 1 + i)], full = S.box.length >= g('box').cap;
  switch (e.id + (a ? 'A' : 'B')) {
    case 'traderA': if (S.coins < e.cost) return 'เหรียญไม่พอ พ่อค้ายิ้มแล้วพายเรือจากไป'; S.coins -= e.cost; S.baits[K] = (S.baits[K] || 0) + 12; return `ได้${BAITS[K].name} 12 ชิ้น`;
    case 'traderB': { const s = T.spots.find(s => !s.seen && !s.done); if (s) { s.seen = true; return `พ่อค้ากระซิบที่ซ่อนของ${SPOTS[s.t]}ให้ ดูจุดสว่างใต้น้ำ`; } addSpot('chest'); return 'พ่อค้าบอกว่าเพิ่งมีหีบจมแถวนี้'; }
    case 'gullA': { let w = 0; S.box.forEach((b, j) => { if (base(FISH.find(f => f.id === b.id)) * b.s ** 1.7 < base(FISH.find(f => f.id === S.box[w].id)) * S.box[w].s ** 1.7) w = j; }); S.box.splice(w, 1); return `นกคาบปลาไป แล้วทิ้งพรไว้ให้: ${free()}`; }
    case 'gullB': if (Math.random() < .5) { S.box.splice(Math.floor(Math.random() * S.box.length), 1); return 'นกบินหนีไปพร้อมปลา 1 ตัว'; } return `นกตกใจทำของหล่นไว้ ได้ ${coins(u * 2)} เหรียญ`;
    case 'bottleA': T.spots.forEach(s => { s.seen = true; }); addSpot('relic'); T.spots.at(-1).seen = true; return 'เป็นลายแทง! เห็นจุดลับทุกจุดแล้ว และมีโถโบราณเพิ่มมา 1 จุด';
    case 'bottleB': return `นักสะสมรับซื้อ ได้ ${coins(u * 2.5)} เหรียญ`;
    case 'squallA': T.st.rare = (T.st.rare || 0) + 45; T.st.tough = (T.st.tough || 0) - 12; return 'โอกาสพบปลา Rare ขึ้นไป +45% แต่ความทนสาย -12% ตลอดเที่ยว';
    case 'squallB': T.st.notice = (T.st.notice || 0) + 25; return 'น้ำนิ่งลง ปลาสนใจเหยื่อ +25% ตลอดเที่ยว';
    case 'shadowA': hook.lucky?.({ x: 0, y: 0, big: true }); return 'ปลาตัวใหญ่ติดใจเหยื่อ มันยังว่ายอยู่แถวนี้';
    case 'shadowB': T.st.size = (T.st.size || 0) + 10; return 'เงานั้นนำฝูงปลาอ้วน ๆ มาด้วย ขนาดปลา +10% ตลอดเที่ยว';
    case 'whalesongA': T.st.xp = (T.st.xp || 0) + 40; return 'เข้าใจทะเลมากขึ้น EXP +40% ตลอดเที่ยว';
    case 'whalesongB': T.st.reel = (T.st.reel || 0) + 18; return 'กระแสน้ำช่วยพยุง ความเร็วรอก +18% ตลอดเที่ยว';
    case 'netA': return `ปลาที่รอดว่ายวนขอบคุณ ได้ ${xp(60 * (1 + i))} EXP`;
    case 'netB': { if (full) return 'กล่องเต็ม เก็บไม่ได้สักตัว'; const o = FISH.filter(f => f.zone === T.zone && ORDER.indexOf(f.rarity) < 2); let m = []; for (let k = 0; k < 2 && S.box.length < g('box').cap; k++) { const f = pick(o); S.box.push({ id: f.id, s: +R(.8, 1.15).toFixed(3) }); m.push(f.name); } return 'ได้ ' + m.join(' และ '); }
    case 'rivalA': T.bet = 120; return 'เริ่มจับเวลา 2 นาที ตกปลา Rare ขึ้นไปให้ได้';
    default: T.st.win = (T.st.win || 0) + 25; return 'ลุงสอนวิธีดูทุ่น เวลาตวัด +25% ตลอดเที่ยว';
  }
}
