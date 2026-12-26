from w5 import *; from statdb import q,J   # หน้าบัญชีจากเบราว์เซอร์จริง + ฐานข้อมูลทดสอบในเครื่อง
q("truncate game.staff,game.creds,game.google,game.tokens,game.tries,game.presence,game.tab_count,game.play_day; delete from game.players; delete from game.signups; delete from game.setting; insert into game.setting values('google_client','cid.apps')")
GSI="window.google={accounts:{id:{initialize(o){window.__o=o},renderButton(e){const b=document.createElement('button');b.id='gbtn';b.type='button';b.textContent='ดำเนินการต่อด้วย Google';b.onclick=()=>__o.callback({credential:window.__sub||'g1'});e.append(b)}}}}"
def fn(route):
    b=json.loads(route.request.post_data); v=lambda x:'null' if x is None else "'%s'"%x
    route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=q(f"set role service_role; select public.tl_google('cid.apps',{v(b['credential'])},{v(b['code'])},{str(b['go']).lower()})"))
er=[]; n=[0,0]
def ok(t,x): n[0 if x else 1]+=1; print('ผ่าน' if x else '*** ไม่ผ่าน',t)
with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(gg=False,w=390,h=844):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True)
        c.route('**/fonts.g*/**',lambda r:r.abort()); c.route('https://twnyilioisqvnpcrcsiw.supabase.co/**',rpc); c.route('**/functions/v1/**',fn); c.route('**/gsi/client',lambda r:r.fulfill(content_type='text/javascript',body=GSI))
        c.route('**/data/config.js*',lambda r:r.fulfill(content_type='text/javascript',body=open('/home/claude/fish/game/data/config.js').read().replace(__import__('re').search(r"google: '[^']*'",open('/home/claude/fish/game/data/config.js').read()).group(0),"google: 'cid.apps'")))
        return c
    def game(c):
        g=c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto('http://localhost:8123/index.html#dev'); g.wait_for_selector('#go:not([hidden])'); g.wait_for_timeout(500); return g
    S=lambda g:g.evaluate("[dev.S.st.caught,dev.S.coins,dev.SV.cloud.state,dev.SV.cloud.code]"); back=lambda g:(g.wait_for_selector('#go:not([hidden])',timeout=15000),g.wait_for_timeout(500),g.goto('http://localhost:8123/index.html?x=%d#dev'%time.time_ns()),g.wait_for_selector('#go:not([hidden])',timeout=15000),g.wait_for_timeout(700))
    # เครื่อง 1: Guest เล่นแล้วตั้งไอดี
    c1=dev(); g=game(c1); g.screenshot(path=P+'a0.png'); g.tap('#go'); g.wait_for_timeout(600); g.fill('#cn','น้ำ'); g.tap('[data-a=made]'); g.wait_for_timeout(1200); g.evaluate("dev.S.st.caught=21;dev.S.coins=777;dev.S.dex.minnow={n:21,s:1};dev.SV.save()"); g.evaluate("dev.U.close();dev.U.open(dev.U.cogView)"); g.wait_for_timeout(200); g.screenshot(path=P+'a1.png')
    g.tap('[data-a=login]'); g.wait_for_selector('#me:not([hidden])'); g.wait_for_timeout(300); g.screenshot(path=P+'b1.png',full_page=True); ok('มีปุ่ม Google', g.locator('#gg').is_visible())
    g.fill('#u1','ab'); g.fill('#p1','secret123'); g.tap('#mk button.go'); g.wait_for_timeout(300); ok('ไอดีสั้นเตือน',g.inner_text('#msg').startswith('ไอดีใช้ได้')); g.fill('#u1','Nam_01'); g.tap('#mk button.go'); g.wait_for_timeout(600); print(g.inner_text('#msg')); g.screenshot(path=P+'b2.png',full_page=True); ok('สถานะเป็นผู้เล่นล็อกอิน','ผู้เล่นล็อกอิน' in g.inner_text('#info'))
    g.tap('header a'); back(g); s1=S(g); ok(f'กลับเกม เซฟเดิม {s1[:3]}',s1[:3]==[21,777,'ok'])
    # เครื่อง 2: ล็อกอินด้วยไอดี (เครื่องใหม่) ผ่านปุ่มหน้าแรก
    c2=dev(True); h=game(c2); h.tap('#gc'); h.wait_for_selector('#li:not([hidden])'); h.wait_for_timeout(400); h.screenshot(path=P+'b3.png',full_page=True); h.fill('#u2','nam_01'); h.fill('#p2','nope12345'); h.tap('#li button.go'); h.wait_for_timeout(500); ok('รหัสผิดเตือน','ไม่ถูกต้อง' in h.inner_text('#msg')); h.fill('#p2','secret123'); h.tap('#li button.go'); back(h); s2=S(h); ok(f'เครื่องใหม่ได้เซฟเดิม {s2[:3]}',s2[:3]==[21,777,'ok'] and s2[3]!=s1[3])
    # เชื่อม Google ทีหลังจากเครื่อง 2
    h.goto('http://localhost:8123/account.html'); h.wait_for_selector('#gbtn'); h.screenshot(path=P+'b4.png',full_page=True); h.tap('#gbtn'); h.wait_for_timeout(700); ok('เชื่อม Google','เชื่อม Google แล้ว' in h.inner_text('#msg')); 
    # เครื่อง 3: Guest มีความคืบหน้า แล้วกด Google ที่มีเซฟอยู่
    c3=dev(True); k=game(c3); k.tap('#go'); k.wait_for_timeout(600); k.tap('[data-a=made]'); k.wait_for_timeout(1200); k.evaluate("dev.S.st.caught=3;dev.S.coins=55;dev.SV.save()"); kc=S(k)[3]; k2=c3.new_page(); k2.goto('http://localhost:8123/index.html#dev'); k2.wait_for_selector('#go:not([hidden])'); k2.wait_for_timeout(500)
    k.goto('http://localhost:8123/account.html'); k.wait_for_selector('#gbtn'); k.tap('#gbtn'); k.wait_for_selector('#cf:not([hidden])'); print(k.inner_text('#cfM')); k.tap('#cfY'); k.wait_for_timeout(200); k.screenshot(path=P+'b5.png',full_page=True); ok('เตือนพร้อมรหัสกู้คืนของเซฟ Guest',k.inner_text('#cfC').replace('-','')==kc); k.tap('#cfY'); back(k); ok('สลับไปเซฟเดิม',S(k)[:3]==[21,777,'ok'])
    ok('เซฟ Guest เดิมยังอยู่บนคลาวด์',q(f"select (save#>>'{{st,caught}}')||','||(save->>'coins') from game.players where id=game.pid('{kc}')")=='3,55')
    k2.evaluate("dev.SV.save()"); k2.wait_for_selector('#go:not([hidden])'); k2.wait_for_timeout(1200); ok('แท็บเก่าไม่เขียนทับเซฟบัญชีใหม่',S(k2)[:2]==[21,777] and q("select save#>>'{st,caught}' from game.players p join game.creds c on c.player=p.id")=='21')
    # เปลี่ยนรหัสผ่านจากเครื่อง 2 แล้วเครื่อง 1 หลุด
    h.fill('#p3','brandnew99'); h.tap('#cp button.go'); h.wait_for_timeout(700); print(h.inner_text('#msg')); g.reload(); back(g); ok('เครื่องอื่นหลุด '+g.inner_text('#cloud'),S(g)[2]=='out'); h.tap('[data-x=renew]'); h.wait_for_timeout(200); h.tap('#cfY'); h.wait_for_timeout(500); nc=h.inner_text('#cdC'); h.goto('http://localhost:8123/index.html#dev'); back(h); ok('เปลี่ยนรหัสกู้คืนแล้วเครื่องนี้ยังเล่นได้',S(h)[2]=='ok' and S(h)[3]==nc.replace('-',''))
    h.goto('http://localhost:8123/account.html'); h.wait_for_selector('#outB'); h.tap('#outB'); h.wait_for_timeout(700); ok('ออกจากระบบ',h.evaluate("localStorage.length")==0 and h.locator('#li').is_visible()); h.fill('#c1',nc); h.tap('#rc button.go'); back(h); ok('รหัสกู้คืนยังใช้เข้าได้',S(h)[:3]==[21,777,'ok'])
    # สมัครใหม่จากหน้าแรก
    c4=dev(True); m=game(c4); m.tap('#gc'); m.wait_for_selector('#tb:not([hidden])'); m.tap('[data-tab=up]'); m.wait_for_timeout(200); m.screenshot(path=P+'b6.png',full_page=True); m.fill('#u1','newbie'); m.fill('#p1','secret123'); m.tap('#mk button.go'); back(m); ok('สมัครใหม่ด้วยไอดี',S(m)[2]=='ok'); m.tap('#go'); m.wait_for_timeout(700); ok('ไปหน้าสร้างตัวละคร',m.locator('[data-a=made]').is_visible())
    for f in('account.html','privacy.html'): m.goto('http://localhost:8123/'+f); m.wait_for_timeout(500); ok(f+' ไม่ล้นจอ',m.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    print(n,'errors',er); b.close()
from PIL import Image
im=[Image.open(P+f'b{i}.png').convert('RGB') for i in range(1,7)]; s=Image.new('RGB',(3*400,2*max(i.height//2 for i in im)))
for i,x in enumerate(im): x=x.resize((390,x.height//2)); s.paste(x,(i%3*400,i//3*(s.height//2)))
s.save(P+'b.png'); [Image.open(P+a).rotate(90,expand=True).resize((844,390)).save(P+a) for a in('a0.png','a1.png')]
