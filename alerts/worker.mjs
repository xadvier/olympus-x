/* Olympus X Web Push. One paired installation, no training data or custom messages. */
const ORIGIN='https://xadvier.github.io';
const CONTACT=ORIGIN+'/olympus-x/';
const text=str=>new TextEncoder().encode(str);
const raw=b=>new Uint8Array(b);
const join=(...parts)=>Uint8Array.from(parts.flatMap(p=>Array.from(raw(p))));
const encode=b=>btoa(String.fromCharCode(...raw(b))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const decode=str=>Uint8Array.from(atob(str.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
const digest=async value=>encode(await crypto.subtle.digest('SHA-256',text(value)));
const now=()=>Math.floor(Date.now()/1000);
function requireInput(ok){if(!ok)throw new RangeError('Invalid request')}
function keyBytes(v,n){
  requireInput(typeof v==='string'&&v.length<=90&&/^[A-Za-z0-9_-]+={0,2}$/.test(v));
  let k;
  try{k=decode(v)}catch{requireInput(false)}
  requireInput(k.length===n);
  return k;
}
function endpoint(value){
  requireInput(typeof value==='string'&&value.length<=2048&&/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9_:/=.-]+$/.test(value));
  const url=new URL(value);
  const allowed={
    'web.push.apple.com':/^\/[A-Za-z0-9_-]{10,}={0,2}$/,
    'fcm.googleapis.com':/^\/(?:fcm\/send|wp)\/[A-Za-z0-9_:-]{10,}$/,
    'updates.push.services.mozilla.com':/^\/wpush\/v[12]\/[A-Za-z0-9_=-]{10,}$/
  };
  requireInput(Object.hasOwn(allowed,url.hostname)&&allowed[url.hostname].test(url.pathname)&&value===url.href);
  return url;
}
function cleanConfig(x){
  requireInput(Array.isArray(x?.times)&&x.times.length===11);
  const times=x.times.map(t=>{
    requireInput(t===null||typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t));
    return t;
  });
  requireInput(typeof x.zone==='string'&&/^[a-zA-Z0-9_+/-]{1,64}$/.test(x.zone));
  const zone=new Intl.DateTimeFormat('en-US',{timeZone:x.zone}).resolvedOptions().timeZone;
  requireInput(typeof x.day==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.day)&&Number.isInteger(x.mute)&&x.mute>=0&&x.mute<=15);
  return {times,zone,day:x.day,mute:x.mute};
}
async function storageKey(env){
  return crypto.subtle.importKey('raw',decode(env.WRAP),'AES-GCM',false,['encrypt','decrypt']);
}
async function seal(value,env){
  const iv=rand(12);
  const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},await storageKey(env),text(JSON.stringify(value)));
  return encode(join(iv,data));
}
async function open(value,env){
  const buf=decode(value);
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},await storageKey(env),buf.slice(12));
  return JSON.parse(new TextDecoder().decode(data));
}
async function validateSub(s){
  endpoint(s?.endpoint);
  const peer=keyBytes(s.keys?.p256dh,65);
  requireInput(peer[0]===4);
  const auth=keyBytes(s.keys?.auth,16);
  try{await crypto.subtle.importKey('raw',peer,{name:'ECDH',namedCurve:'P-256'},false,[])}catch{requireInput(false)}
  return {endpoint:s.endpoint,keys:{p256dh:encode(peer),auth:encode(auth)}};
}
// RFC 8291 and RFC 8188, one small aes128gcm record. Use the runtime's Web Crypto.
async function hkdf(ikm,salt,info,length){
  const key=await crypto.subtle.importKey('raw',ikm,'HKDF',false,['deriveBits']);
  return raw(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt,info},key,length*8));
}
async function webPush(s,slot,env,seconds){
  const url=endpoint(s.endpoint),vapid=JSON.parse(env.VAPID);
  const signingKey=await crypto.subtle.importKey('jwk',vapid,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
  const pub=encode(join([4],decode(vapid.x),decode(vapid.y)));
  const head=encode(text(JSON.stringify({typ:'JWT',alg:'ES256'})));
  const claim=encode(text(JSON.stringify({aud:url.origin,sub:CONTACT,exp:seconds+3600})));
  const payload=head+'.'+claim;
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},signingKey,text(payload));
  const alg={name:'ECDH',namedCurve:'P-256'};
  const server=await crypto.subtle.generateKey(alg,true,['deriveBits']);
  const peer=decode(s.keys.p256dh),local=raw(await crypto.subtle.exportKey('raw',server.publicKey));
  const client=await crypto.subtle.importKey('raw',peer,alg,false,[]);
  const shared=await crypto.subtle.deriveBits({name:'ECDH',public:client},server.privateKey,256);
  const ikm=await hkdf(shared,decode(s.keys.auth),join(text('WebPush: info\0'),peer,local),32);
  const salt=rand(16);
  const cek=await hkdf(ikm,salt,text('Content-Encoding: aes128gcm\0'),16);
  const iv=await hkdf(ikm,salt,text('Content-Encoding: nonce\0'),12);
  const key=await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']);
  const message=join(text(JSON.stringify({slot})),[2]);
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,message);
  return {url:url.href,options:{method:'POST',redirect:'error',headers:{
    Authorization:`vapid t=${payload}.${encode(sig)}, k=${pub}`,
    'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',
    // Deduplication uses the DB claim and the service worker tag. Omit the optional Topic header.
    TTL:slot===11?'180':'600',Urgency:'high'
  },body:join(salt,[0,0,16,0,65],local,cipher)}};
}
// Only return a recognized provider code. Never save the endpoint or raw error body.
const providerReasons=new Set(['BadTtl','BadUrgency','BadWebPushRequest','BadWebPushTopic','VapidPkHashMismatch',
  'IdleTimeout','BadAuthorizationHeader','BadJwtToken','BadVapidPublicKey','BadDeviceToken','Unregistered','TooManyRequests']);
