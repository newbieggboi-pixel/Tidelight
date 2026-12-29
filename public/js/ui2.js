import {translate} from './locale.js';
import {sprite as rewardSprite} from './winterArt.js';
import {costume,dressed,styledWear} from './collection.js';
import {trait,label,variants} from '../data/giants.js';
// หน้าต่างของระบบรุ่น 3: พิพิธภัณฑ์ ห้องแต่งตัว บอส พรประจำเที่ยว ซานต้า และเล่นกับเพื่อน
import { legends,byZone,blocked,flowers,targetDepth,budding,treats } from '../data/legends.js';
import { BAITS } from '../data/gear.js';
import { keeper, title, bottom } from '../data/hunt.js';
import { S, T, N, g, level, mod, has, power, price, kg, fmtKg, tank, steps, tankGift, tankFull, income, rounds, xq, give, latest, base, bossReady, bossNeed, bossCoins, rodPower, mateXp, mateCoin } from './state.js'; import { FISH, FISH_BY_ID, RARITY, ZN } from '../data/fish.js'; import { ALLZ, ZONE } from '../data/zones.js'; import { BOSS, BOSS_OF, BOSS_NEED } from '../data/bosses.js'; import { DECO, DECO_BY, SLOTS, STAT, PS } from '../data/deco.js'; import { BOON } from '../data/trip.js'; import { XQ, XMAS } from '../data/xmas.js'; import { ROD } from '../data/rods.js';
import { frame, ic, fmtN, tag, fimg, toast, open, close, redraw, $, rimg, dexBody, raw, isOpen, view as cur } from './ui.js'; import { img, meta, icon, thumb, deco } from './assets.js'; import { sfx } from './audio.js'; import { save, flush, record, cloud } from './save.js'; import * as TR from './trip.js'; import * as NT from './net.js'; import { F } from './fishing.js'; import * as U3 from './ui3.js'; import { figure } from './avatar.js'; import { PLACE } from './pier.js'; import { RUBY, RUBY_FISH } from '../data/merchant.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); let go = {}; export const bind2 = o => { go = o; };
const dimg = (d, st = '') => `<img class="fx" alt="" src="${deco[SLOTS[d.slot].sheet + ':' + d.id]}" style="${st}">`; const stats = d => [...Object.entries(d.st).map(([k, v]) => `${STAT[k]} +${v}%`), ...(d.ps ? [`<b>${PS[d.ps][0]}</b> ${PS[d.ps][1]}`] : [])].join(' · ');
// ---------- พิพิธภัณฑ์
let mt = 'tank', mz = 'pond', guest = null; const bgs = {};
// This display is a permanent trophy. It never displaces a tank fish.
function huntTabs(zone) {
  return `<div class="tabs mythical">${[keeper,...legends].map(l=>
    `<button class="${l.zone===zone?'on':''}" data-a="legend" data-v="${l.zone}">${(l===keeper?S.hunt===2:S.legends.won.includes(l.id))?'✓ ':''}${ZONE[l.zone].name}</button>`).join('')}</div>`;
}
function legendLog(l,card) {
  const won=S.legends.won.includes(l.id), here=F.on && F.z.id===l.zone;
  const depth=targetDepth(l,S), active=here && F.tracking;
  const why=!here?'ออกเรือไป'+ZONE[l.zone].name:!S.zones.includes(l.zone)?'ปลดล็อกด่านนี้ก่อน':
    g('line').depth<depth?'อัปเกรดสายให้ถึง '+depth+' ม.':blocked(l,S,F.storm);
  const clues=l.id==='wreckking'?'เศษแผนที่ '+S.legends.maps+'/3':l.id==='tidebloom'?
    Object.entries(flowers).map(([bait,id])=>(S.legends.petals.includes(id)?'✓ ':'')+BAITS[bait].name+' → '+FISH_BY_ID[id].name).join('<br>'):'';
  const body=won?`<div class="huntDisplay"><canvas id="tk" width="640" height="190" aria-label="${l.name}"></canvas>
    <div>${tag('mythic')}<h3>${l.name}</h3><p>${ZONE[l.zone].name} · ${l.depth} ม.</p>
    <div class="card">ฉายา ${l.title}</div><p>${ic('ruby')} รับแล้ว ${RUBY_FISH.mythic} รูบี้ · ครั้งเดียว</p>
    ${card?'<button class="btn b2" data-a="cardok">จัดแสดงแล้ว · ปิด</button>':''}</div></div>`:
    `<div class="sum"><h3>${l.name} · ${depth} ม.</h3>${tag('mythic')}</div>
    <div class="card"><div><p>${l.hint}</p><b>${clues}</b>${budding(l,S)?'':`<p>กินเฉพาะ <b>${treats[l.id].map(b=>BAITS[b].name).join(' หรือ ')}</b> · แรงเบ็ดแนะนำ ${l.fight.pull} ของคุณ ${power(l.zone).toFixed(1)}</p>`}</div></div>
    <div class="sum"><p>${why||'พลาดแล้วลองซ้ำได้'}</p>
    ${active||!why?`<button class="btn b2" data-a="track">${active?'หยุดตามรอย':'ตามรอย'}</button>`:''}</div>`;
  if(card) raw(`<div class="panel"><div class="bd">${body}</div></div>`);
  else frame(won?'หอแห่งตำนาน':'สมุดคำใบ้',huntTabs(l.zone)+body);
  if(won) drawTank($('tk'),l.zone,{},[],l.id);
}
export function keeperHint(ring) {
  return ring
    ? 'แหวนสั่นสองครั้งก่อนมีเสียงเรียกครั้งที่สาม เกี่ยวแหวนแทนเหยื่อที่ก้นบึง 115 ม. รอให้กัดจริง แล้วปล่อยสาย กดค้าง และแตะรัวตามสัญญาณ แหวนไม่หายหากพลาด'
    : 'ชาวบึงเห็นประกายทองบนครีบปลาที่เกล็ดเหมือนเหรียญนับร้อย มันชอบขนมปังและแดดจ้า เมื่อปล่อยสายสุดก้นบึง ให้รอจนประกายเข้ามาใกล้';
}
export function huntLog(card=false,zone=F.on?F.z.id:'pond') {
  const l=byZone(zone);
  if(l) return legendLog(l,card);
  const done=S.hunt===2, ring=S.hunt===1;
  const hint=keeperHint(ring);
  const status=g('line').depth<115?'อัปเกรดสายให้ถึง 115 ม. ก่อน':!ring?'เลือกขนมปัง ปรับ 115 ม. แล้วโยนช่วง 07:10–16:49':'เปิดเมนูเหยื่อแล้วเลือกแหวน';
  const content=done?`<div class="huntDisplay">
    <canvas id="tk" width="640" height="190" aria-label="ผู้พิทักษ์แหวน"></canvas>
    <div>${tag('mythic')}<h3>${keeper.name}</h3>
      <p>บึงริมหมู่บ้าน · 115 ม. · 2/2</p>
      <div class="card"><img class="fx" width="36" alt="" src="assets/hunt-ring.png"><div>ตราแหวนทอง<br>ฉายา ${title}</div></div>
      <p>${ic('ruby')} รับแล้ว ${RUBY_FISH.mythic} รูบี้ · ครั้งเดียว</p>
      ${card?'<button class="btn b2" data-a="cardok">จัดแสดงแล้ว · ปิด</button>':''}
    </div></div>`:`<div class="sum"><p>บึงริมหมู่บ้าน · บันทึก ${S.hunt}/2</p>${tag('mythic')}</div>

    <div class="card"><img class="fx" width="42" alt="" src="assets/hunt-ring.png"><div><h3>${ring?'แหวนทองติดครีบ':'รอยทองในบึง'}</h3><p>${hint}</p>${ring?`<p>แรงเบ็ดแนะนำ ${keeper.fight.pull} ของคุณ ${power('pond').toFixed(1)}</p>`:''}</div></div>
    <div class="sum"><details><summary>ดูคำใบ้เพิ่ม</summary><p>${status}</p></details>
    ${ring && F.on && F.z.id==='pond'?'<button class="btn b2" data-a="ring">เกี่ยวแหวน</button>':''}</div>`;
  if(card) raw(`<div class="panel"><div class="bd">${content}</div></div>`);
  else frame(done?'หอแห่งตำนาน':'สมุดคำใบ้',huntTabs('pond')+content);
  if(done) drawTank($('tk'),'pond',{},[],keeper.id);
}
export function museumView() {
  const zs = ALLZ.filter(z => z.id !== 'xmas' || tank('xmas').length || S.xq.c), tabs = `<div class="tabs"><button data-a="huntlog">ตำนาน</button><button data-a="mt" data-v="tank" class="${mt === 'tank' ? 'on' : ''}">ตู้ปลา</button><button data-a="mt" data-v="book" class="${mt === 'book' ? 'on' : ''}">สมุดปลา</button></div>`;
  if (mt === 'book') return frame('พิพิธภัณฑ์', dexBody(), tabs);
  const have = tank(mz), all = FISH.filter(f => f.zone === mz).length, gf = tankGift(mz), r = rounds(), inc = income(), inBox = S.box.map((b, i) => ({ ...b, i })).filter(b => FISH_BY_ID[b.id].zone === mz && !(S.aq[b.id] >= b.s)).sort((a, b) => b.s - a.s).filter((b, i, a) => a.findIndex(q => q.id === b.id) === i);
  frame('พิพิธภัณฑ์', `<div class="tabs zt">${zs.map(q => `<button data-a="mz" data-v="${q.id}" class="${q.id === mz ? 'on' : ''}">${q.name}<small>${tank(q.id).length}/${FISH.filter(f => f.zone === q.id).length}</small></button>`).join('')}</div><canvas id="tk" width="640" height="190" aria-label="ตู้ปลา"></canvas><div class="sum" style="margin:.5rem 0"><p>${tankFull(mz) ? '<b>ครบชุดแล้ว</b> ปลาโซนนี้ขายแพงขึ้น 10% ตลอดไป' : gf ? `<b>รางวัลครบ ${gf.need} ชนิด</b> ${fmtN(gf.coins)} เหรียญ${gf.deco ? ' + ของแต่ง ' + DECO_BY[gf.deco].name : ''}${gf.last ? ' + ปลาโซนนี้ขายแพงขึ้น 10%' : ''}` : ''}</p>${gf ? `<button class="btn ${gf.ready ? 'gd' : ''}" data-a="aqgift" ${gf.ready ? '' : 'disabled'}>${gf.ready ? 'รับรางวัล' : have.length + '/' + gf.need}</button>` : ''}<button class="btn ${r && inc ? 'gd' : 'b2'}" data-a="aqinc" ${r && inc ? '' : 'disabled'}>ค่าเข้าชม ${fmtN(inc * r)}</button></div><h3 class="sh">ในกล่องที่ใส่ตู้นี้ได้</h3>${inBox.length ? `<div class="grid sm">${inBox.map(b => `<button class="card" data-a="aqput" data-v="${b.i}">${fimg(b.id, 'width:3.6rem;height:2.8rem',b.mu)}<div><h3>${FISH_BY_ID[b.id].name}${label(b.mu)}</h3><p>${fmtKg(kg(b.id, b.s))}</p><p class="up">${S.aq[b.id] ? 'เปลี่ยนเป็นตัวใหญ่กว่า' : 'ใส่ตู้'}</p></div></button>`).join('')}</div>` : `<p class="so">ยังไม่มีปลาใหม่ของโซนนี้ในกล่อง ตกมาแล้วอย่าเพิ่งขาย เอามาใส่ตู้ก่อน</p>`}${have.length ? `<h3 class="sh">อยู่ในตู้แล้ว ${have.length}/${all}</h3><div class="grid sm">${have.map(f => `<button class="card" data-a="aqout" data-v="${f.id}">${fimg(f.id, 'width:3.6rem;height:2.8rem',S.aqMu[f.id])}<div><h3>${f.name}${label(S.aqMu[f.id])}</h3><p>${fmtKg(kg(f.id, S.aq[f.id]))} · แตะเพื่อเอาออก</p></div></button>`).join('')}</div>` : ''}<p class="so">ผู้เข้าชมจ่ายค่าเข้าทุก ๆ 10 ตัวที่คุณตกได้ ยิ่งปลาในตู้มีค่า ยิ่งได้มาก (สะสมได้ 5 รอบ)</p>`, tabs);
  drawTank($('tk'), mz, S.aq, Object.keys(S.boss));
}
export function drawTank(cv, z, aq, bosses, exhibit=false) {
  const x = cv.getContext('2d'), fs = FISH.filter(f => f.zone === z && aq[f.id]), W = 640, H = 190, bg = bgs[z] ||= Object.assign(new Image(), { src: `assets/${z}_water.png?v=3` }), P = fs.map((f, i) => ({ f, y: 20 + (i * 47.3 + 31) % 118, x: (i * 137.7 + 40) % 620, d: i % 2 ? 1 : -1, v: 8 + (i * 7) % 15 })), b = bosses.includes(BOSS_OF[z].id) ? BOSS_OF[z] : null; let last = performance.now(); x.imageSmoothingEnabled = false;
  const step = n => { if (!cv.isConnected) return; const dt = Math.min(.05, (n - last) / 1000), t = n / 1000; last = n; x.fillStyle = '#0f6f86'; x.fillRect(0, 0, W, H); const zz = ZONE[z]; if (bg.complete && bg.naturalWidth) x.drawImage(bg, 60, zz.bed - 128, Math.min(640, bg.width - 60), 190, 0, 0, W, H); x.fillStyle = 'rgba(120,220,240,.1)'; x.fillRect(0, 0, W, H);
    if (b) { const [a, c, w, h] = meta.thumbs[b.id], X = 320 + Math.sin(t * .12) * 200, d = Math.cos(t * .12) > 0 ? 1 : -1; x.save(); x.globalAlpha = .5; x.translate(X | 0, 78 + Math.sin(t * .5) * 6 | 0); x.scale(d, 1); x.drawImage(img.thumbs, a, c, w, h, -w / 2 | 0, -h / 2 | 0, w, h); x.restore(); }
    for (const p of P) { const [a, c, w, h] = meta.thumbs[p.f.id], k = Math.min(1, 84 / w, 58 / h), sz = .85 + .15 * Math.min(1.6, aq[p.f.id]); p.x += p.d * p.v * dt; if (p.x < 30) p.d = 1; if (p.x > W - 30) p.d = -1; x.save(); if(aq===S.aq && S.aqMu[p.f.id]) x.filter=variants[S.aqMu[p.f.id]][2]; x.translate(p.x | 0, p.y + Math.sin(t * 1.1 + p.y) * 4 | 0); x.scale(p.d, 1); x.drawImage(img.thumbs, a, c, w, h, -w * k * sz / 2, -h * k * sz / 2, w * k * sz, h * k * sz); x.restore(); }
    if(exhibit) {
      const dir=Math.cos(t*.34)>0?1:-1;
      x.save(); x.translate(Math.round(320+200*Math.sin(t*.34)),Math.round(96+9*Math.sin(t*1.6))); x.scale(dir,1);
      x.drawImage(img['f_'+exhibit],Math.floor(t*meta.fish[exhibit].swimFps)%8*160,0,160,96,-100,-60,200,120); x.restore();
    }
    if (!exhibit && !P.length) { x.fillStyle = '#e9fff4'; x.font = '500 18px Mitr,sans-serif'; x.textAlign = 'center'; x.fillText(translate('ตู้นี้ยังว่างอยู่'), W / 2, 90); } requestAnimationFrame(step); }; requestAnimationFrame(step);
}
export function visitView() { const o = guest, zs = ALLZ.filter(z => FISH.some(f => f.zone === z.id && o.a[f.id])); if (!zs.some(z => z.id === o.z)) o.z = zs[0]?.id || 'pond'; const fs = FISH.filter(f => f.zone === o.z && o.a[f.id]); frame('ตู้ปลาของ ' + esc(o.n), zs.length ? `<div class="tabs zt">${zs.map(q => `<button data-a="gz" data-v="${q.id}" class="${q.id === o.z ? 'on' : ''}">${q.name}<small>${FISH.filter(f => f.zone === q.id && o.a[f.id]).length}</small></button>`).join('')}</div><canvas id="tk" width="640" height="190"></canvas><div class="grid sm" style="margin-top:.6rem">${fs.map(f => `<div class="card">${fimg(f.id, 'width:3.6rem;height:2.8rem')}<div><h3>${f.name}</h3><p>${fmtKg(kg(f.id, o.a[f.id]))}</p></div></div>`).join('')}</div>` : '<p>เพื่อนยังไม่ได้เก็บปลาไว้ในตู้</p>'); if ($('tk')) drawTank($('tk'), o.z, o.a, o.b); }
export const showVisit = (n, a, b) => { guest = { n, a, b, z: 'pond' }; open(visitView); };
// ---------- แต่งตัว
import {ownedItems} from './inventory.js';
let ws = 'look';
export function wearView() {
  const tabs_ = `<div class="tabs">${[['look', 'รูปร่าง'], ...Object.entries(SLOTS).map(([k, s]) => [k, s.name])].map(([k, n]) => `<button data-a="ws" data-v="${k}" class="${k === ws ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (ws === 'look') { frame('ตัวละคร', U3.lookBody(), tabs_); return U3.lookDraw(); }
  const tot = Object.keys(STAT).map(k => [k, Object.values(S.wear).reduce((a, w) => a + (DECO_BY[w]?.st[k] || 0), 0)]).filter(q => q[1]), L = level(), l = DECO.filter(d => d.slot === ws);
  frame('ตัวละคร', `<div class="wr"><div class="wp"><canvas id="wc" width="150" height="100"></canvas><h3>เลเวล ${L.l}</h3><div class="meter" style="width:100%"><i style="width:${L.have / L.need * 100}%"></i></div><p>EXP ${fmtN(L.have)}/${fmtN(L.need)} · แรงสู้ +${L.l - 1}%</p><p class="up">${tot.map(([k, v]) => `${STAT[k]} +${v}%`).join('<br>') || 'ยังไม่มีโบนัสจากของแต่ง'}</p></div><div><div class="grid g1">${ws==="hat"?ownedItems([3,9]):ws==="boat"?ownedItems([5,10]):ws==="charm"?ownedItems([7]):""}${l.map(d => { const own = S.own.includes(d.id), on = S.wear[ws] === d.id && !costume.worn[({hat:2,boat:4,charm:6})[ws]]; return `<div class="card ${own ? '' : 'far'}" style="border-left:.28rem solid ${RARITY[d.rarity].color}">${dimg(d, `width:3.8rem;height:3.8rem;${own ? '' : 'filter:brightness(.25)'}`)}<div><h3>${d.name} ${tag(d.rarity)}</h3><p>${stats(d)}</p>${own ? '' : `<p class="up">วิธีได้: ${d.src}</p>`}</div>${own ? `<button class="btn ${on ? 'b2' : ''}" data-a="wear" data-v="${d.id}">${on ? 'ถอด' : 'ใส่'}</button>` : ''}</div>`; }).join('')}</div></div></div>`, tabs_);
  const c = $('wc').getContext('2d'); c.imageSmoothingEnabled = false; const p = (slot, id, x, y) => { const d = meta.deco[SLOTS[slot].sheet], i = d.ids.indexOf(id); if (i >= 0) c.drawImage(img[SLOTS[slot].sheet], i * d.w, 0, d.w, d.h, x, y, d.w, d.h); }; if(costume.worn[4])c.drawImage(rewardSprite(costume.worn[4]),0,52,50,29);else p('boat', S.wear.boat, 2, 41); c.drawImage(figure(dressed(S.av), styledWear(S.wear), 4, 0), 28, 2); if(costume.worn[6])c.drawImage(rewardSprite(7),116,58,30,33);else p('charm', S.wear.charm, 116, 58);
}
export function gotDeco(id) { const d = DECO_BY[id]; sfx.epic(); toast('ได้ของแต่งใหม่: ' + d.name); }
// ---------- บอส
export function bossView() {
  const b = BOSS_OF[F.z.id], w = S.boss[b.id], n = S.bm[b.zone] || 0, need = bossNeed(b), pw = power(b.zone) * (b.weak.includes(g('rod').id) ? 1.25 : 1), ok = pw >= need * .95, rdy = bossReady(b.zone);
  frame('บอสประจำโซน', `<div class="bs"><div class="rp" style="--rc:#ff5a4a"><img class="fx" alt="" src="${thumb(b.id).src}" style="${w || rdy ? '' : 'filter:brightness(0)'}"></div><div class="ri">${tag('boss')}<h3>${b.name}</h3><p>${b.title} · ${w ? `ล้มแล้ว ${w.n} ครั้ง เร็วสุด ${w.t} วินาที` : b.desc}</p><div class="ps" style="--rc:#ffb0a0"><b>ท่าประจำตัว: ${b.move_}</b><span>${b.moveD}</span></div><p>แรงสู้ที่แนะนำ <b style="color:${ok ? '#a8f08a' : '#ffb0a0'}">${need}</b> ของคุณ <b>${pw.toFixed(1)}</b>${b.weak.includes(g('rod').id) ? ' (แพ้ทาง +25%)' : ''}<br>แพ้ทาง: ${b.weak.map(r => ROD[r].name).join(', ')}</p><p>รางวัล ${fmtN(bossCoins(b) * (w ? .4 : 1))} เหรียญ${S.own.includes(b.deco) ? '' : ' + ' + DECO_BY[b.deco].name}</p></div></div><ol class="how"><li><b>หลอกกินเหยื่อ</b> เครื่องหมายสีเทาคือของปลอม รอสีแดงแล้วค่อยตวัด พลาดได้ 3 ครั้ง</li><li><b>3 ช่วง</b> พุ่งหนี มุดลึก แล้วท่าประจำตัว ลากขึ้นได้เฉพาะช่วงสุดท้าย</li><li><b>คำสั่งกลางจอ</b> หยุดดึง / กดค้าง / แตะรัว ทำตามให้ทัน บอสจะเสียแรงเพิ่ม</li></ol><div class="sum" style="margin:.5rem 0 0"><p>${rdy ? (ok ? 'พร้อมแล้ว' : 'เบ็ดยังเบาไป สู้ได้แต่ยาก') : `ตกปลาในโซนนี้อีก ${BOSS_NEED - n} ตัวเพื่อเรียกบอส`}</p></div>`, `<button class="btn gd" data-a="bossgo" ${rdy && F.phase === 'idle' && !F.boss ? '' : 'disabled'}>${rdy ? 'ท้าบอส' : n + '/' + BOSS_NEED}</button>`);
}
export function bossCard(b, r) { sfx.epic(); raw(`<div class="catch panel" style="display:grid"><div class="pic">${`<img class="fx" alt="" src="${thumb(b.id).src}" style="width:22rem">`}<span class="badge">${r.first ? 'ล้มบอสครั้งแรก!' : 'ล้มบอสแล้ว!'}</span></div><div class="nfo">${tag('boss')}<h2>${b.name}</h2><span style="color:var(--gold)">+${fmtN(r.coins)} เหรียญ · +${fmtN(r.xp)} EXP · +${r.ruby} รูบี้</span><span>เวลา ${r.sec} วินาที · เร็วสุด ${r.best} วินาที</span>${r.deco ? `<div class="card" style="align-self:stretch">${dimg(DECO_BY[r.deco], 'width:3.4rem;height:3.4rem')}<div><h3>${DECO_BY[r.deco].name}</h3><p>${stats(DECO_BY[r.deco])}</p></div></div>` : ''}<span class="so">รูปบอสไปอยู่ในตู้ปลาของโซนนี้แล้ว</span><div class="acts"><button class="btn" data-a="cardok">เยี่ยม</button></div></div></div>`); }
// ---------- พรและเหตุการณ์
const stacks = () => Object.entries(T.boons.reduce((a, b) => (a[b] = (a[b] || 0) + 1, a), {}));
export function boonView() {
  const o = T.need > 0 ? TR.offerBoons() : null, nx = TR.nextBoon();
  frame(o ? 'เลือกพรประจำเที่ยว' : 'พรประจำเที่ยว', `${o ? `<div class="bns">${o.map(i => `<button class="bn" data-a="boon" data-v="${i}">${ic(BOON[i].icon)}<h3>${BOON[i].name}</h3><p>${BOON[i].desc}</p></button>`).join('')}</div>` : ''}${T.boons.length ? `<h3 class="sh">พรที่มีอยู่</h3><div class="grid sm">${stacks().map(([i, n]) => `<div class="card">${ic(BOON[i].icon)}<div><h3>${BOON[i].name}${n > 1 ? ' ×' + n : ''}</h3><p>${BOON[i].desc}</p></div></div>`).join('')}</div>` : ''}<p class="so">${nx ? `ตกได้ ${T.n} ตัวในเที่ยวนี้ พรถัดไปเมื่อครบ ${nx} ตัว ` : ''}พรหายเมื่อกลับท่า แต่เงิน ปลา และของแต่งยังอยู่ พบจุดลับแล้ว ${T.found} จุด</p>`);
}
let ev = null; export function happenView(e) { ev = e; sfx.ping(); raw(`<div class="panel" style="width:min(100%,34rem)"><div class="hd">${ic(e.icon)}<h2>${e.name}</h2></div><div class="bd"><p style="font-size:1.08rem;margin:.2rem 0 1rem">${e.text}</p><div class="sum" style="margin:0"><button class="btn" data-a="hpa" style="flex:1">${e.a}${e.id === 'trader' ? ` (${fmtN(e.cost)} เหรียญ)` : ''}</button><button class="btn b2" data-a="hpb" style="flex:1">${e.b}</button></div></div></div>`); }
const hp = a => { const before=[...S.box], r = TR.choose(ev, a);
  if(!r.startsWith('เหรียญไม่พอ')) record('event',ev.id,{first:a,boon:T.boons.at(-1),drop:before.findIndex(f=>!S.box.includes(f)),fish:S.box.slice(before.length)}); sfx.buy(); save(); raw(`<div class="panel" style="width:min(100%,34rem)"><div class="hd">${ic(ev.icon)}<h2>${ev.name}</h2></div><div class="bd"><p style="font-size:1.08rem;margin:.2rem 0 1rem">${r}</p><button class="btn" data-a="shut" style="width:100%">ตกปลาต่อ</button></div></div>`); };
