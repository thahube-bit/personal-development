import {openOriginalPdf,pdfMetadata,pdfWordBounds} from './pdf-view.js?v=20261219-original';
import {openZip} from './daily-story.js?v=20261225-story-dictionary';
const DB='steady-days-reading-v1', STORE='books', LOCAL='steady-days:reading-progress-v1', WORDS='steady-days:reading-dictionary-v1';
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
function showVocabularySaved(root,word){
  if(!root.isConnected)return;
  root.querySelector('.reading-vocab-saved')?.remove();
  const notice=document.createElement('div');notice.className='reading-vocab-saved';notice.setAttribute('role','status');
  notice.textContent='✓ Saved to Vocabulary Builder: '+word;
  root.append(notice);
  setTimeout(()=>notice.remove(),2400);
}
export async function mountReading(root,syncProgress,{resumeBookId='',onAddWord}={}){
  const el=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
  const btn=(text,cls='secondary')=>{const n=el('button',text,cls);n.type='button';return n;};
  let books=[],active=null,records=sanitizeReadingProgress(readJson(LOCAL,{})),syncStatus='',syncing=false,syncAgain=false,importing=false,dictGeneration=0;
  const panel=el('section','','reading-panel'),status=el('p','Opening your library…','muted');status.setAttribute('role','status');root.replaceChildren(panel);panel.append(status);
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

    if(onAddWord){
      const add=btn('Add to Vocabulary Builder','primary'),saveStatus=el('p','','warning');saveStatus.setAttribute('role','status');
      add.disabled=!input.value.trim();input.addEventListener('input',()=>{add.disabled=!input.value.trim();});
      add.onclick=async()=>{
        const selected=input.value.trim();if(!selected||add.disabled)return;
        add.disabled=true;input.disabled=true;saveStatus.textContent='Saving word…';
        try{await onAddWord(selected,active?.id||'');if(dialog.open)dialog.close();showVocabularySaved(root,selected);}
        catch(error){saveStatus.textContent=error.message;input.disabled=false;add.disabled=false;}
      };
      result.before(add,saveStatus);
    }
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
  function addReadingText(text,container){
    for(const p of text.split(/\n{1,}/).filter(x=>x.trim())){
      const paragraph=el('p');let cursor=0;
      for(const m of p.matchAll(wordPattern)){
        paragraph.append(document.createTextNode(p.slice(cursor,m.index)));
        const word=el('span',m[0],'reading-word');word.setAttribute('role','button');word.tabIndex=0;word.dataset.word=m[0];paragraph.append(word);cursor=m.index+m[0].length;
      }
      paragraph.append(document.createTextNode(p.slice(cursor)));container.append(paragraph);
    }
    // Leave long-press, drag selection and the native Android action menu alone.
    // Only an ordinary short tap should open the word dictionary.
    let gesture=null,suppressClickUntil=0;
    container.addEventListener('pointerdown',e=>{
      gesture={id:e.pointerId,x:e.clientX,y:e.clientY,started:performance.now(),moved:false};
      suppressClickUntil=0;
    },{passive:true});
    container.addEventListener('pointermove',e=>{
      if(gesture?.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>10)gesture.moved=true;
    },{passive:true});
    container.addEventListener('pointerup',e=>{
      if(gesture?.id!==e.pointerId)return;
      if(gesture.moved||performance.now()-gesture.started>=400)suppressClickUntil=performance.now()+900;
      gesture=null;
    },{passive:true});
    container.addEventListener('pointercancel',()=>{gesture=null;suppressClickUntil=performance.now()+900;},{passive:true});
    container.onclick=e=>{
      const selection=window.getSelection();
      if(performance.now()<suppressClickUntil||(selection&&!selection.isCollapsed&&selection.toString().trim()))return;
      const word=e.target.closest('.reading-word');if(word)dictionary(word.dataset.word);
    };
    container.onkeydown=e=>{
      const selection=window.getSelection();
      if(selection&&!selection.isCollapsed&&selection.toString().trim())return;
      const word=e.target.closest('.reading-word');if(word&&(e.key==='Enter'||e.key===' ')){e.preventDefault();dictionary(word.dataset.word);}
    };
  }
  function renderFull(ticket){
    const book=active,state=readingState(book,records);
    syncLabel=null;
    const toolbar=el('div','','reading-full-toolbar');
    const exit=btn('Exit'),counter=el('span',state.page+' / '+state.total,'reading-full-count'),dict=btn('Dictionary');
    exit.setAttribute('aria-label','Exit full screen');exit.onclick=exitFull;dict.onclick=()=>dictionary('');
    const running=el('div','','reading-running-title');running.append(el('span',book.title,'reading-running-book'),counter);
    toolbar.append(exit,running,dict);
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
      toolbar.append(font);body.append(article);
      const page=book.pages[state.page-1];if(page?.trim())addReadingText(page,article);else article.append(el('p','This page contains no selectable text.','muted'));
    }
  }
  function fullButton(){const b=btn('Full screen');b.onclick=enterFull;return b;}
  function render(){
    if(!root.isConnected)return;
    const ticket=++pdfTicket;if(pdfRenderTask){try{pdfRenderTask.cancel();}catch{}pdfRenderTask=null;}
    if(!active||active.type!=='PDF'||!active.source)closePdf();
    panel.replaceChildren();status.textContent='';status.className='warning';
    panel.classList.toggle('reading-open',!!active);
    panel.classList.toggle('reading-epub',active?.type==='EPUB');
    if(fullScreen&&active){renderFull(ticket);return;}
    const head=el('div','','section-head');
    if(!active){
      head.append(el('h2','My books'));
      const dictionaryButton=btn('Dictionary');dictionaryButton.onclick=()=>dictionary('');head.append(dictionaryButton);
      const top=el('section','','en-card en-pad reading-start');top.append(head);panel.append(top);
      const picker=el('input');picker.type='file';picker.accept='.epub,.pdf,application/epub+zip,application/pdf';picker.id='reading-book-file';picker.className='visually-hidden';
      const upload=el('label','+ Add a book (EPUB or PDF)','reading-import primary');upload.htmlFor=picker.id;
      top.append(el('p',books.length?'Tap any word while reading to see its meaning.':'Add your first book. Tap any word while reading to see its meaning.','muted'),upload,picker,status);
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
      const about=el('details','','en-card en-form');about.append(el('summary','Sync and storage'),el('p','Books stay on this device. Add the same book on another device to continue from the same page.','muted'),syncControls());
      if(!books.length){panel.append(about);return;}
      const list=el('div','','reading-library-list');
      for(const book of books){
        const state=readingState(book,records),card=el('article','','en-card reading-book-card'),title=el('h3',book.title),cover=el('div',[...book.title.trim()][0]?.toUpperCase()||'B','reading-cover tone-'+[...book.id].reduce((n,ch)=>n+ch.charCodeAt(0),0)%12),about=el('div','','reading-book-about');
        cover.setAttribute('aria-hidden','true');about.append(title,el('p',[book.author,book.type,book.pages.length+' pages'].filter(Boolean).join(' · '),'muted'),el('p',progressText(state),'reading-read'));card.append(cover,about);
        const bar=el('progress');bar.max=state.total;bar.value=countRead(state);about.append(bar);
        const actions=el('div','','reading-actions'),open=btn(countRead(state)?'Continue reading':'Start reading','primary'),remove=btn('Remove');
        open.onclick=()=>{active=book;pdfZoom=false;records[book.id]=readingState(book,records);render();};
        remove.onclick=async()=>{if(!window.confirm('Remove this book from this device? Its synced progress will remain.'))return;try{await dbWrite(null,book.id);books=await dbRead();render();}catch(e){status.textContent=e.message;}};
        actions.append(open,remove);card.append(actions);list.append(card);
      }
      panel.append(list,about);return;
    }
    const book=active,state=readingState(book,records);
    const back=btn('‹ My books'),dict=btn('Dictionary'),full=fullButton();
    back.onclick=()=>{active=null;pdfZoom=false;render();};dict.onclick=()=>dictionary('');
    const toolbar=el('div','','reading-book-toolbar'),right=el('div','','reading-book-tools');
    right.append(dict);if(book.type!=='PDF'||book.source)right.append(full);
    toolbar.append(back,right);panel.append(toolbar);
    const identity=el('header','','reading-book-identity');
    identity.append(el('h2',book.title,'reading-book-title'));
    if(book.author)identity.append(el('p',book.author,'reading-book-author'));
    const progress=el('div','','reading-book-progress');
    const progressLine=el('div','','reading-progress-line'),readCount=el('span',progressText(state),'reading-read-count'),syncButton=btn('Sync');
    syncButton.setAttribute('aria-label','Sync reading progress');
    syncButton.onclick=async()=>{syncButton.disabled=true;await sync();if(root.isConnected)render();};
    progressBar=el('progress');progressBar.max=state.total;progressBar.value=countRead(state);progressBar.setAttribute('aria-label','Reading progress');
    syncLabel=el('p',syncStatus||'Progress saved on this device.','reading-sync-caption muted');
    progressLine.append(readCount,syncButton);
    progress.append(progressBar,progressLine,syncLabel);identity.append(progress);panel.append(identity);
    if(book.type==='PDF'&&!book.source){
      panel.append(el('p','This PDF was imported with the old text-only reader. Reimport the same original PDF to show its pages correctly. Your synced reading progress will stay.','warning'));
      const reimport=btn('Reimport original PDF','primary');
      reimport.onclick=()=>{active=null;render();root.querySelector('#reading-book-file')?.click();};
      panel.append(reimport,status);return;
    }
    const nav=el('div','','reading-compact-nav'),prev=btn('‹'),next=btn('›'),bottomPrev=btn('Previous'),bottomNext=btn(state.page===state.total?'Mark page read':'Read & next','primary');
    prev.setAttribute('aria-label','Previous page');prev.title='Previous page';
    next.setAttribute('aria-label',state.page===state.total?'Mark page read':'Read and next page');next.title=next.getAttribute('aria-label');
    const pageForm=el('form','','reading-page-form'),input=el('input'),go=el('button','Go','secondary');go.type='submit';input.type='number';input.min='1';input.max=String(state.total);input.value=String(state.page);input.required=true;input.setAttribute('aria-label','Go to page');pageForm.append(input,el('span','/ '+state.total),go);
    prev.disabled=bottomPrev.disabled=state.page===1;next.disabled=bottomNext.disabled=state.page===state.total&&state.read[state.page-1]==='1';
    function move(target,mark=false){records[book.id]=advanceReading(readingState(book,records),target,mark);saveLocal();render();void sync();panel.scrollIntoView({block:'start'});}
    prev.onclick=bottomPrev.onclick=()=>move(state.page-1);next.onclick=bottomNext.onclick=()=>move(state.page+1,true);
    pageForm.onsubmit=e=>{e.preventDefault();move(Number(input.value));};
    nav.append(prev,pageForm,next);panel.append(nav);
    if(book.type==='PDF'){
      const zoom=btn(pdfZoom?'Fit':'Zoom');zoom.setAttribute('aria-label',pdfZoom?'Fit page':'Zoom page');
      zoom.onclick=()=>{pdfZoom=!pdfZoom;zoom.textContent=pdfZoom?'Fit':'Zoom';zoom.setAttribute('aria-label',pdfZoom?'Fit page':'Zoom page');panel.querySelector('.reading-pdf-scroller')?.classList.toggle('zoomed',pdfZoom);};
      nav.append(zoom);
      const host=el('div','','reading-pdf-host');panel.append(host);void showPdf(book,state.page,host,ticket);
    }else{
      const sizes=['normal','large','xlarge'];let size=readJson('steady-days:reading-text-size','normal');if(!sizes.includes(size))size='normal';
      const article=el('article','','reading-text reading-size-'+size),font=btn('Aa');
      const labelSize=()=>{const label='Text size: '+(size==='xlarge'?'extra large':size)+'. Tap to change';font.setAttribute('aria-label',label);font.title=label;};labelSize();
      font.onclick=()=>{size=sizes[(sizes.indexOf(size)+1)%sizes.length];article.className='reading-text reading-size-'+size;labelSize();try{writeJson('steady-days:reading-text-size',size);}catch{}};
      nav.append(font);
      const page=book.pages[state.page-1];if(page?.trim())addReadingText(page,article);else article.append(el('p','This page contains no selectable text.','muted'));
      panel.append(article);
    }
    const footer=el('div','','reading-book-footer');
    const pageNote=el('span','Page '+state.page+' of '+state.total+(state.read[state.page-1]==='1'?' · Read ✓':''),'reading-page-note');
    footer.append(pageNote,bottomPrev,bottomNext);panel.append(footer,status);
  }
  try{books=await dbRead();if(resumeBookId)active=books.find(book=>book.id===resumeBookId)||null;await sync();render();}catch(e){status.className='warning';status.textContent=e.message;}
}


