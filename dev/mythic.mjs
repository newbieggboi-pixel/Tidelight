// Mythic ประจำเหตุการณ์ (สู้ 3 ช่วง มีท่าบังคับ): ผลที่เล่นต้องตรงกับที่เซิร์ฟเวอร์จำลองซ้ำ และเบ็ดอ่อนต้องไม่ชนะ
import assert from 'node:assert/strict'; import { fresh, setState, S, fishNow } from '../public/js/state.js'; import { fightGear, fightRandom, specimen } from '../public/js/rules.js'; import { newFight, stepFight } from '../public/js/fight.js'; import { FISH } from '../public/data/fish.js'; import { economy } from '../server/economy/verify.js';
const order = ['pond', 'reef', 'sea', 'ice', 'deep', 'trench'];
for (const f of FISH.filter(f => f.rarity === 'mythic')) {
  assert.equal(f.bait.worm, undefined); const base = { ...fresh(), zones: order.slice(0, order.indexOf(f.zone) + 1), zone: f.zone, gear: { line: 8, reel: 7, sonar: 3, box: 3 }, xp: 60000, st: { caught: 50, earned: 0, lost: 0 } };
  const run = async (rod,ticket) => { const save = { ...base, rods: ['bamboo', rod], rod }; setState(save); S.zone = f.zone; find: for (let d = 1; d < 400; d++) for (let m = 0; m < 1440; m += 30) { S.day = d; S.min = m; if (fishNow(f)) break find; } const day = S.day, min = S.min; save.day = day; save.min = min;
    const {s} = specimen(ticket,f), d = 900, q = newFight(f, s, fightGear(f,s), d, fightRandom(ticket)), frames = []; q.ext = true; let end, tap = 0;
    for (let i = 0; i < 12000 && !end; i++) { const c = q.cmd; if (c?.k === 'mash' && c.w <= 0 && i % 4 === 0) q.taps++; const reel = c ? c.k === 'hold' : q.mode === 'burst' ? q.T < 40 : q.T < 66; frames.push([1 / 30, +reel, q.taps]); end = stepFight(q, 1 / 30, reel); }
    const r = await economy({ code: 'x', request: crypto.randomUUID(), rev: 1, actions: [{ type: 'sail', v: f.zone }, { type: 'land', ticket, id: f.id, s, d, frames, spawnDay: day, spawnMin: min, hookDay: day, hookMin: min }] }, async (fn, a) => fn === 'tl_snapshot' ? { save, now: Date.now(), meta: {}, party: [], shared: [], casts: { [ticket]: { zone: f.zone, age: 500, worn: [] } }, goods: [], ruby: 0, rev: 1 } : { ok: true, ...a }); return [end, r.ok ? 'ok' : r.why, Math.round(q.age)]; };
  // Sample different masses and fight patterns. Even a high-end rod can snap.
  let wins=0;
  for(let i=0;i<16;i++){
    const ticket=((0xab4ce121+Math.imul(i,0x9e3779b1))>>>0).toString(16).padStart(8,'0')+'-'+(0x1000+i*3221).toString(16)+'-40ca-8c20-'+(0x300000+i*93991).toString(16)+'728ba9';
    const a=await run('cosmos',ticket), b=await run('bamboo',ticket);
    assert.equal(a[1],a[0]==='land'?'ok':'fight',f.id+a);
    if(a[0]==='land')wins++;
    assert.notEqual(b[0],'land');assert.equal(b[1],'fight');
  }
  assert(wins>0,f.id);
  console.log('PASS',f.id,'cosmos',wins+'/16','bamboo 0/16');
}
