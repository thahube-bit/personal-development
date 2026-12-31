// Work without internet: an encrypted copy of the workspace on this device, saved changes that wait
// for a connection, and a three-way merge when the server copy also changed.
const DB='steady-days-offline', STORE='box', ROUNDS=600000;
const encoder=new TextEncoder(), decoder=new TextDecoder();
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);

export function same(a,b){
  if(a===b)return true;
  if(Array.isArray(a))return Array.isArray(b)&&a.length===b.length&&a.every((item,i)=>same(item,b[i]));
  if(!isRecord(a)||!isRecord(b))return false;
  const keys=Object.keys(a).filter(key=>a[key]!==undefined);
  return keys.length===Object.keys(b).filter(key=>b[key]!==undefined).length&&keys.every(key=>same(a[key],b[key]));
}
const itemKey=item=>isRecord(item)?item.id??item.date??item.day:undefined;
const keyed=list=>{const keys=list.map(itemKey);return keys.every(key=>typeof key==='string')&&new Set(keys).size===keys.length;};
const plain=list=>list.every(item=>typeof item!=='object')&&new Set(list).size===list.length;
const sorted=list=>list.every((item,i)=>!i||list[i-1]<=item);

// Keeps changes from both sides. When both changed the same value, this device wins.
export function merge(base,mine,theirs,path=[]){
  if(same(mine,theirs)||same(base,theirs))return mine;
  if(same(base,mine))return theirs;
  // A changed item is kept when the other side only deleted it.
  if(mine===undefined)return theirs;
  if(theirs===undefined)return mine;
  if(path[0]==='zikr'&&path[1]==='days'&&['count','seconds'].includes(path.at(-1))&&[mine,theirs].every(Number.isInteger)){
    return Math.max(0,theirs+mine-(Number.isInteger(base)?base:0));
  }
  if(isRecord(mine)&&isRecord(theirs)){
    const from=isRecord(base)?base:{}, result={};
    for(const key of new Set([...Object.keys(theirs),...Object.keys(mine)])){
      const value=merge(from[key],mine[key],theirs[key],[...path,key]);
      if(value!==undefined)result[key]=value;
    }
    return result;
  }
  if(Array.isArray(mine)&&Array.isArray(theirs)){
    const from=Array.isArray(base)?base:[];
    if(from.length+mine.length+theirs.length&&[from,mine,theirs].every(keyed)){
      const [a,b,c]=[from,mine,theirs].map(list=>new Map(list.map(item=>[itemKey(item),item])));
      const keep=key=>merge(a.get(key),b.get(key),c.get(key),[...path,key]);
      // New items keep the end of the list they were added to.
      const front=mine.length&&!a.has(itemKey(mine[0])), added=mine.map(itemKey).filter(key=>!c.has(key));
      const order=front?[...added,...c.keys()]:[...c.keys(),...added];
      return order.map(keep).filter(item=>item!==undefined);
    }
    if([from,mine,theirs].every(plain)){
      const result=[...theirs.filter(item=>mine.includes(item)||!from.includes(item)),...mine.filter(item=>!theirs.includes(item)&&!from.includes(item))];
      if(path[0]==='zikr'&&path[1]==='receipts')return result.slice(-96);
      return sorted(mine)&&sorted(theirs)?result.sort((a,b)=>a<b?-1:a>b?1:0):result;
    }
  }
  return mine;
}
export function combine(base,mine,theirs,validate){
  const full=merge(base,mine,theirs);
  if(validate(full))return full;
  const parts={...theirs};
  for(const key of new Set([...Object.keys(mine),...Object.keys(base)]))if(!same(mine[key],base[key])){
    if(mine[key]===undefined)delete parts[key];else parts[key]=mine[key];
  }
  return validate(parts)?parts:null;
}

/* Device storage */
let opened;
const database=()=>opened??=new Promise((resolve,reject)=>{
  const request=indexedDB.open(DB,1);
  request.onupgradeneeded=()=>request.result.createObjectStore(STORE);
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>{opened=undefined;reject(request.error);};
});
async function box(mode,run){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,mode);let result;
    run(tx.objectStore(STORE),value=>{result=value;},tx);
    tx.oncomplete=()=>resolve(result);
    tx.onabort=tx.onerror=()=>reject(tx.error||new Error('Device storage is not available.'));
  });
}
const read=key=>box('readonly',(store,done)=>{store.get(key).onsuccess=event=>done(event.target.result);});
const write=(key,value)=>box('readwrite',store=>store.put(value,key));