/* Career dictionary: local plain-English study vocabulary, with shared online lookup. */
const careerGlossary={
  "ai": {
    "definition": "Artificial intelligence: computer systems that perform tasks that usually require human intelligence.",
    "example": "AI can help write a daily work report."
  },
  "system": {
    "definition": "A group of connected parts that work together.",
    "example": "The water supply system has pumps and pipes."
  },
  "perform": {
    "definition": "To do or carry out a task.",
    "example": "The technician performs a daily check."
  },
  "task": {
    "definition": "A piece of work that needs to be done.",
    "example": "My first task is to check the report."
  },
  "recognition": {
    "definition": "Identifying something you have seen or heard.",
    "example": "Face recognition identifies a person in a picture."
  },
  "prediction": {
    "definition": "A statement about what may happen in the future.",
    "example": "The model makes a prediction about tomorrow's demand."
  },
  "generation": {
    "definition": "The process of producing or creating something.",
    "example": "Text generation creates a new paragraph."
  },
  "learned": {
    "definition": "Gained knowledge or skill from experience or study.",
    "example": "She learned how to write better prompts."
  },
  "pattern": {
    "definition": "Something that repeats or follows a recognizable arrangement.",
    "example": "I noticed a pattern in the daily readings."
  },
  "programmed": {
    "definition": "Given instructions through computer code.",
    "example": "The timer was programmed to start at six."
  },
  "method": {
    "definition": "A particular way of doing something.",
    "example": "We use a simple method to record jobs."
  },
  "automated": {
    "definition": "Done by a machine or software with little human effort.",
    "example": "An automated reminder appears every morning."
  },
  "rule": {
    "definition": "An instruction that tells you what to do in a situation.",
    "example": "The rule says overdue jobs must be checked."
  },
  "assistant": {
    "definition": "A person or tool that helps with a task.",
    "example": "An AI assistant helps me draft an email."
  },
  "organize": {
    "definition": "To put things in a useful or orderly arrangement.",
    "example": "I organize my work notes by date."
  },
  "fictional": {
    "definition": "Invented for a story or example; not real.",
    "example": "The lesson uses a fictional resort."
  },
  "maintenance": {
    "definition": "Work that keeps equipment or buildings in good condition.",
    "example": "The pump needs regular maintenance."
  },
  "request": {
    "definition": "An act of asking for something.",
    "example": "I sent a request for a spare part."
  },
  "scenario": {
    "definition": "A possible situation used as an example.",
    "example": "We discussed a scenario in which a pump stops."
  },
  "prompt": {
    "definition": "An instruction or question given to an AI model.",
    "example": "My prompt asks AI to summarize a report."
  },
  "relevant": {
    "definition": "Connected to the subject and useful for it.",
    "example": "Include only relevant details in your email."
  },
  "context": {
    "definition": "Background information that helps explain a situation.",
    "example": "Give the AI some context about your task."
  },
  "checkable": {
    "definition": "Able to be checked or verified.",
    "example": "The report includes a checkable total."
  },
  "result": {
    "definition": "What happens or is produced after an action.",
    "example": "The result of the calculation is 24."
  },
  "available": {
    "definition": "Ready or able to be used.",
    "example": "A spare pump is available."
  },
  "review": {
    "definition": "To look at something carefully to check or improve it.",
    "example": "I review the report before sending it."
  },
  "response": {
    "definition": "An answer or reaction to a request.",
    "example": "The AI gave a clear response."
  },
  "otherwise": {
    "definition": "If not; in a different situation.",
    "example": "Call me if needed; otherwise, send an email."
  },
  "sketch": {
    "definition": "To make a quick drawing or outline.",
    "example": "I sketch the layout before building it."
  },
  "expected": {
    "definition": "Thought likely to happen or be produced.",
    "example": "The expected total is ten jobs."
  },
  "verify": {
    "definition": "To check that something is correct or true.",
    "example": "Please verify the total before submitting it."
  },
  "evidence": {
    "definition": "Information that helps show whether something is true.",
    "example": "The inspection record provides evidence."
  },
  "outcome": {
    "definition": "The final result of an action or situation.",
    "example": "The outcome was a clearer report."
  },
  "assumption": {
    "definition": "Something accepted as true without enough proof.",
    "example": "The delivery date is an assumption."
  },
  "constraint": {
    "definition": "A limit or condition that must be followed.",
    "example": "Our budget is a constraint."
  },
  "criteria": {
    "definition": "The standards used to judge or decide something.",
    "example": "We compare suppliers using three criteria."
  },
  "accurate": {
    "definition": "Correct and free from significant mistakes.",
    "example": "The meter reading must be accurate."
  },
  "accuracy": {
    "definition": "How correct something is.",
    "example": "We checked the accuracy of the report."
  },
  "clarity": {
    "definition": "The quality of being easy to understand.",
    "example": "Short sentences improve clarity."
  },
  "concise": {
    "definition": "Giving the necessary information in few words.",
    "example": "Please write a concise update."
  },
  "ambiguity": {
    "definition": "A situation in which something has more than one possible meaning.",
    "example": "The unclear instruction created ambiguity."
  },
  "ambiguous": {
    "definition": "Having more than one possible meaning.",
    "example": "The request was ambiguous, so I asked a question."
  },
  "uncertainty": {
    "definition": "A lack of complete knowledge or confidence.",
    "example": "There is uncertainty about the delivery date."
  },
  "reliable": {
    "definition": "Able to be trusted to work or give correct results.",
    "example": "We need a reliable source of information."
  },
  "validation": {
    "definition": "Checking that information or a result meets requirements.",
    "example": "Validation catches missing fields."
  },
  "inference": {
    "definition": "Using an AI model to produce an answer, or drawing a conclusion from information.",
    "example": "The trained model performs inference when I ask a question."
  },
  "training": {
    "definition": "The process of teaching a person or fitting a model using examples.",
    "example": "Training helps a model learn patterns."
  },
  "model": {
    "definition": "A simplified representation; in AI, a system that uses learned patterns to produce results.",
    "example": "The AI model generates text."
  },
  "parameter": {
    "definition": "A value that affects how a system works; in AI, a learned numerical value.",
    "example": "Training adjusts the model parameters."
  },
  "token": {
    "definition": "A small unit of text processed by a language model.",
    "example": "A word may contain several tokens."
  },
  "embedding": {
    "definition": "A numerical representation of information that can help compare meaning.",
    "example": "An embedding helps find similar sentences."
  },
  "attention": {
    "definition": "In AI, a mechanism that helps a model use relationships between parts of its input.",
    "example": "Attention helps the model connect words in a sentence."
  },
  "generative": {
    "definition": "Able to create new content.",
    "example": "Generative AI can produce a draft email."
  },
  "hallucination": {
    "definition": "An AI-generated claim that sounds convincing but is unsupported or false.",
    "example": "The AI invented a date, which was a hallucination."
  },
  "grounding": {
    "definition": "Connecting an AI answer to reliable information or supplied sources.",
    "example": "Grounding helps the assistant answer from the manual."
  },
  "retrieval": {
    "definition": "Finding and bringing back information.",
    "example": "Document retrieval finds the relevant procedure."
  },
  "rag": {
    "definition": "Retrieval-augmented generation: finding relevant source material before generating an AI answer.",
    "example": "RAG helps an assistant answer from a company handbook."
  },
  "api": {
    "definition": "Application programming interface: a way for software to request information or actions from another system.",
    "example": "The app uses an API to request data."
  },
  "llm": {
    "definition": "Large language model: an AI model trained to process and generate language.",
    "example": "An LLM can help summarize a document."
  },
  "json": {
    "definition": "A text format for organizing data in objects and lists.",
    "example": "The app stores a job's name and status in JSON."
  },
  "algorithm": {
    "definition": "A set of steps for solving a problem or completing a task.",
    "example": "An algorithm sorts jobs by date."
  },
  "software": {
    "definition": "Programs and instructions that make a computer work.",
    "example": "We use software to track maintenance."
  },
  "hardware": {
    "definition": "The physical parts of a computer or machine.",
    "example": "A keyboard is computer hardware."
  },
  "runtime": {
    "definition": "The environment in which a program runs.",
    "example": "The JavaScript runtime executes the code."
  },
  "function": {
    "definition": "A reusable part of a program that performs a task.",
    "example": "A function adds two numbers."
  },
  "variable": {
    "definition": "A named place or binding for a value in a program.",
    "example": "A variable stores the job count."
  },
  "constant": {
    "definition": "A value or binding intended not to change.",
    "example": "The program uses a constant for the number of days."
  },
  "array": {
    "definition": "An ordered collection of values.",
    "example": "An array stores a list of jobs."
  },
  "object": {
    "definition": "A collection of related values or properties in programming.",
    "example": "A job object contains its title and status."
  },
  "database": {
    "definition": "An organized collection of stored information.",
    "example": "The database stores maintenance records."
  },
  "deployment": {
    "definition": "Making software available for use.",
    "example": "The new app deployment is ready."
  },
  "debug": {
    "definition": "To find and fix problems in software.",
    "example": "I debug the function to find the error."
  },
  "iteration": {
    "definition": "One repetition of a process, often with an improvement.",
    "example": "Each iteration makes the prompt clearer."
  },
  "workflow": {
    "definition": "A sequence of steps used to complete work.",
    "example": "Our workflow starts with a job request."
  },
  "automation": {
    "definition": "Using technology to carry out tasks automatically.",
    "example": "Automation sends a daily reminder."
  },
  "agent": {
    "definition": "A software system that can work toward a goal using actions and tools.",
    "example": "An AI agent searches documents before drafting an answer."
  },
  "evaluation": {
    "definition": "Checking how well something works against standards.",
    "example": "Evaluation helps us compare two prompts."
  },
  "rubric": {
    "definition": "A set of rules or criteria used to score work.",
    "example": "The teacher uses a rubric to mark answers."
  },
  "baseline": {
    "definition": "An initial measurement or simple reference for comparison.",
    "example": "We record the baseline before making changes."
  },
  "bias": {
    "definition": "An unfair or systematic preference or tendency.",
    "example": "We check the model for bias."
  },
  "privacy": {
    "definition": "Keeping personal information protected from unwanted access.",
    "example": "We protect privacy by removing guest names."
  },
  "confidential": {
    "definition": "Private and intended only for authorized people.",
    "example": "Do not upload confidential records."
  },
  "anonymized": {
    "definition": "Changed so that information does not identify a person.",
    "example": "The exercise uses anonymized work notes."
  },
  "compliance": {
    "definition": "Following rules or requirements.",
    "example": "The team checks compliance with approved procedures."
  },
  "supervision": {
    "definition": "Watching or guiding someone's work to ensure it is done correctly.",
    "example": "New staff work under supervision."
  },
  "asset": {
    "definition": "Something valuable that a person or organization owns or uses.",
    "example": "The generator is a resort asset."
  },
  "preventive": {
    "definition": "Intended to stop a problem before it happens.",
    "example": "Preventive maintenance helps avoid breakdowns."
  },
  "downtime": {
    "definition": "Time when equipment or a service is not working.",
    "example": "The pump repair caused two hours of downtime."
  },
  "inspection": {
    "definition": "A careful examination to check condition or quality.",
    "example": "The team completed the inspection."
  },
  "utility": {
    "definition": "An essential supply or service, such as water or electricity.",
    "example": "Electricity is an important utility."
  },
  "reliability": {
    "definition": "The ability to work consistently without failure.",
    "example": "Regular checks improve equipment reliability."
  },
  "resilience": {
    "definition": "The ability to recover from difficulties or disruptions.",
    "example": "Backup plans improve the team's resilience."
  },
  "escalate": {
    "definition": "To refer a problem to someone with more authority or expertise.",
    "example": "Escalate the unresolved issue to the manager."
  },
  "procurement": {
    "definition": "The process of obtaining goods or services.",
    "example": "Procurement arranges spare parts."
  },
  "inventory": {
    "definition": "A list or stock of items available.",
    "example": "The storekeeper updates the inventory."
  },
  "expenditure": {
    "definition": "Money spent on something.",
    "example": "We record monthly expenditure."
  },
  "budget": {
    "definition": "A plan for how much money can be spent.",
    "example": "The project has a fixed budget."
  },
  "efficiency": {
    "definition": "Achieving a result with less wasted time, energy or resources.",
    "example": "A better schedule improves efficiency."
  },
  "competent": {
    "definition": "Having the required knowledge and skills to do something.",
    "example": "A competent technician checks the equipment."
  },
  "priority": {
    "definition": "Something that is more important than other things.",
    "example": "Guest safety is our first priority."
  },
  "mitigation": {
    "definition": "An action that reduces a risk or its impact.",
    "example": "A backup plan is a mitigation measure."
  },
  "portfolio": {
    "definition": "A collection of work that shows your skills and experience.",
    "example": "I added my sample app to my portfolio."
  },
  "capstone": {
    "definition": "A final project that demonstrates what you have learned.",
    "example": "The capstone project combines the year's lessons."
  },
  "recall": {
    "definition": "To remember information that you learned earlier.",
    "example": "I recall the meaning without reading the lesson."
  },
  "apply": {
    "definition": "To use knowledge or a method in a real or example situation.",
    "example": "I apply what I learned to my work."
  },
  "implementation": {
    "definition": "Putting a plan or design into practice.",
    "example": "Implementation begins after the plan is approved."
  },
  "stakeholder": {
    "definition": "A person or group affected by a project or interested in it.",
    "example": "The manager is a project stakeholder."
  },
  "latency": {
    "definition": "The time between a request and its response.",
    "example": "Short latency makes an app feel faster."
  },
  "quota": {
    "definition": "A fixed amount or limit that may be used.",
    "example": "The service has a daily request quota."
  },
  "fallback": {
    "definition": "An alternative used when the main option fails.",
    "example": "The blank template is our fallback."
  },
  "idempotency": {
    "definition": "The property of an operation producing the same effect when repeated.",
    "example": "Idempotency prevents the same form from being saved twice."
  },
  "throughput": {
    "definition": "How much work a system processes in a given time.",
    "example": "The system's throughput is ten requests per second."
  },
  "regression": {
    "definition": "A return of a problem or a decline in performance; also a method for predicting numeric values.",
    "example": "The test caught a regression after the update."
  },
  "overfitting": {
    "definition": "Learning details of training examples too closely, so a model performs poorly on new examples.",
    "example": "Overfitting can make a model fail on new data."
  },
  "classification": {
    "definition": "Putting things into categories.",
    "example": "Classification sorts jobs into urgent or routine."
  },
  "extraction": {
    "definition": "Taking specific information from a larger source.",
    "example": "Extraction finds dates in a report."
  },
  "metadata": {
    "definition": "Information describing other data, such as its date or title.",
    "example": "Metadata records the document version."
  },
  "provenance": {
    "definition": "Information about where something originally came from.",
    "example": "The report records the provenance of each figure."
  },
  "abstain": {
    "definition": "To choose not to answer or take an action.",
    "example": "The model should abstain when evidence is missing."
  },
  "intermediate": {
    "definition": "Between beginner and advanced levels.",
    "example": "I reached the intermediate level."
  },
  "advanced": {
    "definition": "At a higher or more developed level of knowledge or skill.",
    "example": "The advanced lesson covers AI evaluation."
  }
};
const storyGlossary={
 nausea:{definition:'A feeling that you might vomit.',example:'The rough boat ride caused nausea.'},
 exhausted:{definition:'Extremely tired.',example:'I felt exhausted after a long day.'},
 diarrhea:{definition:'A condition in which bowel movements are unusually loose or watery.',example:'He had diarrhea and stayed home.'},
 diarrhoea:{definition:'A condition in which bowel movements are unusually loose or watery.',example:'He had diarrhoea and stayed home.'},
 dehydrated:{definition:'Having too little water in your body.',example:'She felt dehydrated after walking in the sun.'},
 prescribe:{definition:'To officially recommend a medicine or treatment, usually as a doctor.',example:'The doctor may prescribe a medicine.'},
 downtown:{definition:'In or near the central part of a town or city.',example:'We went downtown to buy groceries.'},
 examine:{definition:'To look at something or someone carefully.',example:'The technician will examine the pump.'}
};
function localStoryEntry(word){
 for(const candidate of wordCandidates(normalizeWord(word))){
   if(Object.hasOwn(storyGlossary,candidate))return {word,base:candidate,meanings:[storyGlossary[candidate]]};
 }
 return null;
}
export function localCareerEntry(word){
 const normalized=normalizeWord(word);
 for(const candidate of wordCandidates(normalized)){
   if(Object.hasOwn(careerGlossary,candidate))return {word,base:candidate,meanings:[careerGlossary[candidate]]};
 }
 return null;
}
export async function lookupCareerWord(word){
 const entry=localCareerEntry(word);
 if(entry)return entry;
 return lookup(word);
}
export function mountCareerDictionary(root,{story=false,onAddWord}={}){
 if(!root)return;
 const el=(tag,text='',cls='')=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
 const btn=(text,cls='secondary')=>{const n=el('button',text,cls);n.type='button';return n;};
 // Preserve paragraph layout and whitespace exactly.
 const targetSelector=story?'.daily-story-reading h3, .daily-story-reading p:not(.eyebrow)':'.career-reading-prose p, .career-reflect p, .career-recall p, #career-lesson-title, .career-chapter';
 const anchor=root.querySelector(story?'.daily-story-reading':'.career-reading-time');
 if(!anchor)return;
 for(const p of root.querySelectorAll(targetSelector)){
   const original=p.textContent;
   const fragment=document.createDocumentFragment();let cursor=0;
   for(const m of original.matchAll(wordPattern)){
     fragment.append(document.createTextNode(original.slice(cursor,m.index)));
     const span=el('span',m[0],'reading-word career-word');
     span.dataset.word=m[0];span.setAttribute('role','button');span.tabIndex=0;
     fragment.append(span);cursor=m.index+m[0].length;
   }
   fragment.append(document.createTextNode(original.slice(cursor)));p.replaceChildren(fragment);
 }
 const bar=el('div','','career-dictionary-bar'),hint=el('span','Tap any word for its meaning and example.','career-dictionary-hint'),searchButton=btn('Dictionary');
 bar.append(hint,searchButton);if(story)anchor.before(bar);else anchor.after(bar);
 let gesture=null,suppressClickUntil=0;
 root.addEventListener('pointerdown',e=>{
   gesture={id:e.pointerId,x:e.clientX,y:e.clientY,started:performance.now(),moved:false};suppressClickUntil=0;
 },{passive:true});
 root.addEventListener('pointermove',e=>{
   if(gesture?.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>10)gesture.moved=true;
 },{passive:true});
 root.addEventListener('pointerup',e=>{
   if(gesture?.id!==e.pointerId)return;
   if(gesture.moved||performance.now()-gesture.started>=400)suppressClickUntil=performance.now()+900;
   gesture=null;
 },{passive:true});
 root.addEventListener('pointercancel',()=>{gesture=null;suppressClickUntil=performance.now()+900;},{passive:true});
 function selectionActive(){const s=window.getSelection();return s&&!s.isCollapsed&&s.toString().trim();}
 function openWord(span){
   const word=span.dataset.word,p=span.closest(targetSelector),text=p?.textContent||'';
   const sentences=text.match(/[^.!?]+[.!?]*/g)||[text];
   const normalized=normalizeWord(word);
   const context=sentences.find(s=>Array.from(s.matchAll(wordPattern),m=>normalizeWord(m[0])).includes(normalized))?.trim()||text;
   dictionary(word,context);
 }
 root.addEventListener('click',e=>{
   const span=e.target.closest('.career-word');
   if(span&&performance.now()>=suppressClickUntil&&!selectionActive())openWord(span);
 });
 root.addEventListener('keydown',e=>{
   const span=e.target.closest('.career-word');
   if(span&&(e.key==='Enter'||e.key===' ')&&!selectionActive()){e.preventDefault();openWord(span);}
 });
 searchButton.onclick=()=>dictionary('');
 function dictionary(word,context=''){
   root.querySelector('.career-dictionary')?.remove();
   const dialog=el('dialog','','reading-dictionary career-dictionary');
   const header=el('div','','section-head'),title=el('h2',word||'Dictionary'),close=btn('Close');
   header.append(title,close);dialog.append(header);dialog.setAttribute('aria-label',story?'Daily Story dictionary':'Career dictionary');
   const form=el('form','','reading-dict-search'),input=el('input'),search=el('button','Search','primary');
   input.type='search';input.value=word;input.placeholder='Enter an English word';input.required=true;input.maxLength=50;input.setAttribute('aria-label','Dictionary word');
   search.type='submit';form.append(input,search);
   const result=el('div','','reading-dict-result');result.setAttribute('aria-live','polite');
   dialog.append(form,result,el('p','Some vocabulary works offline. Other words use the online dictionary; only the word is sent.','career-dict-note'));
   root.append(dialog);dialog.showModal();close.onclick=()=>dialog.close();
   dialog.addEventListener('close',()=>dialog.remove());
   let generation=0;
   async function show(term,lessonExample=''){
     const request=++generation;
     title.textContent=term;
     result.replaceChildren(el('p','Looking up '+term+'…','muted'));
     try{
       const entry=story?(localStoryEntry(term)||await lookupCareerWord(term)):await lookupCareerWord(term);
       if(request!==generation||!dialog.open||!dialog.isConnected)return;
       title.textContent=term;
       const pronounce=btn('Hear word');pronounce.hidden=!('speechSynthesis' in window);
       pronounce.onclick=()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(entry.word);u.lang='en-GB';speechSynthesis.speak(u);};
       result.replaceChildren();
       if(entry.phonetic)result.append(el('p',entry.phonetic,'muted'));
       if(entry.base&&entry.base!==normalizeWord(term))result.append(el('p','Base word: '+entry.base,'muted'));
       result.append(pronounce);
       // Prefer a short existing dictionary example. If it is missing, show the actual lesson sentence, not an invented definition.
       const meanings=entry.meanings.slice(0,3);
       for(const m of meanings){
         const section=el('section','','reading-definition');
         section.append(el('strong',m.part||'Meaning'),el('p',m.definition));
         if(m.example)section.append(el('p','Example: '+m.example,'career-dict-example'));
         result.append(section);
       }
       if(!meanings.some(m=>m.example)){
         if(lessonExample)result.append(el('p',(story?'From your story: ':'From your lesson: ')+lessonExample,'career-dict-example'));
         else result.append(el('p','No example sentence available for this word.','career-dict-note'));
       }
     }catch(error){
       if(request!==generation||!dialog.open||!dialog.isConnected)return;
       result.replaceChildren(el('p',error.message||'Dictionary is unavailable. Try again.','warning'));
       if(lessonExample)result.append(el('p',(story?'From your story: ':'From your lesson: ')+lessonExample,'career-dict-example'));
     }
   }
   form.onsubmit=e=>{e.preventDefault();const term=input.value.trim();if(term)void show(term,normalizeWord(term)===normalizeWord(word)?context:'');};
   if(word)void show(word,context);
 }
}

