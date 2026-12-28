// เล่นกับเพื่อน: ห้องออนไลน์จริงผ่าน Supabase Realtime (WebSocket) + เทรดที่เซิร์ฟเวอร์ยืนยันทั้งสองฝั่ง
// ข้อมูลจากเพื่อนทุกช่องถูกตรวจก่อนใช้ และแสดงชื่อ/แชตด้วย textContent เท่านั้น
import { AV0, cleanAv, fromOld } from '../data/style.js'; import { S, N, T, activeRod, power, level, offer, tank } from './state.js'; import { F } from './fishing.js'; import { cloud, rpc, save, flush, beginTrade, finishTrade, clash, trading } from './save.js'; import { CLOUD } from '../data/config.js'; import { ZONE, ZONES } from '../data/zones.js'; import { FISH_BY_ID, FISH } from '../data/fish.js'; import { BOSS } from '../data/bosses.js'; import { DECO_BY } from '../data/deco.js'; import { RODS } from '../data/rods.js'; import { cleanLook } from '../data/look.js'; import { me as walker } from './pier.js';
export const R = { code: '', topic: '', pid: '', host: '', state: 'off', peers: new Map(), goal: { n: 0, k: 0 }, log: [] };   // state: off | join | on | lost
let ws = null, ref = 0, hb = 0, room = 0, sendT = 0, lastKey = '', retry = 0, joinRef = '', back = 0; let on = {}; export const listen = o => { on = o; };
const num = (v, a, b, d = 0) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d, str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').slice(0, n);
export const isHost = () => R.host === R.pid; export const live = () => [...R.peers.values()];
export async function join(code) {
  if (!cloud.code) return 'no_player'; R.state = 'join'; let r; try { r = await rpc('tl_room', { p_code: cloud.code, p_room: code || null }); } catch (e) { R.state = 'off'; return 'net'; }
  if (!r?.ok) { R.state = 'off'; return r?.why || 'net'; } Object.assign(R, { code: r.room, topic: r.topic, pid: r.pid, host: r.host, goal: { n: 0, k: 0 }, log: [] }); R.peers.clear(); N.on = true; N.own = null; N.mates = 0; back = 0;
  return await new Promise(ok => { let done = false; const fin = v => { if (!done) { done = true; ok(v); } }; connect(fin); setTimeout(() => { if (R.state !== 'on') { fin('net'); leave(); } }, 12000); });
}
function connect(fin) {
  clearTimeout(retry); try { ws = new WebSocket(`${CLOUD.url.replace('http', 'ws')}/realtime/v1/websocket?apikey=${CLOUD.key}&vsn=1.0.0`); } catch (e) { fin?.('net'); return; } const me = ws;
  ws.onopen = () => { joinRef = String(++ref); raw('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: false }, private: false } }, joinRef); hb = 0; };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (me !== ws) return; if (m.event === 'phx_reply' && m.ref === joinRef) { if (m.payload?.status === 'ok') { const re = R.state === 'lost'; R.state = 'on'; back = 0; lastKey = ''; fin?.('ok'); send('hi', {}); on.change?.(re ? 're' : 'on'); } else { fin?.('net'); ws.close(1000, 're'); } } else if (m.event === 'broadcast' && m.payload?.event) { try { take(m.payload.event, m.payload.payload || {}); } catch (x) { console.warn('net', x); } } else if (m.event === 'phx_error' || m.event === 'phx_close') me.close(1000, 're'); };
  ws.onclose = () => { if (me !== ws) return; ws = null; if (!N.on) return; R.state = 'lost'; on.change?.('lost'); retry = setTimeout(() => connect(fin), Math.min(15000, 1200 * 2 ** back++)); };
}
function raw(event, payload, r) { if (ws?.readyState === 1) ws.send(JSON.stringify({ topic: event === 'heartbeat' ? 'phoenix' : 'realtime:' + R.topic, event, payload, ref: r || String(++ref), join_ref: event === 'heartbeat' ? null : joinRef })); }
export function send(event, p) { if (R.state === 'on') raw('broadcast', { type: 'broadcast', event, payload: { i: R.pid, ...p } }); }
export function leave() { if (!N.on) return; send('bye', {}); const w = ws; ws = null; clearTimeout(retry); if (w) { try { w.close(1000, 'bye'); } catch (e) {} } if (N.own) { S.day = N.own.day; S.min = N.own.min; } Object.assign(N, { on: false, own: null, power: 0, mates: 0, zones: [] }); R.state = 'off'; R.peers.clear(); R.code = ''; cancelTrade(true); on.change?.('off'); save(); }
// ---------- สถานะของเรา: ส่งเมื่อเปลี่ยน และย้ำทุก 2 วินาที (ประหยัดโควตา)
function mine() {
  const f = F.fight, c = F.on ? { z: F.z.id, p: F.phase, x: Math.round(F.hook.x), y: Math.round(F.hook.y) } : { z: '', p: walker.to }; const o = { n: S.name || cloud.name, r: activeRod().id, w: S.wear, k: S.av, l: level().l, pw: +power(F.on ? F.z.id : S.zones.at(-1)).toFixed(1), ...c }; if (f && F.ff) Object.assign(o, { f: F.ff.s.id, s: +F.ff.sz.toFixed(2), d: +(f.d / f.d0).toFixed(2), a: +f.sta.toFixed(2), m: f.mode, h: f.ph }); if (isHost()) Object.assign(o, { t: [S.day, Math.round(S.min)], q: S.zones, g: [R.goal.n, R.goal.k] }); return o;
}
export function tick(dt) {
  if (!N.on) return; hb += dt; if (hb > 20) { hb = 0; raw('heartbeat', {}); } room += dt; if (room > 40) { room = 0; rpc('tl_room', { p_code: cloud.code, p_room: R.code }).then(r => { if (r?.ok) { if (R.host !== r.host) R.host = r.host; } else if (r && N.on) { on.kick?.(r.why); leave(); } }).catch(() => {}); }
  sendT += dt; if (R.state === 'on' && sendT > .33) { const o = mine(), k = [o.z, o.p, o.f, o.m, o.r, o.n, Object.values(o.w).join(), o.k.join(), o.g].join('|'); if (k !== lastKey || sendT > (o.p === 'fight' ? .9 : 2)) { lastKey = k; sendT = 0; send('st', o); } }
  let z = [], pw = 0; for (const [i, p] of R.peers) { p.age += dt; p.say && (p.sayT -= dt) <= 0 && (p.say = ''); if (p.age > 10) { R.peers.delete(i); N.mates = R.peers.size; on.peer?.(p, false); continue; } z = z.concat(p.q || []); pw = Math.max(pw, p.pw); const e = 1 - Math.exp(-dt * 5); p.hx += (p.x - p.hx) * e; p.hy += (p.y - p.hy) * e; p.tt += dt; }
  N.zones = z; N.power = pw; N.mates = R.peers.size; tradeTick(dt);
}
function peer(i) { if (typeof i !== 'string' || i.length > 40 || i === R.pid) return null; let p = R.peers.get(i); if (!p) { if (R.peers.size >= 3) return null; p = { i, n: 'เพื่อน', z: '', p: '', x: 0, y: 0, hx: 300, hy: 0, r: 'bamboo', w: {}, k: AV0, l: 1, pw: 1, age: 0, tt: 0, q: null, say: '', sayT: 0, fresh: true, aidT: 0 }; R.peers.set(i, p); lastKey = ''; N.mates = R.peers.size; } p.age = 0; return p; }
function take(ev, o) {
  if (ev === 'bye') { const p = R.peers.get(o.i); if (p) { R.peers.delete(o.i); N.mates = R.peers.size; on.peer?.(p, false); } return; } const p = peer(o.i); if (!p) return;
  if (ev === 'hi') { lastKey = ''; return; }
  if (ev === 'st') {
    p.n = str(o.n, 24) || 'เพื่อน'; const nz = ZONE[o.z] ? o.z : ''; if (nz !== p.z) { p.hx = num(o.x, -50, 1300); p.hy = num(o.y, -60, 1500); } p.z = nz; p.p = str(o.p, 8); p.x = num(o.x, -50, 1300); p.y = num(o.y, -60, 1500); p.r = RODS.some(r => r.id === o.r) ? o.r : 'bamboo'; p.l = Math.floor(num(o.l, 1, 60, 1)); p.pw = num(o.pw, 1, 140, 1);
    p.k = Array.isArray(o.k) && o.k.length === 12 ? fromOld(cleanLook(o.k, ['void', 'royal']), ['void', 'royal']) : cleanAv(o.k, ['void', 'royal']); p.w = {}; for (const k of ['hat', 'back', 'boat', 'charm']) { const w = o.w?.[k]; if (DECO_BY[w]?.slot === k) p.w[k] = w; } p.f = FISH_BY_ID[o.f] || BOSS[o.f] || null; p.s = num(o.s, .3, 3, 1); p.d = num(o.d, 0, 2, 1); p.a = num(o.a, 0, 1, 1); p.m = str(o.m, 8); p.ph = num(o.h, 0, 2);
    if (o.i === R.host) { p.q = Array.isArray(o.q) ? ZONES.map(z => z.id).filter(z => o.q.includes(z)) : null; const [d, m] = Array.isArray(o.t) ? o.t : []; if (Number.isFinite(d) && Number.isFinite(m)) { if (!N.own) N.own = { day: S.day, min: S.min }; const D = Math.floor(num(d, 1, 1e6, 1)), M = num(m, 0, 1439); if (S.day !== D || Math.abs(S.min - M) > 6) { S.day = D; S.min = M; } } if (Array.isArray(o.g)) { const n = Math.floor(num(o.g[0], 0, 99)), k = Math.floor(num(o.g[1], 0, 1e4)); if (!p.fresh && k > R.goal.k) on.goal?.(); R.goal = { n, k }; } } else p.q = null;
    if (p.fresh) { p.fresh = false; on.peer?.(p, true); } return;
  }
  if (ev === 'ch') { const t = str(o.t, 60); if (!t || (p.chT || 0) > performance.now() - 400) return; p.chT = performance.now(); p.say = t; p.sayT = 5; R.log.push([p.n, t]); R.log = R.log.slice(-30); on.chat?.(p, t); }
  if (ev === 'ct') { const f = FISH_BY_ID[o.f] || BOSS[o.f]; if (!f) return; if (isHost()) bump(); on.mate?.(p, f, num(o.s, .3, 3, 1)); }
  if (ev === 'aid' && o.to === R.pid && F.fight && p.aidT < performance.now()) { p.aidT = performance.now() + 5000; F.fight.aided=true; F.fight.hp = Math.min(1, F.fight.hp + .22); F.fight.sta = Math.max(.02, F.fight.sta - .06); on.aided?.(p); }
  if (ev === 'aqr' && o.to === R.pid && (p.aqT || 0) < performance.now()) { p.aqT = performance.now() + 2000; send('aqs', { to: p.i, a: Object.entries(S.aq).map(([k, v]) => [k, +v.toFixed(2)]), b: Object.keys(S.boss) }); on.visited?.(p); }
  if (ev === 'aqs' && o.to === R.pid && Array.isArray(o.a)) { const a = {}; for (const e of o.a.slice(0, 200)) if (FISH_BY_ID[e?.[0]]) a[e[0]] = num(e[1], .3, 3, 1); on.tank?.(p, a, (Array.isArray(o.b) ? o.b : []).filter(b => BOSS[b])); }
  if (ev === 'tr' && o.to === R.pid) tradeMsg(p, o);
}
export const say = t => { t = str(t, 60).trim(); if (!t) return; send('ch', { t }); R.log.push([S.name || cloud.name || 'ฉัน', t, 1]); R.log = R.log.slice(-30); R.me = { t, until: performance.now() + 5000 }; };
export const goalNeed = () => 6 * (N.mates + 1) + 4;
function bump() { if (!N.mates) return; R.goal.n++; if (R.goal.n >= goalNeed()) { R.goal = { n: 0, k: R.goal.k + 1 }; on.goal?.(); } lastKey = ''; }
export function caught(id, s) { if (!N.on) return; send('ct', { f: id, s: +s.toFixed(3) }); if (isHost()) bump(); }
export const aid = p => send('aid', { to: p.i }); export const visit = p => send('aqr', { to: p.i });
// ---------- เทรด: ตกลงกันในห้อง แล้วให้เซิร์ฟเวอร์จับคู่ข้อเสนอ ปลาถูกพักไว้ (S.esc) จนรู้ผลจริง จึงไม่หายและไม่ซ้ำ
export let X = null;                                              // { p, id, st: ask|asked|open|send|end, mine:[], theirs:[], okMe, okYou, v, vy }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const canTrade = () => !S.esc && !X && !clash && !trading && !pendingTrade();
export function askTrade(p) { if (!canTrade()) return false; X = { p, id: crypto.randomUUID(), st: 'ask', mine: [], theirs: [], okMe: false, okYou: false, t: 40 }; send('tr', { to: p.i, k: 'ask', id: X.id }); on.trade?.(); return true; }
export function answerTrade(y) { if (X?.st !== 'asked') return; send('tr', { to: X.p.i, k: y ? 'yes' : 'no', id: X.id }); if (y) { X.st = 'open'; X.t = 240; } else X = null; on.trade?.(); }
export function setMine(list) { if (X?.st !== 'open') return; X.mine = offer(list); X.okMe = X.okYou = false; send('tr', { to: X.p.i, k: 'put', id: X.id, l: X.mine }); on.trade?.(); }
export function lockTrade() { if (X?.st !== 'open' || !X.mine.length && !X.theirs.length) return; X.okMe = !X.okMe; send('tr', { to: X.p.i, k: 'ok', id: X.id, y: X.okMe, a: X.mine, b: X.theirs }); on.trade?.(); both(); }
export function cancelTrade(quiet) { if (!X || X.st === 'send') return; send('tr', { to: X.p.i, k: 'no', id: X.id }); X = null; if (!quiet) on.trade?.(); }
function tradeMsg(p, o) {
  if (typeof o.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(o.id)) return;
  if (o.k === 'ask') { if (!canTrade()) return send('tr', { to: p.i, k: 'busy', id: o.id }); X = { p, id: o.id, st: 'asked', mine: [], theirs: [], okMe: false, okYou: false, t: 38 }; on.trade?.('asked'); return; }
  if (!X || X.id !== o.id || X.p.i !== p.i || X.st === 'send') return;
  if (o.k === 'yes' && X.st === 'ask') { X.st = 'open'; X.t = 240; } if (o.k === 'no' || o.k === 'busy') { X = null; on.trade?.(o.k); return; }
  if (o.k === 'put' && X.st === 'open') { X.theirs = offer(o.l); X.okMe = X.okYou = false; } if (o.k === 'ok' && X.st === 'open') { X.okYou = !!o.y && same(offer(o.a), X.theirs) && same(offer(o.b), X.mine); both(); } on.trade?.();
}
// The full box stays on the server until both players have confirmed identical offers.
const tradeKey='tidelight.exchange'+(location.hash==='#p2'?'.p2':'');
function pendingTrade() { try { return JSON.parse(localStorage.getItem(tradeKey)); } catch {return null;} }
async function both() {
  if (!X || !X.okMe || !X.okYou || X.st!=='open') return;
  const x=X;
  x.st='send'; on.trade?.();
  if(!await beginTrade()) { X=null; on.trade?.('gone'); return; }
  const data={p_id:x.id,p_peer:x.p.i,p_rev:cloud.rev,p_give:x.mine,p_get:x.theirs};
  try { localStorage.setItem(tradeKey,JSON.stringify(data)); }
  catch { await finishTrade(false); X=null; on.trade?.('gone'); return; }
  await settle();
}
let busy=false;
export async function settle() {
  const e=pendingTrade(), me=cloud.code;
  if(!e || busy || !me || clash) return;
  busy=true;
  try {
    let status='pending';
    for(let n=0;n<=20 && status==='pending';n++) {
      if(me!==cloud.code || clash) return;
      const result=await rpc('tl_exchange',{...e,p_code:me,p_cancel:n===20 || !X});
      status=result.status;
      if(status==='pending') await new Promise(r=>setTimeout(r,1200));
    }
    if(me!==cloud.code) return;
    if(status==='pending') throw new Error('pending');
    const done=status==='done';
    await finishTrade(done);
    localStorage.removeItem(tradeKey);
    X=null; on.trade?.(done?'done':'cancelled',{id:e.p_id,give:e.p_give,get:e.p_get});
  } catch {
    if(X) X.st='late'; on.trade?.('late'); setTimeout(settle,5000);
  } finally { busy=false; }
}
function tradeTick(dt) { if (!X) return; if (X.st !== 'send' && X.st !== 'late') { X.t -= dt; if (X.t <= 0 || !R.peers.has(X.p.i)) { cancelTrade(); on.trade?.('timeout'); } } }
