// พ่อค้าลึกลับ: มาทุกต้นชั่วโมงตามนาฬิกาจริง อยู่ 15 นาที ของทุกชิ้นใช้รูบี้เท่านั้น
export const VISIT = { every: 60, stay: 15 };
export const merchant = (now = Date.now()) => { const e = VISIT.every * 6e4, k = Math.floor(now / e), m = now - k * e, s = VISIT.stay * 6e4; return { k, on: m < s, left: Math.max(0, s - m), next: e - m }; };
export const RUBY_FISH = { epic: 1, legendary: 3, mythic: 8 }, RUBY = { bossFirst: 8, boss: 2, quest: 1, marin: 2, marinRod: 5, santa: 2 };
// ของพิเศษ: มีชิ้นเดียว ซื้อแล้วเป็นของเราถาวร
export const RARE = [{ k: 'deco', id: 'halo', cost: 45 }, { k: 'deco', id: 'squidhat', cost: 35 }, { k: 'deco', id: 'ghostlamp', cost: 30 }, { k: 'deco', id: 'abysseye', cost: 30 }, { k: 'deco', id: 'hourglass', cost: 28 }, { k: 'deco', id: 'idol', cost: 25 }, { k: 'rod', id: 'voidrod', cost: 80 }, { k: 'fit', id: 'void', cost: 15 }, { k: 'fit', id: 'royal', cost: 15 }];
// ของใช้: ซื้อได้อย่างละ 1 ต่อการมาแต่ละครั้ง
export const GOODS = [{ k: 'use', id: 'horn', name: 'แตรเรียกบอส', desc: 'เกจบอสเต็มทันทีทุกโซนที่ปลดล็อกแล้ว', cost: 5 }, { k: 'use', id: 'seal', name: 'ยันต์เรียกปลา Epic', desc: 'ออกเรือครั้งถัดไป มีปลา Epic ขึ้นไปว่ายรออยู่ 1 ตัว', cost: 4 }, { k: 'use', id: 'potion', name: 'ยาแห่งประสบการณ์', desc: 'เลเวลขึ้นทันที 1 เลเวล', cost: 5 }, { k: 'use', id: 'sack', name: 'ถุงเหรียญจมทะเล', desc: 'เหรียญก้อนใหญ่ตามด่านล่าสุดของคุณ', cost: 4 }, { k: 'use', id: 'star', name: 'กล่องเหยื่อต้องมนตร์', desc: 'เหยื่อดาวตก 12 และแก่นห้วงลึก 8', cost: 3 }];
