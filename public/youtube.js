// The two short lists below were used until 29 December 2026. From 30 December the
// picks come from videos.js: one new finance and one new engineering video every day of the year.
export const youtubeStart='2026-12-15';
const yearStart='2026-12-30';

const finance=[
  ['-htMRm5xTls','How money decisions affect your budget','Khan Academy','Connect your daily spending choices with the bigger picture of what you earn, spend, and save.'],
  ['Y6NkoD1xQqE','How much belongs in an emergency fund?','Million Stories Media','Think through which essential expenses your cash buffer would need to cover.'],
  ['nzIAe8WSSqE','Short-, medium-, and long-term financial goals','Khan Academy','Identify which of your goals need money soon and which can be planned over a longer period.'],
  ['k-RTEIaYvAg','Paying yourself first','Khan Academy','Learn how setting savings aside early fits into a monthly budget.'],
  ['CZehGcN4Stg','What is net worth?','Khan Academy','Learn how assets and liabilities come together in a personal balance sheet.'],
  ['6V2z_KtcfP0','Reading a credit card statement','Khan Academy','Identify the statement balance, due date, and minimum payment.'],
  ['XQm3v-15BHI','Monthly payment versus total cost','Khan Academy','Compare offers using their full cost as well as the monthly payment.'],
  ['PvEUj_mRfIo','Tips for getting out of debt','Two Cents','Compare ways to prioritize repayments and track progress.'],
  ['yahEP620480','What is inflation?','Khan Academy','Understand how rising prices affect purchasing power.'],
  ['CBJ3_A5SMsc','Saving and investing','Khan Academy','Learn the differences in risk, liquidity, and time horizon.'],
  ['FAF-rr7zlT0','Secured and unsecured credit','Khan Academy','Learn what collateral means and how it affects a borrowing agreement.'],
  ['Rm6UdfRs3gw','Introduction to compound interest','Khan Academy','Understand the maths behind balances that grow over multiple periods.'],
  ['KnxUcKoxn8o','Insurance basics','Khan Academy','Get an overview of the role insurance plays in household financial planning.'],
  ['htZjYFhfI9A','Calculating savings for financial independence','Khan Academy','See how savings targets can be expressed and checked with numbers.']
];

const engineering=[
  ['XpcCUtYzwy0','How centrifugal pumps work','The Engineering Mindset','Identify the impeller, casing, suction, and discharge on a resort water pump.'],
  ['tq_zlVtZeWc','Reverse osmosis system operation','Technical Training Professionals','Trace the feed, permeate, and reject streams through an RO plant.'],
  ['yEPe7RDtkgo','Variable frequency drives explained','The Engineering Mindset','Understand how a VFD changes motor speed in variable-flow systems.'],
  ['KCiv8IAUkh8','How air handling units work','The Engineering Mindset','Follow the airflow through the filters, coils, dampers, and fans.'],
  ['frnZsE2xKno','The activated sludge process','YouTube','Connect aeration and biological treatment to how the resort STP works.'],
  ['4oRT7PoXSS0','How three-phase electricity works','The Engineering Mindset','Build a clearer picture of the supply used by resort motors and pumps.'],
  ['U8iWNaDuUek','How to read a pump curve','The Engineering Mindset','Relate head and flow to the pump’s operating point.'],
  ['Uv3GfEQhtPE','The basic refrigeration cycle','The Engineering Mindset','Follow heat through the compressor, condenser, expansion device, and evaporator.'],
  ['6TFXO9caqIU','FilmTec reverse osmosis membranes','DuPont','Connect membrane selection to the performance of a desalination system.'],
  ['s4hN7gVb1BE','How a diesel generator works','YouTube','See how the diesel engine and alternator work together to supply power.'],
  ['j61CzVtPEbg','NPSH and pump cavitation explained','YouTube','Understand why suction conditions matter when troubleshooting pumps.'],
  ['0rzQhSXVq60','How chillers work','The Engineering Mindset','Review how chilled water carries heat between a building and its cooling equipment.'],
  ['59HBoIXzX_c','How three-phase induction motors work','The Engineering Mindset','Connect the rotating magnetic field to the equipment these motors drive.'],
  ['UzHJWNL2OtM','How cooling towers work','The Engineering Mindset','Understand how condenser water rejects heat through evaporation.']
];

