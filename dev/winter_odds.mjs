import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {winterOdds} from '../public/js/winterOdds.js';
const sql=readFileSync(new URL('../server/021_winter_odds.sql',import.meta.url),'utf8');
const winterWeights=JSON.parse(sql.match(/weights constant integer\[\]:=array(\[.*?\])/)[1]);
const rates=owned=>winterOdds({owned,winterWeights});
assert.equal(winterOdds({owned:[]}),null);
assert.deepEqual(rates([9,10]),['15.67%','15.67%','15.67%','15.67%','15.67%','5%','15.67%','1%']);
assert.equal(rates([1])[7],'1.19%');
assert.equal(rates([1])[5],'5.93%');
for(let mask=0;mask<256;mask++){
 const owned=winterWeights.map((_,i)=>i+1).filter(id=>mask&(1<<(id-1)));
 const odds=rates(owned);
 const sum=odds.reduce((s,v)=>s+(parseFloat(v)||0),0);
 assert(Math.abs(sum-(mask===255?0:100))<.05);
 odds.forEach((v,i)=>{
   assert.equal(owned.includes(i+1),v==='ได้รับแล้ว');
   if(owned.includes(i+1))return;
   if(owned.length===7)assert.equal(v,'100%');
   for(const id of owned)assert(parseFloat(v)>parseFloat(rates(owned.filter(n=>n!==id))[i]));
 });
}
console.log('PASS all 256 pools, locked prizes, increasing rates and guaranteed last slot');
