import { scheduled, shift, habitStreak, habitPeriod } from './ledger.js?v=20261228-exchange';

const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
// The first match gives the habit its icon and colour.
const looks=[
  [/smok|cigar|vape|tobacco/,'nosmoke',0],
  [/\b(no|not|don.?t|stop|quit|avoid|never|without)\b/,'ban',0],
  [/pray|salah|salat|namaz|fajr|dhuhr|zuhr|asr|maghrib|isha|tahajjud|witr|dua|mosque|masjid/,'pray',9],
  [/qur.?an|zikr|dhikr|tasbih/,'quran',4],
  [/water|drink|hydrat/,'water',6],
  [/walk|step|jog|run|swim|cycle|bike/,'walk',7],
  [/gym|exercis|workout|push.?up|fitness|stretch|train|football|sport/,'gym',3],
  [/sleep|bed|wake|nap/,'sleep',8],
  [/english|speak|word|vocab|grammar|language/,'speak',10],
  [/read|book|page|study|learn|course|lesson/,'read',9],
  [/money|spend|save|saving|budget|expense|invest/,'money',5],
  [/eat|food|meal|fruit|vegetable|breakfast|lunch|dinner|sugar|diet/,'food',2],
  [/work|report|plan|task|engineer|inspect|mainten/,'work',1],
  [/family|call|mother|father|wife|kids|son|daughter|parent/,'family',11],
  [/medicine|vitamin|pill|teeth|brush|shower|skin|health/,'health',11],
  [/write|journal|diary|note/,'write',2]
];
export function habitLook(title,index=0){
  const text=title.toLowerCase();
  const found=looks.find(([pattern])=>pattern.test(text));
  return found?{icon:found[1],tone:found[2]}:{icon:'check',tone:(index*5+4)%12};
}
const badge=look=>`<span class="hb-icon tone-${look.tone}" aria-hidden="true"><span class="nav-icon icon-h-${look.icon}"></span></span>`;
const icon=name=>`<span class="nav-icon icon-h-${name}" aria-hidden="true"></span>`;
export function scheduleText(h){
  if(h.days.length===7)return 'Every day';
  if(h.days.length===5&&!h.days.includes(5)&&!h.days.includes(6))return 'Sun to Thu';
  return days.filter((_,i)=>h.days.includes(i)).join(' · ');
}
export function dayState(h,day,today){
  if(h.logs.includes(day))return 'done';
  if(!scheduled(h,day))return 'off';
  return day<today?'missed':day===today?'open':'next';
}
export function bestStreak(h,today){
  const logs=new Set(h.logs);let best=0,run=0;
  for(let day=h.start;day<=today;day=shift(day,1)){
    if(!scheduled(h,day))continue;
    if(logs.has(day))best=Math.max(best,++run);else if(day!==today)run=0;
  }
  return best;
}
const long=day=>new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(day));
const words={done:'done',off:'no habit this day',missed:'missed',open:'not done yet',next:'coming'};
const plural=(count,word)=>`${count} ${word}${count===1?'':'s'}`;

function dayButton(h,day,today,esc,label=''){
  const state=dayState(h,day,today), number=Number(day.slice(8)), can=['done','missed','open'].includes(state);
  const text=`${long(day)}, ${words[state]}`;
  return can?`<button type="button" class="hb-day ${state}${day===today?' today':''}" data-action="habit:${esc(h.id)}:${day}" aria-pressed="${state==='done'}" aria-label="${esc(h.title)}, ${text}">${label}${number}</button>`
    :`<span class="hb-day ${state}${day===today?' today':''}"><span aria-hidden="true">${label}${number}</span><span class="visually-hidden">${text}</span></span>`;
}

