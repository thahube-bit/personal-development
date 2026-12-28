const DB='steady-days-grammar-book-v1', STORE='units', META='meta', PROGRESS='steady-days:grammar-book-progress-v1';
const todayPattern=/^\d{4}-\d{2}-\d{2}$/;
const requestValue=req=>new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
function openDb(){
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB,1);
    req.onupgradeneeded=()=>req.result.createObjectStore(STORE);
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
async function get(key){
  const db=await openDb();
  try{return await requestValue(db.transaction(STORE,'readonly').objectStore(STORE).get(key));}
  finally{db.close();}
}
async function storePack(pack){
  const db=await openDb();
  try{
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite'),store=tx.objectStore(STORE);
      tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Import was cancelled.'));
      store.clear();
      store.put({title:pack.title,total:pack.units.length,imageType:pack.imageType||'image/jpeg',id:crypto.randomUUID()},META);
      for(const unit of pack.units)store.put(unit,unit.number);
    });
  }finally{db.close();}
}
async function deletePack(){
  const db=await openDb();
  try{await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);tx.objectStore(STORE).clear();});}
  finally{db.close();}
}
const clean=text=>String(text??'').normalize('NFKC').toLowerCase()
  .replace(/[‘’ʼ]/g,"'").replace(/\b(can't)\b/g,'cannot')
  .replace(/\bwon't\b/g,'will not').replace(/\bshan't\b/g,'shall not')
  .replace(/\b(\w+)n't\b/g,'$1 not')
  .replace(/\b(i)'m\b/g,'$1 am').replace(/\b(\w+)'re\b/g,'$1 are')
  .replace(/\b(\w+)'ve\b/g,'$1 have').replace(/\b(\w+)'ll\b/g,'$1 will')
  .replace(/\b(he|she|it|that|there|what|who|where|how)'s\b/g,'$1 is')
  .replace(/[.,!?;:…“”"()]/g,' ').replace(/\s+/g,' ').trim();
function variants(answer){
  const out=new Set([clean(answer)]);
  const noNotes=answer.replace(/\s*\([^)]*\)/g,'');
  const withNotes=answer.replace(/[()]/g,'');
  for(const base of [noNotes,withNotes]){
    out.add(clean(base));
    // Full alternatives are separated by a spaced slash or an explicit "or".
    for(const a of base.split(/\s+\/\s+|\s+or\s+/i)){
      const t=clean(a);if(t)out.add(t);
      if(/^(i|you|he|she|it|we|they) (am|is|are|have|has|will)\b/.test(t))out.add(t.replace(/^\w+ /,''));
    }
  }
  return out;
}
export function gradeAnswer(user,item){
  if(!String(user??'').trim())return 'wrong';
  if(item.review)return 'review';
  return variants(item.answer).has(clean(user))?'right':'wrong';
}
export function nextUnit(progress,today,total){
  if(!todayPattern.test(today))throw Error('Invalid date.');
  const current=Math.min(total,Math.max(1,progress.current||1));
  return progress.completedDate&&progress.completedDate<today&&current<total
    ?{...progress,current:current+1,completedDate:'',draft:{},marks:null}
    :progress;
}

// Only compact completion data leaves the device; the book and typed answers remain local.
export function scoreSummaries(scores={}){
  const result={};
  for(const [n,s] of Object.entries(scores||{})){
    const number=Number(n);
    if(!Number.isInteger(number)||number<1||number>145||!s||!todayPattern.test(s.day||'')||!Number.isInteger(s.right)||!Number.isInteger(s.wrong)||s.right<0||s.wrong<0||s.right+s.wrong<1||s.right+s.wrong>150)continue;
    let codes=s.markCodes||Object.values(s.marks||{}).map(m=>m==='right'?'R':m==='wrong'?'W':'?').join('');
    if(!/^[RW]+$/.test(codes)||codes.length!==s.right+s.wrong||[...codes].filter(c=>c==='R').length!==s.right)codes='';
    result[n]={right:s.right,wrong:s.wrong,day:s.day,...(codes?{markCodes:codes}:{})};
  }
  return result;
}
export function mergeBookScores(local,cloud){
  const a=scoreSummaries(local),b=scoreSummaries(cloud);
  // Never overwrite an existing completion on another device.
  const merged={...a,...b};
  for(const n of Object.keys(b))if(!b[n].markCodes&&a[n]?.markCodes&&a[n].day===b[n].day&&a[n].right===b[n].right&&a[n].wrong===b[n].wrong)merged[n]={...b[n],markCodes:a[n].markCodes};
  return merged;
}
export function reconcileBookProgress(progress,cloud,today,total){
  const merged=mergeBookScores(progress.scores,cloud);
  const scores={};
  for(const [n,s] of Object.entries(merged)){
    const old=progress.scores?.[n];
    const same=old&&old.day===s.day&&old.right===s.right&&old.wrong===s.wrong&&(!s.markCodes||!scoreSummaries({[n]:old})[n]?.markCodes||scoreSummaries({[n]:old})[n].markCodes===s.markCodes);
    scores[n]=same?{...old,...s}:s;
  }
  let last=0;
  while(last<total&&scores[last+1])last++;
  const hold=last>0&&(last===total||scores[last].day>=today);
  const current=hold?last:Math.min(total,last+1),completedDate=hold?scores[last].day:'';
  const sameUnit=progress.current===current&&!progress.completedDate&&!completedDate;
  const selected=scores[current];
  return {...progress,scores,current,completedDate,
    draft:hold?(selected?.draft||{}):sameUnit?(progress.draft||{}):{},
    marks:hold?(selected?.marks||null):sameUnit?(progress.marks||null):null};
}
function restoreMarks(unit,score){
  if(score?.marks)return score.marks;
  const ids=unit.exercises.flatMap(g=>g.items.map(item=>g.id+':'+item.number));
  if(!score?.markCodes||score.markCodes.length!==ids.length)return null;
  return Object.fromEntries(ids.map((id,i)=>[id,score.markCodes[i]==='R'?'right':'wrong']));
}

const imgOkay=s=>typeof s==='string'&&s.length>100&&s.length<5e6&&/^[A-Za-z0-9+/=]+$/.test(s);
function validate(pack){
  if(pack?.format!=='steady-grammar-v1'||!Array.isArray(pack.units)||pack.units.length!==145||!['image/webp','image/jpeg'].includes(pack.imageType||'image/jpeg'))throw Error('Choose the Steady Days grammar book JSON file.');
  let groups=0;
  for(let i=0;i<pack.units.length;i++){
    const unit=pack.units[i];
    if(unit.number!==i+1||!imgOkay(unit.explanation)||!Array.isArray(unit.exercises)||!unit.exercises.length)throw Error('The grammar book file is incomplete.');
    for(const g of unit.exercises){
      if(!/^\d{1,3}\.\d{1,2}$/.test(g.id)||!imgOkay(g.image)||!Array.isArray(g.items)||!g.items.length||!g.items.every(a=>typeof a.number==='string'&&typeof a.answer==='string'&&a.answer.trim()))throw Error('The grammar exercise file is incomplete.');
      groups++;
    }
  }
  if(groups!==566)throw Error('The grammar book is missing exercises.');
}
function readProgress(meta){
  try{const p=JSON.parse(localStorage.getItem(PROGRESS)||'null');if(p?.id===meta.id)return p;}catch{}
  return {id:meta.id,current:1,completedDate:'',scores:{},draft:{},marks:null};
}
function save(p){localStorage.setItem(PROGRESS,JSON.stringify(p));}
export async function mountBookGrammar(root,today,syncScores){
  const el=(tag,text='',cls='')=>{const node=document.createElement(tag);if(text)node.textContent=text;if(cls)node.className=cls;return node;};
  const button=(text,cls='secondary')=>{const node=el('button',text,cls);node.type='button';return node;};
  const panel=el('section','','book-grammar-panel');root.replaceChildren(panel);
  const card=(cls='')=>el('section','','en-card en-pad '+cls);
  const status=el('p','Opening Grammar Practice…','muted');status.setAttribute('role','status');panel.append(status);
  let meta,progress,unit,reviewUnit=0,syncMessage='',syncFailed=false;
  async function sync(){
    if(!meta||!progress)return;
    try{
      const cloud=await syncScores(scoreSummaries(progress.scores));
      progress=reconcileBookProgress(progress,cloud,today,meta.total);save(progress);
      syncMessage='Progress synced';syncFailed=false;
    }catch(e){
      progress=reconcileBookProgress(progress,{},today,meta.total);save(progress);
      syncMessage='Saved on this device. Sync unavailable: '+e.message;syncFailed=true;
    }
    reviewUnit=0;unit=await get(progress.current);
  }

  function error(message){status.className='warning';status.textContent=message;}
  function repaint(){
    if(!root.isConnected)return;
    panel.replaceChildren();
    status.textContent='';status.className='warning';
    const file=el('input');file.type='file';file.accept='.json,application/json';file.id='book-grammar-file';file.className='visually-hidden';
    const upload=el('label',meta?'Replace book':'Import grammar book','book-grammar-import secondary');upload.htmlFor=file.id;
    file.onchange=async()=>{
      const picked=file.files?.[0];if(!picked)return;
      if(meta&&!window.confirm('Replace the private book on this device? Your completed progress will be kept.')){file.value='';return;}
      file.disabled=true;status.className='muted';status.textContent='Importing your 145-unit book. Please keep the app open…';
      try{
        if(picked.size>90*1024*1024)throw Error('The file is too large.');
        const pack=JSON.parse(await picked.text());validate(pack);await storePack(pack);
        const previous=progress;meta=await get(META);progress=readProgress(meta);if(previous)progress={...previous,id:meta.id};await sync();repaint();
      }catch(e){error('Could not import the book: '+e.message);file.disabled=false;file.value='';}
    };
    if(!meta){
      const start=card();start.append(el('h2','Add your grammar book'),el('p','You do this only once on this device. Then you read one unit each day and answer the exercises here.'),upload,file,status);
      upload.className='book-grammar-import primary';panel.append(start);
      return;
    }
    const viewed=reviewUnit||progress.current,review=!!reviewUnit&&reviewUnit!==progress.current;
    const completed=!review&&!!progress.completedDate,locked=completed;
    const scoreEntries=Object.values(progress.scores||{});
    const top=card('en-hero'),line=el('div','','en-hero-top'),words=el('div'),count=el('strong',String(scoreEntries.length),'en-count');
    count.append(el('span','/'+meta.total));words.append(el('h2','Unit '+viewed+(review?' · review':completed?' · done today':'')),el('p',scoreEntries.length+' of '+meta.total+' units completed'));
    line.append(words,count);top.append(line);
    const bar=el('progress');bar.max=meta.total;bar.value=scoreEntries.length;bar.setAttribute('aria-label','Grammar course progress');top.append(bar);
    if(scoreEntries.length){
      const past=el('label','Look back at a unit');
      const select=el('select');select.append(new Option('Today’s unit','0'));
      for(const [n,s] of Object.entries(progress.scores))select.append(new Option('Unit '+n+' — '+s.right+'/'+(s.right+s.wrong),n));
      select.value=String(reviewUnit);select.onchange=async()=>{reviewUnit=Number(select.value);try{unit=await get(reviewUnit||progress.current);repaint();}catch(e){error(e.message);}};
      past.append(select);top.append(past);
    }
    panel.append(top);
    const syncRow=el('div','','en-sync');const syncLabel=el('p',syncMessage||'Sync completed units and marks across devices',syncFailed?'warning':'muted');
    const syncButton=button('Sync progress');syncButton.onclick=async()=>{syncButton.disabled=true;syncLabel.textContent='Syncing…';try{await sync();repaint();}catch(e){error(e.message);syncButton.disabled=false;}};
    syncRow.append(syncLabel,syncButton);if(syncFailed)panel.append(syncRow);
    const explanation=el('details','','en-card en-form book-grammar-explanation');explanation.open=!completed&&!review;
    explanation.append(el('summary','1. Read the explanation'));
    explanation.append(pageImage(unit.explanation,'Unit '+viewed+' original explanation',meta.imageType));panel.append(explanation);
    const list=el('div','','book-grammar-exercises');panel.append(list);
    const intro=el('div','','en-steps');intro.append(el('h3',review||locked?'Your answers':'2. Do the exercises'));
    if(!review&&!locked)intro.append(el('p','Look at the picture and type the missing words next to the same number.'));
    list.append(intro);
    const savedScore=progress.scores?.[viewed];
    const draft=review||locked?(savedScore?.draft||{}):progress.draft||{};
    let marks=review||locked?restoreMarks(unit,savedScore):progress.marks;
    if((review||locked)&&savedScore&&!savedScore.draft)list.append(el('p','Completed on another device. Marks are synced; typed answers remain on the device where you wrote them.','muted'));
    const results=new Map(),fields=new Map(),items=new Map();
    const form=el('form','','book-grammar-form');list.append(form);
    for(const section of unit.exercises){
      const group=card('book-grammar-group');
      group.append(el('h4','Exercise '+section.id),pageImage(section.image,'Exercise '+section.id+' from the book',meta.imageType));
      for(const item of section.items){
        const id=section.id+':'+item.number;items.set(id,item);
        const row=el('div','','book-grammar-answer'),label=el('label'),input=el('textarea');label.append(el('span',item.number,'en-number'));
        input.rows=1;input.maxLength=500;input.required=true;input.value=draft[id]||'';input.disabled=review||locked||!!marks;input.autocomplete='off';input.spellcheck=false;
        input.setAttribute('aria-label','Exercise '+section.id+', question '+item.number);
        label.append(input);row.append(label);
        input.oninput=()=>{progress.draft[id]=input.value;tally();try{save(progress);}catch(e){error('Draft could not be saved: '+e.message);}};
        const result=el('div','','book-grammar-result');row.append(result);results.set(id,result);fields.set(id,input);group.append(row);
      }
      form.append(group);
    }
    const summary=el('section','','en-card en-pad book-grammar-summary');
    const markButton=el('button','Check my answers','primary');markButton.type='submit';
    const completeButton=button('Complete today’s unit','primary');
    const retryButton=button('Try again');
    function counters(){
      let right=0,wrong=0,pending=0;
      for(const id of items.keys()){if(marks?.[id]==='right')right++;else if(marks?.[id]==='wrong')wrong++;else pending++;}
      return {right,wrong,pending};
    }
    function showResults(){
      if(!marks){summary.replaceChildren();return;}
      const {right,wrong,pending}=counters(),graded=right+wrong;
      summary.replaceChildren(el('h3','Your results'),el('p',right+' correct · '+wrong+' incorrect'+(pending?' · '+pending+' need review':''),'book-grammar-score'),
        el('p',graded?Math.round(right/graded*100)+'% of marked answers correct':'Review the example answers to get your score.'));
      if(!review&&!locked&&pending)summary.append(el('p','For answers using your own ideas, compare with the example and choose Correct or Incorrect. You may also correct a valid alternative that the automatic checker did not recognise.','muted'));
      if(!review&&!locked){completeButton.disabled=pending>0;summary.append(completeButton,retryButton);}
      else if(!review&&locked)summary.append(el('p',viewed===meta.total?'All 145 units completed!':'Unit completed. Your next unit opens tomorrow.','muted'));
      for(const [id,item] of items){
        const r=results.get(id),m=marks[id]||'review';
        r.replaceChildren(el('strong',m==='right'?'✓ Correct':m==='wrong'?'✕ Incorrect':'Needs review',m==='right'?'grammar-right':m==='wrong'?'grammar-wrong':'muted'),
          el('p','Book key: '+item.answer));
        if(!review&&!locked){
          const correct=button('Correct'),incorrect=button('Incorrect');
          correct.disabled=m==='right';incorrect.disabled=m==='wrong';
          const actions=el('div','','book-grammar-review-buttons');actions.append(correct,incorrect);r.append(actions);
          for(const [btn,value] of [[correct,'right'],[incorrect,'wrong']])btn.onclick=()=>{marks[id]=value;progress.marks=marks;try{save(progress);showResults();}catch(e){error(e.message);}};
        }
      }
      for(const input of fields.values())input.disabled=true;
      markButton.hidden=answered.hidden=true;
    }
    const answered=el('p','','en-help');
    function tally(){answered.textContent=[...fields.values()].filter(field=>field.value.trim()).length+' of '+fields.size+' answered';}
    tally();const finish=el('div','','en-finish');finish.append(answered,markButton);form.append(finish);
    markButton.hidden=answered.hidden=!!marks||review||locked;
    panel.append(summary,status);
    form.onsubmit=e=>{
      e.preventDefault();if(locked||review||marks)return;
      const next={};for(const [id,item] of items)next[id]=gradeAnswer(fields.get(id).value,item);
      marks=next;progress.marks=next;try{save(progress);showResults();summary.scrollIntoView({block:'nearest'});}catch(err){error(err.message);}
    };
    completeButton.onclick=async()=>{
      if(locked||review||!marks)return;
      const {right,wrong,pending}=counters();if(pending)return;
      const next={...progress,completedDate:today,scores:{...progress.scores,[viewed]:{right,wrong,day:today,draft:{...progress.draft},marks:{...marks}}}};
      try{save(next);progress=next;completeButton.disabled=true;completeButton.textContent='Syncing…';await sync();repaint();}catch(err){error(err.message);}
    };
    retryButton.onclick=()=>{if(locked||review)return;progress.marks=null;try{save(progress);repaint();}catch(e){error(e.message);}};
    if(marks)showResults();
    else if(savedScore&&(review||locked)){
      const {right,wrong}=savedScore;summary.append(el('h3','Your results'),el('p',right+' correct · '+wrong+' incorrect','book-grammar-score'),el('p',Math.round(right/(right+wrong)*100)+'% correct'));if(locked)summary.append(el('p',viewed===meta.total?'All units completed!':'Unit completed. Your next unit opens tomorrow.','muted'));
    }
    const manage=el('details','','en-card en-form book-grammar-manage');manage.append(el('summary','Book and sync'),el('p',meta.title),el('p','The book and typed answers stay on this device. Completed units and marks sync to your Steady Days account.','muted'),upload,file);if(!syncFailed)manage.append(syncRow);
    const remove=button('Remove book');remove.onclick=async()=>{if(!window.confirm('Remove this book from this device? Synced completion records will remain in your account.'))return;try{await deletePack();localStorage.removeItem(PROGRESS);meta=progress=unit=null;repaint();}catch(e){error(e.message);}};
    manage.append(remove);panel.append(manage);
  }
  function pageImage(encoded,alt,mime){
    const wrap=el('div','','book-grammar-image');const image=el('img');image.alt=alt;image.loading='lazy';image.src='data:'+mime+';base64,'+encoded;
    const zoom=button('Zoom page');zoom.onclick=()=>{const on=wrap.classList.toggle('zoomed');zoom.textContent=on?'Fit page':'Zoom page';};
    wrap.append(zoom,image);return wrap;
  }
  try{meta=await get(META);if(meta){progress=readProgress(meta);await sync();if(!unit)throw Error('The book is incomplete. Import it again.');}repaint();}
  catch(e){error(e.message);}
}

export function grammarMistakeQueue(scores,state,today){
  const attempts=state?.day===today?state.attempts||{}:{};
  const all=[];let unavailable=0;
  for(const [unit,score] of Object.entries(scoreSummaries(scores))){
    if(!score.markCodes){unavailable+=score.wrong;continue;}
    for(let i=0;i<score.markCodes.length;i++)if(score.markCodes[i]==='W')all.push({unit:Number(unit),index:i,key:unit+':'+i,length:score.markCodes.length});
  }
  const mastered=all.filter(x=>state?.mastered?.[x.unit]?.[x.index]==='1').length;
  const pending=all.filter(x=>state?.mastered?.[x.unit]?.[x.index]!=='1');
  const done=Object.keys(attempts).length;
  return {total:all.length,mastered,pending:pending.length,unavailable,done,right:Object.values(attempts).filter(x=>x==='R').length,queue:pending.filter(x=>!Object.hasOwn(attempts,x.key)).slice(0,Math.max(0,10-done))};
}
export function recordGrammarMistake(state,today,key,mark,scores){
  if(!todayPattern.test(today)||!['R','W'].includes(mark)||!/^\d{1,3}:\d{1,3}$/.test(key))throw Error('Invalid review result.');
  if(state?.day>today)throw Error('Please refresh to the current date.');
  const [unit,index]=key.split(':').map(Number);
  if(scoreSummaries(scores)[unit]?.markCodes?.[index]!=='W')throw Error('This question is no longer available. Refresh your practice.');
  const attempts=state?.day===today?{...state.attempts}:{};
  const mastered={...state?.mastered};
  if(Object.hasOwn(attempts,key))return {day:today,attempts,mastered};
  if(Object.keys(attempts).length>=10||mastered[unit]?.[index]==='1')throw Error('Practice has changed on another device. Refresh your practice.');
  attempts[key]=mark;
  if(mark==='R'){
    const bits=(mastered[unit]||'').padEnd(index+1,'0');
    mastered[unit]=bits.slice(0,index)+'1'+bits.slice(index+1);
  }
  return {day:today,attempts,mastered};
}
export async function mountGrammarMistakes(root,today,initialScores,initialState,syncScores,saveResult){
  const el=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
  const button=(text,cls='secondary')=>{const n=el('button',text,cls);n.type='button';return n;};
  const panel=el('section','','book-grammar-panel');root.replaceChildren(panel);
  const card=(cls='')=>el('section','','en-card en-pad '+cls);
  panel.append(el('p','Loading your grammar mistakes…','muted'));
  let meta,scores=initialScores||{},state=initialState,syncError="";
  async function show(){
    if(!root.isConnected)return;
    const q=grammarMistakeQueue(scores,state,today);
    const goal=Math.max(1,q.done+q.queue.length),top=card('en-hero'),line=el('div','','en-hero-top'),words=el('div'),count=el('strong',String(q.done),'en-count');
    count.append(el('span','/'+goal));words.append(el('h2',q.queue.length?'Fix your mistakes':q.done?'Review finished!':'Nothing to fix now'),el('p',q.mastered+' fixed · '+q.pending+' left'));line.append(words,count);top.append(line);
    if(q.done||q.queue.length){
      const dots=el('div','','en-dots');dots.setAttribute('role','img');dots.setAttribute('aria-label',q.done+' of '+goal+' reviewed today');
      for(let i=0;i<goal;i++)dots.append(el('i','',i<q.done?'done':i===q.done?'now':''));
      top.append(dots);
    }
    panel.replaceChildren(top);
    if(syncError)panel.append(el('p','Could not sync progress: '+syncError,'warning'));
    if(q.unavailable)panel.append(el('p',q.unavailable+' older mistakes have no saved question-level marks and cannot be identified.','muted'));
    if(!meta){const need=card();need.append(el('p','To see the questions, first add your grammar book in Grammar Practice on this device.'));panel.append(need);return;}
    if(!q.queue.length){
      const rest=card();rest.append(el('h3',q.done?'Today’s review complete!':q.pending?'Review paused':'No mistakes to review'),el('p',q.pending?'Remaining mistakes return tomorrow.':q.total?'You have corrected every available mistake. New mistakes from Grammar Practice will appear here.':'Complete a Grammar Practice unit first. Questions marked incorrect will appear here.','muted'));panel.append(rest);return;
    }
    const ref=q.queue[0],loading=el('p','Opening exercise…','muted');panel.append(loading);
    let unit;
    try{unit=await get(ref.unit);}catch(e){loading.textContent='Could not load the exercise: '+e.message;return;}
    if(!root.isConnected)return;
    const items=unit?.exercises.flatMap(section=>section.items.map(item=>({section,item})))||[];
    if(items.length!==ref.length||!items[ref.index]){loading.textContent='The imported book does not match the saved marks. Reimport the original grammar book.';return;}
    loading.remove();
    const {section,item}=items[ref.index];
    const group=card('book-grammar-group');
    group.append(el('h3','Question '+item.number),el('p','Unit '+ref.unit+' · Exercise '+section.id+'. Find number '+item.number+' in the picture.','en-help'));
    const wrap=el('div','','book-grammar-image'),img=el('img'),zoom=button('Zoom page');
    img.src='data:'+meta.imageType+';base64,'+section.image;img.alt='Original exercise '+section.id;
    zoom.onclick=()=>{zoom.textContent=wrap.classList.toggle('zoomed')?'Fit page':'Zoom page';};
    wrap.append(zoom,img);group.append(wrap);
    const form=el('form','','book-grammar-form'),label=el('label','Your answer'),input=el('textarea');
    input.rows=2;input.maxLength=500;input.required=true;input.autocomplete='off';input.spellcheck=false;input.placeholder='Type your answer';label.append(input);
    const check=el('button','Check answer','primary');check.type='submit';
    const result=el('div','','book-grammar-result');result.setAttribute('aria-live','polite');
    form.append(label,check,result);group.append(form);panel.append(group);
    async function finish(mark){
      check.disabled=true;input.disabled=true;result.replaceChildren(el('p','Saving review…','muted'));
      try{
        const saved=await saveResult(today,ref.key,mark);
        state=saved;
        if(!root.isConnected)return;
        const recorded=state.attempts[ref.key];
        const right=recorded==='R';
        result.replaceChildren(el('strong',right?'✓ Correct!':'✕ Incorrect',right?'grammar-right':'grammar-wrong'),el('p','Correct answer: '+item.answer),el('p',right?'This question is now corrected.':'This question will return on another day.','muted'));
        const next=button('Continue','primary');next.onclick=()=>void show();result.append(next);
      }catch(e){result.replaceChildren(el('p','Review could not be saved: '+e.message,'warning'));const retry=button('Retry save');retry.onclick=()=>void finish(mark);result.append(retry);}
    }
    form.onsubmit=e=>{
      e.preventDefault();if(check.disabled||!input.value.trim())return;
      const mark=gradeAnswer(input.value,item);
      if(mark==='review'){
        check.disabled=true;input.disabled=true;
        const yes=button('Correct'),no=button('Incorrect');
        yes.onclick=()=>void finish('R');no.onclick=()=>void finish('W');
        result.replaceChildren(el('p','Compare your answer with the example: '+item.answer),yes,no);
      }else void finish(mark==='right'?'R':'W');
    };
  }
  try{
    meta=await get(META);
    if(meta){
      const local=scoreSummaries(readProgress(meta).scores);
      scores=mergeBookScores(local,scores);
      try{const synced=await syncScores(local);scores=mergeBookScores(local,synced.scores);state=synced.state;}catch(e){syncError=e.message;}
    }
    await show();
  }catch(e){panel.replaceChildren(el('p','Could not open grammar review: '+e.message,'warning'));}
}
