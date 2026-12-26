// ระบบสู้ปลา: คำนวณล้วน ไม่แตะหน้าจอ จึงนำไปจำลองทดสอบสมดุลได้ (tools/sim.mjs)
export const LO = 16, HI = 86;                    // แรงตึงต่ำกว่า LO = หย่อน, สูงกว่า HI = สายเริ่มขาด
const R = (a, b, r) => a + (b - a) * r();
export function newFight(spec, size, gear, d0, rnd = Math.random) {
  return { spec, k: spec.fight, pull: spec.fight.pull * Math.pow(size, .7) * (gear.pull || 1), pas: gear.pas, fz: 0, gear, d: d0, d0, T: 42, hp: 1, slack: 0, sta: 1, mode: 'pull', t: R(1, 1.8, rnd), age: 0, rnd, load: 0, ev: [], dash: 0 };
}
const MUL = { pull: .8, tell: .55, rest: .28, anchor: 1.25, frozen: .3 };
export function stepFight(f, dt, reel, env = {}) {
  const k = f.k, g = f.gear; f.age += dt; f.t -= dt; f.ev.length = 0;
  if (f.t <= 0) {
    if (f.mode === 'pull' || f.mode === 'anchor') { f.mode = 'tell'; f.t = k.tell; f.ev.push('tell'); }
    else if (f.mode === 'tell') { f.mode = 'burst'; f.t = k.burst * (.7 + .3 * f.sta); f.dash = f.rnd() < .5 ? -1 : 1; f.ev.push('burst'); }
    else if (f.mode === 'burst') { f.mode = 'rest'; f.t = k.rest * (1.5 - .5 * f.sta); f.ev.push('rest'); if (f.pas === 'zap') { f.sta = Math.max(0, f.sta - .15); f.ev.push('zap'); } }
    else { f.mode = k.kind === 'stopgo' && f.sta > .15 ? 'anchor' : 'pull'; f.t = R(k.every[0], k.every[1], f.rnd) * (1.7 - .7 * f.sta); f.ev.push(f.mode); }
  }
  if (f.pas === 'freeze' && (f.fz += dt) >= 6) { f.fz = 0; f.mode = 'frozen'; f.t = 1.4; f.ev.push('freeze'); }
  const m = f.mode === 'burst' ? k.mul * (f.pas === 'breath' ? .7 : 1) : MUL[f.mode];
  f.load = f.pull / g.power * m * (.42 + .58 * f.sta) * (env.light && f.spec.lightShy ? 1.35 : 1);
  let tgt = reel ? 38 + 55 * f.load : 5 + 31 * f.load;
  if (f.d >= f.d0 + 240) tgt += 30;                 // สายหมดรอก
  f.T += (Math.min(125, tgt) - f.T) * (1 - Math.exp(-(tgt > f.T ? 3.1 : 4.4) * dt));
  if (f.T > HI) f.hp -= dt * ((f.T - HI) / 14) * 1.15 / g.tough; else f.hp = Math.min(1, f.hp + dt * (f.pas === 'gravity' ? .4 : .1));
  if (f.T < LO) f.slack += dt / 1.7; else f.slack = Math.max(0, f.slack - dt * 1.3);
  if (reel && f.T > 18) f.d -= g.speed * (1 - .5 * f.sta * Math.min(1, (g.speed - 44) / 100)) * Math.max(f.mode === 'anchor' ? 0 : .06, Math.min(1.1, 1.18 - f.load * .62)) * dt;
  else if (f.pas !== 'gravity') f.d = Math.min(f.d0 + 250, f.d + k.speed * Math.min(1.4, f.load) * (f.mode === 'burst' ? 1.7 : .8) * dt);
  if (f.T > 28) f.sta = Math.max(0, f.sta - dt / k.sta * (reel ? 1 : .5) * Math.min(1.2, f.T / 62));
  if (f.hp <= 0) return 'snap'; if (f.slack >= 1) return 'escape'; if (f.d <= 0) return 'land'; return null;
}
