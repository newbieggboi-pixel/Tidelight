from h import *; import sys   # ภาพหน้าท่าเรือหลายขนาดจอ เซฟที่เปิดครบทุกปุ่ม
from w5 import R as RICH
from statdb import q
q("delete from game.signups")
SZ=sys.argv[2:] or ['844x390','763x203','1024x768','1366x650','1920x1080']
with sync_playwright() as p:
    b=p.chromium.launch()
    for s in SZ:
        w,h=map(int,s.split('x')); er=[]; pg=page(b,w=w,h=h,er=er); pg.evaluate(RICH); pg.evaluate("dev.S.made=true;dev.S.xp=9e5;dev.S.seen=[];dev.home()"); pg.wait_for_timeout(1500); pg.evaluate("dev.U.isOpen()&&dev.U.close()"); pg.wait_for_timeout(3600); pg.screenshot(path=P+f'hb_{sys.argv[1]}_{s}.png'); er and print(s,er[:4]); pg.context.close()
    b.close()
