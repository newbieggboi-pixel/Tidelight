// ตรวจแพ็กโดยไม่ต้องเปิดเบราว์เซอร์: node dev/check.mjs [--deploy]
// ดูว่า import ครบ ภาพครบตามข้อมูลเกม ข้อมูลอ้างถึงของที่มีจริง ไม่มีความลับหลุด | --deploy = เพิ่มการตรวจคีย์ใน config.js ก่อนขึ้นเว็บ
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), P = path.join(ROOT, 'public'), bad = []; let n = 0; const ok = (c, m) => { n++; if (!c) bad.push(m); }, has = f => fs.existsSync(path.join(P, f)), rd = f => fs.readFileSync(path.join(P, f), 'utf8'), png = f => { const b = fs.readFileSync(path.join(P, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
for (const d of ['js', 'data']) for (const f of fs.readdirSync(path.join(P, d))) { const s = rd(`${d}/${f}`); for (const m of s.matchAll(/(?:from|import)\s*\(?\s*'(\.{1,2}\/[^']+)'/g)) ok(fs.existsSync(path.join(P, d, m[1].split('?')[0])), `${d}/${f} อ้างไฟล์ที่ไม่มี ${m[1]}`); }
const D = async f => import(pathToFileURL(path.join(P, 'data', f + '.js'))), [{ FISH, FISH_BY_ID, RARITY }, { ALLZ, ZONE }, { BOSSES }, { RODS, ROD, ROD_QUESTS }, { GEAR, BAITS }, { DECO, DECO_BY, SLOTS }, { RARE }, { EV, SEASONS, WEATHER }, { AV_N, CAST, HAIR2, HAT, ACC, GLASS, TOP, BOT, FULL, BAG }] = await Promise.all(['fish', 'zones', 'bosses', 'rods', 'gear', 'deco', 'merchant', 'events', 'style'].map(D));
const {baitIcons,eligible,islands}=await D('fair');
for(const [,,,zone] of islands)ok(FISH.some(f=>eligible(f)&&f.zone===zone),'empty island '+zone);
for(const name of ['captain','captain-back','pier','keepsakes'])ok(has('assets/fair/'+name+'.webp'),'winter art '+name);
ok(png('assets/fair/icons.png').join()==='288,288','festival icons');
for(const [name,size] of Object.entries({night:'640,360',rods:'192,144',squid:'288,192',catch:'288,192',events:'480,160',shadow:'640,96'}))
  ok(png('assets/fair/'+name+'.png').join()===size,'festival '+name);
const {keeper}=await D('hunt');
const {legends,flowers}=await D('legends');
ok(new Set([keeper,...legends].map(l=>l.zone)).size===6,'one hunt per permanent zone');
for(const l of legends) {
  ok(!FISH_BY_ID[l.id] && l.depth<=ZONE[l.zone].tiers.at(-1).to,l.id+' outside common pool');
  ok(png('assets/fish/'+l.id+'.png').join()==='1280,288',l.id+' animation');
}
for(const [bait,id] of Object.entries(flowers)) ok(BAITS[bait] && FISH_BY_ID[id]?.zone==='reef',id+' petal');
ok(!FISH_BY_ID[keeper.id] && keeper.rarity==='mythic','guardian must stay outside random pools');
ok(png('assets/fish/ringkeeper.png').join() === '1280,288','guardian sprite sheet');
ok(png('assets/hunt-ring.png').join() === '24,24','ring icon');
const J = f => JSON.parse(rd('assets/' + f)), fj = J('fish/fish.json'), th = J('thumbs.json'), dj = J('deco.json'), rj = J('rods.json'), ic = [...J('icons.json'), ...J('icons2.json'), ...dj.ui.ids];
for (const k of /const one = '([^']+)'/.exec(rd('js/assets.js'))[1].split(' ')) ok(has(`assets/${k}.png`), 'ไม่มีภาพ ' + k); ok(has('assets/av2.bin'), 'ไม่มี av2.bin');
for (const f of [...FISH, ...BOSSES]) { const m = fj[f.id], file = `assets/fish/${f.id}.png`; ok(m && has(file), 'ไม่มีภาพปลา ' + f.id); if (!m || !has(file)) continue; const [w, h] = png(file); ok(w >= m.w * Math.max(m.swim, m.bite, m.fight) && h >= m.h * 3, `ขนาดแผ่นภาพไม่ตรง ${f.id} ${w}x${h}`); ok(th[f.id], 'ไม่มีภาพย่อ ' + f.id); }
for (const f of FISH) { ok(ZONE[f.zone] && RARITY[f.rarity] && f.tier in [0, 1, 2], 'ข้อมูลปลาผิด ' + f.id); for (const b in f.bait) ok(BAITS[b], `${f.id} ชอบเหยื่อที่ไม่มี ${b}`); if (f.event) ok(EV[f.event], f.id + ' event'); if (f.weather) ok(WEATHER[f.weather], f.id + ' weather'); if (f.season) ok(SEASONS.some(s => s.id === f.season), f.id + ' season'); } ok(new Set(FISH.map(f => f.id)).size === FISH.length, 'รหัสปลาซ้ำ');
for (const z of ALLZ) { for (const e of ['_water.png', '_far.png', '_ground.json']) ok(has(`assets/${z.id}${e}`), `ไม่มีฉาก ${z.id}${e}`); ok(J(z.id + '_ground.json').length === z.w, 'พื้นโซนกว้างไม่ตรง ' + z.id); if (z.bed * (z.fk || 1) > 900 || z.glow) ok(has(`assets/${z.id}_glow.png`), 'ไม่มีแสงโซน ' + z.id); ok(has(`assets/${z.boat}.png`), 'ไม่มีเรือ ' + z.boat); }
for (const b of BOSSES) { ok(DECO_BY[b.deco] && ZONE[b.zone], 'บอสอ้างของที่ไม่มี ' + b.id); b.weak.forEach(r => ok(ROD[r], `${b.id} แพ้เบ็ดที่ไม่มี ${r}`)); } ok(RODS.filter(r => !r.item).map(r => r.id).join() === rj.ids.join(), 'ลำดับเบ็ดไม่ตรงแถวภาพ rods.png');
for (const k in ROD_QUESTS) for (const q of ROD_QUESTS[k]) if (q.id) ok(FISH_BY_ID[q.id], `เควส ${k} อ้างปลาที่ไม่มี ${q.id}`); for (const d of DECO) ok(dj[SLOTS[d.slot].sheet].ids.includes(d.id), 'ไม่มีภาพของแต่ง ' + d.id); for (const r of RARE) if (r.k === 'deco') ok(DECO_BY[r.id], 'พ่อค้าขายของที่ไม่มี ' + r.id); for (const g in GEAR) ok(ic.includes(GEAR[g].icon), 'ไอคอน ' + g); for (const b in BAITS) ok(Number.isInteger(baitIcons[b]) && baitIcons[b]>=0 && baitIcons[b]<48, 'ไอคอนเหยื่อ ' + b);
{ const [w, h] = png('assets/av2.png'), cells = w / 48 * h / 52; ok(cells >= 98 && HAIR2.length === 25 && HAT.length === 10 && ACC.length === 9 && GLASS.length === 9 && TOP.length === 16 && BOT.length === 16 && FULL.length === 11 && BAG.length === 9, 'จำนวนชิ้นตัวละครไม่ตรงแผ่นภาพ av2'); ok(CAST.every(c => c.l.length === 16 && c.l.every((v, i) => v >= 0 && v < AV_N[i])), 'ตัวอย่างตัวละครผิดช่อง'); }
// ความลับ: คีย์ลับของ Supabase, JWT, Token ของบอท, รหัสกู้คืน, กุญแจส่วนตัว
const RE = [/sb_secret_[A-Za-z0-9_-]{8,}/, /eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}/, /\b\d{8,10}:[A-Za-z0-9_-]{34,}/, /\bTIDE(?!-?X)[0-9A-HJKMNP-TV-Z]{20}\b/, /TIDE-(?!X)[0-9A-Z]{5}-[0-9A-Z]{5}-[0-9A-Z]{5}-[0-9A-Z]{5}/, /-----BEGIN [A-Z ]*PRIVATE KEY/, /\bgh[pousr]_[A-Za-z0-9]{30,}/, /\brnd_[A-Za-z0-9]{20,}/], skip = new Set(['.git', 'node_modules', '.work', '__pycache__']);
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (skip.has(e.name)) continue; const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else if (!/\.(png|bin|pkl)$/.test(e.name)) { const s = fs.readFileSync(f, 'utf8'); RE.forEach(r => ok(!r.test(s), `พบสิ่งที่ดูเป็นความลับใน ${path.relative(ROOT, f)}`)); if (e.name.startsWith('.env') && e.name !== '.env.example') bad.push('มีไฟล์ ' + e.name); } } })(ROOT);
const cfg = rd('data/config.js'), key = /key: '([^']*)'/.exec(cfg)?.[1] || ''; if (process.argv.includes('--deploy')) ok(/^sb_publishable_/.test(key), 'config.js ยังไม่มี publishable key ห้ามขึ้นเว็บ (เซฟคลาวด์ ล็อกอิน ห้องเพื่อน และร้านจะใช้ไม่ได้ทั้งหมด)');
console.log(`ตรวจ ${n} จุด ปลา ${FISH.length} บอส ${BOSSES.length} เบ็ด ${RODS.length} ของแต่ง ${DECO.length} โซน ${ALLZ.length}`); if (bad.length) { bad.forEach(b => console.log('*** ' + b)); process.exit(1); } console.log(/^sb_publishable_/.test(key) ? 'ผ่านทั้งหมด' : 'ผ่านทั้งหมด (config.js ไม่มีคีย์ ดู HANDOVER.md หัวข้อ 4)');
