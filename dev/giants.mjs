import assert from 'node:assert/strict';
import {FISH,FISH_BY_ID} from '../public/data/fish.js';
import {attraction,mutation,variants,giant} from '../public/data/giants.js';
import {S,activeRod,setState,fresh,clean,price,kg,rollSize,offer,weatherId,hasEvent,season} from '../public/js/state.js';
import {fightRandom,specimen,fightGear} from '../public/js/rules.js';
import {newFight,stepFight} from '../public/js/fight.js';
import {economy} from '../server/economy/verify.js';
const old={...fresh(),min:600,rod:'sun',rods:['bamboo','sun'],st:{caught:15,lost:0,earned:0}};
delete old.aqMu;
setState({...old,rod:'christmasPole',rods:['bamboo','christmasPole']});
assert.equal(activeRod([]).id,'bamboo');
const prizePower=fightGear(FISH[0],1,[8]).power;
setState(old);
assert.equal(activeRod([6]).id,'auroraPole');
assert.equal(activeRod([6,8]).id,'christmasPole');
assert.equal(fightGear(FISH[0],1,[8]).power,prizePower);
assert.equal(activeRod([]).id,'sun');
assert.deepEqual(S.aqMu,{});
assert.equal(attraction('krill',1.99),0);
assert.equal(attraction('marlin',19.99),0);
assert(attraction('marlin',20)>0);
assert.equal(mutation(.011,{},'sun'),'gold');
assert.equal(mutation(.011,{},'bamboo'),undefined);
for(const [id,flag] of Object.entries({bolt:'storm',glow:'night',aurora:'aurora',frost:'winter',gold:'day'})){
 assert.equal(mutation(0,{[flag]:true},'bamboo'),id);
 const b={id:'coin',s:1,mu:id};
 assert.equal(price(b.id,1,{},id),price(b.id,1,{})*variants[id][1]);
 assert.deepEqual(offer(clean({...old,box:[b]}).box),[b]);
}
const f=FISH_BY_ID.sakura;
assert(fightGear({...f,kg:1000}).tough<fightGear({...f,kg:1}).tough);
assert(fightGear(f,1,[8]).power>fightGear(f,1,[6]).power);
assert.deepEqual(fightGear(f,1,[6,8]),fightGear(f,1,[8]));
const rng=fightRandom('b17524de');
const ticket=()=>Array.from({length:8},()=>Math.floor(rng()*65536).toString(16).padStart(4,'0')).join('').replace(/(.{8})(....).(...).(...)(.+)/,'$1-$2-4$3-8$4-$5');
let k,roll;
do {k=ticket();roll=specimen(k,f,[8]);} while(roll.mu!=='gold');
const {s}=roll,d=160,frames=[],fight=newFight(f,s,fightGear(f,s,[8]),d,fightRandom(k));
fight.ext=true;
for(let i=0;i<3600;i++){
 const reel=fight.T<62;
 frames.push([1/60,+reel,0]);
 const result=stepFight(fight,1/60,reel);
 if(result){assert.equal(result,'land');break;}
}
const snap={save:old,rev:1,meta:{},party:[],shared:[],goods:[],ruby:0,now:Date.now(),casts:{[k]:{zone:'pond',age:100,worn:[8]}}};
const run=actions=>economy({code:'fixture',request:crypto.randomUUID(),rev:1,actions},
 async(fn,args)=>fn==='tl_snapshot'?structuredClone(snap):{ok:true,...args});
const v=f.id,act=[{type:'sail',v:'pond'},{type:'land',id:v,ticket:k,d,s,frames,spawnDay:1,spawnMin:600,hookDay:1,hookMin:600,mu:'aurora'},{type:'keep',v}];
const kept=await run(act);
assert.deepEqual(kept.p_save?.box,[{id:v,s,mu:'gold'}]);
assert.equal((await run([act[0],{...act[1],s:2.6}])).why,'cast');
const put={type:'aqput',v,size:s,mu:'gold'};
assert.equal((await run([...act,put])).p_save.aqMu[v],'gold');
assert.equal((await run([...act,{...put,type:'sell',mu:'aurora'}])).why,'missing');
const sold=await run([...act,put,{type:'aqout',v},{...put,type:'sell'}]);
assert.equal(sold.p_save.coins-kept.p_save.coins,price(v,s,undefined,'gold'));
console.log('PASS seeded replay, forged size and mutation, aquarium, sale, gear and bait');
const random=Math.random;Math.random=rng;
for(const kit of [[],[1,2,3,4,8]]){
 let n=0,total=0,before=0,big=0,mut=0;
 setState({...old,rod:'bamboo'});
 for(let i=0;i<1000;i++){
  S.day=1+i%100;S.min=rng()*1440;
  for(const fish of FISH){
   const r=specimen(ticket(),fish,kit);
   if(giant(r.s)){
    const ratio=kg(fish.id,r.s)/kg(fish.id,1.38);
    assert(ratio>=1.998 && ratio<=5.004);big++;
   } else assert(r.s>=.62 && r.s<=1.38);
   if(r.mu)mut++;
   if(r.mu==='bolt')assert.equal(weatherId(fish.zone),'storm');
   if(r.mu==='aurora')assert(hasEvent('aurora',fish.zone));
   if(r.mu==='frost')assert.equal(season().id,'winter');
   if(r.mu==='glow')assert(S.min<300||S.min>=1140);
   before+=price(fish.id,rollSize(fish.zone),{});
   total+=price(fish.id,r.s,{},r.mu);n++;
  }
 }
 console.log({kit,n,big,mut,before,total,change:(100*(total/before-1)).toFixed(2)+'%'});
 assert(big/n>.013 && big/n<.017 && total/before<1.12 && total/before>.95);
}
Math.random=random;
// An overloaded bamboo rod can still land a fish with controlled tension.
setState(fresh());
const carp=FISH_BY_ID.coin;
const gear=fightGear(carp,1.38);
assert(gear.overload>0);
const demo=newFight(carp,1.38,gear,180,fightRandom('b17524de'));
let result;
for(let i=0;i<9000&&!result;i++) result=stepFight(demo,1/60,demo.T<62);
assert.equal(result,'land');
console.log('PASS overweight catch on starter rod');
