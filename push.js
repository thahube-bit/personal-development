import { dateKey, scheduled } from './public/ledger.js';

const minute = 60000;
const encoder = new TextEncoder();
const b64url = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const encodeJSON = value => b64url(encoder.encode(JSON.stringify(value)));
const respond = (data, status = 200) => Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const providers = new Set(['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com']);
function pushURL(endpoint){
  if(typeof endpoint!=='string'||endpoint.length>2048)return null;
  try{
    const url=new URL(endpoint);
    return url.protocol==='https:'&&!url.username&&!url.password&&!url.port&&!url.hash&&providers.has(url.hostname)?url:null;
  }catch{return null;}
}

async function getKey(DB, create=false){
  const query=()=>DB.prepare('SELECT public_key, private_key FROM push_key WHERE id = 1').first();
  const existing=await query();
  if(existing||!create)return existing;
  const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const publicKey=b64url(new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey)));
  const privateKey=JSON.stringify(await crypto.subtle.exportKey('jwk',pair.privateKey));
  await DB.prepare('INSERT OR IGNORE INTO push_key VALUES (1, ?, ?)').bind(publicKey,privateKey).run();
  return query();
}

export async function pushSettings(request,DB){
  const action=new URL(request.url).searchParams.get('action');
  if(action==='push-key'&&request.method==='GET'){
    const {public_key}=await getKey(DB,true);
    return respond({ publicKey:public_key });
  }
  if(request.method!=='POST')return respond({error:'Unsupported method.'},405);
  const text=await request.text();
  if(text.length>3000)return respond({error:'Invalid notification subscription.'},400);
  let body;
  try{body=JSON.parse(text);}catch{return respond({error:'Invalid notification subscription.'},400);}
  const url=pushURL(body?.endpoint);
  if(!url)return respond({error:'This browser’s notification provider is unsupported.'},400);
  const endpoint=url.href;
  if(action==='push-disable'){
    await DB.prepare('DELETE FROM push_devices WHERE endpoint = ?').bind(endpoint).run();
    return respond({ok:true});
  }
  if(action==='push-status'){
    const row=await DB.prepare('SELECT 1 FROM push_devices WHERE endpoint = ?').bind(endpoint).first();
    return respond({enabled:!!row});
  }
  if(action==='push-enable'){
    const result=await DB.prepare(
      'INSERT INTO push_devices SELECT ?, ? WHERE (SELECT COUNT(*) FROM push_devices) < 5 OR EXISTS (SELECT 1 FROM push_devices WHERE endpoint = ?) ON CONFLICT(endpoint) DO UPDATE SET created_at = excluded.created_at'
    ).bind(endpoint,Date.now(),endpoint).run();
    if(!result.meta.changes)return respond({error:'Notifications are enabled on five devices. Disable them on one device first.'},409);
    return respond({ok:true});
  }
  if(action==='push-test'){
    const row=await DB.prepare('SELECT endpoint FROM push_devices WHERE endpoint = ?').bind(endpoint).first();
    const keys=await getKey(DB);
    if(!row||!keys)return respond({error:'Enable notifications on this device first.'},400);
    let result;
    try{result=await send(keys,url,'steady-test');}
    catch(error){
      const stage=error instanceof PushDeliveryError?error.stage:'send';
      console.warn('Test notification failed:',stage);
      return respond({error:stage==='provider'?'Could not reach your browser’s push service. Please try again.':'The notification could not be signed. Please try again later.'},502);
    }
    if(result===404||result===410)await DB.prepare('DELETE FROM push_devices WHERE endpoint = ?').bind(endpoint).run();
    if(result===404||result===410)return respond({error:'This device’s notification subscription expired. Enable notifications again.'},410);
    return result>=200&&result<300?respond({ok:true}):respond({error:`The push service declined the notification (HTTP ${result}).`},502);
  }
  return respond({error:'Unsupported notification action.'},404);
}

class PushDeliveryError extends Error {
  constructor(stage){super('Push delivery failed.');this.stage=stage;}
}
async function send(keys,url,topic){
  const jwt=encodeJSON({typ:'JWT',alg:'ES256'})+'.'+encodeJSON({
    aud:url.origin,exp:Math.floor(Date.now()/1000)+3600,sub:'https://personal-development.thahube.workers.dev'
  });
  let signature;
  try{
    const key=await crypto.subtle.importKey('jwk',JSON.parse(keys.private_key),{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
    signature=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,encoder.encode(jwt));
  }catch{throw new PushDeliveryError('signature');}
  const headers={
    Authorization:`vapid t=${jwt}.${b64url(new Uint8Array(signature))}, k=${keys.public_key}`,
    TTL:'600',Urgency:'high',Topic:topic
  };
  try{
    // Manual redirects work on this Worker's compatibility date and keep VAPID on its original origin.
    const post=target=>fetch(target.href,{method:'POST',body:new Uint8Array(0),redirect:'manual',headers});
    let response=await post(url);
    const location=response.headers.get('Location');
    if(location&&[307,308].includes(response.status)){
      const next=pushURL(new URL(location,url).href);
      if(next?.origin===url.origin){
        await response.body?.cancel().catch(()=>{});
        response=await post(next);
      }
    }
    await response.body?.cancel().catch(()=>{});
    return response.status;
  }catch{throw new PushDeliveryError('provider');}
}

const reminderClock = new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Maldives',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export function habitsDue(habits, at){
  const date=new Date(at), day=dateKey(date), time=reminderClock.format(date);
  return habits.some(h=>h.time===time&&h.reminder===true&&scheduled(h,day)&&!h.logs.includes(day));
}

export async function notifyHabits(DB, scheduledTime){
  const at=Math.floor(scheduledTime/minute)*minute;
  const workspace=await DB.prepare('SELECT body FROM workspace WHERE id = 1').first();
  if(at%(60*minute)===0)await DB.prepare('DELETE FROM push_deliveries WHERE scheduled_at < ?').bind(at-2*86400000).run();
  if(!workspace||!habitsDue(JSON.parse(workspace.body).habits||[],at))return;
  const devices=(await DB.prepare('SELECT endpoint FROM push_devices').all()).results;
  const keys=devices.length&&await getKey(DB);
  if(!keys)return;
  await Promise.all(devices.map(async ({endpoint})=>{
    const url=pushURL(endpoint);
    if(!url)return;
    const result=await DB.prepare('INSERT OR IGNORE INTO push_deliveries VALUES (?, ?)').bind(endpoint,at).run();
    if(!result.meta.changes)return;
    try{
      const status=await send(keys,url,'steady-'+Math.floor(at/minute));
      if(status===404||status===410)await DB.prepare('DELETE FROM push_devices WHERE endpoint = ?').bind(endpoint).run();
      if(status>=400&&status!==404&&status!==410)console.warn('Push service returned HTTP',status);
    }catch{console.warn('Habit push delivery failed.');}
  }));
}
