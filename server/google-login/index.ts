import { verify } from './verify.js';
const H = { 'access-control-allow-origin': 'https://tidelight.onrender.com', 'access-control-allow-headers': 'content-type, apikey', 'access-control-allow-methods': 'POST', 'content-type': 'application/json', 'vary': 'origin' };
const out = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: H });
Deno.serve(async (q: Request) => {
  if (q.method === 'OPTIONS') return new Response(null, { status: 204, headers: H });
  if (q.method !== 'POST') return out({ ok: false, why: 'method' }, 405);
  try {
    const t = await q.text(); if (t.length > 8192) return out({ ok: false, why: 'bad_token' }, 413);
    const b = JSON.parse(t), c = await verify(b.credential); if (!c) return out({ ok: false, why: 'bad_token' });
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, r = await fetch(Deno.env.get('SUPABASE_URL') + '/rest/v1/rpc/tl_google', { method: 'POST', headers: { apikey: key, authorization: 'Bearer ' + key, 'content-type': 'application/json' }, body: JSON.stringify({ p_aud: c.aud, p_sub: c.sub, p_code: typeof b.code === 'string' ? b.code.slice(0, 64) : null, p_go: b.go === true }) });
    if (!r.ok) { console.error('tl_google', r.status); return out({ ok: false, why: 'server' }, 502); }
    return out(await r.json());
  } catch (e) { console.error(String(e)); return out({ ok: false, why: 'server' }, 500); }
});