export function todayView({habits,events,today,day,esc}){
  const strip=Array.from({length:18},(_,i)=>shift(today,i-14)).map(date=>{
    const due=habits.filter(h=>scheduled(h,date)), done=due.filter(h=>h.logs.includes(date)).length;
    const mark=date>today||!due.length?'':done===due.length?' full':done?' part':'';
    return `<button type="button" class="hb-date${mark}${date===today?' today':''}" data-action="habit-pick:${date}" ${date===day?'aria-current="date"':''} aria-label="${long(date)}${date<=today&&due.length?`, ${done} of ${due.length} done`:''}"><small>${days[new Date(date).getUTCDay()]}</small><strong>${Number(date.slice(8))}</strong><i></i></button>`;
  }).join('');
  const due=habits.filter(h=>scheduled(h,day)), done=due.filter(h=>h.logs.includes(day)).length;
  const cards=due.map(h=>{
    const checked=h.logs.includes(day), at=h.checkins?.[day]?.at, look=habitLook(h.title,habits.indexOf(h)), streak=habitStreak(h,today);
    return `<article class="hb-item${checked?' checked':''}">
      <button type="button" class="hb-open" data-action="habit-open:${esc(h.id)}:calendar" aria-label="${esc(h.title)}, see calendar and statistics">${badge(look)}
        <span class="hb-copy"><strong>${esc(h.title)}</strong><span class="hb-tags"><em class="hb-tag tone-${look.tone}">Habit</em>${checked&&at?`<em>Done ${esc(at)}</em>`:h.time?`<em>${icon(h.reminder?'bell':'clock')}${esc(h.time)}</em>`:''}${streak?`<em>${icon('streak')}${plural(streak,'day')}</em>`:''}</span></span></button>
      ${day<=today?`<button type="button" class="hb-check" data-action="habit:${esc(h.id)}:${day}" aria-pressed="${checked}" aria-label="${checked?'Undo':'Complete'} ${esc(h.title)}">${icon('tick')}</button>`:''}
    </article>`;
  }).join('');
  const others=events.filter(event=>event.date===day).map(event=>`<a class="hb-item hb-event" href="#countdowns"><span class="hb-open">${badge({icon:'calendar',tone:11})}
      <span class="hb-copy"><strong>${esc(event.title)}</strong><span class="hb-tags"><em class="hb-tag tone-11">Event</em></span></span></span></a>`).join('');
  const name=day===today?'Today':day===shift(today,-1)?'Yesterday':day===shift(today,1)?'Tomorrow':long(day);
  return `<div class="hb">
    <div class="hb-strip" role="group" aria-label="Choose a day">${strip}</div>
    <div class="hb-heading"><h2>${name}</h2>${due.length?`<span>${day>today?plural(due.length,'habit'):`${done} of ${due.length} done`}</span>`:''}</div>
    ${day<=today&&due.length?`<progress class="hb-progress" max="${due.length}" value="${done}" aria-label="${done} of ${due.length} habits done"></progress>`:''}
    <div class="hb-list">${cards}${others}${cards||others?'':`<p class="hb-empty">${habits.length?'No habits on this day.':'Add your first small habit.'}</p>`}</div>
    <button type="button" class="hb-add" data-action="edit:habits">${icon('plus')}Add habit</button>
  </div>`;
}

export function listView({habits,today,esc}){
  const week=[6,5,4,3,2,1,0].map(n=>shift(today,-n));
  return `<div class="hb"><div class="hb-list hb-cards">${habits.map((h,index)=>{
    const look=habitLook(h.title,index), score=habitPeriod(h,today,30).percent, id=esc(h.id), title=esc(h.title);
    return `<article class="hb-card">
      <header><div><h2>${title}</h2><em class="hb-tag tone-${look.tone}">${scheduleText(h)}</em>${h.time?`<em class="hb-time">${icon(h.reminder?'bell':'clock')}${esc(h.time)}</em>`:''}</div>${badge(look)}</header>
      <div class="hb-week">${week.map(day=>`<div><small${day===today?' class="today"':''}>${days[new Date(day).getUTCDay()]}</small>${dayButton(h,day,today,esc)}</div>`).join('')}</div>
      <footer><span title="Days in a row">${icon('streak')}<b>${habitStreak(h,today)}</b><span class="visually-hidden"> days in a row</span></span>
        <span title="Last 30 days">${icon('check')}<b>${score===null?'—':score+'%'}</b><span class="visually-hidden"> done in the last 30 days</span></span>
        <div><button type="button" data-action="habit-open:${id}:calendar" aria-label="Calendar for ${title}">${icon('calendar')}</button>
        <button type="button" data-action="habit-open:${id}:stats" aria-label="Statistics for ${title}">${icon('stats')}</button>
        <button type="button" data-action="edit:habits:${id}" aria-label="Edit ${title}">${icon('edit')}</button></div></footer>
    </article>`;}).join('')||'<p class="hb-empty">Add your first small habit.</p>'}</div>
    <button type="button" class="hb-add" data-action="edit:habits">${icon('plus')}Add habit</button>
    <section class="tile habit-notifications"><h2>Habit notifications</h2><div id="habit-push" aria-live="polite">Checking device settings…</div><small>Reminder times use Maldives time.</small></section>
  </div>`;
}

const stepper=(action,title,sub,back,next)=>`<div class="hb-stepper"><button type="button" data-action="${action}:-1" aria-label="Previous" ${back?'':'disabled'}>${icon('left')}</button>
  <h3 aria-live="polite">${title}${sub?`<small>${sub}</small>`:''}</h3><button type="button" data-action="${action}:1" aria-label="Next" ${next?'':'disabled'}>${icon('right')}</button></div>`;
