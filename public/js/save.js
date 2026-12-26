// เซฟ 2 ชั้น: ในเครื่องทันที + คลาวด์
// เว็บสาธารณะใช้ Supabase (บัญชี Guest + รหัสกู้คืน) | ใน claude.ai ใช้ฐานข้อมูลของหน้าเกม
import { S, N, setState, clean, fresh } from './state.js'; import { CLOUD } from '../data/config.js';
const P2 = location.hash === '#p2' ? '.p2' : '', KEY = 'tidelight.save' + P2, ID = 'tidelight.guest' + P2;   // เปิดด้วย #p2 = โปรไฟล์ที่สองในเบราว์เซอร์เดียวกัน (ไว้ทดสอบห้องเพื่อน)
 let busy = false, dirty = false, last = 0, doc = null, onConflict = null; export const watch = f => { onConflict = f; };
export const cloud = { state: 'local', code: null, rev: 0, name: '', admin: false };   // local | wait | ok | err | out (รหัสถูกยกเลิกจากเครื่องอื่น)
const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
export const inClaude = () => !!window.claude?.use;
export function loadLocal() { const j = get(KEY); if (j) { setState(j); return true; } return false; }
const snap = () => N.own ? { ...S, day: N.own.day, min: N.own.min } : S;      // อยู่ในห้องเพื่อน = ใช้เวลาของห้อง แต่เซฟเวลาของตัวเอง
let kept = false, gone = false; const moved = () => { if (gone) return true; if (!kept || session()?.code === cloud.code) return false; location.reload(); return true; }; addEventListener('pageshow', e => { if (e.persisted) moved(); });   // อีกแท็บเปลี่ยนบัญชีไปแล้ว ห้ามเขียนเซฟเก่าทับ
export function save() { if (moved()) return; S.t = Date.now(); dirty = true; put(KEY, snap()); }
export async function rpc(fn, body) { const c = new AbortController(), t = setTimeout(() => c.abort(), 12000); try { const r = await fetch(`${CLOUD.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal }); if (!r.ok) throw new Error('cloud ' + r.status); return await r.json(); } finally { clearTimeout(t); } }
const remember = () => { if (moved()) return; put(ID, { code: cloud.code, rev: cloud.rev, name: cloud.name }); kept = !!session(); };
export const setCode = c => { kept = false; cloud.code = c; remember(); };                                  // เปลี่ยนรหัสของเครื่องนี้ เซฟเดิม
export function adopt(r) {                                                                                // เข้าบัญชีอื่นโดยไม่ต้องโหลดหน้าใหม่ (เต็มจอไม่หลุด)
  kept = false; Object.assign(cloud, { state: 'ok', code: r.code, rev: r.rev | 0, name: r.name || '', admin: false }); remember(); if (r.keep) return save(); setState(r.save || fresh()); if (r.save && r.name) S.name = r.name; if (r.save) put(KEY, S); else { try { localStorage.removeItem(KEY); } catch (e) {} } dirty = false;
}
export let clash = false;                                                                                // มีเซฟจากอีกเครื่องรอให้ผู้เล่นเลือกอยู่
export async function push() { save(); for (let i = 0; i < 60; i++) { await Promise.race([flush(true), new Promise(k => setTimeout(k, 400))]); if (clash) return false; if (!busy && !dirty) return cloud.state === 'ok'; if (!busy && cloud.state !== 'ok') return false; await new Promise(k => setTimeout(k, 150)); } return false; }
export function signOut() { gone = true; try { localStorage.removeItem(ID); localStorage.removeItem(KEY); } catch (e) {} location.reload(); }
export const session = () => get(ID);
export const pretty = c => c ? c.slice(0, 4) + '-' + c.slice(4).match(/.{1,5}/g).join('-') : '';
export async function guest(name) { cloud.state = 'wait'; try { const r = await rpc('tl_guest', { p_name: name || null }); Object.assign(cloud, { state: 'ok', code: r.code, rev: 0, name: r.name, admin: false }); S.name = r.name; remember(); save(); await flush(true); return true; } catch (e) { cloud.state = 'err'; return false; } }
export async function topups() { if (!cloud.code) return 0; let n = 0; try { for (const t of await rpc('tl_topups', { p_code: cloud.code }) || []) if (!S.tu.includes(t.id) && t.rubies > 0) { S.tu.push(t.id); S.ruby += t.rubies; n += t.rubies; } if (n) { save(); flush(true); } } catch (e) {} return n; }   // รูบี้ที่เติมเงินจริง เซิร์ฟเวอร์เป็นคนบันทึก เกมแค่รับยอด
export async function peek(code) { const r = await rpc('tl_load', { p_code: code }); return r && { ...r, save: r.save && clean(r.save) }; }
export async function resume(newer) {                              // เปิดเกมแล้วมีบัญชีเดิมในเครื่อง
  if (inClaude()) return claudeInit(newer); const s = session(); if (!s?.code) return; kept = true; cloud.state = 'wait'; Object.assign(cloud, { code: s.code, rev: s.rev | 0, name: s.name || '' });
  try { const r = await peek(s.code); if (!r) { cloud.state = 'out'; return; } cloud.name = r.name; if (r.rev !== cloud.rev && r.save) { cloud.rev = r.rev; if (r.save.t !== S.t) await newer(r.save); } cloud.rev = r.rev; cloud.state = 'ok'; remember(); if (S.t) { dirty = true; flush(true); } } catch (e) { cloud.state = 'err'; }
}
const sent = new Set(); let again = false; export async function flush(force) {
  if (moved()) return;
  if (busy && force) { again = true; return; } if (busy || !dirty || ['wait', 'out'].includes(cloud.state) || (!force && Date.now() - last < 12000)) return; if (!doc && !cloud.code) return; busy = true; dirty = false; last = Date.now();
  try {
    if (doc) { await doc.set({ json: JSON.stringify(snap()), t: S.t }); cloud.state = 'ok'; }
    else { sent.add(S.t); const r = await rpc('tl_save', { p_code: cloud.code, p_save: snap(), p_rev: cloud.rev, p_name: S.name || null }); if (r.ok) { cloud.rev = r.rev; cloud.state = 'ok'; remember(); } else if (r.why === 'conflict') { cloud.rev = r.rev; remember(); if (r.save && onConflict && !sent.has(r.save.t)) { clash = true; await onConflict(clean(r.save)); clash = false; } dirty = true; } else cloud.state = r.why === 'no_player' ? 'out' : 'err'; }
  } catch (e) { dirty = true; cloud.state = 'err'; } busy = false; if (again) { again = false; if (cloud.state === 'ok') await flush(true); }
}
async function claudeInit(newer) {
  try { const c = window.claude; cloud.state = 'wait'; const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = user && await user.id(); if (!db || !id) { cloud.state = 'local'; return; } const d = db.doc('data/users/' + id + '/save'), s = await d.get(); if (!s.exists && s.metadata?.fromCache) { cloud.state = 'err'; return; }
    if (s.exists) { let o = null; try { o = clean(JSON.parse(s.data().json)); } catch (e) {} if (o && o.t > S.t) await newer(o); } doc = d; cloud.state = 'ok'; if (S.t) { dirty = true; flush(true); } } catch (e) { cloud.state = 'local'; }
}
export const code = () => btoa(unescape(encodeURIComponent(JSON.stringify(snap()))));
export function fromCode(t) { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (![1, 2].includes(o?.v)) throw 0; setState(o); save(); }
