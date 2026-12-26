from h import *
R="""dev.setState({v:2,t:1,mute:true,coins:52340,day:5,min:640,name:'มะลิ',rods:['bamboo','jadeite','ocean','nightf','sun','dragon'],rod:'dragon',gear:{reel:5,line:5,sonar:4,box:4},baits:{shrimp:30,glow:9,squid:20},bait:'shrimp',zones:['pond','reef','sea'],zone:'pond',depth:4,xp:9000,own:['straw','santa','mudcrown','beanie','weedcape','octopack','xtree','shipcat','clover','bell'],wear:{hat:'santa',back:'octopack',boat:'xtree',charm:'bell'},dex:{minnow:{n:9,s:1.2},gar:{n:2,s:1},jade:{n:1,s:1.1},swan:{n:1,s:1},ginger:{n:3,s:1},reindeer:{n:1,s:1},bauble:{n:1,s:1}},box:[{id:'gar',s:1.1},{id:'swan',s:1.2},{id:'jade',s:.9},{id:'ginger',s:1},{id:'ginger',s:1.1},{id:'bluetang',s:1}],aq:{minnow:1.2,coin:1,padray:1,teapot:1,lotus:1,snake:1.2,jade:1,naga:1},st:{caught:140,earned:9e4,lost:9},bm:{pond:12,xmas:12,sea:12},xq:{c:9,r:3,e:1,d:['x1']},boss:{b_pond:{n:1,t:48}}})"""
if __name__=='__main__':
    with sync_playwright() as p:
        b=p.chromium.launch(); er=[]; pg=page(b,er=er,cloud=True); s=lambda k:(time.sleep(.5),pg.screenshot(path=P+k+'.png')); ks=[]
        def sh(k): s(k); ks.append(k)
        pg.evaluate(R); pg.tap('#go'); time.sleep(1.2); sh('w_harbor')
        for v in('museumView','wearView','mateView'):
            pg.evaluate(f"dev.U.open(dev.U2.{v})"); sh('w_'+v)
        pg.evaluate("dev.U.close();dev.U.open(dev.U.mapView)"); sh('w_map'); pg.evaluate("dev.U.close();dev.sail('xmas')"); time.sleep(2.5); sh('w_xmas')
        pg.tap('#bNpc'); sh('w_santa'); pg.evaluate("dev.U.close();dev.U.open(dev.U2.bossView)"); sh('w_boss'); pg.evaluate("dev.U.close();dev.T.need=1"); time.sleep(1); sh('w_boon'); pg.evaluate("document.querySelector('.bn')?.click()"); time.sleep(.3); pg.evaluate("dev.T.ev=0"); time.sleep(1.4); sh('w_happen'); pg.tap('[data-a=hpa]'); sh('w_happen2'); pg.tap('[data-a=shut]')
        sheet(ks,'w1.png'); print(sorted(set(er))[:8]); b.close()
