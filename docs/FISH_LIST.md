# รายชื่อปลาทั้งหมด 180 ชนิด

สร้างจาก `public/data/fish.js` และ `public/data/fish3.js` โดยตรง ถ้าข้อมูลสองที่ไม่ตรงกัน ให้ยึดโค้ด

- ชั้น: 0 ตื้น, 1 กลาง, 2 ลึก (ระยะเมตรดูที่ `tiers` ใน `public/data/zones.js`)
- แรงดึง: ค่า `fight.pull` เทียบกับแรงสู้ของเบ็ด (`power`)
- ปลาบึงคริสต์มาส ราคาและแรงดึงปรับตามผู้เล่น ค่าในตารางเป็นค่าตั้งต้น

## บึงริมหมู่บ้าน (`pond`) 28 ชนิด

| รหัส | ชื่อ | ระดับ | ชั้น | ออกหากิน | ราคา | น้ำหนักเฉลี่ย (กก.) | นิสัยสู้ | แรงดึง | เหยื่อที่ชอบ |
|---|---|---|---|---|---|---|---|---|---|
| `minnow` | ปลาซิวใบไผ่ | Common | 0 | ทุกเวลา | 14 | 0.05 | steady | 0.25 | worm, dough, shrimp |
| `lotus` | ปลาบัวกลีบ | Common | 0 | กลางวัน | 20 | 0.3 | steady | 0.38 | worm, dough, shrimp |
| `tadpole` | ลูกอ๊อดท้องโต | Common | 0 | ทุกเวลา | 20 | 0.04 | steady | 0.34 | worm, dough |
| `rice` | ปลาข้าวเปลือก | Common | 0 | กลางวัน | 20 | 0.02 | steady | 0.34 | dough, worm |
| `guppy` | ปลาหางนกยูงพัด | Common | 0 | ทุกเวลา | 20 | 0.02 | dart | 0.34 | worm, dough |
| `catfish` | ปลาดุกหนวดโคลน | Common | 1 | ทุกเวลา | 42 | 1.4 | dive | 0.62 | worm, dough, shrimp |
| `loach` | ปลาหมูลายเสื่อ | Common | 2 | ทุกเวลา | 35 | 0.3 | dive | 0.6 | worm, shrimp |
| `padcrab` | ปูนาแดง | Common | 2 | ทุกเวลา | 35 | 0.12 | stopgo | 0.6 | worm, shrimp |
| `umbrella` | ปลาร่มใบบอน | Uncommon | 0 | ทุกเวลา · ฝนตก | 35 | 0.4 | steady | 0.42 | worm, shrimp |
| `silk` | ปลากระดี่เส้นไหม | Uncommon | 0 | กลางวัน | 35 | 0.2 | steady | 0.42 | dough, shrimp |
| `jarfrog` | กบโอ่งขาเหยียด | Uncommon | 0 | ทุกเวลา | 35 | 0.5 | jump | 0.42 | worm, shrimp |
| `glass` | ปลากระจก | Uncommon | 1 | กลางวัน | 68 | 0.25 | dart | 0.55 | shrimp, worm, glow |
| `snake` | ปลาช่อนหลังมอส | Uncommon | 1 | ทุกเวลา | 98 | 3.2 | dart | 0.98 | shrimp, lure, worm |
| `maple` | ปลาใบเมเปิล | Uncommon | 1 | ทุกเวลา · ฤดูใบไม้ร่วง | 45 | 0.6 | dart | 0.57 | shrimp, dough |
| `gar` | ปลาเข้ปากยาว | Uncommon | 1 | ทุกเวลา | 45 | 5 | dart | 0.57 | shrimp, lure |
| `softshell` | ตะพาบฝาหม้อ | Uncommon | 2 | ทุกเวลา | 60 | 4 | stopgo | 0.76 | worm, shrimp |
| `betta` | ปลากัดม่านไฟ | Rare | 0 | เช้า-เย็น | 80 | 0.03 | dart | 0.57 | shrimp, worm |
| `firefly` | ปลาหิ่งห้อย | Rare | 1 | กลางคืน · ฤดูร้อน | 105 | 0.05 | shy | 0.77 | glow, shrimp |
| `dew` | ปลาน้ำค้างแข็ง | Rare | 1 | ทุกเวลา · ฤดูหนาว | 105 | 0.7 | stopgo | 0.77 | shrimp, glow |
| `coin` | คาร์ปเงินล้าน | Rare | 1 | กลางวัน | 105 | 8 | steady | 0.77 | dough, worm |
| `moon` | ปลาโคมจันทร์ | Rare | 2 | กลางคืน | 260 | 1.8 | shy | 1.5 | glow, shrimp |
| `padray` | กระเบนใบบัว | Rare | 2 | ทุกเวลา | 135 | 6 | glide | 1.02 | worm, shrimp |
| `sakura` | ปลาคาร์ปซากุระ | Epic | 1 | กลางวัน · ฤดูใบไม้ผลิ | 230 | 6 | glide | 0.99 | dough, star |
| `teapot` | ปลากาน้ำชาลายคราม | Epic | 1 | ทุกเวลา · หมอก | 230 | 4 | inflate | 0.99 | dough, shrimp |
| `jade` | ราชาบึงหยก | Epic | 2 | ทุกเวลา | 820 | 24 | dive | 2.35 | lure, shrimp, star |
| `bolt` | ปลาไหลสายฟ้า | Epic | 2 | ทุกเวลา · พายุ | 300 | 12 | dart | 1.32 | lure, shrimp |
| `swan` | หงส์น้ำเก้าหาง | Legendary | 0 | ทุกเวลา · เทศกาล | 440 | 14 | glide | 0.88 | star, dough |
| `naga` | พญานาคน้อย | Legendary | 2 | กลางคืน · จันทร์เต็มดวง | 750 | 30 | titan | 1.59 | star, glow |