export function tripView(r) { raw(`<div class="panel" style="width:min(100%,40rem)"><div class="hd">${ic('boat')}<h2>สรุปเที่ยว ${ZONE[r.zone].name}</h2></div><div class="bd"><div class="tr">${[['ตกได้', r.n + ' ตัว'], ['ชนิดใหม่', r.news], ['จุดลับ', r.found], ['EXP', '+' + fmtN(r.xp)]].map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join('')}</div>${r.best ? `<div class="card">${fimg(r.best.id, 'width:4.4rem;height:3.2rem')}<div><h3>ตัวเด่น: ${FISH_BY_ID[r.best.id].name}</h3><p>${fmtKg(kg(r.best.id, r.best.s))}</p></div></div>` : ''}<p class="so">${r.boons.length ? `พร ${r.boons.length} อย่างหายไปกับคลื่น ` : ''}เงิน ปลา และของแต่งยังอยู่ครบ${r.bonus ? ` · โบนัสสำรวจ <b style="color:var(--gold)">+${fmtN(r.bonus)}</b> เหรียญ` : ''}</p><button class="btn" data-a="shut" style="width:100%">เข้าท่าเรือ</button></div></div>`); }
// ---------- ซานต้า
export function santaView() {
  frame('ซานต้า', `<p class="say">“โฮ่ โฮ่ โฮ่ ปลาในบึงนี้แรงเท่าที่เบ็ดเธอรับไหวพอดี ช่วยฉันหน่อย แล้วเลือกของขวัญไปได้เลย” <span class="so">งานถึงวันที่ ${XMAS.to.split('-').reverse().join('/')} ของที่ได้เก็บไว้ถาวร</span></p><div class="grid g1">${XQ.map(q => { const r = xq(q), d = q.deco && DECO_BY[q.deco], rd = q.rod && ROD[q.rod]; return `<div class="card rq">${d ? dimg(d, 'width:4.4rem;height:4.4rem') : `<img class="fx" alt="" src="${rimg(rd.i)}">`}<div><h3>${q.text}</h3><p><b>${(d || rd).name}</b> ${d ? stats(d) : rd.passive.desc}</p>${r.done ? '<p class="up">ได้รับแล้ว</p>' : `<div class="meter"><i style="width:${r.have / q.need * 100}%"></i></div>`}</div>${r.done ? '' : `<button class="btn ${r.ready ? 'gd' : ''}" data-a="xqget" data-v="${q.id}" ${r.ready ? '' : 'disabled'}>${r.ready ? (q.k === 'give' ? 'ส่งปลา' : 'รับของขวัญ') : r.have + '/' + q.need}</button>`}</div>`; }).join('')}</div>`);
}
// ---------- เล่นกับเพื่อน
const WHY = { no_player: 'ต้องล็อกอิน Guest ก่อน', no_room: 'ไม่พบห้องนี้ ตรวจรหัสอีกครั้ง', full: 'ห้องเต็มแล้ว (4 คน)', too_many: 'สร้างห้องบ่อยเกินไป รอสักพัก', net: 'เชื่อมต่อห้องไม่สำเร็จ ลองใหม่อีกครั้ง' }; const QUICK = ['สวัสดี!', 'ตัวใหญ่มาก!', 'ช่วยด้วย!', 'มาทางนี้', 'เทรดไหม', 'เก่งมาก', 'รอแป๊บ', 'ไปบอสกัน']; let cx = '';
const doing = p => !p.z ? PLACE[p.p] || 'อยู่ที่ท่าเรือ' : `${ZONE[p.z].name} · ${p.p === 'fight' && p.f ? 'กำลังสู้ ' + p.f.name : p.p === 'wait' ? 'รอปลากิน' : 'บนเรือ'}`;
export function mateView() {
  if (!cloud.code) return frame('เล่นกับเพื่อน', `<p>ต้องล็อกอินแบบ Guest ก่อน ไม่ใช้อีเมล กดครั้งเดียวจบ</p><button class="btn" data-a="mklog">ล็อกอิน Guest</button>`);
  if (!N.on || NT.R.state === 'join') return frame('เล่นกับเพื่อน', `<div class="grid g2"><div class="card col">${ic('friends')}<h3>สร้างห้องใหม่</h3><p>ได้รหัส 5 ตัวไว้ส่งให้เพื่อน เล่นได้ 2–4 คน</p><button class="btn gd" data-a="mkroom" ${NT.R.state === 'join' ? 'disabled' : ''}>${NT.R.state === 'join' ? 'กำลังเชื่อมต่อ' : 'สร้างห้อง'}</button></div><div class="card col">${ic('chat')}<h3>เข้าห้องเพื่อน</h3><input id="rc" class="big" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="รหัสห้อง" aria-label="รหัสห้อง" value="${esc(cx)}"><button class="btn" data-a="joinroom" ${NT.R.state === 'join' ? 'disabled' : ''}>เข้าห้อง</button></div></div><p class="so">เล่นด้วยกันได้ EXP ×1.5 (2 คน) ×1.75 (3 คน) ×2 (4 คน) และเหรียญเพิ่ม 25% / 35% / 50% ทันทีที่เก็บปลา เห็นเรือกันจริง เทรดปลาได้ เยี่ยมตู้ปลาได้ และไปโซนที่หัวห้องปลดล็อกแล้วได้</p>`);
  const ps = NT.live(), need = NT.goalNeed(); frame('ห้อง ' + NT.R.code, `<div class="sum"><p>${NT.R.state === 'lost' ? '<b>หลุดการเชื่อมต่อ กำลังต่อใหม่</b>' : `รหัสห้อง <b class="rc" style="font-size:1.5rem">${NT.R.code}</b> · EXP ×${mateXp()} · เหรียญ +${Math.round((mateCoin() - 1) * 100)}%`}</p><button class="btn" data-a="share">ส่งให้เพื่อน</button><button class="btn b2" data-a="bye">ออกจากห้อง</button></div>${ps.length ? `<div class="card"><div><h3>เป้าหมายห้อง: ช่วยกันตกปลา ${Math.min(need, NT.R.goal.n)}/${need} ตัว</h3><div class="meter"><i style="width:${NT.R.goal.n / need * 100}%"></i></div><p>ครบแล้วทุกคนได้หีบเหรียญ</p></div>${ic('gift')}</div>` : ''}${ps.length ? `<div class="grid g1" style="margin-top:.5rem">${ps.map(p => `<div class="card"><div><h3>${esc(p.n)} <span class="so">Lv ${p.l}${p.i === NT.R.host ? ' · หัวห้อง' : ''}</span></h3><p>${doing(p)}</p></div><button class="btn b2" data-a="visit" data-v="${esc(p.i)}">ดูตู้ปลา</button><button class="btn" data-a="trade" data-v="${esc(p.i)}" ${NT.canTrade() ? '' : 'disabled'}>เทรด</button></div>`).join('')}</div>` : '<p class="so">ยังไม่มีเพื่อนในห้อง ส่งรหัสให้เพื่อนได้เลย ห้องอยู่ได้ตราบที่ยังมีคนอยู่</p>'}${(S.name || cloud.name) === 'นักตกปลา' ? '<p class="so">ตั้งชื่อของคุณได้ที่ปุ่มตั้งค่ามุมขวาบน เพื่อนจะได้จำถูก</p>' : ''}<h3 class="sh">คุยกัน</h3><div class="qk">${QUICK.map((q, i) => `<button data-a="qk" data-v="${i}">${q}</button>`).join('')}</div><div id="lg"></div><div class="sum" style="margin:.4rem 0 0"><input id="ct" maxlength="60" placeholder="พิมพ์ข้อความ" aria-label="ข้อความ" style="flex:1"><button class="btn" data-a="chat">ส่ง</button></div>`);
  for (const [n, t] of NT.R.log.slice(-6)) { const d = document.createElement('p'), b = document.createElement('b'); b.textContent = n + ' '; d.append(b, t); $('lg').append(d); }
}
export const typing = () => ['ct', 'rc', 'nm', 'lc', 'sc'].includes(document.activeElement?.id);
async function join(code) { NT.R.state = 'join'; redraw(); const r = await NT.join(code); if (r !== 'ok') { sfx.no(); toast(WHY[r] || WHY.net); } else { sfx.epic(); toast(code ? 'เข้าห้องแล้ว' : 'สร้างห้องแล้ว ส่งรหัสให้เพื่อนได้เลย'); } if (cur === mateView) redraw(); go.room?.(); return r === 'ok'; }
export const joinCode = c => { cx = c; open(mateView); return join(c); };
// ---------- เทรด
export function tradeView() {
  const x = NT.X; if (!x) return close(); const nm = esc(x.p.n);
  if (x.st === 'ask') return frame('เทรดกับ ' + nm, `<p>ส่งคำขอแล้ว รอเพื่อนตอบรับ</p><button class="btn b2" data-a="tno">ยกเลิก</button>`);
  if (x.st === 'asked') return frame('คำขอเทรด', `<p style="font-size:1.1rem"><b>${nm}</b> ชวนเทรดปลา</p><div class="sum" style="margin:0"><button class="btn" data-a="tyes">ตกลง</button><button class="btn b2" data-a="tno">ไม่เอา</button></div>`);
  const row = (l, m) => l.length ? l.map((b, i) => `<button class="tf" ${m ? `data-a="tdel" data-v="${i}"` : 'disabled'}>${fimg(b.id,'',b.mu)}<span>${FISH_BY_ID[b.id].name}${label(b.mu)}<br>${fmtKg(kg(b.id, b.s))}</span></button>`).join('') : '<p class="so">ยังไม่ได้วางปลา</p>', left = [...S.box.map((b, i) => ({ ...b, i }))]; for (const m of x.mine) { const i = left.findIndex(b => b.id === m.id && b.s === m.s && b.mu===m.mu); if (i >= 0) left.splice(i, 1); }
  const lock = x.st !== 'open'; frame('เทรดกับ ' + nm, `<div class="td"><div class="${x.okMe ? 'yes' : ''}"><h3>ของคุณ ${x.okMe ? '· ยืนยันแล้ว' : ''}</h3><div class="tl">${row(x.mine, !lock)}</div></div><div class="${x.okYou ? 'yes' : ''}"><h3>ของ ${nm} ${x.okYou ? '· ยืนยันแล้ว' : ''}</h3><div class="tl">${row(x.theirs)}</div></div></div><div class="sum" style="margin:.5rem 0"><p>${lock ? 'กำลังส่งให้เซิร์ฟเวอร์ยืนยัน ปลาปลอดภัยแม้เน็ตหลุด' : 'ถ้าใครเปลี่ยนของ ต้องยืนยันใหม่ทั้งสองฝ่าย'}</p><button class="btn b2" data-a="tno" ${lock ? 'disabled' : ''}>ยกเลิก</button><button class="btn gd" data-a="tok" ${lock || !x.mine.length && !x.theirs.length ? 'disabled' : ''}>${x.okMe ? 'ถอนการยืนยัน' : 'ยืนยันเทรด'}</button></div>${lock ? '' : `<h3 class="sh">เลือกจากกล่อง (สูงสุด 6 ตัว)</h3><div class="grid sm">${left.map(b => `<button class="card" data-a="tadd" data-v="${b.i}" ${x.mine.length >= 6 ? 'disabled' : ''}>${fimg(b.id, 'width:3.6rem;height:2.8rem',b.mu)}<div><h3>${FISH_BY_ID[b.id].name}${label(b.mu)}</h3><p>${fmtKg(kg(b.id, b.s))} · ${RARITY[FISH_BY_ID[b.id].rarity].name}</p></div></button>`).join('') || '<p class="so">กล่องว่าง</p>'}</div>`}`);
}
export const ACT2 = {
  huntlog:()=>open(huntLog),
  legend:z=>open(()=>huntLog(false,z)),
  track:()=>{
    if(!F.on || F.phase!=='idle' || F.boss) return toast('เก็บสายและจบการท้าบอสก่อน');
    const l=byZone(F.z.id);
    if(!l) return;
    if(!F.tracking) {
      const why=blocked(l,S,F.storm);
      if(why) return toast(why);
      S.depth=targetDepth(l,S);
    }
    F.tracking=!F.tracking; save(); close(); sfx.ping();
    toast(F.tracking?'ตามรอย · '+S.depth+' ม.':'หยุดตามรอยแล้ว');
  },
  ring:()=>{
    if(S.hunt!==1 || !F.on || F.z.id!=='pond' || F.boss || F.phase!=='idle') return toast('เก็บสายและจบการท้าบอสก่อนเกี่ยวแหวน');
    F.ring=true; S.depth=bottom; save(); close(); sfx.ping(); toast('เกี่ยวแหวนแล้ว โยนเบ็ดที่ 115 ม. ได้เลย');
  },
  mt: v => { mt = v; sfx.tap(); redraw(); }, mz: v => { mz = v; sfx.tap(); redraw(); }, gz: v => { guest.z = v; sfx.tap(); redraw(); }, ws: v => { ws = v; sfx.tap(); redraw(); },
  aqput: v => { const b = S.box.splice(+v, 1)[0], o = S.aq[b.id]; record('aqput',b.id,{size:b.s,...trait(b.mu)}); S.aq[b.id] = b.s; if (o) S.box.push({ id: b.id, s: o,...trait(S.aqMu[b.id]) }); if(b.mu) S.aqMu[b.id]=b.mu; else delete S.aqMu[b.id]; sfx.splash(); toast(FISH_BY_ID[b.id].name + ' ย้ายเข้าตู้แล้ว'); save(); redraw(); },
  aqout: v => { if (S.box.length >= g('box').cap) { sfx.no(); return toast('กล่องเต็ม เอาออกไม่ได้'); } record('aqout',v); S.box.push({ id: v, s: S.aq[v], ...trait(S.aqMu[v]) }); delete S.aqMu[v]; delete S.aq[v]; sfx.tap(); save(); redraw(); },
  aqgift: () => { const q = tankGift(mz); if (!q?.ready) return; record('aqgift',mz); S.aqr[mz] = (S.aqr[mz] || 0) + 1; S.coins += q.coins; S.st.earned += q.coins; sfx.win(); toast(`รางวัลตู้ +${fmtN(q.coins)} เหรียญ`); if (q.deco && give(q.deco)) gotDeco(q.deco); save(); redraw(); },
  aqinc: () => { const r = rounds(), c = income() * r; if (!c) return; record('aqinc'); S.aqn = S.st.caught; S.coins += c; S.st.earned += c; sfx.coin(); toast(`ค่าเข้าชม +${fmtN(c)} เหรียญ`); save(); redraw(); },
  wear: (v,replacing=false) => { const d = DECO_BY[v]; if(d.slot==='hat')S.av[13]=0; S.wear[d.slot] = !replacing && S.wear[d.slot] === v ? '' : v; sfx.buy(); save(); redraw(); }, bossgo: () => { close(); go.boss(BOSS_OF[F.z.id]); }, cardok: () => go.cardok(), shut: () => { close(); },
  boon: v => { record('boon',v); TR.takeBoon(v); save(); sfx.epic(); toast('ได้พร: ' + BOON[v].name); if (T.need > 0) redraw(); else close(); go.hud?.(); }, hpa: () => hp(true), hpb: () => hp(false),
  xqget: v => { const q = XQ.find(q => q.id === v); if (!xq(q).ready) return; if (q.k === 'give') go.take(q.fish, q.need); S.xq.d.push(v); record('xqget',v); if (q.rod) { S.rods.push(q.rod); S.rod = q.rod; sfx.epic(); toast(`ซานต้ามอบ${ROD[q.rod].name}ให้คุณ! ใส่ให้แล้ว`); } else if (give(q.deco)) gotDeco(q.deco); save(); flush(true); redraw(); },
  mklog: async () => { toast('กำลังสร้างบัญชี'); if (await go.login()) redraw(); else toast('เชื่อมคลาวด์ไม่ได้ ลองใหม่อีกครั้ง'); }, mkroom: () => join(''), joinroom: () => { const v = $('rc').value.toUpperCase().replace(/[^0-9A-Z]/g, ''); cx = v; if (v.length !== 5) { sfx.no(); return toast('รหัสห้องมี 5 ตัว'); } join(v); }, bye: () => { NT.leave(); sfx.tap(); toast('ออกจากห้องแล้ว'); redraw(); },
  share: async () => { const u = location.origin + location.pathname + '?room=' + NT.R.code, t = `มาตกปลาด้วยกันใน Tidelight รหัสห้อง ${NT.R.code}`; try { if (navigator.share) await navigator.share({ title: 'Tidelight', text: t, url: u }); else { await navigator.clipboard.writeText(t + ' ' + u); toast('คัดลอกลิงก์ห้องแล้ว'); } } catch (e) { if (e.name !== 'AbortError') toast('บอกรหัสห้อง ' + NT.R.code + ' ให้เพื่อน'); } },
  qk: v => { NT.say(QUICK[v]); sfx.msg(); redraw(); }, chat: () => { const i = $('ct'); if (!i.value.trim()) return; NT.say(i.value); i.value = ''; sfx.msg(); redraw(); }, visit: v => { const p = NT.R.peers.get(v); if (p) { NT.visit(p); toast('กำลังขอดูตู้ปลา'); } },
  trade: v => { const p = NT.R.peers.get(v); if (!p) return; if (F.phase !== 'idle' && F.on) return toast('เก็บสายก่อนแล้วค่อยเทรด'); if (NT.askTrade(p)) open(tradeView); }, tyes: () => { NT.answerTrade(true); redraw(); }, tno: () => { if (NT.X?.st === 'asked') NT.answerTrade(false); else NT.cancelTrade(); close(); }, tok: () => { sfx.tap(); NT.lockTrade(); },
  tadd: v => { const b = S.box[+v]; NT.setMine([...NT.X.mine, { id: b.id, s: b.s, ...trait(b.mu) }]); sfx.tap(); }, tdel: v => { NT.setMine(NT.X.mine.filter((_, i) => i !== +v)); sfx.tap(); }
};
