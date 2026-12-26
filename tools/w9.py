from w5 import *; from statdb import q,J
BT="async(a)=>{const m=await import('/js/beat.js');await m.beat();return dev.SV.cloud.admin}"
with sync_playwright() as p:
    q("truncate game.staff,game.creds,game.google,game.tokens,game.tries,game.presence,game.tab_count,game.play_day,game.day_stat; delete from game.players; delete from game.signups; insert into game.day_stat(day) values(game.bkk(now()))")
    b=p.chromium.launch(); er=[]; log=[]; ctx=b.new_context(viewport={'width':844,'height':390},device_scale_factor=2,has_touch=True,is_mobile=True)
    pg=page(b,er=er,ctx=ctx); pg.on('request',lambda r:'tl_beat' in r.url and log.append((round(time.time()),r.post_data))); W=pg.wait_for_timeout
    pg.tap('#go'); W(700); pg.fill('#cn','ทดสอบ'); pg.tap('[data-a=made]'); W(1500); t0=time.time(); print('หลังสร้างตัว',q("select count(*) from game.presence"))
    pg.evaluate(OFF,False); pg.evaluate("dev.sail('pond')"); W(2500)
    for i in range(9): pg.evaluate(STEP,dict(n=60*200,stop='x')); W(600); pg.evaluate("document.querySelector('[data-a=keep]')?.click()"); W(150); pg.evaluate("document.querySelector('.bn')?.click();document.querySelector('[data-a=hpb]')?.click();document.querySelector('[data-a=shut]')?.click()")
    print('ปลาในเซฟ',pg.evaluate('dev.S.st.caught')); pg.evaluate(BT); print('ปลาในสถิติ',q("select fish,secs from game.play_day"))
    p2=page(b,er=er,ctx=ctx); p2.tap('#go'); W(1200); p2.evaluate(BT); print('เปิด 2 แท็บ: ออนไลน์',q("select count(*) from game.presence where seen>now()-interval '90 seconds'"),'บัญชี',q('select count(*) from game.players')); p2.close()
    W(max(0,int((62-(time.time()-t0))*1000))); print('ส่งเอง',[(a-log[0][0]) for a,_ in log],'วินาที'); print('เนื้อหา',{k:v for k,v in json.loads(log[-1][1]).items() if k!='p_code'})
    pg.evaluate("dev.U.close();dev.home();dev.U.open(dev.U.cogView)"); print('คนทั่วไปเห็นปุ่มสถิติ',pg.locator('[data-a=stats]').count())
    a=page(b,ctx=ctx,er=er); a.goto('http://localhost:8123/admin.html'); W(900); print('หน้าแอดมินก่อนได้สิทธิ์:',a.inner_text('#gate h1'),'/',a.inner_text('#gm'),'/ แอปโชว์',a.locator('#app').is_visible())
    q("insert into game.staff select id,'admin' from game.players"); pg.evaluate(BT); pg.evaluate("dev.U.open(dev.U.cogView)"); W(300); pg.screenshot(path=P+'s0.png'); print('แอดมินเห็นปุ่ม',pg.locator('[data-a=stats]').count()); pg.tap('[data-a=stats]'); pg.wait_for_selector('#app:not([hidden])'); W(600); a.close()
    m=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True,is_mobile=True,storage_state=ctx.storage_state()); 
    def adm(k,full=True):
        g=m.new_page(); g.on('pageerror',lambda e:er.append(str(e))); g.route('**/fonts.g*/**',lambda r:r.abort()); g.route('https://twnyilioisqvnpcrcsiw.supabase.co/**',rpc); g.goto('http://localhost:8123/admin.html'); g.wait_for_selector('#app:not([hidden])'); g.wait_for_timeout(400); g.screenshot(path=P+k+'.png',full_page=full); print(k,'ล้นจอ',g.evaluate('document.documentElement.scrollWidth-innerWidth')); return g
    adm('s1')
    q("insert into game.play_day select game.bkk(now())-d, md5('u'||((n*7+d*13)%60))::uuid,((n*7+d*13)%60)<14,400+n*40,n%9,(n%11=0)::int from generate_series(1,41) d, generate_series(1,18+(d*7)%23) n on conflict do nothing; insert into game.day_stat select game.bkk(now())-g,3+g%6,g%3,now()-g*interval '1 day' from generate_series(1,41) g")
    g=adm('s2'); g.locator('svg').nth(0).tap(position={'x':200,'y':80}); g.tap('[data-u=wau]'); g.wait_for_timeout(200); g.tap('[data-d="90"]'); g.wait_for_timeout(700); g.locator('svg').nth(3).tap(position={'x':250,'y':80}); g.click('summary'); g.screenshot(path=P+'s3.png',full_page=True); print(g.locator('.rd').nth(3).inner_text())
    print('errors',er); b.close()
