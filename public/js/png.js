// อ่านพิกเซลจากไฟล์ PNG (8 บิต RGBA) ตรง ๆ ไม่ผ่านแคนวาส: แคนวาสของบางเบราว์เซอร์คืนค่าสีคลาดเล็กน้อย ทำให้สีกุญแจของตัวละครเพี้ยนเป็นดำ
export async function readPng(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('png ' + r.status); const b = new Uint8Array(await r.arrayBuffer()), v = new DataView(b.buffer), parts = []; let W = 0, H = 0, p = 8;
  while (p < b.length) { const n = v.getUint32(p), t = String.fromCharCode(...b.subarray(p + 4, p + 8)); if (t === 'IHDR') { W = v.getUint32(p + 8); H = v.getUint32(p + 12); if (b[p + 16] !== 8 || b[p + 17] !== 6 || b[p + 20]) throw new Error('png type'); } if (t === 'IDAT') parts.push(b.subarray(p + 8, p + 8 + n)); p += 12 + n; }
  const z = new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()), L = W * 4, o = new Uint8ClampedArray(L * H); if (z.length !== (L + 1) * H) throw new Error('png size');
  for (let y = 0, i = 0; y < H; y++) { const f = z[i++], R = y * L; for (let x = 0; x < L; x++) { const a = x > 3 ? o[R + x - 4] : 0, u = y ? o[R + x - L] : 0, c = x > 3 && y ? o[R + x - L - 4] : 0; let q = 0; if (f === 1) q = a; else if (f === 2) q = u; else if (f === 3) q = a + u >> 1; else if (f === 4) { const e = a + u - c, A = Math.abs(e - a), U = Math.abs(e - u), D = Math.abs(e - c); q = A <= U && A <= D ? a : U <= D ? u : c; } o[R + x] = z[i++] + q & 255; } }
  return { width: W, height: H, data: o };
}
