import {installLanguage} from './locale.js';
installLanguage();
import {trait} from '../data/giants.js';
import {celebrations} from '../data/fair.js';
import * as Fair from './fair.js?v=38';
import {openBag} from './inventory.js';
import {installProfile,portrait} from "./profile.js";
import {costume} from './collection.js';
import { catchBonus } from './rules.js';
import * as A from './assets.js'; import * as R from './render.js'; import * as U from './ui.js'; import * as SV from './save.js'; import * as AU from './audio.js'; import { F, listen, enter, leave, callBoss, lucky, shoal, press, release, reelIn, step, finish, add } from './fishing.js'; import { CMD, LO } from './fight.js';
import * as U2 from './ui2.js'; import * as TR from './trip.js'; import * as BT from './beat.js'; import * as PR from './pier.js'; import * as NT from './net.js'; import { xmasOpen } from '../data/xmas.js';
import * as U3 from './ui3.js'; import * as U4 from './ui4.js'; import * as SC from './screen.js'; import * as SH from './shop.js'; import { RUBY, RUBY_FISH, merchant } from '../data/merchant.js';
import {byZone,aim,findMap} from '../data/legends.js'; import * as SM from './sim.js'; import { SIM } from './state.js';
import { unlocked, S, T, N, gainXp, xpOf, mod, has, pas, price, mateXp, mateCoin, bossEnd, bossReady, takeSmallest, tick, questCatch, rodQuestCatch, fillQuests, g, events, weatherId, setState, season, clean } from './state.js'; import { FISH_BY_ID, RARITY } from '../data/fish.js'; import { ZONE } from '../data/zones.js'; import { ROD } from '../data/rods.js';
const $ = U.$, sfx = AU.sfx; let mode = 'title', W = 0, H = 0, last = 0, t = 0, ready = false, acc = 0;
// ---------- จอ: เกมเป็นแนวนอนเสมอ ถ้าถือแนวตั้งจะหมุนภาพให้
let W0 = 0, inset = [0, 0, 0, 0];
function layout() {
  const w = innerWidth, h = innerHeight; if (SC.typing() && w === W0) return SC.kb(); W0 = w; SC.base(h);                 // แป้นพิมพ์เปิดอยู่: ไม่ย่อทั้งเกม
  const rot = h > w * 1.05, a = $('app'), was = W + 'x' + H; W = rot ? h : w; H = rot ? w : h; a.style.width = W + 'px'; a.style.height = H + 'px'; a.classList.toggle('rot', rot); a.classList.toggle('nar', W / H < 2.05); a.style.transform = rot ? `translateX(${w}px) rotate(90deg)` : 'none';
  const f = Math.max(11.5, Math.min(Math.max(22, H / 44), W / 54, H / 23.5)); document.documentElement.style.fontSize = f + 'px'; document.documentElement.style.setProperty('--vh', H + 'px'); a.classList.toggle('low', H / f < 21); a.classList.toggle('tall', H / f > 30); const c = getComputedStyle($('hud')); inset = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(c['padding' + k]) || 0); R.resize(W, H, mode !== 'fish'); place = 3; if (was !== W + 'x' + H && U.isOpen() && U.view) U.redraw();
}
SC.init(layout);
const told = new Set(); let mk = merchant().on ? merchant().k : 0, need0 = 0, idleT = 0, evk = null, place = 0, busySail = false; addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 200));
// ---------- เปลี่ยนโหมด
function home() { if(SV.clash || SV.trading) return; BT.start(); let tr = TR.end(); const sim = SIM.on; if (sim) { SM.end(); tr = null; simHud(); } else SV.record('home'); if(mode!=='harbor')dockAt(mode==='fish'&&!sim?F.z.id:S.zone,mode==='fish'); mode = 'harbor'; leave(); $('hud').hidden = false; $('hud').classList.add('at'); show(false); $('fairButton').textContent='อีเวนต์'; $('harbor').hidden = false; $('title').hidden = true; layout(); fillQuests(); U.harborBadges(); hint(''); const nw = U.fresh_(told); if (nw.length) U.toast('เปิดใหม่: ' + nw.map(q => q.name + (nw.length < 3 ? ' ' + q.tip : '')).join(' · ')); if (!S.st.caught) hint('แตะ “ออกเรือ” เพื่อเริ่มตกปลา'); else if (S.box.length && !S.tut.sold) hint('แตะ “ตลาดปลา” เพื่อขายปลา'); else if (S.tut.sold && !S.tut.up && unlocked('shop')) hint('แตะ “ร้านอุปกรณ์” ดูเบ็ดคันใหม่'); U.hud(); SV.save(); SV.flush(true); if (tr && (tr.n || tr.found || tr.bosses)) setTimeout(() => { if (mode === 'harbor' && !U.isOpen()) U2.tripView(tr); }, 250); if (sim) setTimeout(() => { if (mode === 'harbor' && !U.isOpen()) U.act('sim'); }, 60); }
function simHud() { const L = SIM.log.slice(SIM.from), w = L.filter(q => q.out === 'land').length, l = L.at(-1); $('app').classList.toggle('sim', SIM.on); $('bHome').lastElementChild.textContent = SIM.on ? 'จบทดสอบ' : 'กลับท่า'; $('simb').hidden = !SIM.on; const s = `จำลอง · จับได้ ${w}/${L.length}${l ? ` · ล่าสุด ${l.sec.toFixed(1)} วิ` : ''}`; if ($('simb').textContent !== s) $('simb').textContent = s; }
function show(f) { $('atlas').hidden=f; $('fairButton').hidden=false; for (const i of ['bHome', 'bl', 'dep', 'act']) $(i).hidden = !f; $('sonar').hidden = !f || !S.gear.sonar; for (const i of ['bBack', 'ten', 'pw', 'bNpc', 'cmd', 'bBoss', 'bBoon']) $(i).hidden = true; $('mates').replaceChildren(); $('names').replaceChildren(); }
async function sail(z,destination=null) { if (busySail) return; if (z === 'xmas' && !SIM.on && !xmasOpen()) return U.toast('ด่านคริสต์มาสปิดแล้ว เจอกันปีหน้า'); busySail = true; const L = $('sailing'); $('harbor').hidden = true; L.hidden = false; L.querySelector('b').textContent = 'กำลังแล่นไป' + ZONE[z].name; try { await A.loadZone(z, p => { L.querySelector('i').style.width = p * 100 + '%'; }); } catch (e) { U.toast('โหลดโซนไม่สำเร็จ ตรวจอินเทอร์เน็ตแล้วลองใหม่'); L.hidden = true; busySail = false; home(); return; } L.hidden = true; busySail = false; mode = 'fish'; layout(); F.destination=destination; enter(z); if (SIM.on) { SM.entered(); simHud(); } SV.record('sail',z); SV.save(); SV.flush(true); if (S.seal) { const n = F.fish.length; lucky({ x: 0, y: 0, big: true }); if (F.fish.length > n) { S.seal--; SV.record('seal'); F.fish.slice(n).forEach(f => { f.life = 400; }); setTimeout(() => U.toast('ยันต์ทำงาน! มีปลา Epic ขึ้นไปว่ายรออยู่ในโซนนี้'), 900); } } evk = events(z).map(e => e.id).join(); need0 = 0; idleT = 0; R.V.cx = 0; R.V.cy = -R.V.H * .5; show(true); hint(tip_()); if(z==='reef'&&!S.gear.line) U.toast('สายไนลอน 90 เหรียญ · เพิ่มความลึกจาก 6 เป็น 50 ม.'); U.hud(); const ev = events(z).filter(e => e.id !== 'festival'); if (ev.length) U.toast(ev[0].name + ': ' + ev[0].desc); }
function hint(s) { if ($('hint').textContent !== s) $('hint').textContent = s; }
const tip_ = () => {
  if(F.tracking && !F.boss) {
    const l=byZone(F.z.id);
    if(F.phase==='idle'||F.phase==='charge') return l.name+' · '+(aim(l.id,F.t)==null?'โยนเบ็ด':'ปล่อยในกรอบสีขาว');
    if(F.phase==='wait' && !F.suitor && l.id==='moonveil') return 'นิ่งไว้ · '+Math.max(0,3-F.huntWait).toFixed(1);
  }
  const c = S.st.caught; if (F.phase === 'idle') return c < 3 ? 'กดค้างแล้วปล่อยเพื่อโยน' : S.box.length >= g('box').cap ? 'กล่องเต็มแล้ว กลับท่าเรือไปขายปลา' : ''; if (F.phase === 'charge') return 'ปล่อยนิ้วเพื่อโยน'; if (F.phase === 'wait') return c < 4 ? 'รอปลาตอด อย่าเพิ่งตวัด จนเห็นเครื่องหมาย !' : ''; return ''; };
