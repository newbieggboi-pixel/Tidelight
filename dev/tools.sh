#!/bin/sh
# เตรียมสคริปต์วาดภาพและชุดทดสอบเดิมให้รันได้จากโฟลเดอร์นี้ (ของเดิมเขียนที่อยู่ไฟล์ตายตัว จึงทำสำเนาแล้วเปลี่ยนที่อยู่ให้)
#   sh dev/tools.sh          ภาพที่สร้างจะลง .work/game ซึ่งเป็นสำเนา ไม่ทับเกมจริง
#   แล้วรัน เช่น  cd .work/tools && python3 harbor2.py   ผลอยู่ที่ .work/game/assets และภาพตรวจอยู่ที่ .work/prev
set -e; ROOT=$(cd "$(dirname "$0")/.." && pwd); W=$ROOT/.work; PG=${TL_PG:-/tmp/tidelight-pg}
rm -rf "$W"; mkdir -p "$W/prev"; cp -R "$ROOT/tools" "$W/tools"; cp -R "$ROOT/tools/ref" "$W/ref"; cp -R "$ROOT/public" "$W/game"; cp -R "$ROOT/public" "$W/public"; cp -R "$ROOT/server" "$ROOT/notify" "$W/"; echo '{"type":"module"}' > "$W/package.json"
find "$W/tools" \( -name '*.py' -o -name '*.mjs' \) | while read -r f; do sed -e "s#/home/claude/tidelight#$W#g" -e "s#/home/claude/fish#$W#g" -e "s#-h /tmp/pg#-h $PG#g" -e "s#/tmp/pg#$PG#g" "$f" > "$f.t"; mv "$f.t" "$f"; done
echo "พร้อมที่ $W"
