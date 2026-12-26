// ตรวจ ID token ของ Google: ลายเซ็น RS256, ผู้ออก, วันหมดอายุ ส่วน aud เทียบกับค่าที่ตั้งไว้ในฐานข้อมูล (tl_google)
const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), json = s => JSON.parse(new TextDecoder().decode(b64(s)));
let keys = [], until = 0;
async function key(kid, get) {
  let k = keys.find(q => q.kid === kid); if (k && Date.now() < until) return k;
  const r = await get('https://www.googleapis.com/oauth2/v3/certs'); if (!r.ok) throw new Error('certs');
  keys = (await r.json()).keys; until = Date.now() + 1000 * Math.min(86400, Number(/max-age=(\d+)/.exec(r.headers.get('cache-control') || '')?.[1] || 3600)); return keys.find(q => q.kid === kid);
}
export async function verify(token, get = fetch, now = Date.now()) {
  if (typeof token !== 'string' || token.length > 4096) return null; const p = token.split('.'); if (p.length !== 3) return null; let h, c;
  try { h = json(p[0]); c = json(p[1]); } catch { return null; }
  if (h.alg !== 'RS256' || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) || typeof c.sub !== 'string' || !c.sub || typeof c.aud !== 'string' || !(c.exp * 1000 > now) || c.iat * 1000 > now + 3e5) return null;
  const k = await key(h.kid, get); if (!k || k.kty !== 'RSA') return null;
  const pub = await crypto.subtle.importKey('jwk', { kty: k.kty, n: k.n, e: k.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  let ok = false; try { ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', pub, b64(p[2]), new TextEncoder().encode(p[0] + '.' + p[1])); } catch { /* ลายเซ็นพัง */ } return ok ? c : null;
}
