// โหลดภาพจาก assets/ : ภาพกลางโหลดครั้งเดียว ส่วนฉากและปลาโหลดทีละโซน (ประหยัดหน่วยความจำมือถือ)
import {baitIcons} from '../data/fair.js';
import { legends } from '../data/legends.js';
import { FISH } from '../data/fish.js'; import { ZONE } from '../data/zones.js';
import { readPix } from './pix.js';
export const px = {}, img = {}, meta = {}, icon = {}; const thumbs = {}, shades = {};
const V = '?v=13'; const loadImg = (k, src) => new Promise((ok, no) => { if (img[k]) return ok(); const i = new Image(); i.onload = () => { img[k] = i; ok(); }; i.onerror = () => no(new Error('โหลดภาพไม่สำเร็จ: ' + src)); i.src = src + (src.includes('?') ? '&'+V.slice(1) : V); });
const loadPix = async k => { if (px[k] || img[k]) return; try { px[k] = await readPix(`assets/${k}.bin${V}`); } catch (e) { await loadImg(k, `assets/${k}.png`); const i = img[k], c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = i.width; c.height = i.height; x.drawImage(i, 0, 0); px[k] = x.getImageData(0, 0, i.width, i.height); } };   // เครื่องเก่าที่คลายไฟล์เองไม่ได้ ใช้วิธีเดิม
const loadJson = async (k, src) => { if (meta[k]) return; const r = await fetch(src + V); if (!r.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ: ' + src); meta[k] = await r.json(); };
const run = async (jobs, step) => { let n = 0; const one = async j => { try { await j(); } catch (e) { await new Promise(r => setTimeout(r, 700)); await j(); } step?.(++n / jobs.length); }; await Promise.all(jobs.map(one)); };
export async function loadAll(step) {
  await Promise.all(['captain','captain-back','keepsakes'].map(k=>loadImg('fair_'+k,'assets/fair/'+k+'.webp')));
  await Promise.all(['icons','squid','catch','rods'].map(k=>loadImg('fair_'+k,'assets/fair/'+k+'.png')));
  const one = 'hunt-ring sky_day sky_dusk sky_night cloud0 cloud1 cloud2 sun moon surface beam glow weed0 weed1 kelp anemone lotuspad av2 merchant rods rods_big boat0 boat1 boat2 boat3 boat4 boat5 boat6 splash ink bubbles spark bang hook lamp meteor icons icons2 port_reef port_sea harbor harbor_front harbor_lights sea thumbs mermaid bolt aurora motes eclipse santa hats backs deck charm spots icons3'.split(' ');
  await run([...one.map(k => () => k === 'av2' ? loadPix(k) : loadImg(k, `assets/${k}.png`)), ...['rods', 'icons', 'icons2', 'thumbs', 'deco'].map(k => () => loadJson(k, `assets/${k}.json`)), () => loadJson('fish', 'assets/fish/fish.json')], step);
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 28; for (const s of ['icons', 'icons2']) meta[s].forEach((n, i) => { x.clearRect(0, 0, 28, 28); x.drawImage(img[s], -28 * i, 0); icon[n] = c.toDataURL(); });
  const plate=document.createElement('canvas'); plate.width=plate.height=48;
  const ink=plate.getContext('2d');
  for(const [key,index] of Object.entries({petal:47,krill:8,marlin:11})) {
    ink.clearRect(0,0,48,48); ink.drawImage(...itemTile(index),0,0,48,48);icon[key]=plate.toDataURL();
  }
  meta.fish.ringkeeper={w:160,h:96,swim:8,bite:4,fight:6,box:[4,2,144,91]};
  // Sprite timing is visual only. Keep the same mouth anchor for all poses.
  const fps={tidebloom:5,volteel:8,frosttitan:3,moonveil:4,wreckking:4};
  await Promise.all(['ringkeeper',...legends.map(l=>l.id)].map(id=>{
    meta.fish[id]={...meta.fish.ringkeeper,swimFps:fps[id]||7.5};
    if(id==='wreckking') meta.fish[id].box=[4,20,144,76];
    return loadImg('f_'+id,'assets/fish/'+id+'.png'+(fps[id]?'?art=2':''));
  }));
  for (const [s, d] of Object.entries(meta.deco)) { const im = img[s === 'ui' ? 'icons3' : s], k = document.createElement('canvas'), y = k.getContext('2d'); k.width = d.w; k.height = d.h; d.ids.forEach((n, i) => { if(s==='ui' && icon[n])return; y.clearRect(0, 0, d.w, d.h); y.drawImage(im, -d.w * i, 0); (s === 'ui' ? icon : deco)[(s === 'ui' ? '' : s + ':') + n] = k.toDataURL(); }); }
}
export const deco = {};                                  // 'hats:santa' -> ภาพของแต่งสำหรับหน้าต่าง
export const loadBoss = id => loadImg('f_' + id, `assets/fish/${id}.png`);
export async function loadPeer(id) { const k = 'f_' + id; if (!img[k]) try { await loadImg(k, `assets/fish/${id}.png`); } catch (e) {} }
let cur = null;
export async function loadZone(id, step) {
  if (cur === id) return; const z = ZONE[id], fs = FISH.filter(f => f.zone === id);
  await run([...fs.map(f => () => loadImg('f_' + f.id, `assets/fish/${f.id}.png`)), () => loadImg(id + '_water', `assets/${id}_water.png`), () => loadImg(id + '_far', `assets/${id}_far.png`), () => loadJson(id + '_ground', `assets/${id}_ground.json`), ...(z.bed * (z.fk || 1) > 900 || z.glow ? [() => loadImg(id + '_glow', `assets/${id}_glow.png`)] : [])], step);
  if (cur) { for (const f of FISH) if (f.zone === cur) delete img['f_' + f.id]; for (const k in img) if (k.startsWith('f_b_')) delete img[k]; for (const s of ['_water', '_far', '_glow']) delete img[cur + s]; } cur = id;
}
const cut = (id, dark) => { const [x, y, w, h] = meta.thumbs[id] ?? meta.fish[id].box, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(meta.thumbs[id] ? img.thumbs : img["f_"+id], x, y, w, h, 0, 0, w, h); if (dark) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0a2730'; q.fillRect(0, 0, w, h); } return { src: c.toDataURL(), w, h }; };
export const thumb = id => thumbs[id] ||= cut(id); export const shade = id => (shades[id] ||= cut(id, true)).src;
export const itemTile=n=>n<36 ? [img.fair_icons,n%6*48,Math.floor(n/6)*48,48,48]
  : [img.fair_rods,(n-36)%4*48,Math.floor((n-36)/4)*48,48,48];
export function rodImg(i) { const [w, h] = meta.rods.big, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img.rods_big, 0, -i * h); return c.toDataURL(); }
