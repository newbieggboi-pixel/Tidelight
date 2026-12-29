import {winterOdds} from './winterOdds.js';
import {prizeURL,sprite} from './winterArt.js';
import {sfx} from './audio.js';
import {limited} from '../data/giants.js';
import {ports,ROD,ROD_QUESTS} from '../data/rods.js';
import {S,activeRod,rodQuestState,rodPower,unlocked,season,weatherId} from './state.js';
import {F} from './fishing.js';
import * as U from './ui.js';
import * as SV from './save.js';
import {wearView,esc} from './ui2.js';
import {merchView} from './ui3.js';
import {islands,celebrations,gifts,goods,eligible} from '../data/fair.js';
import {FISH,FISH_BY_ID} from '../data/fish.js';
import {BOSS_OF} from '../data/bosses.js';
import {keeper} from '../data/hunt.js';
import {byZone} from '../data/legends.js';
import {cleanAv,CAST} from '../data/style.js';
import {one} from './avatar.js';
import {costume,dressed,styledWear,showcase} from './collection.js';
const $=U.$,tabs=['เกาะ','อีเวนต์','อันดับ','เช็กอิน','กาชา','ออนไลน์'];
import {harbor} from './ports.js';
let dockAt;
let data,user,busy=false,request=0,offset=0,page=0,mode='week',fish='minnow',rows=[],island=0;
const voices=[
 'ไปบึงกันไหม กลีบไข่มุกช่วยเรียกปลาประจำจุดได้',
 'แวะชายหาดก่อน ถ้าสายยังสั้นลองดูสายไนลอนที่ร้าน',
 'จุดกลางพายุเปิดเมื่อทะเลมีพายุ ระวังสายฟ้าด้วยล่ะ',
 'เปิดโซนาร์ในฤดูหนาว แล้วลองตามเงาใต้แผ่นน้ำแข็ง',
 'คืนจันทร์เพ็ญ ลองดับตะเกียงตรงน้ำลึกดูสิ'
];
const btn=(label,cmd,value='',off=false)=>`<button class="btn" data-f="${cmd}" data-v="${value}" ${off?'disabled':''}>${label}</button>`;
const icon=n=>n===31?'<span class="sweet">🍬</span>':`<i class="fairIcon" style="background-position:${n%6*20}% ${Math.floor(n/6)*20}%"></i>`;
const safe=()=>SV.cloud.code && !SV.clash && !SV.trading && SV.cloud.state==='ok';
const rpc=(action,seq=-1,item=0)=>SV.rpc('tl_fair',{p_code:SV.cloud.code,p_action:action,p_seq:seq,p_item:item});
function adopt(state){
 user=SV.cloud.code; data=state; offset=state.now-Date.now();
 costume.worn=state.worn; S.ruby=state.ruby; U.hud();
 $('fairButton').classList.toggle('due',state.today!==state.last_day);
}
export async function welcome(){
 const code=SV.cloud.code,id=++request;
 $('fairButton').classList.remove('due');
 data=null; costume.worn=[]; selected=0; reveal=null;
 if(!safe()) return;
 try {
  const state=await rpc('read');
  if(id!==request||!state||!safe()||code!==SV.cloud.code)return;
  adopt(state);
  if(state.last_day!==state.today && !F.on && !U.isOpen() && !$('hud').hidden) show(3);
 }catch{ $('fairButton').classList.add('due'); }
}
function daily(){
 const due=data.today!==data.last_day,idx=due?data.days%7:(data.days+6)%7;
 return `<div class="daily"><div class="winHero weekHead">${flake}<h2>ของขวัญ 7 วัน</h2></div>
 <p>รวม 20 รูบี้ และ 20 แคนดี้คริสต์มาส · ขาดวันได้ ครบแล้วเริ่มรอบใหม่</p>
 ${[U.ic('ruby'),candy].map(art=>`<div class="week">${gifts.map((v,i)=>{
 const past=i<idx||(!due&&i===idx),ready=due&&i===idx;
 return `<div class="${past?'past':ready?'next':'future'}" aria-label="วันที่ ${i+1} ${past?'รับแล้ว':ready?'รับได้วันนี้':'ยังไม่ถึง'}">
 <small>${past?'✓ รับแล้ว':ready?'วันนี้ · '+(i+1):'วันที่ '+(i+1)}</small>${art}<b>×${v}</b></div>`
 }).join('')}</div>`).join('')}
 ${btn(due?'รับวันนี้ · '+gifts[idx]+' รูบี้ + '+gifts[idx]+' แคนดี้':'วันนี้รับแล้ว','daily',0,!due)} <span id="reset"></span></div>`;
}
const accessible=i=>!!islands[i]&&S.zones.includes(islands[i][3]);
function tackle(){
 if(!accessible(island)||!ports[island])return;
 const port=ports[island];
 const cards=[...port.shop,...port.secret].map(id=>{
  const r=ROD[id],own=S.rods.includes(id),q=r.event&&!own?rodQuestState(id):null;
  const step=q&&(q.open?ROD_QUESTS[id][0]:q.st);
  const button=(label,a,disabled=false)=>`<button class="btn" data-a="${a}" data-v="${id}" ${disabled?'disabled':''}>${label}</button>`;
  const action=own?button(activeRod().id===id?'ใช้อยู่':'เลือกใช้','requip',activeRod().id===id):
    !S.zones.includes(port.zone)?btn('ดูทางปลดล็อก','map'):
    q?q.open?button('รับเควส','rqgo'):button(q.ready?'ส่งเควส':q.have+'/'+step.need,'rqnext',!q.ready):
    button(U.fmtN(r.cost)+' เหรียญ','rbuy',S.coins<r.cost||!unlocked('shop'));
  return `<div class="card"><img class="fx" src="${U.rimg(r.i)}" alt="${r.name}" style="width:9rem"><div>
    ${U.tag(r.rarity)} <b>${r.name} · ${rodPower(r)}</b>
    ${U.rodSpecs(r)}<p>พาสซีฟ · ${r.passive?.name||"ไม่มี"} ${r.passive?.desc||""}</p>
    ${step?'<p>'+ (r.npc||'มาริน')+' · '+U.clue(step.text,step.glow?'ray':step.id)+'</p>':''}</div>${action}</div>`;
 }).join('');
 U.frame('เบ็ด · '+islands[island][0],'<div class="fair">'+btn('กลับแผนที่','page',0)+(unlocked('shop')?'':'<p>ตกปลาครบ 3 ตัวเพื่อซื้อเบ็ด</p>')+cards+'</div>');
}
function charts(){
 if(!accessible(island))island=0;
 const [name,npc,spots,z]=islands[island];
 const count=(data?.islands?.[z]||0)+(island===4?data?.islands?.trench||0:0);
 const done=data?.stamps.includes('island:'+(island+1));
 return `<div class="isles">${islands.map(([n,,,id],i)=>{
 const locked=!accessible(i);
 return `<button class="${locked?'lockedIsle':i===island?'sel':''}" data-f="isle" data-v="${i}"
 ${locked?'disabled aria-label="'+n+' ยังไม่ปลดล็อก"':''} style="background-image:linear-gradient(transparent,#062331),url(assets/${id}_far.png)">
 ${locked?'<span class="padlock" aria-hidden="true"></span>':''}${n}</button>`
 }).join('')}</div>
 <div class="shops">
 ${island<3&&!F.on?btn(harbor.id===z?'อยู่ที่ท่านี้':'เดินทางไปท่าเรือ','dock',z,harbor.id===z):''}
 ${island<3?btn("ร้านเบ็ดและเควสลับ · "+name,"tackle"):''}
 ${islands.some((_,i)=>!accessible(i))&&unlocked('map')&&!F.on?btn('ดูเงื่อนไขปลดล็อก','map'):''}
 </div>
 <div class="card"><canvas class="racer" id="guide"></canvas><div><h3>${npc}</h3><p>${voices[island]}</p><p>ตกปลาแข่งขัน 3 ตัว · ${count}/3</p></div>
 ${btn(done?'รับแล้ว':'รับ 2 แคนดี้','island',island+1,!data||count<3||done)}</div>
 ${spots.map((s,i)=>{
 const zone=island===4&&i?'trench':z,open=S.zones.includes(zone),l=byZone(zone)||keeper;
 if(!open)return `<div class="card lockedZone"><span class="padlock"></span><div>${s} · ยังไม่ปลดล็อก</div>${!F.on&&unlocked('map')?btn('ดูทางปลดล็อก','map'):''}</div>`;
 const calm=zone==='sea'&&i===2&&weatherId(zone)!=='storm';
 const sample=FISH.filter(f=>f.zone===zone&&eligible(f))[i];
 return `<div class="card">${U.fimg(sample.id,'width:4rem;height:3rem')}<div><h3>${s}</h3><p>${sample.name} · ${BOSS_OF[zone].name} · ${l.name}</p></div>
 ${btn(calm?'รอพายุ':F.on?'กลับท่าก่อน':'ออกเรือ','travel',zone+'-'+i,calm||F.on)}</div>`
 }).join('')}
 <div class="shops">${island===4?btn('โซนาร์ห้วงลึก','shop','sonar'):''}${btn('คลังเบ็ดทั้งหมด','shop','rod')}${btn('เหยื่อ','shop','bait')}${btn('อุปกรณ์','shop','gear')}${btn('แต่งตัว','look')}${btn('พ่อค้าเร่','merchant')}${btn('เควส','quests')}</div>`;
}
export const festivalFish=i=>`<span class="festivalFish" style="background-position:${i%2*100}% ${i>1?100:0}%"></span>`;
function events(){
 const i=data.festival-1,[name,task,variant]=celebrations[i],n=data.counts[i];
 return `<div class="banner winHero" style="background-position:50% ${i*100/3}%">${flake}<h2>${name}${i===0?' · '+season().name:''}</h2><b id="reset"></b></div>
 <div class="card">${festivalFish(i)}<div><h3>${task} · ${n}/3</h3><p>สายพันธุ์เทศกาล ${variant} · นับเฉพาะโหมดแข่งขัน</p></div>
 ${btn(F.on?(F.contest?'หยุดแข่งขัน':'เริ่มแข่งขัน'):'เลือกเกาะ',F.on?'contest':'page',0)}</div>
 <div class="shops">${[1,2,3].map(k=>{const got=data.stamps.includes(data.today+':'+k);return btn(k+' · '+(got?'รับแล้ว':'+1 แคนดี้'),'event',k,n<k||got)}).join('')}</div>
 <p>ออกเรือแล้วเปิดอีเวนต์เพื่อเริ่มแข่งขัน เปลี่ยนกิจกรรมทุกวัน 10:00 น. เวลาไทย</p>
 ${celebrations.map((c,j)=>`<div class="card"><div class="post" style="background-position:50% ${j*100/3}%"></div><div>${c[0]} · ${c[1]}<p>${c[2]} · สะสม ${data.album?.[j+1]||0} ตัว</p></div>${festivalFish(j)}</div>`).join('')}`;
}
function board(){
 const mine=rows.find(r=>r.me),cup=data.stamps.includes('cup:'+data.week);
 return `<div class="shops">${[['week','สัปดาห์นี้'],['weight','น้ำหนัก'],['dex','สายพันธุ์']].map(([v,n])=>btn(n,'rank',v,v===mode)).join('')}
 ${mode==='weight'?`<select id="kind">${FISH.filter(eligible).map(f=>`<option value="${f.id}" ${fish===f.id?'selected':''}>${f.name}</option>`).join('')}</select>`:''}</div>
 <p>อันดับของฉัน ${mine?'#'+mine.rank:'ยังไม่มีผล'} · นับเฉพาะการแข่งขันที่เซิร์ฟเวอร์ตรวจแล้ว</p>
 <p>เริ่มวันจันทร์ 10:00 น. เวลาไทย · 3 อันดับแรกได้รับฉายาเจ้าคลื่น ถ้วย และหมวกแชมป์</p>
 ${data.prev&&data.prev<=3?btn(cup?'รับแล้ว':'รับรางวัลสัปดาห์ก่อน','cup',0,cup):''}
 ${data.stamps.filter(s=>s.startsWith('cup:')).map(s=>`<p>${icon(32)} เจ้าคลื่น · ${s.slice(4)}</p>`).join('')}
 ${rows.map((r,i)=>`<div class="card ${r.me?'mine':''}"><b>#${r.rank}</b><canvas class="racer" data-r="${i}"></canvas><div>${esc(r.name||'นักตกปลา')}<p>${FISH_BY_ID[r.fish]?.name||''}</p></div>${U.fimg(r.fish,'width:4rem;height:3rem')}<b>${mode==='weight'?r.score/1000+' กก.':r.score}</b></div>`).join('')||'<p>ยังไม่มีผลการแข่งขัน</p>'}`;
}
// Equipment and quantities are scoped to the currently authenticated player.
export function festivalSnapshot(){
 return user===SV.cloud.code && user && !SV.clash ? data : null;
}
export async function refreshItems(){
 if(!safe()||busy)return;
 const code=SV.cloud.code,old=data,id=request;
 try{
  const result=await rpc('read');
  if(result && !result.error && code===SV.cloud.code && safe() && !busy && id===request && data===old){
   adopt(result);
   if($('modal').querySelector('[data-collection]'))U.redraw();
  }
 }catch{U.toast('ยังอัปเดตของเทศกาลไม่ได้')}
}
const prizeNames=['ชุดกัปตัน','ผมม่วง','หมวกซานต้า','กิ๊บไข่มุก','เรืออำพัน','เบ็ดแสงเหนือ','เกล็ดหิมะ','เบ็ดคริสมาส'];
const flake='<span class="snowfall" aria-hidden="true"></span>';
export const prizeIcon=id=>id===10?`<img class="sled" src="${prizeURL(10)}" alt="เลื่อนซานต้า">`:id===9?icon(25):
 `<img class="giftArt prizeSprite" alt="" src="${prizeURL(id)}">`;
