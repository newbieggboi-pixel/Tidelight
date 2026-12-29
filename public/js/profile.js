import {translate} from './locale.js';
import {festivalSnapshot} from './fair.js?v=38';
import {S,level,kg,fmtKg,tank,unlocked} from './state.js';
import {ALLZ} from '../data/zones.js';
import {BOSS_OF} from '../data/bosses.js';
import {FISH_BY_ID} from '../data/fish.js';
import {one,headOnly} from './avatar.js';
import {dressed,styledWear,costume} from './collection.js';
import {esc,drawTank,museumView} from './ui2.js';
import {journalCount,journalSize,open,frame,$,toast,fmtN} from './ui.js';
import {cloud,clash,trading,rpc} from './save.js';
import {F} from './fishing.js';

let last='',zone='',owner=null,book=null,loading=false;
export function portrait(){
 const key=S.av.join()+JSON.stringify(S.wear)+costume.worn.join();
 if(key!==last){
  headOnly(dressed(S.av),$('faceIcon'),styledWear(S.wear));
  last=key;
 }
}
const button=(label,action,id='')=>`<button class="btn b2" data-profile="${action}" data-id="${id}">${label}</button>`;
const online=()=>cloud.code && cloud.state==='ok'&&!clash&&!trading;
function identity(){
 const tag=online()&&owner===cloud.code&&book?.tag;
 return tag?`<button data-profile="copy" id="publicTag">ID ${tag} ⧉</button>`:
  loading?'กำลังโหลด ID…':button('เชื่อมต่อเพื่อดู ID','list');
}
function profile(){
 const lv=level(), ids=Object.keys(S.dex),best=ids.map(id=>[id,kg(id,S.dex[id].s)]).sort((a,b)=>b[1]-a[1])[0];
 const zones=ALLZ.filter(z=>tank(z.id).length||S.boss[BOSS_OF[z.id]?.id]);
 if(!zones.some(z=>z.id===zone))zone=zones[0]?.id||'pond';
 const stats=[['ตกได้',fmtN(S.st.caught)+' ตัว'],['พบปลา',journalCount()+' / '+journalSize],['สะสมเบ็ด',(S.rods.length+[6,8].filter(id=>festivalSnapshot()?.owned.includes(id)).length)+' คัน'],['ชนะบอส',Object.keys(S.boss).length+' ชนิด'],['Mythic',(S.legends.won.length+Number(S.hunt===2))+' / 6'],['เกาะที่เปิด',S.zones.filter(z=>z!=='trench'&&z!=='xmas').length+' / 5']];
 frame('โปรไฟล์ของฉัน',`<div class="myProfile">
 <div class="myLook"><canvas id="myAvatar"></canvas><b translate="no">${esc(S.name||translate('นักตกปลา'))}</b><div id="myId">${identity()}</div></div>
 <div class="myStats"><div><b>Lv ${lv.l}</b>　${lv.l===60?'สูงสุด':fmtN(lv.have)+' / '+fmtN(lv.need)+' XP'}</div>
 <div class="records">${stats.map(([k,v])=>`<div>${k}<b>${v}</b></div>`).join('')}</div>
 <div class="bestFish">หนักที่สุด · ${best?FISH_BY_ID[best[0]].name+'　'+fmtKg(best[1]):'ยังไม่มีสถิติ'}</div></div>
 <section><div class="tankNav"><b>อควาเรียม · ${Object.keys(S.aq).length} ชนิด</b>
 ${zones.length>1?`<select id="profileTank" aria-label="เลือกตู้">${zones.map(z=>`<option value="${z.id}" ${z.id===zone?'selected':''}>${z.name}</option>`).join('')}</select>`:''}
 ${button('จัดตู้','tank')}</div><canvas id="myTank" width="640" height="190"></canvas></section></div>`,button('เพิ่มเพื่อน','friends'));
 one(dressed(S.av),$('myAvatar'),4,styledWear(S.wear));
 drawTank($('myTank'),zone,S.aq,Object.keys(S.boss));
 if($('profileTank'))$('profileTank').onchange=e=>{zone=e.target.value;profile()};
}
function friends(){
 const rows=online()&&owner===cloud.code?book?.rows||[]:[];
 frame('เพื่อน',`<div id="myFriends"><div id="myId">${identity()}</div>
 <div class="tankNav"><input id="friendInput" placeholder="ID เพื่อน 10 ตัว" maxlength="10" autocomplete="off" autocapitalize="characters" aria-label="ID เพื่อน">${button('ส่งคำขอ','send')}${button('รีเฟรช','list')}</div>
 ${rows.map(r=>`<div class="card"><div><b translate="no">${esc(r.name||translate('นักตกปลา'))}</b><p>ID ${r.tag} · ${{in:'ขอเป็นเพื่อน',out:'รอตอบรับ',friend:'เพื่อน'}[r.state]}</p></div>
 ${r.state==='in'?button('ยอมรับ','accept',r.tag)+button('ปฏิเสธ','decline',r.tag):r.state==='out'?button('ยกเลิก','cancel',r.tag):button('ลบเพื่อน','remove',r.tag)}</div>`).join('')||'<p>ส่ง ID ของคุณให้เพื่อน หรือใส่ ID เพื่อนด้านบน</p>'}</div>`,button('โปรไฟล์','back'));
}
async function sync(action='list',tag=''){
 if(loading)return;
 if(!online())return toast('เชื่อมต่อคลาวด์เพื่อใช้ระบบเพื่อน');
 const code=cloud.code;
 loading=true;
 try{
  const res=await rpc('tl_friends',{p_code:code,p_action:action,p_tag:tag});
  if(code!==cloud.code||!online())return;
  if(!res?.tag)throw Error();
  owner=code;book=res;
  if(res.error)toast({invalid:'ตรวจ ID เพื่อนอีกครั้ง',limit:'กรุณารอก่อนส่งคำขอเพิ่ม',exists:'มีรายการนี้แล้ว'}[res.error]);
 }catch{if(code===cloud.code)toast('โหลดข้อมูลเพื่อนไม่สำเร็จ')}
 finally{
  loading=false;
  if($('myFriends')){const text=$('friendInput').value;friends();if(action==='list')$('friendInput').value=text}
  else if($('myId'))$('myId').innerHTML=identity();
 }
}
export function installProfile(){
 $('portrait').onclick=()=>{
  if(clash||trading||!$('modal').hidden||F.on&&F.phase!=='idle')return;
  if(owner!==cloud.code)book=null;
  if(online())sync();
  open(profile);
 };
 $('modal').addEventListener('click',async e=>{
  const el=e.target.closest('[data-profile]');if(!el||clash||trading)return;
  const {profile:a,id}=el.dataset;
  if(a==='tank')return unlocked('museum')?open(museumView):toast('ตกให้ครบ 8 ตัวเพื่อเปิดพิพิธภัณฑ์');
  if(a==='back')return open(profile);
  if(a==='friends'){open(friends);if(online())sync();return}
  if(a==='copy'&&book&&owner===cloud.code){
   try{await navigator.clipboard.writeText(book.tag);toast('คัดลอก ID แล้ว')}catch{toast('ID '+book.tag)}return;
  }
  if(a==='remove'){el.dataset.profile='confirm';el.textContent='ยืนยันลบ';return}
  const tag=a==='send'?$('friendInput').value.trim().toUpperCase():id;
  if(a==='send'&&!/^[A-F0-9]{10}$/.test(tag))return toast('กรอก ID ให้ครบ 10 ตัว');
  sync(a==='confirm'?'remove':a,tag);
 });
}
