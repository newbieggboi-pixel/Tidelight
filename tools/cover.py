from h import *
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':1200,'height':630}); pg=page(b,cloud=False,ctx=c); pg.evaluate("document.querySelector('#go').remove();document.querySelector('#login').remove();document.querySelector('#cloud').remove();dev.S.min=1080"); time.sleep(.8); pg.screenshot(path='/home/claude/fish/game/assets/cover.png'); b.close()
