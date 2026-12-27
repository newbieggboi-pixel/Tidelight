// Exercise the real verifier using synthetic snapshots and fight inputs only.
import assert from 'node:assert/strict';
import { economy } from '../server/economy/verify.js';
import { fresh, setState } from '../public/js/state.js';
import { fightGear, fightRandom, stock } from '../public/js/rules.js';
import { newFight, stepFight } from '../public/js/fight.js';
import { FISH_BY_ID } from '../public/data/fish.js';

const save={...fresh(),min:600,rods:['bamboo','sun'],rod:'sun',st:{caught:15,earned:0,lost:0}};
const ticket=crypto.randomUUID(), now=Date.UTC(2026,11,27,3,2);
const snap={save,now,meta:{},party:[],shared:[],casts:{[ticket]:{zone:'pond',age:100}},goods:[],ruby:0,rev:1};
const run=async(actions,db=snap)=>economy({code:'fixture',request:crypto.randomUUID(),rev:1,actions},
  async(fn,args)=>fn==='tl_snapshot'?structuredClone(db):{ok:true,...args});
setState(save);
const m=stock(Math.floor(now/3600000)).at(-1);
assert.equal((await run([{type:'merchant',hour:Math.floor(now/3600000),v:m.id,cost:0}])).why,'insufficient');
const f=FISH_BY_ID.sakura, d=240, frames=[];
const fight=newFight(f,1,fightGear(f),d,fightRandom(ticket)); fight.ext=true;
for(let i=0;i<3600;i++){
  const reel=fight.T<62;
  frames.push([1/60,+reel,0]);
  const result=stepFight(fight,1/60,reel);
  if(result) { assert.equal(result,'land'); break; }
}
const actions=[{type:'sail',v:'pond'},{type:'land',ticket,id:f.id,s:1,d,frames,spawnDay:1,spawnMin:600,hookDay:1,hookMin:600},{type:'keep',v:f.id}];
const spot={type:'spot',v:'chest',ticket,index:1,coins:999999,bait:'star'};
const chest=await run([actions[0],spot]);
assert(chest.ok && chest.p_save.coins>save.coins && chest.p_save.coins<999999);
assert.equal((await run([actions[0],spot,spot])).why,'invalid');
assert.equal((await run([{type:'goal'}],{...snap,party:['peer']})).why,'invalid');
const res=await run(actions);
assert.equal(res.ok,true);
assert.deepEqual(res.p_events,[{source:'fish:sakura',delta:1}]);
assert.deepEqual(res.p_casts,[ticket]);
assert.deepEqual(res.p_save.box,[{id:f.id,s:1}]);
assert.equal((await run([...actions,actions[1]])).why,'cast');
assert.equal((await run(actions,{...snap,casts:{}})).why,'cast');
assert.equal((await run([actions[0],{...actions[1],frames:frames.slice(0,2)}])).why,'fight');
assert.equal((await run([{type:'land',ticket,id:'b_pond',d,s:1,frames}],{...snap,meta:res.p_meta})).why,'boss');
assert.equal((await run([{type:'xqget',v:'x1'}],{...snap,save:{...save,xq:{c:5,d:[]}}})).p_events[0].delta,2);
assert.equal((await run([{type:'rqnext',v:'coralsong'}],{...snap,save:{...save,rq:{coralsong:{i:0,h:6}}}})).p_events[0].delta,2);
console.log('PASS server-only prices, insufficient funds, fight replay, ticket uniqueness, boss lock and quest rewards');
