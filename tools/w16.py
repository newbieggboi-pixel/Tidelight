from h import *; import hashlib   # ตัวละครต้องสีถูก แม้แคนวาสของเบราว์เซอร์คืนค่าสีคลาด 1 หน่วย
N="""(()=>{const g=CanvasRenderingContext2D.prototype.getImageData;CanvasRenderingContext2D.prototype.getImageData=function(...a){const d=g.apply(this,a);for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]){d.data[i]+=1}return d}})()"""
HS="""async()=>{const m=await import('/js/avatar.js'),L=await import('/js/look.js').catch(()=>0),D=await import('/data/look.js');let s='';const T=[dev.S.look,...Array.from({length:8},(_,i)=>dev.S.look.map((v,j)=>[1,2,3,1,1,2,1,1,1,3,2,1][j]&&(v+i*(j<2?1:1))%2))];for(const l of T)for(const p of [0,1,2,3,4,5]){const c=document.createElement('canvas');m.one(l,c,p,1);s+=c.toDataURL()}return s}"""
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; out=[]
    for noise,old in((0,0),(1,0),(0,1),(1,1)):
        c=b.new_context(viewport={'width':844,'height':390},device_scale_factor=2)
        if old: c.add_init_script("delete window.DecompressionStream")
        pg=page(b,ctx=c,er=er); s=pg.evaluate(HS); noise and 0
        if noise: pg.close(); pg=c.new_page(); pg.add_init_script(N); pg.route('**/fonts.g*/**',lambda r:r.abort()); pg.route('https://twnyilioisqvnpcrcsiw.supabase.co/**',rpc); pg.goto('http://localhost:8123/index.html#dev'); pg.wait_for_selector('#go:not([hidden])'); s=pg.evaluate(HS)
        out.append(hashlib.md5(s.encode()).hexdigest()[:8]); print('แคนวาสคลาดสี' if noise else 'ปกติ','| เครื่องเก่า' if old else '| อ่านไฟล์ตรง',out[-1]); pg.screenshot(path=P+f'n{noise}{old}.png')
    print('อ่านไฟล์ตรง = แบบเดิมตอนปกติ',out[0]==out[2],'| คลาดสีแล้วยังถูก',out[1]==out[0],'| แบบเดิมเพี้ยนจริง',out[3]!=out[0],'errors',er); b.close()
