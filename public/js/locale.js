// Translate presentation only. Save values, server payloads and item IDs stay untouched.
import {words,species} from './english.js';
import {FISH} from '../data/fish.js';
const pref='tidelight.locale';
let lang='th';
try{if(localStorage.getItem(pref)==='en')lang='en'}catch{}
const thai=/[ก-๙]/;
const baits={worm:'worms',dough:'bread',shrimp:'shrimp',glow:'glow bait',lure:'metal lures',star:'star bait',squid:'squid',abyss:'abyss cores'};
const behavior={steady:'It pulls steadily.',dart:'Expect sudden bursts of speed.',dive:'It dives for the bottom.',stopgo:'It alternates between dashes and stops.',jump:'It leaps out of the water.',shy:'Bright light scares it.',glide:'It glides in long arcs.',inflate:'It inflates when threatened.',titan:'Brace for powerful runs.',ink:'Watch out for ink clouds.'};
const lore=new Map();
for(const f of FISH){
 words[f.name]=species[f.id];
 const bait=Object.entries(f.bait).sort((a,b)=>b[1]-a[1])[0][0];
 lore.set(f.clue,'Look '+['near the surface','in midwater','near the bottom'][f.tier]+' with '+baits[bait]+'. About '+f.len+' cm long.');
 lore.set(f.desc,species[f.id]+' · '+f.len+' cm · '+behavior[f.fight.kind]);
}
Object.assign(words,{'ตำนาน':'Legendary','เทพนิยาย':'Mythic','เบ็ดคริสต์มาส':'Christmas Rod','คันคริสต์มาส':'Christmas Rod','คันแสงเหนือ':'Aurora Rod','คัน':'Rod','ๆ':'','สมัครไอดี':'Sign up','น':'h','ตู้':'Tank','ปิด':'Close','ไทย':'Thai','กก':'kg','ชม':'h','ลด':'Less','เตรียม':'Ready','ระดับ':'Tier','ท่า':'Pose','แรง':'Power','กิน':'Bites','เฉลี่ย':'Average','ที่ใส่อยู่':'Equipped','ไม่กินเลย':'No bites','ใช้ของฉัน':'Use mine','ใช้สำเนาเซฟ':'Use save copy','ผลของปลาตัวนี้':'Results','สายเหลือ':'Line left','แรงปลาเหลือ':'Stamina left','ปลาสนใจ':'Attraction','เริ่มจำลอง':'Start test','กำลังเตรียม':'Preparing','และของที่ได้จะไม่ถูกเก็บ':'Rewards are not saved','ใช้ได้เฉพาะบัญชีแอดมิน':'Admin only','สายสั้นกว่านี้ลงไม่ถึงปลาตัวนี้':'Shorter lines cannot reach this fish','ออกจากห้องเพื่อนก่อนใช้โหมดจำลอง':'Leave the room before testing','กำลังเก็บเซฟจริงก่อนเริ่ม':'Saving before test','เซฟจริงยังขึ้นคลาวด์ไม่สำเร็จ':'Cloud save incomplete'});
const phrases={
 'บึง':'the pond','ทะเลเปิดขณะมีพายุ':'the open sea during a storm',
 'ใช้เซฟบนคลาวด์':'Use cloud save',
 'เกมตกปลา':'Fishing','เต็มจอ':'Full screen','ปิด':'Close','ใส่':'Equip','แสงเหนือ':'Aurora',
 'ท้าบอส':'Boss fight','คัน':'Rod','กำลังมา':'Approaching','ออกเรือ':'Set sail','ปลา':'Fish',
 'ล็อกอิน / สมัครไอดี':'Log in / Sign up','คำใบ้':'Hint','เข้าสู่ระบบ':'Sign in','ปลาแรง':'Strong fish','ปิดเสียง':'Mute','เปิดเสียง':'Sound on','คันเบ็ด':'Rods','คันเบ็ดใหม่':'New rod','กาชาคริสต์มาส':'Christmas Draw','เบ็ดคริสมาส':'Christmas Rod','สมุดคำใบ้ · Mythic Hunt':'Mythic Hunt · Clues','รับได้วันนี้':'Available now','โคมเปิด':'Lamp on','โคมปิด':'Lamp off','ยังไม่ได้รับ':'Not owned','สถิติใหม่':'New record','เชื่อมต่อเพื่อดู ID':'Connect to view ID','ล็อกอินด้วย':'Log in with','เริ่มเกม':'Start','สลิปจำลอง':'Test receipt'
};
Object.assign(words,{'เปิดใหม่':'Unlocked','ปิด':'Off','ชม':'h','พร้อมกันสูงสุด':'Peak online','ผู้เล่นรายวัน':'Daily players','ผู้เล่นใน':'Players in','ผู้เล่นใหม่':'New players','เวลาเล่นเฉลี่ยต่อคน':'Average playtime','กลับมาวันถัดไป':'Next-day return','ปลาที่ตกได้':'Fish caught','ล้มบอสสำเร็จ':'Boss wins','ผู้เล่นวันนี้':'Players today','บัญชีทั้งหมด':'All accounts','ใหม่วันนี้':'New today','เล่นเฉลี่ยต่อคนต่อวัน':'Daily average','ยังไม่มีคนเล่น':'No players yet','ตัวเลขแรกมา':'First data','ไม่มีคนเล่น':'No players','ยังไม่ได้เริ่มเก็บข้อมูล':'Tracking not started','วันถัดไปยังไม่จบ':'Next day incomplete','จึงยังคิดไม่ได้':'Pending','ยังไม่จบ':'In progress','ยังไม่มีข้อมูล':'No data','ยังไม่ได้เริ่มเก็บ':'Not tracked yet','กราฟ':'Chart','วันล่าสุด':'recent days','ถูกต้องแม้จอถูกหมุน':'Works in landscape','กำลังโหลดสถิติ':'Loading stats','ออนไลน์ขณะนี้':'Online now','อัปเดต':'Update','ดูกราฟ':'Chart','ดูตาราง':'Table','เริ่มเก็บ':'Tracking since','มีไอดีหรือเชื่อม':'ID set or linked','บัญชีนับเป็น':'Accounts counted as','หน้านี้ดูได้เฉพาะบัญชีเจ้าของเกม':'Owner only'});
const keys=new Map();
for(const w of Object.keys(words)){
 if(!keys.has(w[0]))keys.set(w[0],[]);
 keys.get(w[0]).push(w);
}
for(const list of keys.values())list.sort((a,b)=>b.length-a.length);
function englishRun(s){
 if(Object.hasOwn(words,s))return words[s];
 const parts=new Map([[s.length,'']]);
 for(let i=s.length-1;i>=0;i--){
  const k=keys.get(s[i])?.find(w=>s.startsWith(w,i)&&parts.has(i+w.length));
  if(k)parts.set(i,(words[k]+' '+parts.get(i+k.length)).trim());
 }
 return parts.get(0)??s;
}
function rods(s){
 return s.replaceAll('เบ็ดคริสมาส','คันคริสต์มาส').replaceAll('สายเบ็ด','สายเอ็น')
  .replaceAll('คันเบ็ด','คัน').replaceAll('ดูเบ็ดคันใหม่','ดูคันใหม่').replaceAll('โยนเบ็ด','เหวี่ยงคัน')
  .replaceAll('เบ็ด','คัน');
}
export const language=()=>lang;
export function translate(s){
 if(typeof s!=='string'||!thai.test(s))return s;
 if(lang==='th')return rods(s);
 if(s.trim()!==s)return s.replace(s.trim(),()=>translate(s.trim()));
 if(s.endsWith(' ›'))return translate(s.slice(0,-2))+' ›';
 if(Object.hasOwn(phrases,s))return phrases[s];
 const quest=s.match(/^ตกปลาใน(.+) (\d+) ตัว$/);
 if(quest)return 'Catch '+quest[2]+' fish in '+translate(quest[1]);
 const record=s.match(/^ตก(.+)ให้หนักกว่าสถิติตัวเอง$/);
 if(record)return 'Beat your weight record for '+translate(record[1]);
 const delivery=s.match(/^ส่ง(.+) (\d+) ตัว$/);
 if(delivery)return 'Deliver '+delivery[2]+' × '+translate(delivery[1]);
 if(/^ตกปลาระดับ (.+) ขึ้นไป (\d+) ตัว$/.test(s))return s.replace(/^ตกปลาระดับ (.+) ขึ้นไป (\d+) ตัว$/, 'Catch $2 fish of $1 rarity or higher');
 if(lore.has(s))return lore.get(s);
 s=s.replaceAll('ปฐมมัจฉา ผู้กลืนดวงดาว',species.stareater);
 for(const label of ['เบาะแส','ค้นพบปลาปริศนา']){
  const prefix=label+': ';
  if(s.startsWith(prefix)&&lore.has(s.slice(prefix.length)))return words[label]+': '+lore.get(s.slice(prefix.length));
 }
 return s.replace(/[ก-๙]+/g,englishRun).replace(/\b(kg|cm|m|h|g)\./g,'$1');
}
const originals=new WeakMap(), attrs=['aria-label','placeholder','title','alt'];
function localize(node,key){
 const get=()=>key?node.getAttribute(key):node.data;
 const now=get();
 let record=originals.get(node);
 const before=record?.[key];
 const source=before?.output===now?before.source:now;
 if(!source||!thai.test(source))return;
 const output=translate(source);
 if(output===now)return;
 if(!record){record={};originals.set(node,record)}
 record[key]={source,output};
 if(key)node.setAttribute(key,output);else node.data=output;
}
function walk(n){
 if(n.nodeType===3){localize(n,'');return}
 if(n.nodeType!==1||n.matches('script,style,textarea,[translate=no],#lg,#names,#anm'))return;
 for(const a of attrs)if(n.hasAttribute(a))localize(n,a);
 for(let c=n.firstChild;c;c=c.nextSibling)walk(c);
}
export function installLanguage(){
 const app=document.getElementById('app'),bar=document.getElementById('languages');
 function apply(){
  document.documentElement.lang=lang;
  bar.firstElementChild.textContent=lang==='en'?'Thai':'ไทย';
  document.title=lang==='en'?'Tidelight Fishing':'Tidelight เกมตกปลา';
  for(const b of bar.children)b.setAttribute('aria-pressed',String(b.dataset.lang===lang));
  walk(app);
 }
 bar.addEventListener('click',e=>{
  const next=e.target.closest('[data-lang]')?.dataset.lang;
  if(!next||lang===next)return;
  lang=next;
  try{localStorage.setItem(pref,lang)}catch{}
  apply();
 });
 apply();
 new MutationObserver(records=>{
  for(const r of records){
   if(!r.target.isConnected||r.target.parentElement?.closest('[translate=no],#lg,#names,#anm,textarea'))continue;
   if(r.type==='attributes')localize(r.target,r.attributeName);
   else if(r.type==='characterData')localize(r.target,'');
   else if(!r.target.matches('[translate=no],#lg,#names,#anm,textarea'))for(const node of r.addedNodes)walk(node);
  }
 }).observe(app,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
}
