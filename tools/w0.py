from w1 import *
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; pg=page(b,er=er); pg.evaluate(R); pg.tap('#go'); time.sleep(1); pg.evaluate("dev.sail('xmas')"); time.sleep(4); print(er, pg.evaluate("[dev.F.on,dev.F.phase,dev.F.z&&dev.F.z.id,document.querySelector('#modal').innerText.slice(0,200),document.querySelector('#toast').innerText]")); b.close()
