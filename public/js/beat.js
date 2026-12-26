// บอกเซิร์ฟเวอร์ทุก 30 วินาทีว่ายังเล่นอยู่ เฉพาะตอนเปิดหน้าจอเกมจริง ส่งยอดปลา/บอสสะสมของแท็บนี้ไปด้วย (ส่งซ้ำได้ ไม่ถูกนับซ้ำ)
import { cloud, inClaude } from './save.js'; import { CLOUD } from '../data/config.js';
const EVERY = 30000, id = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => (b % 36).toString(36)).join('');
let on = 0, who = null, tab = id(), f = 0, b = 0, af = 0, ab = 0, okAt = 0, busy = false;
export const caught = () => { f++; }, boss = () => { b++; };
export function start() { if (on || inClaude()) return; on = setInterval(beat, EVERY); document.addEventListener('visibilitychange', () => beat(document.hidden)); beat(); }
export async function beat(bye) {
  if (!on || busy && !bye || !cloud.code || document.hidden && bye !== true) return;
  if (who && who !== cloud.code) { tab = id(); f = b = af = ab = 0; } who = cloud.code;                              // เปลี่ยนบัญชี = เริ่มนับใหม่ ไม่ยกยอดข้ามบัญชี
  if (okAt && Date.now() - okAt > 36e5) { tab = id(); f -= af; b -= ab; af = ab = okAt = 0; }                         // ห่างเกินชั่วโมง ส่งเฉพาะยอดที่ยังไม่เคยส่ง
  busy = true; const F = f, B = b, me = who, my = tab;
  try {
    const r = await fetch(CLOUD.url + '/rest/v1/rpc/tl_beat', { method: 'POST', keepalive: true, signal: AbortSignal.timeout?.(12000), headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: me, p_tab: my, p_fish: F, p_boss: B, p_login: !!cloud.via }) });
    if (r.ok) { const v = await r.json(); if (me === who && my === tab) { okAt = Date.now(); af = F; ab = B; cloud.admin = v === true; } }
  } catch (e) {} busy = false;
}