const kinds=[
  ['finance','Finance','money',3],
  ['engineering','Engineering','chief',6],
  ['english','English','english',10]
];
// One small thing to do after the video, by topic. The two lines take turns.
const tasks={
  'Goals and money mind':['Write one money goal with a date.','Which money habit do you want to change first?'],
  'Budget and tracking':['Check today’s spending in your Money page.','Set one limit for this month.'],
  'Spend less':['Name one thing you will not buy this week.','Find one cost you can cut this month.'],
  'Saving and emergency fund':['How many months could you live on your savings?','Move a small amount to savings on payday.'],
  'Debt and loans':['Write what you owe, to whom, and until when.','What is the full cost, not only the monthly payment?'],
  'Halal money':['Write one question to ask a scholar you trust.','Is any part of your money mixed with riba?'],
  'Banks, prices and the world':['Which prices changed for you this year?','Explain this idea to a friend in two sentences.'],
  'Scams and safety':['Teach one warning sign to your family.','Check one message or offer you received this week.'],
  'House, car and insurance':['Write the full yearly cost, not only the price.','What would you ask before you sign?'],
  'Investing basics':['What could you lose? Write the risk first.','Learn the idea only. Do not rush to put money in.'],
  'Income and career':['Write one result from your work that has value.','Which skill could raise your income next?'],
  'Family and money':['Talk about one point with your family.','Agree on one money rule at home.'],
  'Money books':['Write the one idea you will use.','Which lesson fits your life now?'],
  'Numbers for a manager':['Use this idea on one real job at the resort.','Explain it to your team in simple words.'],
  'Pumps and pipes':['Find this part on a pump at your resort.','Which fault at work does this explain?'],
  'Water and desalination':['Compare it with your RO plant.','Which daily reading would show this problem?'],
  'Sewage treatment':['Find the same step in your STP.','What would you check first if the water looks bad?'],
  'Electrical basics':['Explain it to a colleague without notes.','Where do you see this in a panel at work?'],
  'Motors and controls':['Find one motor at work that uses this.','Draw the circuit from memory.'],
  'Power and generators':['Compare it with your resort’s generators.','Which reading would you write in the log?'],
  'Solar and energy saving':['Where could your resort save energy with this?','Write one simple saving idea.'],
  'Air conditioning basics':['Point to this part on a real AC unit.','Explain the cycle in four steps.'],
  'AC service and faults':['Which signs would you look for first?','Add one check to your AC service list.'],
  'Chillers and cold rooms':['Compare it with the cold rooms at your resort.','What normal temperature or pressure should you know?'],
  'Swimming pools':['Compare it with your pool room.','Which test result would worry you?'],
  'Fire and work safety':['Find this equipment at work and check its date.','Follow your resort’s own safety rules first.'],
  'Hot water, kitchen and laundry':['Find where your resort uses this.','What should be cleaned or checked every month?'],
  'Maintenance management':['Try this idea on one machine.','How would a Chief Engineer use this?'],
  'Drawings and automation':['Read one real drawing at work with this in mind.','Which symbol was new for you?'],
  'Buildings, sea and corrosion':['Look for this problem on your island.','Take a photo of one place to repair.'],
  'Easy conversations':['Listen again and repeat each line aloud.','Say the same conversation about your own day.'],
  'Speak with confidence':['Speak for one minute about this. Record yourself.','Use one idea from the video with a guest today.'],
  'Pronunciation':['Copy the speaker’s voice for two minutes.','Record 3 sentences and listen to them.'],
  'Useful phrases':['Write 2 phrases and say them aloud 5 times.','Use one new phrase in a message today.'],
  'Grammar in use':['Say 3 true sentences with this grammar.','Write 2 sentences about your work with it.'],
  'English at work':['Practise this with a colleague or alone, aloud.','Which sentence can you use at the resort tomorrow?'],
  'Listening':['Tell the main idea in 3 sentences, aloud.','Listen once without the text. Then check with it.'],
  'Stories and news':['Tell this story to someone in your own words.','Say what you think about it in 3 sentences.'],
  'Boats':['Ask the boat team how they do it.','What should be checked after every trip?']
};
let catalog=null, videoRedraw=null;
let videoView={page:'day',day:'',kind:'finance',topic:-1,query:''};
const videoDrafts={};
export function openVideos(){videoView={page:'day',day:'',kind:'finance',topic:-1,query:''};}
export function clearVideoDrafts(){for(const id of Object.keys(videoDrafts))delete videoDrafts[id];}
export function readVideos(text){
  const topics=[];
  for(const line of text.trim().split('\n')){
    if(line.startsWith('# ')){topics.push({name:line.slice(2),videos:[]});continue;}
    const [id,title,channel,length]=line.split('|'), topic=topics.at(-1);
    topic.videos.push({id,title,channel,length,topic:topic.name,task:tasks[topic.name]?.[topic.videos.length%2]||''});
  }
  // Mix the topics evenly through the year. Inside a topic the order stays easy to advanced.
  const order=topics.flatMap((topic,t)=>topic.videos.map((video,i)=>({video,t,at:(i+.5)/topic.videos.length}))).sort((a,b)=>a.at-b.at||a.t-b.t).map(item=>item.video);
  return {topics,order};
}
// The English program has stages (## lines). Lessons are numbered through all stages.
export function readProgram(text){
  const topics=new Map(), order=[];
  for(const block of text.trim().split(/^## /m).filter(part=>part.trim())){
    const cut=block.indexOf('\n'), stage=block.slice(0,cut).trim(), part=readVideos(block.slice(cut));
    for(const video of part.order){video.stage=stage;video.number=order.length+1;order.push(video);}
    for(const topic of part.topics)topics.set(topic.name,[...(topics.get(topic.name)||[]),...topic.videos]);
  }
  return {topics:[...topics].map(([name,videos])=>({name,videos})),order};
}
// English goes at the learner's own speed: a missed day never skips a lesson.
function englishPick(day,today,data,seen){
  const {order}=catalog.english, id=data.youtubeWatched?.[day]?.english;
  return id?order.find(video=>video.id===id):day===today?order.find(video=>!seen.has(video.id)):undefined;
}
export function youtubePicks(day,list=catalog){
  const old=day<yearStart, number=Math.max(0,Math.round((Date.parse(day)-Date.parse(old?youtubeStart:yearStart))/86400000))||0;
  return kinds.filter(([key])=>key!=='english').map(([key,category,icon,tone])=>{
    if(old){
      const [id,title,channel,description]=(key==='finance'?finance:engineering)[number%14];
      return {key,category,icon,tone,id,title,channel:channel==='YouTube'?'':channel,length:'',topic:category,task:description};
    }
    const order=list[key].order;return {key,category,icon,tone,...order[number%order.length]};
  });
}
// Marks a video on the workspace. A day and kind are given for the daily pick.
export function markVideo(data,id,today,complete,day,kind){
  const log=data.videoLog??={}, entry={...log[id]};
  delete entry.date;
  if(complete){if(day)((data.youtubeWatched??={})[day]??={})[kind]=id;else entry.date=today;}
  else for(const [key,record] of Object.entries(data.youtubeWatched||{})){
    for(const k of Object.keys(record))if(record[k]===id)delete record[k];
    if(!Object.keys(record).length)delete data.youtubeWatched[key];
  }
  if(entry.date||entry.note)log[id]=entry;else delete log[id];
}
export function noteVideo(data,id,text){
  const log=data.videoLog??={}, entry={...log[id]};
  if(text)entry.note=text;else delete entry.note;
  if(entry.date||entry.note)log[id]=entry;else delete log[id];
}

export function mountVideos(root,{today,data,save,esc,shift,format,toast}){
  const link=(video,cls)=>`<a href="https://www.youtube.com/watch?v=${esc(video.id)}" target="_blank" rel="noopener noreferrer" class="${cls}">Watch on YouTube</a>`;
  const badge=(icon,tone)=>`<span class="en-badge tone-${tone}" aria-hidden="true"><i class="icon-${icon}"></i></span>`;
  const seen=new Set([...Object.entries(data.videoLog||{}).filter(([,entry])=>entry.date).map(([id])=>id),...Object.values(data.youtubeWatched||{}).flatMap(record=>Object.values(record))]);
  const note=id=>data.videoLog?.[id]?.note||'';
  const by=video=>[video.channel,video.length&&video.length+' min'].filter(Boolean).join(' · ');
  const noteBox=video=>{
    const saved=note(video.id), draft=videoDrafts[video.id];
    if(draft!==undefined)return `<form class="vd-write" data-video-note="${esc(video.id)}"><label for="video-note-${esc(video.id)}">What I learned</label>
      <textarea id="video-note-${esc(video.id)}" rows="3" maxlength="500" placeholder="One or two sentences in English">${esc(draft)}</textarea>
      <p class="warning" role="alert"></p><div><button type="submit" class="primary">Save</button><button type="button" class="secondary" data-video-cancel>Cancel</button></div></form>`;
    return `<div class="vd-note">${saved?`<p>${esc(saved)}</p>`:''}<button type="button" data-video-open="${esc(video.id)}" aria-label="${saved?'Edit my note':'Write what I learned'}: ${esc(video.title)}"><span class="nav-icon icon-pencil" aria-hidden="true"></span>${saved?'Edit':'Write what I learned'}</button></div>`;
  };
  const mark=(video,extra='')=>{const done=seen.has(video.id);return `<button type="button" class="secondary vd-mark" data-video-mark="${esc(video.id)}" ${extra} aria-pressed="${done}" aria-label="Watched: ${esc(video.title)}">${done?'Watched ✓':'Mark watched'}</button>`;};
  const draw=(focus='')=>{
    if(!root.isConnected)return;
    const total=catalog?kinds.reduce((sum,[key])=>sum+catalog[key].order.length,0):0, notes=Object.entries(data.videoLog||{}).filter(([,entry])=>entry.note).length;
    const tabs=`<div class="en-switch vd-tabs" role="group" aria-label="Videos">${[['day','Today'],['all','All videos'],['notes','My notes · '+notes]].map(([id,name])=>`<button type="button" data-video-page="${id}" aria-pressed="${videoView.page===id}">${name}</button>`).join('')}</div>`;
    root.innerHTML=tabs+(!catalog?'<p class="muted">Opening your videos…</p>':videoView.page==='day'?drawDay():videoView.page==='all'?drawAll(total):drawNotes());
    if(catalog)bind();
    if(focus)root.querySelector(focus)?.focus({preventScroll:true});
  };
  function drawDay(){
    const day=videoView.day||today, english=englishPick(day,today,data,seen), [,name,icon,tone]=kinds[2], picks=[...(english?[{key:'english',category:name,icon,tone,...english}]:[]),...youtubePicks(day)], done=picks.filter(pick=>seen.has(pick.id)).length;
    return `<section class="en-card en-hero"><div class="en-hero-top"><div><h2>${day===today?'Today’s videos':'Videos for this day'}</h2><p><time datetime="${day}">${format(day)}</time></p></div>
        <strong class="en-count" aria-label="${done} of ${picks.length} watched">${done}<span>/${picks.length}</span></strong></div>
      <div class="vd-nav" role="group" aria-label="Browse days"><button type="button" class="secondary" data-video-day="${shift(day,-1)}" ${day<=youtubeStart?'disabled':''}>‹ Previous</button>
        <button type="button" class="secondary" data-video-day="${today}" ${day===today?'disabled':''}>Today</button><button type="button" class="secondary" data-video-day="${shift(day,1)}" ${day>=today?'disabled':''}>Next ›</button></div></section>
      ${picks.map(pick=>`<article class="en-card en-pad vd-card" aria-labelledby="video-${pick.key}"><header>${badge(pick.icon,pick.tone)}<div><strong>${pick.category}</strong>${pick.topic===pick.category?'':`<small>${esc(pick.topic)}</small>`}</div>${pick.number?`<span class="en-pill">Lesson ${pick.number} of ${catalog.english.order.length}</span>`:''}</header>
        <div><h2 id="video-${pick.key}">${esc(pick.title)}</h2>${by(pick)?`<p class="muted">${esc(by(pick))}</p>`:''}</div>
        ${pick.task?`<p class="vd-task"><strong>${day<yearStart?'About':'After the video'}</strong>${esc(pick.task)}</p>`:''}
        ${pick.stage?`<progress max="${catalog.english.order.length}" value="${catalog.english.order.filter(video=>seen.has(video.id)).length}" aria-label="English lessons finished"></progress><p class="muted">${esc(pick.stage)}</p>`:''}
        <div class="vd-actions">${link(pick,'primary')}${mark(pick,`data-day="${day}" data-kind="${pick.key}"`)}</div>${noteBox(pick)}</article>`).join('')}`;
  }
  const row=video=>`<details class="en-card en-form vd-row"><summary><span><strong>${esc(video.title)}</strong><small>${esc(by(video))}</small></span>${seen.has(video.id)?'<span class="vd-ok" role="img" aria-label="Watched">✓</span>':''}</summary>
      <div class="vd-actions">${link(video,'primary')}${mark(video)}</div>${noteBox(video)}</details>`;
  function drawAll(total){
    const {topics}=catalog[videoView.kind], known=kinds.reduce((sum,[key])=>sum+catalog[key].order.filter(video=>seen.has(video.id)).length,0), topic=topics[videoView.topic];
    const head=`<section class="en-card en-hero"><div class="en-hero-top"><div><h2>All videos</h2><p>Watch any video, any time</p></div><strong class="en-count" aria-label="${known} of ${total} watched">${known}<span>/${total}</span></strong></div><progress max="${total}" value="${known}" aria-label="Videos watched"></progress></section>
      <div class="en-switch vd-tabs" role="group" aria-label="Subject">${kinds.map(([key,name])=>`<button type="button" data-video-kind="${key}" aria-pressed="${videoView.kind===key}">${name}</button>`).join('')}</div>`;
    if(topic)return head+`<button type="button" class="secondary vd-back" data-video-topic="-1">‹ All topics</button><h2 class="vd-title" tabindex="-1">${esc(topic.name)}</h2><div class="en-list">${topic.videos.map(row).join('')}</div>`;
    return head+`<input type="search" id="video-search" placeholder="Find a video" aria-label="Find a video" value="${esc(videoView.query)}"><div id="video-results">${results()}</div>`;
  }
  function results(){
    const {topics}=catalog[videoView.kind], wanted=videoView.query.trim().toLowerCase();
    if(wanted){const found=topics.flatMap(topic=>topic.videos).filter(video=>(video.title+' '+video.topic+' '+video.channel).toLowerCase().includes(wanted));return found.length?`<div class="en-list">${found.slice(0,60).map(row).join('')}</div>`:'<p class="en-card en-empty">No video found.</p>';}
    return `<div class="en-card">${topics.map((topic,i)=>{const done=topic.videos.filter(video=>seen.has(video.id)).length;return `<button type="button" class="en-row vd-topic" data-video-topic="${i}"><span><strong>${esc(topic.name)}</strong><small>${done} of ${topic.videos.length} watched</small></span><span class="en-arrow" aria-hidden="true">›</span></button>`;}).join('')}</div>`;
  }
  function drawNotes(){
    const all=new Map([...kinds.flatMap(([key])=>catalog[key].order),...[...finance,...engineering].map(([id,title,channel])=>({id,title,channel:channel==='YouTube'?'':channel,length:''}))].map(video=>[video.id,video]));
    const list=Object.keys(data.videoLog||{}).filter(id=>note(id)&&all.has(id)).map(id=>all.get(id)).reverse();
    return list.length?`<div class="en-list">${list.map(video=>`<article class="en-card en-pad vd-card"><div><h3>${esc(video.title)}</h3><p class="muted">${esc(by(video))}</p></div>${noteBox(video)}</article>`).join('')}</div>`:'<p class="en-card en-empty">Write one thing you learn from each video. Your notes will be here.</p>';
  }
  const openRow=id=>root.querySelector(`[data-video-mark="${id}"]`)?.closest('details')?.setAttribute('open','');
  // Saving redraws the page, so an open row is opened again and gets the focus back.
  const after=(id,selector)=>{const place=document.getElementById('videos-root');if(!place)return;const target=place.querySelector(selector), fold=target?.closest('details');if(fold)fold.open=true;target?.focus({preventScroll:true});};
  function bind(){
    const go=(next,focus)=>{videoView={...videoView,...next};draw(focus);};
    for(const node of root.querySelectorAll('[data-video-page]'))node.onclick=()=>go({page:node.dataset.videoPage,topic:-1},`[data-video-page="${node.dataset.videoPage}"]`);
    for(const node of root.querySelectorAll('[data-video-day]'))node.onclick=()=>{const day=node.dataset.videoDay;if(day<youtubeStart||day>today)return;go({day:day===today?'':day},'.vd-nav button:not(:disabled)');};
    for(const node of root.querySelectorAll('[data-video-kind]'))node.onclick=()=>go({kind:node.dataset.videoKind,topic:-1},`[data-video-kind="${node.dataset.videoKind}"]`);
    const search=root.querySelector('#video-search');
    if(search)search.oninput=()=>{videoView.query=search.value;root.querySelector('#video-results').innerHTML=results();bindRows();};
    bindRows();
  }
  function bindRows(){
    for(const node of root.querySelectorAll('[data-video-topic]'))node.onclick=()=>{videoView.topic=Number(node.dataset.videoTopic);draw('.vd-title');window.scrollTo(0,0);};
    for(const node of root.querySelectorAll('[data-video-mark]'))node.onclick=async()=>{
      const id=node.dataset.videoMark, complete=!seen.has(id);node.disabled=true;
      try{await save(next=>markVideo(next,id,today,complete,node.dataset.day,node.dataset.kind));after(id,`[data-video-mark="${id}"]`);}
      catch(error){node.disabled=false;toast('Not saved: '+error.message);}
    };
    for(const node of root.querySelectorAll('[data-video-open]'))node.onclick=()=>{const id=node.dataset.videoOpen;videoDrafts[id]=note(id);draw();openRow(id);after(id,`#video-note-${CSS.escape(id)}`);};
    for(const form of root.querySelectorAll('[data-video-note]')){
      const id=form.dataset.videoNote, field=form.querySelector('textarea'), warning=form.querySelector('.warning'), submit=form.querySelector('[type=submit]');
      field.oninput=()=>{videoDrafts[id]=field.value;};
      form.querySelector('[data-video-cancel]').onclick=()=>{delete videoDrafts[id];draw();after(id,`[data-video-open="${id}"]`);};
      form.onsubmit=async event=>{
        event.preventDefault();if(submit.disabled)return;submit.disabled=true;warning.textContent='';
        const text=field.value.trim();delete videoDrafts[id];
        try{await save(next=>noteVideo(next,id,text));after(id,`[data-video-open="${id}"]`);toast(text?'Note saved.':'Note removed.');}
        catch(error){videoDrafts[id]=text;submit.disabled=false;warning.textContent='Not saved: '+error.message;}
      };
    }
  }
  videoRedraw=draw;draw();
  if(!catalog)Promise.all([import('./videos.js?v=20261229-videos'),import('./english-videos.js?v=20261229-english')]).then(([module,program])=>{catalog={finance:readVideos(module.financeText),engineering:readVideos(module.engineeringText),english:readProgram(program.englishText)};videoRedraw?.();},()=>{if(root.isConnected)root.innerHTML='<p class="warning">The videos could not be opened. Check your internet and open this page again.</p>';});
}
