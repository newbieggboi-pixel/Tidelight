// ระบบสู้ปลา: คำนวณล้วน ไม่แตะหน้าจอ จึงนำไปจำลองทดสอบสมดุลได้ (tools/sim.mjs)
import { seals } from '../data/hunt.js';
export const LO = 16, HI = 86;                    // แรงตึงต่ำกว่า LO = หย่อน, สูงกว่า HI = สายเริ่มขาด
const R = (a, b, r) => a + (b - a) * r();
export function newFight(spec, size, gear, d0, rnd = Math.random) {
  const pas = gear.pas instanceof Set ? gear.pas : new Set(gear.pas ? [gear.pas] : []);
  // Mythic: แรงปลาอย่างน้อย floor เท่าของแรงเรา เบ็ดแรงสุดก็ยังต้องสู้ | เบ็ดอ่อนกว่าปลา = ปลาแทบไม่เหนื่อย (weak)
  const myth = spec.rarity === 'mythic' && !spec.boss, pull = Math.max((gear.pullOf ?? spec.fight.pull) * (1+.18*(gear.overload||0)) * Math.pow(size, .7) * (gear.pull || 1), myth ? gear.power * MYTH.floor : 0);
  return { sealIndex:0, spec, k: spec.fight, myth, weak: myth ? Math.max(0, pull / gear.power - 1) : 0, pull, pas, fz: 0, gear, d: d0, d0, T: 42, hp: 1, slack: 0, sta: pas.has('bless') ? .82 : 1, max: pas.has('bless') ? .82 : 1, grace: pas.has('grace') ? 1 : 0, hi: myth ? 82 : HI, boss: !!(spec.boss || spec.phases), ph: 0, cmd: null, ct: 5, taps: 0, was: false, mode: 'pull', t: R(1, 1.8, rnd), age: 0, rnd, load: 0, ev: [], dash: 0 };
}
export const MYTH = { floor: .87, tol: .42, weak: 2.6, idle: .22, hurt: 3.7, regen: .25, jolt: 30, rage: 80 };
const MUL = { pull: .8, tell: .55, rest: .28, anchor: 1.25, frozen: .3, feint: .1 };
export function stepFight(f, dt, reel, env = {}) {
  const k = f.k, g = f.gear; f.age += dt; f.t -= dt; f.ev.length = 0; if (reel && !f.was && !f.ext) f.taps++; f.was = reel; if(f.spec.hunt && f.sealIndex<seals.length) {
    // Each seal gates the reel, even with a maxed rod. Missing a beat ends this cast only.
    const gate=[.82,.54,.26][f.sealIndex];
    if(f.cmd || f.d<=f.d0*gate || f.age>4+f.sealIndex*6) {
      if(f.spec.legend) return legendBeat(f,dt,reel);
      if(!f.cmd) {
        const k=seals[f.sealIndex];
        f.cmd={k,w:1.1,w0:1.1,t:CMD[k].t,bad:0,n:0,need:CMD[k].n||0};
        f.ev.push('warn');
      }
      command(f,dt,reel);
      if(f.ev.includes('cmdfail')) return 'escape';
      if(f.ev.includes('cmdok')) f.sealIndex++;
      return null;
    }
  }
  if (f.boss) { const c = command(f, dt, reel); if (c) return f.hp <= 0 ? snap(f) : null; }
  if (f.t <= 0) {
    if (f.mode === 'pull' || f.mode === 'anchor') { f.mode = 'tell'; f.t = k.tell; f.ev.push('tell'); }
    else if (f.mode === 'tell' && f.boss && f.ph && f.rnd() < (f.spec.fx === 'ink' ? .5 : .32)) { f.mode = 'feint'; f.t = .75; f.ev.push('feint'); }
    else if (f.mode === 'tell' || f.mode === 'feint') { f.mode = 'burst'; f.t = k.burst * (.7 + .3 * f.sta); f.dash = f.rnd() < .5 ? -1 : 1; f.ev.push('burst'); if (f.myth) f.T += MYTH.jolt * (.5 + .5 * f.sta); }
    else if (f.mode === 'burst') { f.mode = 'rest'; f.t = k.rest * (1.5 - .5 * f.sta); f.ev.push('rest'); if (f.pas.has('zap')) { f.sta = Math.max(0, f.sta - .15); f.ev.push('zap'); } if (f.pas.has('siphon')) { f.sta = Math.max(0, f.sta - .1); f.hp = Math.min(1, f.hp + .12); } }
    else { f.mode = k.kind === 'stopgo' && f.sta > .15 ? 'anchor' : 'pull'; f.t = R(k.every[0], k.every[1], f.rnd) * (1.7 - .7 * f.sta); f.ev.push(f.mode); }
  }
  if (f.pas.has('freeze') && (f.fz += dt) >= 6) { f.fz = 0; f.mode = 'frozen'; f.t = 1.4; f.ev.push('freeze'); }
  const m = f.mode === 'burst' ? k.mul * (f.boss ? [1, 1.06, 1.12][f.ph] : 1) * (f.pas.has('breath') ? .7 : 1) : MUL[f.mode];
  const relief=f.pas.has('sakura') && f.age<5 ? .75 : f.pas.has('lava') && f.mode==='burst' ? 1/1.5 : 1;
  f.load = relief * f.pull / g.power * m * (.42 + .58 * f.sta) * (env.light && f.spec.lightShy ? 1.35 : 1);
  if (f.myth && f.age > MYTH.rage) f.load *= 1 + (f.age - MYTH.rage) * .02;          // ยื้อนานเกินไป ปลาคลั่ง ดึงแรงขึ้นเรื่อย ๆ
  let tgt = reel ? 38 + 55 * f.load : 5 + 31 * f.load;
  if (f.d >= f.d0 + 240) tgt += 30;                 // สายหมดรอก
  f.T += (Math.min(125, tgt) - f.T) * (1 - Math.exp(-(tgt > f.T ? 3.1 : 4.4) * dt));
  if (f.T > f.hi) f.hp -= dt * ((f.T - f.hi) / 14) * 1.15 * (f.myth ? MYTH.hurt / Math.sqrt(g.tough) : 1 / g.tough) * (f.pas.has('sand') ? .65 : 1); else f.hp = Math.min(1, f.hp + dt * ((f.pas.has('gravity') ? .4 : .1) * (f.myth ? MYTH.regen : 1)));
  if (f.T < LO) f.slack += dt / (f.pas.has('wings') ? 3.4 : 1.7); else f.slack = Math.max(0, f.slack - dt * 1.3);
  if (reel && f.T > 18) f.d -= g.speed * (1 - .5 * f.sta * Math.min(1, (g.speed - 44) / 100)) * Math.max(f.mode === 'anchor' ? 0 : .06, Math.min(1.1, 1.18 - f.load * .62)) * (f.mode === 'rest' && f.pas.has('ember') ? 1.45 : 1) / (1 + f.weak * 2.2) * dt;
  else if (!f.pas.has('gravity')) f.d = Math.min(f.d0 + 250, f.d + k.speed * Math.min(1.4, f.load) * (f.mode === 'burst' ? 1.7 : .8) * dt);
  if (f.T > 28) f.sta = Math.max(0, f.sta - dt / k.sta * (reel ? 1 : f.myth ? MYTH.idle : .5) * Math.min(1.2, f.T / 62) / (1 + f.weak * MYTH.weak));
  if (f.boss && f.ph < 2) {                         // บอส: หมดแรง = เข้าช่วงต่อไป ยังลากขึ้นเรือไม่ได้
    f.d = Math.max(f.d, f.d0 * .16);
    if (f.sta <= 0) { f.ph++; f.sta = 1; f.hp = Math.min(1, f.hp + .35); f.d = Math.min(f.d0 + 60, f.d + f.d0 * .42); f.mode = 'burst'; f.t = k.burst * 1.25; f.dash = 1; f.ct = 3.5; if (f.ph === 2 && f.spec.hi) f.hi = f.spec.hi; f.ev.push('phase'); }
  }
  if(f.spec.hunt && f.sealIndex<3) f.d=Math.max(f.d,f.d0*.15);
  if (f.hp <= 0) return snap(f); if (f.slack >= 1) return 'escape'; if (f.d <= 0) return 'land'; return null;
}

