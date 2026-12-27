import { economy } from './verify.js';
const headers = {'access-control-allow-origin':'https://tidelight.onrender.com','access-control-allow-headers':'content-type, apikey','access-control-allow-methods':'POST','content-type':'application/json','cache-control':'no-store','vary':'origin'};
const reply = (data: unknown,status=200) => new Response(JSON.stringify(data),{status,headers});
async function call(name:string, args:unknown) {
  const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const r=await fetch(Deno.env.get('SUPABASE_URL')+'/rest/v1/rpc/'+name,{
    method:'POST',headers:{apikey:key,authorization:'Bearer '+key,'content-type':'application/json'},body:JSON.stringify(args)});
  if(!r.ok) throw new Error('db');
  return r.json();
}
Deno.serve(async req=>{
  if(req.method==='OPTIONS') return new Response(null,{headers});
  if(req.method!=='POST') return reply({},405);
  try {
    const text=await req.text();
    if(text.length>1500000) return reply({},413);
    return reply(await economy(JSON.parse(text),call));
  } catch { return reply({ok:false,why:'server'},503); }
});