## แนวปะการัง (`reef`) 28 ชนิด

| รหัส | ชื่อ | ระดับ | ชั้น | ออกหากิน | ราคา | น้ำหนักเฉลี่ย (กก.) | นิสัยสู้ | แรงดึง | เหยื่อที่ชอบ |
|---|---|---|---|---|---|---|---|---|---|
| `candy` | ปลาลูกกวาด | Common | 0 | กลางวัน | 66 | 0.4 | dart | 0.82 | dough, shrimp, worm |
| `layer` | ปลาการ์ตูนขนมชั้น | Common | 0 | ทุกเวลา | 95 | 0.1 | steady | 0.96 | dough, shrimp |
| `spindle` | ปลากระสวยเงิน | Common | 0 | ทุกเวลา | 95 | 0.12 | dart | 0.96 | shrimp, dough |
| `cleaner` | กุ้งมดแดงช่างทำความสะอาด | Common | 0 | ทุกเวลา | 95 | 0.03 | jump | 0.96 | shrimp, worm |
| `puffer` | ปักเป้าเม่นส้ม | Common | 1 | ทุกเวลา | 118 | 1.2 | inflate | 1.15 | shrimp, dough, worm |
| `milkbox` | ปลากล่องนม | Common | 1 | ทุกเวลา | 125 | 0.6 | steady | 1.3 | dough, shrimp |
| `bluetang` | บลูแทงใบพาย | Common | 1 | ทุกเวลา | 125 | 0.6 | dart | 1.3 | dough, shrimp |
| `goat` | ปลาแพะเคราทอง | Common | 2 | ทุกเวลา | 160 | 1.3 | dive | 1.73 | worm, shrimp |
| `horse` | ม้าน้ำมงกุฎปะการัง | Uncommon | 0 | ทุกเวลา | 165 | 0.2 | steady | 0.9 | shrimp, glow |
| `lampjelly` | แมงกะพรุนโคมไฟ | Uncommon | 0 | กลางคืน | 150 | 0.8 | glide | 1.2 | glow, shrimp |
| `parrot` | ปลานกแก้วเจ็ดสี | Uncommon | 1 | กลางวัน | 200 | 3.2 | dart | 1.62 | dough, shrimp |
| `batik` | ปลาวัวผ้าปาเต๊ะ | Uncommon | 1 | ทุกเวลา | 200 | 2.4 | stopgo | 1.62 | shrimp, lure |
| `zebracuttle` | หมึกกระดองจุดหมึก | Uncommon | 1 | ทุกเวลา | 200 | 1.6 | ink | 1.62 | shrimp, squid |
| `rainbowocto` | หมึกสายรุ้งพรางตัว | Uncommon | 2 | กลางคืน | 260 | 3 | ink | 2.16 | shrimp, glow |
| `skirt` | ทากทะเลกระโปรงบาน | Uncommon | 2 | ทุกเวลา | 260 | 0.3 | steady | 2.16 | worm, dough |
| `leafy` | มังกรทะเลใบไม้ | Rare | 0 | กลางวัน · ฤดูใบไม้ผลิ | 340 | 0.4 | steady | 1.62 | shrimp, glow |
| `ray` | กระเบนคลุมดาว | Rare | 1 | กลางคืน | 430 | 16 | glide | 2.3 | glow, shrimp, lure |
| `napoleon` | นโปเลียนหน้าผากโหนก | Rare | 1 | กลางวัน | 445 | 60 | stopgo | 2.19 | shrimp, squid |
| `stone` | ปลาเกราะหิน | Rare | 2 | ทุกเวลา | 560 | 28 | stopgo | 3.3 | lure, shrimp, worm |
| `lion` | ปลาสิงโตพัดญี่ปุ่น | Rare | 2 | ทุกเวลา | 580 | 1.4 | inflate | 2.92 | shrimp, lure |
| `fivecolor` | ปลาไหลเบญจรงค์ | Rare | 2 | ทุกเวลา | 580 | 5 | dart | 2.92 | shrimp, glow |
| `sail` | กระโทงครีบอรุณ | Epic | 1 | เช้า-เย็น | 1,250 | 46 | jump | 3.8 | lure, star, shrimp |
| `siren` | ปลานางเงือก | Epic | 1 | กลางคืน · น้ำเรืองแสง | 990 | 14 | glide | 2.83 | glow, star |
| `porcelain` | กระเบนกระเบื้องเคลือบ | Epic | 1 | เช้า-เย็น | 990 | 48 | glide | 2.83 | shrimp, glow |
| `ink` | ปลาอสรพิษหมึก | Epic | 2 | กลางคืน | 1,600 | 34 | ink | 4.2 | glow, lure, star |
| `isle` | เต่าเกาะมรกต | Legendary | 1 | ทุกเวลา · สุริยุปราคา | 2,470 | 520 | titan | 3.4 | star, dough |
| `phoenix` | หงส์ปะการังเพลิง | Legendary | 1 | กลางวัน · ฤดูร้อน | 2,470 | 55 | jump | 3.4 | star, lure |
| `whale` | วาฬดาวตก | Legendary | 2 | ทุกเวลา · ฝนดาวตก | 7,500 | 1,200 | titan | 6.6 | star, glow |

