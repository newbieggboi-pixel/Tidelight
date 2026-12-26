// อ่านพิกเซลชิ้นส่วนตัวละครจากไฟล์ข้อมูล .bin (สร้างด้วย tools/avbin.py): ค่าสีต้องตรงทุกหน่วย จึงไม่ผ่านไฟล์ภาพหรือแคนวาสที่อาจถูกบีบหรือปรับสีระหว่างทาง
export async function readPix(url) {
  const r = await fetch(url); if (!r.ok) throw new Error('pix ' + r.status); const b = await r.arrayBuffer(), v = new DataView(b); if (v.getUint32(0) !== 0x54494445) throw new Error('pix type'); const width = v.getUint32(4), height = v.getUint32(8);
  const data = new Uint8ClampedArray(await new Response(new Blob([new Uint8Array(b, 12)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); if (data.length !== width * height * 4) throw new Error('pix size'); return { width, height, data };
}
