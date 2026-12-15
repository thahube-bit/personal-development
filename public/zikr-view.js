
import { initialZikr, applyZikrBatch, maxZikrCounters, maxZikrCount, zikrEntry, zikrRounds, zikrRoundProgress, zikrSummary, zikrPeriod, zikrDayOffset, zikrMonthOffset } from './zikr.js?v=15a2ef9c70f8';

const number = new Intl.NumberFormat('en-GB');
const format = n => number.format(n);
const weekday = new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'});
const shortMonth = new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'});
const monthName = new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
const fullDate = new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'});
const date = day => new Date(day);
const dateLabel = day => fullDate.format(date(day));
const clock = seconds => {
  const parts=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60];
  return (parts[0]?parts:parts.slice(1)).map(n=>String(n).padStart(2,'0')).join(':');
};
const button = (label,action,attributes='') => `<button type="button" data-zikr="${action}" ${attributes}>${label}</button>`;
const segment = (options,value,action,label) => `<div class="segmented zikr-tabs${action==='page'?' module-tabs':''}" role="group" aria-label="${label}">
  ${options.map(([id,title])=>button(action==='page'?`<span class="nav-icon icon-${id==='count'?'zikr':id==='phrases'?'book':'zikr-history'}" aria-hidden="true"></span><span>${title}</span>`:title,action+':'+id,`aria-pressed="${value===id}"`)).join('')}
</div>`;
const metric = (heading,value) => `<div><span>${heading}</span><strong>${value}</strong></div>`;

