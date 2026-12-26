// แม่แบบเควส: make(ctx) คืน {type,...} หรือ null ถ้ายังไม่เหมาะกับผู้เล่น
import { FISH, FISH_BY_ID, RARITY } from './fish.js';
const RATE = { pond: 14, reef: 48, sea: 230, ice: 480, deep: 950, trench: 1900 }, top = c => RATE[c.zones.at(-1).id];
const pick = a => a[Math.floor(Math.random() * a.length)], R5 = n => Math.max(20, Math.round(n / 5) * 5);
export const QUESTS = [
  { type: 'count', make: c => { const n = 4 + Math.floor(Math.random() * 4), z = pick(c.zones); return { zone: z.id, need: n, text: `ตกปลาใน${z.name} ${n} ตัว`, coins: R5(n * RATE[z.id]), bait: ['shrimp', 3] }; } },
  { type: 'deliver', make: c => { let o = FISH.filter(f => c.dex[f.id] && f.zone !== 'xmas' && ['common', 'uncommon'].includes(f.rarity) && !f.season && !f.weather); o = o.slice(-10); if (!o.length) return null; const f = pick(o), n = f.rarity === 'common' ? 2 + Math.floor(Math.random() * 2) : 1; return { fish: f.id, need: n, text: `ส่ง${f.name} ${n} ตัว`, coins: R5(f.price * n * 1.9), bait: ['dough', 4] }; } },
  { type: 'record', make: c => { const o = Object.keys(c.dex).filter(i => FISH_BY_ID[i].zone !== 'xmas' && c.dex[i].n >= 2 && c.dex[i].s < 1.45 && !['legendary', 'mythic'].includes(FISH_BY_ID[i].rarity)); if (!o.length) return null; const f = FISH_BY_ID[pick(o)]; return { fish: f.id, need: 1, text: `ตก${f.name}ให้หนักกว่าสถิติตัวเอง`, coins: R5(f.price * 2.4 + 30), bait: ['shrimp', 4] }; } },
  { type: 'discover', make: c => { const o = FISH.filter(f => !c.dex[f.id] && c.zones.some(z => z.id === f.zone) && !f.event && !f.season && !f.weather); if (!o.length) return null; const f = o[Math.floor(Math.random() * Math.min(3, o.length))]; return { fish: f.id, need: 1, text: `ค้นพบปลาปริศนา: ${f.clue}`, coins: R5(f.price * 1.6 + 60), bait: [f.rarity === 'common' ? 'shrimp' : Object.entries(f.bait).sort((a, b) => b[1] - a[1])[0][0], 3] }; } },
  { type: 'rarity', make: c => { const r = Object.keys(c.dex).length > 6 ? 'rare' : 'uncommon'; return { rarity: r, need: 1, text: `ตกปลาระดับ ${RARITY[r].name} ขึ้นไป 1 ตัว`, coins: top(c) * (r === 'rare' ? 9 : 5), bait: ['glow', 2] }; } }
];
