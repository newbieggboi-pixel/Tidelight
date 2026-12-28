import {trait} from '../../public/data/giants.js';
import {specimen} from '../../public/js/rules.js';
// Keep replay synchronous. state.js has module-local state, which must be reinitialized
// for every request and never shared across an await. No user-supplied save is committed.
import {challenge,fightDistance} from '../../public/data/fair.js';
import {FISH} from '../../public/data/fish.js';
import {byId,byZone,blocked,flowers,budding,targetDepth,aim,findMap} from '../../public/data/legends.js';
import { keeper, bottom } from '../../public/data/hunt.js';
import * as st from '../../public/js/state.js';
import { S, T, N } from '../../public/js/state.js';
import { stock, fightGear, fightRandom, catchBonus } from '../../public/js/rules.js';
import { newFight, stepFight } from '../../public/js/fight.js';
import { FISH_BY_ID, ZN } from '../../public/data/fish.js';
import { ZONE } from '../../public/data/zones.js';
import { rodAllowed, ROD, ROD_QUESTS } from '../../public/data/rods.js';
import { GEAR, BAITS } from '../../public/data/gear.js';
import { BOSS } from '../../public/data/bosses.js';
import { XQ, xmasOpen } from '../../public/data/xmas.js';
import { BOON, BOON_AT, HAPPEN } from '../../public/data/trip.js';
import { merchant, RUBY, RUBY_FISH } from '../../public/data/merchant.js';
import { unit, spotPrize } from '../../public/js/trip.js';

