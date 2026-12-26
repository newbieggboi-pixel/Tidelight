from h import *
with sync_playwright() as p:
    b=p.chromium.launch(); er=[]; A=page(b,er=er); A.tap('#go'); time.sleep(1.5); st="[dev.SV.cloud.state,dev.SV.cloud.rev,document.querySelector('#modal').hidden,dev.F.phase]"; print(A.evaluate(st)); code=A.evaluate("dev.SV.cloud.code")
    print(A.evaluate("(async()=>{const r=await fetch('https://twnyilioisqvnpcrcsiw.supabase.co/rest/v1/rpc/tl_save',{method:'POST',body:JSON.stringify({p_code:dev.SV.cloud.code,p_save:{v:2,coins:9000,t:1},p_rev:dev.SV.cloud.rev,p_name:null})});return [r.status,await r.text()]})()"))
    print(A.evaluate("(async()=>{dev.S.coins=50;dev.SV.save();await Promise.race([dev.SV.flush(true),new Promise(r=>setTimeout(r,2500))])})()"),A.evaluate(st)); print(A.evaluate("document.querySelector('#modal').innerText")); print(er); b.close()
