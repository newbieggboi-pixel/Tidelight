import assert from 'node:assert/strict';
import { mythicFx } from '../public/js/mythicFx.js';
import { keeper } from '../public/data/hunt.js';
import { legends } from '../public/data/legends.js';

function sample(s,beat,time=2) {
  let stack=0;
  const ops=[];
  const c={
    save(){stack++}, restore(){stack--}, translate(x,y){assert(Number.isInteger(x+y))},
    fillRect(...args){
      assert(args.every(Number.isInteger));
      assert(args[2]>0 && args[3]>0);
      ops.push([this.fillStyle,...args]);
    }
  };
  const fish=Object.freeze({s,w:216,h:136,al:1,emerge:1});
  mythicFx(c,fish,Object.freeze(beat),201.4,115.6,292.4,122.7,time);
  assert.equal(stack,0);
  return ops;
}
for(const fish of [keeper,...legends]){
  const warm={w:1,w0:1.2,k:'stop',gap:55,ice:0,step:0,real:1};
  const live={...warm,w:-.1,k:'hold',gap:15,ice:.8,step:1,pulse:true};
  const idle=sample(fish,null);
  assert(idle.length);
  assert.notDeepEqual(idle,sample(fish,null,2.7));
  assert.notDeepEqual(sample(fish,warm),sample(fish,live));
  assert.deepEqual(sample(fish,live),sample(fish,live));
  if(fish.id==='moonveil') assert.equal(sample(fish,warm).length,0);
  console.log(fish.id,'OK');
}