function check(ok, why='invalid') { if (!ok) throw new Error(why); }
function own(obj,k) { return typeof k==='string' && Object.hasOwn(obj,k); }
function charge(cost) {
  check(Number.isSafeInteger(cost) && cost>0 && S.coins>=cost,'coins');
  S.coins-=cost;
}
function earn(n) { S.coins+=n; S.st.earned+=n; }
function bait(id,n) {
  check(own(BAITS,id) && id!=='worm' && Number.isSafeInteger(n) && (S.baits[id]||0)+n>=0);
  S.baits[id]=(S.baits[id]||0)+n;
}
function deliver({source,ref,goods:g}) {
  // Credits were posted at approval. Only physical goods are fulfilled here.
  if (source==='goal') { earn(unit(st.latest())*4); return; }
  if (source==='topup') { S.tu.push(ref); return; }
  S.od.push(g.receipt);
  S.coins+=g.coins||0;
  for (const [id,n] of Object.entries(g.baits||{})) bait(id,n);
  for (const id of g.rods||[]) {
    check(own(ROD,id));
    if (S.rods.includes(id)) S.coins+=Math.round(ROD[id].cost/2);
    else { S.rods.push(id); if (ROD[id].power>ROD[S.rod].power) S.rod=id; }
  }
}
function buy(v,hour,now) {
  const m=merchant(now);
  check(m.on && m.k===hour,'closed');
  check(st.unlocked('merch'),'locked');
  if (S.mb.k!==hour) S.mb={k:hour,b:[]};
  const item=stock(hour).find(q=>q.id===v);
  check(item && !S.mb.b.includes(v) && !st.ownRare(item),'already');
  check(S.ruby>=item.cost,'insufficient');
  S.mb.b.push(v);
  if (item.k==='deco') st.give(v);
  else if (item.k==='rod') { S.rods.push(v); S.rod=v; }
  else if (item.k==='fit') { S.fits.push(v); S.av[9]=v==='void'?9:10; }
  else if (v==='star') { bait('star',12); bait('abyss',8); }
  else if (v==='horn') for (const z of [...S.zones,'xmas']) S.bm[z]=12;
  else if (v==='seal') { check(S.seal<99,'full'); S.seal++; }
  else if (v==='sack') earn(Math.round(ZN[st.latest()][1]*26));
  else if (v==='potion') { const l=st.level(); check(l.l<60,'full'); st.gainXp(l.need-l.have); }
  else check(false);
  return -item.cost;
}
function replay(a,db,used) {
  const raw=db.casts[a.ticket], boss=own(BOSS,a.id), f=boss?BOSS[a.id]:a.id===keeper.id?keeper:byId(a.id)||FISH_BY_ID[a.id];
  let c=raw;
  if(a.contest) {
    check(raw && T.on && raw.zone==='contest:'+T.zone && S.zones.includes(T.zone) && !a.signal && !a.hunt && !boss,'cast');
    const draw=challenge(a.ticket,T.zone,FISH);
    check(f?.id===draw.id && a.s===draw.size && a.d===fightDistance && raw.age>=2,'cast');
    c={...raw,zone:T.zone};
  } else if(f?.legend || a.signal) {
    const l=byZone(T.zone), sig=a.signal;
    const [zone,kind,day,min,issuedDepth]=(raw?.zone||'').split(':');
    check(l && sig && f && a.hunt===f.id && zone===l.zone && kind===f.id && S.zones.includes(l.zone),'cast');
    const depth=targetDepth(l,S), target=aim(l.id,sig.at);
    check(+issuedDepth===depth && sig.depth===depth && st.g('line').depth>=depth && a.d>=depth*ZONE[l.zone].ppm*(ZONE[l.zone].fk || 1)-30 && a.s===1,'cast');
    check(Number.isFinite(sig.at) && Number.isFinite(sig.power) && sig.power>=0 && sig.power<=1 && (target==null || Math.abs(sig.power-target)<=.115),'cast');
    check(Number.isFinite(sig.still) && sig.still>=(l.id==='moonveil'?3:.85) && raw.age>=sig.still,'cast');
    const at={...S,day:+day,min:+min,bait:sig.bait,lamp:false};
    const elapsed=(a.spawnDay-at.day)*1440+a.spawnMin-at.min;
    check(elapsed>=-.1 && elapsed<=raw.age*2.4+4 && !blocked(l,at,T.storm),'cast');
    check(!blocked(l,{...at,day:a.spawnDay,min:a.spawnMin},T.storm),'cast');
    if(budding(l,S)) {
      check(f.id===flowers[sig.bait],'cast');
      if(!st.has('nobait')) bait(sig.bait,-1);
      S.legends.petals.push(f.id);
    } else { check(f===l,'cast'); if(!st.has('nobait')) bait(sig.bait,-1); }
    c={...raw,zone:l.zone};
  } else if(a.hunt || f?.hunt) {
    check(raw && raw.zone==='pond:'+a.hunt && st.g('line').depth>=bottom && a.s===1 && a.d>=500,'cast');
    if(a.hunt==='carrier') {
      check(!S.hunt && f?.id==='coin' && S.baits.dough>0 && st.phase(a.spawnMin)==='day','cast');
      if(!st.has('nobait')) bait('dough',-1);
    } else check(a.hunt==='keeper' && f===keeper && S.hunt===1,'cast');
    c={...raw,zone:'pond'};
  }
  check(c && f && c.zone===f.zone && c.zone===T.zone && !used.includes(a.ticket),'cast');
  check(!boss || st.bossReady(c.zone),'boss');
  check(Number.isFinite(a.s) && a.s>=.3 && a.s<=2.6 && (!boss || a.s===1));
  check(Number.isFinite(a.d) && a.d>=10 && a.d<5000 && Array.isArray(a.frames) && a.frames.length<=30000);
  S.zone=c.zone;
  const time=[S.day,S.min];
  check(Number.isInteger(a.hookDay) && a.hookDay>0 && Number.isFinite(a.hookMin) && a.hookMin>=0 && a.hookMin<1440);
  if(!boss) {
    check(Number.isSafeInteger(a.spawnDay) && a.spawnDay>0 && Number.isFinite(a.spawnMin) && a.spawnMin>=0 && a.spawnMin<1440);
    S.day=a.spawnDay; S.min=a.spawnMin;
    check(st.fishNow(f),'cast');
  }
  const weatherSize=st.weather(f.zone).size||1;
  S.day=a.hookDay; S.min=a.hookMin;
  if(!S.zones.includes(f.zone) && f.zone!=='xmas') {
    check(db.shared.includes(f.zone) && Number.isFinite(a.partyPower) && a.partyPower>=0 && a.partyPower<=140);
    N.power=a.partyPower;
  }
  const worn=a.contest||a.hunt?[]:raw.worn||[];
  let mu;
  if(!boss && !a.hunt && !a.contest && raw.worn) {
    const rolled=specimen(a.ticket,f,worn,weatherSize);
    check(a.s===rolled.s,'cast');
    mu=rolled.mu;
  }
  // Tickets issued before migration 017 have no loadout and used the pre-overload fight.
  const gear=fightGear(f,raw.worn ? a.s : 0,worn);
  [S.day,S.min]=time;
  const fight=newFight(f,a.s,gear,a.d,fightRandom(a.ticket)); fight.ext=true;
  let end, aids=0;
  for (const [dt,flags,taps] of a.frames) {
    check(!end && Number.isFinite(dt) && dt>=0 && dt<=.05 && Number.isInteger(flags) && flags>=0 && flags<=7);
    check(Number.isInteger(taps) && taps>=0 && taps<=fight.taps+5);
    if (flags&4) {
      check(++aids<=db.party.length*(1+Math.floor(fight.age/5)));
      fight.hp=Math.min(1,fight.hp+.22); fight.sta=Math.max(.02,fight.sta-.06);
    }
    fight.taps=taps;
    end=stepFight(fight,dt,!!(flags&1),{light:!!(flags&2)});
  }
  check(end==='land' && c.age+.5>=fight.age,'fight');
  used.push(a.ticket);
  return [f,fight.age,mu,worn];
}