const candy='<i class="giftArt mint" style="background-position:100% 100%"></i>';
const milestones=[15,30,60,120,180],bonus=[2,3,5,10];
let reveal=null,selected=0;
function online(){
 const minutes=Math.floor((data.seconds||0)/60);
 return `<div class="winHero watch">${flake}<h2>เลื่อนส่งดาว</h2>
 <b>ออนไลน์สะสม ${minutes} / 180 นาที</b><progress value="${data.seconds}" max="10800"></progress>
 <small>สะสมข้ามวันได้ · อัปเดตทุก 30 วินาที</small><img alt="เลื่อนซานต้า" src="${prizeURL(10)}"></div>
 <div class="timeLoot">${milestones.map((m,i)=>{
 const got=data.stamps.includes('winter:'+m),sled=i===4;
 return `<section class="${m<=minutes&&!got?'lit':''}"><b>${m} นาที</b>${sled?prizeIcon(10):candy}<strong>${sled?'เลื่อนซานต้า':bonus[i]+' แคนดี้'}</strong>
 ${got&&sled?equip(10):btn(got?'รับแล้ว':minutes>=m?'รับของ':'อีก '+(m-minutes)+' นาที','online',m,got||minutes<m)}</section>`;
 }).join('')}</div>`;
}
function equip(id){return btn(data.worn.includes(id)?'ถอด':'ใช้เลย','equip',id)}
function boutique(){
 const prices=data.winterPrices;
 const odds=winterOdds(data);
 const count=prizeNames.filter((_,i)=>data.owned.includes(i+1)).length;
 const left=8-count, cost=prices?.[count];
 const tiles=prizeNames.map((n,i)=>{
  const id=i+1,got=data.owned.includes(id);
  return `<button class="loot ${i===7||i===5?'rare':''} ${got?'won':''}" data-f="item" data-v="${id}">
   ${prizeIcon(id)}${limited[id]?'<small>LIMITED</small>':''}<span>${n}</span>
   ${got?'<em>✓ '+(data.worn.includes(id)?'ใช้อยู่':'ได้แล้ว')+'</em>':''}</button>`;
 }).join('');
 const spin=btn(!left?'ครบทั้ง 8 ชิ้นแล้ว':!cost?'รอข้อมูลราคา':
   `<b>สุ่มรอบที่ ${count+1}</b><span>${candy} ${cost} แคนดี้</span>`,'winter8',count+1,!odds||!cost||data.candy<cost);
 const rods=odds&&[8,6].filter(id=>!data.owned.includes(id)).map(id=>(id===8?'คริสต์มาส ':'แสงเหนือ ')+odds[id-1]);
 const status=!left?'สะสมครบแล้ว':!odds?'รอข้อมูล':rods.length?rods.join(' · '):'ชิ้นละ '+odds.find(o=>o.endsWith('%'));
 const info=selected? `<div class="itemCard">${[1,2,3].includes(selected)?'<canvas id="tryOn" aria-label="ชุดกัปตันคริสต์มาส ผมม่วง และหมวกซานต้าหิมะ"></canvas>':''}${prizeIcon(selected)}<h3>${goods[selected-1]||'เลื่อนซานต้า'}</h3><p>${limited[selected]?'LIMITED · '+limited[selected]:'ของสะสม • ไม่มีโบนัสพลัง'}</p>${data.owned.includes(selected)?equip(selected):'โอกาสรอบนี้ '+(odds?.[selected-1]||'รอข้อมูล')}</div>`:
 reveal?`${flake}<h3>✦ ของขวัญที่ได้รับ ✦</h3><div class="results">${reveal.map((r,i)=>`<button data-f="item" data-v="${r.id}" style="--delay:${i*55}ms">${prizeIcon(r.id)}${prizeNames[r.id-1]}${limited[r.id]?'<b>LIMITED</b>':''}</button>`).join('')}</div>`:'';
 return `<div class="drawDeck"><div class="winHero nightPier">${flake}<h2>กาชาคริสต์มาส</h2><b>LIMITED · เบ็ดคริสมาส</b><button class="featuredPole" data-f="item" data-v="8" aria-label="เบ็ดคริสมาส"><canvas id="poleArt"></canvas></button>
 <button class="featuredBoat" data-f="item" data-v="5" aria-label="เรืออำพัน"><img alt="" src="${prizeURL(5)}"></button>
 <button class="model" data-f="item" data-v="1" aria-label="ดูชุดกัปตันคริสต์มาส ผมม่วง และหมวกซานต้าหิมะ"><canvas id="captain"></canvas></button>
 ${data.recent?.length?btn('ผลล่าสุด','recent'):''}</div><div class="prizes">${tiles}</div></div>
 <div class="drawFooter">${spin}
 <button data-f="rules" class="pity"><b>สะสม ${count}/8 · ${status} ⓘ</b>
 <div>${(prices||[]).map((p,i)=>`<i class="${i<count?'paid':i===count?'next':''}">${i<count?'✓':p}</i>`).join('')}</div>
 ${cost>data.candy?'ขาดอีก '+(cost-data.candy)+' แคนดี้':'แคนดี้ที่ใช้แต่ละรอบ'}</button></div>
 ${info?`<div class="winOverlay">${info}${btn('กลับหน้ากาชา','dismiss')}</div>`:''}`;
}
function rules(){
 const odds=winterOdds(data);
 U.open(()=>U.frame('รายละเอียดกาชา',`<div class="fair"><p>ตกปลาสำเร็จทุกจุด ทุกชนิด มีโอกาส 20% ได้ 1–3 แคนดี้</p>
 <p>สุ่มไม่ซ้ำ · ของที่ได้แล้วจะออกจากตู้ โอกาสของทุกชิ้นที่เหลือเพิ่มตามสัดส่วน เมื่อเหลือชิ้นสุดท้ายจะได้แน่นอน</p>
 <h3>โอกาสรอบนี้</h3>
 <div class="grid g2">${prizeNames.map((n,i)=>`<div>${n} · <b>${odds?.[i]||'รอข้อมูล'}</b></div>`).join('')}</div>
 <p>ราคาแต่ละรอบ · ${data.winterPrices?.join(' / ')||'รอข้อมูล'} แคนดี้</p>
 <div class="shops">${btn('กลับหน้ากาชา','page',4)}${data.owned.includes(9)?btn('หมวกแชมป์','item',9):''}</div></div>`))
}
function show(i){
 page=i;
 U.open(()=>{
 const nav=tabs.map((n,j)=>`<button class="${i===j?'sel':''}" data-f="page" data-v="${j}">${n}</button>`).join('');
 const body=!data&&i!==0?'<p>เชื่อมต่อเซิร์ฟเวอร์เพื่อดูรางวัล</p>':[charts,events,board,daily,boutique,online][i]();
 U.frame('Tides & Festivals',`<div class="fair winter tab${i}"><nav>${nav}</nav>${body}</div>`);
 const panel=$('modal').querySelector('.panel');
 panel.classList.add('festive');
 panel.querySelector('.gold').innerHTML=data?candy+data.candy+'　'+U.ic('ruby')+data.ruby:'';
 if($('captain')){
  const preview=dressed(cleanAv(S.av),showcase);
  const pole=$('poleArt');pole.width=236;pole.height=132;
  const pen=pole.getContext('2d');
  pen.imageSmoothingEnabled=false;
  pen.drawImage(sprite(8),0,0,pole.width,pole.height);
  preview[12]=preview[14]=preview[15]=0; // Keep bags and accessories off the display model.
  for(const cv of [$('captain'),$('tryOn')])if(cv)one(preview,cv,4,styledWear({},showcase));
 }
 if($('guide'))one(CAST[[0,1,4,2,5][island]].l,$('guide'));
 document.querySelectorAll('[data-r].racer').forEach(c=>one(cleanAv(rows[c.dataset.r].av),c));
 countdown();
 });
}
let refreshing=false,retryAt=0;
async function countdown(){
 if(!data||user!==SV.cloud.code)return;
 const el=$('reset'),seconds=Math.max(0,Math.ceil((data.until-Date.now()-offset)/1000));
 if(el)el.textContent='รีเซ็ต 10:00 น. ไทย · '+(seconds?new Date(seconds*1000).toISOString().slice(11,19):'กำลังอัปเดต…');
 if(seconds||document.hidden||busy||refreshing||!safe()||Date.now()<retryAt)return;
 const before=request,old=data;
 refreshing=true;
 try{
  const r=await rpc('read');
  if(r&&before===request&&old===data&&!busy&&safe()&&user===SV.cloud.code){
   adopt(r);
   if(el&&el.isConnected&&U.isOpen()&&(page===1||page===3))show(page);
  }
 }catch{retryAt=Date.now()+5000}
 finally{refreshing=false}
}
document.addEventListener('visibilitychange',countdown);
setInterval(countdown,1000);
setInterval(async()=>{
 if(!document.querySelector('.tab5 .watch')||!safe()||busy||user!==SV.cloud.code)return;
 const before=request;
 try{
  const r=await rpc('read');
  if(r&&before===request&&!busy&&safe()&&user===SV.cloud.code&&document.querySelector('.tab5 .watch')&&r.seconds!==data.seconds){adopt(r);show(5)}
 }catch{}
},30000);
async function visit(i){
 const id=++request,code=SV.cloud.code,modal=$('modal').firstElementChild;
 const current=()=>id===request && code===SV.cloud.code && modal===$('modal').firstElementChild && !SV.clash && !SV.trading && (!F.on||F.phase==='idle');
 if(!safe()||user!==code)data=null;
 try{
  if(safe()){
   const r=await rpc('read');
   if(i===2)rows=await SV.rpc('tl_board',{p_code:code,p_mode:mode,p_fish:fish});
   if(!current()||!safe())return;
   if(r)adopt(r);
  }
  if(current())show(i);
 }catch{U.toast('โหลดข้อมูลไม่สำเร็จ')}
}
// The server has already committed a single prize. Animation never selects or buys one.
async function spinLights(root,prize,active){
 const tiles=[...root.querySelectorAll('.loot:not(.won)')];
 const target=tiles.findIndex(el=>+el.dataset.v===prize);
 if(target<0||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const steps=tiles.length===1?1:Math.max(2,Math.ceil(12/tiles.length))*tiles.length+target;
 root.classList.add('rolling');
 const label=root.querySelector('[data-f=winter8] b');
 if(label)label.textContent='ลุ้นของขวัญ…';
 const skip=document.createElement('button');
 skip.className='skipSpin';skip.textContent='ข้าม ›';
 let skipped=false;
 skip.onclick=()=>{skipped=true};
 root.querySelector('.nightPier').append(skip);
 for(let i=0;i<=steps&&!skipped&&active();i++){
  root.querySelector('.litPrize')?.classList.remove('litPrize');
  tiles[i%tiles.length].classList.add('litPrize');
  if(i===steps)break;
  if(i%2===0||steps-i<4)sfx.tap();
  await pause(55+190*(i/steps)**5);
 }
 if(!active()||skipped)return;
 tiles[target].classList.add('landed');
 sfx.win();
 await pause(440);
}
async function action(k,v){
 if(busy||SV.clash||SV.trading)return;
 if(k==='refreshItems')return refreshItems();
 if(k==='page'){selected=0;reveal=null;return visit(+v)}
 if(k==='rules')return rules();
 if(k==='item'){selected=+v;return show(4)}
 if(k==='dismiss'){selected=0;reveal=null;return show(4)}
 if(k==='recent'){reveal=data.recent.map(id=>({id}));return show(4)}
 ++request;
 if(k==='isle'){if(!accessible(+v))return;island=+v;return show(0)}
 if(k==='dock'&&!F.on&&S.zones.includes(v)&&v===islands[island][3]&&island<3){U.close();dockAt(v);return}
 if(k==='tackle')return island<3&&accessible(island)&&U.open(tackle);
 if(k==='map')return !F.on&&unlocked('map')&&U.open(U.mapView);
 if(k==='rank'){mode=v;return visit(2)}
 if(k==='shop'){if(!unlocked(['gear','sonar'].includes(v)?v:'shop'))return U.toast('ทำตามคำแนะนำที่ท่าเรือเพื่อเปิดร้าน');U.open(U.shopView);return U.act('shop',v)}
 if(k==='look')return U.open(wearView);
 if(k==='quests')return U.open(U.questView);
 if(k==='merchant')return unlocked('merch')?U.open(merchView):U.toast('ตกปลาให้ครบ 10 ตัวก่อนพบพ่อค้า');
 if(k==='travel'){
  const [z,i]=v.split('-'); if(!S.zones.includes(z)||F.on||(z==='sea'&&+i===2&&weatherId(z)!=='storm'))return;
  U.act('sailSpot',[z,+i]); return;
 }
 if(k==='contest'){
  if(!safe()||!data||user!==SV.cloud.code||!F.on||F.phase!=='idle'||F.boss||F.tracking||F.ring||!S.zones.includes(F.z.id)||F.z.id==='xmas')return U.toast('หยุดตามรอยและเก็บสายก่อนแข่งในด่านถาวร');
  F.contest=F.contest?0:data.festival;
  S.depth=Math.min(6,F.z.tiers[0].to);U.close();U.hud();return U.toast(F.contest?'แข่งขัน · โยนเบ็ดได้เลย':'กลับสู่โหมดปกติ');
 }
 if(!safe()||!data||user!==SV.cloud.code)return U.toast('เชื่อมต่อเพื่อใช้ของเทศกาล');
 busy=true;
 const code=user,seq=data.seq,token=request;
 if(k==='equip'&&F.on&&F.phase!=='idle'){busy=false;return U.toast('เก็บสายก่อนเปลี่ยนอุปกรณ์')}
 const root=k==='winter8'?document.querySelector('.winter.tab4'):null;
 const active=()=>root?.isConnected&&token===request&&user===code&&SV.cloud.code===code&&!SV.clash;
 if(root){
  root.classList.add('charging');
  root.querySelector('[data-f=winter8]').disabled=true;
 }
 try{
  if(!await SV.push()||!safe()||code!==SV.cloud.code)return U.toast('รอซิงก์เซฟแล้วลองอีกครั้ง');
  const r=await rpc(k==='winter8'?'winter_weighted':k,seq,+v);
  if(code!==SV.cloud.code||SV.clash)return;
  if(!r||r.error){U.toast('ตรวจสอบรายการอีกครั้ง');if(document.querySelector('.fair'))return visit(page);if(k==='equip') {busy=false;return refreshItems()}return}
  adopt(r);
  if(r.draws?.length){
   if(active())await spinLights(root,r.draws[0],active);
   if(!active())return;
   reveal=r.draws.map(id=>({id}));
  }else {selected=0;reveal=null;U.toast(k==='equip'?'เปลี่ยนแล้ว':'รับรางวัลแล้ว')}
  if(k==='equip' && $('modal').querySelector('[data-collection]'))U.redraw();
  else if(document.querySelector('.fair'))show(page);
 }catch{U.toast('ตรวจประวัติก่อนลองใหม่')}finally{
  if(root?.isConnected){
   root.classList.remove('charging','rolling');
   root.querySelector('[data-f=winter8]').disabled=false;
   root.querySelector('.skipSpin')?.remove();
  }
  busy=false;
 }
}
export function localRods(){
 island=islands.findIndex(a=>a[3]===harbor.id);
 U.open(tackle);
}
export async function unequipItems(ids){
 const code=SV.cloud.code;
 for(const id of ids){
   if(!id||!costume.worn.includes(id))continue;
   if(!code||SV.cloud.code!==code||!safe()||busy||!festivalSnapshot()||F.on&&F.phase!=='idle'){
     U.toast('กลับท่าและเชื่อมต่อก่อนเปลี่ยนอุปกรณ์');return false;
   }
   await action('equip',String(id));
   if(code!==SV.cloud.code||costume.worn.includes(id))return false;
 }
 return true;
}
export function install(arrive){
 dockAt=arrive;
 $('fairButton').onclick=()=>{if(!busy&&!U.isOpen()&&!SV.clash&&!SV.trading&&(!F.on||F.phase==='idle'))visit(1)};
 $('atlas').onclick=()=>{if(!U.isOpen()&&!SV.clash&&!F.on){island=islands.findIndex(a=>a[3]===harbor.id);visit(0)}};
 $('modal').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(b&&!b.disabled)action(b.dataset.f,b.dataset.v)});
 $('modal').addEventListener('change',e=>{if(e.target.id==='kind'){fish=e.target.value;visit(2)}});
}

