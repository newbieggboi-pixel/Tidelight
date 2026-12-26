// โหลดภาพจาก assets/ : ภาพกลางโหลดครั้งเดียว ส่วนฉากและปลาโหลดทีละโซน (ประหยัดหน่วยความจำมือถือ)
import { FISH } from '../data/fish.js'; import { ZONE } from '../data/zones.js';
export const img = {}, meta = {}, icon = {}; const thumbs = {}, shades = {};
const V = '?v=2'; const loadImg = (k, src) => new Promise((ok, no) => { if (img[k]) return ok(); const i = new Image(); i.onload = () => { img[k] = i; ok(); }; i.onerror = () => no(new Error('โหลดภาพไม่สำเร็จ: ' + src)); i.src = src + V; });
const loadJson = async (k, src) => { if (meta[k]) return; const r = await fetch(src + V); if (!r.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ: ' + src); meta[k] = await r.json(); };
const run = async (jobs, step) => { let n = 0; const one = async j => { try { await j(); } catch (e) { await new Promise(r => setTimeout(r, 700)); await j(); } step?.(++n / jobs.length); }; await Promise.all(jobs.map(one)); };
export async function loadAll(step) {
  const one = 'sky_day sky_dusk sky_night cloud0 cloud1 cloud2 sun moon surface beam glow weed0 weed1 kelp anemone lotuspad angler rods rods_big boat0 boat1 boat2 boat3 boat4 boat5 splash ink bubbles spark bang hook lamp meteor icons icons2 harbor harbor_lights sea thumbs mermaid bolt aurora motes eclipse'.split(' ');
  await run([...one.map(k => () => loadImg(k, `assets/${k}.png`)), ...['rods', 'icons', 'icons2', 'thumbs'].map(k => () => loadJson(k, `assets/${k}.json`)), () => loadJson('fish', 'assets/fish/fish.json')], step);
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 28; for (const s of ['icons', 'icons2']) meta[s].forEach((n, i) => { x.clearRect(0, 0, 28, 28); x.drawImage(img[s], -28 * i, 0); icon[n] = c.toDataURL(); });
}
let cur = null;
export async function loadZone(id, step) {
  if (cur === id) return; const z = ZONE[id], fs = FISH.filter(f => f.zone === id);
  await run([...fs.map(f => () => loadImg('f_' + f.id, `assets/fish/${f.id}.png`)), () => loadImg(id + '_water', `assets/${id}_water.png`), () => loadImg(id + '_far', `assets/${id}_far.png`), () => loadJson(id + '_ground', `assets/${id}_ground.json`), ...(z.bed > 900 ? [() => loadImg(id + '_glow', `assets/${id}_glow.png`)] : [])], step);
  if (cur) { for (const f of FISH) if (f.zone === cur) delete img['f_' + f.id]; for (const s of ['_water', '_far', '_glow']) delete img[cur + s]; } cur = id;
}
const cut = (id, dark) => { const [x, y, w, h] = meta.thumbs[id], c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.drawImage(img.thumbs, x, y, w, h, 0, 0, w, h); if (dark) { q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0a2730'; q.fillRect(0, 0, w, h); } return { src: c.toDataURL(), w, h }; };
export const thumb = id => thumbs[id] ||= cut(id); export const shade = id => (shades[id] ||= cut(id, true)).src;
export function rodImg(i) { const [w, h] = meta.rods.big, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img.rods_big, 0, -i * h); return c.toDataURL(); }
