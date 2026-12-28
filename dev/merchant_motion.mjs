import assert from 'node:assert/strict';
import {merchantMotion} from '../public/js/merchantMotion.js';

for (const town of ['pond','reef','sea']) {
  let prev;
  for (let i=0;i<=390;i++) {
    const t=i/60;
    const m=merchantMotion(town,t,t,100);
    const back=merchantMotion(town,t,100,t);
    assert.ok(town==='reef'? m.boat>=624 : m.boat<=351);
    if (t<=2.75) assert.equal(m.y,m.deck);
    if (prev) assert.ok(Math.hypot(m.x-prev.x,m.y-prev.y)<=6);
    if (t>=5.58) assert.equal(m.lift,0);
    if(t>=6.35) assert.equal(m.setup,1);
    for (const key of ['boat','x','y','setup','lift']) assert.equal(back[key],m[key]);
    if (m.frame===1||m.frame===2) {
      assert.notEqual(m.flip,back.flip);
      assert.equal((m.frame===1)!==m.flip,town==='reef');
    }
    prev=m;
  }
}
console.log('PASS 3 ports, arrival and departure at 60 fps');