function bars(rows,label){
  const top=Math.max(1,...rows.map(row=>row.value)), wide=100/rows.length;
  return `<div class="hb-bars" role="img" aria-label="${label}: ${rows.map(row=>`${row.name} ${row.text??row.value}`).join(', ')}">
    <div class="hb-values" aria-hidden="true">${rows.map(row=>`<span>${row.value?row.text??row.value:''}</span>`).join('')}</div>
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${rows.map((row,i)=>{const height=row.value?Math.max(1.5,39*row.value/top):.6;
      return `<rect class="${row.value?'':'zero'}" x="${(i*wide+wide*.22).toFixed(2)}" y="${(40-height).toFixed(2)}" width="${(wide*.56).toFixed(2)}" height="${height.toFixed(2)}"/>`;}).join('')}</svg>
    <div class="hb-names" aria-hidden="true">${rows.map(row=>`<span>${row.name}</span>`).join('')}</div></div>`;
}
export function detailView({h,habits,today,tab,month,esc}){
  const look=habitLook(h.title,habits.indexOf(h)), id=esc(h.id), streak=habitStreak(h,today), best=bestStreak(h,today);
  const tabs=`<div class="hb-tabs" role="group" aria-label="Habit page">
    ${[['calendar','Calendar'],['stats','Statistics']].map(([key,name])=>`<button type="button" data-action="habit-tab:${key}" aria-pressed="${tab===key}">${name}</button>`).join('')}
    <button type="button" data-action="edit:habits:${id}">Edit</button></div>`;
  const top=`<div class="hb-top canvas-top"><button type="button" class="hb-back" data-action="habit-close" aria-label="Back to habits">${icon('left')}</button><div><h1>${esc(h.title)}</h1><small>${scheduleText(h)}${h.time?' · '+esc(h.time):''}</small></div>${badge(look)}</div>`;
  const facts=list=>`<dl class="hb-facts${list.length===3?' three':''}">${list.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
  let body;
  if(tab==='stats'){
    const period=habitPeriod(h,today,30), score=period.percent??0, timed=period.onTime+period.late, year=Number(month.slice(0,4));
    const byMonth=months.map((name,i)=>({name:name[0],value:h.logs.filter(day=>day.startsWith(`${year}-${String(i+1).padStart(2,'0')}`)).length}));
    const recent=habitPeriod(h,today,90).rows;
    const byDay=[1,2,3,4,5,6,0].map(n=>{const rows=recent.filter(row=>new Date(row.day).getUTCDay()===n), done=rows.filter(row=>row.status!=='missed').length, percent=rows.length?Math.round(100*done/rows.length):0;return {name:days[n],value:percent,text:percent+'%'};});
    body=`<section class="hb-panel hb-score"><h3>Habit score</h3>
        <div class="hb-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/>${score?`<circle class="on" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${score} 100" transform="rotate(-90 60 60)"/>`:''}</svg><strong>${period.percent===null?'—':score}</strong></div>
        <p>${period.total?`${period.complete} of ${period.total} days done in the last 30 days`:'Tick this habit to start your score.'}</p></section>
      ${facts([['Streak',streak],['Best',best],['Total days',h.logs.length],...(timed?[['On time',Math.round(100*period.onTime/timed)+'%']]:[])])}
      <section class="hb-panel">${stepper('habit-year',year,'Days done each month',String(year)>h.start.slice(0,4),String(year)<today.slice(0,4))}${bars(byMonth,`Days done each month in ${year}`)}</section>
      <section class="hb-panel"><h3>Your strong days<small>Last 90 days</small></h3>${bars(byDay,'Days done by weekday in the last 90 days')}</section>`;
  }else{
    const first=month+'-01', start=shift(first,-new Date(first).getUTCDay()), next=shift(first,32).slice(0,7), count=Math.ceil((new Date(first).getUTCDay()+Number(shift(next+'-01',-1).slice(8)))/7)*7;
    const cells=Array.from({length:count},(_,i)=>shift(start,i));
    const inMonth=cells.filter(day=>day.startsWith(month)&&day<=today), done=inMonth.filter(day=>h.logs.includes(day)).length, missed=inMonth.filter(day=>dayState(h,day,today)==='missed').length;
    body=`<section class="hb-panel">${stepper('habit-month',months[Number(month.slice(5))-1],month.slice(0,4),month>h.start.slice(0,7),month<today.slice(0,7))}
        <div class="hb-month"><div class="hb-names" aria-hidden="true">${days.map(day=>`<span>${day}</span>`).join('')}</div>
        <div class="hb-grid">${cells.map(day=>day.startsWith(month)?dayButton(h,day,today,esc):'<span class="hb-day out" aria-hidden="true"></span>').join('')}</div></div>
        <p class="hb-key"><span class="done">Done</span><span class="missed">Missed</span><span class="off">Rest day</span></p>
        <p class="hb-help">Forgot to tick a day? Tap it.</p></section>
      ${facts([['Streak',streak],['Best',best],['Done this month',done],['Missed',missed]])}`;
  }
  return `<div class="hb hb-detail tone-${look.tone}">${top}${tabs}${body}</div>`;
}