export function createZikrView({getWorkspace,saveWorkspace,canSave,getDay,getToday,openWorkspace,escape:esc}){
  let root, selected='', page='count', range='week', history='period';
  let month='', chosenDay='', showArchived=false, query='';
  let pending=[], batches=[], wait, writing=false, error='', generation=0;
  let timer, audio;
  const hasPending=()=>!!(pending.length||batches.length);
  const el=id=>root?.querySelector('#'+id);

  function preview(){
    const state=structuredClone(getWorkspace()?.zikr??initialZikr());
    const draft={zikr:state};
    try{
      for(const batch of batches)applyZikrBatch(draft,batch);
      if(pending.length)applyZikrBatch(draft,{id:'draft',events:pending});
    }catch{
      // The save reports conflicts, such as two devices archiving the final counters.
    }
    return state;
  }

  function getActive(state){
    selected ||= state.lastActive;
    const current=state.counters.find(c=>c.id===selected);
    if(current&&(!current.archived||page==='history'))return current;
    const first=state.counters.find(c=>!c.archived);
    selected=first.id;
    return first;
  }

  function showSave(){
    if(!root?.isConnected)return;
    el('zikr-status').textContent=error||(hasPending()?'Saving progress…':'');
    el('zikr-retry').hidden=!error;
  }

  function schedule(){
    clearTimeout(wait);
    if(!writing&&!error)wait=setTimeout(flush,350);
  }

  function add(event){
    pending.push(event);
    showSave();
    schedule();
  }

  async function flush(){
    clearTimeout(wait);
    if(writing||!getWorkspace()||!hasPending())return;
    if(!canSave()){schedule();return;}
    const epoch=generation;
    error='';
    if(!batches.length){
      batches.push({id:crypto.randomUUID(),events:pending});
      pending=[];
    }
    writing=true;
    showSave();
    try{
      await saveWorkspace(batches[0]);
      if(epoch===generation)batches.shift();
    }catch(err){
      if(epoch===generation)error=err.message||'Could not save. Try again when you are online.';
    }finally{
      writing=false;
      if(epoch===generation)showSave();
      if(hasPending())schedule();
    }
  }

  function signal(preferences,round){
    if(preferences.vibration)navigator.vibrate?.(round?[35,40,55]:12);
    if(!preferences.sound||!window.AudioContext)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')void audio.resume().catch(()=>{});
      const beep=(frequency,offset,length)=>{
        const tone=audio.createOscillator(), gain=audio.createGain();
        const start=audio.currentTime+offset;
        tone.frequency.value=frequency;
        gain.gain.setValueAtTime(.06,start);
        gain.gain.exponentialRampToValueAtTime(.0001,start+length);
        tone.connect(gain).connect(audio.destination);
        tone.start(start);
        tone.stop(start+length);
      };
      beep(round?640:440,0,round ? .12 : .05);
      if(round)beep(880,.13,.17);
    }catch{
      // Counting remains available on devices without audio support.
    }
  }

  function timerTick(stop=false){
    const now=Date.now();
    let state;
    if(timer){
      state=preview();
      const counter=state.counters.find(c=>c.id===timer.id);
      const reached=!counter||counter.archived||zikrEntry(state,counter,timer.day).count>=counter.goal;
      const rollover=getToday()!==timer.day;
      const end=rollover?Math.min(now,Date.parse(zikrDayOffset(timer.day,1))-5*3600000):now;
      const elapsed=Math.max(0,Math.floor((end-timer.since)/1000));
      if(elapsed&&(stop||reached||rollover||elapsed>=10)){
        add({type:'time',id:timer.id,day:timer.day,seconds:elapsed});
        timer.since+=elapsed*1000;
        state=undefined;
      }
      if(stop||reached||rollover)timer=null;
    }
    if(!root?.isConnected||page!=='count')return;
    const display=el('zikr-timer');
    if(!display)return;
    state??=hasPending()?preview():getWorkspace()?.zikr??initialZikr();
    const c=getActive(state);
    const saved=Object.values(state.days[c.id]??{}).reduce((total,entry)=>total+entry.seconds,0);
    const running=timer?.id===c.id;
    const reached=zikrEntry(state,c,getDay()).count>=c.goal;
    display.textContent=clock(saved+(running?Math.max(0,Math.floor((now-timer.since)/1000)):0));
    const control=el('zikr-timer-button');
    control.disabled=reached&&!running;
    control.textContent=running?'Pause timer':reached?'Goal reached':saved?'Resume timer':'Start timer';
  }

  function pause(){
    timerTick(true);
    if(!error)void flush();
  }

  function clear(){
    generation++;
    clearTimeout(wait);
    root=undefined;
    selected='';
    page='count';
    range='week';
    history='period';
    month=chosenDay=query=error='';
    showArchived=false;
    pending=[];
    batches=[];
    timer=null;
  }

  function practicePhrases(state){
    const order=['subhanallah','alhamdulillah','allahu-akbar','astaghfirullah'];
    const active=state.counters.filter(c=>!c.archived);
    return [...order.map(id=>active.find(c=>c.id===id)).filter(Boolean),...active.filter(c=>!order.includes(c.id))];
  }

  function roundCount(entry){
    return zikrRoundProgress(entry)||((entry.count>entry.offset)?entry.size:0);
  }

  function countPanel(state,c){
    const phrases=practicePhrases(state);
    return `<section class="zikr-hero" aria-labelledby="zikr-phrase">
      <div class="zikr-hero-tools">
        <h1 class="visually-hidden">Zikr counter</h1>
        ${button('<span class="nav-icon icon-menu" aria-hidden="true"></span> Zikr menu','menu','class="zikr-quiet zikr-menu-button" aria-haspopup="dialog"')}
        <div class="zikr-today"><strong id="zikr-today-total"></strong><span>today</span></div>
      </div>
      <div class="zikr-phrase">
        ${phraseText(c,'zikr-phrase')}
        ${button('↗','read','class="zikr-read" aria-label="Read full phrase"')}
      </div>
      <div class="zikr-stage">
        <div class="zikr-ring" id="zikr-ring">
          <button type="button" class="zikr-tap" data-zikr="tap" aria-label="Add one zikr" aria-describedby="zikr-count zikr-round-label">
            <strong id="zikr-count"></strong>
            <span>Tap to count</span>
          </button>
        </div>
        <p class="zikr-round-label" id="zikr-round-label"></p>
      </div>
      <p class="visually-hidden" id="zikr-milestone" role="status"></p>
      <div class="zikr-practice-actions">
        ${button('Undo tap','undo','class="zikr-quiet" id="zikr-undo"')}
        ${button('Reset round','round','class="zikr-quiet" id="zikr-round"')}
        ${button('Next zikr','next',`class="zikr-next" ${phrases.length<2?'disabled':''}`)}
      </div>
      <div class="zikr-counter-footer">
        <div class="zikr-goal">
          <div><span>Daily goal</span><strong id="zikr-goal-number"></strong></div>
          <progress id="zikr-goal" max="${c.goal}" value="0" aria-label="Daily goal"></progress>
        </div>
        <section class="zikr-session" aria-label="Total practice time for this phrase">
          <div><span>Total time</span><strong id="zikr-timer">00:00</strong></div>
          ${button('Start timer','timer','class="zikr-quiet" id="zikr-timer-button"')}
        </section>
      </div>
    </section>`;
  }

  function showCounterMenu(state,c){
    const dialog=el('zikr-dialog');
    dialog.innerHTML=`<header><h2 id="zikr-form-title">Zikr menu</h2>${button('×','close','class="secondary" aria-label="Close"')}</header>
      <label>Active phrase <select id="zikr-select">
        ${practicePhrases(state).map(phrase=>`<option value="${esc(phrase.id)}" ${phrase.id===c.id?'selected':''}>${esc(phrase.title)}</option>`).join('')}
      </select></label>
      <div class="zikr-menu-actions">
        ${button('Edit phrase','edit:'+c.id,'class="secondary"')}
        ${button('Phrases','page:phrases','class="secondary"')}
        ${button('History','page:history','class="secondary"')}
        ${button('Workspace','workspace','class="secondary"')}
      </div>`;
    dialog.showModal();
  }

  function phraseText(c,heading){
    return `${c.arabic?`<p class="zikr-arabic" lang="ar" dir="rtl">${esc(c.arabic)}</p>`:''}
      <h2 id="${heading}" ${heading==='zikr-phrase'&&c.arabic?'class="visually-hidden"':''}>${esc(c.title)}</h2>
      ${c.meaning?`<p class="zikr-meaning">${esc(c.meaning)}</p>`:''}`;
  }

  function showPhrase(c){
    const dialog=el('zikr-dialog');
    dialog.innerHTML=`<header><p class="eyebrow">Zikr phrase</p>${button('×','close','class="secondary" aria-label="Close"')}</header>
      <div class="zikr-full-phrase">${phraseText(c,'zikr-form-title')}</div>`;
    dialog.showModal();
  }

  function paintCount(state,c){
    const day=getDay(), entry=zikrEntry(state,c,day);
    const progress=roundCount(entry), rounds=zikrRounds(entry);
    const count=el('zikr-count');
    count.textContent=format(entry.count);
    count.classList.toggle('long-count',count.textContent.length>4);
    el('zikr-today-total').textContent=format(state.counters.reduce((total,phrase)=>
      total+zikrEntry(state,phrase,day).count,0));
    el('zikr-ring').style.setProperty('--zikr-progress',`${progress/entry.size*100}%`);
    el('zikr-round-label').textContent=`${format(progress)} / ${format(entry.size)} this round · ${format(rounds)} completed`;
    el('zikr-goal-number').textContent=`${format(entry.count)} / ${format(c.goal)}${entry.count>=c.goal?' · reached':''}`;
    el('zikr-goal').value=Math.min(entry.count,c.goal);
    el('zikr-undo').disabled=entry.count===entry.offset;
    el('zikr-round').disabled=entry.count===entry.offset;
  }

  function counterRows(state){
    const shown=state.counters.filter(c=>c.archived===showArchived
      &&`${c.title} ${c.arabic} ${c.meaning}`.toLowerCase().includes(query.toLowerCase()));
    return shown.map(c=>{
      const today=zikrEntry(state,c,getDay());
      return `<article class="zikr-list-row">
        <div><h3>${esc(c.title)}</h3>
          ${c.arabic?`<p lang="ar" dir="rtl" class="zikr-list-arabic">${esc(c.arabic)}</p>`:''}
          <p class="muted">${format(today.count)} today · ${format(c.size)} per round · goal ${format(c.goal)}</p></div>
        <div class="actions">
          ${c.archived?button('History','view:'+c.id,'class="secondary"'):button('Count','use:'+c.id,'class="secondary"')}
          ${button('Edit','edit:'+c.id,`class="secondary" aria-label="Edit ${esc(c.title)}"`)}
        </div>
      </article>`;
    }).join('')||`<p class="muted">${query?'No matching phrases.':showArchived?'No archived phrases.':'No active phrases.'}</p>`;
  }

  function library(state){
    return `<section class="tile zikr-library">
      <div class="section-head"><h2>My phrases</h2>${button('Add phrase','add',`class="primary" ${state.counters.length>=maxZikrCounters?'disabled':''}`)}</div>
      <div class="zikr-library-tools"><label>Search phrases<input id="zikr-search" type="search" value="${esc(query)}"></label>
        ${segment([['active','Active'],['archived','Archived']],showArchived?'archived':'active','library','Phrase filter')}
      </div>
      <div id="zikr-list">${counterRows(state)}</div>
    </section>
    <section class="tile zikr-preferences">
      <h2>Tap feedback</h2>
      <label><input type="checkbox" data-zikr-preference="sound" ${state.preferences.sound?'checked':''}> Sound</label>
      <label><input type="checkbox" data-zikr-preference="vibration" ${state.preferences.vibration?'checked':''} ${!navigator.vibrate?'disabled':''}> Vibration</label>
      ${!navigator.vibrate?'<p class="muted">Vibration is unavailable on this device.</p>':''}
    </section>`;
  }

  function periodPanel(entries,today){
    const stats=zikrPeriod(entries,today,range);
    const maximum=Math.max(1,...stats.slots.map(s=>s.count));
    const labels={week:'Last 7 days',month:'Last 30 days',year:'Last 12 months'};
    return `<section class="tile zikr-history">
      <div class="section-head"><h2>${labels[range]}</h2><strong>${format(stats.count)} total</strong></div>
      ${segment([['week','Week'],['month','Month'],['year','Year']],range,'range','History period')}
      ${stats.count?`<div class="zikr-bars" style="--columns:${stats.slots.length}" aria-label="Counts by ${stats.monthly?'month':'day'}">
        ${stats.slots.map(({key,count},i)=>{
          const d=date(stats.monthly?key+'-01':key);
          const label=stats.monthly?shortMonth.format(d):range==='week'?weekday.format(d):d.getUTCDate();
          const show=range==='week'||i===stats.slots.length-1||(i<stats.slots.length-2&&i%(stats.monthly?2:7)===0);
          return `<div class="zikr-bar" title="${esc(stats.monthly?monthName.format(d):dateLabel(key))}: ${format(count)}"><span class="visually-hidden">${stats.monthly?monthName.format(d):dateLabel(key)}, ${format(count)}</span>
            <i aria-hidden="true" style="--height:${count/maximum*100}%"></i>
            <small aria-hidden="true">${show?label:''}</small></div>`;
        }).join('')}
      </div>`:'<p class="empty">Your first count will appear here.</p>'}
      <div class="zikr-metrics zikr-period-metrics">
        ${metric('Average per day',number.format(Math.round(stats.count/stats.days*10)/10))}
        ${metric('Active days',format(stats.activeDays))}
        ${metric('Rounds',format(stats.rounds))}
        ${metric('Timed practice',clock(stats.seconds))}
      </div>
    </section>`;
  }

  function calendarPanel(entries,today){
    const todayMonth=today.slice(0,7);
    if(!month)month=todayMonth;
    if(!chosenDay)chosenDay=today;
    const first=month+'-01';
    const lead=(date(first).getUTCDay()+6)%7;
    const count=date(zikrDayOffset(zikrMonthOffset(month,1)+'-01',-1)).getUTCDate();
    const highest=Math.max(1,...Object.entries(entries).filter(([day])=>day.startsWith(month)).map(([,e])=>e.count));
    const selectedEntry=entries[chosenDay];
    return `<section class="tile zikr-history">
      <header class="zikr-calendar-header">
        ${button('‹','month:-1','class="secondary" aria-label="Previous month"')}
        <h2>${monthName.format(date(first))}</h2>
        ${button('›','month:1',`class="secondary" aria-label="Next month" ${month>=todayMonth?'disabled':''}`)}
      </header>
      <div class="zikr-calendar">
        ${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<small aria-hidden="true">${d}</small>`).join('')}
        ${'<span aria-hidden="true"></span>'.repeat(lead)}
        ${Array.from({length:count},(_,i)=>{
          const day=zikrDayOffset(first,i), total=entries[day]?.count??0;
          const level=total?Math.ceil(3*total/highest):0;
          return button(i+1,'day:'+day,`class="level-${level}" aria-label="${dateLabel(day)}, ${format(total)} counts" aria-pressed="${day===chosenDay}" ${day>today?'disabled':''} ${day===today?'aria-current="date"':''}`);
        }).join('')}
      </div>
      <div class="zikr-day-detail"><strong>${dateLabel(chosenDay)}</strong><span>${format(selectedEntry?.count??0)} counts · ${format(selectedEntry?zikrRounds(selectedEntry):0)} rounds · ${clock(selectedEntry?.seconds??0)}</span></div>
    </section>`;
  }

  function stats(state,c,today){
    const summary=zikrSummary(state,c.id,today);
    const entry=zikrEntry(state,c,today);
    return `<section class="tile zikr-stat-summary">
      <label>Phrase <select id="zikr-select">
        ${state.counters.map(x=>`<option value="${esc(x.id)}" ${x.id===c.id?'selected':''}>${esc(x.title)}${x.archived?' (archived)':''}</option>`).join('')}
      </select></label>
      <div class="zikr-metrics">
        ${metric('Today',format(entry.count))}
        ${metric('Day streak',format(summary.streak))}
        ${metric('All-time count',format(summary.lifetime))}
      </div>
    </section>
    ${segment([['period','Period'],['calendar','Calendar']],history,'history','History view')}
    ${history==='calendar'?calendarPanel(summary.entries,today):periodPanel(summary.entries,today)}`;
  }

  function render(focusAction){
    if(!root?.isConnected)return;
    const state=preview(), c=getActive(state), today=getDay();
    root.classList.toggle('zikr-counter-screen',page==='count');
    root.innerHTML=`<div class="zikr-module">
      ${page==='count'?'':segment([['count','Counter'],['phrases','Phrases'],['history','History']],page,'page','Zikr sections')}
      ${page==='count'?countPanel(state,c):page==='phrases'?library(state):stats(state,c,today)}
      <div class="zikr-save"><p id="zikr-status" role="status"></p><button type="button" data-zikr="retry" id="zikr-retry" class="secondary" hidden>Retry save</button></div>
      <dialog id="zikr-dialog" aria-labelledby="zikr-form-title"></dialog>
    </div>`;
    if(page==='count'){paintCount(state,c);timerTick();}
    showSave();
    if(focusAction)root.querySelector(`[data-zikr="${CSS.escape(focusAction)}"]`)?.focus({preventScroll:true});
  }

  function openEditor(c){
    const dialog=el('zikr-dialog');
    dialog.innerHTML=`<form id="zikr-edit" class="formstack">
      <header><h2 id="zikr-form-title">${c?'Edit phrase':'Add phrase'}</h2>${button('×','close','class="secondary" aria-label="Close"')}</header>
      <label>Phrase name<input name="title" value="${esc(c?.title??'')}" maxlength="90" required></label>
      <label>Arabic <small>(optional)</small><textarea name="arabic" dir="rtl" rows="2" maxlength="250">${esc(c?.arabic??'')}</textarea></label>
      <label>English meaning <small>(optional)</small><input name="meaning" value="${esc(c?.meaning??'')}" maxlength="240"></label>
      <div class="zikr-form-goals">
        <label>Count per round<input name="size" type="number" min="1" max="10000" value="${c?.size??33}" required></label>
        <label>Daily goal<input name="goal" type="number" min="1" max="1000000" value="${c?.goal??100}" required></label>
      </div>
      ${c?`<label class="check"><input name="archived" type="checkbox" ${c.archived?'checked':''}> Archive phrase and keep its history</label>`:''}
      <p id="zikr-form-error" class="warning" role="alert"></p>
      <footer>${button('Cancel','close','class="secondary"')}<button type="submit" class="primary">Save phrase</button></footer>
    </form>`;
    el('zikr-edit').onsubmit=event=>{
      event.preventDefault();
      const values=new FormData(event.currentTarget);
      const counter={id:c?.id??crypto.randomUUID(),title:values.get('title').trim(),
        arabic:values.get('arabic').trim(),meaning:values.get('meaning').trim(),
        size:Number(values.get('size')),goal:Number(values.get('goal')),archived:values.has('archived')};
      const state=preview();
      if(!counter.title||(counter.archived&&!state.counters.some(other=>other.id!==counter.id&&!other.archived))){
        el('zikr-form-error').textContent=counter.title?'Keep at least one active counter.':'Enter a phrase name.';
        return;
      }
      if(timer?.id===counter.id&&(counter.archived||zikrEntry(state,counter,getToday()).count>=counter.goal))pause();
      add({type:'counter',day:getToday(),counter});
      dialog.close();
      if(!c){select(counter.id,true);page='count';}
      render(page==='count'?'tap':undefined);
    };
    if(!dialog.open)dialog.showModal();
    else dialog.querySelector('input')?.focus();
  }

  function handleClick(event){
    const action=event.target.closest('[data-zikr]')?.dataset.zikr;
    if(!action)return;
    const [command,value]=action.split(':');
    if(command==='retry'){error='';void flush();return;}
    if(command==='close'){el('zikr-dialog')?.close();return;}
    const today=getToday();
    const state=preview(), c=getActive(state);
    if(command==='tap'||command==='undo'||command==='round'){
      if(today!==getDay())return;
      if(timer&&timer.day!==today)pause();
      const before=zikrEntry(state,c,today);
      if(command==='tap'&&before.count===maxZikrCount)return;
      add({type:command,id:c.id,day:today});
      const next=preview(), entry=zikrEntry(next,c,today);
      if(command==='tap'){
        if(entry.count>=c.goal){
          if(timer)pause();
        }else if(!timer){
          timer={id:c.id,day:today,since:Date.now()};
        }
        const round=zikrRounds(entry)>zikrRounds(before);
        signal(next.preferences,round);
        el('zikr-milestone').textContent=entry.count===c.goal?'Daily goal reached.':round?`${format(zikrRounds(entry))} rounds complete.`:'';
      }
      paintCount(next,c);
      timerTick();
      if(!root.contains(document.activeElement)||document.activeElement.disabled)el('zikr-count')?.parentElement.focus({preventScroll:true});
      return;
    }
    if(command==='next'){
      const phrases=practicePhrases(state);
      const next=phrases[(phrases.indexOf(c)+1)%phrases.length].id;
      if(next!==c.id){select(next,true);render('tap');}
      return;
    }
    if(command==='menu'){showCounterMenu(state,c);return;}
    if(command==='workspace'){
      el('zikr-dialog').close();
      openWorkspace(root.querySelector('[data-zikr="menu"]'));
      return;
    }
    if(command==='read'){showPhrase(c);return;}
    if(command==='edit'||command==='add'){openEditor(state.counters.find(x=>x.id===value));return;}
    if(command==='timer'){
      if(timer)pause();
      else if(zikrEntry(state,c,today).count<c.goal){
        timer={id:c.id,day:today,since:Date.now()};
        timerTick();
      }
      return;
    }
    if(command==='page'){
      if(page==='count')pause();
      el('zikr-dialog')?.close();
      page=value;
      window.scrollTo(0,0);
    }
    if(command==='library')showArchived=value==='archived';
    if(command==='range')range=value;
    if(command==='history')history=value;
    if(command==='use'||command==='view'){select(value,command==='use');page=command==='use'?'count':'history';}
    if(command==='month'){
      month=zikrMonthOffset(month,Number(value));
      chosenDay=month===today.slice(0,7)?today:month+'-01';
    }
    if(command==='day')chosenDay=value;
    render(page==='count'?'tap':action);
  }

  function select(id,remember){
    if(remember)add({type:'select',id});
    if(selected===id)return;
    pause();
    selected=id;
  }

  function mount(host,openCounter=false){
    if(openCounter){
      page='count';
      selected='';
    }
    root=host;
    root.onclick=handleClick;
    root.oninput=event=>{
      if(event.target.id!=='zikr-search')return;
      query=event.target.value;
      el('zikr-list').innerHTML=counterRows(preview());
    };
    root.onchange=event=>{
      if(event.target.id==='zikr-select'){
        select(event.target.value,page==='count');
        if(page==='count'){
          el('zikr-dialog').close();
          render('tap');
        }else{
          render();
          el('zikr-select')?.focus({preventScroll:true});
        }
      }
      if(event.target.dataset.zikrPreference)add({type:'preferences',
        key:event.target.dataset.zikrPreference,enabled:event.target.checked});
    };
    render();
  }

  return {mount,clear,pause,flush,timerTick,hasPending};
}