// ---------- ปุ่ม
const hold = (id, dn, up) => { const e = $(id); e.addEventListener('pointerdown', v => { v.preventDefault(); try { e.setPointerCapture(v.pointerId); } catch (x) {} AU.start(); dn(); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(k, up); e.addEventListener('contextmenu', v => v.preventDefault()); };
import {harbor,ports} from './ports.js';
function dockAt(id,travel=true){
 const port=ports[id]&&S.zones.includes(id)?ports[id]:ports.pond;
 PR.setPort(port); $('hud').dataset.port=port.id; $('atlas').textContent=port.id==='pond'?'แผนที่เกาะ':port.name+' ▾';
 if(travel){
  if(mode==='harbor')layout();
  PR.place('sail');PR.go('pier');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('cv').animate?.([{opacity:.4},{opacity:1}],{duration:420});
 }else PR.place('pier');
 place=3;
}
installProfile();
Fair.install(id=>{if(mode==='harbor'&&!SV.clash&&!SV.trading&&!busySail)dockAt(id)});
const latch=()=>costume.worn[7]===8 && F.phase==='fight' && !F.fight?.cmd;
const canPlay = () => !SV.clash && !SV.trading && mode === 'fish' && !U.isOpen(); const down = () => { if (canPlay()) { if(latch()&&F.press){release();$('act').classList.remove('dn');return} press(); $('act').classList.add('dn'); } }, up = e => { if(latch()&&e && ['pointerup','lostpointercapture'].includes(e.type))return; release(); $('act').classList.remove('dn'); };
hold('act', down, up); hold('cv', () => { if (mode === 'harbor') PR.skip(); if (mode === 'fish' && F.phase !== 'idle') down(); }, up); hold('bUp', () => { F.up = canPlay(); }, () => { F.up = false; SV.save(); }); hold('bDn', () => { F.down = canPlay(); }, () => { F.down = false; SV.save(); });
const btn = (i, f) => $(i).addEventListener('click', () => { AU.start(); sfx.tap(); f(); });
btn('bBack', reelIn); btn('bHome', () => { if (F.phase === 'fight') U.toast('กำลังสู้ปลาอยู่'); else home(); }); btn('bBag',()=>{if(!F.on||F.phase==='idle')openBag()}); btn('bBook', () => { if (F.phase !== 'fight') U.open(U.dexView); }); btn('bMate', () => { if (F.phase !== 'fight') U.open(U2.mateView); }); btn('bBoss', () => { if (F.phase === 'idle') U.open(U2.bossView); }); btn('bBoon', () => { if (F.phase === 'idle') U.open(U2.boonView); }); btn('bCog', () => { if (F.phase !== 'fight') U.open(U.cogView); }); btn('bBait', () => { if (F.phase === 'idle') U.open(U.baitView); else U.toast('เก็บสายก่อนแล้วค่อยเปลี่ยนเหยื่อ'); }); btn('bLamp', () => { S.lamp = !S.lamp; U.hud(); SV.save(); }); btn('bBox', () => { if (F.phase !== 'fight') U.open(U.boxView); });
const begin = () => { if(SV.clash || SV.cloud.state==='wait') return; S.mute && AU.mute(true); home(); if (!S.made && !S.st.caught) U3.startCreate(); }; const enterNow = async () => { if (!SV.inClaude() && !SV.session()?.code) { if (!(await SV.guest(S.name))) U.toast('ยังเชื่อมคลาวด์ไม่ได้ เกมบันทึกในเครื่องไว้ให้ก่อน'); } else SV.flush(true); BT.beat(); if (SV.cloud.state === 'out') U.toast('บัญชีนี้ออกจากระบบแล้ว ไปที่ตั้งค่าเพื่อล็อกอินใหม่'); const n = await SV.topups(); if (n) { U.toast(`ได้รับรูบี้ที่เติม +${n}`); U.hud(); } SH.sync(); if (SV.cloud.admin) SH.pend(); NT.settle(); const rm = new URLSearchParams(location.search).get('room'); if (rm && /^[0-9A-Za-z]{5}$/.test(rm) && SV.cloud.code) { history.replaceState(null, '', location.pathname + location.hash); U2.joinCode(rm.toUpperCase()); } else Fair.welcome(); };
btn('go', () => { if(SV.clash || SV.cloud.state==='wait') return; begin(); if (S.made || S.st.caught) enterNow(); }); btn('bRuby', () => { if (F.phase !== 'fight') U.open(U3.rubyView); }); btn('gc', U4.openAcc); $('fs').hidden = SC.app; if (!SC.can) $('fsT').textContent = 'วิธีเล่นเต็มจอ'; else $('fsT').dataset.fs = ''; btn('bFs', SC.toggle); btn('fs', () => SC.can ? SC.toggle() : U.open(U.homeView)); btn('bNpc', () => { if (F.phase === 'idle') U.open(F.z.xmas ? U2.santaView : U.marinView); else U.toast('เก็บสายก่อนแล้วค่อยคุย'); });
addEventListener('keydown', e => { if (e.repeat || ['TEXTAREA', 'INPUT'].includes(e.target.tagName)) return; if (e.code === 'Space' || e.code === 'Enter') { if (canPlay()) { e.preventDefault(); AU.start(); down(); } } if (e.code === 'ArrowUp') F.up = canPlay(); if (e.code === 'ArrowDown') F.down = canPlay(); if (e.code === 'KeyF' && SC.can && !e.ctrlKey && !e.metaKey) SC.toggle(); if (e.code === 'Escape' && U.isOpen() && !U.asking() && F.phase !== 'card') U.close(); }); addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') up(); if (e.code === 'ArrowUp') F.up = false; if (e.code === 'ArrowDown') F.down = false; });
addEventListener('blur', () => { up(); F.up = F.down = false; }); document.addEventListener('visibilitychange', () => { if (document.hidden && mode!=='title') { up(); SV.save(); SV.flush(true); } last = 0; });
// ---------- เหตุการณ์จากการตกปลา
let msg = '', msgT = 0; const say = (s, d = 1.8) => { msg = s; msgT = d; };
listen({
  huntHint: t=>say(t,3),
  keeper: async spec=>{
    SV.save();
    if (SIM.on) { if (spec.legend) S.legends.won = [spec.id]; else S.hunt = 2; sfx.epic(); U.toast('โหมดจำลอง · ไม่ได้ของจริง'); return U2.huntLog(true); }
    const ok=await SV.push();
    if(SV.clash || F.phase!=='card') return;
    if(ok && (spec.legend?S.legends.won.includes(spec.id):S.hunt===2)) { sfx.epic(); U2.huntLog(true); }
    else { finish(); U.toast('ตรวจผลในสมุดตำนานเมื่อเชื่อมต่ออีกครั้ง'); }
  },
  offline: () => U.toast('เชื่อมต่อเซิร์ฟเวอร์ก่อนโยนเบ็ดอีกครั้ง'),
  hud: U.hud, full: () => { sfx.no(); U.toast('กล่องเต็มแล้ว กลับท่าเรือไปขายปลาก่อน'); }, early: () => say('ตวัดเร็วไป ปลาตกใจหนี รอเครื่องหมาย !'), miss: () => say('ช้าไป! ปลากินเหยื่อแล้วหนี'), noBait: b => U.toast('เหยื่อหมด เปลี่ยนเป็นไส้เดือน'), shy: () => { say('แสงโคมทำให้ปลาบางตัวหนี ลองปิดโคม', 3); },
  bite: () => say(''), lost: (o) => { SV.record('lost'); say(o === 'snap' ? 'สายขาด! ปล่อยนิ้วตอนปลาพุ่ง หรืออัปเกรดสาย' : 'สายหย่อนเกินไป ปลาหลุด ดึงให้เข็มอยู่ในแถบเขียว', 3.4); SV.save(); },
  fake: () => say('ของปลอม! อย่าเพิ่งตวัด รอเครื่องหมายสีแดง'), bossTry: n => { say(`บอสรู้ทัน เหลือโอกาสอีก ${n} ครั้ง`, 3); sfx.lost(); },
  bossLost: (b, w) => { bossEnd(b, false); SV.record('lost',b.id); say({ snap: 'สายขาด! ', escape: 'สายหย่อน บอสหลุดไป ', spook: 'บอสเบื่อแล้วว่ายจากไป ' }[w] + 'ตกอีก 3 ตัวเพื่อท้าใหม่', 5); S.st.lost++; SV.save(); },
  bossWin: (b, sec) => { const r = bossEnd(b, true, sec), rb = r.first ? RUBY.bossFirst : RUBY.boss, x = Math.round(r.xp * (1 + mod('xp') / 100) * mateXp()); T.bosses++; BT.boss();  T.coins += r.coins; T.xp += x; NT.caught(b.id, 1); SV.save(); SV.flush(true); setTimeout(() => { if(SV.clash) return; U2.bossCard(b, { ...r, ruby: rb, xp: x, sec: Math.round(sec) }); grow(gainXp(x)); U.hud(); }, 420); },
  caught: c => {
    const d = S.dex[c.id], isNew = !d, isRec = d && c.s > d.s, f = FISH_BY_ID[c.id], p = price(c.id, c.s), lines = [], bonus = isNew ? Math.round(p * .6) + 10 : 0; if(F.trace.contest)lines.push(Fair.festivalFish(F.contest-1)+celebrations[F.contest-1][2]+' · รอเซิร์ฟเวอร์ยืนยัน'); if(F.trace.signal) lines.push('<b class="rbl">กลีบเรืองแสง '+S.legends.petals.length+'/3 · เปิดสมุดเพื่อตามรอยต่อ</b>'); if(F.trace.hunt==='carrier') lines.push('<b class="rbl">พบแหวนทอง! เปิดเมนูเหยื่อเพื่อเกี่ยวแหวน</b>');
    let cash = 0; S.dex[c.id] = { n: (d?.n || 0) + 1, s: Math.max(d?.s || 0, c.s) }; S.st.caught++; if (SIM.on) lines.push('โหมดจำลอง · ไม่ได้ของจริง'); else BT.caught();
    const pay = (n, t) => { n = Math.max(1, Math.round(n)); cash += n; lines.push(`${t} +${n.toLocaleString('en-US')}`); }; if (bonus) pay(bonus, 'โบนัสค้นพบ'); if (mod('cash')) pay(p * mod('cash') / 100, 'พรนักสะสม'); if (has('paw')) pay(p * .08, 'แมวคาบเหรียญ'); if (has('santa') && S.st.caught % 5 === 0) pay(p, 'ถุงของขวัญ'); if (catchBonus(F.ticket,F.worn).gift) pay(p, 'ของขวัญจากคันดาว');
    const x = Math.round(xpOf(f) * (isNew ? 1.6 : 1) * (1 + mod('xp') / 100) * mateXp()); lines.push(`EXP +${x}${mateXp() > 1 ? ` (เล่นกับเพื่อน ×${mateXp()})` : ''}`); const rb = RUBY_FISH[f.rarity] ? RUBY_FISH[f.rarity]+catchBonus(F.ticket,F.worn).ruby : 0; if (rb) lines.unshift(`<b class="rbl">รูบี้ +${rb}</b>`); S.coins += cash; S.st.earned += cash; T.xp += x; if (isNew) T.news++; TR.caught(c, f, cash);
    const z = F.z.id; if (z === 'xmas') { const o = ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(f.rarity); S.xq.c++; if (o > 1) S.xq.r++; if (o > 2) S.xq.e++; } const r0 = bossReady(z); S.bm[z] = Math.min(12, (S.bm[z] || 0) + (has('royal') ? 2 : 1)); if (!SIM.on && !r0 && bossReady(z)) U.toast('บอสของโซนนี้รู้ตัวแล้ว กด “ท้าบอส” ได้เลย');
    questCatch(c.id, isRec, isNew); const rq = rodQuestCatch(c.id); (['epic', 'legendary', 'mythic'].includes(f.rarity) || isNew ? sfx.epic : sfx.win)(); NT.caught(c.id, c.s); SV.save(); if(F.trace.hunt) SV.flush(true); const done = S.quests.filter(q => q.type !== 'deliver' && q.have >= q.need && !q.told); rq.forEach(k => U.toast('เควส' + ROD[k].name + 'ครบขั้นแล้ว · กลับไปหา' + (ROD[k].npc||'มาริน'))); done.forEach(q => { q.told = 1; U.toast('เควสสำเร็จ กลับไปรับรางวัลที่ท่าเรือ'); });
    setTimeout(() => { if (!SV.clash && F.caught === c) { U.catchCard(c, { isNew, isRec, lines, twin: c.twin }); grow(gainXp(x)); U.hud(); } }, 420);
  }
});
const grow = r => { if (SIM.on) return; if (r.up) { sfx.level(); U.toast(`เลเวล ${r.up}! แรงสู้ +${r.up - 1}%`); } r.got.forEach(U2.gotDeco); };
TR.wire({ spot:(id,data)=>{ const n=findMap(S,F.z.id,id); if(n) U.toast('เศษแผนที่โบราณ '+n+'/3'); SV.record('spot',id,data); SV.save(); }, say: s => { say(s, 3); sfx.ping(); }, xp: grow, lucky, shoal, got: (a, b, id) => { if (id) U2.gotDeco(id); else sfx.win(); U.toast(a + ': ' + b); U.hud(); SV.save(); } });
// ---------- เล่นกับเพื่อน
let ask = false; const viewing = v => U.isOpen() && U.view === v;
NT.listen({
  peer: (p, y) => { U.toast(p.n + (y ? ' เข้ามาในห้องแล้ว' : ' ออกจากห้องแล้ว')); (y ? sfx.win : sfx.lost)(); if (viewing(U2.mateView) && !U2.typing()) U.redraw(); },
  chat: () => { sfx.msg(); if (viewing(U2.mateView) && !U2.typing()) U.redraw(); }, mate: (p, f, s) => { if (f.boss) U.toast(`${p.n} ล้มบอส ${f.name}!`); else if (!['common', 'uncommon'].includes(f.rarity)) U.toast(`${p.n} ตก${f.name}ได้ (${RARITY[f.rarity].name})`); },
  goal: () => { sfx.epic(); U.toast('ครบเป้าหมายห้องแล้ว รอเซิร์ฟเวอร์ตรวจและส่งหีบเหรียญ'); SV.save(); SV.flush(true); }, aided: p => { say(p.n + ' ช่วยพยุงสายให้!', 2.4); sfx.win(); }, visited: p => U.toast(p.n + ' แวะมาชมตู้ปลาของคุณ'), tank: (p, a, b) => { if (F.phase !== 'fight') U2.showVisit(p.n, a, b); },
  kick: w => U.toast(w === 'full' ? 'ห้องเต็มแล้ว' : 'ห้องนี้ปิดไปแล้ว'), change: s => { if (s === 'lost') U.toast('หลุดจากห้อง กำลังต่อใหม่'); if (s === 're') U.toast('กลับเข้าห้องแล้ว'); if (s === 'off' && F.on && !S.zones.includes(F.z.id) && !F.z.xmas) { U.close(); home(); U.toast('บัตรผ่านของหัวห้องหมดแล้ว กลับท่าเรือ'); } if (viewing(U2.mateView) && !U2.typing()) U.redraw(); },
  trade: (k, e) => { ask = k === 'asked' || ask && !!NT.X; if (k === 'asked') { sfx.msg(); if (U.isOpen() || F.phase !== 'idle' && F.on) U.toast(NT.X.p.n + ' ชวนเทรดปลา'); return; } if (k === 'done') { sfx.epic(); U.toast(`เทรดสำเร็จ ได้ปลา ${e.get.length} ตัว`); } if (k === 'cancelled') U.toast('เทรดไม่สำเร็จ คืนปลาให้ครบแล้ว'); if (k === 'no') U.toast('เพื่อนยกเลิกการเทรด'); if (k === 'busy') U.toast('เพื่อนกำลังเทรดอยู่'); if (k === 'gone') U.toast('ปลาบางตัวไม่อยู่ในกล่องแล้ว'); if (k === 'late') U.toast('เน็ตช้า จะยืนยันผลเทรดให้อัตโนมัติ'); if (viewing(U2.tradeView)) { if (NT.X) U.redraw(); else U.close(); } U.hud(); }
});
const doing = p => !p.z ? PR.PLACE[p.p] || 'ที่ท่าเรือ' : p.z !== F.z.id ? ZONE[p.z].name : p.p === 'fight' && p.f ? 'สู้ ' + p.f.name : p.p === 'wait' ? 'รอปลากิน' : 'บนเรือ', aidAt = {};
function mateHud() {
  const b = $('mates'), l = mode === 'fish' ? NT.live() : []; while (b.children.length > l.length) b.lastChild.remove(); $('mateN').hidden = !N.on; const c = String(N.mates + 1); if ($('mateN').textContent !== c) $('mateN').textContent = c;
  l.forEach((p, i) => { let e = b.children[i]; if (!e) { e = document.createElement('div'); e.append(document.createElement('b'), document.createElement('span')); b.append(e); } const help = p.p === 'fight' && p.f && (p.f.boss || ['epic', 'legendary', 'mythic'].includes(p.f.rarity)) && F.phase !== 'fight' && !(aidAt[p.i] > performance.now()); let k = e.querySelector('button'); if (help && !k) { k = document.createElement('button'); k.textContent = 'ช่วย!'; k.onclick = () => { NT.aid(p); aidAt[p.i] = performance.now() + 5500; sfx.buy(); k.remove(); }; e.append(k); } if (!help) k?.remove(); const T_ = [p.n + ' ', doing(p) + ' ']; [0, 1].forEach(j => { if (e.children[j].textContent !== T_[j]) e.children[j].textContent = T_[j]; }); });
}
function tags() {
  const b = $('names'), me = NT.R.me && NT.R.me.until > performance.now() ? [{ me: 1, t: NT.R.me.t }] : [], l = mode === 'harbor' && N.on ? R.names.map((q, i) => ({ up: q.y0 > 254 ? [0, 1.5, 3, 1.5][i] : i ? 0 : 1.5, n: q.p ? q.p.n + ' Lv ' + q.p.l : '', t: q.p ? q.p.say : me[0]?.t || '', x: q.x, y: q.y })) : mode === 'fish' && N.on ? [...R.names.map(n => ({ n: n.p.n + ' Lv ' + n.p.l, t: n.p.say, x: n.x, y: n.y })), ...me.map(m => ({ n: '', t: m.t, x: 12 + F.z.seatX - R.V.cx, y: F.z.boatY + F.z.seatY - 14 - R.V.cy }))] : []; while (b.children.length > l.length) b.lastChild.remove();
  b.className = mode === 'harbor' ? 'ph' : ''; l.forEach((q, i) => { let e = b.children[i]; if (!e) { e = document.createElement('div'); e.append(document.createElement('p'), document.createElement('span')); b.append(e); } e.style.left = q.x * R.V.css + 'px'; e.style.top = Math.max(70, q.y * R.V.css - (q.up || 0) * parseFloat(document.documentElement.style.fontSize)) + 'px'; e.hidden = q.y < -60 || q.y > R.V.H; e.children[0].hidden = !q.t; if (e.children[0].textContent !== q.t) e.children[0].textContent = q.t; if (e.children[1].textContent !== q.n) e.children[1].textContent = q.n; });
}
U.bind({
  localRods: Fair.localRods,
  walk: (k, f) => PR.go(k, () => { if (mode === 'harbor' && !U.isOpen()) f(); }),
  quit: () => { NT.leave(); if (mode === 'fish') home(); }, entered: () => { told.clear(); who(); SH.clear(); if (wantOrders) { wantOrders = false; setTimeout(() => U.act('orders'), 60); } $('go').textContent = goText(); if (mode === 'title') SV.flush(true); else { begin(); enterNow(); } },
  boss: async b => { try { await A.loadBoss(b.id); } catch (e) { return U.toast('โหลดบอสไม่สำเร็จ ลองใหม่อีกครั้ง'); } if (F.on && F.z.id === b.zone && F.phase === 'idle' && !F.boss) { callBoss(b); say(b.name + ' ปรากฏตัว! โยนเบ็ดเลย', 4); } }, cardok: () => { finish(); U.close(); U.hud(); SV.save(); }, take: takeSmallest, grow, made: () => { U.close(); enterNow(); }, login: () => SV.guest(S.name), hud: () => U.hud(), room: () => U.hud(),

  sim: async (f, o) => { if (busySail || SIM.on || mode !== 'harbor') return; SM.begin(f, o); await sail(f.zone); },
  sail, home, keep: k => { SV.record(k ? 'keep' : 'free', F.caught?.id); if (k && F.caught) for (let i = 0; i < (F.caught.twin ? 2 : 1) && S.box.length < g('box').cap; i++) S.box.push({ id: F.caught.id, s: F.caught.s, ...trait(F.caught.mu) }); if (k && F.caught && mateCoin() > 1) { const c = Math.round(price(F.caught.id, F.caught.s) * (mateCoin() - 1)); S.coins += c; S.st.earned += c; T.coins += c; } if (!k) U.toast('ปล่อยกลับลงน้ำแล้ว'); sfx.tap(); finish(); U.close(); U.hud(); SV.save(); },
  sleep: m => { if (N.on && !NT.isHost()) return U.toast('อยู่ในห้องเพื่อน เวลาเดินตามหัวห้อง'); const s0 = season().id; if (S.min >= m) S.day++; S.min = m; if (season().id !== s0) setTimeout(() => U.toast('เข้าสู่' + season().name + 'แล้ว'), 1600); U.close(); U.toast(m === 360 ? 'อรุณสวัสดิ์ วัน ' + S.day : 'ค่ำแล้ว ปลากลางคืนเริ่มออกหากิน'); U.hud(); SV.save(); }, closed: () => { if (mode === 'harbor') home(); }
});
// ---------- ลูปหลัก
function fishHud() {
  $('fairButton').hidden=F.phase!=='idle';
  $('fairButton').textContent=F.contest?'กำลังแข่ง':'อีเวนต์';
  const p = F.phase, q = F.suitor, a = $('act'), T = $('actT'); let s = 'โยนเบ็ด', cls = ''; if (p === 'charge') s = 'ปล่อย!'; if (p === 'fly' || p === 'back' || p === 'card') { s = '…'; cls = 'calm'; } if (p === 'wait') { s = 'กระตุก'; cls = 'calm'; if (q && q.mode === 'fake') s = 'รอ!'; else if (q && q.mode === 'bite') { s = 'ตวัด!'; cls = 'hot'; } else if (q && q.mode !== 'look') s = 'รอ…'; } if (p === 'fight') s = latch() && F.press?'พัก':'ดึง';
  if (T.textContent !== s) T.textContent = s; a.classList.toggle('calm', cls === 'calm'); a.classList.toggle('hot', cls === 'hot'); $('bBack').hidden = p !== 'wait'; $('bNpc').hidden = !(F.z.npc && p === 'idle'); if (F.z.npc && $('npcN').textContent !== 'คุยกับ' + F.z.npcName) $('npcN').textContent = 'คุยกับ' + F.z.npcName; U.sideHud(p === 'idle'); $('dep').hidden = p === 'fight'; $('bl').hidden = p === 'fight'; $('pw').hidden = p !== 'charge'; if (p === 'charge') $('pw').firstElementChild.style.clipPath = `inset(0 ${100 - F.power * 100}% 0 0)`;
  const target=p==='charge' && F.tracking && !F.boss?aim(byZone(F.z.id).id,F.t):null;
  $('pw').classList.toggle('marked',target!=null);
  if(target!=null) $('pw').style.setProperty('--mark',((target-.115)*100)+'%');
  const f = F.fight; $('ten').hidden = !(p === 'fight' && f); if (f && p === 'fight') { $('tNow').style.left = Math.min(100, Math.max(0, f.T)) + '%'; $('tSta').style.transform = `scaleX(${f.sta})`; $('tHp').style.transform = `scaleX(${Math.max(0, f.hp)})`; const m = f.cmd ? f.spec.legend ? f.spec.move_+' '+(f.sealIndex+1)+'/3' : f.spec.hunt ? 'ปลดตรา '+(f.sealIndex+1)+'/3' : (f.spec.move_ || 'ท่าประจำตัว') : f.mode === 'feint' ? 'หลอก! ยังไม่พุ่งจริง' : f.T > f.hi ? 'สายจะขาด ปล่อยนิ้ว!' : f.T < LO + 3 && !F.press ? 'หย่อนไป ดึง!' : f.mode === 'tell' ? 'จะพุ่งแล้ว!' : f.mode === 'burst' ? 'พุ่ง! ผ่อนสาย' : f.mode === 'frozen' ? 'แช่แข็งอยู่ ดึงเต็มที่!' : f.mode === 'anchor' ? 'มันเกาะนิ่ง รอก่อน' : f.mode === 'rest' ? 'พักอยู่ ดึงเลย' : 'กดค้างเพื่อดึง'; if ($('tMsg').textContent !== m) $('tMsg').textContent = m; const d = (f.d / F.z.ppm / (F.z.fk || 1)).toFixed(F.z.ppm > 5 ? 1 : 0) + ' ม.'; if ($('tDist').textContent !== d) $('tDist').textContent = d; }
  $('bph').hidden = !f?.boss; if (f?.boss) [...$('bph').children].forEach((e, i) => { e.className = i < f.ph ? 'no' : i === f.ph ? 'on' : ''; }); if (f) { const w = f.hi - 16 + '%', o = document.querySelector('.z.ok'); if (o.style.width !== w) o.style.width = w; }
  const c = p === 'fight' && f?.cmd, C = $('cmd'); C.hidden = !c; if (c) { const w = c.w > 0, m = c.label || (w ? { stop: 'เตรียมหยุดดึง', hold: 'เตรียมกดค้าง', mash: 'เตรียมแตะรัว' }[c.k] : { stop: 'หยุดดึง!', hold: 'กดค้าง!', mash: `แตะรัว! ${Math.min(c.n, c.need)}/${c.need}` }[c.k]); C.className = f.spec.id==='moonveil'?'warn':c.k + (w ? ' warn' : ''); C.classList.toggle('legend',!!f.spec.hunt); if (C.children[0].textContent !== m) C.children[0].textContent = m; C.children[1].style.transform = `scaleX(${w ? 1 - c.w / c.w0 : c.k === 'mash' ? c.n / c.need : c.t / (c.period||CMD[c.k].t)})`; }
  hint(msgT > 0 && msg ? msg : tip_());
}
let sT = 0; const RN = { rain: .05, storm: .1 }; R.onThunder.f = () => sfx.thunder();
function news() { const e = events(F.z.id).map(e => e.id).join(); if (evk !== null && e !== evk) for (const q of events(F.z.id)) if (!evk.includes(q.id)) U.toast(q.name + '! ' + q.desc); evk = e; }
for (const k of ['error', 'unhandledrejection']) addEventListener(k, e => { const x = e.error || e.reason; window.tlErr = String(x?.stack || x?.message || e.message || '').replace(/https?:\/\/[^/\s]+/g, '').slice(0, 300); });          // แนบไปกับการแจ้งบั๊ก
function frame(ts) {
  requestAnimationFrame(frame); if (!ready) return; const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts; t += dt; msgT -= dt; const pause = U.isOpen() || SV.clash || SV.trading;
  if (mode === 'fish') {
    if (!pause && SIM.on) { if (F.phase === 'idle') SM.arm(); simHud(); }
    if (!pause) { step(dt); TR.tick(dt); idleT = F.phase === 'idle' && !F.boss ? idleT + dt : 0; if (idleT > .5) { if (T.need > need0) { need0 = T.need; U.open(U2.boonView); } else if (T.need < need0) need0 = T.need; else if (T.ev <= 0 && idleT > .9) { const e = TR.happen(); if (e) U2.happenView(e); } } if (!SIM.on && tick(dt * 2.4)) U.toast('วันใหม่ วัน ' + S.day + ' ' + season().name); news(); } R.fishScene(t, dt); fishHud(); { const k = Math.min(1, Math.max(0, R.V.cy + R.V.H * .4) / Math.min(700, F.z.bed)); AU.depth(k); AU.rain((RN[weatherId(F.z.id)] || 0) * (1 - k)); } if (S.gear.sonar && (sT += dt) > .07) { sT = 0; R.sonar($('sn'), t, f => { sfx.ping(); say(S.gear.sonar >= 4 ? `โซนาร์: สัญญาณระดับ ${RARITY[f.s.rarity].name}` : 'โซนาร์: พบสัญญาณปลาหายาก', 2.4); }); }
  } else { if (!pause && mode === 'harbor') tick(dt * 1); R.harborScene(t, dt); AU.depth(0); AU.rain(RN[weatherId(null)] || 0); if (place > 0 && mode === 'harbor') { place--; U.placeHarbor(R.V, W, H, inset); } }
  if(SV.clash) return; portrait(); NT.tick(dt); if (mode !== 'fish') PR.tick(dt); tags(); if (ask && NT.X?.st === 'asked' && !U.isOpen() && (mode === 'harbor' || F.phase === 'idle')) { ask = false; U.open(U2.tradeView); } acc += dt; if (acc > .25 && !U.isOpen() && (mode === 'harbor' || mode === 'fish' && F.phase === 'idle')) SH.pop(); if (acc > .25) { acc = 0; U.hud(); mateHud(); SV.flush(); const mm = merchant(); if (mode === 'harbor' && U.harborLive()) place = 3; if (mm.on && mk !== mm.k && mode !== 'title') { mk = mm.k; if (unlocked('merch')) { U.toast('พ่อค้าลึกลับขึ้นท่าแล้ว อยู่แค่ 15 นาที'); sfx.ping(); } } }
}
// ---------- ลิงก์จาก Telegram (#orders): ยังไม่ล็อกอินแอดมินจะให้ล็อกอินก่อน แล้วพากลับมาหน้านี้
let wantOrders = false; const toOrders = () => { wantOrders = true; history.replaceState(null, '', location.pathname + location.search); booted.then(() => U.act('orders')); }; addEventListener('hashchange', () => { if (location.hash === '#orders' && ready && F.phase !== 'fight') toOrders(); });
// ---------- เริ่ม
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ save: S })); const had = SV.loadLocal(); if (!had && hot?.data?.save) setState(hot.data.save); R.init($('cv')); layout();
const goText = () => S.st.caught || S.made ? 'เล่นต่อ' : 'เริ่มเล่น';
A.loadAll(p => { $('load').firstElementChild.style.width = p * 100 + '%'; }).then(() => { layout(); U.icons(); U.buildHarbor(); U.hud(); ready = true; $('load').hidden = true; $('go').hidden = false; $('login').hidden = false; $('go').textContent = goText(); if (location.hash === '#orders') toOrders(); if (location.hash === '#account') { history.replaceState(null, '', './'); U4.openAcc(); } }).catch(e => { $('cloud').textContent = e.message + ' ลองรีเฟรชหน้าอีกครั้ง'; });
const newer = o => new Promise(resolve => {
  const showChoice = () => {
    if (!ready) return setTimeout(showChoice,80);
    U.ask(`พบเซฟอีกเครื่อง วัน ${o.day} · ${o.coins.toLocaleString('en-US')} เหรียญ · ${o.ruby} รูบี้<br>เลือกคลาวด์ หรือใช้การตั้งค่าในเครื่องและส่งรายการที่ยังค้างให้ตรวจอีกครั้ง ยอดเงินและของยึดตามเซิร์ฟเวอร์`,
      'ใช้เซฟบนคลาวด์', 'ส่งรายการค้าง', resolve);
  };
  showChoice();
});
function refreshed() {
  if(mode==='title') $('go').textContent=goText();
  else { NT.leave(); T.on=false; mode='harbor';dockAt(S.zone,false);home(); U.hud(); Fair.welcome(); }
}
const who = () => { const c = SV.cloud; $('gc').hidden = SV.inClaude(); if (SV.inClaude()) $('cloud').textContent = c.state === 'ok' ? 'เซฟในบัญชีพร้อมใช้งาน' : ''; else if (c.code) $('cloud').textContent = (c.name || 'Guest') + (c.state === 'ok' ? ' · เซฟคลาวด์พร้อม' : c.state === 'out' ? ' · ออกจากระบบแล้ว กดล็อกอินใหม่' : c.state === 'err' ? ' · ออฟไลน์ ใช้เซฟในเครื่อง' : ' · กำลังเชื่อมคลาวด์'); else $('cloud').textContent = ''; };
SV.watch(newer,refreshed,U.toast); who(); const booted = SV.resume(async o=>{ if(await newer(o)) setState(o); }); booted.then(() => { who(); if (mode === 'title') $('go').textContent = goText(); NT.settle(); });
const reconnect = async () => {
  if(document.hidden || SV.cloud.state!=='err') return;
  await SV.reconnect();
  who();
  if(SV.cloud.state==='ok' && !SV.clash) { U.hud(); NT.settle(); }
};
addEventListener('online',reconnect);
document.addEventListener('visibilitychange',reconnect);
requestAnimationFrame(frame);
if (location.hash === '#dev') window.dev = { step, SV, get S() { return S; }, F, V: R.V, add, U, home, sail, setState, FISH_BY_ID, press, release, R, T, N, NT, TR, U2, U3, PR, callBoss, A, ORD: 1 };
