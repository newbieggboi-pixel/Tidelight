import assert from 'node:assert/strict';
import {readdirSync} from 'node:fs';
import {FISH} from '../public/data/fish.js';
import {species} from '../public/js/english.js';
const th=await import('../public/js/locale.js?thai');
assert.equal(th.translate('เบ็ดคริสมาส'),'คันคริสต์มาส');
assert.equal(th.translate('เบ็ดแสงเหนือ'),'คันแสงเหนือ');
globalThis.localStorage={getItem:k=>k==='tidelight.locale'?'en':null};
const {translate}=await import('../public/js/locale.js?english');
function check(s){
 if(typeof s==='string')assert.doesNotMatch(translate(s),/[ก-๙]|undefined|NaN/,s);
 else if(s&&typeof s==='object')Object.values(s).forEach(check);
}
for(const file of readdirSync(new URL('../public/data/',import.meta.url))){
 if(file.endsWith('.js')&&file!=='config.js')check(await import('../public/data/'+file));
}
for(const f of FISH){
 assert.equal(translate(f.name),species[f.id]);
 for(const t of ['ค้นพบปลาปริศนา: '+f.clue+' ›','เบาะแส: '+f.clue,'ตก'+f.name+'ให้หนักกว่าสถิติตัวเอง ›','ส่ง'+f.name+' 3 ตัว ›'])check(t);
}
assert.equal(translate('ตกปลาในบึงริมหมู่บ้าน 3 ตัว'),'Catch 3 fish in Village Pond');
console.log('PASS catalog, Thai rod names and English quest text for',FISH.length,'fish');
