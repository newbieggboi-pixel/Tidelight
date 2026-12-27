// Load the Edge entry point through Node's TS support. All I/O is in memory.
import assert from 'node:assert/strict';
let handle;
globalThis.Deno={
  env:{get:name=>name==='SUPABASE_URL'?'https://fixture.invalid':null},
  serve:fn=>{handle=fn;}
};
const calls=[];
globalThis.fetch=async(url,{body})=>{
  assert(url.startsWith('https://fixture.invalid/rest/v1/rpc/tl_'));
  const fn=url.split('/').at(-1), args=JSON.parse(body);
  calls.push(fn);
  if(fn==='tl_snapshot') return Response.json({
    save:null,rev:0,ruby:17,now:Date.now(),meta:{},casts:{},party:[],shared:[],goods:[]
  });
  assert.equal(fn,'tl_commit');
  assert.equal(args.p_save.ruby,17);
  assert.equal(args.p_save.coins,30);
  assert.equal(args.p_rev,0);
  return Response.json({ok:true,rev:1,ruby:17,save:args.p_save});
};
await import('../server/economy/index.ts');
const send=(method,body)=>handle(new Request('https://fixture.invalid/functions/v1/economy',{method,body}));
assert.equal((await send('OPTIONS')).status,200);
assert.equal((await send('GET')).status,405);
assert.equal((await send('POST',' '.repeat(1500001))).status,413);
const result=await send('POST',JSON.stringify({request:crypto.randomUUID(),code:'fixture',rev:0,
  actions:[],prefs:{coins:123,ruby:444},save:{ruby:555}}));
assert.equal(result.status,200);
assert.equal((await result.json()).ruby,17);
assert.deepEqual(calls,['tl_snapshot','tl_commit']);
console.log('PASS Edge handler in memory with mocked runtime and RPC');
