#!/usr/bin/env python3
"""เล่นเกมจริงในเบราว์เซอร์ตั้งแต่เริ่มจนจบวงจร บนฐานข้อมูลในเครื่องเท่านั้น
ต้องมี: pip install playwright && playwright install chromium
รัน: sh dev/db.sh start ; node dev/server.mjs ; แล้วเปิดอีกหน้าต่าง python3 dev/smoke.py [โฟลเดอร์เก็บภาพ]"""
import json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
URL = os.environ.get('GAME_URL', 'http://localhost:8123/'); OUT = sys.argv[1] if len(sys.argv) > 1 else None; HERE = os.path.dirname(os.path.abspath(__file__))
assert 'localhost' in URL or '127.0.0.1' in URL, 'ชุดทดสอบนี้ห้ามชี้ไปเว็บจริง'
fail = 0
def ok(name, cond, info=''):
    global fail; fail += not cond; print(('ผ่าน  ' if cond else '*** ไม่ผ่าน  ') + name, info)
# ผู้เล่นอัตโนมัติ: กดปุ่มเดียวกับคน (press/release) โยน รอกัดจริงแล้วตวัด สู้ให้เข็มอยู่ในแถบเขียว
BOT = """()=>{const d=window.dev;clearInterval(window.__b);let held=false;const hold=v=>{if(v&&!held)d.press();if(!v&&held)d.release();held=v};window.__b=setInterval(()=>{const F=d.F;if(!F.on||!document.querySelector('#modal').hidden){hold(false);return}
 if(F.phase==='idle'){hold(true)}else if(F.phase==='charge'){if(F.power>.55)hold(false)}else if(F.phase==='wait'){hold(false);if(F.suitor&&F.suitor.mode==='bite'){d.press();d.release()}}
 else if(F.phase==='fight'&&F.fight){const f=F.fight;hold(f.T<62&&!(f.mode==='burst'&&f.load>.5)||f.T<24)}else hold(false)},16)}"""
def boot(b, w=844, h=390):
    c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); p = c.new_page(); p.errs = []
    p.on('pageerror', lambda e: p.errs.append(str(e)[:200])); p.on('request', lambda r: p.errs.append('ออกเน็ต ' + r.url) if 'supabase.co' in r.url or 'onrender.com' in r.url else None); p.route('**/fonts.g*/**', lambda r: r.abort())
    p.goto(URL + '#dev'); p.wait_for_selector('#go:not([hidden])', timeout=30000); return p
def shot(p, n):
    if OUT: os.makedirs(OUT, exist_ok=True); p.screenshot(path=f'{OUT}/{n}.png')
def start(p, name):
    p.tap('#go'); p.wait_for_selector('#cn'); p.fill('#cn', name); p.tap('[data-a=lkr]'); p.tap('[data-a=made]'); p.wait_for_function("dev.SV.cloud.state==='ok'", timeout=15000)
