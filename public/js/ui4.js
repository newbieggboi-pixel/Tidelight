// บัญชีในเกม (แนวนอน สองช่อง): ตั้งไอดี ล็อกอิน เชื่อม Google เปลี่ยนรหัส | การตรวจทั้งหมดอยู่ที่เซิร์ฟเวอร์
import { S } from './state.js'; import { frame, toast, redraw, close, open, $, fmtN, view as cur } from './ui.js'; import { cloud, rpc, adopt, push, setCode, signOut, pretty, clash } from './save.js'; import { CLOUD } from '../data/config.js';
let go = {}; export const bind4 = o => { go = o; };
const WHY = { bad_id: 'ไอดีใช้ได้เฉพาะ a–z ตัวเลข และ _ ยาว 4–16 ตัว', bad_pass: 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัว และไม่เหมือนไอดี', taken: 'มีคนใช้ไอดีนี้แล้ว ลองชื่ออื่น', wrong: 'ไอดีหรือรหัสผ่านไม่ถูกต้อง', too_many: 'ลองหลายครั้งเกินไป รอ 15 นาทีแล้วลองใหม่', no_player: 'บัญชีในเครื่องนี้ออกจากระบบแล้ว ล็อกอินใหม่อีกครั้ง', has_id: 'บัญชีนี้มีไอดีอยู่แล้ว', has_google: 'บัญชีนี้เชื่อมกับ Google อีกบัญชีไว้แล้ว', bad_token: 'Google ยืนยันตัวตนไม่สำเร็จ ลองใหม่อีกครั้ง', clash: 'มีเซฟใหม่กว่าจากอีกเครื่อง ปิดหน้านี้แล้วเลือกเซฟที่จะใช้ก่อน', unsent: 'เซฟล่าสุดยังไม่ขึ้นคลาวด์ ตรวจอินเทอร์เน็ตแล้วลองใหม่', net: 'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่' };
let A, tab = 'in', msg = '', bad = false, cf = null, busy = false, shown = false, gs = 0;
const say = (t, b) => { msg = t || ''; bad = !!b; const m = $('am'); if (m) { m.textContent = msg; m.className = bad ? 'bad' : ''; } }, fail = w => say(WHY[w] || WHY.net, true), mode = b => { busy = b; $('modal').querySelectorAll('.acf button').forEach(e => { e.disabled = b; }); };
const run = async f => { if (busy) return; mode(true); say(''); try { await f(); } catch (e) { fail('net'); } mode(false); };
const ask = (t, m, yes, code) => new Promise(ok => { cf = { t, m, yes, code, ok }; redraw(); }), done = v => { const c = cf; cf = null; redraw(); mode(busy); c?.ok(v); };
const pw = (id, ac, ph) => `<div class="pw"><input id="${id}" type="password" autocomplete="${ac}" placeholder="${ph}" aria-label="รหัสผ่าน"><button type="button" data-a="aeye" data-v="${id}">แสดง</button></div>`, idf = (ac, ph) => `<input id="aid" name="username" autocomplete="${ac}" autocapitalize="none" spellcheck="false" maxlength="16" placeholder="${ph}" aria-label="ไอดี">`;
const FORM = {
  make: () => `<p>${A ? 'เซฟเดิมอยู่ครบ แค่เพิ่มไอดีไว้ล็อกอินจากเครื่องอื่น' : 'ไม่ต้องใช้อีเมล เชื่อม Google ทีหลังได้'}</p><form data-f="make"><div class="f2"><label>ไอดี${idf('username', 'a–z ตัวเลข หรือ _')}</label><label>รหัสผ่าน${pw('apw', 'new-password', 'อย่างน้อย 8 ตัว')}</label></div><button class="btn gd">สร้างไอดี</button></form>`,
  in: () => `<p>${A ? 'เข้าบัญชีอื่น เซฟของบัญชีนี้จะเก็บไว้บนคลาวด์' : 'ใช้ไอดีที่ตั้งไว้ จะได้เซฟเดิมกลับมา'}</p><form data-f="login"><div class="f2"><label>ไอดี${idf('username', '')}</label><label>รหัสผ่าน${pw('apw', 'current-password', '')}</label></div><div class="f2 e"><button class="btn gd">ล็อกอิน</button>${A ? '<button type="button" class="btn b2" data-a="at" data-v="rc">ใช้รหัสกู้คืนแทน</button>' : ''}</div></form>`,
  rc: () => `<p>รหัสที่ขึ้นต้นด้วย TIDE จากเครื่องเดิม</p><form data-f="code"><label>รหัสกู้คืน<input id="acd" type="password" autocomplete="off" spellcheck="false"></label><button class="btn gd">เข้าเล่น</button></form>`,
  pass: () => `<p>เครื่องอื่นที่ล็อกอินอยู่จะหลุดทั้งหมด</p><form data-f="pass"><label>รหัสผ่านใหม่${pw('apw', 'new-password', 'อย่างน้อย 8 ตัว')}</label><button class="btn gd">เปลี่ยนรหัสผ่าน</button></form>`,
  code: () => `<p>ใครมีรหัสนี้เข้าบัญชีคุณได้ ถ้าเคยส่งให้คนอื่น เปลี่ยนใหม่ได้</p>${shown ? `<code class="rc">${pretty(cloud.code)}</code>` : ''}<div class="f2 e"><button class="btn b2" data-a="ashow">${shown ? 'คัดลอก' : 'แสดงรหัส'}</button><button class="btn" data-a="anew">เปลี่ยนรหัสกู้คืน</button></div>`
};
export function accView() {
  if (cf) return frame('บัญชี', `<div class="acq"><h3>${cf.t}</h3><p>${cf.m}</p>${cf.code ? `<code class="rc">${pretty(cf.code)}</code>` : ''}<div class="f2 e"><button class="btn gd" data-a="acy">${cf.yes}</button><button class="btn b2" data-a="acn">ยกเลิก</button></div></div>`);
  if (A === undefined) return frame('บัญชี', '<p>กำลังโหลดบัญชี</p>'); if (A === false) return frame('บัญชี', `<p>${WHY.net}</p><button class="btn" data-a="acr">ลองใหม่</button>`);
  const T = A ? [A.id ? ['pass', 'รหัสผ่าน'] : ['make', 'ตั้งไอดี'], ['code', 'รหัสกู้คืน'], ['in', 'เข้าบัญชีอื่น']] : [['in', 'ล็อกอิน'], ['make', 'สมัครไอดีใหม่'], ['rc', 'รหัสกู้คืน']]; if (!T.some(t => t[0] === tab) && !(A && tab === 'rc')) tab = T[0][0];
  const web = /Line\/|FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(navigator.userAgent), gg = !CLOUD.google ? '' : A?.google ? '' : `<p>${web ? 'Google ไม่ให้ล็อกอินในแอปนี้ เปิดเกมใน Chrome หรือ Safari แทน' : A ? 'เชื่อมไว้ แล้วล็อกอินด้วยปุ่มเดียว' : 'เข้าด้วย Google ได้เลย'}</p>${web ? '' : '<div id="gb"></div>'}`;
  frame('บัญชี', `<div class="acc"><div class="al">${A ? `<h3 id="anm"></h3><dl><dt>ไอดี</dt><dd>${A.id || 'ยังไม่ได้ตั้ง'}</dd><dt>Google</dt><dd>${A.google ? 'เชื่อมแล้ว' : 'ยังไม่ได้เชื่อม'}</dd><dt>สถานะ</dt><dd>${A.id || A.google ? 'ผู้เล่นล็อกอิน' : 'Guest'}</dd></dl>` : '<h3>ยังไม่ได้ล็อกอิน</h3>'}${gg}${A && (A.id || A.google) ? '<button class="btn b2" data-a="aout">ออกจากระบบ</button>' : ''}<a href="privacy.html" target="_blank" rel="noopener">ข้อมูลที่เกมเก็บ</a></div><div class="acf"><div class="tabs">${T.map(([k, n]) => `<button data-a="at" data-v="${k}" class="${tab === k || tab === 'rc' && k === 'in' && A ? 'on' : ''}">${n}</button>`).join('')}</div>${FORM[tab]()}<p id="am" role="status" class="${bad ? 'bad' : ''}"></p></div></div>`);
  $('am').textContent = msg; if ($('anm')) $('anm').textContent = S.name || A.name; if ($('gb')) gbtn();
}
const load = async () => { try { A = cloud.code ? await rpc('tl_account', { p_code: cloud.code }) : null; if (cloud.code && !A) { cloud.state = 'out'; fail('no_player'); } } catch (e) { A = false; } if (cur === accView) redraw(); };
export function openAcc() { cf?.ok(false); cf = null; busy = false; shown = false; tab = ''; A = undefined; say(''); open(accView); return load(); }
// ---------- เปลี่ยนบัญชี: เซฟเดิมต้องขึ้นคลาวด์ก่อนเสมอ
async function leave() {
  if (S.st.caught && !A) { if (!await ask('เซฟในเครื่องนี้จะถูกแทนที่', 'เซฟนี้ยังไม่อยู่บนคลาวด์ ถ้าเข้าบัญชีอื่นจะเอากลับมาไม่ได้', 'เข้าบัญชีอื่น')) return false; }
  else if (S.st.caught && !A.id && !A.google && !await ask('จดรหัสกู้คืนของเซฟเดิมก่อน', 'เซฟ Guest ในเครื่องนี้ยังไม่มีไอดี ต้องใช้รหัสนี้ถึงจะกลับมาเล่นต่อได้', 'จดแล้ว เข้าบัญชีอื่น', cloud.code)) return false;
  if (!A) return true; go.quit(); if (!await push()) { fail(clash ? 'clash' : 'unsent'); return false; } return true;
}
const enter = (r, t) => { adopt(r); close(); go.entered(); toast(t); };
const F = {
  async make(u, p) { const r = await rpc('tl_setid', { p_user: u, p_pass: p, p_code: A ? cloud.code : null, p_name: S.name || null }); if (!r.ok) return fail(r.why); if (r.code) return enter({ ...r, name: '', keep: S.st.caught > 0 }, `สมัครไอดี ${r.id} แล้ว เซฟขึ้นคลาวด์อัตโนมัติ`); await load(); say(`ตั้งไอดี ${r.id} แล้ว เซฟเดิมอยู่ครบ`); },
  async login(u, p) { if (!u || !p) return say('ใส่ไอดีและรหัสผ่านก่อน', true); if (!await leave()) return; const r = await rpc('tl_login', { p_user: u, p_pass: p }); if (!r.ok) return fail(r.why); enter(r, 'ยินดีต้อนรับกลับ ' + (r.name || '')); },
  async code() { const c = $('acd').value.toUpperCase().replace(/[^0-9A-Z]/g, ''); if (c.length < 24) return say('รหัสยังไม่ครบ', true); if (!await leave()) return; const r = await rpc('tl_load', { p_code: c }); if (!r) return say('ไม่พบบัญชีนี้ ตรวจรหัสอีกครั้ง', true); enter({ ...r, code: c }, 'ยินดีต้อนรับกลับ ' + (r.name || '')); },
  async pass(u, p) { const r = await rpc('tl_setpass', { p_code: cloud.code, p_pass: p }); if (!r.ok) return fail(r.why); setCode(r.code); $('apw').value = ''; say('เปลี่ยนรหัสผ่านแล้ว เครื่องอื่นต้องล็อกอินใหม่'); }
};
async function google_(cred, yes) {
  const q = await fetch(CLOUD.url + '/functions/v1/google-login', { method: 'POST', signal: AbortSignal.timeout?.(20000), headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ credential: cred, code: A ? cloud.code : null, go: !!yes }) }); if (!q.ok) throw 0; const r = await q.json();
  if (r.ok) { if (r.did === 'linked' || r.did === 'already') { await load(); return say('เชื่อม Google แล้ว เซฟเดิมอยู่ครบ'); } if (!A && r.did === 'login' && !await leave()) return; return enter({ ...r, keep: r.did === 'new' && S.st.caught > 0 }, r.did === 'new' ? 'สร้างบัญชีด้วย Google แล้ว' : 'ยินดีต้อนรับกลับ ' + (r.name || '')); }
  if (r.why !== 'other') return fail(r.why); if (await ask('บัญชี Google นี้มีเซฟอยู่แล้ว', `เซฟนั้นตกปลาไปแล้ว ${fmtN(r.caught | 0)} ตัว จะสลับไปเล่นไหม`, 'สลับไปเซฟนั้น') && await leave()) return google_(cred, true);
}
function gbtn() {
  const G = () => { const b = $('gb'); if (!b) return; if (gs < 2) { gs = 2; google.accounts.id.initialize({ client_id: CLOUD.google, callback: r => run(() => google_(r.credential)) }); } const w = Math.min(360, b.clientWidth); google.accounts.id.renderButton(b, { theme: 'outline', size: w < 240 ? 'medium' : 'large', text: 'continue_with', locale: 'th', width: Math.max(200, w) }); };
  if (window.google?.accounts) return G(); if (gs) return; gs = 1; const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = G; s.onerror = () => { gs = 0; s.remove(); if ($('gb')) $('gb').textContent = 'โหลดปุ่ม Google ไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่'; }; document.head.append(s);
}
addEventListener('submit', e => { const f = F[e.target.dataset?.f]; if (!f) return; e.preventDefault(); const u = $('aid')?.value, p = $('apw')?.value; document.activeElement?.blur?.(); run(() => f(u, p)); });
export const ACT4 = {
  login: () => { openAcc(); }, acr: () => { openAcc(); }, acy: () => done(true), acn: () => done(false), at: v => { if (busy) return; tab = v; shown = false; say(''); redraw(); }, aeye: v => { const i = $(v), s = i.type === 'password'; i.type = s ? 'text' : 'password'; i.nextElementSibling.textContent = s ? 'ซ่อน' : 'แสดง'; },
  ashow: async () => { const was = shown; shown = true; if (!was) redraw(); try { await navigator.clipboard.writeText(pretty(cloud.code)); say('คัดลอกรหัสกู้คืนแล้ว'); } catch (e) { say('จดรหัสที่แสดงไว้'); } },
  anew: () => run(async () => { if (!await ask('เปลี่ยนรหัสกู้คืนไหม', 'รหัสเดิมจะใช้ไม่ได้ทันที และเครื่องอื่นที่เข้าบัญชีนี้อยู่จะหลุด เซฟไม่หาย', 'เปลี่ยนรหัส')) return; const r = await rpc('tl_newcode', { p_code: cloud.code }); if (!r.ok) return fail(r.why); setCode(r.code); shown = true; tab = 'code'; say('เปลี่ยนแล้ว จดรหัสใหม่ไว้'); redraw(); }),
  aout: () => run(async () => { go.quit(); if (!await push()) return fail(clash ? 'clash' : 'unsent'); await rpc('tl_logout', { p_code: cloud.code }); signOut(); })
};
