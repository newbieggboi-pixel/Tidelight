# ทดสอบสถิติบนฐานข้อมูลในเครื่อง: เลื่อนเวลาย้อนหลังแทนการรอจริง แล้วเทียบกับคำตอบที่คิดแยกด้วย Python
import subprocess,json,random,threading,hashlib
def q(s,anon=False):
    r=subprocess.run(['su','postgres','-c','psql -p 5499 -h /tmp/pg -tAq -v ON_ERROR_STOP=1'],input=('set role anon;' if anon else '')+s,capture_output=True,text=True)
    if r.returncode: raise Exception(r.stderr[:300])
    return r.stdout.strip()
J=lambda s,a=False:json.loads(q(s,a) or 'null')
def main():
    global today,H,P
    q("truncate game.staff,game.creds,game.google,game.tokens,game.tries,game.presence,game.tab_count,game.play_day,game.day_stat; delete from game.players; delete from game.signups; insert into game.day_stat(day) values(game.bkk(now()))")
    new=lambda:J("select public.tl_guest('x')",True)['code']
    beat=lambda c,t='tabaaaaa',f=0,b=0:q(f"select public.tl_beat('{c}','{t}',{f},{b})",True)
    stats=lambda c,d='null':J(f"select public.tl_stats('{c}',{d})",True)
    pid=lambda c:q(f"select game.pid('{c}')")
    back=lambda s:q(f"update game.presence set seen=seen-interval '{s} seconds'")
    adm,a,b,t=new(),new(),new(),new(); q(f"insert into game.staff values('{pid(adm)}','admin'),('{pid(t)}','test')")
    def ok(n,x): print('ผ่าน' if x else '*** ไม่ผ่าน',n); 
    h0=q("select md5(string_agg(p::text,'' order by id)) from game.players p")
    ok('รหัสมั่ว/ไม่ใช่แอดมินดูไม่ได้',stats('TIDEXXXX') is None and stats(a,30) is None and stats('') is None)
    ok('beat คืนสิทธิ์ถูก',(beat(adm),beat(a),beat(t),beat('nope'))==('t','f','f',''))
    ok('บัญชีทดสอบไม่นับ',sum(stats(adm)['online'])==2 and sum(stats(adm)['accounts'])==3)
    for i in range(6): beat(a,f'tabbbbb{i}')
    ok('7 แท็บ = 1 คน',sum(stats(adm)['online'])==2)
    back(30); beat(a); beat(a,'tabbbbb1'); s=int(q(f"select secs from game.play_day where player='{pid(a)}'")); ok(f'เวลาเล่น 2 แท็บไม่บวกซ้ำ ({s})',30<=s<=33)
    beat(a,'tabaaaaa',3,1); beat(a,'tabaaaaa',3,1); beat(a,'tabbbbb1',2,0); beat(a,'tabaaaaa',4,1); ok('ปลาไม่นับซ้ำเมื่อส่งซ้ำ',q(f"select fish||','||bosses from game.play_day where player='{pid(a)}'")=='6,1')
    beat(a,'tabaaaaa',99999,9999); ok('กันเลขปลอม',int(q(f"select fish from game.play_day where player='{pid(a)}'"))<=70 and int(q(f"select bosses from game.play_day where player='{pid(a)}'"))<=5)
    back(61); ok('ห่าง 61 วิยังออนไลน์ ห่าง 91 วิหลุด',sum(stats(adm)['online'])==1); back(30); ok('เกิน 90 วินาทีหลุด',sum(stats(adm)['online'])==0); 
    ok('ตารางเซฟไม่ถูกแตะ',h0==q("select md5(string_agg(p::text,'' order by id)) from game.players p")); cs=[new() for _ in range(12)]; th=[threading.Thread(target=beat,args=(c,)) for c in cs]; [x.start() for x in th]; [x.join() for x in th]
    ok('12 คนเข้าพร้อมกัน สูงสุด = 12',stats(adm)['peak']['n']==12)
    q(f"select public.tl_setid('bbbb','longpass1','{b}')",True); beat(b); s=stats(adm); ok('แยกล็อกอิน',s['online'][1]==1 and s['accounts'][1]==1)
    h=q("select md5(string_agg(p::text,'' order by id)) from game.players p where id in (select id from game.players order by created_at limit 4)"); 
    for fn in ("select * from game.play_day","insert into game.staff select id,'admin' from game.players","select game.stat_tidy(now()::date,now())","select * from game.staff"):
        try: q(fn,True); ok('anon ถูกกัน '+fn,False)
        except Exception as e: ok('anon ถูกกัน: '+fn[:34],'permission denied' in str(e))
    # ประวัติย้อนหลังสุ่ม เทียบทุกช่อง (เฉพาะฐานข้อมูลทดสอบในเครื่อง)
    random.seed(4); today=J("select to_json(game.bkk(now())-date '2026-01-01')"); P=[pid(c) for c in [a,b]+cs]; N=150; H={}
    q("truncate game.play_day,game.day_stat")
    for i,p in enumerate(P):
        born=random.randint(0,N); lg=random.choice([None,random.randint(0,N)])
        q(f"update game.players set created_at=now()-interval '{born} days' where id='{p}'; delete from game.creds where player='{p}'"+(f"; insert into game.google values('{p}','{p}')" if lg is not None else ''))
        for k in range(born,-1,-1):
            if random.random()<.45: H[(k,p)]=(lg is not None and k<=lg,random.randint(5,4000),random.randint(0,90),random.randint(0,3))
        H[('born',p)]=(born,lg is not None)
    q("insert into game.day_stat(day) select game.bkk(now())-g from generate_series(0,150) g; insert into game.play_day values "+','.join(f"(game.bkk(now())-{k},'{p}',{v[0]},{v[1]},{v[2]},{v[3]})" for (k,p),v in H.items() if k!='born'))
    s=stats(adm,90); bad=0
    for i,r in enumerate(s['days']):
        k=89-i; D=[(p,H[(k,p)]) for p in P if (k,p) in H]
        sp=lambda j:[sum(v[j] for _,v in D if not v[0]),sum(v[j] for _,v in D if v[0])]
        def uq(w):
            o=[0,0]
            for p in P:
                l=[H[(x,p)][0] for x in range(k,k+w) if (x,p) in H]
                if l: o[l[0]]+=1
            return o
        e={'dau':[sum(not v[0] for _,v in D),sum(v[0] for _,v in D)],'secs':sp(1),'fish':sp(2),'boss':sp(3),'wau':uq(7),'mau':uq(30),'new':[sum(H[('born',p)]==(k,g) for p in P) for g in(False,True)]}
        if k==0: e['new'][0]+=1     # แอดมินสร้างวันนี้
        if k>=2: e['back']=[x for g in(False,True) for x in(sum(v[0]==g and (k-1,p) in H for p,v in D),sum(v[0]==g for _,v in D))]; c=[p for p in P if H[('born',p)][0]==k]; e['nback']=[sum((k-1,p) in H for p in c),len(c)]
        for f,v in e.items():
            if r.get(f)!=v: bad+=1; print(k,f,r.get(f),v)
        if k<2 and 'back' in r: bad+=1
    ok('90 วัน x 9 ตัวเลขตรงกับคำตอบแยก',bad==0)
    T=(s['total']['fish'],s['total']['bosses']); q("select game.stat_tidy(game.bkk(now()),now())"); s2=stats(adm,90)
    ok('ยุบของเก่าแล้วยอดรวมและกราฟเท่าเดิม',(s2['total']['fish'],s2['total']['bosses'])==T and s2['days']==s['days']); print('แถวเหลือ',q("select count(*),min(day)=game.bkk(now())-120 or min(day)>game.bkk(now())-120 from game.play_day"))
    # ขนาดใหญ่: 3,000 คน/วัน 120 วัน
    q("insert into game.play_day select game.bkk(now())-d, md5('u'||((n*7+d*13)%9000))::uuid,false,900,20,1 from generate_series(0,119) d, generate_series(1,3000) n on conflict do nothing; analyze game.play_day")
    import time; t0=time.time(); stats(adm,90); print('360,000 แถว ใช้',round(time.time()-t0,2),'วิ ขนาด',q("select pg_size_pretty(pg_total_relation_size('game.play_day'))"))
    print(q(f"select 1; explain (analyze,timing off,summary on) select public.tl_beat('{a}','tabccccc')").split('\n')[-1])

if __name__=='__main__': main()