function verify(db,input,cursor) {
  const events=[], used=[], meta=structuredClone(db.meta);
  meta.ranked=[]; meta.landed=[];
  st.setState(db.save||st.fresh());
  S.ruby=db.ruby;
  for(const k of Object.keys(T)) delete T[k];
  Object.assign(T,{on:false,boons:[],st:{}},meta.trip||{});
  Object.assign(N,{on:db.party.length>0,mates:Math.min(3,db.party.length),power:0,own:null,zones:[]});
  const prefs=input.prefs||{};
  const updateLook=()=>{
    const val={...S};
    for (const k of ['av','look','wear','rod','bait','depth','mute','lamp','name','tut','made','seen','t']) {
      if (Object.hasOwn(prefs,k)) val[k]=prefs[k];
    }
    val.made=S.made || val.made;
    val.seen=[...new Set([...S.seen,...(Array.isArray(val.seen)?val.seen:[])])];
    val.tut={...val.tut,...S.tut};
    const cleaned=st.clean(val);
    for (const k of ['av','look','wear','rod','bait','depth','mute','lamp','name','tut','made','seen','t']) S[k]=cleaned[k];
  };
  updateLook();
  function reward(source,delta,details={}) {
    check(Number.isSafeInteger(delta) && S.ruby+delta>=0);
    if (delta) events.push({source,delta,...details});
    S.ruby+=delta;
  }
  check(Array.isArray(input.actions) && input.actions.length<=256);
  for (const [index,a] of input.actions.entries()) {
    cursor.index=index;
    const v=a.v;
    if (Number.isInteger(a.day) && a.day>=S.day && a.day<=S.day+1 && Number.isFinite(a.min) && a.min>=0 && a.min<1440) {
      S.day=a.day; S.min=a.min;
    }
    switch(a.type) {
      case 'sail': {
        check(own(ZONE,v) && (S.zones.includes(v) || db.shared.includes(v) || v==='xmas' && xmasOpen(new Date(db.now))));
        S.zone=v;
        Object.assign(T,{on:true,storm:st.weatherId(v)==='storm',zone:v,boons:[],st:{},n:0,news:0,found:0,need:0,started:db.now,used:[],bet:0});
        break;
      }
      case 'home':
        if (T.on) S.coins+=Math.round(unit(T.zone)*(T.found*1.2+T.news*.5+(T.n>=10?1.5:0)));
        Object.assign(T,{on:false,boons:[],st:{}});
        st.fillQuests(); break;
      case 'merchant':
        reward('merchant',buy(v,a.hour,db.now),{hour:a.hour,item:v}); break;
      case 'bait': bait(v,-1); break;
      case 'seal': check(S.seal>0); S.seal--; break;
      case 'lost': S.st.lost++; if (own(BOSS,v) && st.bossReady(BOSS[v].zone)) st.bossEnd(BOSS[v],false,0); break;
      case 'land': {
        check(T.on);
        const [f,sec,mu,worn]=replay(a,db,used);
        meta.landed.push(a.ticket);
        if(a.contest) meta.ranked.push({ticket:a.ticket,zone:T.zone,fish:f.id,grams:Math.max(1,Math.round(st.kg(f.id,a.s)*1000))});
        if(f.hunt) {
          if(f.legend) S.legends.won.push(f.id); else S.hunt=2;
          reward('hunt:'+f.id,RUBY_FISH.mythic);
          break;
        }
        if(a.hunt==='carrier') S.hunt=1;
        if (f.boss) {
          const r=st.bossEnd(f,true,sec);
          st.gainXp(r.xp*(1+st.mod('xp',worn)/100)*st.mateXp());
          reward('boss:'+f.id,r.first?RUBY.bossFirst:RUBY.boss);
          break;
        }
        const d=S.dex[f.id], p=st.price(f.id,a.s);
        S.dex[f.id]={n:(d?.n||0)+1,s:Math.max(a.s,d?.s||0)};
        S.st.caught++; T.n++;
        if (!d) { earn(Math.round(p*.6)+10); T.news++; }
        if (BOON_AT.includes(T.n)) T.need++;
        if (T.bet>db.now && st.ORDER.indexOf(f.rarity)>=2) { T.bet=0; earn(unit(f.zone)*6); }
        if (st.mod('cash')) earn(Math.max(1,Math.round(p*st.mod('cash')/100)));
        if (st.has('paw')) earn(Math.max(1,Math.round(p*.08)));
        if (st.has('santa') && S.st.caught%5===0) earn(p);
        const bonus=catchBonus(a.ticket,worn);
        if (bonus.gift) earn(p);
        if (f.zone==='xmas') {
          S.xq.c++; if (st.ORDER.indexOf(f.rarity)>=2) S.xq.r++;
          if (st.ORDER.indexOf(f.rarity)>=3) S.xq.e++;
        }
        st.questCatch(f.id,d&&a.s>d.s,!d); st.rodQuestCatch(f.id);
        S.bm[f.zone]=Math.min(12,(S.bm[f.zone]||0)+(st.has('royal')?2:1));
        st.gainXp(st.xpOf(f)*(d?1:1.6)*(1+st.mod('xp',worn)/100)*st.mateXp());
        const n=RUBY_FISH[f.rarity];
        if (n) reward('fish:'+f.id,n+bonus.ruby);
        meta.catch={id:f.id,s:a.s,...trait(mu),twin:bonus.twin};
        break;
      }
      case 'keep': {
        const f=meta.catch; check(f && f.id===v,'catch');
        for(let i=0;i<(f.twin?2:1) && S.box.length<st.g('box').cap;i++) S.box.push({id:f.id,s:f.s,...trait(f.mu)});
        if (st.mateCoin()>1) earn(Math.round(st.price(f.id,f.s)*(st.mateCoin()-1)));
        delete meta.catch; break;
      }
      case 'free': delete meta.catch; break;
      case 'sell': case 'aqput': {
        const j=S.box.findIndex(f=>f.id===v && f.s===a.size && f.mu===a.mu);
        check(j>=0,'missing');
        const [f]=S.box.splice(j,1);
        if (a.type==='sell') earn(st.price(v,f.s,undefined,f.mu));
        else { if (S.aq[v]) S.box.push({id:v,s:S.aq[v],...trait(S.aqMu[v])});
          if(f.mu) S.aqMu[v]=f.mu; else delete S.aqMu[v];
          S.aq[v]=f.s; }
        break;
      }
      case 'aqout': check(own(S.aq,v) && S.box.length<st.g('box').cap);
        S.box.push({id:v,s:S.aq[v],...trait(S.aqMu[v])}); delete S.aqMu[v]; delete S.aq[v]; break;
      case 'aqgift': {
        check(own(ZONE,v)); const r=st.tankGift(v); check(r?.ready);
        S.aqr[v]=(S.aqr[v]||0)+1; earn(r.coins); if(r.deco) st.give(r.deco); break;
      }
      case 'aqinc': earn(st.income()*Math.max(0,st.rounds())); S.aqn=S.st.caught; break;
      case 'up': check(own(GEAR,v) && a.level===S.gear[v] && st.unlocked(v==='sonar'?'sonar':'gear')); charge(GEAR[v].lv[S.gear[v]+1]?.cost); S.gear[v]++; break;
      case 'rbuy': check(st.unlocked('shop') && own(ROD,v) && rodAllowed(v,S.zones) && !ROD[v].event && !S.rods.includes(v)); charge(ROD[v].cost); S.rods.push(v); S.rod=v; break;
      case 'bait5': check(st.unlocked('shop') && own(BAITS,v)); charge(BAITS[v].cost*5); bait(v,5); S.bait=v; break;
      case 'unlock': check(st.unlocked('map') && own(ZONE,v) && !S.zones.includes(v)); charge(ZONE[v].cost); S.zones.push(v); break;
      case 'claim': {
        const q=S.quests[v]; check(Number.isInteger(v) && q && st.questReady(q),'quest');
        if(q.type==='deliver') st.takeSmallest(q.fish,q.need);
        earn(q.coins); if(q.bait[0]!=='worm') bait(...q.bait);
        S.qd++; S.quests.splice(v,1); reward('quest',RUBY.quest); st.fillQuests(); break;
      }
      case 'reroll': check(S.reroll!==S.day); S.reroll=S.day; S.quests=S.quests.filter(st.questReady); st.fillQuests(); break;
      case 'rqgo': check(own(ROD_QUESTS,v) && rodAllowed(v,S.zones,S.rq) && !S.rods.includes(v)); S.rq[v]||={i:0,h:0}; break;
      case 'rqnext': {
        check(own(ROD_QUESTS,v)); const r=st.rodQuestAdvance(v); check(r,'quest');
        if(r==='rod') S.rod=v;
        reward('marin:'+v,r==='rod'?RUBY.marinRod:RUBY.marin); break;
      }
      case 'xqget': {
        const q=XQ.find(x=>x.id===v); check(q && st.xq(q).ready,'quest');
        if(q.k==='give') st.takeSmallest(q.fish,q.need);
        S.xq.d.push(v);
        if(q.rod) { S.rods.push(q.rod); S.rod=q.rod; } else st.give(q.deco);
        reward('santa:'+v,RUBY.santa); break;
      }
      case 'boon':
        check(T.on && T.need>0 && own(BOON,v) && T.boons.filter(k=>k===v).length<BOON[v].max);
        T.need--; T.boons.push(v); break;
      case 'spot': {
        const cast=db.casts[a.ticket];
        check(cast && cast.zone===T.zone && cast.age>=.5 && ['chest','shrine','nest','vortex','relic'].includes(v),'cast');
        check(!used.includes(a.ticket) && T.on && a.index===T.found+1 && T.found<5+T.boons.filter(k=>k==='map').length+T.used.length);
        const prior=meta.lastSpot;
        const same=prior?.ticket===a.ticket;
        check(!prior || cast.started>prior.at || same && prior.index<a.index);
        const count=same?prior.count+1:1;
        check(cast.age+.1>=count*.7);
        meta.lastSpot={at:cast.started,ticket:a.ticket,index:a.index,count};
        T.found++;
        findMap(S,T.zone,v);
        const prize=spotPrize(v,a.ticket,T.found);
        st.gainXp(12*(1+ZN[T.zone][2])*(1+st.mod('xp')/100));
        if(v==='shrine') T.need++;
        if(prize.coins) earn(prize.coins);
        if(prize.bait) bait(prize.bait,4);
        if(prize.relic) st.give(prize.relic);
        break;
      }
      case 'event': {
        check(T.on && HAPPEN.some(e=>e.id===v) && !T.used.includes(v) && db.now-T.started>=69000+T.used.length*94000);
        T.used.push(v); const u=unit(T.zone), i=ZN[T.zone][2];
        if(v==='trader' && a.first) { charge(Math.round(u*1.5)); bait(Object.keys(BAITS).filter(b=>b!=='worm')[Math.min(6,1+i)],12); }
        if(v==='rival' && a.first) T.bet=db.now+120000;
        if(v==='bottle' && !a.first) earn(Math.round(u*2.5));
        if(v==='whalesong') T.st[a.first?'xp':'reel']=a.first?40:18;
        if(v==='squall' && a.first) T.st.tough=-12;
        if(v==='gull') {
          check(S.box.length);
          if (a.drop>=0 && Number.isInteger(a.drop) && a.drop<S.box.length) S.box.splice(a.drop,1);
          else { check(!a.first); earn(u*2); }
          if(a.first) { check(own(BOON,a.boon)); T.boons.push(a.boon); }
        }
        if(v==='net' && a.first) st.gainXp(60*(1+i)*(1+st.mod('xp')/100));
        if(v==='net' && !a.first) {
          check(Array.isArray(a.fish) && a.fish.length<=2);
          for(const f of a.fish) {
            const z=FISH_BY_ID[f.id]; check(z?.zone===T.zone && st.ORDER.indexOf(z.rarity)<2 && Number.isFinite(f.s) && f.s>=.8 && f.s<=1.15 && S.box.length<st.g('box').cap);
            S.box.push({id:f.id,s:f.s});
          }
        }
        break;
      }
      default: check(false);
    }
  }
  delete cursor.index;
  if(Number.isInteger(prefs.day) && prefs.day>=S.day && prefs.day<=S.day+1 && Number.isFinite(prefs.min) && prefs.min>=0 && prefs.min<1440) {
    S.day=prefs.day; S.min=prefs.min;
  }
  for (const d of db.goods) deliver(d);
  meta.trip=T.on?structuredClone(T):null;
  check(Number.isSafeInteger(S.coins) && S.coins>=0 && S.coins<=1e12);
  const save={...db.save,...st.clean(S),ruby:S.ruby};
  // Do not lose legacy keys or silently truncate a balance or a full inventory.
  check(save.coins===S.coins && save.box.length===S.box.length && save.ruby===S.ruby);
  return {p_save:save,p_meta:meta,p_events:events,p_casts:used,p_goods:db.goods.map(({source,ref})=>({source,ref}))};
}

export async function economy(input,call) {
  const {code,rev,request}=input;
  if (typeof code!=='string' || !Number.isSafeInteger(rev) || rev<0 || typeof request!=='string' ||
      !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(request)) return {ok:false,why:'invalid'};
  const args={p_code:code,p_request:request};
  const db=await call('tl_snapshot',args);
  if(!db) return {ok:false,why:'no_player'};
  if(db.previous!=null && db.previous+1===db.rev) return {ok:true,save:db.save,rev:db.rev,ruby:db.ruby,retry:true};
  if(db.previous!=null || db.rev!==rev) return {ok:false,why:'conflict',committed:db.previous!=null};
  let verified;
  const cursor={};
  try { verified=verify(db,input,cursor); }
  catch(e) {
    const known=['invalid','coins','closed','locked','already','insufficient','full','cast','boss','fight','catch','missing','quest'];
    return {ok:false,...cursor,why:known.includes(e.message)?e.message:'invalid'};
  }
  return await call('tl_commit',{...args,p_rev:rev,...verified});
}