async function failureReason(res){
  if(!res.body)return null;
  const reader=res.body.getReader();
  try{
    const parts=[];let n=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      n+=value.length;
      if(n>2048)return null;
      parts.push(value);
    }
    const reason=JSON.parse(new TextDecoder().decode(join(...parts)))?.reason;
    return providerReasons.has(reason)?reason:null;
  }catch{return null}
  finally{try{await reader.cancel()}catch{}}
}
function due(config,history,seconds,touched){
  const fmt=new Intl.DateTimeFormat('en-US',{timeZone:config.zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',weekday:'short'});
  const result=[];
  // A short delivery window tolerates scheduler drift. Don't backfill new subscriptions.
  for(let t=seconds-seconds%60;t>=seconds-239&&t>=touched-59;t-=60){
    const p=Object.fromEntries(fmt.formatToParts(t*1000).map(x=>[x.type,x.value]));
    const day=`${p.year}-${p.month}-${p.day}`;
    config.times.forEach((time,i)=>{
      if(!time||time!==p.hour+':'+p.minute||history[i]===day||i===10&&p.weekday!=='Sun')return;
      if(i<4&&config.day===day&&(config.mute&(1<<i)))return;
      result.push({i,day});
    });
  }
  return result;
}
async function dispatch(env,seconds){
  const db=env.DB,row=await db.prepare('SELECT * FROM device WHERE id=1').first();
  if(!row)return;
  if(!row.subscription){
    if(!row.tick||seconds-row.tick>=1800)await db.prepare('UPDATE device SET tick=? WHERE id=1').bind(seconds).run();
    return;
  }
  const pending=row.test_at&&row.test_at<=seconds;
  const history=JSON.parse(row.history);
  const jobs=due(JSON.parse(row.config),history,seconds,row.touched);
  if(pending&&seconds-row.test_at<=300)jobs.unshift({i:11});
  if(!jobs.length&&!pending){
    if(!row.tick||seconds-row.tick>=1800)await db.prepare('UPDATE device SET tick=? WHERE id=1').bind(seconds).run();
    return;
  }
  const sub=await open(row.subscription,env);
  // Claim before sending. Conflicting syncs and duplicate cron invocations lose the claim.
  const batch=jobs.slice(0,4);
  for(const job of batch)if(job.i!==11)history[job.i]=job.day;
  const claimed=await db.prepare(`UPDATE device SET history=?,tick=?,revision=revision+1,
    test_at=CASE WHEN ? THEN NULL ELSE test_at END,
    test_state=CASE WHEN ? THEN ? ELSE test_state END
    WHERE id=1 AND revision=? RETURNING revision`).bind(JSON.stringify(history),seconds,pending?1:0,pending?1:0,
      seconds-row.test_at>300?'expired':'sending',row.revision).first();
  if(!claimed)return;
  for(const {i} of batch){
    let code=0,reason=null;
    try{
      const req=await webPush(sub,i,env,seconds);
      const res=await fetch(req.url,{...req.options,signal:AbortSignal.timeout(8000)});
      code=res.status;
      if(res.ok)await res.body?.cancel();
      else reason=await failureReason(res);
    }catch{ /* Never log subscription URLs, headers, payloads or provider error bodies. */ }
    const expired=code===410||code===404,ok=code>=200&&code<300;
    await db.prepare(`UPDATE device SET last_error=?,last_reason=?,test_state=CASE WHEN ? THEN ? ELSE test_state END,
      subscription=CASE WHEN ? THEN NULL ELSE subscription END WHERE id=1 AND revision=?`)
      .bind(ok?null:code,reason,i===11?1:0,ok?'accepted':'failed',expired?1:0,claimed.revision).run();
    if(!ok)console.warn(JSON.stringify({event:'push_issue',status:code,reason}));
    if(expired)break;
  }
}
const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, GET, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
const respond=(data,status=200)=>Response.json(data,{status,headers:cors});
async function readBody(req){
  requireInput(req.headers.get('Content-Type')?.split(';')[0]==='application/json'&&req.body);
  const parts=[];let n=0;
  for await(const chunk of req.body){
    n+=chunk.length;requireInput(n<=6144);parts.push(chunk);
  }
  return JSON.parse(new TextDecoder().decode(join(...parts)));
}
async function api(req,env){
  const path=new URL(req.url).pathname;
  if(req.method==='OPTIONS')return new Response(null,{headers:cors,status:204});
  if(path==='/health'&&req.method==='GET'){
    if(!(await env.GUARD.limit({key:'health'})).success)return respond({},429);
    const r=await env.DB.prepare('SELECT tick FROM device WHERE id=1').first();
    const ready=Boolean(r&&env.WRAP&&env.VAPID);
    return respond({service:'Olympus X',version:'0.4.4',ready,clock:!!r?.tick&&Math.abs(now()-r.tick)<2100},ready?200:503);
  }
  if(req.method!=='POST'||req.headers.get('Origin')!==ORIGIN||
    !['/sync','/off','/test','/status'].includes(path))return respond({},404);
  if(!(await env.GUARD.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'})).success)return respond({},429);
  const b=await readBody(req);
  requireInput(typeof b?.device==='string'&&/^[\w-]{43}$/.test(b.device));
  const owner=await digest(b.device),db=env.DB,ts=now();
  const forbidden=()=>respond({error:'pair'},403);
  const result=r=>r?respond({active:!!r.active,test:r.test_state,at:r.test_at,error:r.last_error,reason:r.last_reason}):forbidden();
  const fields='subscription IS NOT NULL AS active, test_state, test_at, last_error, last_reason';
  if(path==='/off'){
    const r=await db.prepare(`UPDATE device SET subscription=NULL,config=NULL,history='{}',revision=revision+1,
      test_at=NULL,test_state=NULL,last_error=NULL,last_reason=NULL WHERE id=1 AND owner=? RETURNING id`).bind(owner).first();
    return r?respond({active:false}):forbidden();
  }
  if(path==='/status')return result(await db.prepare(`SELECT ${fields} FROM device WHERE id=1 AND owner=?`).bind(owner).first());
  if(path==='/test'){
    const r=await db.prepare(`UPDATE device SET test_at=?,test_state='queued',last_test=?,revision=revision+1
      WHERE id=1 AND owner=? AND subscription IS NOT NULL AND last_test<=? RETURNING ${fields}`).bind(ts+60,ts,owner,ts-120).first();
    return r?result(r):respond({error:'wait'},429);
  }
  const config=cleanConfig(b.config);
  const invite=typeof b.code==='string'&&/^[a-f0-9]{24}$/.test(b.code)?await digest(b.code):'';
  const sub=await seal(await validateSub(b.subscription),env);
  const row=await db.prepare(`UPDATE device SET owner=?,invite=NULL,expires=NULL,
    subscription=?,config=?,revision=revision+1,touched=?,
    test_at=CASE WHEN subscription IS NULL THEN ? ELSE test_at END,
    test_state=CASE WHEN subscription IS NULL THEN 'queued' ELSE test_state END,
    last_test=CASE WHEN subscription IS NULL THEN ? ELSE last_test END
    WHERE id=1 AND (owner=? OR (owner IS NULL AND invite=? AND expires>?)) RETURNING ${fields}`)
    .bind(owner,sub,JSON.stringify(config),ts,ts+60,ts,owner,invite,ts).first();
  return result(row);
}
export {webPush,cleanConfig,endpoint,seal,open,dispatch,due,validateSub,failureReason};
export default {
  async fetch(request,env){
    try{return await api(request,env)}
    catch(err){
      if(err instanceof RangeError||err instanceof SyntaxError)return respond({error:'invalid'},400);
      console.warn(JSON.stringify({event:'api_failure'}));
      return respond({error:'unavailable'},503);
    }
  },
  async scheduled(controller,env){
    await dispatch(env,Math.floor(controller.scheduledTime/1000));
  }
};
