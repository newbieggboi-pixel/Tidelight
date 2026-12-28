// ความยาก Mythic ตามอัตรา แรงแนะนำ/แรงผู้เล่น: node tools/simmyth.mjs [จำนวนรอบ]
import { FISH } from '../public/data/fish.js'; import { legends } from '../public/data/legends.js'; import { keeper } from '../public/data/hunt.js'; import { ZONE } from '../public/data/zones.js'; import { GEAR } from '../public/data/gear.js';
import { newFight, stepFight } from '../public/js/fight.js';
const N = +process.argv[2] || 150, all = [keeper, ...legends, ...FISH.filter(f => f.rarity === 'mythic')];
function play(f, P, L, R, react, slip = .006) {
  const z = ZONE[f.zone], m = f.depth || (f.hunt ? 115 : (z.tiers[1].to + z.tiers[2].to) / 2), d = Math.hypot(330, m * z.ppm * (z.fk || 1)), g = { power: P, speed: GEAR.reel.lv[R].speed, tough: GEAR.line.lv[L].tough, pas: new Set() };
  const q = newFight(f, f.hunt ? 1 : .8 + Math.random() * .5, g, d), dt = 1 / 30; let hist = [], tap = 0, lapse = 0;
  for (let t = 0; t < 400; t += dt) {
    const c = q.cmd, live = c && c.w <= 0; let want;                       // สิ่งที่คนเล่นอยากทำ ณ เฟรมนี้ แล้วหน่วงด้วยเวลาตอบสนอง
    if (c) want = c.k === 'hold' ? 1 : c.k === 'mash' ? (live && (tap += dt) > .13 ? (tap = 0, 2) : 0) : 0; else want = q.mode === 'burst' ? +(q.T < 40) : q.mode === 'tell' ? +(q.T < 52) : +(q.T < 70);
    if (f.id === 'frosttitan' && c) want = +(c.step % 2 === 0);
    hist.push(want); const k = Math.round((react + lapse) / dt); let w = hist.at(-1 - k) ?? 0; if (Math.random() < slip) lapse = .3; else if (Math.random() < .08) lapse = 0;
    if (w === 2) { q.was = false; } const o = stepFight(q, dt, !!w); if (o) return { o, t };
  } return { o: 'timeout', t: 400 };
}
for (const [who, react, slip] of [['คนเก่ง', .22, .004], ['คนทั่วไป', .32, .012]]) {
console.log('\n' + who + ': ชนะ% (วินาทีเฉลี่ย) | คอลัมน์ = แรงผู้เล่นเทียบแรงแนะนำ'); const col = [.4, .65, .85, 1, 1.5, 4];
console.log('ปลา'.padEnd(12), col.map(c => ('x' + c).padStart(10)).join(''));
for (const f of all) { const need = f.hunt ? f.depth || 115 : ZONE[f.zone].tiers[2].to, L = GEAR.line.lv.findIndex(l => l.depth >= need), zi = { pond: 2, reef: 3, sea: 5, ice: 6, deep: 7, trench: 8 }[f.zone], line = Math.max(L, zi);
  console.log(f.id.padEnd(12), col.map(c => { let w = 0, s = 0; const why = {}; for (let i = 0; i < N; i++) { const r = play(f, f.fight.pull * c, line, zi, react, slip); why[r.o] = (why[r.o] || 0) + 1; if (r.o === 'land') { w++; s += r.t; } } return `${Math.round(w / N * 100)}(${w ? Math.round(s / w) : '-'})`.padStart(10); }).join('')); }
}
