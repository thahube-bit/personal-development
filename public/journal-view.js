// The Journal as a book: a cover, contents, one page (or more) for each entry, and a blank page to write on.
const prompts=['What small moment today are you thankful for?','What went well today?','What would you do differently tomorrow?',
  'Who made your day a little better?','What did you learn today?','What is one thing you are proud of today?','What is on your mind tonight?'];
const format=options=>{const f=new Intl.DateTimeFormat('en-GB',{...options,timeZone:'UTC'});return day=>f.format(new Date(day));};
const weekday=format({weekday:'long'}), weekdayShort=format({weekday:'short'}), full=format({day:'numeric',month:'long',year:'numeric'}), monthYear=format({month:'long',year:'numeric'});
const LINE=32;
let place=null, draft='', question=0, search='', openMonths=null, stop=null;

export function mountJournal(root,ctx,entering){
  const {esc,today,edit,name}=ctx, entries=ctx.entries.map((entry,i)=>({entry,i})).sort((a,b)=>a.entry.date.localeCompare(b.entry.date)||a.i-b.i).map(({entry})=>entry);
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches, wroteToday=entries.filter(e=>e.date===today).at(-1);
  stop?.();
  const ends=new AbortController(), signal=ends.signal;stop=()=>ends.abort();
  root.innerHTML=`<div class="jb-book" role="region" aria-roledescription="book" aria-label="My journal" tabindex="-1"><div class="jb-stage"></div><i class="jb-ribbon" aria-hidden="true"></i></div>
    <nav class="jb-bar" aria-label="Turn the pages"><button type="button" data-book="prev" aria-label="Page before"><span class="nav-icon icon-h-left" aria-hidden="true"></span></button>
      <button type="button" data-book="contents">Contents</button><button type="button" data-book="today">Today</button>
      <button type="button" data-book="next" aria-label="Next page"><span class="nav-icon icon-h-left" aria-hidden="true"></span></button></nav><p class="visually-hidden" role="status"></p>`;
  const book=root.querySelector('.jb-book'), stage=root.querySelector('.jb-stage'), bar=root.querySelector('.jb-bar'), status=root.querySelector('[role=status]');

  /* The book fills the space between the heading and the tab bar. */
  const fit=()=>{
    const tabs=document.getElementById('tabbar'), low=tabs&&getComputedStyle(tabs).display!=='none'?tabs.offsetHeight:0;
    const space=innerHeight-(book.getBoundingClientRect().top+scrollY)-bar.offsetHeight-(low?low+30:84);
    book.style.setProperty('--book',Math.round(Math.max(370,Math.min(780,space)))+'px');
  };
  const head=(date,note,action='')=>`<header class="jb-head"><div><small>${note}</small><h2>${full(date)}</h2></div>${action}</header>`;

  /* Long writing continues on the next page, always cut between words. */
  let pages=[];
  function layout(){
    fit();
    const probe=document.createElement('article');probe.className='jb-page jb-probe';probe.setAttribute('aria-hidden','true');stage.append(probe);
    const cut=(entry,text,first)=>{
      probe.innerHTML=head(entry.date,'x')+'<p class="jb-text"></p><footer class="jb-foot">1</footer>';probe.classList.toggle('more',!first);
      const box=probe.querySelector('.jb-text'), room=Math.floor(box.clientHeight/LINE)*LINE, fits=length=>{box.textContent=text.slice(0,length);return box.scrollHeight<=Math.max(room,box.clientHeight);};
      if(fits(text.length))return text.length;
      let low=1, high=text.length;
      while(low<high){const middle=Math.ceil((low+high)/2);if(fits(middle))low=middle;else high=middle-1;}
      const space=text.slice(0,low+1).search(/\s\S*$/);
      return space>0?space:low;
    };
    pages=[{kind:'cover',key:'cover'},{kind:'contents',key:'contents'}];
    let number=0;
    for(const entry of entries){
      let rest=entry.note, part=0;
      do{const length=cut(entry,rest,!part);pages.push({kind:'entry',key:entry.id+':'+part,entry,part,text:rest.slice(0,length),number:++number});rest=rest.slice(length).replace(/^[ \t]*\n?/,'');part++;}while(rest.trim());
    }
    pages.push({kind:'write',key:'write',number:number+1});
    probe.remove();
  }
  const numberOf=id=>pages.find(page=>page.entry?.id===id)?.number;
  const at=()=>{
    const exact=pages.findIndex(page=>page.key===place);if(exact>=0)return exact;
    const same=pages.findLastIndex(page=>page.entry&&page.entry.id===String(place).replace(/:\d+$/,''));return same>=0?same:pages.length-1;
  };

  const list=()=>{
    const words=search.trim().toLowerCase(), found=entries.filter(e=>!words||e.note.toLowerCase().includes(words)||full(e.date).toLowerCase().includes(words)).reverse(), months=Map.groupBy?Map.groupBy(found,e=>e.date.slice(0,7)):found.reduce((map,e)=>map.set(e.date.slice(0,7),[...(map.get(e.date.slice(0,7))||[]),e]),new Map());
    openMonths??=new Set([...months.keys()].slice(0,1));
    return [...months].map(([month,items])=>`<details data-month="${month}"${words||openMonths.has(month)?' open':''}><summary>${monthYear(month+'-01')}<small>${items.length}</small></summary>${items.map(e=>`<button type="button" data-book="entry:${esc(e.id)}"><b>${Number(e.date.slice(8))}</b><small>${weekdayShort(e.date)}</small><span>${esc(e.note.slice(0,90))}</span><em>${numberOf(e.id)}</em></button>`).join('')}</details>`).join('')
      ||`<p class="jb-none">${entries.length?'No page has these words.':'Your pages will be listed here.'}</p>`;
  };
  const draw={
    cover:()=>{const years=[...new Set([...entries.map(e=>e.date.slice(0,4)),today.slice(0,4)])].sort(), days=new Set(entries.map(e=>e.date)).size;
      return `<article class="jb-page jb-cover"><button type="button" data-book="today" aria-label="Open my journal"><span class="jb-frame"><small>${years.length>1?years[0]+' – '+years.at(-1):years[0]}</small><strong>My Journal</strong><i></i>${name?`<b>${esc(name)}</b>`:''}<small>${days} ${days===1?'day':'days'} written</small></span><span class="jb-open">Tap to open</span></button></article>`;},
    contents:()=>`<article class="jb-page jb-contents"><header class="jb-head"><div><small>${entries.filter(e=>e.date.slice(0,7)===today.slice(0,7)).length} this month</small><h2>Contents</h2></div></header>
      ${entries.length>4?`<input type="search" data-search value="${esc(search)}" placeholder="Find a word or a date" aria-label="Find in my journal">`:''}<div class="jb-list">${list()}</div></article>`,
    entry:page=>`<article class="jb-page${page.part?' more':''}">${head(page.entry.date,page.part?'continued':weekday(page.entry.date),page.part?'':edit('journal',page.entry.id))}<p class="jb-text">${esc(page.text)}</p><footer class="jb-foot">${page.number}</footer></article>`,
    write:page=>`<article class="jb-page jb-write">${head(today,wroteToday?'Write more today':'Today, '+weekday(today))}
      <form><p class="jb-prompt" id="jb-prompt"><span>${prompts[(Math.floor(Date.parse(today)/86400000)+question)%prompts.length]}</span><button type="button" data-book="question">Other question</button></p>
      <textarea name="note" maxlength="10000" required aria-label="My journal for today" aria-describedby="jb-prompt" placeholder="Start writing…">${esc(draft)}</textarea><p class="jb-error" role="alert"></p><button class="primary">Save this page</button></form><footer class="jb-foot">${page.number}</footer></article>`
  };
  const html=page=>draw[page.kind](page);
  function show(){
    const i=at(), page=pages[i];place=page.key;
    stage.innerHTML=html(page);
    book.dataset.kind=page.kind;book.style.setProperty('--read',pages.length>1?i/(pages.length-1):1);
    bar.querySelector('[data-book=prev]').disabled=!i;bar.querySelector('[data-book=next]').disabled=i===pages.length-1;
    for(const [key,on] of [['contents',page.kind==='contents'],['today',page.kind==='write'||page.entry?.date===today]])bar.querySelector(`[data-book=${key}]`).setAttribute('aria-pressed',on);
  }
  const say=()=>{const page=pages[at()];status.textContent=page.kind==='entry'?`Page ${page.number}, ${full(page.entry.date)}`:{cover:'Cover',contents:'Contents',write:'Blank page for today'}[page.kind];};

  /* Turning: a leaf swings on the spine. p=0 lies flat on the right, p=1 is turned over. */
  let leaf=null, moving=0;
  function lift(target){
    const now=at(), forward=target>now;
    stage.innerHTML=html(pages[forward?target:now])+`<div class="jb-leaf">${html(pages[forward?now:target])}<i class="jb-back"></i><i class="jb-shade"></i></div>`;
    stage.querySelectorAll('button,input,textarea').forEach(node=>{node.tabIndex=-1;});
    leaf={node:stage.querySelector('.jb-leaf'),target,forward,p:forward?0:1};bend(leaf.p);
  }
  function bend(p){leaf.p=p;leaf.node.style.transform=`rotateY(${-180*p}deg)`;leaf.node.style.opacity=p>.7?(1-p)/.3:1;leaf.node.querySelector('.jb-shade').style.opacity=Math.sin(Math.PI*p)*.4;}
  function settle(done){
    const from=leaf.p, to=done===leaf.forward?1:0, time=Math.max(160,620*Math.abs(to-from)), start=performance.now();
    const end=()=>{moving=0;if(done)place=pages[leaf.target].key;leaf=null;show();if(done)say();};
    const step=now=>{if(signal.aborted){moving=0;return;}const t=Math.min(1,Math.max(0,(now-start)/time));bend(from+(to-from)*(t<.5?2*t*t:1-(2-2*t)**2/2));if(t<1)moving=requestAnimationFrame(step);else end();};
    moving=requestAnimationFrame(step);
  }
  function go(target){
    if(moving||leaf||target<0||target>=pages.length||target===at())return;
    if(still){place=pages[target].key;show();say();return;}
    lift(target);settle(true);
  }
  const todayAt=()=>{const i=wroteToday?pages.findIndex(page=>page.entry?.id===wroteToday.id):-1;return i<0?pages.length-1:i;};

  root.onclick=event=>{
    const node=event.target.closest('[data-book]');if(!node)return;
    const [action,id]=node.dataset.book.split(/:(.*)/s);
    if(action==='prev')go(at()-1);
    if(action==='next')go(at()+1);
    if(action==='contents')go(1);
    if(action==='today')go(pages[at()].entry?.id===wroteToday?.id&&wroteToday?pages.length-1:todayAt());
    if(action==='entry')go(pages.findIndex(page=>page.entry?.id===id));
    if(action==='question'){question++;stage.querySelector('#jb-prompt span').textContent=prompts[(Math.floor(Date.parse(today)/86400000)+question)%prompts.length];}
  };
  root.oninput=event=>{
    if(event.target.name==='note')draft=event.target.value;
    if(event.target.matches('[data-search]')){search=event.target.value;stage.querySelector('.jb-list').innerHTML=list();}
  };
  stage.addEventListener('toggle',event=>{const month=event.target.dataset?.month;if(month&&!search.trim())openMonths[event.target.open?'add':'delete'](month);},{capture:true,signal});
  root.onsubmit=async event=>{
    event.preventDefault();
    const form=event.target, note=form.note.value.trim(), submit=form.querySelector('.primary');
    if(!note)return;
    submit.disabled=true;
    const kept=draft, id=crypto.randomUUID();draft='';place=id+':0';
    try{await ctx.save({id,date:today,note});}
    catch(error){draft=kept;place='write';if(form.isConnected){form.querySelector('.jb-error').textContent=error.message;submit.disabled=false;}}
  };
  root.onkeydown=event=>{if(event.target.matches('input,textarea')||event.altKey||event.ctrlKey||event.metaKey)return;if(event.key==='ArrowLeft')go(at()-1);if(event.key==='ArrowRight')go(at()+1);};

  /* The page follows the finger. */
  let touch=null;
  stage.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse'||!event.isPrimary||moving||leaf||document.activeElement?.matches('.jb-write textarea,.jb-contents input'))return;touch={x:event.clientX,y:event.clientY,id:event.pointerId,last:event.clientX,speed:0};},{signal});
  addEventListener('pointermove',event=>{
    if(!touch||event.pointerId!==touch.id)return;
    const dx=event.clientX-touch.x, width=stage.clientWidth;
    if(!leaf){
      if(Math.abs(dx)<12||Math.abs(dx)<Math.abs(event.clientY-touch.y)*1.3)return;
      const target=at()+(dx<0?1:-1);if(target<0||target>=pages.length||still){if(still)go(target);touch=null;return;}
      lift(target);
    }
    touch.speed=event.clientX-touch.last;touch.last=event.clientX;
    const part=Math.min(1,Math.max(0,(leaf.forward?-dx:dx)/width*1.1));bend(leaf.forward?part:1-part);
  },{signal});
  const drop=event=>{
    if(!touch||event.pointerId!==touch.id)return;
    const {speed}=touch;touch=null;if(!leaf||moving)return;
    const part=leaf.forward?leaf.p:1-leaf.p;settle(event.type==='pointerup'&&(part>.33||(leaf.forward?-speed:speed)>5));
  };
  addEventListener('pointerup',drop,{signal});addEventListener('pointercancel',drop,{signal});
  let width=innerWidth;
  addEventListener('resize',()=>{if(!root.isConnected){ends.abort();return;}if(innerWidth===width||leaf)return;width=innerWidth;layout();show();},{signal});

  layout();
  if(entering){search='';const goal=todayAt();place=still?pages[goal].key:'cover';show();if(!still)setTimeout(()=>{if(!signal.aborted&&place==='cover')go(goal);},450);}
  else show();
}
