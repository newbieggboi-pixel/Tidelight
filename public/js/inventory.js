import { S,kg,fmtKg,activeRod,rodPower } from './state.js';
import * as U from './ui.js';
import { prizeIcon,festivalSnapshot,refreshItems } from './fair.js?v=38';
import { goods } from '../data/fair.js';
import { limited,label } from '../data/giants.js';
import { BAITS,GEAR } from '../data/gear.js';
import { RODS } from '../data/rods.js';
import { FISH_BY_ID } from '../data/fish.js';
import { DECO_BY,SLOTS } from '../data/deco.js';
import { FULL,RARE_FULL } from '../data/style.js';
import { legends } from '../data/legends.js';
import { keeper,title } from '../data/hunt.js';
import { deco } from './assets.js';


const image=src=>`<img alt="" src="${src}">`;
const card=(art,name,note='',on=false,button='')=>`<article class="bagRow ${on?'using':''}">
 <span>${art}</span><div><strong>${name}</strong>${on?'<b>ใช้อยู่</b>':''}<small>${note}</small></div>${button}</article>`;
const empty='<p>ยังไม่มีของในหมวดนี้</p>';
const slots={5:[1],3:[2],13:[3,9],14:[4]};
export function slotTile(i){
 const d=festivalSnapshot();
 return (slots[i]||[]).filter(id=>d?.owned.includes(id)).map(id=>{
  const on=d.worn.includes(id);
  return `<button data-collection class="${on?'on':''}" data-f="equip" data-v="${id}" aria-pressed="${on}">
    ${prizeIcon(id)}<span>${on?'✓ ':''}${goods[id-1]}</span></button>`;
 }).join('');
}
export function ownedItems(ids){
 const d=festivalSnapshot();
 return ids.filter(id=>d?.owned.includes(id)).map(id=>{
  const on=d.worn.includes(id);
  return card(prizeIcon(id),goods[id-1]||'เลื่อนซานต้า',limited[id]||'ของสะสม',on,
    `<button data-collection class="btn ${on?'b2':''}" data-f="equip" data-v="${id}">${on?'ถอด':'ใส่'}</button>`);
 }).join('');
}
function tackle(){
 const d=festivalSnapshot();
 const rods=RODS.filter(r=>r.item?d?.owned.includes(r.item):S.rods.includes(r.id)).map(r=>{
   const on=activeRod().id===r.id;
   const action=r.item?`data-f="equip" data-v="${r.item}"`:`data-a="requip" data-v="${r.id}"`;
   return card(image(U.rimg(r.i)),r.name,'แรงสู้ '+rodPower(r)+' · '+(r.passive?.name||'ไม่มีพาสซีฟ'),on,
    on?'':`<button class="btn" ${action}>ใช้</button>`);
 });
 for(const [k,g] of Object.entries(GEAR)){
  const lv=S.gear[k];
  if(k==='sonar'&&!lv)continue;
  rods.push(card(U.ic(g.icon),g.lv[lv].label,g.name+' · Lv '+(lv+(k==='sonar'?0:1)),true));
 }
 return rods.join('');
}
function supplies(){
 return Object.keys(BAITS).filter(k=>k==='worm'||S.baits[k]>0).map(k=>
  card(U.ic(k),BAITS[k].name,k==='worm'?'ไม่จำกัด':'× '+S.baits[k],S.bait===k)).join('')+
  (S.seal?card(U.ic('star'),'ยันต์เรียกปลา Epic','× '+S.seal):'');
}
function fashion(){
 const worn=festivalSnapshot()?.worn||[];
 return ownedItems([1,2,3,4,9,5,10,7])+S.own.map(id=>DECO_BY[id]).filter(Boolean).map(d=>{
  const slot=SLOTS[d.slot];
  return card(image(deco[slot.sheet+':'+d.id]),d.name,slot.name,S.wear[d.slot]===d.id&&!worn[({hat:2,boat:4,charm:6})[d.slot]]);
 }).join('')+Object.entries(RARE_FULL).filter(([,id])=>S.fits.includes(id)).map(([i])=>
  card(U.ic('look'),FULL[i],'ชุดหายาก',!worn[0]&&S.av[9]===+i)).join('');
}
function fish(id,size,mu,where){
 return card(U.fimg(id,'',mu),FISH_BY_ID[id].name+label(mu),where+' · '+fmtKg(kg(id,size)));
}
function catches(){
 return S.box.map(b=>fish(b.id,b.s,b.mu,'กล่องปลา')).join('')+
 Object.entries(S.aq).map(([id,size])=>fish(id,size,S.aqMu[id],'พิพิธภัณฑ์')).join('');
}
function relics(){
 const a=S.legends,rows=[];
 if(S.hunt)rows.push(card(image('assets/hunt-ring.png'),S.hunt===1?'แหวนผู้พิทักษ์':keeper.name,S.hunt===1?'เหยื่อตำนาน':title));
 if(a.maps)rows.push(card(U.ic('book'),'เศษแผนที่โบราณ',a.maps+' / 3'));
 for(const id of a.petals)rows.push(card(U.fimg(id),'กลีบดอกไม้',FISH_BY_ID[id].name));
 for(const l of legends)if(a.won.includes(l.id))rows.push(card(U.ic('book'),l.name,l.title));
 return rows.join('');
}
const categories=[['อุปกรณ์',tackle],['เหยื่อและของใช้',supplies],['ของแต่ง',fashion],['ปลา',catches],['ตำนาน',relics]];
let tab=-1;
function bag(){
 const d=festivalSnapshot();
 const tabs=['ทั้งหมด',...categories.map(([name])=>name)].map((name,i)=>
  `<button data-bag="${i-1}" class="${tab===i-1?'on':''}">${name}</button>`).join('');
 const body=categories.map(([name,render],i)=>tab===i||tab===-1?
  `<h3>${name}</h3><div class="bagGrid">${render()||empty}</div>`:'').join('');
 U.frame('กระเป๋า',`<div class="bag" data-collection><div class="tabs">${tabs}</div>${body}</div>`,
  `<span>${U.ic('ruby')} ${U.fmtN(S.ruby)} · 🍬 ${d?U.fmtN(d.candy):'—'}</span>`);
 for(const el of document.querySelectorAll('[data-bag]'))el.onclick=()=>{tab=+el.dataset.bag;bag()};
}
export function openBag(){tab=-1;U.open(bag);refreshItems()}