/* Encryption: anyone can add a copy with the public key; only the PIN opens it. */
const crypt=globalThis.crypto?.subtle;
async function pinKey(pin,salt){
  const material=await crypt.importKey('raw',encoder.encode(pin),'PBKDF2',false,['deriveKey']);
  return crypt.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:ROUNDS},material,{name:'AES-GCM',length:256},false,['wrapKey','unwrapKey']);
}
const RSA={name:'RSA-OAEP',hash:'SHA-256'};
async function makeKeys(pin){
  const pair=await crypt.generateKey({...RSA,modulusLength:2048,publicExponent:new Uint8Array([1,0,1])},pin!==null,['encrypt','decrypt']);
  const keys={id:crypto.randomUUID(),pub:pair.publicKey};
  if(pin===null)keys.open=pair.privateKey;
  else{
    keys.salt=crypto.getRandomValues(new Uint8Array(16));keys.iv=crypto.getRandomValues(new Uint8Array(12));
    keys.locked=await crypt.wrapKey('pkcs8',pair.privateKey,await pinKey(pin,keys.salt),{name:'AES-GCM',iv:keys.iv});
  }
  return {keys,secret:pair.privateKey};
}
const openKeys=async(keys,pin)=>keys.open||crypt.unwrapKey('pkcs8',keys.locked,await pinKey(pin,keys.salt),{name:'AES-GCM',iv:keys.iv},RSA,false,['decrypt']);
async function seal(keys,value){
  const secret=await crypt.generateKey({name:'AES-GCM',length:256},true,['encrypt']), iv=crypto.getRandomValues(new Uint8Array(12));
  const body=await crypt.encrypt({name:'AES-GCM',iv},secret,encoder.encode(JSON.stringify(value)));
  return {keyId:keys.id,iv,body,secret:await crypt.encrypt(RSA,keys.pub,await crypt.exportKey('raw',secret))};
}
async function unseal(secret,copy){
  const key=await crypt.importKey('raw',await crypt.decrypt(RSA,secret,copy.secret),'AES-GCM',false,['decrypt']);
  return JSON.parse(decoder.decode(await crypt.decrypt({name:'AES-GCM',iv:copy.iv},key,copy.body)));
}

const fail=(message,status)=>Object.assign(new Error(message),{status});
export const noInternet='No internet. Try again when you are connected.';