## ทะเลเปิด (`sea`) 28 ชนิด

| รหัส | ชื่อ | ระดับ | ชั้น | ออกหากิน | ราคา | น้ำหนักเฉลี่ย (กก.) | นิสัยสู้ | แรงดึง | เหยื่อที่ชอบ |
|---|---|---|---|---|---|---|---|---|---|
| `flying` | ปลาบินใบหลิว | Common | 0 | ทุกเวลา | 290 | 0.4 | jump | 2.56 | shrimp, dough |
| `wavy` | ปลาทูลายคลื่น | Common | 0 | ทุกเวลา | 290 | 0.8 | dart | 2.56 | shrimp, dough |
| `needle` | ปลาเข็มเงินยักษ์ | Common | 0 | กลางวัน | 290 | 2.2 | dart | 2.56 | shrimp, lure |
| `skip` | ปลาโอลายเสือ | Common | 0 | ทุกเวลา | 290 | 5 | dart | 2.56 | shrimp, lure |
| `mahi` | ปลาอีโต้มอญทอง | Common | 1 | ทุกเวลา | 375 | 11 | jump | 3.46 | squid, lure |
| `ironjack` | ปลามงเกราะเหล็ก | Common | 1 | ทุกเวลา | 375 | 14 | stopgo | 3.46 | squid, shrimp |
| `starsquid` | หมึกกล้วยโปร่งดาว | Common | 1 | กลางคืน | 375 | 4 | ink | 3.46 | glow, squid |
| `moonjelly` | แมงกะพรุนพระจันทร์ | Common | 1 | ทุกเวลา | 375 | 4 | glide | 3.46 | glow, shrimp |
| `mola` | ปลาพระอาทิตย์ | Uncommon | 0 | กลางวัน | 465 | 420 | inflate | 3.2 | dough, squid |
| `leather` | เต่ามะเฟืองคลื่น | Uncommon | 0 | ทุกเวลา | 465 | 300 | glide | 3.2 | squid, dough |
| `sparrow` | ปลานกกระจอกร่อน | Uncommon | 0 | กลางวัน | 465 | 1.2 | jump | 3.2 | shrimp, dough |
| `tuna` | ทูน่าครีบเหลือง | Uncommon | 1 | ทุกเวลา | 605 | 60 | dive | 4.32 | squid, lure |
| `flathat` | เหาฉลามหมวกแบน | Uncommon | 1 | ทุกเวลา | 605 | 5 | stopgo | 4.32 | shrimp, squid |
| `barracuda` | บาราคูด้าเขี้ยวเงิน | Uncommon | 1 | ทุกเวลา | 605 | 24 | dart | 4.32 | lure, squid |
| `opah` | ปลาพระจันทร์แดง | Uncommon | 2 | ทุกเวลา | 790 | 70 | dive | 5.76 | squid, lure |
| `hammerhead` | ฉลามหัวค้อนคู่ | Rare | 1 | ทุกเวลา | 1,355 | 260 | dart | 5.83 | squid, lure |
| `blade` | ดาบสมุทร | Rare | 1 | กลางวัน | 1,355 | 180 | jump | 5.83 | lure, squid |
| `cloudray` | กระเบนปีกเมฆ | Rare | 1 | กลางวัน · ฤดูร้อน | 1,355 | 700 | glide | 5.83 | shrimp, squid |
| `starshark` | ฉลามวาฬลายดวงดาว | Rare | 1 | ทุกเวลา | 1,355 | 8,000 | glide | 5.83 | glow, shrimp |
| `oar` | ปลาริบบิ้นพญา | Rare | 2 | ทุกเวลา · หมอก | 1,775 | 90 | glide | 7.78 | squid, star |
| `grouper` | เก๋ายักษ์โขดหิน | Rare | 2 | ทุกเวลา | 1,775 | 220 | titan | 7.78 | squid, shrimp |
| `stormmarlin` | มาร์ลินสายฟ้า | Epic | 1 | ทุกเวลา · พายุ | 3,015 | 380 | jump | 7.56 | lure, star |
| `thresher` | ฉลามหางเคียวจันทร์ | Epic | 1 | กลางคืน | 3,015 | 340 | jump | 7.56 | squid, lure |
| `tigershark` | ฉลามเสือคำราม | Epic | 2 | กลางคืน | 3,945 | 640 | dive | 10.08 | squid, lure |
| `loong` | มังกรจีบสมุทร | Epic | 2 | ทุกเวลา · ฤดูร้อน | 3,945 | 240 | titan | 10.08 | star, squid |
| `raindragon` | มังกรเมฆฝน | Legendary | 0 | ทุกเวลา · ฝนตก | 5,800 | 900 | titan | 6.72 | star, squid |
| `orca` | วาฬเพชฌฆาตหยินหยาง | Legendary | 1 | ทุกเวลา · ปลาอพยพ | 7,540 | 5,200 | titan | 9.07 | squid, star |
| `leviathan` | เลวีอาธานคลื่น | Mythic | 2 | ทุกเวลา · สุริยุปราคา | 22,185 | 18,000 | titan | 14.4 | star, abyss |

