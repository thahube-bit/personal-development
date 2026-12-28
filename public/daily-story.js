const storageKey='steady-days:daily-story-v1';
const decoder=new TextDecoder();
const MAX_FILE=12*1024*1024;
const MAX_EXPANDED=20*1024*1024;
const DAY=/^\d{4}-\d{2}-\d{2}$/;
const parseXml=text=>{
  const doc=new DOMParser().parseFromString(text,'application/xml');
  if(doc.getElementsByTagName('parsererror').length)throw Error('This EPUB contains unreadable XML.');
  return doc;
};
const tags=(root,name)=>Array.from(root.getElementsByTagNameNS('*',name));
const txt=node=>node.textContent.replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
function resolvePath(base,href){
  const url=new URL(href,'https://epub.invalid/'+base);
  if(url.origin!=='https://epub.invalid')throw Error('External EPUB links are not supported.');
  return decodeURIComponent(url.pathname.slice(1));
}
export function openZip(buffer,{maxFile=MAX_FILE,maxExpanded=MAX_EXPANDED,maxEntries=2500}={}){
  if(buffer.byteLength>maxFile)throw Error('The EPUB exceeds the file size limit.');
  const view=new DataView(buffer),bytes=new Uint8Array(buffer);
  const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
  let end=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){
    if(u32(i)===0x06054b50&&i+22+u16(i+20)===bytes.length){end=i;break;}
  }
  if(end<0||u16(end+4)||u16(end+6))throw Error('Choose a valid, unencrypted EPUB file.');
  const entries=u16(end+10),directory=u32(end+16),size=u32(end+12);
  if(entries>maxEntries||directory+size>end)throw Error('The EPUB archive is too large or invalid.');
  const files=new Map();let pos=directory,total=0;
  for(let i=0;i<entries;i++){
    if(pos+46>directory+size||u32(pos)!==0x02014b50)throw Error('Invalid EPUB archive.');
    const flags=u16(pos+8),method=u16(pos+10),compressed=u32(pos+20),expanded=u32(pos+24);
    const nameSize=u16(pos+28),extra=u16(pos+30),comment=u16(pos+32),offset=u32(pos+42);
    if(pos+46+nameSize+extra+comment>directory+size||offset+30>bytes.length)throw Error('Invalid EPUB archive.');
    const name=decoder.decode(bytes.subarray(pos+46,pos+46+nameSize));
    total+=expanded;
    if(total>maxExpanded||flags&1)throw Error('The EPUB is too large or encrypted.');
    files.set(name,{method,compressed,expanded,offset});
    pos+=46+nameSize+extra+comment;
  }
  return {async read(name){
    const e=files.get(name);
    if(!e)throw Error('Missing EPUB component: '+name);
    const {offset,method,compressed,expanded}=e;
    if(u32(offset)!==0x04034b50)throw Error('Invalid EPUB file.');
    const start=offset+30+u16(offset+26)+u16(offset+28);
    if(start+compressed>directory)throw Error('Invalid EPUB content.');
    const source=bytes.subarray(start,start+compressed);
    if(method===0){if(source.length!==expanded)throw Error('Invalid EPUB size.');return decoder.decode(source);}
    if(method!==8||typeof DecompressionStream==='undefined')throw Error('This browser cannot open the EPUB. Try an updated Chrome browser.');
    const reader=new Blob([source]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
    let length=0;const parts=[];
    try{
      while(true){const {done,value}=await reader.read();if(done)break;length+=value.length;
        if(length>expanded||length>maxExpanded)throw Error('Invalid EPUB expansion size.');parts.push(value);}
    }finally{await reader.cancel().catch(()=>{});}
    if(length!==expanded)throw Error('Incomplete EPUB content.');
    return decoder.decode(await new Blob(parts).arrayBuffer());
  }};
}
export function collectStories(doc){
  const body=tags(doc,'body')[0];if(!body)return [];
  const found=[];let current=null;
  for(const node of Array.from(body.getElementsByTagName('*'))){
    const name=node.localName.toLowerCase();
    if(!['h1','h2','h3','h4','p'].includes(name))continue;
    const value=txt(node);if(!value)continue;
    const match=value.match(/^(\d{1,3})\.\s+(.+)$/);
    // The supplied edition uses numbered headings, with two paragraph-style titles.
    if(match&&value.length<=160&&(name!=='p'||node.getAttribute('class')==='block_38')){
      current={number:Number(match[1]),title:match[2],paragraphs:[]};found.push(current);
    }else if(current&&name==='p'){current.paragraphs.push(value);}
  }
  return found.filter(s=>s.paragraphs.length&&s.paragraphs.join(' ').length>=50);
}
export async function importEpub(file){
  if(!file||file.size>MAX_FILE)throw Error('Choose an EPUB smaller than 12 MB.');
  const zip=openZip(await file.arrayBuffer());
  const container=parseXml(await zip.read('META-INF/container.xml'));
  const opf=tags(container,'rootfile')[0]?.getAttribute('full-path');
  if(!opf)throw Error('This EPUB has no reading order.');
  const book=parseXml(await zip.read(opf)),manifest=new Map(tags(book,'item').map(n=>[n.getAttribute('id'),n.getAttribute('href')]));
  const stories=[];
  for(const item of tags(book,'itemref')){
    const href=manifest.get(item.getAttribute('idref'));
    if(!href||! /\.x?html?(?:[?#].*)?$/i.test(href))continue;
    stories.push(...collectStories(parseXml(await zip.read(resolvePath(opf,href)))));
  }
  const unique=new Map();
  for(const story of stories)if(!unique.has(story.number))unique.set(story.number,story);
  const ordered=Array.from(unique.values()).sort((a,b)=>a.number-b.number);
  if(!ordered.length)throw Error('No numbered short stories found in this EPUB.');
  const bookTitle=tags(book,'title')[0];
  return {title:bookTitle?txt(bookTitle):file.name,stories:ordered,index:0,lastRead:''};
}
function loadBook(){
  const raw=localStorage.getItem(storageKey);
  if(!raw)return null;
  const b=JSON.parse(raw);
  if(!b||!Array.isArray(b.stories)||!b.stories.length||!Number.isInteger(b.index)||b.index<0||b.index>=b.stories.length||typeof b.lastRead!=='string')throw Error('The saved story book could not be read. Import it again.');
  return b;
}
function saveBook(book){localStorage.setItem(storageKey,JSON.stringify(book));}
export function advanceBook(book,today){
  if(!DAY.test(today))throw Error('Invalid date.');
  if(book.lastRead&&book.lastRead<today&&book.index<book.stories.length-1)return {...book,index:book.index+1,lastRead:''};
  return book;
}
export function storyStatus(today){
  try{const saved=loadBook();if(!saved)return null;const book=advanceBook(saved,today);return {title:book.stories[book.index].title,done:!!book.lastRead};}
  catch{return null;}
}
// Reads sentence by sentence, because long texts stop early on some phones.
function reader(root,sentences,changed){
  let index=-1;
  const say=()=>{
    if(index<0)return;
    if(!root.isConnected||index>=sentences.length){index=-1;changed(false);return;}
    const speech=new SpeechSynthesisUtterance(sentences[index]);speech.lang='en-GB';speech.rate=.92;
    speech.onend=()=>{if(index>=0){index++;say();}};speech.onerror=()=>{index=-1;changed(false);};
    speechSynthesis.speak(speech);
  };
  return ()=>{speechSynthesis.cancel();if(index>=0){index=-1;changed(false);return;}index=0;changed(true);say();};
}
export function mountDailyStory(root,today,mountDictionary=()=>{}){
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
  const btn=(label,cls='secondary')=>{const b=el('button',label,cls);b.type='button';return b;};
  function display(){
    root.replaceChildren();
    const panel=el('section','','daily-story-panel');
    root.append(panel);
    const status=el('p','','warning');status.setAttribute('role','status');
    let book=null;
    try{const saved=loadBook();if(saved){book=advanceBook(saved,today);if(book!==saved)saveBook(book);}}
    catch(error){status.textContent=error.message;}
    const picker=el('input');picker.type='file';picker.accept='.epub,application/epub+zip';picker.id='daily-story-file';
    const add=el('label',book?'Replace EPUB':'Import your EPUB','daily-story-import secondary');add.htmlFor=picker.id;
    picker.className='visually-hidden';
    picker.onchange=async()=>{
      const file=picker.files?.[0];if(!file)return;
      if(book&&!window.confirm('Replace this book and its reading progress?')){picker.value='';return;}
      picker.disabled=true;status.textContent='Opening your book…';
      try{const imported=await importEpub(file);saveBook(imported);if(root.isConnected)display();}
      catch(error){status.textContent=error.message;picker.disabled=false;picker.value='';}
    };
    if(!book){
      const start=el('section','','en-card en-pad');add.className='daily-story-import primary';
      start.append(el('h2','Add your story book'),el('p','You do this only once. Choose an EPUB file with short stories. You will get one story each day. The book stays on this device.'),add,picker,status);panel.append(start);
      return;
    }
    const story=book.stories[book.index],done=book.lastRead===today,last=book.index===book.stories.length-1;
    const completed=book.index+(book.lastRead?1:0);
    const top=el('section','','en-card en-pad en-hero'),line=el('div','','en-hero-top'),words=el('div'),count=el('strong',String(completed),'en-count');
    count.append(el('span','/'+book.stories.length));words.append(el('h2',done?'Story finished':'Story '+(book.index+1)),el('p',book.title));line.append(words,count);top.append(line);panel.append(top);
    const progress=el('progress');progress.max=book.stories.length;progress.value=completed;progress.setAttribute('aria-label','Story reading progress');top.append(progress);
    const article=el('article','','en-card daily-story-reading');
    article.append(el('h3',story.title));
    if('speechSynthesis' in window){
      const listen=btn('Listen to the story');listen.classList.add('story-listen');
      const toggle=reader(root,[story.title,...story.paragraphs.flatMap(p=>p.match(/[^.!?]+[.!?]*["”’']*\s*/g)||[p])],on=>{listen.textContent=on?'Stop listening':'Listen to the story';});
      listen.onclick=toggle;top.append(listen);
    }
    for(const p of story.paragraphs)article.append(el('p',p));
    panel.append(article);
    const read=btn(done||book.lastRead?'✓ Finished':'I finished this story','primary');
    read.disabled=!!book.lastRead;
    read.onclick=()=>{try{saveBook({...book,lastRead:today});display();}catch(error){status.textContent=error.message;}};
    panel.append(read);
    if(book.lastRead)panel.append(el('p',last?'You completed the book!':'Your next story will be ready tomorrow.','muted'));
    const manage=el('details','','en-card en-form');manage.append(el('summary','Story book'));const tools=el('div','','daily-story-tools'),remove=btn('Remove book');
    remove.onclick=()=>{if(window.confirm('Remove this EPUB and its reading progress from this device?')){try{localStorage.removeItem(storageKey);display();}catch(error){status.textContent=error.message;}}};
    tools.append(add,picker,remove);manage.append(tools);panel.append(manage,status);
    mountDictionary(panel);
  }
  display();
}
