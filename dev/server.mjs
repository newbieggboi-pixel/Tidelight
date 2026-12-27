import { economy } from '../server/economy/verify.js';
// เซิร์ฟเวอร์สำหรับพัฒนาในเครื่อง ไม่ต้องลงแพ็กเกจเพิ่ม (Node 20 ขึ้นไป)
//   node dev/server.mjs           ตัวเกม + ฐานข้อมูลในเครื่อง + ห้องเพื่อนจำลอง (ต้องรัน sh dev/db.sh start ก่อน)
//   node dev/server.mjs --plain   ไฟล์เกมล้วน เหมือน Render static site ทุกอย่าง
// โหมดปกติจะส่ง data/config.js ฉบับชี้มาที่เครื่องนี้แทน โดยไม่แก้ไฟล์จริง เกมจึงไม่ติดต่อฐานข้อมูลของผู้เล่นจริง
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public'), PORT = +(process.env.PORT || 8123), PLAIN = process.argv.includes('--plain'), DB = process.env.DATABASE_URL || 'postgresql://postgres@127.0.0.1:5499/postgres';
if (!PLAIN && (!/^postgresql:\/\/[^/?#@]+@(127\.0\.0\.1|localhost):[0-9]+\/[a-zA-Z0-9_]+$/.test(DB) || process.env.PGHOSTADDR || process.env.PGSERVICE)) {
  throw new Error('Use an explicit loopback PostgreSQL database without connection overrides');
}
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.bin': 'application/octet-stream' };
const lit = v => { if (v === null || v === undefined) return 'null'; const t = 'q' + crypto.randomBytes(8).toString('hex'); return `$${t}$${typeof v === 'object' ? JSON.stringify(v) : String(v)}$${t}$`; };
function sql(role, fn, args) {                                                          // เรียกฟังก์ชัน tl_* ด้วยสิทธิ์เดียวกับของจริง (anon หรือ service_role)
  const a = Object.entries(args).map(([k, v]) => { if (!/^p_[a-z0-9_]+$/.test(k)) throw new Error('arg'); return `${k} => ${lit(v)}`; }).join(', ');
  return new Promise((ok, no) => { const p = spawn('psql', [DB, '-XtAq', '-v', 'ON_ERROR_STOP=1']); let o = '', e = ''; p.stdout.on('data', d => { o += d; }); p.stderr.on('data', d => { e += d; }); p.on('error', no); p.on('close', c => c ? no(new Error(e.trim().split('\n')[0])) : ok(o.trim() || 'null')); p.stdin.end(`select set_config('request.headers', '{"x-forwarded-for":"127.0.0.1"}', false) \\g /dev/null\nset role ${role};\nselect to_json(public.${fn}(${a}));\n`); });
}
const body = q => new Promise((ok, no) => { let b = ''; q.on('data', d => { b += d; if (b.length > 2e6) { q.destroy(); no(new Error('big')); } }).on('end', () => { try { ok(JSON.parse(b || '{}')); } catch (e) { no(e); } }); });
const srv = http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://x'), json = (c, s) => { r.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store' }); r.end(s); };
  try {
    if (!PLAIN && q.method === 'POST') {
      const m = /^\/rest\/v1\/rpc\/(tl_[a-z_]+)$/.exec(u.pathname); if (m) { try { return json(200, await sql('anon', m[1], await body(q))); } catch (e) { console.log(m[1], e.message); return json(400, JSON.stringify({ message: e.message })); } }
      if (u.pathname === '/functions/v1/economy') return json(200,JSON.stringify(await economy(await body(q), async (fn,args)=>JSON.parse(await sql('service_role',fn,args)))));
      if (u.pathname === '/functions/v1/slip') { const b = await body(q), one = (x, y) => sql('service_role', 'tl_slip_put', { p_code: b.code, p_order: b.order, p_b64: x, p_ref: y }); const pre = await one(null, null); return json(200, JSON.parse(pre)?.ok ? await one(b.jpg, null) : pre); }      // เหมือนของจริง ยกเว้นไม่อ่าน QR ในสลิป
      if (u.pathname.startsWith('/functions/v1/')) return json(501, '{"ok":false,"why":"server"}');                                                                       // Google login ใช้ได้เฉพาะเว็บจริง
    }
    if (q.method !== 'GET' && q.method !== 'HEAD') return json(405, '{}');
    let f = path.normalize(path.join(ROOT, decodeURIComponent(u.pathname))); if (!f.startsWith(ROOT)) return json(403, '{}'); if (f.endsWith(path.sep) || f === ROOT) f = path.join(f, 'index.html');
    if (!PLAIN && u.pathname === '/data/config.js') { r.writeHead(200, { 'content-type': TYPE['.js'], 'cache-control': 'no-store' }); return r.end(`export const CLOUD = { url: 'http://${q.headers.host}', google: '', key: 'local-dev' };\n`); }
    fs.readFile(f, (e, d) => { if (e) return json(404, '{}'); r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(q.method === 'HEAD' ? undefined : d); });
  } catch (e) { json(500, '{}'); }
});
// ---------- Realtime จำลอง: กระจายข้อความให้ทุกคนใน topic เดียวกัน (โปรโตคอลเดียวกับ Supabase Realtime broadcast vsn 1.0.0)
const socks = new Set(); srv.on('upgrade', (q, s) => {
  if (PLAIN || !q.url.startsWith('/realtime/v1/websocket')) return s.destroy(); s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  const me = { s, topics: new Set(), send(o) { const d = Buffer.from(JSON.stringify(o)), h = d.length < 126 ? Buffer.from([129, d.length]) : d.length < 65536 ? Buffer.from([129, 126, d.length >> 8, d.length & 255]) : null; if (h && !s.destroyed) s.write(Buffer.concat([h, d])); } }; socks.add(me); let buf = Buffer.alloc(0); const end = () => { socks.delete(me); s.destroy(); };
  s.on('error', end).on('close', end).on('data', d => { buf = Buffer.concat([buf, d]); while (buf.length > 5) { const op = buf[0] & 15; let n = buf[1] & 127, o = 2; if (n === 126) { n = buf.readUInt16BE(2); o = 4; } if (n === 127) return end(); if (buf.length < o + 4 + n) return; const k = buf.subarray(o, o + 4), p = Buffer.from(buf.subarray(o + 4, o + 4 + n)); for (let i = 0; i < n; i++) p[i] ^= k[i & 3]; buf = buf.subarray(o + 4 + n); if (op === 8) return end(); if (op === 1) try { got(me, JSON.parse(p)); } catch (e) {} } });
});
function got(me, m) {
  if (m.event === 'phx_join') { me.topics.add(m.topic); me.send({ topic: m.topic, event: 'phx_reply', ref: m.ref, payload: { status: 'ok', response: {} } }); } else if (m.event === 'heartbeat') me.send({ topic: 'phoenix', event: 'phx_reply', ref: m.ref, payload: { status: 'ok', response: {} } });
  else if (m.event === 'broadcast' && me.topics.has(m.topic)) for (const o of socks) if (o !== me && o.topics.has(m.topic)) o.send({ topic: m.topic, event: 'broadcast', ref: null, payload: m.payload });
}
srv.listen(PORT, '127.0.0.1', () => console.log(`เปิดเกมที่ http://localhost:${PORT}/ ${PLAIN ? '(ไฟล์ล้วน)' : '(ฐานข้อมูลในเครื่อง)'}`));
