// หน้าต่างรุ่น 4: ออกแบบตัวละคร พ่อค้าลึกลับ รูบี้
import * as U5 from './shop.js'; import { S, T, g, latest, level, xpNeed, give, gainXp, ownRare, unlocked } from './state.js'; import { frame, ic, fmtN, tag, toast, redraw, raw, close, open, $, rimg } from './ui.js'; import { img, icon, deco } from './assets.js'; import { sfx } from './audio.js'; import { save, purchase } from './save.js'; import { one, headOnly } from './avatar.js'; import { DECO_BY, SLOTS, STAT, PS } from '../data/deco.js'; import { ROD } from '../data/rods.js'; import { ZN } from '../data/fish.js'; import { rnd } from '../data/events.js'; import { BOSS_NEED } from '../data/bosses.js'; import { OUTFIT, RARE_FIT } from '../data/look.js'; import { SKIN, HUE, EYE, FACE, HAIR2, TOP, BOT, FULL, SHOE, BAG, HAT, ACC, GLASS, CAST, RARE_FULL, randomAv, cleanAv } from '../data/style.js'; import { merchant, RARE, GOODS, RUBY, RUBY_FISH } from '../data/merchant.js';
let go = {}; export const bind3 = o => { go = o; };
const mmss = ms => { const s = Math.ceil(ms / 1000); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
// ---------- ออกแบบตัวละคร: ผสมทุกชิ้นได้อิสระ
import {costume,dressed,styledWear} from './collection.js';
import {winterList} from './inventory.js';
let baseOnly=false;
let tab = 'cast', pose=4; const TABS = [['cast', 'ตัวอย่าง'], ['face', 'หน้า'], ['hair', 'ผม'], ['hat', 'หมวก'], ['top', 'เสื้อ'], ['bot', 'กางเกง'], ['full', 'ชุดเต็ม'], ['foot', 'รองเท้า']];
const sw = (i, list, k, o = 0) => `<div class="sw">${o ? `<button data-a="lk" data-v="${i},0" class="org ${S.av[i] === 0 ? 'on' : ''}" aria-label="สีเดิม">เดิม</button>` : ''}${list.map((c, v) => `<button data-a="lk" data-v="${i},${v + o}" class="${S.av[i] === v + o ? 'on' : ''}" style="background:#${c.c[k]}" aria-label="${c.name}"></button>`).join('')}</div>`;
const nofit = v => RARE_FULL[v] && !S.fits.includes(RARE_FULL[v]), pic = (i, list, cls) => `<div class="pk ${cls}">${list.map((n, v) => { const no = i === 9 && nofit(v), on = S.av[i] === v && !((i === 5 || i === 7) && S.av[9]); return `<button data-a="${no ? 'lkno' : 'lk'}" data-v="${i},${v}" class="${on ? 'on' : ''} ${no ? 'no' : ''}"><canvas data-i="${i}" data-n="${v}"></canvas><span>${n}</span></button>`; }).join('')}</div>`, row = (n, h) => `<div class="lr"><b>${n}</b>${h}</div>`;
const pin = h => `<div class="pin">${h}</div>`, over = () => S.av[9] ? `<p class="so">ใส่ชุดเต็มอยู่ เลือกชิ้นหรือสีในหน้านี้ ชุดเต็มจะถอดให้เอง</p>` : '';
export function lookBody() {
  const seasonal={hat:[3,4,9],top:[1],full:[1],hair:[2]}[tab];
  const t = { cast: () => `<p class="so">แตะเพื่อเริ่มจากแบบนี้ แล้วเปลี่ยนทีละชิ้นได้</p><div class="pk fu">${CAST.map((c, v) => `<button data-a="lkc" data-v="${v}" class="${c.l.join() === S.av.join() ? 'on' : ''}"><canvas data-c="${v}"></canvas><span>${c.name}</span></button>`).join('')}</div>`,
    face: () => pin(row('ผิว', sw(0, SKIN, 2)) + row('ตา', sw(2, EYE, 0))) + pic(1, FACE, 'hd') + '<p class="lh">แว่น</p>' + pic(15, GLASS, 'hd'), hair: () => pin(row('สีผม', sw(4, HUE, 2, 1))) + pic(3, HAIR2, 'hd'), hat: () => '<p class="so">“ตามของแต่ง” จะโชว์หมวกที่ให้สเตตัส เลือกแบบอื่นได้โดยสเตตัสยังอยู่</p>' + pic(13, HAT, 'hd') + '<p class="lh">ติดผม</p>' + pic(14, ACC, 'hd'),
    top: () => pin(row('สีเสื้อ', sw(6, HUE, 2, 1))) + over() + pic(5, TOP, 'fu'), bot: () => pin(row('สี', sw(8, HUE, 2, 1))) + over() + pic(7, BOT, 'fu'), full: () => (S.av[9] && !RARE_FULL[S.av[9]] ? pin(row('สีชุด', sw(10, HUE, 2, 1))) : `<p class="so">${S.av[9] ? 'ชุดหายากมีสีเดียว เปลี่ยนสีไม่ได้' : 'เลือกชุดก่อน แล้วจะเปลี่ยนสีได้'}</p>`) + pic(9, FULL, 'fu'), foot: () => pic(11, SHOE, 'fu') + '<p class="lh">กระเป๋า</p>' + pic(12, BAG, 'fu') }[tab]();
  return `<div class="cr"><div class="cv"><canvas id="lkc" aria-label="ตัวละครของคุณ"></canvas><div class="poses"><button data-a="rotate">หมุน</button><button data-a="lkr">สุ่ม</button></div>${costume.worn.slice(0,4).some(Boolean)?`<button class="btn b2" data-a="outfit">${baseOnly?'ดูชุดเทศกาล':'ดูชุดพื้นฐาน'}</button>`:''}</div><div class="cb"><div class="tabs lt">${TABS.map(([k, n]) => `<button data-a="lt" data-v="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${seasonal?winterList(true,seasonal):""}${t}</div></div>`;
}
const wearing = (i, v) => { const l = [...S.av]; l[i] = v; if (i >= 5 && i <= 8) l[9] = 0;  return l; };
export function lookDraw() {
  const c = $('lkc');
  if (!c) return;
  const plain=baseOnly&&!c.closest('.wp');
  one(plain ? S.av : dressed(S.av), c, pose, plain ? S.wear : styledWear(S.wear));
  document.querySelectorAll('.pk canvas').forEach(e => {
    if (e.dataset.c !== undefined) return one(CAST[+e.dataset.c].l, e, 4, S.wear, 'cast');
    const i = +e.dataset.i, l = wearing(i, +e.dataset.n);
    if (i === 3) { l[13] = 1; l[14] = 0; }
    if (i === 1) l[15] = 0;
    if (i === 13) l[14] = 0;
    // Preview the candidate slot over the other equipped layers.
    const slots=plain?[]:costume.worn.slice();
    if(i===13)slots[2]=0;
    if(i===14||i===13||i===3)slots[3]=0;
    if(i===3){slots[1]=0;slots[2]=0}
    const wear = {hat:S.wear.hat};
    if (e.closest('.pk').classList.contains('hd')) return headOnly(dressed(l,slots),e,styledWear(wear,slots));
    if (i !== 12) l[12] = 0;
    one(l, e, 4, wear, { 5: 'top', 7: 'bot', 9: 'full', 11: 'foot', 12: 'bag' }[i]);
  });
}
export function createView() { frame('สร้างตัวละคร', lookBody(), '<input id="cn" maxlength="24" placeholder="ชื่อของคุณ" aria-label="ชื่อของคุณ"><button class="btn gd" data-a="made">พร้อมแล้ว</button>'); $('modal').querySelector('.gold').remove(); $('modal').querySelector('.x').remove(); $('cn').value = nm; $('cn').oninput = () => { nm = $('cn').value; }; lookDraw(); }
let nm = ''; export const startCreate = () => { nm = S.name && S.name !== 'นักตกปลา' ? S.name : ''; tab = 'cast'; open(createView); };
// ---------- พ่อค้าลึกลับ
const sack = () => Math.round(ZN[latest()][1] * 26);
import { stock } from './rules.js';
export { stock };
let buying=false;
const info = i => i.k === 'deco' ? { n: DECO_BY[i.id].name, r: DECO_BY[i.id].rarity, d: [...Object.entries(DECO_BY[i.id].st).map(([k, v]) => `${STAT[k]} +${v}%`), ...(DECO_BY[i.id].ps ? [`<b>${PS[DECO_BY[i.id].ps][0]}</b> ${PS[DECO_BY[i.id].ps][1]}`] : [])].join(' · '), p: `<img class="fx" alt="" src="${deco[SLOTS[DECO_BY[i.id].slot].sheet + ':' + i.id]}">` }
  : i.k === 'rod' ? { n: ROD[i.id].name, r: ROD[i.id].rarity, d: `แรงกว่าเบ็ดดีที่สุดของคุณ ${Math.round(ROD[i.id].scale * 100 - 100)}% เสมอ · <b>${ROD[i.id].passive.name}</b> ${ROD[i.id].passive.desc}`, p: `<img class="fx" alt="" src="${rimg(ROD[i.id].i)}">` }
  : i.k === 'fit' ? { n: 'ชุด' + OUTFIT[+Object.keys(RARE_FIT).find(k => RARE_FIT[k] === i.id)], r: 'epic', d: 'ชุดหายาก ใส่ได้ที่หน้าตัวละคร', p: `<canvas class="fit" data-f="${i.id}"></canvas>` } : { n: i.name, r: null, d: i.id === 'sack' ? `${fmtN(sack())} เหรียญ (ตามด่านล่าสุดของคุณ)` : i.desc, p: ic({ star: 'abyss' }[i.id] || i.id) };
export function merchView() {
  const m = merchant(); if (!m.on) { frame('พ่อค้าลึกลับ', `<p class="say">เหลือแต่รอยน้ำบนท่าเรือ เขาจะกลับมาในอีก <b>${mmss(m.next)}</b> นาที</p>`); return; } if (S.mb.k !== m.k) S.mb = { k: m.k, b: [] };
  frame('พ่อค้าลึกลับ', `<div class="mc"><canvas id="mcv" width="100" height="112"></canvas><p class="say">“${['ปลาคาร์ปชอบขนมปังที่ก้นบึง','สามกลีบบานในฤดูใบไม้ผลิ','เสียงฟ้าร้องคือลายแทง','ล่าเงาเคลื่อนที่ด้วยโซนาร์ฤดูหนาว','จันทร์เต็มดวงต้องดับโคม','โถโบราณซ่อนเศษแผนที่'][Math.floor((m.k+7)/24)%6]}”<br><span class="so">จะกลับลงน้ำในอีก <b id="mct">${mmss(m.left)}</b></span></p></div><div class="grid g1">${stock(m.k).map(i => { const q = info(i), b = S.mb.b.includes(i.id) || ownRare(i); return `<div class="card rq" ${q.r ? `style="border-left:.28rem solid var(--gold)"` : ''}><div class="mi">${q.p}</div><div><h3>${q.n} ${q.r ? tag(q.r) : ''}</h3><p>${q.d}</p></div><button class="btn rb" data-a="mbuy" data-v="${i.id}" ${b || S.ruby < i.cost ? 'disabled' : ''}>${b ? 'ซื้อแล้ว' : ic('ruby') + i.cost}</button></div>`; }).join('')}</div>`, `<button class="gold rby" data-a="rview">${ic('ruby')}<span>${fmtN(S.ruby)}</span></button>`);
  document.querySelectorAll('canvas.fit').forEach(c => { const l = [...S.av]; l[9] = +Object.keys(RARE_FULL).find(k => RARE_FULL[k] === c.dataset.f); one(l, c, 4); });
  const c = $('mcv'), x = c.getContext('2d'); const step = t => { if (!c.isConnected) return; x.clearRect(0, 0, 100, 112); x.drawImage(img.fair_squid,Math.floor(t/720)%2?96:192,96,96,96,0,6,100,100); const q = merchant(), e = $('mct'); if (!q.on) { redraw(); return; } const s = mmss(q.left); if (e && e.textContent !== s) e.textContent = s; requestAnimationFrame(step); }; requestAnimationFrame(step);
}
// ---------- รูบี้
export function rubyView() { frame('รูบี้', `<div class="mc"><i class="ic" style="width:4rem;height:4rem;background-image:url(${icon.ruby})"></i><p class="say">คุณมี <b style="color:#ff9aa8;font-size:1.4rem">${fmtN(S.ruby)}</b> รูบี้<br><span class="so">ใช้ซื้อของกับพ่อค้าลึกลับเท่านั้น เขามาทุกต้นชั่วโมงและอยู่ 15 นาที</span></p>${U5.on() ? '<button class="btn gd" data-a="pshop">เติมรูบี้</button>' : ''}</div><h3 class="sh">หาได้จาก</h3><div class="grid sm">${[['ปลา Epic', RUBY_FISH.epic], ['ปลา Legendary', RUBY_FISH.legendary], ['ปลา Mythic', RUBY_FISH.mythic], ['ล้มบอสครั้งแรก', RUBY.bossFirst], ['ล้มบอสซ้ำ', RUBY.boss], ['เควสที่ท่าเรือ', RUBY.quest], ['เควสมาริน แต่ละขั้น', RUBY.marin], ['เควสซานต้า', RUBY.santa]].map(([n, v]) => `<div class="card"><div><h3>${n}</h3></div><b class="rbt">${ic('ruby')}+${v}</b></div>`).join('')}</div>`); }
export const ACT3 = {
  outfit:()=>{baseOnly=!baseOnly;redraw()},
  rotate:()=>{pose=pose===7?4:pose+1;lookDraw()},
  lt: v => { tab = v; sfx.tap(); redraw(); const b = document.querySelector('#modal .bd'); if (b) b.scrollTop = 0; }, lk: v => { const [i, n] = v.split(',').map(Number); S.av = cleanAv(wearing(i,n),S.fits); if (dressed(S.av)[i] !== S.av[i] || (i >= 5 && i <= 10 && costume.worn[0]) || (i === 13 && costume.worn[2])) baseOnly = true; sfx.tap(); save(); redraw(); }, lkc: v => { S.av = cleanAv(CAST[+v].l, S.fits); sfx.buy(); save(); redraw(); }, lkno: () => { sfx.no(); toast('ชุดนี้ซื้อได้จากพ่อค้าลึกลับ'); }, lkr: () => { S.av = randomAv(S.fits); sfx.buy(); save(); redraw(); },
  made: () => { S.name = nm.trim().slice(0, 24); S.made = true; sfx.win(); save(); go.made(); }, rview: () => { sfx.tap(); open(rubyView); },
  mbuy: async v => {
    const m=merchant();
    if(buying || !m.on || m.k!==S.mb.k) return;
    buying=true;
    try {
      if(await purchase(v,m.k)) { sfx.epic(); toast('ซื้อสำเร็จ'); go.hud(); }
      else { sfx.no(); toast('ซื้อไม่สำเร็จ ตรวจยอดและการเชื่อมต่อ'); }
    } finally { buying=false; if($('mcv')) redraw(); }
  }
};
