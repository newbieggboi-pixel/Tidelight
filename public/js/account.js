// หน้าบัญชี (แนวตั้ง พิมพ์ง่าย): ตั้งไอดี ล็อกอิน เชื่อม Google เปลี่ยนรหัส | การตรวจทั้งหมดอยู่ที่เซิร์ฟเวอร์
import { CLOUD } from '../data/config.js?v=8';
const $ = i => document.getElementById(i), ID = 'tidelight.guest', KEY = 'tidelight.save', get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put = (k, v) => localStorage.setItem(k, JSON.stringify(v)), del = k => localStorage.removeItem(k);
const post = async (u, b) => { const r = await fetch(CLOUD.url + u, { method: 'POST', signal: AbortSignal.timeout?.(20000), headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); if (!r.ok) throw new Error(r.status); return r.json(); }, rpc = (f, b) => post('/rest/v1/rpc/' + f, b);
const pretty = c => c.slice(0, 4) + '-' + c.slice(4).match(/.{1,5}/g).join('-'), mine = () => get(ID)?.code || null, caught = () => get(KEY)?.st?.caught | 0;
const WHY = { bad_id: 'ไอดีใช้ได้เฉพาะ a–z ตัวเลข และ _ ยาว 4–16 ตัว', bad_pass: 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัว และไม่เหมือนไอดี (ภาษาไทยไม่เกิน 24 ตัว)', taken: 'มีคนใช้ไอดีนี้แล้ว ลองชื่ออื่น', wrong: 'ไอดีหรือรหัสผ่านไม่ถูกต้อง', too_many: 'ลองหลายครั้งเกินไป รอ 15 นาทีแล้วลองใหม่', no_player: 'บัญชีในเครื่องนี้ออกจากระบบแล้ว ล็อกอินใหม่อีกครั้ง', has_id: 'บัญชีนี้มีไอดีอยู่แล้ว', has_google: 'บัญชีนี้เชื่อมกับ Google อีกบัญชีไว้แล้ว', bad_token: 'Google ยืนยันตัวตนไม่สำเร็จ ลองใหม่อีกครั้ง', unsent: 'เซฟล่าสุดในเครื่องนี้ยังไม่ขึ้นคลาวด์ ตรวจอินเทอร์เน็ตแล้วลองใหม่', net: 'เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่' };
let A = null, tab = 'in', other = false, busy = false;
const say = (t, bad) => { const m = $('msg'); m.hidden = !t; m.textContent = t || ''; m.className = bad ? 'bad' : ''; if (t) m.scrollIntoView({ block: 'nearest' }); }, fail = w => say(WHY[w] || WHY.net, true);
const run = async f => { if (busy) return; busy = true; say(''); document.querySelectorAll('button').forEach(b => { b.disabled = true; }); try { await f(); } catch (e) { fail('net'); } busy = false; document.querySelectorAll('button').forEach(b => { b.disabled = false; }); };
function confirm(t, m, yes, code) { return new Promise(ok => { $('cfT').textContent = t; $('cfM').textContent = m; $('cfY').textContent = yes; $('cfC').hidden = !code; $('cfC').textContent = code ? pretty(code) : ''; $('cf').hidden = false; $('cfY').disabled = $('cfN').disabled = false; $('cf').scrollIntoView({ block: 'center' }); const end = v => { $('cf').hidden = true; $('cfY').disabled = $('cfN').disabled = true; ok(v); }; $('cfY').onclick = () => end(true); $('cfN').onclick = () => end(false); }); }

// ---------- เปลี่ยนบัญชี: เซฟเดิมต้องอยู่บนคลาวด์ก่อน แล้วค่อยแทนที่เซฟในเครื่อง
async function push() { const s = get(ID), v = get(KEY); if (!s?.code || !v) return true; const r = await rpc('tl_load', { p_code: s.code }); if (!r || r.save?.t === v.t || r.rev !== s.rev) return true; const w = await rpc('tl_save', { p_code: s.code, p_save: v, p_rev: s.rev, p_name: v.name || null }); if (w.ok) put(ID, { ...s, rev: w.rev }); return w.ok; }
async function leave() {
  if (caught() && !A) { if (!await confirm('เซฟในเครื่องนี้จะถูกแทนที่', 'เซฟนี้ยังไม่อยู่บนคลาวด์ ถ้าเข้าบัญชีอื่นจะเอากลับมาไม่ได้', 'เข้าบัญชีอื่น')) return false; }
  else if (caught() && !A.id && !A.google) { if (!await confirm('จดรหัสกู้คืนของเซฟเดิมก่อน', 'เซฟ Guest ในเครื่องนี้ยังไม่มีไอดี ต้องใช้รหัสนี้ถึงจะกลับมาเล่นต่อได้', 'จดแล้ว เข้าบัญชีอื่น', mine())) return false; }
  if (!await push()) { fail('unsent'); return false; } return true;
}
const enter = r => { put(ID, { code: r.code, rev: r.rev | 0, name: r.name || '' }); if (r.save) put(KEY, r.save); else if (A || r.did === 'login') del(KEY); location.href = './'; };
const clean = v => v.toUpperCase().replace(/[^0-9A-Z]/g, '');
const F = {
  async make() { const u = $('u1').value, p = $('p1').value, c = A ? mine() : null, r = await rpc('tl_setid', { p_user: u, p_pass: p, p_code: c, p_name: get(KEY)?.name || null }); if (!r.ok) return fail(r.why); $('p1').value = ''; if (r.code) return enter({ ...r, name: '' }); await load(); say(`ตั้งไอดี ${r.id} แล้ว ใช้ล็อกอินจากเครื่องไหนก็ได้ เซฟเดิมอยู่ครบ`); },
  async login() { const u = $('u2').value, p = $('p2').value; if (!u || !p) return say('ใส่ไอดีและรหัสผ่านก่อน', true); if (!await leave()) return; const r = await rpc('tl_login', { p_user: u, p_pass: p }); if (!r.ok) return fail(r.why); $('p2').value = ''; enter({ ...r, did: 'login' }); },
  async code() { const c = clean($('c1').value); if (c.length < 24) return say('รหัสยังไม่ครบ', true); if (!await leave()) return; const r = await rpc('tl_load', { p_code: c }); if (!r) return say('ไม่พบบัญชีนี้ ตรวจรหัสอีกครั้ง', true); $('c1').value = ''; enter({ ...r, code: c, did: 'login' }); },
  async pass() { const r = await rpc('tl_setpass', { p_code: mine(), p_pass: $('p3').value }); if (!r.ok) return fail(r.why); $('p3').value = ''; put(ID, { ...get(ID), code: r.code }); await load(); say('เปลี่ยนรหัสผ่านแล้ว เครื่องอื่นต้องล็อกอินใหม่'); }
};
const X = {
  async show() { const c = $('cdC'); c.hidden = false; c.textContent = pretty(mine()); try { await navigator.clipboard.writeText(c.textContent); say('คัดลอกรหัสกู้คืนแล้ว'); } catch (e) {} },
  async renew() { if (!await confirm('เปลี่ยนรหัสกู้คืนไหม', 'รหัสเดิมจะใช้ไม่ได้ทันที และเครื่องอื่นที่เข้าบัญชีนี้อยู่จะหลุด เซฟไม่หาย', 'เปลี่ยนรหัส')) return; const r = await rpc('tl_newcode', { p_code: mine() }); if (!r.ok) return fail(r.why); put(ID, { ...get(ID), code: r.code }); $('cdC').hidden = false; $('cdC').textContent = pretty(r.code); say('เปลี่ยนแล้ว จดรหัสใหม่ไว้'); },
  async other() { other = true; paint(); $('li').scrollIntoView({ block: 'start' }); },
  async out() { if (!await push()) return fail('unsent'); await rpc('tl_logout', { p_code: mine() }); del(ID); del(KEY); A = null; other = false; tab = 'in'; paint(); say('ออกจากระบบแล้ว'); }
};
// ---------- Google: ปุ่มขึ้นเฉพาะเมื่อตั้งค่าแล้ว
async function google_(cred, go) {
  const r = await post('/functions/v1/google-login', { credential: cred, code: A ? mine() : null, go: !!go });
  if (r.ok) { if (r.did === 'linked' || r.did === 'already') { await load(); return say('เชื่อม Google แล้ว เซฟเดิมอยู่ครบ'); } if (!A && r.did === 'login' && caught() && !await leave()) return; return enter(r); }
  if (r.why !== 'other') return fail(r.why);
  if (!await confirm('บัญชี Google นี้มีเซฟอยู่แล้ว', `เซฟของ “${r.name}” ตกปลาไปแล้ว ${r.caught | 0} ตัว จะสลับไปเล่นเซฟนั้นไหม`, 'สลับไปเซฟนั้น')) return; if (await leave()) return google_(cred, true);
}
function gbtn() {
  const webview = /Line\/|FBAN|FBAV|FB_IAB|Instagram|; wv\)/i.test(navigator.userAgent); $('gg').hidden = !CLOUD.google; if (!CLOUD.google) return; $('gb').hidden = !!A?.google || webview;
  $('ggT').textContent = A && !other ? 'Google' : 'เข้าด้วย Google'; $('ggM').textContent = A?.google ? 'เชื่อมแล้ว ใช้ล็อกอินจากเครื่องอื่นได้' : webview ? 'Google ไม่ให้ล็อกอินในเบราว์เซอร์ของแอปนี้ เปิดเว็บเกมใน Chrome หรือ Safari แทน' : A ? 'เชื่อมไว้กับเซฟนี้ แล้วล็อกอินด้วยปุ่มเดียวจากเครื่องไหนก็ได้' : 'ครั้งแรกจะสร้างบัญชีให้เลย';
  const G = () => { google.accounts.id.initialize({ client_id: CLOUD.google, callback: r => run(() => google_(r.credential)) }); $('gb').replaceChildren(); google.accounts.id.renderButton($('gb'), { theme: 'outline', size: 'large', text: 'continue_with', locale: 'th', width: Math.min(360, $('gg').clientWidth - 36) }); };
  if ($('gb').hidden) return; if (window.google?.accounts) return G(); if (document.querySelector('[data-gsi]')) return; const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.dataset.gsi = 1; s.onload = G; s.onerror = () => { $('ggM').textContent = 'โหลดปุ่ม Google ไม่ได้ ตรวจอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่'; }; document.head.append(s);
}
function paint() {
  const on = !!A, lg = !on || other; $('wait').hidden = true; $('me').hidden = !on; $('mk').hidden = on ? !!A.id : tab !== 'up'; $('tb').hidden = on; $('li').hidden = on ? !other : tab !== 'in'; $('rc').hidden = !lg || !on && tab !== 'in'; $('cp').hidden = !on || !A.id; $('cd').hidden = !on; $('cdC').hidden = true; $('ot').hidden = !on; $('outB').hidden = !on || !A.id && !A.google; document.querySelector('[data-x=other]').hidden = other;
  document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab)); $('mkM').textContent = on ? 'เซฟเดิมอยู่ครบ แค่เพิ่มไอดีไว้ล็อกอินจากเครื่องอื่น' + (CLOUD.google && !A.google ? ' จะเชื่อม Google ทีหลังก็ได้' : '') : 'ไม่ต้องใช้อีเมล' + (CLOUD.google ? ' เชื่อม Google ทีหลังได้' : ''); $('liT').textContent = on ? 'เข้าบัญชีอื่นด้วยไอดี' : 'ล็อกอินด้วยไอดี'; $('mk').className = on && !A.google ? 'hi' : '';
  if (on) { $('nm').textContent = A.name; const L = [['ไอดี', A.id || 'ยังไม่ได้ตั้ง']]; if (CLOUD.google || A.google) L.push(['Google', A.google ? 'เชื่อมแล้ว' : 'ยังไม่ได้เชื่อม']); L.push(['สถานะ', A.id || A.google ? 'ผู้เล่นล็อกอิน' : 'Guest']); $('info').replaceChildren(...L.flatMap(([a, b]) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; return [t, d]; })); }
  gbtn();
}
async function load() { const c = mine(); A = c ? await rpc('tl_account', { p_code: c }) : null; if (c && !A) fail('no_player'); paint(); }
document.addEventListener('submit', e => { e.preventDefault(); const f = F[e.target.dataset.f]; f && run(f); });
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.eye) { const i = $(b.dataset.eye), s = i.type === 'password'; i.type = s ? 'text' : 'password'; b.textContent = s ? 'ซ่อน' : 'แสดง'; } if (b.dataset.tab) { tab = b.dataset.tab; say(''); paint(); } if (b.dataset.x) run(X[b.dataset.x]); });
load().catch(() => { $('wait').firstElementChild.textContent = WHY.net; });
