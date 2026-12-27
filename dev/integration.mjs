// Run on an empty, disposable dev/db.sh cluster. All provider calls are intercepted.
import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { setTimeout as wait } from 'node:timers/promises';
import http from 'node:http';
import { once } from 'node:events';

const db='postgresql://postgres@127.0.0.1:5499/postgres';
assert.equal(process.env.DATABASE_URL || db,db);
const sql=q=>{
  const r=spawnSync('psql',[db,'-XAtq','-v','ON_ERROR_STOP=1'],{
    input:q,encoding:'utf8',env:{PATH:process.env.PATH,PGCONNECT_TIMEOUT:'3'}
  });
  if(r.status!==0) throw Error('Local SQL failed. No query details logged.');
  return r.stdout.trim();
};
const pass=(ok,msg)=>{assert(ok,msg);console.log('PASS',msg);};
pass(sql(`select inet_server_addr()='127.0.0.1' and inet_server_port()=5499
 and game.conf('shop_mode')='test' and to_regclass('net.calls') is not null
 and not exists(select 1 from game.players) and not exists(select 1 from game.orders)
 and not exists(select 1 from pg_extension where extname='pg_net')`)==='t','empty isolated database, mock net and test store');
const literal=x=>x==null?'null':"'"+(typeof x==='object'?JSON.stringify(x):String(x)).replaceAll("'","''")+"'";
const rpc=(fn,args,role='anon')=>{
  assert(/^tl_[a-z_]+$/.test(fn));
  const params=Object.entries(args).map(([key,val])=>{
    assert(/^p_[a-z_0-9]+$/.test(key)); return key+' => '+literal(val);
  });
  return JSON.parse(sql(`set role ${role}; select coalesce(to_json(public.${fn}(${params})), 'null'::json)`));
};
const aud='qa.invalid', sub=randomUUID();
sql(`select game.conf_set('google_client','qa.invalid'); select game.conf_set('notify_url','http://127.0.0.1');`);
const origin='http://127.0.0.1', target='qa-only';
const sent=[], blocked=[];
const alg={name:'RSASSA-PKCS1-v1_5',hash:'SHA-256',modulusLength:2048,publicExponent:new Uint8Array([1,0,1])};
const keys=await crypto.subtle.generateKey(alg,true,['sign','verify']);
const jwk={...await crypto.subtle.exportKey('jwk',keys.publicKey),kid:'qa'};
const enc=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
async function signed(patch={}) {
  const now=Math.floor(Date.now()/1000);
  const input=enc({alg:'RS256',kid:jwk.kid})+'.'+enc({iss:'accounts.google.com',iat:now,exp:now+300,sub,aud,...patch});
  return input+'.'+Buffer.from(await crypto.subtle.sign(alg.name,keys.privateKey,Buffer.from(input))).toString('base64url');
}
const marker=randomUUID();
const localFetch=globalThis.fetch;
globalThis.fetch=async (url,opts={})=>{
  if(url==='https://www.googleapis.com/oauth2/v3/certs') return Response.json({keys:[jwk]});
  const path=String(url).slice(origin.length);
  if(String(url).startsWith(origin+'/rest/v1/rpc/')) {
    const fn=path.split('/').at(-1);
    const service=['tl_google','tl_snapshot','tl_commit'];
    assert([...service,'tl_notify_claim','tl_notify_done'].includes(fn));
    return Response.json(rpc(fn,JSON.parse(opts.body),service.includes(fn)?'service_role':'anon'));
  }
  if(String(url).startsWith(origin+'/bot'+marker+'/')) {
    const body=JSON.parse(opts.body);
    assert(body.chat_id===target);
    if(path.endsWith('/sendMessage')) sent.push(body);
    else assert(path.endsWith('/getChat'));
    return Response.json({ok:true});
  }
  blocked.push(true); throw Error('Unexpected outbound request');
};
let handler;
globalThis.Deno={env:{get:name=>name==='SUPABASE_URL'?origin:undefined},serve:fn=>{handler=fn;}};
async function edge(name) {
  await import('../server/'+name+'/index.ts');
  const run=handler;
  return async payload=>{
    const response=await run(new Request(origin,{method:'POST',body:JSON.stringify(payload)}));
    assert(response.ok);
    return response.json();
  };
}
const login=await edge('google-login'), economy=await edge('economy');
const sync=(code,rev,prefs={})=>economy({code,rev,prefs,request:randomUUID(),actions:[]});
const credential=await signed();
for(const patch of [{aud:'other.invalid'},{iss:'other.invalid'},{exp:1}]) {
  assert((await login({credential:await signed(patch)})).why==='bad_token');
}
pass(sql('select count(*) from game.players')==='0','wrong audience, issuer and expired token rejected');
const guest=rpc('tl_guest',{p_name:'QA'});
const state=await sync(guest.code,0,{made:true,name:'QA',mute:true});
pass(state.ok && (await login({credential,code:guest.code})).did==='linked','signed mock Google identity linked to Guest');
const account=await login({credential});
pass(account.did==='login' && account.save.mute && account.rev===state.rev,'new Google session opens same cloud save');
const admin=await login({credential:await signed({sub:randomUUID()})});
pass(admin.did==='new' && (await login({credential,code:admin.code})).why==='other','account switch requires confirmation');
sql(`insert into game.staff(player,role) values (game.pid(${literal(account.code)}),'test'),(game.pid(${literal(admin.code)}),'admin')`);
const code=account.code;
const order=rpc('tl_buy',{p_code:code,p_good:'start1'}).order;
pass(order.test && sql("select bool_and(test) from game.orders")==='t','test order only');
const slip=()=>rpc('tl_slip_put',{p_code:code,p_order:order.id,p_b64:Buffer.concat([Buffer.from([255,216,255]),randomBytes(1400)]).toString('base64')},'service_role');
const slipId=()=>Number(sql('select slip from game.orders'));
const decide=(id,ok)=>rpc('tl_judge',{p_code:admin.code,p_order:order.id,p_slip:id,p_ok:ok,p_reason:'QA'});
pass(slip().ok,'synthetic slip enters review');
const first=slipId();

