from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader']); c=b.new_context(viewport={'width':844,'height':350},device_scale_factor=2,has_touch=True,is_mobile=True); pg=c.new_page()
    er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:m.type=='error' and er.append(m.text)); pg.route('**/fonts.g*',lambda r:r.abort())
    pg.goto('http://localhost:8123/index.html#dev'); time.sleep(4); print(er); pg.screenshot(path='/home/claude/fish/prev/a1.png')
    pg.tap('#go'); time.sleep(1); pg.screenshot(path='/home/claude/fish/prev/a2.png')
    pg.evaluate("dev.sail('pond')"); time.sleep(1.5); pg.screenshot(path='/home/claude/fish/prev/a3.png'); print(er)
    b.close()
