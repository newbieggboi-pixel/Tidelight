from w15 import *   # หน้าคำชี้แจงก่อนยืนยันซื้อ + เวลาทำการ 10:00-22:00 เวลาไทย
CK="(h)=>{const D=Date.now;window.__d??=D;const b=window.__d(),t=new Date(b+252e5);t.setUTCHours(...h);const o=t.getTime()-252e5-b;Date.now=()=>window.__d()+o}"
with sync_playwright() as p:
    reset(); q("select game.conf_set('pp_id','0801234567'),game.conf_set('pp_name','ร้านทดสอบ'),game.conf_set('shop_mode','live')"); b=p.chromium.launch(); er=[]
    for w,h in((844,390),(763,203),(1024,768)):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True,timezone_id='America/New_York'); A=page(b,ctx=c,er=er); W=A.wait_for_timeout; A.route('**/functions/v1/slip',slipfn); A.tap('#go'); W(600); A.fill('#cn','เอ'); A.tap('[data-a=made]'); W(1800); code=A.evaluate('dev.SV.cloud.code'); R('tl_setid',f'buy_{w}','longpass1',code); A.evaluate("import('/js/shop.js').then(m=>m.openShop())"); W(700); n0=q('select count(*) from game.orders'); S=A.inner_text
        for t,on,nx in(((9,59,0),0,'วันนี้ 10:00'),((10,0,0),1,''),((21,59,30),1,''),((22,0,0),0,'พรุ่งนี้ 10:00'),((2,0,0),0,'วันนี้ 10:00')):
            A.evaluate(CK,list(t)); A.evaluate("document.querySelector('[data-a=pback]')?.click()"); W(80); A.tap('[data-a=pbuy][data-v=ruby20]'); W(120); x=S('.cs'); ok(f'{w} เวลา {t[0]}:{t[1]:02d} '+x.replace('\n',' '),(('นอกเวลา' not in x) if on else ('นอกเวลา' in x and nx in x)))
            if t[0] in(10,22): A.screenshot(path=P+f'c{w}_{t[0]}.png')
        ok('แค่อ่านคำชี้แจง ยังไม่สร้างออเดอร์',q('select count(*) from game.orders')==n0); A.evaluate("document.querySelector('[data-a=pback]').click()"); W(100); ok('กดยังไม่ซื้อ กลับหน้าร้าน',A.locator('[data-a=pbuy]').count()>0); A.tap('[data-a=pbuy][data-v=ruby20]'); W(100); A.evaluate("(()=>{const b=document.querySelector('[data-a=pgo]');b.click();b.click()})()"); A.wait_for_selector('#qc'); W(200); ok('ยืนยันแล้วได้ออเดอร์เดียว',int(q('select count(*) from game.orders'))==int(n0)+1); A.screenshot(path=P+f'c{w}_q.png'); A.tap('[data-a=pback]'); W(100); A.tap('[data-a=pbuy][data-v=ruby20]'); W(200); ok('ออเดอร์ที่ค้างจ่าย กดจ่ายต่อไม่ต้องอ่านซ้ำ',A.locator('#qc').count()==1); cv2.imwrite('/tmp/a.png',cv2.randn(np.full((700,500,3),200,np.uint8),(200,)*3,(40,)*3)); A.set_input_files('#sf','/tmp/a.png'); A.wait_for_selector('.os.review',timeout=9000); W(200); ok('หลังส่งสลิปนอกเวลา บอกว่าเริ่มตรวจเมื่อไหร่','จะเริ่มตรวจวันนี้ 10:00' in S('.oi')); A.screenshot(path=P+f'c{w}_r.png'); c.close()
    print('errors',er,n); b.close()
from PIL import Image
T=[Image.open(P+f'c{w}_{k}.png').convert('RGB') for w in(844,763,1024) for k in('22','10','q','r')]; T=[i.resize((840,int(i.height*840/i.width))) for i in T]; y=0; s=Image.new('RGB',(1686,2700))
for i in range(0,12,2): s.paste(T[i],(0,y)); s.paste(T[i+1],(846,y)); y+=T[i].height+6
s.crop((0,0,1686,y)).save(P+'cs.png')
