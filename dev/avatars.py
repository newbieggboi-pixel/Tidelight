"""Render fitted avatar layers in isolation. Optional output directory for visual inspection."""
import os, base64, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from urllib.parse import urlsplit

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('BROWSER_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND'])
    p=b.new_page()
    def serve(r):
        path=urlsplit(r.request.url).path
        if path=='/':return r.fulfill(body='<body></body>',content_type='text/html')
        f=Path('public'+path)
        if f.is_file():return r.fulfill(path=f)
        r.abort()
    p.route('**/*',serve)
    p.goto('http://127.0.0.1/')
    p.on('console',lambda msg: print(msg.text) if msg.text.startswith('QA') else None)
    data=p.evaluate("""async()=>{
 const A=await import('/js/assets.js'),V=await import('/js/avatar.js'),D=await import('/data/style.js');
 await A.loadAll();
 const C=await import('/js/collection.js'),B=await import('/js/holidayBoat.js'),Z=await import('/data/zones.js');
 const results={};
 // Old brim rows are relative to crown 10. The new crown starts two rows lower.
 const headOffset=2;
 const list=(n,cb)=>Array.from({length:n},(_,i)=>cb(i));
 const look={3:5,4:3,5:8,7:0,12:0};
 function render(mods={},w={hat:'straw'},pose=4,f=0){
   return V.figure(Object.freeze(Object.assign([...D.AV0],look,mods)),w,pose,f)
 }
 function sheet(name,rows,n=8,k=3){
   const c=document.createElement('canvas'),x=c.getContext('2d');
   c.width=n*56*k;c.height=Math.ceil(rows.length/n)*94*k;
   x.imageSmoothingEnabled=false;x.fillStyle='#28616a';x.fillRect(0,0,c.width,c.height)
   rows.forEach((args,i)=>x.drawImage(render(...args),20,2,56,94,i%n*56*k,Math.floor(i/n)*94*k,56*k,94*k));
   results[name]=c.toDataURL().split(',')[1]
 }
 const hats=[...list(10,i=>[{13:i},{}]),...A.meta.deco.hats.ids.map(hat=>[{},{hat}])];
 const clothes=[...list(16,i=>[{5:i}]),...list(10,i=>[{9:i+1}])];
 const pixels=(...args)=>new Uint32Array(render(...args).getContext('2d').getImageData(0,0,96,100).data.buffer);
 const diff=(a,b)=>a.reduce((n,v,i)=>n+Number(v!==b[i]),0);
 const errors=[];
 const check=(ok,...info)=>{if(!ok)errors.push(info)};
 for(const [mods,w] of hats){
   const bald=pixels({...mods,3:24},w);
   for(let i=0;i<24;i++){
     const n=diff(pixels({...mods,3:i,4:2},w),pixels({...mods,3:i,4:4},w));
     check(n>=5,'hair',mods,w,i,n);
   }
   for(const slot of [14,15])for(let i=1;i<=8;i++)
     check(diff(bald,pixels({...mods,3:24,[slot]:i},w))>0,'accessory',slot,mods,w,i);
   for(const pose of [0,4,5]){
     const eyes=diff(pixels({...mods,2:1},w,pose),pixels({...mods,2:2},w,pose));
     check(eyes>=8,'eyes',mods,w,pose,eyes);
   }
 }
 // The central area immediately below each front seam must show the
 // same pixels as the bare head, not the icon's hollow underside.
 for(const [style,row] of [[2,31],[3,31],[4,33],[5,33],[7,32],[9,35]]){
   for(const pose of [0,1,2,3,4,5,7]){
     const base=pixels({13:1},{},pose);
     const hat=pixels({13:style},{},pose);
     const start=(row+6+headOffset)*96+45;
     for(let y=0;y<3;y++)for(let i=start+96*y;i<start+96*y+5;i++)
       check(hat[i]===base[i],'inner brim',style,pose,i%96,i/96|0);
   }
 }
 for(const [id,style] of [['straw',2],['beanie',4],['captain',5]]){
   for(let pose=0;pose<=7;pose++)
     check(!diff(pixels({13:style},{},pose),pixels({13:0},{hat:id},pose)),'equipment mismatch',id,pose);
 }
 for(const back of A.meta.deco.backs.ids){
   const cv=document.createElement('canvas');
   V.one(D.AV0,cv,4,{back});
   check(cv.width===96 && cv.height===100,'back crop',back);
 }
 for(let shade=1;shade<=D.HUE.length;shade++){
   const bare=pixels({4:shade,13:1});
   const dressed=pixels({4:shade,6:shade,13:2});
   for(let row=31;row<=33;row++)for(let x=21;x<=25;x++){
     const i=(row+6+headOffset)*96+24+x;
     check(bare[i]===dressed[i],"dyed hair below brim",shade,row,x);
   }
 }
 let frames=0;
 for(const [mods] of clothes) for(let pose=0;pose<8;pose++) for(let f=0;f<(pose>4?8:4);f++){
   const tint=frames%D.HUE.length+1,sk=frames++%D.SKIN.length;
   const a=pixels({...mods,0:sk,6:tint,10:tint,12:frames%9},{hat:'straw'},pose,f);
   if(pose===6) continue;
   const end=mods[5]===8||mods[5]===10?54:52;
   for(let y=49+headOffset;y<=end;y++)for(let x=31;x<=32;x++){
     const loc=(6+V.bob(pose,f)+y)*96+16+x;
     const rgb=Array.from(new Uint8Array(a.buffer,loc*4,3),v=>v.toString(16).padStart(2,'0')).join('');
     check(rgb===D.SKIN[sk].c[y===49+headOffset?1:2].toLowerCase(),'collar',mods,pose,f,y,x);
   }
 }
 const winter=[];
 for(const worn of [[1],[1,2],[1,2,3,4],[0,0,3,4]]){
   const outfit=C.styledWear({hat:'straw'},worn);
   for(const hat of [1,6])for(const pose of [0,1,2,3,4,5,6,7]){
     const av=C.dressed(Object.freeze(Object.assign([...D.AV0],{13:hat})),worn);
     winter.push([av,outfit,pose,1]);
     for(let f=0;f<(pose>4?8:4);f++){
       const body=pixels(av,outfit,pose,f);
       frames++;
       if(pose===6)continue;
       for(const y of [51,52]){
         const loc=(6+V.bob(pose,f)+y)*96+47;
         const rgb=Array.from(new Uint8Array(body.buffer,loc*4,3),v=>v.toString(16).padStart(2,'0')).join('');
         check(rgb===D.SKIN[av[0]].c[y===51?1:2].toLowerCase(),'winter collar',hat,pose,f,y);
       }
     }
   }
 }
 for(let slot=0;slot<D.AV_N.length;slot++)for(let id=0;id<D.AV_N[slot];id++){
   const av={ [slot]:id };if(slot===10)av[9]=1;
   for(let pose=0;pose<8;pose++)check(pixels(av,{},pose).some(Boolean),'empty',slot,id,pose);
 }
 for(const z of Z.ZONES)for(const skin of [5,10]){
   const hull=B.holidayBoat(skin,z.bw,z.seatX),ctx=hull.getContext('2d');
   check(hull.width===z.bw,'beam',z.id,skin);
   check(!ctx.getImageData(z.seatX-17,0,34,48).data.some((v,i)=>i%4===3&&v),'face obstructed',z.id,skin);
   check(ctx.getImageData(z.seatX,66,1,1).data[3]>0,'missing deck',z.id,skin);
 }
 sheet('winter',winter,8,2);
 console.log('QA',frames,'frames',errors.length,'errors',JSON.stringify(errors.slice(0,15)));
 if(errors.length)throw Error(JSON.stringify(errors.slice(0,10)));
 sheet('raincoat',[[{}],[{13:3,3:9,5:10}],[{13:4,3:16,5:1}],[{13:5,3:2,5:0}]],4,5)
 sheet('hats',hats)
 sheet('clothes',clothes,7)
 sheet('poses',list(8,i=>[{}, {hat:'straw'},i,2]))
 sheet('hair',list(25,i=>[{3:i}]),5,2)
 sheet('bald',hats.map(([mods,w])=>[{...mods,3:24},w]),8,2)
 return results}""")
    if len(sys.argv)>1:
        out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
        for k,v in data.items():(out/(k+'.png')).write_bytes(base64.b64decode(v))
    b.close()
