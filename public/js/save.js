// The journal owns the base revision, pending choice and immutable in-flight request.
// Local saves are previews. Only a server snapshot can supply a wallet or inventory.
import { S, N, SIM, setState, clean, fresh } from './state.js';
import { CLOUD } from '../data/config.js';
const P2=location.hash==='#p2'?'.p2':'', KEY='tidelight.save'+P2, ID='tidelight.guest'+P2;
const get=k=>{ try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const put=(k,v)=>{ try { localStorage.setItem(k,JSON.stringify(v)); return true; } catch { return false; } };
export const cloud={state:'local',code:null,rev:0,name:'',admin:false};
export const session=()=>get(ID);
export let clash=false, trading=false;
let dirty=false, busy=false, last=0, doc=null, gone=false, kept=false, again=false;
let actions=[], flight=null, chooser, changed, notify, epoch=0;
export const watch=(choose,refresh,message)=>{chooser=choose;changed=refresh;notify=message;};
export const inClaude=()=>!!window.claude?.use;
const snap=()=>N.own?{...S,day:N.own.day,min:N.own.min}:S;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function moved() {
  if(gone) return true;
  if(!kept || session()?.code===cloud.code) return false;
  gone=true; location.reload(); return true;
}
addEventListener('pageshow',e=>{if(e.persisted) moved();});
function remember() {
  if(moved() || !cloud.code) return;
  const ok=put(ID,{code:cloud.code,rev:cloud.rev,name:cloud.name,dirty,clash,actions,flight});
  if(!ok) notify?.('พื้นที่เก็บเซฟไม่พอ กรุณาอย่าปิดเกม');
  kept=ok || kept;
}
function backup() {
  const old=get(KEY);
  if(!old) return;
  const copies=get(KEY+'.backup');
  const copy={rev:cloud.rev,at:Date.now(),save:old,actions,flight};
  if(!put(KEY+'.backup',[copy,...(Array.isArray(copies)?copies.slice(0,2):[])])) {
    throw new Error('backup');
  }
}
export function loadLocal() {
  const j=get(KEY);
  if(!j) return false;
  setState({...j,ruby:0}); return true;
}
export function record(type,v,extra={}) {
  if (SIM.on || clash || trading || moved() || inClaude()) return;
  actions.push({type,v,day:S.day,min:S.min,...extra});
  dirty=true;
}
export function save() {
  if(SIM.on || clash || trading || moved() || cloud.state==='wait') return;
  S.t=Date.now(); dirty=true; put(KEY,snap()); remember();
}
async function post(path,body) {
  const c=new AbortController(), t=setTimeout(()=>c.abort(),15000);
  try {
    const r=await fetch(CLOUD.url+path,{method:'POST',headers:{apikey:CLOUD.key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:c.signal});
    if(!r.ok) throw new Error('cloud '+r.status);
    return await r.json();
  } finally { clearTimeout(t); }
}
export const rpc=(fn,body)=>post('/rest/v1/rpc/'+fn,body);
export const setCode=c=>{kept=false; cloud.code=c; remember();};
export const pretty=c=>c?c.slice(0,4)+'-'+c.slice(4).match(/.{1,5}/g).join('-'):'';
function install(r) {
  cloud.rev=r.rev; cloud.name=r.name||cloud.name;
  setState(r.save||fresh());
  S.ruby=r.ruby??0;
  if(r.save && r.name) S.name=r.name;
  put(KEY,S);
}
export function adopt(r) {
  backup(); epoch++; kept=false; clash=dirty=trading=false; flight=null; actions=[];
  Object.assign(cloud,{state:'ok',code:r.code,rev:r.rev,name:r.name||'',admin:false});
  if(r.keep) { S.ruby=0; save(); }
  else install(r);
  remember(); void topups();
}
export function signOut() {
  if(clash || trading) return;
  backup(); gone=true; epoch++;
  try { localStorage.removeItem(ID); localStorage.removeItem(KEY); } catch {}
  location.reload();
}
export async function guest(name) {
  if(clash || trading || cloud.code || cloud.state==='wait') return false;
  cloud.state='wait';
  try {
    const r=await rpc('tl_guest',{p_name:name||null});
    Object.assign(cloud,{state:'ok',code:r.code,rev:0,name:r.name,admin:false});
    S.name=r.name; S.ruby=0; save(); await flush(true);
    return cloud.state==='ok';
  } catch { cloud.state='err'; return false; }
}
export async function topups() {
  if(SIM.on || !cloud.code || clash || trading || cloud.state==='wait') return 0;
  const generation=epoch, me=cloud.code, rev=cloud.rev;
  try {
    const w=await rpc('tl_wallet',{p_code:me});
    if(!w || rev!==cloud.rev || me!==cloud.code || generation!==epoch || clash || trading || moved()) return 0;
    const delta=w.ruby-S.ruby;
    S.ruby=w.ruby;
    if(w.pending) { save(); await flush(true); }
    return Math.max(0,delta);
  } catch { return 0; }
}
export async function peek(code) {
  const r=await rpc('tl_load',{p_code:code});
  return r && {...r,save:r.save && clean(r.save)};
}
function prefs() {
  const s=snap();
  return structuredClone(Object.fromEntries(['name','t','av','look','rod','wear','bait','depth','lamp','mute','made','tut','seen','min','day'].map(k=>[k,s[k]])));
}
async function resolve(remote,committed=false) {
  if(committed && flight) { actions.splice(0,flight.actions.length); flight=null; }
  clash=true; remember();
  if(!remote) remote=await peek(cloud.code);
  if(!remote) {cloud.state='out'; return;}
  const generation=epoch;
  const useCloud=await chooser(remote.save||fresh());
  if(generation!==epoch || moved()) return;
  let latest;
  while(!latest) {
    try { latest=await peek(cloud.code); break; }
    catch { notify?.('รอการเชื่อมต่อเพื่อตรวจเซฟล่าสุด'); await sleep(3000); }
    if(moved() || generation!==epoch) return;
  }
  if(!latest) {cloud.state='out'; return;}
  if(latest.rev!==remote.rev) return resolve(latest,committed);
  backup();
  const local=prefs();

  flight=null;
  install(latest);
  // A local choice can replay pending validated actions, never a stale currency snapshot.
  if(useCloud) actions=[];
  else setState({...S,...local,ruby:latest.ruby});
  dirty=!useCloud; clash=false; cloud.state='ok';
  put(KEY,S); remember(); changed?.();
  if(dirty) { again=true; if(!busy) await flush(true); }
}
export async function resume(newer) {
  if(inClaude()) return claudeInit(newer);
  const s=session(); if(!s?.code) return;
  kept=true; Object.assign(cloud,{state:'wait',code:s.code,rev:s.rev,name:s.name||''});
  clash=!!s.clash; dirty=!!s.dirty;
  actions=Array.isArray(s.actions)?s.actions:[]; flight=s.flight||null;
  try {
    const r=await peek(s.code);
    if(!r) {cloud.state='out';return;}
    if(moved()) return;
    S.ruby=r.ruby;
    if(clash || (!flight && dirty && r.rev!==s.rev)) return await resolve(r);
    cloud.state='ok';
    if(flight || dirty) { await flush(true); return; }
    if(r.save) { backup(); install(r); }
    else { cloud.rev=r.rev; cloud.name=r.name; }
    remember();
  } catch { cloud.state='err'; }
}
// Preserve the original request UUID if the connection failed after commit.
export async function reconnect() {
  if(SIM.on || inClaude() || busy || trading || moved() || cloud.state!=='err') return;
  if(!cloud.code) {
    if(S.made && !session()?.code) await guest(S.name);
    return;
  }
  if(clash || (!dirty && !flight)) await resume(chooser);
  else await flush(true);
}
export async function push() {
  if(SIM.on) return false;
  if(clash || trading || cloud.state==='wait') return false;
  save();
  for(let i=0;i<60;i++) {
    await Promise.race([flush(true),sleep(400)]);
    if(clash || trading) return false;
    if(!busy && !dirty && !flight) return cloud.state==='ok';
    if(!busy && cloud.state!=='ok') return false;
    await sleep(150);
  }
  return false;
}
export async function flush(force=false) {
  if(SIM.on || clash || trading || moved() || ['wait','out'].includes(cloud.state)) return;
  if(busy) { if(force) again=true; return; }
  if((!dirty && !flight) || (!doc && !cloud.code) || (!force && Date.now()-last<12000)) return;
  busy=true; last=Date.now(); const generation=epoch;
  try {
    if(doc) { await doc.set({json:JSON.stringify(snap()),t:S.t}); dirty=false; cloud.state='ok'; return; }
    const retryWithChanges=!!flight && dirty;
    if(!flight) {
      flight={request:crypto.randomUUID(),rev:cloud.rev,prefs:prefs(),actions:structuredClone(actions.slice(0,256))};
      dirty=actions.length>flight.actions.length;
      remember();
    }
    const r=await post('/functions/v1/economy',{code:cloud.code,...flight});
    if(generation!==epoch || moved()) return;
    if(r.why==='conflict') return await resolve(null,r.committed);
    if(r.why==='no_player') { cloud.state='out'; return; }
    if(!r.ok) {
      if(r.why==='server') throw new Error('server');
      // Validation is all-or-nothing. Retain the other actions, even if queued mid-request.
      backup();
      if(!Number.isInteger(r.index) || r.index<0 || r.index>=flight.actions.length) {
        notify?.('ตรวจเซฟไม่สำเร็จ เก็บรายการรอส่งไว้แล้ว');
        throw new Error('validation');
      }
      actions.splice(r.index,1);
      flight=null; dirty=true; again=true; cloud.state='ok'; remember();
      notify?.('รายการไม่ผ่านการตรวจ เก็บสำเนาแล้ว กำลังส่งรายการอื่นอีกครั้ง');
      return;
    }
    const landed=flight.actions.filter(a=>a.type==='land').map(a=>a.ticket);
    if(landed.length) rpc('tl_candy',{p_code:cloud.code,p_casts:landed}).then(amount=>{
      if(amount>0 && generation===epoch && !moved())notify?.('ได้แคนดี้คริสต์มาส +'+amount+' 🍬');
    }).catch(()=>{});
    const n=flight.actions.length;
    actions.splice(0,n); flight=null;
    cloud.rev=r.rev; cloud.state='ok'; S.ruby=r.ruby;
    if(!actions.length) {
      const view=dirty?prefs():{};
      const clock={day:S.day,min:S.min,zone:S.zone};
      setState({...r.save,...view,...clock,ruby:r.ruby});
      cloud.name=S.name;
      if(retryWithChanges) again=true;
    } else { dirty=true; again=true; }
    put(KEY,snap()); remember();
  } catch { cloud.state='err'; remember(); }
  finally {
    busy=false;
    if(again) { again=false; if(cloud.state==='ok' && !clash) await flush(true); }
  }
}
export async function purchase(id,hour) {
  if(!cloud.code || clash || trading || !await push()) return false;
  record('merchant',id,{hour}); save();
  return await push() && S.mb.k===hour && S.mb.b.includes(id);
}
export async function beginTrade() {
  if(!await push() || busy || clash || dirty || trading) return false;
  backup(); trading=true; return true;
}
export async function finishTrade(done) {
  if(done) {
    const r=await peek(cloud.code);
    if(!r || moved()) throw new Error('trade');
    backup(); install(r); remember();
  }
  trading=false;
}
async function claudeInit(newer) {
  try { const c = window.claude; cloud.state = 'wait'; const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = user && await user.id(); if (!db || !id) { cloud.state = 'local'; return; } const d = db.doc('data/users/' + id + '/save'), s = await d.get(); if (!s.exists && s.metadata?.fromCache) { cloud.state = 'err'; return; }
    if (s.exists) { let o = null; try { o = clean(JSON.parse(s.data().json)); } catch (e) {} if (o && o.t > S.t) await newer(o); } doc = d; cloud.state = 'ok'; if (S.t) { dirty = true; flush(true); } } catch (e) { cloud.state = 'local'; }
}
export const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(snap()))));
export function fromCode(t) {
  if(clash || trading) throw new Error('busy');
  const o=JSON.parse(decodeURIComponent(escape(atob(t.trim()))));
  if(![1,2].includes(o?.v)) throw new Error('format');
  backup();
  const local=clean(o);
  setState(cloud.code?{...S,av:local.av,look:local.look,name:local.name,mute:local.mute}:{...local,ruby:0});
  save();
}
