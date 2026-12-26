import { GEAR, BAITS } from '../data/gear.js'; import { FISH, FISH_BY_ID } from '../data/fish.js'; import { ZONES, ZONE } from '../data/zones.js'; import { QUESTS } from '../data/quests.js'; import { RODS, ROD, ROD_QUESTS } from '../data/rods.js'; import { activeEvents, weatherOf, WEATHER, seasonOf, rnd } from '../data/events.js';
export const fresh = () => ({ v: 2, t: 0, name: '', coins: 30, day: 1, min: 7 * 60, rods: ['bamboo'], rod: 'bamboo', gear: { reel: 0, line: 0, sonar: 0, box: 0 }, baits: { dough: 5, shrimp: 3 }, bait: 'worm', box: [], dex: {}, quests: [], qd: 0, reroll: 0, rq: {}, zones: ['pond'], zone: 'pond', depth: 3, lamp: false, st: { caught: 0, earned: 0, lost: 0 }, tut: {}, mute: false });
export let S = fresh();
const num = (v, d, a = 0, b = 1e9) => v !== null && v !== '' && Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
export function clean(o) {                                   // เซฟจากภายนอกต้องถูกตรวจทุกช่องก่อนใช้ (รองรับเซฟรุ่นแรก v1 ด้วย)
  const s = fresh(); if (!o || typeof o !== 'object') return s;
  s.t = num(o.t, 0, 0, 1e15); s.name = String(o.name || '').slice(0, 24); s.coins = Math.floor(num(o.coins, 0, 0, 1e12)); s.day = Math.floor(num(o.day, 1, 1)); s.min = num(o.min, 420, 0, 1439.9);
  for (const k in s.gear) s.gear[k] = Math.floor(num(o.gear?.[k], 0, 0, GEAR[k].lv.length - 1));
  const own = Array.isArray(o.rods) ? o.rods : RODS.slice(0, 1 + Math.floor(num(o.gear?.rod, 0, 0, 4))).map(r => r.id); s.rods = RODS.filter(r => r.id === 'bamboo' || own.includes(r.id)).map(r => r.id); s.rod = s.rods.includes(o.rod) ? o.rod : s.rods.reduce((a, b) => ROD[b].power > ROD[a].power ? b : a);
  s.baits = {}; for (const k in BAITS) if (k !== 'worm') s.baits[k] = Math.floor(num(o.baits?.[k], 0, 0, 9999));
  s.bait = BAITS[o.bait] && (o.bait === 'worm' || s.baits[o.bait]) ? o.bait : 'worm';
  s.box = (Array.isArray(o.box) ? o.box : []).filter(f => FISH_BY_ID[f?.id]).slice(0, 90).map(f => ({ id: f.id, s: num(f.s, 1, .3, 3) }));
  for (const f of FISH) { const d = o.dex?.[f.id]; if (d) s.dex[f.id] = { n: Math.floor(num(d.n, 1, 1)), s: num(d.s, 1, .3, 3) }; }
  s.quests = (Array.isArray(o.quests) ? o.quests : []).filter(q => q && QUESTS.some(t => t.type === q.type) && BAITS[q.bait?.[0]]).slice(0, 3).map(q => ({ type: q.type, zone: ZONE[q.zone] ? q.zone : undefined, fish: FISH_BY_ID[q.fish] ? q.fish : undefined, rarity: ['uncommon', 'rare', 'epic'].includes(q.rarity) ? q.rarity : undefined, need: num(q.need, 1, 1, 50), have: num(q.have, 0, 0, 50), text: String(q.text || '').replace(/[<>&"]/g, '').slice(0, 160), coins: Math.floor(num(q.coins, 20, 0, 1e6)), bait: [q.bait[0], num(q.bait[1], 1, 0, 50)] }));
  for (const k in ROD_QUESTS) { const q = o.rq?.[k]; if (q) s.rq[k] = { i: Math.floor(num(q.i, 0, 0, ROD_QUESTS[k].length)), h: Math.floor(num(q.h, 0, 0, 99)) }; }
  s.qd = num(o.qd, 0); s.reroll = num(o.reroll, 0); s.zones = ZONES.filter(z => z.id === 'pond' || (Array.isArray(o.zones) && o.zones.includes(z.id))).map(z => z.id); s.zone = s.zones.includes(o.zone) ? o.zone : 'pond';
  s.depth = num(o.depth, 3, .5, 2000); s.lamp = !!o.lamp; s.mute = !!o.mute; for (const k in s.st) s.st[k] = num(o.st?.[k], 0, 0, 1e12); if (o.tut && typeof o.tut === 'object') for (const k of ['sold', 'up', 'rod']) if (o.tut[k]) s.tut[k] = 1; return s;
}
export function setState(o) { S = clean(o); }
export const g = k => k === 'rod' ? ROD[S.rod] : GEAR[k].lv[S.gear[k]];
export const pas = id => ROD[S.rod].passive?.id === id;
export const phase = (m = S.min) => m < 300 || m >= 1140 ? 'night' : m < 430 || m >= 1010 ? 'twilight' : 'day';
const sm = (m, a, b) => Math.min(1, Math.max(0, (m - a) / (b - a)));
export const night = (m = S.min) => m < 720 ? 1 - sm(m, 270, 390) : sm(m, 1080, 1190);
export const eclipse = () => activeEvents(S.day, S.min).some(e => e.id === 'eclipse') ? Math.min(sm(S.min, 540, 600), 1 - sm(S.min, 900, 960)) : 0;
export const dark = () => Math.max(night(), eclipse() * .82);
export const dusk = (m = S.min) => { const b = (c, w) => Math.max(0, 1 - Math.abs(m - c) / w); return Math.max(b(350, 100), b(1080, 110)); };
export const clock = (m = S.min) => String(m / 60 | 0).padStart(2, '0') + ':' + String((m % 60) / 10 | 0) + '0';
export const season = () => seasonOf(S.day);
export const weatherId = zone => weatherOf(S.day, S.min < 720 ? 0 : 1, zone && ZONE[zone].cold);
export const weather = zone => WEATHER[weatherId(zone)];
export const events = zone => activeEvents(S.day, S.min, zone);
export const hasEvent = (id, zone) => events(zone).some(e => e.id === id);
export function fishNow(f) {                                  // ปลาชนิดนี้ออกหากินตอนนี้ไหม
  const p = phase(); if (f.time !== 'any' && f.time !== p && !(f.time === 'night' && eclipse() > .5)) return false;
  if (f.season && season().id !== f.season) return false; if (f.weather && weatherId(f.zone) !== f.weather && !(f.weather === 'storm' && false)) return false; return !f.event || hasEvent(f.event, f.zone);
}
export function tick(mins) { S.min += mins; if (S.min >= 1440) { S.min -= 1440; S.day++; return true; } return false; }
export const sellMul = () => hasEvent('festival') ? 1.3 : 1;
let mk = [0, '', null];
export function market() { const key = S.day + S.zones.join(); if (mk[1] === key) return mk[2]; const o = FISH.filter(f => S.zones.includes(f.zone) && !['legendary', 'mythic'].includes(f.rarity)), at = n => o[Math.floor(rnd(S.day * 1.7 + n) * o.length)], m = {}; m[at(555).id] = .75; m[at(99).id] = 1.3; m[at(33).id] = 1.4; m[at(0).id] = 1.7; mk = [0, key, m]; return m; }
export const kg = (id, s) => FISH_BY_ID[id].kg * s ** 2.6, cm = (id, s) => FISH_BY_ID[id].len * s;
export const price = (id, s, m = market()) => Math.max(1, Math.round(FISH_BY_ID[id].price * s ** 1.7 * (m[id] || 1) * sellMul()));
export const rollSize = zone => { const u = (Math.random() + Math.random() + Math.random()) / 3; let s = .62 + u * .76; if (Math.random() < .07) s += .15 + Math.random() * .4; s *= (weather(zone).size || 1) * (pas('gravity') ? 1.12 : 1); return Math.round(Math.min(2.6, s) * 1000) / 1000; };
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
  for (const k in ROD_QUESTS) { const q = S.rq[k], st = q && ROD_QUESTS[k][q.i]; if (!st || st.t !== 'catch' || q.h >= st.need) continue; if (st.zone && st.zone !== f.zone || st.id && st.id !== id || st.rar && ORDER.indexOf(f.rarity) < ORDER.indexOf(st.rar) || st.time && st.time !== phase() || st.event && !hasEvent(st.event) || st.season && f.season !== st.season) continue; if (++q.h >= st.need) done.push(k); }
  return done;
}
export function rodQuestState(k) { if (S.rods.includes(k)) return { done: true }; const q = S.rq[k]; if (!q) return { open: true }; const st = ROD_QUESTS[k][q.i], have = st.t === 'deliver' ? S.box.filter(b => b.id === st.id).length : q.h; return { st, i: q.i, n: ROD_QUESTS[k].length, have: Math.min(have, st.need), ready: have >= st.need }; }
export function rodQuestAdvance(k) { const r = rodQuestState(k); if (!r.ready) return null; if (r.st.t === 'deliver') takeSmallest(r.st.id, r.st.need); const q = S.rq[k]; q.i++; q.h = 0; if (q.i >= ROD_QUESTS[k].length) { delete S.rq[k]; S.rods.push(k); return 'rod'; } return 'step'; }
export function takeSmallest(id, n) { while (n--) { let w = -1; S.box.forEach((b, j) => { if (b.id === id && (w < 0 || b.s < S.box[w].s)) w = j; }); if (w >= 0) S.box.splice(w, 1); } }
