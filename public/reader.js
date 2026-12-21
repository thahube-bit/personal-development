import {openOriginalPdf,pdfMetadata,pdfWordBounds} from './pdf-view.js?v=20261219-original';
import {openZip} from './daily-story.js?v=20261219-reader';
const DB='steady-days-reading-v1', STORE='books', LOCAL='steady-days:reading-progress-v1', WORDS='steady-days:reading-dictionary-v1';
const TRANSLATIONS='steady-days:epub-dhivehi-v1',TRANSLATE_MODE='steady-days:epub-dhivehi-enabled';
const MAX_FILE=50*1024*1024,MAX_PAGES=2500,MAX_TEXT=15*1024*1024,MAX_BOOKS=30;
const requestValue=req=>new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
function openDb(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:'id'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function dbRead(key){const db=await openDb();try{const s=db.transaction(STORE,'readonly').objectStore(STORE);return await requestValue(key===undefined?s.getAll():s.get(key));}finally{db.close();}}
async function dbWrite(book,id){const db=await openDb();try{await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite'),s=tx.objectStore(STORE);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Storage operation failed.'));if(book)s.put(book);else s.delete(id);});}finally{db.close();}}
const readJson=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')||fallback;}catch{return fallback;}};
const writeJson=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
export function sanitizeReadingProgress(records){
  const output={};
  for(const [id,v] of Object.entries(records||{})){
    if(!/^[a-f0-9]{64}$/.test(id)||!v||!Number.isInteger(v.total)||v.total<1||v.total>MAX_PAGES||!Number.isInteger(v.page)||v.page<1||v.page>v.total||typeof v.read!=='string'||v.read.length!==v.total||!/^[01]+$/.test(v.read)||!Number.isSafeInteger(v.updated)||v.updated<0)continue;
    output[id]={total:v.total,page:v.page,read:v.read,updated:v.updated};
  }
  return output;
}
export function mergeReadingProgress(local,remote){
  const a=sanitizeReadingProgress(local),b=sanitizeReadingProgress(remote),merged={...a,...b};
  for(const [id,l] of Object.entries(a)){
    const r=b[id];if(!r||r.total!==l.total)continue;
    const newest=l.updated>r.updated?l:r;
    merged[id]={...newest,read:[...l.read].map((c,i)=>c==='1'||r.read[i]==='1'?'1':'0').join('')};
  }
  // Bounded metadata; never keep book content in the workspace.
  return Object.fromEntries(Object.entries(merged).sort((a,b)=>b[1].updated-a[1].updated).slice(0,MAX_BOOKS));
}
export function readingState(book,records){
  const old=records[book.id];
  return old?.total===book.pages.length?old:{total:book.pages.length,page:1,read:'0'.repeat(book.pages.length),updated:0};
}
export function advanceReading(state,target,mark=false,now=Date.now()){
  const page=Math.max(1,Math.min(state.total,Math.trunc(target)||1));
  let read=state.read;
  if(mark)read=read.slice(0,state.page-1)+'1'+read.slice(state.page);
  return {...state,page,read,updated:Math.max(now,state.updated+1)};
}
const countRead=p=>[...p.read].filter(c=>c==='1').length;
const textClean=t=>String(t||'').replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
const xml=text=>{const d=new DOMParser().parseFromString(text,'application/xml');if(d.getElementsByTagName('parsererror').length)throw Error('The EPUB has invalid XHTML or XML.');return d;};
const tags=(node,tag)=>Array.from(node.getElementsByTagNameNS('*',tag));
const resolve=(base,href)=>{const u=new URL(href,'https://epub.invalid/'+base);if(u.origin!=='https://epub.invalid')throw Error('External EPUB content is not supported.');return decodeURIComponent(u.pathname.slice(1));};
const BLOCKS=new Set(['p','h1','h2','h3','h4','h5','h6','li','blockquote','pre','div','section','article','dd','dt','figcaption','td']);
export function epubParagraphs(doc){
  const body=tags(doc,'body')[0];if(!body)return [];
  const result=[];let buffer='';
  const flush=()=>{const p=textClean(buffer);if(p)result.push(p);buffer='';};
  function walk(node){
    if(node.nodeType===3||node.nodeType===4){buffer+=node.nodeValue;return;}
    if(node.nodeType!==1)return;
    const name=node.localName.toLowerCase();
    if(['script','style','head','svg','math','iframe','object','audio','video','nav','noscript'].includes(name))return;
    if(name==='br'){flush();return;}
    const block=BLOCKS.has(name);
    if(block)flush();
    for(const child of node.childNodes)walk(child);
    if(block)flush();
  }
  walk(body);flush();return result;
}
export function paginateParagraphs(paragraphs,maxWords=380){
  const pages=[];let current=[],count=0;
  const flush=()=>{if(current.length)pages.push(current.join('\n\n'));current=[];count=0;};
  for(const p of paragraphs){
    const words=textClean(p).split(' ').filter(Boolean);
    if(!words.length)continue;
    for(let i=0;i<words.length;i+=maxWords){
      const part=words.slice(i,i+maxWords),n=part.length;
      if(count+n>maxWords&&current.length)flush();
      current.push(part.join(' '));count+=n;if(count>=maxWords)flush();
    }
  }
  flush();return pages;
}
async function extractEpub(buffer,fallback,onProgress){
  const zip=openZip(buffer,{maxFile:MAX_FILE,maxExpanded:100*1024*1024,maxEntries:6000});
  const container=xml(await zip.read('META-INF/container.xml'));
  const opf=tags(container,'rootfile')[0]?.getAttribute('full-path');
  if(!opf)throw Error('This EPUB has no reading order.');
  const book=xml(await zip.read(opf));
  const title=textClean(tags(book,'title')[0]?.textContent)||fallback;
  const author=textClean(tags(book,'creator')[0]?.textContent);
  const manifest=new Map(tags(book,'item').map(n=>[n.getAttribute('id'),n.getAttribute('href')]));
  const spine=tags(book,'itemref');let pages=[],size=0,skipped=0;
  for(let i=0;i<spine.length;i++){
    const item=spine[i];if(item.getAttribute('linear')==='no')continue;
    const href=manifest.get(item.getAttribute('idref'));if(!href||!/\.x?html?(?:[?#].*)?$/i.test(href))continue;
    onProgress('Opening chapter '+(i+1)+' of '+spine.length+'…');
    let paragraphs;
    try{paragraphs=epubParagraphs(xml(await zip.read(resolve(opf,href))));}catch(e){skipped++;continue;}
    const part=paginateParagraphs(paragraphs);
    for(const p of part){size+=p.length;if(size>MAX_TEXT||pages.length>=MAX_PAGES)throw Error('This book exceeds the supported text or page limit.');pages.push(p);}
  }
  if(!pages.length)throw Error('No readable text was found in this EPUB. DRM-protected or image-only books are not supported.');
  if(skipped)throw Error('Some EPUB chapters could not be read. Choose an unprotected EPUB with valid XHTML.');
  return {title,author,pages,type:'EPUB'};
}
export function pdfPageText(items){
  let text='',line='',lastY=null;
  const flush=()=>{if(line.trim())text+=line.trim()+'\n';line='';};
  for(const it of items){
    if(typeof it.str!=='string')continue;
    const y=it.transform?.[5],height=Math.abs(it.height||it.transform?.[3]||10);
    if(line&&Number.isFinite(y)&&Number.isFinite(lastY)&&Math.abs(y-lastY)>height*0.65)flush();
    if(line&&!/[\s-]$/.test(line)&&!/^\s|^[,.;:!?)]/.test(it.str))line+=' ';
    line+=it.str;
    if(it.hasEOL)flush();
    if(Number.isFinite(y))lastY=y;
  }
  flush();return text.trim();
}
async function extractPdf(buffer,fallback,onProgress){
  onProgress('Opening the original PDF…');
  const source=new Blob([buffer],{type:'application/pdf'});
  const meta=await pdfMetadata(source);
  if(meta.total<1||meta.total>MAX_PAGES)throw Error('Choose a PDF with no more than '+MAX_PAGES+' pages.');
  // Keep the actual document bytes; page count stays compatible with existing progress.
  return {title:textClean(meta.title)||fallback,author:textClean(meta.author),pages:Array(meta.total).fill(''),source,type:'PDF'};
}
export async function importReadingBook(file,onProgress=()=>{}){
  if(!file||file.size<1||file.size>MAX_FILE)throw Error('Select an EPUB or PDF smaller than 50 MB.');
  const name=file.name,ext=name.split('.').pop().toLowerCase(),fallback=name.replace(/\.(pdf|epub)$/i,'');
  if(!['pdf','epub'].includes(ext))throw Error('Choose an EPUB or PDF file.');
  const buffer=await file.arrayBuffer();
  const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buffer)),x=>x.toString(16).padStart(2,'0')).join('');
  const data=ext==='epub'?await extractEpub(buffer,fallback,onProgress):await extractPdf(buffer,fallback,onProgress);
  return {...data,id,title:data.title.slice(0,250),author:data.author.slice(0,200)};
}
const wordPattern=/[\p{L}]+(?:[’'-][\p{L}]+)*/gu;
export const normalizeWord=word=>String(word||'').toLowerCase().replace(/[’]/g,"'").replace(/^[^a-z]+|[^a-z]+$/gi,'');
function wordCandidates(word){
  const options=[word];if(word.endsWith("'s"))options.push(word.slice(0,-2));
  if(word.endsWith('ies'))options.push(word.slice(0,-3)+'y');
  if(word.endsWith('ing')&&word.length>5){const stem=word.slice(0,-3);options.push(stem,stem+'e');if(/(.)\1$/.test(stem))options.push(stem.slice(0,-1));}
  if(word.endsWith('ed')&&word.length>4){const stem=word.slice(0,-2);options.push(stem,stem+'e');}
  if(word.endsWith('es')&&word.length>4)options.push(word.slice(0,-2),word.slice(0,-1));
  else if(word.endsWith('s')&&word.length>3)options.push(word.slice(0,-1));
  return [...new Set(options)].slice(0,4);
}
async function lookup(word){
  const normalized=normalizeWord(word);
  if(!/^[a-z][a-z'-]{0,49}$/.test(normalized))throw Error('Choose an English word.');
  const cache=readJson(WORDS,{});
  if(cache[normalized])return cache[normalized];
  for(const candidate of wordCandidates(normalized)){
    const response=await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/'+encodeURIComponent(candidate),{signal:AbortSignal.timeout(12000)});
    if(response.status===404)continue;
    if(!response.ok)throw Error('Dictionary is temporarily unavailable. Try again.');
    const data=await response.json();if(!Array.isArray(data))continue;
    const meanings=[];
    for(const entry of data.slice(0,3)){
      for(const m of entry.meanings||[]){
        for(const d of (m.definitions||[]).slice(0,2)){
          if(typeof d.definition==='string')meanings.push({part:String(m.partOfSpeech||''),definition:d.definition,example:typeof d.example==='string'?d.example:''});
          if(meanings.length>=8)break;
        }
        if(meanings.length>=8)break;
      }
      if(meanings.length>=8)break;
    }
    if(!meanings.length)continue;
    const result={word:String(data[0]?.word||candidate),phonetic:String(data[0]?.phonetic||data[0]?.phonetics?.find(p=>p.text)?.text||''),meanings};
    cache[normalized]=result;
    try{writeJson(WORDS,Object.fromEntries(Object.entries(cache).slice(-300)));}catch{}
    return result;
  }
  throw Error('No dictionary entry found. Try the base form of the word.');
}
// Free Google Translate copy/paste: match translated text to each original paragraph.
export function splitPastedTranslation(text,count){
  const clean=String(text||'').replace(/\r\n?/g,'\n').trim();
  if(!clean)return null;
  if(count===1)return [clean.replace(/^\s*1[.)]\s*/,'').trim()];
  const numbered=Array.from(clean.matchAll(/(?:^|\n)\s*(\d+)[.)]\s+/g));
  if(numbered.length===count&&numbered.every((m,i)=>Number(m[1])===i+1)){
    const values=numbered.map((m,i)=>clean.slice(m.index+m[0].length,numbered[i+1]?.index??clean.length).trim());
    if(values.every(Boolean))return values;
  }
  for(const pattern of [/\n\s*\n+/g,/\n+/g]){
    const parts=clean.split(pattern).map(x=>x.trim()).filter(Boolean);
    if(parts.length===count)return parts.map((p,i)=>p.replace(new RegExp('^'+(i+1)+'[.)]\\s+'),''));
  }
  return null;
}
export async function mountReading(root,syncProgress){
  const el=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
  const btn=(text,cls='secondary')=>{const n=el('button',text,cls);n.type='button';return n;};
  let books=[],active=null,records=sanitizeReadingProgress(readJson(LOCAL,{})),syncStatus='',syncing=false,syncAgain=false,importing=false,dictGeneration=0;
  const panel=el('section','','tile reading-panel'),status=el('p','Opening your library…','muted');status.setAttribute('role','status');root.replaceChildren(panel);panel.append(status);
  let syncLabel=null,progressBar=null,pdfSession=null,pdfRenderTask=null,pdfTicket=0,pdfZoom=false,fullScreen=false,nativeFull=false;
  function closePdf(){
    if(pdfRenderTask){try{pdfRenderTask.cancel();}catch{}pdfRenderTask=null;}
    const session=pdfSession;pdfSession=null;
    if(session?.task)void session.task.destroy().catch(()=>{});
  }
  function applyFull(on){
    fullScreen=on;root.classList.toggle('reading-fullscreen',on);
    document.body.classList.toggle('reading-fullscreen-active',on);
  }
  function leaveNative(){if(document.fullscreenElement===root&&document.exitFullscreen)void Promise.resolve(document.exitFullscreen()).catch(()=>{});}
  function enterFull(){
    if(!active||fullScreen)return;
    applyFull(true);
    if(root.requestFullscreen){try{void Promise.resolve(root.requestFullscreen()).catch(()=>{});}catch{}}
    render();
  }
  function exitFull(){
    if(!fullScreen)return;
    nativeFull=false;applyFull(false);leaveNative();render();
  }
  function onFullscreenChange(){
    if(document.fullscreenElement===root){if(fullScreen)nativeFull=true;else leaveNative();}
    else if(nativeFull&&fullScreen){nativeFull=false;applyFull(false);render();}
  }
  function onFullKey(e){
    if(fullScreen&&e.key==='Escape'&&!root.querySelector('dialog[open]')){e.preventDefault();exitFull();}
  }
  document.addEventListener('fullscreenchange',onFullscreenChange);
  document.addEventListener('keydown',onFullKey);
  const observer=new MutationObserver(()=>{if(!root.isConnected){
    pdfTicket++;closePdf();observer.disconnect();
    document.removeEventListener('fullscreenchange',onFullscreenChange);
    document.removeEventListener('keydown',onFullKey);
    if(fullScreen)applyFull(false);leaveNative();
  }});
  observer.observe(document.body,{childList:true,subtree:true});
  async function loadPdf(book){
    if(pdfSession?.id===book.id)return pdfSession.promise;
    closePdf();
    const session={id:book.id,task:null,promise:null};pdfSession=session;
    session.promise=(async()=>{
      const opened=await openOriginalPdf(book.source);
      session.task=opened.task;
      if(pdfSession!==session||!root.isConnected){await opened.task.destroy();throw Error('PDF view closed.');}
      return await opened.task.promise;
    })();
    return session.promise;
  }
  async function showPdf(book,pageNumber,host,ticket){
    const loading=el('p','Loading original PDF page…','muted');
    host.append(loading);
    const isCurrent=()=>ticket===pdfTicket&&root.isConnected&&host.isConnected;
    try{
      const doc=await loadPdf(book);if(!isCurrent())return;
      const page=await doc.getPage(pageNumber);if(!isCurrent())return;
      const base=page.getViewport({scale:1});
      const scale=Math.min(2.5,1600/base.width,2400/base.height);
      const viewport=page.getViewport({scale});
      const scroller=el('div','','reading-pdf-scroller'+(pdfZoom?' zoomed':'')),stage=el('div','','reading-pdf-stage'),canvas=el('canvas');
      canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
      canvas.setAttribute('aria-label','Original PDF page '+pageNumber);
      const overlay=el('div','','reading-pdf-overlay');
      stage.append(canvas,overlay);scroller.append(stage);host.replaceChildren(scroller,loading);
      const context=canvas.getContext('2d');
      if(!context)throw Error('This browser cannot display the PDF page.');
      const task=page.render({canvas,canvasContext:context,viewport});pdfRenderTask=task;
      const textPromise=page.getTextContent().catch(()=>null);
      await task.promise;if(pdfRenderTask===task)pdfRenderTask=null;
      if(!isCurrent())return;
      loading.textContent='Finding words…';
      const text=await textPromise;if(!isCurrent())return;
      if(text){
        const words=pdfWordBounds(text,viewport,(value,height,font)=>{
          context.font=height+'px '+font;return context.measureText(value).width;
        });
        for(const w of words){
          const hit=btn('','reading-pdf-word');hit.setAttribute('aria-label','Define '+w.word);hit.title=w.word;
          const left=Math.max(0,w.left),top=Math.max(0,w.top),right=Math.min(viewport.width,w.right),bottom=Math.min(viewport.height,w.bottom);
          if(right<=left||bottom<=top)continue;
          hit.style.left=left/viewport.width*100+'%';hit.style.top=top/viewport.height*100+'%';
          hit.style.width=(right-left)/viewport.width*100+'%';hit.style.height=(bottom-top)/viewport.height*100+'%';
          hit.onclick=()=>dictionary(w.word);overlay.append(hit);
        }
        if(words.length)loading.classList.add('reading-pdf-ready');
        loading.textContent=words.length?'Tap a word on the original page to see its meaning.':'This page has no selectable words. Use the dictionary search for scanned or image-only pages.';
      }else loading.textContent='The original page is visible, but word lookup is not available on this page.';
    }catch(e){
      if(!isCurrent()||e?.name==='RenderingCancelledException')return;
      host.replaceChildren(el('p','Could not display this PDF page: '+(e.message||'Unknown error'),'warning'));
    }
  }
  const refreshSyncLabel=()=>{if(syncLabel)syncLabel.textContent=syncStatus;};
  function saveLocal(){try{writeJson(LOCAL,records);}catch(e){syncStatus='Local progress could not be saved: '+e.message;refreshSyncLabel();}}
  async function sync(){
    if(syncing){syncAgain=true;return;}
    syncing=true;syncStatus='Syncing reading progress…';refreshSyncLabel();
    try{
      do{
        syncAgain=false;
        const remote=await syncProgress(records);
        records=mergeReadingProgress(records,remote);saveLocal();
      }while(syncAgain);
      syncStatus='Reading progress synced';
    }catch(e){syncStatus='Saved on this device. Sync unavailable: '+e.message;}
    finally{syncing=false;refreshSyncLabel();}
  }
  function progressText(state){return countRead(state)+' of '+state.total+' pages read · '+Math.round(countRead(state)/state.total*100)+'%';}
  function syncControls(){
    const row=el('div','','section-head reading-sync'),b=btn('Sync progress');syncLabel=el('p',syncStatus||'Progress syncs across your devices.','muted');
    b.onclick=async()=>{b.disabled=true;await sync();if(root.isConnected)render();};
    row.append(syncLabel,b);return row;
  }
  function dictionary(word){
    const old=root.querySelector('.reading-dictionary');if(old)old.remove();
    const generation=++dictGeneration;
    const dialog=el('dialog','','reading-dictionary');
    const header=el('div','','section-head'),title=el('h2',word||'Dictionary'),close=btn('Close');
    header.append(title,close);dialog.append(header);
    const form=el('form','','reading-dict-search'),input=el('input'),search=el('button','Search','primary');input.type='search';input.placeholder='Enter a word';input.value=word||'';input.required=true;input.maxLength=50;input.setAttribute('aria-label','Dictionary word');search.type='submit';form.append(input,search);
    const result=el('div','','reading-dict-result');result.setAttribute('aria-live','polite');dialog.append(form,result,el('p','Online dictionary · only the selected word is sent.','muted'));
    root.append(dialog);dialog.showModal();close.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{dictGeneration++;dialog.remove();});
    async function show(term){
      const request=++dictGeneration;
      result.replaceChildren(el('p','Looking up '+term+'…','muted'));
      try{
        const entry=await lookup(term);if(request!==dictGeneration||!dialog.open)return;
        title.textContent=entry.word;
        const pronounce=btn('Hear word');pronounce.hidden=!('speechSynthesis' in window);
        pronounce.onclick=()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(entry.word);u.lang='en-GB';speechSynthesis.speak(u);};
        result.replaceChildren(el('p',entry.phonetic,'muted'),pronounce);
        for(const [i,m] of entry.meanings.entries()){
          const section=el('section','','reading-definition');section.append(el('strong',m.part||'Meaning'),el('p',m.definition));if(m.example)section.append(el('p','Example: '+m.example,'muted'));result.append(section);
        }
      }catch(e){if(request===dictGeneration&&dialog.open)result.replaceChildren(el('p',e.message,'warning'));}
    }
    form.onsubmit=e=>{e.preventDefault();void show(input.value.trim());};
    if(word)void show(word);
  }
  let translationEnabled=readJson(TRANSLATE_MODE,false)===true;
  function savedTranslations(book,state,count){
    const values=readJson(TRANSLATIONS,{})[book.id+':'+state.page];
    return Array.isArray(values)&&values.length===count?values.map(v=>typeof v==='string'?v:''):Array(count).fill('');
  }
  function storeTranslations(book,state,values){
    const key=book.id+':'+state.page;
    const entries=Object.entries(readJson(TRANSLATIONS,{})).filter(([k])=>k!==key);
    entries.push([key,values]);let data=JSON.stringify(Object.fromEntries(entries));
    while(entries.length>1&&data.length>600000){entries.shift();data=JSON.stringify(Object.fromEntries(entries));}
    try{localStorage.setItem(TRANSLATIONS,data);return true;}catch{return false;}
  }
  function translationButton(){
    const b=btn(translationEnabled?'English only':'Dhivehi',translationEnabled?'primary':'secondary');
    b.setAttribute('aria-pressed',String(translationEnabled));b.setAttribute('aria-label',translationEnabled?'Hide Dhivehi translation':'Show Dhivehi translation');
    b.onclick=()=>{translationEnabled=!translationEnabled;try{writeJson(TRANSLATE_MODE,translationEnabled);}catch{}render();};return b;
  }
  function translateLink(text,label){
    const link=el('a',label,'reading-google-link');
    link.href='https://translate.google.com/?sl=en&tl=dv&text='+encodeURIComponent(text)+'&op=translate';
    link.target='_blank';link.rel='noopener noreferrer';link.lang='en';link.dir='ltr';return link;
  }
  function addReadingText(text,container,book,state){
    const paragraphs=text.split(/\n{1,}/).filter(x=>x.trim()),slots=[];
    const bilingual=translationEnabled&&book?.type==='EPUB';
    const values=bilingual?savedTranslations(book,state,paragraphs.length):[];
    let note,saveStatus;
    if(bilingual){
      note=el('div','','reading-translation-note muted');saveStatus=el('p','','reading-translation-status');saveStatus.setAttribute('role','status');
      const details=el('details');details.open=!values.every(v=>v.trim());const title=el('summary','Free Dhivehi translation');details.append(title);
      const pageSource=paragraphs.map((p,i)=>(i+1)+'. '+p).join('\n\n');
      const help=el('p','Open Google Translate, copy its Dhivehi result and paste it here. Your saved translation appears below each English paragraph.');
      const paste=el('textarea');paste.placeholder='Paste translated page here';paste.lang='dv';paste.dir='rtl';paste.rows=4;paste.setAttribute('aria-label','Paste translated page');
      const save=btn('Save translated page','primary');
      const form=el('div','','reading-free-form');
      const count=el('span','','muted reading-translation-count');
      const refreshCount=()=>{count.textContent=values.filter(x=>x.trim()).length+' / '+paragraphs.length+' paragraphs translated';};
      const refresh=()=>{slots.forEach((slot,i)=>slot.update());refreshCount();};
      save.onclick=()=>{
        const next=splitPastedTranslation(paste.value,paragraphs.length);
        if(!next||next.some(v=>!v.trim())){saveStatus.textContent='Paragraph count does not match. Keep one numbered translation per paragraph, or save paragraphs individually below.';return;}
        next.forEach((v,i)=>values[i]=v);const ok=storeTranslations(book,state,values);refresh();paste.value='';if(ok)details.open=false;saveStatus.textContent=ok?'Translation saved on this device.':'Translation shown, but local saving failed.';
      };
      form.append(help);
      if(Array.from(pageSource).length<=5000)form.append(translateLink(pageSource,'Translate this page in Google'));
      else form.append(el('p','This page is too long for one Google Translate request. Translate its paragraphs individually below.'));
      form.append(paste,save,count,saveStatus);details.append(form);note.append(details);container.append(note);refreshCount();
    }
    for(const [i,p] of paragraphs.entries()){
      const paragraph=el('p');let cursor=0;
      for(const m of p.matchAll(wordPattern)){
        paragraph.append(document.createTextNode(p.slice(cursor,m.index)));
        const word=el('span',m[0],'reading-word');word.setAttribute('role','button');word.tabIndex=0;word.dataset.word=m[0];paragraph.append(word);cursor=m.index+m[0].length;
      }
      paragraph.append(document.createTextNode(p.slice(cursor)));container.append(paragraph);
      if(bilingual){
        const slot=el('div','','reading-dhivehi');
        function update(){
          slot.replaceChildren();
          if(values[i]){const translated=el('p',values[i]);translated.lang='dv';translated.dir='rtl';slot.append(translated);}
          const actions=el('div','','reading-translation-actions');actions.lang='en';actions.dir='ltr';
          const edit=btn(values[i]?'Edit translation':'Paste translation');
          if(Array.from(p).length<=5000)actions.append(translateLink(p,'Google Translate'));
          else actions.append(el('span','Copy part of the paragraph into Google Translate.','muted'));
          actions.append(edit);slot.append(actions);
          edit.onclick=()=>{
            const input=el('textarea');input.lang='dv';input.dir='rtl';input.rows=3;input.value=values[i];input.setAttribute('aria-label','Dhivehi translation for paragraph '+(i+1));
            const save=btn('Save','primary'),cancel=btn('Cancel');const controls=el('div','','reading-translation-actions');controls.append(save,cancel);
            const form=el('div','','reading-free-form');form.append(input,controls);actions.replaceWith(form);input.focus();
            cancel.onclick=update;
            save.onclick=()=>{const value=input.value.trim();if(!value)return;values[i]=value;const ok=storeTranslations(book,state,values);saveStatus.textContent=ok?'Translation saved on this device.':'Translation shown, but local saving failed.';update();note.querySelector('.reading-translation-count').textContent=values.filter(x=>x.trim()).length+' / '+paragraphs.length+' paragraphs translated';};
          };
        }
        slots.push({update});container.append(slot);update();
      }
    }
    container.onclick=e=>{const word=e.target.closest('.reading-word');if(word)dictionary(word.dataset.word);};
    container.onkeydown=e=>{const word=e.target.closest('.reading-word');if(word&&(e.key==='Enter'||e.key===' ')){e.preventDefault();dictionary(word.dataset.word);}};
  }
  function renderFull(ticket){
    const book=active,state=readingState(book,records);
    syncLabel=null;
    const toolbar=el('div','','reading-full-toolbar');
    const exit=btn('Exit'),counter=el('span',state.page+' / '+state.total,'reading-full-count'),dict=btn('Dictionary');
    exit.setAttribute('aria-label','Exit full screen');exit.onclick=exitFull;dict.onclick=()=>dictionary('');
    toolbar.append(exit,counter,dict);
    const body=el('div','','reading-full-body'),footer=el('div','','reading-full-footer');
    const prev=btn('Previous'),next=btn(state.page===state.total?'Mark page read':'Read & next','primary');
    prev.disabled=state.page===1;next.disabled=state.page===state.total&&state.read[state.page-1]==='1';
    function move(target,mark=false){records[book.id]=advanceReading(readingState(book,records),target,mark);saveLocal();render();void sync();}
    prev.onclick=()=>move(state.page-1);next.onclick=()=>move(state.page+1,true);
    footer.append(prev,next);panel.append(toolbar,body,footer);
    if(book.type==='PDF'){
      const zoom=btn(pdfZoom?'Fit':'Zoom');zoom.setAttribute('aria-label',pdfZoom?'Fit page':'Zoom page');
      zoom.onclick=()=>{pdfZoom=!pdfZoom;zoom.textContent=pdfZoom?'Fit':'Zoom';zoom.setAttribute('aria-label',pdfZoom?'Fit page':'Zoom page');body.querySelector('.reading-pdf-scroller')?.classList.toggle('zoomed',pdfZoom);};
      toolbar.append(zoom);
      const host=el('div','','reading-pdf-host');body.append(host);void showPdf(book,state.page,host,ticket);
    }else{
      const sizes=['normal','large','xlarge'];let size=readJson('steady-days:reading-text-size','normal');if(!sizes.includes(size))size='normal';
      const article=el('article','','reading-text reading-size-'+size),font=btn('Aa');
      font.setAttribute('aria-label','Change reading text size');
      font.onclick=()=>{size=sizes[(sizes.indexOf(size)+1)%sizes.length];article.className='reading-text reading-size-'+size;try{writeJson('steady-days:reading-text-size',size);}catch{}};
      toolbar.append(font,translationButton());body.append(article);
      const page=book.pages[state.page-1];if(page?.trim())addReadingText(page,article,book,state);else article.append(el('p','This page contains no selectable text.','muted'));
    }
  }
  function fullButton(){const b=btn('Full screen');b.onclick=enterFull;return b;}
  function render(){
    if(!root.isConnected)return;
    const ticket=++pdfTicket;if(pdfRenderTask){try{pdfRenderTask.cancel();}catch{}pdfRenderTask=null;}
    if(!active||active.type!=='PDF'||!active.source)closePdf();
    panel.replaceChildren();status.textContent='';status.className='warning';
    if(fullScreen&&active){renderFull(ticket);return;}
    const head=el('div','','section-head');
    head.append(el('h2',active?'Reading':'Reading Library'));
    const dictionaryButton=btn('Dictionary');dictionaryButton.onclick=()=>dictionary('');head.append(dictionaryButton);panel.append(head);
    if(!active){
      const picker=el('input');picker.type='file';picker.accept='.epub,.pdf,application/epub+zip,application/pdf';picker.id='reading-book-file';picker.className='visually-hidden';
      const upload=el('label','Import EPUB or PDF','reading-import primary');upload.htmlFor=picker.id;
      panel.append(upload,picker,el('p','Books stay on this device. Import the same book on another device to resume your synced progress.','muted'),syncControls(),status);
      picker.onchange=async()=>{
        if(importing||!picker.files?.[0])return;
        importing=true;picker.disabled=true;status.className='muted';status.textContent='Opening book…';
        try{
          const book=await importReadingBook(picker.files[0],message=>{status.textContent=message;});
          if(books.length>=MAX_BOOKS&&!books.some(b=>b.id===book.id))throw Error('Keep up to '+MAX_BOOKS+' books on one device. Remove a book first.');
          await dbWrite(book);books=await dbRead();active=book;pdfZoom=false;records[book.id]=readingState(book,records);saveLocal();await sync();render();
        }catch(e){status.className='warning';status.textContent=e.message;picker.value='';}
        finally{importing=false;picker.disabled=false;}
      };
      if(!books.length){panel.append(el('p','Your library is empty. Import your first book.','muted'));return;}
      const list=el('div','','reading-library-list');
      for(const book of books){
        const state=readingState(book,records),card=el('article','','reading-book-card'),title=el('h3',book.title);
        card.append(title,el('p',[book.author,book.type,book.pages.length+' pages'].filter(Boolean).join(' · '),'muted'),el('p',progressText(state)));
        const bar=el('progress');bar.max=state.total;bar.value=countRead(state);card.append(bar);
        const actions=el('div','','reading-actions'),open=btn('Continue reading','primary'),remove=btn('Remove');
        open.onclick=()=>{active=book;pdfZoom=false;records[book.id]=readingState(book,records);render();};
        remove.onclick=async()=>{if(!window.confirm('Remove this book from this device? Its synced progress will remain.'))return;try{await dbWrite(null,book.id);try{writeJson(TRANSLATIONS,Object.fromEntries(Object.entries(readJson(TRANSLATIONS,{})).filter(([k])=>!k.startsWith(book.id+':'))));}catch{}books=await dbRead();render();}catch(e){status.textContent=e.message;}};
        actions.append(open,remove);card.append(actions);list.append(card);
      }
      panel.append(list);return;
    }
    const book=active,state=readingState(book,records),back=btn('My books');
    back.onclick=()=>{active=null;pdfZoom=false;render();};panel.append(back,el('h3',book.title),el('p',book.type+' · '+progressText(state),'muted'));
    progressBar=el('progress');progressBar.max=state.total;progressBar.value=countRead(state);panel.append(progressBar,syncControls());
    const nav=el('div','','reading-nav'),prev=btn('Previous'),next=btn(state.page===state.total?'Mark page read':'Read & next','primary');
    const pageForm=el('form','','reading-page-form'),input=el('input'),go=el('button','Go','secondary');go.type='submit';input.type='number';input.min='1';input.max=String(state.total);input.value=String(state.page);input.required=true;input.setAttribute('aria-label','Go to page');pageForm.append(input,el('span','/ '+state.total),go);
    prev.disabled=state.page===1;next.disabled=state.page===state.total&&state.read[state.page-1]==='1';
    function move(target,mark=false){records[book.id]=advanceReading(readingState(book,records),target,mark);saveLocal();render();void sync();panel.scrollIntoView({block:'start'});}
    prev.onclick=()=>move(state.page-1);next.onclick=()=>move(state.page+1,true);
    pageForm.onsubmit=e=>{e.preventDefault();move(Number(input.value));};
    nav.append(prev,pageForm,next);panel.append(nav);
    if(book.type==='PDF'){
      if(!book.source){
        panel.append(el('p','This PDF was imported with the old text-only reader. Reimport the same original PDF to show its pages correctly. Your synced reading progress will stay.','warning'));
        const reimport=btn('Reimport original PDF','primary');
        reimport.onclick=()=>{active=null;render();root.querySelector('#reading-book-file')?.click();};
        panel.append(reimport,status);return;
      }
      const options=el('div','','reading-actions'),zoom=btn(pdfZoom?'Fit page':'Zoom page');
      zoom.onclick=()=>{pdfZoom=!pdfZoom;zoom.textContent=pdfZoom?'Fit page':'Zoom page';panel.querySelector('.reading-pdf-scroller')?.classList.toggle('zoomed',pdfZoom);};
      options.append(zoom,fullButton(),el('p','Original PDF layout · tap a word for its meaning.','muted'));panel.append(options);
      const host=el('div','','reading-pdf-host');panel.append(host);void showPdf(book,state.page,host,ticket);
    }else{
    const options=el('div','','reading-actions'),font=el('select');
    font.setAttribute('aria-label','Reading text size');for(const [v,t] of [['normal','Normal text'],['large','Large text'],['xlarge','Extra large']])font.append(new Option(t,v));
    font.value=readJson('steady-days:reading-text-size','normal');options.append(font,fullButton(),translationButton(),el('p','Tap any word for its meaning.','muted'));panel.append(options);
    const article=el('article','','reading-text reading-size-'+font.value);
    font.onchange=()=>{article.className='reading-text reading-size-'+font.value;try{writeJson('steady-days:reading-text-size',font.value);}catch{}};
    const page=book.pages[state.page-1];if(page?.trim())addReadingText(page,article,book,state);else article.append(el('p','This PDF page contains no selectable text. It may be an image or blank page.','muted'));
    panel.append(article);
    }
    if(state.read[state.page-1]==='1')panel.append(el('p','Page read ✓','muted'));
    const bottom=btn(state.page===state.total?'Mark page read':'Mark read & next page','primary');bottom.disabled=next.disabled;bottom.onclick=()=>move(state.page+1,true);panel.append(bottom,status);
  }
  try{books=await dbRead();await sync();render();}catch(e){status.className='warning';status.textContent=e.message;}
}
