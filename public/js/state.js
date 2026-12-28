import {variants,trait} from '../data/giants.js';
import {legends,flowers} from '../data/legends.js';
import { GEAR, BAITS } from '../data/gear.js'; import { FISH, FISH_BY_ID, ZN } from '../data/fish.js'; import { ZONES, ZONE, ALLZ } from '../data/zones.js'; import { DECO, DECO_BY, SLOTS, LEVEL_GIFT, TANK_DECO, TANK_STEPS } from '../data/deco.js'; import { BOSS_OF, BOSS_NEED, BOSS_RETRY } from '../data/bosses.js'; import { XQ, XMAS } from '../data/xmas.js'; import { BOON } from '../data/trip.js'; import { AV0, cleanAv, fromOld } from '../data/style.js'; import { LOOK0, cleanLook, RARE_FIT } from '../data/look.js'; import { RUBY_FISH, RARE } from '../data/merchant.js'; import { OPEN, OPEN_N } from '../data/unlock.js'; import { QUESTS } from '../data/quests.js'; import { RODS, ROD, ROD_QUESTS } from '../data/rods.js'; import { activeEvents, weatherOf, WEATHER, seasonOf, rnd } from '../data/events.js';
export const fresh = () => ({ v: 2, hunt: 0, legends:{won:[],maps:0,petals:[]}, t: 0, name: '', coins: 30, day: 1, min: 7 * 60, rods: ['bamboo'], rod: 'bamboo', gear: { reel: 0, line: 0, sonar: 0, box: 0 }, baits: { dough: 5, shrimp: 3 }, bait: 'worm', box: [], aqMu:{}, dex: {}, quests: [], qd: 0, reroll: 0, rq: {}, zones: ['pond'], zone: 'pond', depth: 3, lamp: false, st: { caught: 0, earned: 0, lost: 0 }, tut: {}, mute: false, xp: 0, own: ['straw'], wear: { hat: 'straw', back: '', boat: '', charm: '' }, aq: {}, aqr: {}, aqn: 0, bm: {}, boss: {}, xq: { c: 0, r: 0, e: 0, d: [] }, esc: null, ruby: 0, look: [...LOOK0], av: [...AV0], fits: [], made: false, seen: [], mb: { k: 0, b: [] }, seal: 0, tu: [], od: [] });
export let S = fresh();
export const offer = a => (Array.isArray(a) ? a : []).filter(f => FISH_BY_ID[f?.id]).slice(0, 6).map(f => ({ id: f.id, ...trait(f.mu), s: num(f.s, 1, .3, 3) }));
const num = (v, d, a = 0, b = 1e9) => v !== null && v !== '' && Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
export function clean(o) {                                   // เซฟจากภายนอกต้องถูกตรวจทุกช่องก่อนใช้ (รองรับเซฟรุ่นแรก v1 ด้วย)
  const s = fresh(); if (!o || typeof o !== 'object') return s;
  const log=o.legends||{}, keys=(all,v)=>all.filter(id=>Array.isArray(v)&&v.includes(id));
  s.legends={won:keys(legends.map(l=>l.id),log.won),maps:Math.floor(num(log.maps,0,0,3)),petals:keys(Object.values(flowers),log.petals)};
  s.hunt = [1,2].includes(o.hunt) ? o.hunt : 0;
  s.t = num(o.t, 0, 0, 1e15); s.name = String(o.name || '').slice(0, 24); s.coins = Math.floor(num(o.coins, 0, 0, 1e12)); s.day = Math.floor(num(o.day, 1, 1)); s.min = num(o.min, 420, 0, 1439.9);
  for (const k in s.gear) s.gear[k] = Math.floor(num(o.gear?.[k], 0, 0, GEAR[k].lv.length - 1));
  const own = Array.isArray(o.rods) ? o.rods : RODS.slice(0, 1 + Math.floor(num(o.gear?.rod, 0, 0, 4))).map(r => r.id); s.rods = RODS.filter(r => r.id === 'bamboo' || (!r.item && own.includes(r.id))).map(r => r.id); s.rod = s.rods.includes(o.rod) ? o.rod : s.rods.reduce((a, b) => ROD[b].power > ROD[a].power ? b : a);
  s.baits = {}; for (const k in BAITS) if (k !== 'worm') s.baits[k] = Math.floor(num(o.baits?.[k], 0, 0, 1e9));
  s.bait = BAITS[o.bait] && (o.bait === 'worm' || s.baits[o.bait]) ? o.bait : 'worm';
  s.box = (Array.isArray(o.box) ? o.box : []).filter(f => FISH_BY_ID[f?.id]).slice(0, 110).map(f => ({ id: f.id, ...trait(f.mu), s: num(f.s, 1, .3, 3) }));
  for (const f of FISH) { const d = o.dex?.[f.id]; if (d) s.dex[f.id] = { n: Math.floor(num(d.n, 1, 1)), s: num(d.s, 1, .3, 3) }; }
  s.quests = (Array.isArray(o.quests) ? o.quests : []).filter(q => q && QUESTS.some(t => t.type === q.type) && BAITS[q.bait?.[0]]).slice(0, 3).map(q => ({ type: q.type, zone: ZONE[q.zone] ? q.zone : undefined, fish: FISH_BY_ID[q.fish] ? q.fish : undefined, rarity: ['uncommon', 'rare', 'epic'].includes(q.rarity) ? q.rarity : undefined, need: num(q.need, 1, 1, 50), have: num(q.have, 0, 0, 50), text: String(q.text || '').replace(/[<>&"]/g, '').slice(0, 160), coins: Math.floor(num(q.coins, 20, 0, 1e6)), bait: [q.bait[0], num(q.bait[1], 1, 0, 50)] }));
  for (const k in ROD_QUESTS) { const q = o.rq?.[k]; if (q) s.rq[k] = { i: Math.floor(num(q.i, 0, 0, ROD_QUESTS[k].length)), h: Math.floor(num(q.h, 0, 0, 99)) }; }
  // รุ่น 3: เลเวล ของแต่ง ตู้ปลา บอส คริสต์มาส (เซฟเก่าที่ไม่มีช่องเหล่านี้ได้ EXP ย้อนหลังจากปลาที่เคยตก)
  s.xp = o.xp === undefined ? Object.keys(s.dex).reduce((a, id) => a + Math.min(400, s.dex[id].n) * xpOf(FISH_BY_ID[id]), 0) : Math.floor(num(o.xp, 0, 0, 1e10));
  s.own = DECO.filter(d => d.id === 'straw' || Array.isArray(o.own) && o.own.includes(d.id)).map(d => d.id); for (const k in SLOTS) { const w = o.wear?.[k]; s.wear[k] = w === '' ? '' : s.own.includes(w) && DECO_BY[w].slot === k ? w : k === 'hat' ? 'straw' : ''; }
  for (const f of FISH) { const v = o.aq?.[f.id]; if(v && trait(o.aqMu?.[f.id]).mu) s.aqMu[f.id]=o.aqMu[f.id]; if (v) s.aq[f.id] = num(v, 1, .3, 3); } for (const z of ALLZ) { const v = o.aqr?.[z.id]; if (v) s.aqr[z.id] = Math.floor(num(v, 0, 0, TANK_STEPS.length)); const b = BOSS_OF[z.id]; s.bm[z.id] = Math.floor(num(o.bm?.[z.id], 0, 0, BOSS_NEED)); const w = o.boss?.[b.id]; if (w) s.boss[b.id] = { n: Math.floor(num(w.n, 1, 1)), t: num(w.t, 999, 1, 9999) }; }
  s.aqn = Math.floor(num(o.aqn, num(o.st?.caught, 0), 0, 1e9)); for (const k of ['c', 'r', 'e']) s.xq[k] = Math.floor(num(o.xq?.[k], 0, 0, 1e6)); s.xq.d = XQ.map(q => q.id).filter(i => Array.isArray(o.xq?.d) && o.xq.d.includes(i));
  // รุ่น 4: รูบี้ หน้าตาตัวละคร ปุ่มที่เปิดแล้ว (เซฟเก่าได้รูบี้ตั้งต้นจากปลา Epic ขึ้นไปที่เคยค้นพบ และเห็นปุ่มครบตามเดิม)
  s.ruby = o.ruby === undefined ? Object.keys(s.dex).reduce((a, id) => a + (RUBY_FISH[FISH_BY_ID[id].rarity] || 0), 0) : Math.floor(num(o.ruby, 0, 0, Number.MAX_SAFE_INTEGER)); s.fits = Object.values(RARE_FIT).filter(f => Array.isArray(o.fits) && o.fits.includes(f)); s.look = cleanLook(o.look, s.fits); s.av = o.av ? cleanAv(o.av, s.fits) : fromOld(s.look, s.fits); s.made = !!o.made; s.seal = Math.floor(num(o.seal, 0, 0, 99));
  s.seen = Array.isArray(o.seen) ? OPEN.map(q => q.id).filter(i => o.seen.includes(i)) : OPEN.filter(q => num(o.st?.caught, 0) >= q.n).map(q => q.id); s.mb = { k: num(o.mb?.k, 0, 0, 1e9), b: (Array.isArray(o.mb?.b) ? o.mb.b : []).map(String).slice(0, 8) }; s.tu = (Array.isArray(o.tu) ? o.tu : []).filter(i => /^[0-9a-f-]{36}$/i.test(i)).slice(-400); s.od = (Array.isArray(o.od) ? o.od : []).filter(Number.isSafeInteger).slice(-400);
  if (o.esc && /^[0-9a-f-]{36}$/i.test(o.esc.id)) s.esc = { id: o.esc.id, give: offer(o.esc.give), get: offer(o.esc.get) };
  s.qd = num(o.qd, 0); s.reroll = num(o.reroll, 0); s.zones = ZONES.filter(z => z.id === 'pond' || (Array.isArray(o.zones) && o.zones.includes(z.id))).map(z => z.id); s.zone = s.zones.includes(o.zone) || o.zone === 'xmas' ? o.zone : 'pond';
  s.depth = num(o.depth, 3, .5, 2000); s.lamp = !!o.lamp; s.mute = !!o.mute; for (const k in s.st) s.st[k] = num(o.st?.[k], 0, 0, 1e12); if (o.tut && typeof o.tut === 'object') for (const k of ['sold', 'up', 'rod']) if (o.tut[k]) s.tut[k] = 1; return s;
}
export function setState(o) { S = clean(o); }
export const SIM = { on: false, f: null, o: null, log: [], from: 0 }; export function swap(s) { S = s; }          // โหมดจำลองของแอดมิน (js/sim.js)
import {costume} from './collection.js';
import {rodItem} from '../data/giants.js';
// Save retains the last conventional rod for offline play. Only signed-in cast
// equipment can select a prize rod. Never import a prize from save.rods.
export function activeRod(w=costume.worn){
  const item=rodItem(w);
  return item===8?ROD.christmasPole:item===6?ROD.auroraPole:ROD[S.rod];
}
export const g = k => k === 'rod' ? activeRod() : GEAR[k].lv[S.gear[k]];
// ---------- เลเวลและ EXP
const XR = { common: 6, uncommon: 10, rare: 20, epic: 45, legendary: 110, mythic: 220 };
export const latest = () => ZONES.filter(z => S.zones.includes(z.id)).at(-1).id;                 // ด่านหลักล่าสุดที่ปลดล็อก
export function xpOf(f) { return Math.round(XR[f.rarity] * (1 + .55 * ZN[f.zone === 'xmas' ? latest() : f.zone][2])); }
export const xpNeed = l => Math.round(40 * l ** 1.6);
export function level(xp = S.xp) { let l = 1; while (l < 60 && xp >= xpNeed(l)) { xp -= xpNeed(l); l++; } return { l, have: xp, need: xpNeed(l) }; }
export function gainXp(n) { const a = level().l; S.xp += Math.round(n); const b = level().l, got = []; for (const l in LEVEL_GIFT) if (l <= b && give(LEVEL_GIFT[l])) got.push(LEVEL_GIFT[l]); return { up: b > a ? b : 0, got }; }
export function give(id) { if (S.own.includes(id)) return false; S.own.push(id); const d = DECO_BY[id]; if (!S.wear[d.slot]) S.wear[d.slot] = id; return true; }
// ---------- โบนัสรวม: ของแต่ง + พรประจำเที่ยว + เลเวล
export const T = { on: false, boons: [] };                                                      // เที่ยวปัจจุบัน (ดู js/trip.js)
export const N = { on: false, own: null, power: 0, mates: 0, zones: [] };                        // ห้องเพื่อน (ดู js/net.js)
export function mod(k,w) { let v = 0; for (const s in S.wear) { const d = DECO_BY[S.wear[s]]; if (d) v += d.st[k] || 0; } if (T.on) { for (const b of T.boons) v += BOON[b].st?.[k] || 0; v += T.st?.[k] || 0; } if (k === 'rare') { if (has('owl') && phase() === 'night') v += 30; } if (k === 'xp' && pas('sweet',w)) v += 20; if (k === 'notice' && pas('sweet',w)) v += 50; return v; }
export const has = id => Object.values(S.wear).some(w => DECO_BY[w]?.ps === id) || T.on && T.boons.some(b => BOON[b].ps === id);
export const pas = (id,w) => activeRod(w).passive?.id === id || has(id);
export const passives = w => new Set([activeRod(w).passive?.id, ...Object.values(S.wear).map(w => DECO_BY[w]?.ps), ...(T.on ? T.boons.map(b => BOON[b].ps) : [])].filter(Boolean));
export const rodPower = r => r.scale ? Math.max(r.power, Math.round(r.scale * Math.max(...S.rods.map(i => ROD[i]).filter(q => !q.scale&&!q.item).map(q => q.power)) * 10) / 10) : r.power;
export const power = (zone = S.zone,w) => { const p = rodPower(activeRod(w)) * (1 + .01 * (level().l - 1)) * (1 + mod('power') / 100) * (pas('moon',w) && phase() === 'night' ? 1.45 : 1); return !S.zones.includes(zone) && zone !== 'xmas' ? Math.max(p, .55 * N.power) : p; };
export const speed = () => Math.max(S.zone === 'xmas' ? 76 : !S.zones.includes(S.zone) ? 110 : 0, g('reel').speed) * (1 + mod('reel') / 100);
export const tough = () => Math.max(S.zones.includes(S.zone) ? 1 : S.zone === 'xmas' ? 1.5 : 2.4, g('line').tough) * (1 + mod('tough') / 100);
// ---------- โบนัสเล่นกับเพื่อน (นับคนที่ออนไลน์ในห้องจริง)
export const mateXp = () => [1, 1.5, 1.75, 2][Math.min(3, N.on ? N.mates : 0)], mateCoin = () => [1, 1.25, 1.35, 1.5][Math.min(3, N.on ? N.mates : 0)];
// ---------- บอส
export const bossReady = z => (S.bm[z] || 0) >= BOSS_NEED;
export const bossPull = (b,w) => b.zone === 'xmas' ? b.fight.pull * power('xmas',w) : b.fight.pull, bossNeed = b => b.need || Math.round(power('xmas') * 10) / 10;
export const bossCoins = b => b.coins || Math.round(ZN[latest()][1] * 30);
export function bossEnd(b, win, sec) { if (!win) { S.bm[b.zone] = BOSS_RETRY; return null; } S.bm[b.zone] = 0; const first = !S.boss[b.id], o = S.boss[b.id] ||= { n: 0, t: 9999 }; o.n++; o.t = Math.min(o.t, Math.round(sec)); const c = Math.round(bossCoins(b) * (first ? 1 : .4)); S.coins += c; S.st.earned += c; return { first, coins: c, deco: give(b.deco) ? b.deco : null, best: o.t, xp: Math.round(260 * (1 + .8 * ZN[b.zone][2]) * (first ? 1 : .5)) }; }
export const unlocked = id => S.st.caught >= OPEN_N[id];                                            // ปุ่มนี้เปิดให้ผู้เล่นหรือยัง
export const ownRare = it => it.k === 'deco' ? S.own.includes(it.id) : it.k === 'rod' ? S.rods.includes(it.id) : it.k === 'fit' ? S.fits.includes(it.id) : false;
// ---------- เควสซานต้า
export function xq(q) { const done = S.xq.d.includes(q.id), have = { c: S.xq.c, r: S.xq.r, e: S.xq.e, b: S.boss.b_xmas ? 1 : 0, id: S.dex[q.fish] ? 1 : 0, dex: FISH.filter(f => f.zone === 'xmas' && S.dex[f.id]).length, give: S.box.filter(b => b.id === q.fish).length }[q.k]; return { done, have: Math.min(have, q.need), ready: !done && have >= q.need }; }
// ---------- ตู้ปลา
export const tank = z => FISH.filter(f => f.zone === z && S.aq[f.id]);
export const steps = z => z === 'xmas' ? [4, 8, 12] : TANK_STEPS;
export function tankGift(z) { const i = S.aqr[z] || 0, st = steps(z), need = st[i]; if (!need) return null; const p = z === 'xmas' ? ZN[latest()][1] * XMAS.mul : ZN[z][1], last = i === st.length - 1, deco = (z === 'xmas' ? last : i === 1) ? TANK_DECO[z] : null; return { need, ready: tank(z).length >= need, coins: Math.round(p * [6, 14, 30, 80][i]), deco, last }; }
export const tankFull = z => (S.aqr[z] || 0) >= steps(z).length;
export const income = () => Math.round(Object.keys(S.aq).reduce((a, id) => a + base(FISH_BY_ID[id]) * S.aq[id] ** 1.7, 0) * .06);
export const rounds = () => Math.min(5, Math.floor((S.st.caught - S.aqn) / 10));
export const phase = (m = S.min) => m < 300 || m >= 1140 ? 'night' : m < 430 || m >= 1010 ? 'twilight' : 'day';
const sm = (m, a, b) => Math.min(1, Math.max(0, (m - a) / (b - a)));
export const night = (m = S.min) => m < 720 ? 1 - sm(m, 270, 390) : sm(m, 1080, 1190);
export const eclipse = () => activeEvents(S.day, S.min).some(e => e.id === 'eclipse') ? Math.min(sm(S.min, 540, 600), 1 - sm(S.min, 900, 960)) : 0;
export const dark = () => Math.max(night(), eclipse() * .82);
export const dusk = (m = S.min) => { const b = (c, w) => Math.max(0, 1 - Math.abs(m - c) / w); return Math.max(b(350, 100), b(1080, 110)); };
export const clock = (m = S.min) => String(m / 60 | 0).padStart(2, '0') + ':' + String((m % 60) / 10 | 0) + '0';
export const season = () => seasonOf(S.day);
export const weatherId = zone => zone && ZONE[zone].snow ? 'snow' : weatherOf(S.day, S.min < 720 ? 0 : 1, zone && ZONE[zone].cold);
export const weather = zone => WEATHER[weatherId(zone)];
export const events = zone => activeEvents(S.day, S.min, zone);
export const hasEvent = (id, zone) => events(zone).some(e => e.id === id);
export function fishNow(f) {                                  // ปลาชนิดนี้ออกหากินตอนนี้ไหม
  const p = phase(); if (f.time !== 'any' && f.time !== p && !(f.time === 'night' && eclipse() > .5)) return false;
  if (f.season && season().id !== f.season) return false; if (f.weather && weatherId(f.zone) !== f.weather) return false; return !f.event || hasEvent(f.event, f.zone);
}
export function tick(mins) { S.min += mins; if (S.min >= 1440) { S.min -= 1440; S.day++; return true; } return false; }
export const sellMul = () => hasEvent('festival') ? 1.3 : 1;
let mk = [0, '', null];
export function market() { const key = S.day + S.zones.join(); if (mk[1] === key) return mk[2]; const o = FISH.filter(f => S.zones.includes(f.zone) && !['legendary', 'mythic'].includes(f.rarity)), at = n => o[Math.floor(rnd(S.day * 1.7 + n) * o.length)], m = {}; m[at(555).id] = .75; m[at(99).id] = 1.3; m[at(33).id] = 1.4; m[at(0).id] = 1.7; mk = [0, key, m]; return m; }
export const kg = (id, s) => FISH_BY_ID[id].kg * s ** 2.6, cm = (id, s) => FISH_BY_ID[id].len * s;
export const base = f => f.zone === 'xmas' ? Math.round(ZN[latest()][1] * XMAS.mul * f.rel / 5) * 5 : f.price;   // ปลาคริสต์มาส = ราคาด่านหลักล่าสุด x1.5
export const price = (id, s, m = market(),mu) => { const f = FISH_BY_ID[id]; return (variants[trait(mu).mu]?.[1]||1)*Math.max(1, Math.round(base(f) * s ** 1.7 * (m[id] || 1) * sellMul() * (1 + mod('coin') / 100 + (tankFull(f.zone) ? .1 : 0)))); };
export const rollSize = zone => { const u = (Math.random() + Math.random() + Math.random()) / 3; let s = .62 + u * .76; if (Math.random() < .07) s += .15 + Math.random() * .4; s *= (weather(zone).size || 1) * (pas('gravity') ? 1.12 : 1) * (1 + mod('size') / 100); return Math.round(Math.min(2.6, s) * 1000) / 1000; };
export const fmtKg = k => k < 1 ? Math.max(1, Math.round(k * 1000)) + ' ก.' : k < 100 ? k.toFixed(2) + ' กก.' : k < 1e4 ? Math.round(k).toLocaleString('en-US') + ' กก.' : (k / 1000).toFixed(1) + ' ตัน';
export const fmtCm = c => c < 100 ? c.toFixed(1) + ' ซม.' : (c / 100).toFixed(2) + ' ม.';
export function fillQuests() {
  const ctx = { zones: ZONES.filter(z => S.zones.includes(z.id)), dex: S.dex }; let guard = 0;
  while (S.quests.length < 3 && guard++ < 60) { const t = S.qd === 0 && S.quests.length === 0 ? QUESTS[0] : QUESTS[Math.floor(Math.random() * QUESTS.length)]; if (S.quests.some(q => q.type === t.type)) continue; const q = t.make(ctx); if (q) S.quests.push({ type: t.type, have: 0, ...q }); }
}
export const ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic'];
export function questCatch(id, isRecord, isNew) { const f = FISH_BY_ID[id]; for (const q of S.quests) if (q.have < q.need) { if (q.type === 'count' && q.zone === f.zone) q.have++; if (q.type === 'record' && q.fish === id && isRecord) q.have++; if (q.type === 'discover' && q.fish === id && isNew) q.have++; if (q.type === 'rarity' && ORDER.indexOf(f.rarity) >= ORDER.indexOf(q.rarity)) q.have++; } }
export const questReady = q => q.type === 'deliver' ? S.box.filter(b => b.id === q.fish).length >= q.need : q.have >= q.need;
// ---------- เควสเบ็ดของมาริน
export function rodQuestCatch(id) {
  const f = FISH_BY_ID[id], done = [];
  for (const k in ROD_QUESTS) { const q = S.rq[k], st = q && ROD_QUESTS[k][q.i]; if (!st || st.t !== 'catch' || q.h >= st.need) continue; if (st.glow && (!f.glow || phase()!=='night') || st.storm && weatherId(f.zone)!=='storm' || st.zone && st.zone !== f.zone || st.id && st.id !== id || st.rar && ORDER.indexOf(f.rarity) < ORDER.indexOf(st.rar) || st.time && st.time !== phase() || st.event && !hasEvent(st.event) || st.season && f.season !== st.season) continue; if (++q.h >= st.need) done.push(k); }
  return done;
}
export function rodQuestState(k) { if (S.rods.includes(k)) return { done: true }; const q = S.rq[k]; if (!q) return { open: true }; const st = ROD_QUESTS[k][q.i], have = st.t === 'deliver' ? S.box.filter(b => b.id === st.id).length : q.h; return { st, i: q.i, n: ROD_QUESTS[k].length, have: Math.min(have, st.need), ready: have >= st.need }; }
export function rodQuestAdvance(k) { const r = rodQuestState(k); if (!r.ready) return null; if (r.st.t === 'deliver') takeSmallest(r.st.id, r.st.need); const q = S.rq[k]; q.i++; q.h = 0; if (q.i >= ROD_QUESTS[k].length) { delete S.rq[k]; S.rods.push(k); return 'rod'; } return 'step'; }
export function takeSmallest(id, n) { while (n--) { let w = -1; S.box.forEach((b, j) => { if (b.id === id && (w < 0 || b.s < S.box[w].s)) w = j; }); if (w >= 0) S.box.splice(w, 1); } }