## ทะเลหนาว (`ice`) 28 ชนิด

| รหัส | ชื่อ | ระดับ | ชั้น | ออกหากิน | ราคา | น้ำหนักเฉลี่ย (กก.) | นิสัยสู้ | แรงดึง | เหยื่อที่ชอบ |
|---|---|---|---|---|---|---|---|---|---|
| `tuxedo` | ปลาทักซิโด้ | Common | 0 | ทุกเวลา | 620 | 1.2 | dart | 4.32 | shrimp, dough |
| `snowscale` | เฮร์ริงเกล็ดหิมะ | Common | 0 | ทุกเวลา | 620 | 0.5 | dart | 4.32 | shrimp, dough |
| `snowball` | ปักเป้าก้อนหิมะ | Common | 0 | ทุกเวลา | 620 | 2 | inflate | 4.32 | dough, shrimp |
| `krill` | คริลล์ประกายชมพู | Common | 0 | ทุกเวลา | 620 | 0.05 | jump | 4.32 | dough, worm |
| `cod` | ค็อดเครายาว | Common | 1 | ทุกเวลา | 805 | 12 | dive | 5.83 | shrimp, squid |
| `clearblood` | ปลาเลือดใส | Common | 1 | ทุกเวลา | 805 | 4 | steady | 5.83 | shrimp, glow |
| `capelin` | แคปลินเงิน | Common | 1 | ทุกเวลา | 805 | 0.2 | dart | 5.83 | shrimp, worm |
| `snowcrab` | ปูหิมะขายาว | Common | 2 | ทุกเวลา | 1,055 | 9 | stopgo | 7.78 | squid, worm |
| `aurorasalmon` | แซลมอนแสงเหนือ | Uncommon | 0 | ทุกเวลา · ฤดูใบไม้ร่วง | 990 | 16 | jump | 5.4 | shrimp, lure |
| `sealfish` | ปลาแมวน้ำจุดขนม | Uncommon | 0 | ทุกเวลา | 990 | 70 | glide | 5.4 | squid, shrimp |
| `crystaljelly` | แมงกะพรุนผลึก | Uncommon | 1 | ทุกเวลา | 1,290 | 8 | glide | 7.29 | glow, squid |
| `rabbitsquid` | หมึกหูกระต่าย | Uncommon | 1 | ทุกเวลา | 1,290 | 6 | ink | 7.29 | shrimp, glow |
| `halibut` | ตาเดียวแผ่นน้ำแข็ง | Uncommon | 2 | ทุกเวลา | 1,685 | 110 | stopgo | 9.72 | squid, shrimp |
| `wolf` | ปลาหมาป่าฟันน้ำแข็ง | Uncommon | 2 | ทุกเวลา | 1,685 | 40 | dart | 9.72 | squid, lure |
| `iceeel` | ปลาไหลน้ำแข็งใส | Uncommon | 2 | ทุกเวลา | 1,685 | 9 | shy | 9.72 | glow, shrimp |
| `narwhal` | นาร์วาฬเขาเกลียว | Rare | 0 | ทุกเวลา | 2,230 | 1,400 | dive | 7.29 | squid, star |
| `sealion` | สิงโตทะเลครีบฟ้า | Rare | 0 | กลางวัน | 2,230 | 260 | dart | 7.29 | shrimp, squid |
| `prismsquid` | หมึกคริสตัล | Rare | 1 | กลางคืน | 2,900 | 60 | ink | 9.84 | glow, squid |
| `icepiranha` | ปิรันย่าน้ำแข็ง | Rare | 1 | ทุกเวลา | 2,900 | 14 | dart | 9.84 | squid, lure |
| `sturgeon` | สเตอร์เจียนเกราะหยก | Rare | 2 | ทุกเวลา | 3,795 | 480 | stopgo | 13.12 | worm, squid |
| `elder` | ฉลามพันปี | Rare | 2 | ทุกเวลา | 3,795 | 900 | titan | 13.12 | squid, abyss |
| `walrus` | ปลางาวอลรัส | Epic | 1 | ทุกเวลา | 6,450 | 1,500 | stopgo | 12.76 | squid, shrimp |
| `auroraray` | กระเบนแสงเหนือ | Epic | 1 | กลางคืน · แสงเหนือ | 6,450 | 820 | glide | 12.76 | glow, star |
| `yeti` | ปลาเยติขนหิมะ | Epic | 2 | ทุกเวลา · หิมะ | 8,430 | 620 | inflate | 17.01 | squid, abyss |
| `glacierturtle` | เต่าธารน้ำแข็ง | Epic | 2 | ทุกเวลา | 8,430 | 900 | titan | 17.01 | squid, dough |
| `pearl` | วาฬไข่มุกขาว | Legendary | 1 | ทุกเวลา · ฤดูหนาว | 16,120 | 9,000 | titan | 15.31 | star, squid |
| `selkie` | เซลเคียราตรี | Legendary | 1 | กลางคืน · แสงเหนือ | 16,120 | 120 | shy | 15.31 | star, glow |
| `mammoth` | มัจฉาแมมมอธ | Mythic | 2 | ทุกเวลา · หิมะ | 47,430 | 24,000 | titan | 24.3 | abyss, star |