// One short book summary for each day of 2027. The texts are loaded only when this page opens.
export const BOOK_YEAR=2027, BOOK_TOTAL=365;
let bookShelf=null, bookView={};
export function openBooks(){bookView={};}
export function arrangeBooks(text){
  let area='';const books=[],areas=new Map();
  for(const line of text.trim().split('\n')){
    if(line.startsWith('# ')){area=line.slice(2);areas.set(area,[]);continue;}
    const [title,author,idea,lessons,action]=line.split('|');
    const book={id:books.length+1,area,title,author,idea,lessons:lessons.split('~'),action};
    books.push(book);areas.get(area).push(book);
  }
  // Every area is spread evenly over the year.
  for(const list of areas.values())list.forEach((book,i)=>{book.place=(i+.5)/list.length;});
  return [...books].sort((a,b)=>a.place-b.place||a.id-b.id);
}
export function bookDay(today){
  const year=Number(today.slice(0,4));
  if(year<BOOK_YEAR)return 0;
  if(year>BOOK_YEAR)return BOOK_TOTAL;
  return Math.min(BOOK_TOTAL,Math.round((Date.parse(today+'T00:00:00Z')-Date.parse(BOOK_YEAR+'-01-01T00:00:00Z'))/864e5)+1);
}
export function booksToday(state,today){
  const read=Object.values(state?.read||{});
  return {done:read.includes(today)?1:0,read:read.length,day:bookDay(today)};
}
export function markBook(state,id,today,note,read=true){
  if(!Number.isInteger(id)||id<1||id>BOOK_TOTAL)throw Error('This book is not in the list.');
  const next={read:{...state?.read},notes:{...state?.notes}}, text=note.trim().slice(0,300);
  if(read)next.read[id]??=today;else delete next.read[id];
  if(text)next.notes[id]=text;else delete next.notes[id];
  return next;
}
export function mountBookYear(root,{today,state,save,onAddWord}){
  const el=(tag,text='',cls='')=>{const node=document.createElement(tag);if(text!=='')node.textContent=text;if(cls)node.className=cls;return node;};
  const button=(text,cls,action)=>{const node=el('button',text,cls);node.type='button';node.onclick=action;return node;};
  const silence=()=>{if('speechSynthesis' in window)speechSynthesis.cancel();};
  const tones={Money:3,Habits:0,Mind:2,People:4,Work:6,Faith:5,Health:7,'Life stories':1};
  if(!bookShelf){
    root.append(el('p','Opening your books…','muted'));
    import('./books.js?v=20261228-books').then(module=>{bookShelf=arrangeBooks(module.bookText);if(root.isConnected)draw();},()=>{if(root.isConnected)root.replaceChildren(el('p','The books could not be opened. Check your internet and open this page again.','warning'));});
    return;
  }
  function draw(){
    const read=state?.read||{}, notes=state?.notes||{}, day=bookDay(today), count=Object.keys(read).length;
    const unread=bookShelf.findIndex(book=>!read[book.id]);
    // Before the year starts, the first unread book is shown.
    const own=day?day-1:bookShelf.findIndex(book=>read[book.id]===today)>=0?bookShelf.findLastIndex(book=>read[book.id]===today):Math.max(0,unread);
    const index=bookView.index??own, book=bookShelf[index], done=read[book.id];
    const go=next=>{silence();bookView={...bookView,index:next};draw();window.scrollTo(0,0);root.querySelector('#career-lesson-title')?.focus({preventScroll:true});};
    root.replaceChildren();
    const top=el('section','','en-card en-hero'), line=el('div','','en-hero-top'), words=el('div'), number=el('strong',String(count),'en-count');
    number.append(el('span','/'+BOOK_TOTAL));words.append(el('h2','A book a day'),el('p',day?'Read for 2 minutes. Use one idea.':'Starts on 1 January. You can begin today.'));line.append(words,number);
    const bar=el('progress');bar.max=BOOK_TOTAL;bar.value=count;bar.setAttribute('aria-label',count+' of '+BOOK_TOTAL+' books read');top.append(line,bar);
    const missed=day?bookShelf.slice(0,day-1).findIndex(item=>!read[item.id]):-1;
    if(missed>=0&&missed!==index)top.append(button('Read a book you missed','secondary',()=>go(missed)));
    if(index!==own)top.append(button('Go to today’s book','secondary',()=>go(own)));
    root.append(top);

    const card=el('article','','en-card en-pad by-book'), head=el('header'), cover=el('div','','by-cover tone-'+tones[book.area]), about=el('div');
    cover.setAttribute('aria-hidden','true');cover.append(el('span',book.title));
    const title=el('h2',book.title);title.id='career-lesson-title';title.tabIndex=-1;
    about.append(el('p','Book '+(index+1)+' · '+book.area,'muted'),title,el('p',book.author,'by-author'));head.append(cover,about);
    const prose=(name,...items)=>{const box=el('section','','career-reading-prose');box.append(el('h3',name),...items);return box;};
    const lessons=el('ol');for(const text of book.lessons){const item=el('li');item.append(el('p',text));lessons.append(item);}
    const action=prose('Do this today',el('p',book.action));action.classList.add('by-action');
    card.append(head,el('p',done?'You read this ✓':'About 2 minutes','career-reading-time'),prose('The main idea',el('p',book.idea)),prose('3 lessons',lessons),action);
    if(book.area==='Money')card.append(el('p','For learning only. Before you invest, check the risk and if it is halal.','en-help'));
    if('speechSynthesis' in window){
      const listen=button('Listen','secondary',()=>{
        if(bookView.speaking){silence();bookView.speaking=false;listen.textContent='Listen';return;}
        silence();bookView.speaking=true;listen.textContent='Stop listening';
        const parts=[book.title+'. By '+book.author+'.','The main idea.',...book.idea.match(/[^.!?]+[.!?]*/g),'Three lessons.',...book.lessons,'Do this today.',book.action];
        parts.forEach((text,i)=>{const speech=new SpeechSynthesisUtterance(text);speech.lang='en-GB';speech.rate=.92;
          if(i===parts.length-1)speech.onend=()=>{bookView.speaking=false;listen.textContent='Listen';};speechSynthesis.speak(speech);});
      });
      bookView.speaking=false;card.append(listen);
    }
    const label=el('label','My note: what will I use? (not required)'), note=el('textarea');note.rows=2;note.maxLength=300;note.value=bookView.draft?.id===book.id?bookView.draft.text:notes[book.id]||'';
    note.oninput=()=>{bookView.draft={id:book.id,text:note.value};if(done)store.hidden=note.value.trim()===(notes[book.id]||'');};label.append(note);
    const error=el('p','','warning');error.setAttribute('role','alert');
    const send=async(control,keep)=>{
      if(control.disabled)return;
      control.disabled=true;error.textContent='';bookView.index=index;const text=note.value;
      try{await save(old=>markBook(old,book.id,today,text,keep));}
      catch(problem){error.textContent='Not saved: '+problem.message;control.disabled=false;}
    };
    const store=button(done?'Save my note':'I read this book',done?'secondary':'primary',()=>send(store,true));store.hidden=!!done&&note.value.trim()===(notes[book.id]||'');
    card.append(label,store);
    if(done)card.append(button('Mark as not read','by-undo',event=>send(event.currentTarget,false)));
    const move=el('div','','gc-pair'), back=button('‹ Previous','secondary',()=>go(index-1)), next=button('Next ›','secondary',()=>go(index+1));
    back.disabled=index===0;next.disabled=index===BOOK_TOTAL-1;move.append(back,next);card.append(error,move);root.append(card);
    mountCareerDictionary(card,{onAddWord});

    const last=Object.entries(read).filter(([id])=>Number(id)!==book.id).sort((a,b)=>a[1]<b[1]?1:-1)[0], before=last&&bookShelf.find(item=>item.id===Number(last[0]));
    if(before){const box=el('section','','en-card en-pad');box.append(el('h3','Did you do this?'),el('p',before.action),el('p','From “'+before.title+'”','muted'));root.append(box);}

    const all=el('details','','en-card en-form by-all');all.open=!!bookView.listOpen;all.ontoggle=()=>{bookView.listOpen=all.open;};all.append(el('summary','All 365 books'));
    const tools=el('div','','by-tools'), search=el('input'), filter=el('select');search.type='search';search.placeholder='Find a book or writer';search.setAttribute('aria-label','Find a book or writer');search.value=bookView.query||'';
    filter.setAttribute('aria-label','Kind of book');for(const [value,name] of [['','All books'],...Object.keys(tones).map(area=>[area,area]),['read','Books I read'],['note','Books with my notes']])filter.append(new Option(name,value));filter.value=bookView.filter||'';
    tools.append(search,filter);const list=el('div','','gc-list');all.append(tools,list);
    const fill=()=>{
      bookView.query=search.value;bookView.filter=filter.value;const wanted=search.value.trim().toLowerCase(), kind=filter.value;
      const rows=bookShelf.map((item,i)=>[item,i]).filter(([item])=>(!wanted||(item.title+' '+item.author).toLowerCase().includes(wanted))&&(!kind||item.area===kind||kind==='read'&&read[item.id]||kind==='note'&&notes[item.id]));
      list.replaceChildren(...rows.map(([item,i])=>{const row=button('','gc-row',()=>go(i)), text=el('span');text.append(el('strong',item.title),el('small',kind==='note'?notes[item.id]:item.author));row.append(el('b',String(i+1)),text,el('span',read[item.id]?'✓':'›',read[item.id]?'gc-ok':'en-arrow'));return row;}));
      if(!rows.length)list.append(el('p','No books here yet.','en-empty'));
    };
    search.oninput=filter.onchange=fill;fill();root.append(all);
    root.append(el('p','These are short notes in simple English, not the full books. If you like one, read the whole book.','en-help by-end'));
  }
  draw();
}
