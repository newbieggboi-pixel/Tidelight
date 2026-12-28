"""Synthetic accounts on a disposable loopback database only."""
from security import sql, seed, rpc, URL, parallel
from playwright.sync_api import sync_playwright
from urllib.request import urlopen
import secrets, os
assert 'local-dev' in urlopen(URL+'data/config.js').read().decode()
assert sql("select inet_server_addr()='127.0.0.1' and inet_server_port()=5499 and game.conf('shop_mode')='test' and to_regclass('net.calls') is not null")=='t'
uid='qa'+secrets.token_hex(5)
code,login=seed(uid)
user=f"(select player from game.creds where uname='{uid}')"
def fair(k='read',n=-1,i=0):return rpc('fair',code=code,action=k,seq=n,item=i)
assert fair()['seconds']==0 and fair('online',0,180)['error']=='locked'
assert fair('winter8',0,1)['error']=='funds'
sql(f"insert into game.play_day(day,player,login,secs) values(current_date,{user},true,0); do $$begin for i in 1..360 loop update game.play_day set secs=secs+30 where player={user};end loop;end$$")
assert fair()['seconds']==10800
assert sum(x.get('seq')==1 for x in parallel(lambda:fair('online',0,15)))==1
assert fair('online',1,15)['error']=='locked'
for n,m in enumerate([30,60,120],1):assert fair('online',n,m)['seq']==n+1
assert fair()['candy']==20
print('PASS time, funds, concurrent and duplicate claims')
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_context(viewport={'width':740,'height':360},has_touch=True,is_mobile=True).new_page()
 p.set_default_timeout(12000)
 p.on('pageerror',lambda e:print('ERROR',str(e)[:130]) or errors.append(1))
 def shot(name):
  p.wait_for_timeout(550)
  if os.getenv('HUNT_SHOTS'):p.screenshot(path=os.environ['HUNT_SHOTS']+'/'+name+'.png')
 def nav(i):p.tap(f'nav [data-v="{i}"]')
 p.goto(URL+'#dev');p.wait_for_selector('#go:visible',timeout=25000)
 p.tap('#gc');shot('login');p.tap('[data-a=close]')
 assert p.evaluate("async x=>{let r=await dev.SV.rpc('tl_login',x);if(r.ok)dev.SV.adopt(r);return r.ok}",login)
 p.tap('#go');p.wait_for_selector('[data-f=daily]');shot('daily')
 p.tap('[data-f=daily]');p.wait_for_selector('[data-f=daily]:disabled')
 p.wait_for_timeout(1950);nav(1);shot('events');nav(4);p.wait_for_selector('[data-f=winter8]');shot('draw')
 assert '1 แคนดี้' in p.inner_text('[data-f=winter8]') and p.locator('.drawFooter .btn').count()==1 and p.locator('.loot').count()==8
 for item,rank in [(6,'Legendary'),(8,'Mythic'),(3,'ผลึกน้ำแข็ง')]:
  p.tap(f'.loot[data-v="{item}"]')
  assert rank in p.inner_text('.itemCard') and 'LIMITED' in p.inner_text('.itemCard')
  p.tap('[data-f=dismiss]')
 p.tap('[data-f=winter8]');p.wait_for_selector('.results');shot('loot')
 state=fair()
 assert p.locator('.results button').count()==1 and state['recent']==state['owned']
 assert state['candy']==22-len(set(state['recent'])) and state['ruby']==102
 assert fair('winter8',5,1)['error']=='stale'
 p.tap('[data-f=dismiss]');nav(5);shot('online')
 p.tap('[data-f=online][data-v="180"]');p.wait_for_selector('[data-f=equip]')
 assert fair()['worn'][4]==10
 p.tap('[data-f=equip]');p.wait_for_selector('[data-f=equip]:has-text("ใช้เลย")')
 assert fair()['worn'][4]==0
 p.tap('[data-f=equip]');p.wait_for_selector('[data-f=equip]:has-text("ถอด")')
 nav(0);p.tap('[data-f=tackle]');shot('rods')
 p.tap('[data-f=page][data-v="0"]')
 p.tap('[data-f=travel] >> nth=0');p.wait_for_function('dev.F.on')
 p.wait_for_timeout(1300);shot('sleigh')
 print('PASS draws, rewards, equip and sailing')
 p.reload();p.wait_for_selector('#go:visible',timeout=25000);p.tap('#go')
 p.tap('#fairButton');nav(5);p.wait_for_selector('[data-f=equip]:has-text("ถอด")')
 nav(4);p.wait_for_selector('[data-f=recent]');p.tap('[data-f=recent]');p.wait_for_selector('.results')
 assert p.locator('.results button').count()==1
 p.tap('[data-f=dismiss]')
 for w,h in [(667,320),(844,390),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(400)
  assert '5 แคนดี้' in p.inner_text('[data-f=winter8]') and p.locator('.loot.won').count()==1
  shot('gacha'+str(w))
  assert p.evaluate("()=>['winter8'].every(k=>{const b=document.querySelector('[data-f='+k+']').getBoundingClientRect();return b.bottom<=innerHeight+1&&b.right<=innerWidth+1&&b.x>=0&&b.y>=0})")
 sql(f"update game.passport set candy=89 where player={user}")
 for i,cost in enumerate([5,7,10,12,15,20,20],2):
  before=fair()
  assert fair('winter8',before['seq'],1)['error']=='stale'
  assert sum(x.get('seq')==before['seq']+1 for x in parallel(lambda:fair('winter8',before['seq'],i)))==1
  after=fair()
  assert before['candy']-after['candy']==cost and after['prize'] not in before['owned']
 assert sorted(after['owned'])==list(range(1,9))+[10] and after['candy']==0
 assert fair('winter8',after['seq'],9)['error']=='complete'
 for old in ['christmas','christmas10']:assert fair(old,after['seq']) is None
 assert fair()['seq']==after['seq']
 nav(5);nav(4);p.wait_for_selector('[data-f=winter8]:disabled')
 assert p.locator('.loot.won').count()==8
 shot('complete')
 print('PASS 8 unique draws, 90 candy, replay, retired routes and completion')
 assert not errors
 b.close()
 print('PASS mobile winter reload and viewport sizes')
