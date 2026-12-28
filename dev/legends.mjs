// Synthetic journal, cast and replay fixtures. No network or player data.
import assert from 'node:assert/strict';
import { fresh,clean,setState } from '../public/js/state.js';
import { legends,blocked,aim,findMap,treats } from '../public/data/legends.js';
import { newFight,stepFight } from '../public/js/fight.js';
import { fightGear,fightRandom } from '../public/js/rules.js';
import { economy } from '../server/economy/verify.js';

const old={...fresh(),hunt:2,coins:900,ruby:31,box:[{id:'coin',s:1}]};
delete old.legends;
const migrated=clean(old);
assert.deepEqual(migrated.legends,{won:[],maps:0,petals:[]});
assert.deepEqual(migrated.box,old.box);
assert.equal(migrated.hunt,2);
assert.equal(migrated.coins,900);
for(const item of ['shrine','chest','relic','chest','chest']) findMap(migrated,'sea',item);
assert.equal(migrated.legends.maps,3);
const ticket='cf5d4000-1111-4444-9888-000000000000';
for(const l of legends) {
  const day={ice:22,deep:7,sea:4}[l.zone]||1,min=l.zone==='deep'?1180:500;
  const save={...migrated,day,min,zones:['pond',l.zone],rod:'cosmos',rods:['bamboo','cosmos'],bait:treats[l.id][0],baits:{[treats[l.id][0]]:1},
    depth:l.depth,gear:{line:8,reel:6,sonar:3,box:3},legends:{maps:3,petals:['layer','spindle','horse'],won:[]}};
  assert(!blocked(l,save,true));
  const wrong={...save,day:11,gear:{...save.gear,sonar:0}};
  assert(blocked(l,wrong,false));
  if(l.zone==='deep') assert(blocked(l,{...save,lamp:true},true));
  if(l.zone==='sea') assert(blocked(l,save,false));
  if(l.zone==='trench') assert(blocked(l,{...save,legends:{...save.legends,maps:2}},true));
  const d=1250;
  const fight=bad=>{
    setState(save);
    const f=newFight(l,1,fightGear(l),d,fightRandom(ticket)),frames=[];
    f.ext=true;
    for(let i=0;i<5000;i++) {
      const c=f.cmd,reel=c?((c.k==='hold')!==bad):f.T<63;
      frames.push([.04,+reel,0]);
      const result=stepFight(f,.04,reel);
      if(result) {
        if(bad) assert.notEqual(result,'land');
        else { assert.equal(result,'land'); assert.equal(f.sealIndex,3); }
        return frames;
      }
    }
    assert.fail('fight did not end');
  };
  const db={save,now:1000000,meta:{},party:[],shared:[],rev:1,ruby:31,goods:[],
    casts:{[ticket]:{zone:[l.zone,l.id,day,min,l.depth].join(':'),age:150}}};
  const signal={at:1,power:aim(l.id,1)??.5,still:3,depth:l.depth,bait:treats[l.id][0]};
  const cast={type:'land',id:l.id,hunt:l.id,d,s:1,ticket,spawnDay:day,spawnMin:min+12,
    hookDay:day,hookMin:min+18,signal,frames:fight(false)};
  const run=(extra={},snapshot=db)=>economy({code:'fixture',request:crypto.randomUUID(),rev:1,
    actions:[{type:'sail',v:l.zone},{...cast,...extra}]},async(fn,args)=>fn==='tl_snapshot'?structuredClone(snapshot):{ok:true,...args});
  const win=await run();
  assert.equal(win.ok,true,l.id+' '+win.why);
  assert.equal(win.p_save.ruby,39);
  assert.deepEqual(win.p_save.legends.won,[l.id]);
  assert.equal(win.p_save.hunt,2);
  assert.equal((await run({frames:fight(true)})).why,'fight');
  assert.equal((await run({signal:{...signal,still:0}})).why,'cast');
  assert.equal((await run({signal:{...signal,bait:'worm'}})).why,'cast');
  assert.equal(win.p_save.baits[signal.bait]||0,0);
  assert.equal((await run({},{...db,save:win.p_save})).why,'cast');
  if(aim(l.id,1)!=null) assert.equal((await run({signal:{...signal,power:0}})).why,'cast');
  console.log('PASS',l.id,'gates, wrong inputs, replay, single trophy');
}
