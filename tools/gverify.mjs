// ทดสอบตัวตรวจ Google token ด้วยกุญแจที่สร้างเอง
import { verify } from '/home/claude/tidelight/server/google-login/verify.js';
const b = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url'), A = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };
const k = await crypto.subtle.generateKey(A, true, ['sign', 'verify']), bad = await crypto.subtle.generateKey(A, true, ['sign', 'verify']), jwk = { ...await crypto.subtle.exportKey('jwk', k.publicKey), kid: 'k1' }; let hits = 0;
const get = async () => { hits++; return new Response(JSON.stringify({ keys: [jwk] }), { headers: { 'cache-control': 'public, max-age=20000' } }); };
const T = Math.floor(Date.now() / 1000), C = { iss: 'https://accounts.google.com', aud: 'cid', sub: '123', iat: T, exp: T + 3600 };
const mk = async (c = {}, h = {}, key = k) => { const m = b({ alg: 'RS256', kid: 'k1', ...h }) + '.' + b({ ...C, ...c }); return m + '.' + Buffer.from(await crypto.subtle.sign(A.name, key.privateKey, Buffer.from(m))).toString('base64url'); };
const good = await mk(), R = { ถูกต้อง: (await verify(good, get))?.sub === '123' };
for (const [n, t] of Object.entries({ หมดอายุ: await mk({ exp: T - 1 }), ผู้ออกผิด: await mk({ iss: 'https://evil.com' }), กุญแจปลอม: await mk({}, {}, bad), 'alg none': b({ alg: 'none', kid: 'k1' }) + '.' + b(C) + '.', HS256: await mk({}, { alg: 'HS256' }), ไม่รู้จักกุญแจ: await mk({}, { kid: 'zz' }), แก้เนื้อหา: good.split('.').map((x, i) => i === 1 ? b({ ...C, sub: '999' }) : x).join('.'), ขยะ: 'a.b.c', ว่าง: null, ไม่มีsub: await mk({ sub: '' }) })) R['กัน ' + n] = await verify(t, get) === null;
console.log(R, 'โหลดกุญแจ', hits, 'ครั้ง'); if (Object.values(R).some(v => !v)) process.exit(1);