## เขตใต้ทะเลลึก (`deep`) 28 ชนิด

| รหัส | ชื่อ | ระดับ | ชั้น | ออกหากิน | ราคา | น้ำหนักเฉลี่ย (กก.) | นิสัยสู้ | แรงดึง | เหยื่อที่ชอบ |
|---|---|---|---|---|---|---|---|---|---|
| `tinylamp` | ปลาตะเกียงจิ๋ว | Common | 0 | ทุกเวลา | 1,250 | 0.1 | dart | 6.72 | glow, shrimp |
| `hatchet` | ปลาขวานเงิน | Common | 0 | ทุกเวลา | 1,250 | 0.2 | steady | 6.72 | shrimp, glow |
| `crownjelly` | แมงกะพรุนมงกุฎแดง | Common | 0 | ทุกเวลา | 1,250 | 6 | glide | 6.72 | glow, abyss |
| `neon` | ปลาหลอดไฟนีออน | Common | 0 | ทุกเวลา | 1,250 | 0.02 | dart | 6.72 | glow, worm |
| `viper` | ปลาไวเปอร์เขี้ยวเข็ม | Common | 1 | ทุกเวลา | 1,625 | 3 | dart | 9.07 | glow, squid |
| `flameshrimp` | กุ้งเปลวแดง | Common | 1 | ทุกเวลา | 1,625 | 2 | jump | 9.07 | worm, shrimp |
| `inksaw` | ฟันเลื่อยน้ำหมึก | Common | 1 | ทุกเวลา | 1,625 | 180 | dart | 9.07 | squid, shrimp |
| `rattail` | ปลาหางหนูหัวโต | Common | 2 | ทุกเวลา | 2,125 | 14 | dive | 12.1 | squid, shrimp |
| `nautil` | หอยงวงช้างโบราณ | Uncommon | 0 | ทุกเวลา | 2,000 | 9 | stopgo | 8.4 | shrimp, squid |
| `violetangler` | ปลาตกเบ็ดโคมม่วง | Uncommon | 1 | ทุกเวลา | 2,600 | 30 | inflate | 11.34 | squid, glow |
| `pouch` | ปลาปากถุง | Uncommon | 1 | ทุกเวลา | 2,600 | 12 | glide | 11.34 | squid, abyss |
| `dumbo` | หมึกหูช้าง | Uncommon | 1 | ทุกเวลา | 2,600 | 10 | ink | 11.34 | shrimp, glow |
| `sirenjelly` | แมงกะพรุนไซเรน | Uncommon | 1 | ทุกเวลา | 2,600 | 30 | glide | 11.34 | glow, abyss |
| `tripod` | ปลาสามขาหยั่ง | Uncommon | 2 | ทุกเวลา | 3,400 | 4 | stopgo | 15.12 | shrimp, worm |
| `glasscuke` | แตงกวาทะเลแก้ว | Uncommon | 2 | ทุกเวลา | 3,400 | 2 | steady | 15.12 | worm, glow |
| `glasshead` | ปลาหัวแก้ว | Rare | 1 | ทุกเวลา | 5,850 | 3 | shy | 15.31 | glow, shrimp |
| `blackdragon` | มังกรดำไฟแดง | Rare | 1 | กลางคืน | 5,850 | 40 | dart | 15.31 | glow, abyss |
| `lighthouse` | ฉลามโคมประภาคาร | Rare | 1 | ทุกเวลา | 5,850 | 460 | titan | 15.31 | squid, glow |
| `goblin` | ฉลามก็อบลินจมูกดาบ | Rare | 2 | ทุกเวลา | 7,650 | 330 | dart | 20.41 | squid, abyss |
| `vampire` | หมึกแวมไพร์ผ้าคลุม | Rare | 2 | ทุกเวลา · หมอก | 7,650 | 45 | ink | 20.41 | glow, squid |
| `spineel` | ปลาไหลกระดูกไฟฟ้า | Rare | 2 | ทุกเวลา | 7,650 | 70 | dart | 20.41 | abyss, glow |
| `jadenaut` | หอยงวงช้างมรกต | Epic | 0 | ทุกเวลา | 10,000 | 90 | stopgo | 14.7 | squid, star |
| `wraith` | ปลาวิญญาณผ้าขาว | Epic | 1 | กลางคืน · จันทร์เต็มดวง | 13,000 | 60 | shy | 19.85 | glow, star |
| `coela` | ซีลาแคนท์นักรบโบราณ | Epic | 2 | ทุกเวลา | 17,000 | 380 | stopgo | 26.46 | squid, abyss |
| `isopod` | ไอโซพอดเกราะเหล็ก | Epic | 2 | ทุกเวลา | 17,000 | 300 | stopgo | 26.46 | worm, squid |
| `goldeye` | หมึกมหึมาตาทอง | Legendary | 1 | ทุกเวลา · พายุ | 32,500 | 2,800 | ink | 23.81 | squid, abyss |
| `ivory` | ผู้เฝ้านครงาช้าง | Legendary | 1 | ทุกเวลา · ฤดูหนาว | 32,500 | 9,000 | titan | 23.81 | abyss, star |
| `clockwork` | มัจฉากลจักรแอตแลนติส | Mythic | 2 | ทุกเวลา · น้ำเรืองแสง | 95,625 | 15,000 | titan | 37.8 | abyss, star |

