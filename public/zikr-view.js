
import { initialZikr, applyZikrBatch, maxZikrCounters, maxZikrCount, zikrEntry, zikrRounds, zikrRoundProgress, zikrSummary, zikrPeriod, zikrDayOffset, zikrMonthOffset } from './zikr.js?v=15a2ef9c70f8';

const number = new Intl.NumberFormat('en-GB');
const format = n => number.format(n);
const weekday = new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'});
const shortMonth = new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'});
const monthName = new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
const fullDate = new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'});
const logDate = new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'});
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
  let root, selected='', page='count', range='week', everyPhrase=false, lastTap=0;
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
      const ended=!counter||counter.archived||(timer.auto&&now-lastTap>60000);
      const rollover=getToday()!==timer.day;
      const end=rollover?Math.min(now,Date.parse(zikrDayOffset(timer.day,1))-5*3600000):now;
      const elapsed=Math.max(0,Math.floor((end-timer.since)/1000));
      if(elapsed&&(stop||ended||rollover||elapsed>=10)){
        add({type:'time',id:timer.id,day:timer.day,seconds:elapsed});
        timer.since+=elapsed*1000;
        state=undefined;
      }
      if(stop||ended||rollover)timer=null;
    }
    if(!root?.isConnected||page!=='count')return;
    const display=el('zikr-timer');
    if(!display)return;
    state??=hasPending()?preview():getWorkspace()?.zikr??initialZikr();
    const c=getActive(state);
    const saved=Object.values(state.days[c.id]??{}).reduce((total,entry)=>total+entry.seconds,0);
    const running=timer?.id===c.id;
    display.textContent=clock(saved+(running?Math.max(0,Math.floor((now-timer.since)/1000)):0));
    const control=el('zikr-timer-button');
    control.setAttribute('aria-pressed',String(running));
    el('zikr-timer-label').textContent=running?'Pause timer':'Start timer';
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
    everyPhrase=false;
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

  function countPanel(state,c){
    const phrases=practicePhrases(state), single=phrases.length<2?'disabled':'';
    return `<section class="zk-counter" aria-labelledby="zikr-phrase">
      <div class="zk-phrase">
        ${button('‹','next:-1',`class="zk-step" aria-label="Previous phrase" ${single}`)}
        <div class="zk-phrase-text">${phraseText(c,'zikr-phrase')}</div>
        ${button('›','next:1',`class="zk-step" aria-label="Next phrase" ${single}`)}
      </div>
      <div class="zk-ring" id="zikr-ring">
        <button type="button" class="zk-tap" data-zikr="tap" aria-label="Add one zikr" aria-describedby="zikr-count zikr-target">
          <strong id="zikr-count"></strong><span id="zikr-target"></span>
        </button>
      </div>
      <p class="visually-hidden" id="zikr-milestone" role="status"></p>
      <div class="zk-actions">
        ${button('Undo','undo','class="secondary" id="zikr-undo"')}
        ${button('<span id="zikr-timer-label">Start timer</span><strong id="zikr-timer">00:00</strong>','timer','class="secondary zk-timer" id="zikr-timer-button"')}
      </div>
      <div class="zikr-metrics">
        <div><span>All zikr today</span><strong id="zikr-today-total"></strong></div>
        <div><span>Day streak</span><strong id="zikr-streak"></strong></div>
        <div><span>All time</span><strong id="zikr-lifetime"></strong></div>
      </div>
    </section>`;
  }

  function phraseText(c,heading){
    return `${c.arabic?`<p class="zikr-arabic" lang="ar" dir="rtl">${esc(c.arabic)}</p>`:''}
      <h2 id="${heading}" ${heading==='zikr-phrase'&&c.arabic?'class="visually-hidden"':''}>${esc(c.title)}</h2>
      ${c.meaning?`<p class="zikr-meaning">${esc(c.meaning)}</p>`:''}`;
  }

  function paintCount(state,c){
    const day=getDay(), entry=zikrEntry(state,c,day), summary=zikrSummary(state,c.id,day);
    const count=el('zikr-count'), reached=entry.count>=c.goal, extra=entry.count-c.goal;
    count.textContent=format(entry.count);
    count.classList.toggle('long-count',count.textContent.length>4);
    // The ring fills once for the daily target and stays full. The count never goes back.
    el('zikr-ring').style.setProperty('--zikr-progress',`${Math.min(100,entry.count/c.goal*100)}%`);
    el('zikr-ring').classList.toggle('reached',reached);
    el('zikr-target').textContent=!reached?`of ${format(c.goal)} today`:extra?`Target reached · ${format(extra)} extra`:'Target reached';
    el('zikr-today-total').textContent=format(state.counters.reduce((total,phrase)=>
      total+zikrEntry(state,phrase,day).count,0));
    el('zikr-streak').textContent=format(summary.streak);
    el('zikr-lifetime').textContent=format(summary.lifetime);
    el('zikr-undo').disabled=entry.count===entry.offset;
  }

  function counterRows(state){
    const shown=state.counters.filter(c=>c.archived===showArchived
      &&`${c.title} ${c.arabic} ${c.meaning}`.toLowerCase().includes(query.toLowerCase()));
    return shown.map(c=>{
      const today=zikrEntry(state,c,getDay());
      return `<article class="zikr-list-row">
        <div class="zk-row-copy"><h3>${esc(c.title)}</h3>
          ${c.arabic?`<p lang="ar" dir="rtl" class="zikr-list-arabic">${esc(c.arabic)}</p>`:''}
          <p class="muted">${format(today.count)} today · target ${format(c.goal)}</p>
          <progress value="${Math.min(today.count,c.goal)}" max="${c.goal}" aria-hidden="true"></progress></div>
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

  function periodPanel(entries,today,goal){
    const stats=zikrPeriod(entries,today,range), weekly=range==='week';
    const labels={week:'Last 7 days',month:'Last 30 days',year:'Last 12 months'};
    const before=stats.monthly?0:zikrPeriod(entries,zikrDayOffset(today,-stats.slots.length),range).count;
    const change=before?Math.round((stats.count-before)/before*100):0;
    const highest=Math.max(1,...stats.slots.map(slot=>slot.count),goal&&!stats.monthly?goal:0);
    const unit=10**Math.floor(Math.log10(highest));
    const top=[1,2,4,6,8,10].map(step=>step*unit).find(value=>value>=highest);
    const best=Object.entries(entries).filter(([day])=>day<=today&&day>=(stats.monthly?stats.slots[0].key+'-01':stats.slots[0].key))
      .reduce((most,[,entry])=>Math.max(most,entry.count),0);
    const name=key=>stats.monthly?monthName.format(date(key+'-01')):dateLabel(key);
    return `<section class="tile zk-chart-card" aria-labelledby="zk-chart-title">
      <div class="zk-chart-head"><div><h2 id="zk-chart-title">${labels[range]}</h2><strong>${format(stats.count)}</strong></div>
        ${before?`<span class="zk-change ${change<0?'down':''}">${change<0?'↓':'↑'} ${Math.abs(change)}% <small>vs previous ${stats.slots.length} days</small></span>`:''}</div>
      ${stats.count?`<div class="zk-chart">
        <div class="zk-axis" aria-hidden="true"><span>${format(top)}</span><span>${format(top/2)}</span><span>0</span></div>
        <div class="zk-plot" data-columns="${stats.slots.length}">
          ${goal&&!stats.monthly?`<div class="zk-goal-line" data-height="${goal/top*100}" aria-hidden="true"></div>`:''}
          ${stats.slots.map(({key,count},i)=>{
            const d=date(stats.monthly?key+'-01':key), last=i===stats.slots.length-1;
            const label=stats.monthly?shortMonth.format(d).slice(0,1):weekly?weekday.format(d):d.getUTCDate();
            const show=weekly||stats.monthly||last||(i%7===0&&i<stats.slots.length-3);
            return `<div class="zk-bar${last?' current':''}${goal&&!stats.monthly&&count>=goal?' met':''}"><span class="visually-hidden">${name(key)}, ${format(count)}</span>
              <div aria-hidden="true">${weekly&&count?`<b>${format(count)}</b>`:''}<i data-height="${count/top*100}"></i></div>
              <small aria-hidden="true">${show?label:''}</small></div>`;
          }).join('')}
        </div></div>
        ${goal&&!stats.monthly?`<p class="zk-legend"><i class="met"></i>Target reached <i></i>Below target <span>Daily target ${format(goal)}</span></p>`:''}`
      :'<p class="empty">Your first count will appear here.</p>'}
    </section>
    <section class="tile" aria-label="Summary for ${labels[range].toLowerCase()}"><dl class="zk-facts">
      <div><dt>Average per day</dt><dd>${number.format(Math.round(stats.count/stats.days*10)/10)}</dd></div>
      <div><dt>Active days</dt><dd>${format(stats.activeDays)} of ${format(stats.days)}</dd></div>
      <div><dt>Best day</dt><dd>${format(best)}</dd></div>
      <div><dt>Time in zikr</dt><dd>${clock(stats.seconds)}</dd></div></dl></section>
    ${weekly?`<section class="tile" aria-labelledby="zk-log-title"><h2 id="zk-log-title">Daily log</h2><ul class="zk-log">
      ${[...stats.slots].reverse().map(({key,count})=>`<li><div><strong>${key===today?'Today':key===zikrDayOffset(today,-1)?'Yesterday':logDate.format(date(key))}</strong>
        <small>${!count?'No zikr counted':entries[key].seconds?clock(entries[key].seconds)+' timed':'Not timed'}</small></div>
        <span>${goal&&count>=goal?'<em>Target reached</em>':''}<b>${format(count)}</b></span></li>`).join('')}</ul></section>`:''}`;
  }

  function calendarPanel(entries,today,goal){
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
      <div class="zikr-day-detail"><strong>${dateLabel(chosenDay)}</strong><span>${format(selectedEntry?.count??0)} counted · ${clock(selectedEntry?.seconds??0)} timed${goal&&selectedEntry?.count>=goal?' · target reached':''}</span></div>
    </section>`;
  }

  function allEntries(state){
    const merged={};
    for(const days of Object.values(state.days))for(const [day,entry] of Object.entries(days)){
      const total=merged[day]??={count:0,seconds:0,offset:0,banked:0,size:1};
      total.count+=entry.count;total.seconds+=entry.seconds;
      total.banked+=zikrRounds(entry);total.offset=total.count;
    }
    return merged;
  }

  function stats(state,c,today){
    const summary=everyPhrase?zikrSummary({days:{all:allEntries(state)}},'all',today):zikrSummary(state,c.id,today);
    const goal=everyPhrase?0:c.goal;
    return `<section class="tile zikr-stat-summary">
      <label>Phrase <select id="zikr-select">
        <option value="*" ${everyPhrase?'selected':''}>All phrases</option>
        ${state.counters.map(x=>`<option value="${esc(x.id)}" ${!everyPhrase&&x.id===c.id?'selected':''}>${esc(x.title)}${x.archived?' (archived)':''}</option>`).join('')}
      </select></label>
      <div class="zikr-metrics">
        ${metric('Today',format(summary.entries[today]?.count??0))}
        ${metric('Day streak',format(summary.streak))}
        ${metric('All time',format(summary.lifetime))}
      </div>
    </section>
    ${segment([['week','Week'],['month','Month'],['year','Year'],['calendar','Calendar']],range,'range','History period')}
    ${range==='calendar'?calendarPanel(summary.entries,today,goal):periodPanel(summary.entries,today,goal)}`;
  }

  function render(focusAction){
    if(!root?.isConnected)return;
    const state=preview(), c=getActive(state), today=getDay();
    root.innerHTML=`<div class="zikr-module">
      ${segment([['count','Counter'],['phrases','Phrases'],['history','History']],page,'page','Zikr sections')}
      ${page==='count'?countPanel(state,c):page==='phrases'?library(state):stats(state,c,today)}
      <div class="zikr-save"><p id="zikr-status" role="status"></p><button type="button" data-zikr="retry" id="zikr-retry" class="secondary" hidden>Retry save</button></div>
      <dialog id="zikr-dialog" aria-labelledby="zikr-form-title"></dialog>
    </div>`;
    if(page==='count'){paintCount(state,c);timerTick();}
    // Sizes are set from script because the site's security policy blocks inline style attributes.
    root.querySelectorAll('[data-height]').forEach(node=>node.style.setProperty('--height',node.dataset.height+'%'));
    root.querySelectorAll('[data-columns]').forEach(node=>node.style.setProperty('--columns',node.dataset.columns));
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
        <label>Signal every<input name="size" type="number" min="1" max="10000" value="${c?.size??33}" required></label>
        <label>Daily target<input name="goal" type="number" min="1" max="1000000" value="${c?.goal??100}" required></label>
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
      if(timer?.id===counter.id&&counter.archived)pause();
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
    if(command==='tap'||command==='undo'){
      if(today!==getDay())return;
      if(timer&&timer.day!==today)pause();
      const before=zikrEntry(state,c,today);
      if(command==='tap'&&before.count===maxZikrCount)return;
      add({type:command,id:c.id,day:today});
      const next=preview(), entry=zikrEntry(next,c,today);
      if(command==='tap'){
        lastTap=Date.now();
        if(!timer)timer={id:c.id,day:today,since:lastTap,auto:true};
        const round=zikrRounds(entry)>zikrRounds(before);
        signal(next.preferences,round||entry.count===c.goal);
        el('zikr-milestone').textContent=entry.count===c.goal?'Daily target reached. Keep going.':round?`${format(zikrRounds(entry))} rounds complete.`:'';
      }
      paintCount(next,c);
      timerTick();
      if(!root.contains(document.activeElement)||document.activeElement.disabled)el('zikr-count')?.parentElement.focus({preventScroll:true});
      return;
    }
    if(command==='next'){
      const phrases=practicePhrases(state);
      const next=phrases[(phrases.indexOf(c)+Number(value)+phrases.length)%phrases.length].id;
      if(next!==c.id){select(next,true);render(action);}
      return;
    }
    if(command==='edit'||command==='add'){openEditor(state.counters.find(x=>x.id===value));return;}
    if(command==='timer'){
      if(timer)pause();
      else{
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
    if(command==='use'||command==='view'){everyPhrase=false;select(value,command==='use');page=command==='use'?'count':'history';}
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
        everyPhrase=event.target.value==='*';
        if(!everyPhrase)select(event.target.value,false);
        render();
        el('zikr-select')?.focus({preventScroll:true});
      }
      if(event.target.dataset.zikrPreference)add({type:'preferences',
        key:event.target.dataset.zikrPreference,enabled:event.target.checked});
    };
    render();
  }

  return {mount,clear,pause,flush,timerTick,hasPending};
}