function snap(f) { if (f.grace > 0) { f.grace--; f.hp = .4; f.T = 45; f.ev.push('grace'); return null; } return 'snap'; }
// ท่าประจำตัวของบอส: เตือน .95 วิ แล้วสั่งให้หยุดดึง / กดค้าง / แตะรัว (คืน true = ช่วงนี้ไม่คิดแรงตึงปกติ)
export const CMD = { stop: { t: 1.5 }, hold: { t: 1.7 }, mash: { t: 2.6, n: 9 } };
function command(f, dt, reel) {
  const c = f.cmd; if (!c) { if ((f.ct -= dt) > 0 || f.ph < 1 || !['pull', 'rest'].includes(f.mode)) return false; const a = f.spec.cmds, k = a[Math.floor(f.rnd() * a.length) % a.length]; const w0 = f.pas.has('seer') ? 1.45 : .95; f.cmd = { k, w: w0, w0, t: CMD[k].t, bad: 0, n: 0, need: CMD[k].n || 0 }; f.ev.push('warn'); return true; }
  f.T += (50 - f.T) * Math.min(1, dt * 4); f.slack = 0; f.t += dt;
  if (c.w > 0) { c.w -= dt; f.taps = 0; if (c.w <= 0) f.ev.push('cmd'); return true; }
  c.t -= dt; if (c.k === 'stop' && reel) { c.bad += dt; f.hp -= dt * (f.myth ? 1.8 : .9) / Math.sqrt(f.gear.tough); } if (c.k === 'hold') { if (!reel) { c.bad += dt; f.hp -= dt * (f.myth ? 1.5 : .7) / Math.sqrt(f.gear.tough); f.d = Math.min(f.d0 + 120, f.d + 90 * dt); } else f.d -= 8 * dt; } if (c.k === 'mash') c.n = f.taps;
  const win = c.k === 'mash' && c.n >= c.need; if (c.t <= 0 || win) { const ok = c.k === 'mash' ? win : c.bad < (f.myth ? MYTH.tol : .55); if (ok) f.sta = Math.max(.02, f.sta - .13); else if (c.k === 'mash') f.hp -= .5 / Math.sqrt(f.gear.tough) + .2; f.ev.push(ok ? 'cmdok' : 'cmdfail'); f.cmd = null; f.ct = (f.ph === 2 ? 4.6 : 7.5) + f.rnd() * 2; f.mode = 'rest'; f.t = ok ? 1.5 : .5; }
  return true;
}

