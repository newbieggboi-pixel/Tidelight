// แจ้งแอดมินผ่าน Telegram เมื่อมีสลิปใหม่ | ไม่มีรูปสลิป ชื่อผู้ซื้อ หรือข้อมูลธนาคารผ่านบริการนี้
// จองแจ้งเตือนจากฐานข้อมูลก่อนส่งเสมอ จึงส่งครั้งเดียวต่อสลิป ถ้าไม่แน่ใจว่าส่งถึงหรือไม่ จะไม่ส่งซ้ำ
import http from 'node:http';
const E = process.env, TOKEN = (E.TELEGRAM_BOT_TOKEN || '').trim(), CHAT = (E.ADMIN_CHAT_ID || '').trim(), TG = E.TELEGRAM_API || 'https://api.telegram.org', SITE = E.SITE_URL || 'https://tidelight.onrender.com';
const db = async (fn, body) => { const r = await fetch(`${E.SUPABASE_URL}/rest/v1/rpc/${fn}`, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { apikey: E.SUPABASE_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ p_key: KEY, ...body }) }); if (!r.ok) throw new Error(`${fn} ${r.status}`); return r.json(); };
const tg = (m, body) => fetch(`${TG}/bot${TOKEN}/${m}`, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const baht = s => (s / 100).toLocaleString('en-US', { minimumFractionDigits: 2 });
const text = n => n.kind === 'test' ? 'ทดสอบแจ้งเตือนจาก Tidelight สำเร็จ' : n.kind === 'pp' ? 'มีการเปลี่ยนเลขพร้อมเพย์รับเงินของร้าน Tidelight\nถ้าไม่ใช่คุณ ให้ปิดร้านและเปลี่ยนรหัสผ่านทันที' : `${n.test ? '[ทดสอบ] ' : ''}มีสลิปรอตรวจ\nออเดอร์ #${n.order}\nสินค้า: ${n.item}\nยอด: ${baht(n.price)} บาท\nตรวจยอดในแอปธนาคารก่อนอนุมัติ\n${SITE}/#orders`;
let KEY = '', ready = 0, busy = false, again = false;
async function check() {                                         // ตั้งค่าไม่ครบหรือผิด: ยังไม่จองแจ้งเตือน รอให้แก้แล้วค่อยส่ง
  if (!TOKEN || !CHAT) { console.log('ยังไม่ได้ใส่ TELEGRAM_BOT_TOKEN หรือ ADMIN_CHAT_ID'); return false; }
  if (Date.now() - ready < 6e5) return true; let ok = false; try { ok = (await tg('getChat', { chat_id: CHAT })).ok; } catch (e) { console.log('ติดต่อ Telegram ไม่ได้'); return false; }
  await db('tl_notify_done', { p_id: null, p_state: ok ? 'sent' : 'retry' }); if (ok) ready = Date.now(); else console.log('Bot Token หรือ Chat ID ไม่ถูกต้อง หรือยังไม่ได้กด Start กับบอท'); return ok;
}
async function drain(t) {                                          // t = ตั๋วชั่วคราวจากฐานข้อมูล คนอื่นปลุกด้วยตั๋วปลอมจะไม่ได้ข้อมูลอะไร
  if (busy) { again = t; return; } busy = true; KEY = t;
  try { if (await db('tl_notify_done', { p_id: 0, p_state: 'ask' }) === true && await check()) for (const n of await db('tl_notify_claim', {}) || []) {
    let st = 'fail'; try { const r = await tg('sendMessage', { chat_id: CHAT, text: text(n), link_preview_options: { is_disabled: true } }); st = r.ok ? 'sent' : r.status === 429 || r.status < 500 ? 'retry' : 'fail'; if (!r.ok) { ready = 0; console.log('Telegram ตอบ', r.status); } } catch (e) { console.log('ไม่แน่ใจว่าส่งถึงไหม ไม่ส่งซ้ำ'); }
    await db('tl_notify_done', { p_id: n.id, p_state: st }); console.log('แจ้งเตือน', n.id, st);
  } } catch (e) { console.log('ผิดพลาด', String(e.message).slice(0, 80)); }
  busy = false; if (again) { const n = again; again = false; setTimeout(drain, 1500, n); }
}
http.createServer((q, r) => { if (q.method !== 'POST' || q.url !== '/go') { q.resume(); return r.writeHead(q.url === '/' ? 200 : 404).end('tidelight-notify'); } let b = ''; q.on('data', d => { b += d; if (b.length > 500) q.destroy(); }).on('end', () => { let t; try { t = JSON.parse(b).t; } catch (e) {} if (!/^[0-9a-f]{64}$/.test(t)) return r.writeHead(400).end(); r.writeHead(202).end('ok'); drain(t); }); }).listen(E.PORT || 10000, '0.0.0.0', () => { console.log('พร้อม'); });