## ร่องลึกมหาสมุทร (`trench`) 28 ชนิด

| รหัส | ชื่อ | ระดับ | ชั้น | ออกหากิน | ราคา | น้ำหนักเฉลี่ย (กก.) | นิสัยสู้ | แรงดึง | เหยื่อที่ชอบ |
|---|---|---|---|---|---|---|---|---|---|
| `ember` | ปลาถ่านคุกรุ่น | Common | 0 | ทุกเวลา | 2,600 | 60 | dart | 9.6 | abyss, squid |
| `glowbone` | ปลากระดูกเรืองแสง | Common | 0 | ทุกเวลา | 2,600 | 40 | dart | 9.6 | glow, abyss |
| `batfish` | ค้างคาวห้วงมืด | Common | 0 | ทุกเวลา | 2,600 | 150 | dart | 9.6 | squid, abyss |
| `razor` | ปลาใบมีดดำ | Common | 1 | ทุกเวลา | 3,380 | 120 | jump | 12.96 | lure, squid |
| `maskeel` | ปลาไหลหน้ากาก | Common | 1 | ทุกเวลา | 3,380 | 90 | dart | 12.96 | squid, abyss |
| `blindlamp` | ปลาโคมยักษ์ตาบอด | Common | 1 | ทุกเวลา | 3,380 | 700 | inflate | 12.96 | squid, glow |
| `meteorite` | ปลาหินอุกกาบาต | Common | 2 | ทุกเวลา | 4,420 | 1,300 | stopgo | 17.28 | lure, abyss |
| `lavashrimp` | กุ้งลาวา | Common | 2 | ทุกเวลา | 4,420 | 90 | jump | 17.28 | abyss, squid |
| `shadowray` | กระเบนเงามาร | Uncommon | 0 | ทุกเวลา | 4,160 | 900 | glide | 12 | abyss, glow |
| `starjelly` | แมงกะพรุนดาวฤกษ์ | Uncommon | 0 | ทุกเวลา | 4,160 | 700 | glide | 12 | glow, star |
| `frill` | ฉลามครุยบรรพกาล | Uncommon | 1 | ทุกเวลา | 5,410 | 380 | dive | 16.2 | squid, abyss |
| `eclipsenaut` | หอยงวงช้างสุริยคราส | Uncommon | 1 | ทุกเวลา | 5,410 | 1,600 | stopgo | 16.2 | squid, lure |
| `cyclops` | ตาเดียวพันปี | Uncommon | 1 | ทุกเวลา | 5,410 | 1,200 | inflate | 16.2 | glow, abyss |
| `fortress` | เต่าปราสาทหิน | Uncommon | 2 | ทุกเวลา | 7,070 | 9,000 | stopgo | 21.6 | abyss, squid |
| `ironjaw` | ดังเคิลกรามเหล็ก | Uncommon | 2 | ทุกเวลา | 7,070 | 3,600 | dart | 21.6 | lure, squid |
| `plesio` | เพลซิโอซอร์คอยาว | Rare | 0 | ทุกเวลา | 9,360 | 4,200 | glide | 16.2 | squid, abyss |
| `megalodon` | เมกาโลดอน | Rare | 1 | ทุกเวลา | 12,170 | 48,000 | titan | 21.87 | squid, abyss |
| `amethyst` | มัจฉาผลึกอเมทิสต์ | Rare | 1 | ทุกเวลา | 12,170 | 1,900 | stopgo | 21.87 | glow, lure |
| `wyvernray` | กระเบนปีกมังกร | Rare | 1 | ทุกเวลา | 12,170 | 3,800 | glide | 21.87 | abyss, squid |
| `youngkraken` | คราเคนวัยเยาว์ | Rare | 2 | ทุกเวลา | 15,910 | 5,200 | ink | 29.16 | squid, abyss |
| `tyranno` | ไทแรนโนมัจฉา | Rare | 2 | ทุกเวลา | 15,910 | 9,500 | titan | 29.16 | squid, lure |
| `warhorse` | ม้าน้ำสงครามโบราณ | Epic | 0 | ทุกเวลา | 20,800 | 3,200 | stopgo | 21 | lure, abyss |
| `bonewhale` | วาฬโครงกระดูก | Epic | 1 | กลางคืน | 27,040 | 30,000 | titan | 28.35 | abyss, glow |
| `warlord` | เทพสงครามสามง่าม | Epic | 1 | ทุกเวลา · พายุ | 27,040 | 4,400 | jump | 28.35 | lure, star |
| `magmadragon` | มังกรลาวา | Epic | 2 | ทุกเวลา · ฤดูร้อน | 35,360 | 8,800 | titan | 37.8 | abyss, lure |
| `worldserpent` | งูโลกผู้กัดหาง | Legendary | 1 | ทุกเวลา · พายุ | 67,600 | 70,000 | titan | 34.02 | abyss, star |
| `kraken` | คราเคนราชันย์ | Legendary | 2 | ทุกเวลา · จันทร์เต็มดวง | 88,400 | 90,000 | ink | 45.36 | abyss, star |
| `stareater` | ปฐมมัจฉา ผู้กลืนดวงดาว | Mythic | 2 | ทุกเวลา · ฝนดาวตก | 198,900 | 999,000 | titan | 54 | star, abyss |

