// Keeps the app's own files on the device, so it opens without internet.
// Private data never passes through here: /api/ requests always go straight to the server.
const NAMES='steady-app-', POINTER='steady-pointer', FAST=4000;
const isPage=text=>text.includes('<title>Steady Days</title>')&&text.includes('id="main"');

async function filesFrom(url,text){
  const found=[];
  if(/\.css($|\?)/.test(url))for(const match of text.matchAll(/url\(["']?(\/[^"')]+)["']?\)/g))found.push(match[1]);
  else if(/\.m?js($|\?)/.test(url)){
    for(const match of text.matchAll(/(?:from\s*|import\s*\(\s*|^import\s+)['"](\.{1,2}\/[^'"]+\.m?js(?:\?[^'"]*)?)['"]/gm))found.push(match[1]);
    if(url.includes('pdf-view'))found.push('/vendor/pdf.worker.min.mjs');
  }else for(const match of text.matchAll(/(?:href|src)="(\/[^"#]+\.[a-z0-9]+(?:\?[^"]*)?)"/g))found.push(match[1]);
  return found.map(path=>new URL(path,new URL(url,self.location.origin)).href).filter(path=>path.startsWith(self.location.origin+'/'));
}
let building=null;
async function build(page){
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(page)));
  const name=NAMES+[...digest.slice(0,8)].map(n=>n.toString(16).padStart(2,'0')).join('');
  const pointer=await caches.open(POINTER), current=await (await pointer.match('/current'))?.text();
  if(current===name)return;
  const cache=await caches.open(name), seen=new Set(), queue=await filesFrom('/',page);
  while(queue.length){
    const batch=queue.splice(0,6).filter(url=>!seen.has(url)&&seen.add(url));
    for(const more of await Promise.all(batch.map(async url=>{
      let response=url.includes('?v=')?await caches.match(url):null;
      if(!response){
        response=await fetch(url,{cache:url.includes('?v=')?'default':'no-cache'});
        if(!response.ok||/\.m?js|\.css/.test(url)&&(response.headers.get('Content-Type')||'').includes('text/html'))throw new Error('Missing '+url);
      }
      await cache.put(url,response.clone());
      return /\.(m?js|css)($|\?)/.test(url)&&!url.includes('/vendor/')?filesFrom(url,await response.text()):[];
    })))queue.push(...more);
  }
  await cache.put('/',new Response(page,{headers:{'Content-Type':'text/html; charset=utf-8',...policy}}));
  await pointer.put('/current',new Response(name));
  for(const old of await caches.keys())if(old.startsWith(NAMES)&&old!==name)await caches.delete(old);
}
let policy={};
function readPolicy(response){
  policy={};
  for(const name of ['Content-Security-Policy','X-Content-Type-Options','Referrer-Policy']){
    const value=response.headers.get(name);if(value)policy[name]=value;
  }
}
const update=page=>building??=build(page).catch(()=>{}).finally(()=>{building=null;});
async function saved(request){
  const name=await (await (await caches.open(POINTER)).match('/current'))?.text();
  return name?(await caches.open(name)).match(request):undefined;
}
const within=(request,time,options)=>fetch(request,{...options,signal:AbortSignal.timeout(time)});

async function openPage(event){
  const copy=await saved('/');
  try{
    const response=await within(event.request.url,copy?FAST:30000,{cache:'no-cache',credentials:'same-origin'});
    if(response.ok){
      const page=await response.clone().text();
      // A Wi-Fi sign-in page is not the app.
      if(isPage(page)){readPolicy(response);event.waitUntil(update(page));return response;}
      if(copy&&response.redirected)return copy;
    }
    return copy&&!response.ok?copy:response;
  }catch(error){if(copy)return copy;throw error;}
}
async function openFile(request){
  const copy=await saved(request);
  if(copy&&new URL(request.url).search)return copy;
  try{
    const response=await within(request,copy?FAST:60000);
    return response.ok||!copy?response:copy;
  }catch(error){if(copy)return copy;throw error;}
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    try{
      const response=await fetch('/',{cache:'no-cache'}), page=await response.text();
      if(response.ok&&isPage(page)){readPolicy(response);await update(page);}
    }catch{}
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const {request}=event, url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||url.pathname==='/sw.js')return;
  if(request.mode==='navigate'){if(url.pathname==='/')event.respondWith(openPage(event));return;}
  event.respondWith(openFile(request));
});

self.addEventListener('push', event => {
  event.waitUntil(self.registration.showNotification('Steady Days', {
    body:'A habit is due. Tap to open your routine.',
    icon:'/icon-192.png?v=da35790ae28c',
    data:{path:'/#habits'}
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL(event.notification.data.path,self.location.origin).href;
  event.waitUntil((async()=>{
    const windows = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){
      if(new URL(client.url).origin===self.location.origin){
        await client.navigate(url);
        return client.focus();
      }
    }
    return self.clients.openWindow(url);
  })());
});
