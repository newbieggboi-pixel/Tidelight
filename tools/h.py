import json,subprocess,time
from playwright.sync_api import sync_playwright
P='/home/claude/fish/prev/'
def rpc(route):
    fn=route.request.url.split('/')[-1]; b=json.loads(route.request.post_data); q=lambda v:'null' if v is None else "$q$"+(json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else str(v))+"$q$"
    a=', '.join(f"{k} => {q(v)}{'::jsonb' if isinstance(v,(dict,list)) else ''}" for k,v in b.items()); r=subprocess.run(['su','postgres','-c','psql -p 5499 -h /tmp/pg -tA'],input=f"set role anon; select public.{fn}({a});",capture_output=True,text=True); out=r.stdout.replace('SET\n','').strip(); out={'t':'true','f':'false'}.get(out,out)
    route.fulfill(status=200 if not r.stderr else 400,content_type='application/json',headers={'access-control-allow-origin':'*'},body=out or 'null')
def page(b,w=844,h=350,cloud=True,er=None,ctx=None):
    c=ctx or b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True); pg=c.new_page(); er is not None and pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er is not None and m.type in('error','warning') and 'fonts' not in m.text and 'ERR_FAILED' not in m.text and er.append(m.text[:200])); pg.route('**/fonts.g*/**',lambda r:r.abort())
    pg.route('https://twnyilioisqvnpcrcsiw.supabase.co/**',rpc if cloud else (lambda r:r.abort())); pg.goto('http://localhost:8123/index.html#dev'); pg.wait_for_selector('#go:not([hidden])',timeout=30000); time.sleep(.4); return pg
def sheet(ks,out,w=844):
    from PIL import Image
    im=[Image.open(P+k+'.png').convert('RGB') for k in ks]; im=[i.resize((w,int(i.height*w/i.width))) for i in im]; h=max(i.height for i in im); s=Image.new('RGB',(w*2+8,(h+6)*((len(im)+1)//2)))
    for n,i in enumerate(im): s.paste(i,((n%2)*(w+8),(n//2)*(h+6)))
    s.save(P+out)