// Legend beats use only ticket-seeded randomness and replayed controls.
function legendBeat(f,dt,reel) {
  const id=f.spec.id, stage=f.sealIndex;
  if(!f.cmd) {
    const w=id==='moonveil'?1.95:1.2, period=id==='wreckking'?2.2:1.35;
    f.cmd={w,w0:w,t:period,period,k:'stop',bad:0,step:0,gap:55,ice:0,
      double:f.rnd()<.5,real:Math.floor(f.rnd()*3),label:f.spec.move_};
    f.ev.push('warn');
  }
  const c=f.cmd, prev=c.w;
  c.w-=dt;
  const warm=c.w>0;
  if(!warm && prev>0) f.ev.push('cmd');
  let fail=false, count=1;
  switch(id) {
    case 'moonveil': {
      c.k=c.double?'hold':'stop';
      c.label=warm?'ฟังแรงสาย…':'◯';
      const pulse=c.pulse;
      c.pulse=warm && (Math.abs(c.w-1.52)<.14 || c.double && Math.abs(c.w-.87)<.14);
      if(c.pulse && !pulse) f.ev.push('tug');
      f.T=c.pulse?80:34;
      if(!warm && reel!==c.double) c.bad+=dt;
      break;
    }
    case 'volteel':
      f.T=Math.min(100,Math.max(18,f.T+dt*(reel?48:-82)));
      c.label=warm?'ผ่อนสายก่อนฟ้าผ่า':'กระแสไฟ! อย่าดึง';
      fail=!warm && f.T>36;
      break;
    case 'wreckking':
      c.k='hold';
      if(!warm) {
        c.gap=Math.min(100,c.gap+dt*((reel?65:0)-52-stage*6));
        f.T=100-c.gap;
        fail=c.gap<=0;
      }
      c.label=warm?'เตรียมดึงหนีซากเรือ':'ระยะพ้นสมอ '+Math.ceil(c.gap)+'% · ดึง!';
      break;
    case 'tidebloom': {
      count=3;
      const real=c.step===c.real;
      c.k=real?'hold':'stop';
      c.label=warm?'มองหาฝูงปลาสีทอง':real?'ฝูงปลากลับมา!':'เงากลีบดอกไม้';
      if(!warm && reel!==real) c.bad+=dt;
      break;
    }
    case 'frosttitan': {
      count=2+stage;
      const pull=c.step%2===0;
      c.k=pull?'hold':'stop';
      if(!warm) c.ice=Math.max(0,c.ice+dt*(pull===reel?-.7:1.5));
      fail=c.ice>=1;
      c.label=warm?'เตรียมดึงแล้วพัก':(pull?'ดึง! ':'พัก! ')+'รอกแข็ง '+Math.round(c.ice*100)+'%';
      break;
    }
  }
  if(!warm) c.t-=dt;
  if(fail || c.bad>MYTH.tol) {
    f.ev.push('cmdfail');
    return id==='frosttitan'||id==='volteel'?'snap':'escape';
  }
  if(c.t<=0) {
    if(++c.step<count) { c.t=c.period; c.bad=0; f.ev.push('cmd'); }
    else {
      f.ev.push('cmdok'); f.cmd=null; f.sealIndex++; f.T=40;
      f.sta=Math.max(.02,f.sta-.12); f.mode='rest'; f.t=1.4;
    }
  }
  return null;
}