// Bind the unmodified notifier to an ephemeral loopback port, even in a shared workspace.
Object.assign(process.env,{SUPABASE_URL:origin,SUPABASE_KEY:'fixture',TELEGRAM_API:origin,
  TELEGRAM_BOT_TOKEN:marker,ADMIN_CHAT_ID:target,SITE_URL:origin});
let server;
const listen=http.Server.prototype.listen;
http.Server.prototype.listen=function(){server=this;return listen.call(this,0,'127.0.0.1');};
try {await import('../notify/server.js');} finally {http.Server.prototype.listen=listen;}
if(!server.listening) await once(server,'listening');
try {
  const wake=async()=>{
    const body=sql('select body from net.calls order by at desc limit 1');
    const res=await localFetch(origin+':'+server.address().port+'/go',{method:'POST',body,redirect:'error'});
    assert.equal(res.status,202);
    await res.text(); await wait(50);
  };
  await wake(); await wake();
  pass(sent.length===1 && sql("select count(*) from game.notices where state='sent'")==='1','notifier handles repeated wake once');
  const msg=sent[0];
  pass(Object.keys(msg).sort().join(',')==='chat_id,link_preview_options,text' &&
    msg.text.includes('[ทดสอบ]') && msg.text.includes('#'+order.id) && msg.text.includes(origin) &&
    !msg.text.includes('QA') && !msg.text.includes(code) && !msg.text.includes('data:image'),'test destination receives only order summary');
  pass(decide(first,false).ok && !decide(first,true).ok && sql('select count(*) from game.grants')==='0' &&
    rpc('tl_wallet',{p_code:code}).ruby===0,'reject cannot credit or be reversed by retry');
  pass(slip().ok && slipId()!==first && decide(first,true).why==='newer','reattach and refuse outdated review');
  await wake();
  pass(sent.length===2 && decide(slipId(),true).ok && !decide(slipId(),true).ok,'one notification per slip, one approval per order');
  const a=await sync(code,account.rev), b=await sync(guest.code,a.rev);
  pass(b.ok && b.ruby===10 && b.save.coins===1030 && b.save.baits.star===6 && b.save.rods.filter(r=>r==='dragon').length===1 &&
    sql("select count(*) from game.ruby_ledger where source='order'")==='1','same delivery and wallet after switching back to Guest');
  pass(!blocked.length,'no unmocked provider requests');
} finally {server.close();server.closeAllConnections();}
