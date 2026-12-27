import assert from 'node:assert/strict';
import {ROD,ports,rodAllowed} from '../public/data/rods.js';
import {S,setState,fresh,rodQuestCatch,rodQuestAdvance,weatherId,rodQuestState} from '../public/js/state.js';
import {FISH_BY_ID as fish} from '../public/data/fish.js';
import {fightGear} from '../public/js/rules.js';
import {newFight,stepFight} from '../public/js/fight.js';

assert.deepEqual(ports.map(p=>[p.shop.length,p.secret.length]),[[4,1],[4,2],[3,2]]);
for(const p of ports){
 for(const id of [...p.shop,...p.secret]){
  assert(ROD[id].passive && rodAllowed(id,[p.zone]));
  assert(!rodAllowed(id,[]));
 }
}
setState({...fresh(),rods:['bamboo','storm','abyss'],rod:'storm'});
assert.equal(S.rod,'storm');
assert.deepEqual(S.rods,['bamboo','abyss','storm']);
console.log('PASS island catalogue and legacy inventory');
setState({...fresh(),zones:['pond','reef','sea'],min:600});
const start=id=>{S.rq[id]={i:0,h:0}};
const claim=id=>{
 assert.equal(rodQuestAdvance(id),'rod');
 assert.equal(rodQuestAdvance(id),null);
 assert.equal(S.rods.filter(r=>r===id).length,1);
};
start('lilyfrog');
for(let i=0;i<5;i++)rodQuestCatch('minnow');
assert.equal(rodQuestAdvance('lilyfrog'),'step');
rodQuestCatch('tadpole');claim('lilyfrog');
start('jellyrod');
rodQuestCatch('ray');assert.equal(rodQuestState('jellyrod').have,0);
S.min=1210;rodQuestCatch('ray');setState(S);
rodQuestCatch('ray');assert.equal(rodQuestAdvance('jellyrod'),'step');
rodQuestCatch('ray');claim('jellyrod');
S.rod='jellyrod';assert.equal(fightGear(fish.ray).power,14);
start('lava');S.min=600;S.day=1;
for(let i=0;i<4;i++)rodQuestCatch('flying');
assert.equal(rodQuestAdvance('lava'),'step');
rodQuestCatch('flying');assert(!rodQuestState('lava').ready);
while(S.day<500&&weatherId('sea')!=='storm')S.day++;
assert.equal(weatherId('sea'),'storm');
rodQuestCatch('flying');claim('lava');
S.rod='sailwind';assert.equal(fightGear(fish.flying).power,16*1.55);
console.log('PASS secret rod conditions, repeat claims, storm and glow bonuses');
function load(id,mode,age){
 S.rod=id;
 const gear=fightGear(fish.flying);
 gear.power=10;
 const f=newFight(fish.flying,1,gear,200,()=>.5);
 Object.assign(f,{age,mode,t:1});
 stepFight(f,.01,false);
 return f.load;
}
assert(load('sakura','pull',1)<load('sakura','pull',6));
assert(load('lava','burst',1)<load('bamboo','burst',1));
console.log('PASS opening and burst passives');
