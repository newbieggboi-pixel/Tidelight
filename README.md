# Tidelight

**รับช่วงพัฒนาต่อ อ่านก่อน:** [AGENTS.md](AGENTS.md) (กฎ) → [HANDOVER.md](HANDOVER.md) (ระบบและวิธีรัน) → [GAME_DESIGN.md](GAME_DESIGN.md) → [ART_GUIDE.md](ART_GUIDE.md) · รายชื่อปลา [docs/FISH_LIST.md](docs/FISH_LIST.md)

เกมตกปลาพิกเซลอาร์ต 2D เล่นบนเว็บและมือถือแนวนอน: 6 โซน 120 ชนิด 4 ฤดู เบ็ด 14 คัน

- `public/` ตัวเกม (เว็บสแตติก ไม่ต้อง build) Render เผยแพร่จากโฟลเดอร์นี้
- `public/data/` ข้อมูลที่แก้ได้: ปลา (`fish.js`) โซน (`zones.js`) เบ็ดและเควสมาริน (`rods.js`) ฤดูกับเหตุการณ์ (`events.js`) อุปกรณ์กับเหยื่อ (`gear.js`)
- `public/assets/` ภาพ PNG แทนไฟล์ชื่อเดิมขนาดเฟรมเดิมได้เลย
- `server/` SQL ของเซฟคลาวด์ (Supabase)
- `tools/` สคริปต์วาดภาพ และ `sim2.mjs` จำลองสมดุลการสู้ปลา

เปิดในเครื่อง: `python3 -m http.server -d public`

## รุ่น 3
- `data/fish3.js` ปลาเพิ่มบ่อละ 8 ชนิด + คริสต์มาส 12, `data/bosses.js` บอส 7 ตัว, `data/deco.js` ของแต่ง, `data/trip.js` พร/จุดลับ/เหตุการณ์สุ่ม, `data/xmas.js` ด่านคริสต์มาส (แก้วันเปิด-ปิดที่ `XMAS`)
- `js/trip.js` เที่ยวแบบ roguelite, `js/net.js` ห้องเพื่อนผ่าน Supabase Realtime + เทรด, `js/ui2.js` หน้าต่างใหม่
- `server/002_rooms_and_trades.sql` ฟังก์ชัน `tl_room`, `tl_trade`, `tl_trade_end`
- `tools/simboss.mjs` จำลองสมดุลบอส

## รุ่น 4
- `data/look.js` + `js/avatar.js` + `tools/avatar.py` ตัวละครแบบเปลี่ยนสี/ชิ้นส่วนได้, `data/merchant.js` พ่อค้าลึกลับ (เวลามา ราคา ของ), `data/unlock.js` ลำดับเปิดปุ่มผู้เล่นใหม่, `js/ui3.js` หน้าต่างใหม่
- `server/003_topups.sql` ตารางยอดเติมรูบี้ (เขียนได้เฉพาะฝั่งเซิร์ฟเวอร์) และ `tl_topups` ยังไม่ได้ต่อระบบรับเงิน
