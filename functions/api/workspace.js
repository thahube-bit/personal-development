import { validate } from '../../public/ledger.js';
import { pushSettings } from '../../push.js';
import { workspacePasskeys } from './passkeys.js';

const json = (body, status = 200, headers = {}) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', ...headers }
});
const hash = async (value) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))), n => n.toString(16).padStart(2, '0')).join('');
const encode = new TextEncoder();
async function passwordHash(password, salt, secret) {
  // The deployment secret also protects the hashes if database contents are exposed.
  const key = await crypto.subtle.importKey('raw', encode.encode(JSON.stringify([password,secret])), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:encode.encode(salt), iterations:100000}, key, 256);
  return Array.from(new Uint8Array(bits), n=>n.toString(16).padStart(2,'0')).join('');
}
function equalDigest(a,b) {
  let difference=a.length^b.length;
  for(let i=0;i<a.length;i++)difference|=a.charCodeAt(i)^b.charCodeAt(i);
  return difference===0;
}
async function pinToken(secret, key, salt, expires) {
  const signingKey=await crypto.subtle.importKey('raw',encode.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const signature=await crypto.subtle.sign('HMAC',signingKey,encode.encode(JSON.stringify(['workspace-pin',key,salt,expires])));
  return expires+'.'+Array.from(new Uint8Array(signature),n=>n.toString(16).padStart(2,'0')).join('');
}
const validPin = pin => typeof pin==='string'&&/^\d{6}$/.test(pin);
const normalizeEmail = value => typeof value==='string'?value.trim().toLowerCase():'';
const cookie = (value, age, secure) => `growth=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${age}${secure ? '; Secure' : ''}`;

export async function onRequest({ request, env }) {
  const { DB, OWNER_PASSPHRASE } = env;
  if (!DB || !OWNER_PASSPHRASE || OWNER_PASSPHRASE.length < 24) return json({ error: 'Configure the database and owner passphrase.' }, 503);
  const url = new URL(request.url);
  const secure = url.protocol === 'https:';
  const action = url.searchParams.get('action');
  if (request.method !== 'GET' && request.headers.get('Origin') !== url.origin) return json({ error: 'Invalid origin.' }, 403);
  const owner = await DB.prepare('SELECT email, salt, password_hash FROM owner_login WHERE id = 1').first();
  if (request.method === 'GET' && action === 'auth') return json({ emailLogin: !!owner });
  const matchesPassword = async password => {
    if(typeof password!=='string'||password.length>256)return false;
    if(owner)return equalDigest(await passwordHash(password,owner.salt,OWNER_PASSPHRASE),owner.password_hash);
    return equalDigest(await hash(password),await hash(OWNER_PASSPHRASE));
  };
  const sessionKey = token => hash(token + OWNER_PASSPHRASE + (owner?.salt || ''));
  if (request.method === 'POST' && action === 'login') {
    const now = Date.now();
    const bucket = Math.floor(now / 600000);
    const client = request.headers.get('CF-Connecting-IP') || 'local';
    const limit = await DB.prepare(`INSERT INTO login_limits VALUES (?, ?, 1)
      ON CONFLICT(client) DO UPDATE SET attempts = CASE WHEN bucket = excluded.bucket THEN attempts + 1 ELSE 1 END, bucket = excluded.bucket
      RETURNING attempts`).bind(client, bucket).first();
    if (limit.attempts > 8) return json({ error: 'Too many attempts. Try again in ten minutes.' }, 429);
    const input = await readJSON(request, 2048);
    if ((owner && normalizeEmail(input?.email)!==owner.email) || !await matchesPassword(input?.password)) return json({ error: 'Incorrect sign-in details.' }, 401);
    const token = crypto.randomUUID() + crypto.randomUUID();
    await DB.batch([
      DB.prepare('DELETE FROM sessions WHERE expires < ?').bind(now),
      DB.prepare('DELETE FROM login_limits WHERE bucket < ?').bind(bucket - 1),
      DB.prepare('INSERT INTO sessions VALUES (?, ?)').bind(await sessionKey(token), now + 604800000)
    ]);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie(token, 604800, secure) });
  }
  const token = request.headers.get('Cookie')?.match(/(?:^|;\s*)growth=([a-f0-9-]{72})(?:;|$)/)?.[1];
  const key = token && await sessionKey(token);
  if (!key || !await DB.prepare('SELECT token FROM sessions WHERE token = ? AND expires > ?').bind(key, Date.now()).first()) {
    return json({ error: 'Sign in to continue.' }, 401);
  }
  if (request.method === 'POST' && action === 'logout') {
    await DB.prepare('DELETE FROM sessions WHERE token = ?').bind(key).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, secure) });
  }
  const pin=await DB.prepare('SELECT salt, pin_hash FROM workspace_pin WHERE id = 1').first();
  if(request.method==='POST'&&['pin-unlock','pin-set','pin-reset'].includes(action)){
    const bucket=Math.floor(Date.now()/600000);
    const attempt=await DB.prepare(`INSERT INTO login_limits VALUES ('workspace-pin', ?, 1)
      ON CONFLICT(client) DO UPDATE SET attempts=CASE WHEN bucket=excluded.bucket THEN attempts+1 ELSE 1 END, bucket=excluded.bucket
      RETURNING attempts`).bind(bucket).first();
    if(attempt.attempts>8)return json({error:'Too many attempts. Try again in ten minutes.'},429);
    const input=await readJSON(request,2048);
    if(action==='pin-unlock'){
      if(!pin)return json({ok:true});
      if(!validPin(input?.pin)||!equalDigest(await passwordHash(input.pin,pin.salt,OWNER_PASSPHRASE),pin.pin_hash))return json({error:'Incorrect PIN.'},403);
      return json({unlock:await pinToken(OWNER_PASSPHRASE,key,pin.salt,Date.now()+8*3600000)});
    }
    if(!await matchesPassword(input?.password))return json({error:'Incorrect account password.'},403);
    if(action==='pin-reset'){
      await DB.prepare('DELETE FROM workspace_pin WHERE id = 1').run();
      await DB.prepare("DELETE FROM login_limits WHERE client = 'workspace-pin'").run();
      return json({ok:true});
    }
    if(!validPin(input?.pin))return json({error:'Enter a six-digit PIN.'},400);
    const salt=crypto.randomUUID();
    const digest=await passwordHash(input.pin,salt,OWNER_PASSPHRASE);
    await DB.batch([
      DB.prepare('INSERT INTO workspace_pin VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET salt=excluded.salt,pin_hash=excluded.pin_hash').bind(salt,digest),
      DB.prepare("DELETE FROM login_limits WHERE client = 'workspace-pin'")
    ]);
    return json({unlock:await pinToken(OWNER_PASSPHRASE,key,salt,Date.now()+8*3600000)});
  }
  const passkeyAction = ['passkey-setup-options','passkey-setup-verify','passkey-unlock-options','passkey-unlock-verify','passkey-remove'].includes(action);
  const runPasskeys = async () => {
    if(request.method !== 'POST')return json({error:'Unsupported method.'},405);
    if(!pin)return json({error:'Set up an app PIN first.'},404);
    const confirmPassword = async password => {
      const bucket = Math.floor(Date.now()/600000);
      const limit = await DB.prepare(`INSERT INTO login_limits VALUES ('passkey-setup', ?, 1)
        ON CONFLICT(client) DO UPDATE SET attempts=CASE WHEN bucket=excluded.bucket THEN attempts+1 ELSE 1 END, bucket=excluded.bucket
        RETURNING attempts`).bind(bucket).first();
      if(limit.attempts>8)return json({error:'Too many attempts. Try again in ten minutes.'},429);
      if(!await matchesPassword(password))return json({error:'Incorrect account password.'},403);
    };
    const issueUnlock = () => pinToken(OWNER_PASSPHRASE,key,pin.salt,Date.now()+8*3600000);
    try{
      return await workspacePasskeys({ action, url, DB, input:await readJSON(request,32768),
        session:key, pinSalt:pin.salt, ownerSalt:owner?.salt || '', confirmPassword, issueUnlock, json });
    }catch(error){
      console.error('Passkey request could not complete:',action,error.name);
      return json({error:'Device unlock is unavailable. You can use your app PIN.'},503);
    }
  };
  if(passkeyAction&&action.startsWith('passkey-unlock-'))return runPasskeys();
  if(pin){
    const unlock=request.headers.get('X-Workspace-Unlock')||'';
    const expires=Number(unlock.match(/^(\d{13})\.[a-f0-9]{64}$/)?.[1]);
    if(!(expires>Date.now())||!equalDigest(unlock,await pinToken(OWNER_PASSPHRASE,key,pin.salt,expires))){
      return json({error:'Unlock Steady Days to continue.'},423);
    }
  }
  if(passkeyAction)return runPasskeys();
  if(action?.startsWith('push-')){
    try{return await pushSettings(request,DB);}
    catch{console.error('Notification request failed:',action);return json({error:'The notification service could not complete the request. Try again shortly.'},502);}
  }
  if (request.method === 'POST' && action === 'credentials') {
    const input = await readJSON(request, 4096);
    if (!await matchesPassword(input?.currentPassword)) return json({ error: 'Incorrect current password.' }, 403);
    const email = owner?.email || normalizeEmail(input.email);
    if (!/^[a-z0-9][a-z0-9._+-]{0,63}@gmail\.com$/.test(email)) return json({ error: 'Enter your Gmail address.' }, 400);
    if (typeof input.password !== 'string' || input.password.length < 14 || input.password.length > 128 || input.password === input.currentPassword) {
      return json({ error: 'Choose a different password with 14 to 128 characters.' }, 400);
    }
    const salt = crypto.randomUUID();
    const digest = await passwordHash(input.password,salt,OWNER_PASSPHRASE);
    const now = Date.now();
    const change = owner
      ? DB.prepare('UPDATE owner_login SET salt = ?, password_hash = ? WHERE id = 1 AND salt = ? AND EXISTS (SELECT 1 FROM sessions WHERE token = ? AND expires > ?)').bind(salt,digest,owner.salt,key,now)
      : DB.prepare('INSERT OR IGNORE INTO owner_login SELECT 1, ?, ?, ? WHERE EXISTS (SELECT 1 FROM sessions WHERE token = ? AND expires > ?)').bind(email,salt,digest,key,now);
    const [result] = await DB.batch([
      change,
      DB.prepare('DELETE FROM sessions WHERE EXISTS (SELECT 1 FROM owner_login WHERE salt = ?)').bind(salt)
    ]);
    if(!result.meta.changes)return json({ error:'Sign-in settings changed elsewhere. Reload and try again.' },409);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, secure) });
  }
  if (request.method === 'GET') {
    const row = await DB.prepare('SELECT revision, body FROM workspace WHERE id = 1').first();
    return json({ revision: row?.revision ?? 0, data:row?JSON.parse(row.body):null, emailLogin:!!owner, pinEnabled:!!pin });
  }
  if (request.method === 'PUT') {
    const input = await readJSON(request, 500000);
    if (!Number.isSafeInteger(input?.revision) || input.revision < 0 || !validate(input.data)) return json({ error: 'Invalid workspace data or storage limit reached.' }, 400);
    const { revision, data } = input;
    const body = JSON.stringify(data);
    const result = revision === 0
      ? await DB.prepare('INSERT OR IGNORE INTO workspace SELECT 1, 1, ? WHERE EXISTS (SELECT 1 FROM sessions WHERE token = ? AND expires > ?)').bind(body, key, Date.now()).run()
      : await DB.prepare('UPDATE workspace SET revision = revision + 1, body = ? WHERE id = 1 AND revision = ? AND EXISTS (SELECT 1 FROM sessions WHERE token = ? AND expires > ?)').bind(body, revision, key, Date.now()).run();
    return result.meta.changes ? json({ revision: revision + 1 }) : json({ error: 'This workspace changed on another device. Reload and try again.' }, 409);
  }
  if (request.method === 'DELETE') {
    const input = await readJSON(request, 2048);
    if (!await matchesPassword(input?.password)) return json({ error: 'Incorrect password.' }, 403);
    await DB.batch([DB.prepare('DELETE FROM workspace'), DB.prepare('DELETE FROM sessions')]);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, secure) });
  }
  return json({ error: 'Unsupported method.' }, 405);
}

async function readJSON(request, limit) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0, body = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) { await reader.cancel(); return null; }
    body += decoder.decode(value, { stream: true });
  }
  try { return JSON.parse(body + decoder.decode()); } catch { return null; }
}