## บึงคริสต์มาส (`xmas`) 12 ชนิด

| รหัส | ชื่อ | ระดับ | ชั้น | ออกหากิน | ราคา | น้ำหนักเฉลี่ย (กก.) | นิสัยสู้ | แรงดึง | เหยื่อที่ชอบ |
|---|---|---|---|---|---|---|---|---|---|
| `ginger` | ปลาขนมปังขิง | Common | 0 | ทุกเวลา | 100 | 0.3 | dart | 0.34 | dough, worm |
| `bauble` | ปลาลูกบอลคริสต์มาส | Common | 1 | ทุกเวลา | 130 | 0.25 | inflate | 0.45 | dough, shrimp |
| `stocking` | ปลาถุงเท้าแดง | Common | 1 | ทุกเวลา | 130 | 0.8 | stopgo | 0.45 | worm, dough |
| `candycane` | ปลาไหลแคนดี้เคน | Common | 2 | ทุกเวลา | 170 | 1.2 | dart | 0.6 | dough, worm |
| `flakejelly` | แมงกะพรุนเกล็ดหิมะ | Uncommon | 0 | ทุกเวลา | 160 | 2 | glide | 0.42 | glow, dough |
| `snowman` | ปักเป้าตุ๊กตาหิมะ | Uncommon | 1 | ทุกเวลา | 210 | 1.5 | inflate | 0.57 | dough, shrimp |
| `bellshrimp` | กุ้งจิงเกิลเบลล์ | Uncommon | 2 | ทุกเวลา | 270 | 0.2 | jump | 0.76 | shrimp, worm |
| `pinefish` | ปลาต้นสนประดับไฟ | Rare | 1 | ทุกเวลา | 470 | 9 | stopgo | 0.77 | dough, glow |
| `cabin` | เต่าบ้านหิมะ | Rare | 2 | ทุกเวลา | 610 | 120 | titan | 1.02 | shrimp, dough |
| `reindeer` | กวางเรนเดียร์ทะเล | Epic | 0 | ทุกเวลา | 800 | 140 | jump | 0.73 | lure, dough |
| `giftsled` | ปลาเลื่อนของขวัญ | Epic | 2 | ทุกเวลา | 1,360 | 300 | titan | 1.32 | star, dough |
| `angel` | นางฟ้าคริสต์มาส | Legendary | 1 | ทุกเวลา | 2,600 | 40 | glide | 1.19 | star, glow |
