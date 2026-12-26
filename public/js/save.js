// เซฟ 2 ชั้น: ในเครื่องทันที + คลาวด์
// เว็บสาธารณะใช้ Supabase (บัญชี Guest + รหัสกู้คืน) | ใน claude.ai ใช้ฐานข้อมูลของหน้าเกม
import { S, N, setState, clean } from './state.js'; import { CLOUD } from '../data/config.js';
const P2 = location.hash === '#p2' ? '.p2' : '', KEY = 'tidelight.save' + P2, ID = 'tidelight.guest' + P2;   // เปิดด้วย #p2 = โปรไฟล์ที่สองในเบราว์เซอร์เดียวกัน (ไว้ทดสอบห้องเพื่อน)
 let busy = false, dirty = false, last = 0, doc = null, onConflict = null; export const watch = f => { onConflict = f; };
export const cloud = { state: 'local', code: null, rev: 0, name: '', via: 0, admin: false };   // via = เข้าด้วยรหัสกู้คืน | local | wait | ok | err
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
export const inClaude = () => !!window.claude?.use;
export function loadLocal() { const j = get(KEY); if (j) { setState(j); return true; } return false; }
const snap = () => N.own ? { ...S, day: N.own.day, min: N.own.min } : S;      // อยู่ในห้องเพื่อน = ใช้เวลาของห้อง แต่เซฟเวลาของตัวเอง
export function save() { S.t = Date.now(); dirty = true; put(KEY, snap()); }
export async function rpc(fn, body) { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(`${CLOUD.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal }); if (!r.ok) throw new Error('cloud ' + r.status); return await r.json(); } finally { clearTimeout(t); } }
const remember = () => put(ID, { code: cloud.code, rev: cloud.rev, name: cloud.name, via: cloud.via });
export const session = () => get(ID);
export const pretty = c => c ? c.slice(0, 4) + '-' + c.slice(4).match(/.{1,5}/g).join('-') : '';
export async function guest(name) { cloud.state = 'wait'; try { const r = await rpc('tl_guest', { p_name: name || null }); Object.assign(cloud, { state: 'ok', code: r.code, rev: 0, name: r.name, via: 0, admin: false }); S.name = r.name; remember(); save(); await flush(true); return true; } catch (e) { cloud.state = 'err'; return false; } }
export async function topups() { if (!cloud.code) return 0; let n = 0; try { for (const t of await rpc('tl_topups', { p_code: cloud.code }) || []) if (!S.tu.includes(t.id) && t.rubies > 0) { S.tu.push(t.id); S.ruby += t.rubies; n += t.rubies; } if (n) { save(); flush(true); } } catch (e) {} return n; }   // รูบี้ที่เติมเงินจริง เซิร์ฟเวอร์เป็นคนบันทึก เกมแค่รับยอด
export async function peek(code) { const r = await rpc('tl_load', { p_code: code }); return r && { ...r, save: r.save && clean(r.save) }; }
export function adopt(code, r) { Object.assign(cloud, { state: 'ok', code: code.toUpperCase().replace(/[^0-9A-Z]/g, ''), rev: r.rev, name: r.name, via: 1, admin: false }); if (r.save) { setState(r.save); S.name = r.name; } save(); dirty = !r.save; remember(); }
export async function resume(newer) {                              // เปิดเกมแล้วมีบัญชีเดิมในเครื่อง
  if (inClaude()) return claudeInit(newer); const s = session(); if (!s?.code) return; cloud.state = 'wait'; Object.assign(cloud, { code: s.code, rev: s.rev | 0, name: s.name || '', via: s.via | 0 });
  try { const r = await peek(s.code); if (!r) { cloud.state = 'err'; return; } cloud.name = r.name; if (r.rev !== cloud.rev && r.save) { cloud.rev = r.rev; if (r.save.t !== S.t) await newer(r.save); } cloud.rev = r.rev; cloud.state = 'ok'; remember(); if (S.t) { dirty = true; flush(true); } } catch (e) { cloud.state = 'err'; }
}
const sent = new Set(); let again = false; export async function flush(force) {
  if (busy && force) { again = true; return; } if (busy || !dirty || cloud.state === 'wait' || (!force && Date.now() - last < 12000)) return; if (!doc && !cloud.code) return; busy = true; dirty = false; last = Date.now();
  try {
    if (doc) { await doc.set({ json: JSON.stringify(snap()), t: S.t }); cloud.state = 'ok'; }
    else { sent.add(S.t); const r = await rpc('tl_save', { p_code: cloud.code, p_save: snap(), p_rev: cloud.rev, p_name: S.name || null }); if (r.ok) { cloud.rev = r.rev; cloud.state = 'ok'; remember(); } else if (r.why === 'conflict') { cloud.rev = r.rev; remember(); if (r.save && onConflict && !sent.has(r.save.t)) await onConflict(clean(r.save)); dirty = true; } else cloud.state = 'err'; }
  } catch (e) { dirty = true; cloud.state = 'err'; } busy = false; if (again) { again = false; if (cloud.state === 'ok') await flush(true); }
}
export function signOut() { cloud.code = null; cloud.admin = false; cloud.via = 0; cloud.state = 'local'; cloud.rev = 0; try { localStorage.removeItem(ID); } catch (e) {} }
async function claudeInit(newer) {
  try { const c = window.claude; cloud.state = 'wait'; const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = user && await user.id(); if (!db || !id) { cloud.state = 'local'; return; } const d = db.doc('data/users/' + id + '/save'), s = await d.get(); if (!s.exists && s.metadata?.fromCache) { cloud.state = 'err'; return; }
    if (s.exists) { let o = null; try { o = clean(JSON.parse(s.data().json)); } catch (e) {} if (o && o.t > S.t) await newer(o); } doc = d; cloud.state = 'ok'; if (S.t) { dirty = true; flush(true); } } catch (e) { cloud.state = 'local'; }
}
export const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(snap()))));
export function fromCode(t) { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (![1, 2].includes(o?.v)) throw 0; setState(o); save(); }