with sync_playwright() as pw:
    b = pw.chromium.launch(); A = boot(b); shot(A, '1-title'); start(A, 'ทดสอบ'); ok('เริ่มเกม สร้างตัวละคร และได้บัญชี Guest', A.evaluate("dev.SV.cloud.code.startsWith('TIDE')")); A.wait_for_timeout(600); shot(A, '2-harbor')
    # ---- วงจรหลัก
    A.evaluate("dev.sail('pond')"); A.wait_for_function('dev.F.on', timeout=20000); A.evaluate(BOT); t = time.time()
    try: A.wait_for_function("dev.F.phase==='card' && !document.querySelector('#modal').hidden", timeout=150000)
    except Exception: pass
    got = A.evaluate('dev.F.caught'); ok('โยน รอกัด ตวัด สู้ และจับปลาได้จริง', bool(got), f"{got} {time.time()-t:.0f} วินาที"); shot(A, '3-catch'); A.evaluate('clearInterval(window.__b)')
    A.tap('[data-a=keep]'); A.wait_for_timeout(400); n, c0 = A.evaluate('[dev.S.box.length, dev.S.coins]'); ok('ปลาเข้ากล่อง', n >= 1, n); A.evaluate('dev.home()'); A.wait_for_timeout(700)
    A.evaluate("dev.U.act('sellall')"); A.wait_for_timeout(300); n, c1 = A.evaluate('[dev.S.box.length, dev.S.coins]'); ok('ขายปลาได้เหรียญ', n == 0 and c1 > c0, f'{c0} -> {c1}')
    # ---- เซฟคลาวด์
    A.evaluate('dev.U.close()'); A.evaluate('dev.SV.push()'); code = A.evaluate('dev.SV.cloud.code'); B = boot(b); r = B.evaluate("async c=>{const r=await dev.SV.peek(c);return r&&[r.save.coins,r.save.st.caught]}", code); ok('อีกเครื่องโหลดเซฟเดิมจากคลาวด์ได้', r == [c1, A.evaluate('dev.S.st.caught')], r)
    # The server checks ownership. Use a second real catch instead of injecting a fish into RAM.
    A.evaluate("dev.sail('pond')"); A.wait_for_function('dev.F.on'); A.evaluate(BOT)
    A.wait_for_function("dev.F.phase==='card' && !document.querySelector('#modal').hidden", timeout=150000)
    A.evaluate('clearInterval(window.__b)'); A.tap('[data-a=keep]'); A.evaluate('dev.home()'); A.wait_for_timeout(700)
    A.evaluate('dev.U.close()'); assert A.evaluate('dev.SV.push()')
    fish = A.evaluate("dev.S.box[0]"); assert fish
    # ---- ห้องเพื่อน
    start(B, 'เพื่อน'); B.evaluate('dev.U.close()'); A.evaluate("dev.NT.join('')"); A.wait_for_function("dev.NT.R.state==='on'", timeout=15000); room = A.evaluate('dev.NT.R.code'); B.evaluate('c=>{dev.NT.join(c)}', room); B.wait_for_function("dev.NT.R.state==='on'", timeout=15000)
    A.wait_for_function("dev.NT.live().length===1 && !dev.NT.live()[0].fresh", timeout=15000); B.wait_for_function("dev.NT.live().length===1 && !dev.NT.live()[0].fresh", timeout=15000); ok('สองเครื่องอยู่ห้องเดียวกันและเห็นกัน', A.evaluate('dev.NT.live()[0].n') == 'เพื่อน', 'ห้อง ' + room)
    B.evaluate("dev.NT.say('สวัสดี')"); A.wait_for_function("dev.NT.R.log.some(l=>l[1]==='สวัสดี')", timeout=8000); ok('แชตถึงกัน', True); shot(A, '4-friends')
    # ---- เทรดปลา
    A.evaluate("dev.NT.askTrade(dev.NT.live()[0])"); B.wait_for_function("dev.NT.X&&dev.NT.X.st==='asked'", timeout=8000); B.evaluate("dev.NT.answerTrade(true)"); A.wait_for_function("dev.NT.X.st==='open'", timeout=8000)
    A.evaluate("dev.NT.setMine([dev.S.box[0]])"); B.wait_for_function("dev.NT.X.theirs.length===1", timeout=8000); A.evaluate('dev.NT.lockTrade()'); B.wait_for_function('dev.NT.X.okYou', timeout=8000); B.evaluate('dev.NT.lockTrade()')
    try: B.wait_for_function("dev.S.box.length===1 && !dev.NT.X", timeout=20000); A.wait_for_function('!dev.NT.X && !dev.S.esc', timeout=20000)
    except Exception: pass
    ok('เทรดแล้วปลาย้ายข้างเดียว ไม่หายไม่ซ้ำ', B.evaluate("dev.S.box") == [fish] and A.evaluate("dev.S.box.length") == 0 and B.evaluate("async()=> (await dev.SV.peek(dev.SV.cloud.code)).save.box") == [fish])
    # ---- ไอดี แอดมิน และร้านโหมดทดสอบ
    uid = 'dev' + str(int(time.time()))[-8:]; rpc = "async([f,a])=>dev.SV.rpc(f,a)"; r = A.evaluate(rpc, ['tl_setid', {'p_user': uid, 'p_pass': 'local-' + uid, 'p_code': code}]); ok('ตั้งไอดีให้บัญชีเดิม', r['ok']); r = B.evaluate(rpc, ['tl_login', {'p_user': uid, 'p_pass': 'local-' + uid}]); ok('ล็อกอินจากอีกเครื่องได้เซฟเดิม', r['ok'] and r['save']['st']['caught'] >= 1)
    subprocess.run(['sh', HERE + '/db.sh', 'admin', uid], check=True, stdout=subprocess.DEVNULL); r0 = A.evaluate('dev.S.ruby'); s = A.evaluate(rpc, ['tl_shop', {'p_code': code}]); ok('ร้านเปิดโหมดทดสอบ', s['mode'] == 'test' and len(s['goods']) == 5)
    A.evaluate("dev.U.act('pshop')"); A.wait_for_selector('[data-a=pbuy][data-v=ruby20]', timeout=8000); shot(A, '5-shop'); A.evaluate("dev.U.act('pbuy','ruby20')"); A.wait_for_selector('[data-a=pgo]'); A.tap('[data-a=pgo]'); A.wait_for_selector('[data-a=pmock]', timeout=8000); shot(A, '6-order'); A.evaluate("dev.U.act('pmock')")
    for _ in range(40):
        s = A.evaluate(rpc, ['tl_admin_orders', {'p_code': code}])
        if s['orders']: break
        A.wait_for_timeout(250)
    o = s['orders'][0]; ok('ส่งสลิปจำลอง ออเดอร์รอตรวจ', o['st'] == 'review'); ok('ผู้เล่นทั่วไปเปิดข้อมูลแอดมินไม่ได้', B.evaluate(rpc, ['tl_admin_orders', {'p_code': B.evaluate('dev.SV.cloud.code')}]) is None)
    J = ['tl_judge', {'p_code': code, 'p_order': o['id'], 'p_slip': o['slip'], 'p_ok': True}]; r1, r2 = A.evaluate(rpc, J), A.evaluate(rpc, J); ok('อนุมัติได้ครั้งเดียว กดซ้ำไม่ได้ของซ้ำ', r1['ok'] and r2['why'] == 'already')
    A.evaluate("dev.U.act('pshop')"); A.wait_for_function('r=>dev.S.ruby===r+20', arg=r0, timeout=30000); ok('รูบี้เข้าบัญชีผู้ซื้อ 20 เม็ด', True)
    # ---- ครบทุกโซน และจอแนวตั้ง
    zs = B.evaluate("async()=>{const o=[];for(const z of ['pond','reef','sea','ice','deep','trench','xmas']){try{await dev.A.loadZone(z);o.push(z)}catch(e){o.push('พัง '+z)}}return o}"); ok('โหลดภาพครบ 7 โซน', len(zs) == 7 and not any('พัง' in z for z in zs)); P = boot(b, 390, 800); ok('ถือจอแนวตั้ง เกมหมุนเป็นแนวนอนให้', P.evaluate("document.querySelector('#app').classList.contains('rot')")); shot(P, '7-portrait')
    ok('ไม่มีข้อผิดพลาดในหน้าเว็บ และไม่ติดต่อเซิร์ฟเวอร์จริง', not A.errs + B.errs + P.errs, A.errs + B.errs + P.errs); b.close()
print('ผ่านทั้งหมด' if not fail else f'ไม่ผ่าน {fail} ข้อ'); sys.exit(1 if fail else 0)