export function createOffline({request,validate,onUnlock,onData,onLocked,onChange}){
  let keys=null, disk={waiting:0}, memory=null, pin='', online=navigator.onLine, issue='', epoch=0, seq=0;
  let chain=Promise.resolve(), syncing=null, opening=null, lastPull=0;
  const ready=(async()=>{
    if(!crypt)return;
    try{keys=await read('keys')||null;const copy=await read('copy');disk={waiting:copy?.waiting||0,saved:!!copy};}
    catch{keys=null;}
  })();
  const changed=()=>onChange(status());
  const status=()=>({online,waiting:memory?.waiting??disk.waiting,issue,ready:!!keys&&!!disk.saved,possible:!!crypt&&!!globalThis.indexedDB,syncing:!!syncing,needsPin:!memory&&!keys?.open&&disk.waiting>0});
  function setOnline(value){if(online!==value){online=value;changed();}}

  async function net(method='GET',payload,action=''){
    if(!navigator.onLine){setOnline(false);throw Object.assign(fail(noInternet),{offline:true});}
    try{const result=await request(method,payload,action);setOnline(true);return result;}
    catch(error){if(error.offline){setOnline(false);error.message=noInternet;}else setOnline(true);throw error;}
  }
  // After an unlock without internet, the server still needs the PIN once.
  async function authed(method,payload){
    try{return await net(method,payload);}
    catch(error){
      if(error.status!==423||!pin)throw error;
      const mine=epoch, result=await net('POST',{pin},'pin-unlock');
      if(mine!==epoch)throw error;
      onUnlock(result.unlock);
      return net(method,payload);
    }
  }
  function persist(){
    if(!keys||!memory)return Promise.resolve(false);
    const target=keys, {waiting,revision,local,base,emailLogin,pinEnabled}=memory;
    const value={revision,local,base:waiting?base:null,emailLogin,pinEnabled};
    const job=chain.then(async()=>{
      const copy={...await seal(target,value),waiting,savedAt:Date.now()};
      const stored=await box('readwrite',(store,done)=>{
        store.get('copy').onsuccess=event=>{
          const old=event.target.result;
          // Never replace waiting changes that this page has not opened.
          if(old?.waiting&&disk.unread){done(false);return;}
          store.put(copy,'copy');done(true);
        };
      });
      if(stored)disk={waiting,saved:true};
      return stored;
    });
    chain=job.catch(()=>{});
    return job;
  }
  const keep=()=>void persist().then(changed,()=>{});
  function remember(result){
    if(memory?.waiting)return;
    if(disk.waiting&&!memory)disk.unread=true;
    if(result.pinEnabled&&keys?.open&&!opening)forgetOpen();
    memory={waiting:0,revision:result.revision,local:result.data,base:result.data,emailLogin:result.emailLogin,pinEnabled:!!result.pinEnabled};
    if(!result.data)return;
    if(!keys&&crypt&&!result.pinEnabled&&!opening)opening=renew(null).finally(()=>{opening=null;});
    if(opening)void opening.then(keep,()=>{});else keep();
  }
  // A PIN was added on another device: a copy saved without a PIN must not stay here.
  function forgetOpen(){
    keys=null;disk={waiting:0,saved:false};
    chain=chain.then(()=>box('readwrite',store=>store.clear())).catch(()=>{});
  }
  async function renew(secretPin){
    await chain;
    const made=await makeKeys(secretPin);
    await box('readwrite',store=>{store.put(made.keys,'keys');store.delete('copy');store.delete('tries');});
    keys=made.keys;disk={waiting:0,saved:false};
    try{void navigator.storage?.persist?.();}catch{}
  }
  async function openCopy(secret){
    const copy=await read('copy');
    if(!copy||copy.keyId!==keys.id)return false;
    const value=await unseal(secret,copy);
    memory={...value,waiting:copy.waiting,base:value.base||value.local};
    disk={waiting:copy.waiting,saved:true};
    return true;
  }
  // The server accepted this PIN.
  async function acceptPin(value){
    pin=value;
    if(!crypt)return;
    const mine=epoch;
    const work=async()=>{
      if(keys?.locked){
        let secret=null;
        try{secret=await openKeys(keys,value);}catch{}
        if(mine!==epoch)return;
        if(secret){if(disk.waiting)await openCopy(secret);return;}
        if(disk.waiting){issue='old-pin';disk.unread=true;changed();return;}
      }
      await renew(value);
    };
    opening=work().catch(()=>{}).finally(()=>{opening=null;});
    if(disk.waiting)await opening;
  }
  async function unlockHere(value){
    const tries=await read('tries')||{count:0,until:0};
    if(tries.until>Date.now())throw fail('Too many attempts. Try again in ten minutes.',429);
    let secret;
    try{secret=await openKeys(keys,value);}
    catch{
      const count=tries.count+1;
      await write('tries',count>=8?{count:0,until:Date.now()+600000}:{count,until:0});
      throw fail('Incorrect PIN.',403);
    }
    await write('tries',{count:0,until:0});
    if(!await openCopy(secret))throw fail(noInternet);
    pin=value;changed();
  }
  const answer=()=>({revision:memory.revision,data:memory.local,emailLogin:memory.emailLogin,pinEnabled:memory.pinEnabled});

  async function queue(data){
    if(!validate(data)||encoder.encode(JSON.stringify(data)).length>490000)throw fail('Invalid workspace data or storage limit reached.',400);
    const before={...memory};
    memory={...memory,local:data,waiting:memory.waiting+1};seq++;
    let stored=false;
    try{stored=await persist();}catch{}
    if(!stored&&memory){memory=before;throw fail(keys?'No internet, and this change could not be saved on your phone.':noInternet);}
    changed();
  }
  function sync(){
    if(syncing)return syncing;
    if(!memory?.waiting)return Promise.resolve();
    const mine=epoch;
    const run=async()=>{
      let sent=0;
      try{
        for(let round=0;memory?.waiting&&round<6;round++){
          const at=seq, local=memory.local, base=memory.base;
          const remote=await authed('GET');
          if(mine!==epoch)return;
          let target=local;
          if(remote.data&&remote.revision!==memory.revision)target=combine(base,local,remote.data,validate);
          if(!target){issue='choose';memory.other=remote;return;}
          let revision=remote.revision;
          if(!same(target,remote.data)){
            try{revision=(await authed('PUT',{revision,data:target})).revision;}
            catch(error){if(error.status===409)continue;throw error;}
          }
          if(mine!==epoch)return;
          issue='';sent=memory.waiting;
          const newer=seq!==at;
          memory={...memory,revision,base:target,local:newer?merge(local,memory.local,target):target,waiting:newer?1:0,pinEnabled:!!remote.pinEnabled,emailLogin:remote.emailLogin};
          await persist().catch(()=>{});
          if(mine!==epoch)return;
        }
        if(memory&&!memory.waiting)onData(answer(),sent);
      }catch(error){
        if(mine!==epoch||error.offline)return;
        if(error.status===401)issue='sign-in';
        else if(error.status===423||error.status===403)onLocked();
        else issue='failed';
      }
    };
    syncing=run().finally(()=>{syncing=null;changed();});
    changed();
    return syncing;
  }
  // Brings changes made on another device.
  async function pull(){
    if(!memory||memory.waiting||syncing||issue==='sign-in')return;
    const mine=epoch, at=seq;lastPull=Date.now();
    try{
      const result=await authed('GET');
      if(mine!==epoch||at!==seq||!memory||memory.waiting||!result.data)return;
      if(result.revision>memory.revision){remember(result);onData(answer(),0);}
    }catch(error){if(mine===epoch&&error.status===423)onLocked();}
  }
  const refresh=(force=false)=>{
    if(!memory||document.hidden||!navigator.onLine)return;
    if(memory.waiting){if(!issue||issue==='failed')void sync();}
    else if(force||!online||Date.now()-lastPull>60000)void pull();
  };

  async function call(method='GET',payload,action=''){
    await ready;
    if(action==='pin-unlock'){
      let result;
      try{result=await net(method,payload,action);}
      catch(error){
        if(!error.offline)throw error;
        if(!keys?.locked||!disk.saved)throw error;
        await unlockHere(payload.pin);return {unlock:''};
      }
      await acceptPin(payload.pin);
      return result;
    }
    if(action){
      const result=await net(method,payload,action);
      if(action==='pin-set'){pin=payload.pin;await renew(payload.pin);keep();}
      if(action==='pin-reset'){pin='';await wipe(false);}
      return result;
    }
    if(method==='GET'){
      if(!memory&&disk.waiting){
        if(!keys?.open)throw fail('Unlock Steady Days to continue.',423);
        await openCopy(keys.open);
      }
      if(memory?.waiting){await sync();if(memory?.waiting)return answer();}
      const at=seq;
      try{
        const result=await authed('GET');
        if(at===seq)remember(result);
        return result;
      }catch(error){
        if(error.status===423&&keys?.open&&!disk.waiting)forgetOpen();
        if(!error.offline)throw error;
        if(memory?.local)return answer();
        if(keys&&disk.saved){
          if(!keys.open)throw fail('Unlock Steady Days to continue.',423);
          if(await openCopy(keys.open))return answer();
        }
        throw Object.assign(fail(noInternet),{noCopy:true});
      }
    }
    if(method==='PUT'){
      if(opening)await opening;
      if(!memory)throw fail('Unlock Steady Days to continue.',423);
      if(memory.waiting){await queue(payload.data);if(online&&!issue)setTimeout(refresh,0);return {revision:payload.revision};}
      if(online||navigator.onLine&&!keys)try{
        const mine=epoch, result=await authed(method,payload);
        if(mine===epoch&&memory){seq++;memory={...memory,revision:result.revision,local:payload.data,base:payload.data};keep();}
        return result;
      }catch(error){
        if(!error.offline&&!(error.status===409&&payload.revision===memory?.revision&&keys))throw error;
      }
      await queue(payload.data);
      setTimeout(refresh,0);
      return {revision:payload.revision};
    }
    const result=await net(method,payload,action);
    if(method==='DELETE')await wipe();
    return result;
  }
  function lock(){epoch++;seq++;memory=null;pin='';if(issue!=='old-pin')issue='';changed();}
  async function wipe(clear=true){
    if(clear)lock();
    await chain;
    try{await box('readwrite',store=>store.clear());}catch{}
    keys=null;disk={waiting:0,saved:false};issue='';changed();
  }
  // Used only when both copies changed in a way that cannot be joined.
  async function choose(mine){
    const other=memory?.other;if(!other)return;
    delete memory.other;issue='';
    if(mine)memory={...memory,revision:other.revision,base:other.data};
    else{memory={...memory,revision:other.revision,base:other.data,local:other.data,waiting:0};await persist().catch(()=>{});onData(answer(),0);}
    changed();await sync();
  }
  async function useOldPin(value){
    const secret=await openKeys(keys,value).catch(()=>{throw fail('Incorrect PIN.',403);});
    const copy=await read('copy'), saved=await unseal(secret,copy), now=pin;
    memory={...memory,local:saved.local,base:saved.base||saved.local,revision:saved.revision,waiting:copy.waiting};
    disk={waiting:copy.waiting,saved:true};issue='';
    await sync();
    if(!memory?.waiting&&now){await renew(now);keep();}
  }
  addEventListener('online',()=>refresh(true));
  addEventListener('offline',()=>setOnline(false));
  document.addEventListener('visibilitychange',()=>refresh());
  setInterval(()=>{if(memory&&(memory.waiting||!online))refresh();},15000);
  const current=()=>memory&&answer();
  return {call,status,current,ready,lock,wipe,choose,useOldPin,refresh};
}
