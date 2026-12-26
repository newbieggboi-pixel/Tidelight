// รับรูปสลิปจากเกม: ตรวจสิทธิ์และสถานะออเดอร์ก่อน อ่าน QR ในสลิปเพื่อกันสลิปซ้ำ แล้วเก็บลงฐานข้อมูล ไม่ส่งรูปออกไปที่อื่น
import jpeg from 'npm:jpeg-js@0.4.4';
import jsQR from 'npm:jsqr@1.4.0';
const H = { 'access-control-allow-origin': 'https://tidelight.onrender.com', 'access-control-allow-headers': 'content-type, apikey', 'access-control-allow-methods': 'POST', 'content-type': 'application/json', 'vary': 'origin' };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
async function put(code: string, order: number, b64: string | null, ref: string | null) {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, r = await fetch(Deno.env.get('SUPABASE_URL') + '/rest/v1/rpc/tl_slip_put', { method: 'POST', headers: { apikey: key, authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify({ p_code: code, p_order: order, p_b64: b64, p_ref: ref }) });
  if (!r.ok) { console.error('tl_slip_put', r.status); throw new Error('db'); } return await r.json();
}
function readRef(b64: string): string | null {
  try {
    const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    const m = (jpeg as any).decode(u, { useTArray: true, maxResolutionInMP: 4, maxMemoryUsageInMB: 80 }), q = (jsQR as any)(new Uint8ClampedArray(m.data.buffer, m.data.byteOffset, m.data.length), m.width, m.height, { inversionAttempts: 'dontInvert' });
    return q?.data ? String(q.data).trim().slice(0, 200) || null : null;
  } catch (e) { console.error('qr', String(e).slice(0, 80)); return null; }
}
Deno.serve(async (q: Request) => {
  if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
  if (q.method !== 'POST') return out({ ok: false, why: 'method' }, 405);
  try {
    if (+(q.headers.get('content-length') || 0) > 1000000) return out({ ok: false, why: 'bad_img' }, 413);
    const t = await q.text(); if (t.length > 1000000) return out({ ok: false, why: 'bad_img' }, 413);
    const b = JSON.parse(t); if (typeof b.code !== 'string' || b.code.length > 80 || !Number.isSafeInteger(b.order) || typeof b.jpg !== 'string' || !/^[A-Za-z0-9+/]+=*$/.test(b.jpg)) return out({ ok: false, why: 'bad_img' });
    const pre = await put(b.code, b.order, null, null); if (!pre.ok) return out(pre);
    return out(await put(b.code, b.order, b.jpg, readRef(b.jpg)));
  } catch (e) { console.error(String(e).slice(0, 120)); return out({ ok: false, why: 'server' }, 500); }
});
