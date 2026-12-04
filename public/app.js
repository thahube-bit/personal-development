import { empty, dateKey, accountsBalance, monthly, savedFor, savingsPlan, scheduled, habitStreak, habitPeriod, habitClock, checkinStatus, shift, currencies, currencyOf, cigarettePeriod, validCigaretteCount, validLogDate } from './ledger.js';
import { financeReport, transactionRows, workbook } from './excel.js';
import { dailyQuote } from './quotes.js';
import { supportsPush, currentSubscription, subscribe } from './notifications.js';

const $ = id => document.getElementById(id);
const main = $('main'), dialog = $('dialog'), editor = $('editor');
const mobileMenu = $('mobile-menu'), menuButton = $('open-menu');
const mobileLayout = matchMedia('(max-width: 850px)');
menuButton.onclick = () => {
  mobileMenu.showModal();
  menuButton.setAttribute('aria-expanded','true');
};
$('close-menu').onclick = () => mobileMenu.close();
mobileMenu.addEventListener('close',()=>menuButton.setAttribute('aria-expanded','false'));
mobileMenu.addEventListener('click',e=>{
  if(e.target===mobileMenu){
    const bounds=mobileMenu.getBoundingClientRect();
    if(e.clientY<bounds.top || e.clientX<bounds.left || e.clientX>=bounds.right)mobileMenu.close();
    return;
  }
  const link=e.target.closest('a');
  if(!link)return;
  mobileMenu.close();
  if(link.hash===location.hash)main.focus({preventScroll:true});
});
mobileLayout.addEventListener('change',e=>{
  if(!e.matches && mobileMenu.open)mobileMenu.close();
});
const pages = { dashboard:'Overview', goals:'Goals', habits:'Habits', journal:'Journal', money:'Money', settings:'Settings' };
const dockPages = ['dashboard','goals','habits','money'];
const navLink = (id,page) => `<a href="#${id}" ${id===page?'aria-current="page"':''}><span class="nav-icon icon-${id}" aria-hidden="true"></span><span>${pages[id]}</span></a>`;
const names = {goals:'goal',habits:'habit',journal:'entry',accounts:'account',transactions:'transaction',budgets:'budget',savings:'savings goal'};
const categories = ['Salary','Other income','Housing','Food','Transport','Family','Utilities','Health','Education','Giving','Other'];
let data, revision, currentDay = dateKey(), filter = {month:currentDay.slice(0,7),account:'',category:'',search:'',currency:'MVR',type:''};
let editing, saving = false, statusTimer, emailLogin = false;
let pinEnabled=false, unlockToken='', viewGeneration=0;
function esc(value='') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
const money = (n, currency='MVR') => new Intl.NumberFormat('en-MV',{style:'currency',currency,currencyDisplay:'code'}).format(n/100);
const visible = (n,currency) => data.hidden ? '••••' : money(n,currency);
const todayLabel = () => new Intl.DateTimeFormat('en-GB',{dateStyle:'full',timeZone:'Indian/Maldives'}).format(new Date());
const route = () => Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard';
const button = (title, action, kind='secondary') => `<button class="${kind}" data-action="${esc(action)}">${esc(title)}</button>`;
const section = (title,action,body) => `<section class="tile"><div class="section-head"><h2>${title}</h2>${action||''}</div>${body}</section>`;
const blank = text => `<p class="empty">${text}</p>`;
const row = (title,sub,actions='') => `<div class="row"><div><strong>${esc(title)}</strong><small>${esc(sub)}</small></div><div class="actions">${actions}</div></div>`;
const edit = (kind,id) => button('Edit',`edit:${kind}:${id}`);
const add = (kind,title='Add '+names[kind]) => button(title,`edit:${kind}`);
const meter = value => `<progress value="${Math.max(0,Math.min(100,value))}" max="100" aria-label="Progress"></progress>`;
const titleFor = id => data.accounts.find(a=>a.id===id)?.title || '';
const accountCurrency = id => currencyOf(data.accounts.find(a=>a.id===id));
const byCurrency = currency => data.transactions.filter(t=>accountCurrency(t.account)===currency);
const totals = (month,currency) => monthly(byCurrency(currency),month);
const statsTiles = (m,currency,hide=false) => `<div class="grid stats">${[['Income',m.income],['Expenses',m.expense],['Net cash flow',m.income-m.expense]].map(([l,n])=>`<article class="tile"><small>${l}</small><p class="amount">${hide?visible(n,currency):money(n,currency)}</p></article>`).join('')}</div>`;
function toast(text){ $('status').textContent=text; clearTimeout(statusTimer); statusTimer=setTimeout(()=>$('status').textContent='',5500); }
async function api(method='GET',payload,action=''){
  const headers={};
  if(payload)headers['Content-Type']='application/json';
  if(unlockToken)headers['X-Workspace-Unlock']=unlockToken;
  const r=await fetch('/api/workspace'+(action?'?action='+action:''),{method,headers,body:payload?JSON.stringify(payload):undefined});
  if(r.status===423)lockWorkspace();
  const result=await r.json().catch(()=>({error:'The server returned an unexpected response.'}));
  if(!r.ok) throw Object.assign(new Error(result.error||'Request failed.'),{status:r.status});
  return result;
}
async function load(){
  const generation=viewGeneration;
  try {
    const result=await api();
    if(generation!==viewGeneration)return;
    pinEnabled=!!result.pinEnabled;
    if(pinEnabled&&document.hidden){lockWorkspace();return;}
    revision=result.revision; data=result.data||empty(); emailLogin=result.emailLogin; render();
  }catch(e){
    if(generation!==viewGeneration||e.status===423)return;
    if(e.status!==401){showError(e.message);return;}
    try { emailLogin=(await api('GET',null,'auth')).emailLogin; login(); }
    catch(err){showError(err.message);}
  }
}
function showError(message){ main.replaceChildren(); const p=document.createElement('p');p.textContent=message;main.append(p); }
function hidePrivateWorkspace(){
  data=null;
  main.onkeydown=null;
  $('nav').replaceChildren();
  $('mobile-nav').replaceChildren();
  $('dock-links').replaceChildren();
  $('mobile-dock').hidden=true;
  if(mobileMenu.open)mobileMenu.close();
  if(dialog.open)dialog.close();
  editor.reset();
  $('fields').replaceChildren();
  editing=null;
  delete main.dataset.page;
  $('status').textContent='';
}
function lockWorkspace(recovery=false){
  viewGeneration++;
  unlockToken='';
  pinEnabled=true;
  hidePrivateWorkspace();
  main.dataset.page='locked';
  main.innerHTML=`<section class="pin-screen" aria-labelledby="pin-title">
    <span class="pin-emblem" aria-hidden="true"><i></i></span>
    <p class="pin-brand">Steady Days</p>
    <h1 id="pin-title">${recovery?'Reset app PIN':'Enter your PIN'}</h1>
    <form id="pin-lock" class="pin-form">
      ${recovery?input('Account password','password','','password','required autocomplete="current-password"')+
        '<button type="submit" class="primary">Remove PIN</button>':`
        <div class="pin-dots" aria-hidden="true">${'<span></span>'.repeat(6)}</div>
        <span id="pin-progress" class="visually-hidden" role="status">0 of 6 digits entered</span>
        <div class="pin-keypad" id="pin-keypad" role="group" aria-label="Number keypad">
          ${[1,2,3,4,5,6,7,8,9].map(n=>`<button type="button" data-pin-key="${n}">${n}</button>`).join('')}
          <span aria-hidden="true"></span>
          <button type="button" data-pin-key="0">0</button>
          <button type="button" class="pin-backspace" data-pin-key="erase" aria-label="Delete last digit" disabled>⌫</button>
        </div>`}
      <p id="pin-error" role="alert"></p>
    </form>
    <div class="pin-actions">
      <button type="button" id="pin-recovery">${recovery?'Back to PIN':'Forgot PIN?'}</button>
      <button type="button" id="pin-logout">Sign out</button>
    </div>
  </section>`;
  const form=$('pin-lock'), keypad=$('pin-keypad'), errorMessage=$('pin-error');
  const generation=viewGeneration;
  let digits='', submitting=false;
  function updateDots(){
    if(!keypad)return;
    form.querySelectorAll('.pin-dots span').forEach((dot,i)=>dot.classList.toggle('entered',i<digits.length));
    $('pin-progress').textContent=submitting?'Checking PIN':`${digits.length} of 6 digits entered`;
    keypad.querySelectorAll('button').forEach(key=>{key.disabled=submitting||(key.dataset.pinKey==='erase'&&!digits);});
  }
  function enterKey(key){
    if(submitting)return;
    errorMessage.textContent='';
    digits=key==='erase'?digits.slice(0,-1):digits+key;
    updateDots();
    if(digits.length===6)form.requestSubmit();
  }
  if(keypad){
    keypad.onclick=e=>{
      const key=e.target.closest('button[data-pin-key]');
      if(key)enterKey(key.dataset.pinKey);
    };
    main.onkeydown=e=>{
      if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return;
      if(/^[0-9]$/.test(e.key)||e.key==='Backspace'){
        e.preventDefault();
        if(!e.repeat)enterKey(e.key==='Backspace'?'erase':e.key);
      }
    };
  }
  if(!document.hidden)main.focus({preventScroll:true});
  $('pin-recovery').onclick=()=>lockWorkspace(!recovery);
  $('pin-logout').onclick=async()=>{
    try{await api('POST',null,'logout');await load();}
    catch(error){if(generation===viewGeneration)errorMessage.textContent=error.message;}
  };
  form.onsubmit=async e=>{
    e.preventDefault();
    if(submitting||(!recovery&&digits.length!==6))return;
    submitting=true;
    const submit=form.querySelector('[type=submit]');
    if(submit)submit.disabled=true;
    updateDots();
    try{
      const payload=recovery?Object.fromEntries(new FormData(form)):{pin:digits};
      const result=await api('POST',payload,recovery?'pin-reset':'pin-unlock');
      if(generation!==viewGeneration)return;
      unlockToken=result.unlock||'';
      await load();
    }catch(error){
      if(generation!==viewGeneration)return;
      if(error.status===401){await load();return;}
      errorMessage.textContent=error.message;
    }finally{
      digits='';submitting=false;
      if(submit)submit.disabled=false;
      if(generation===viewGeneration&&form.isConnected){
        updateDots();
        if(keypad)main.focus({preventScroll:true});
      }
    }
  };
}
function login(){
  pinEnabled=false;
  unlockToken='';
  hidePrivateWorkspace();
  cigaretteDay='';
  delete main.dataset.page;
  main.innerHTML=`<div class="login"><div class="login-brand"><img src="/ibrahim-thahuseen-logo.png" alt="Ibrahim Thahuseen" width="1346" height="264"></div><h1>Welcome back</h1><form id="login" class="tile formstack">
    ${emailLogin?`<label>Gmail address<input required type="email" name="email" autocomplete="username" autocapitalize="none"></label>`:''}
    <label>${emailLogin?'Steady Days password':'Owner passphrase'}<input required type="password" name="password" autocomplete="current-password"></label>
    <button class="primary">Sign in</button><p id="login-error" role="alert"></p></form></div>`;
  $('login').onsubmit=async e=>{
    e.preventDefault();
    const form=e.currentTarget, submit=form.querySelector('button');
    submit.disabled=true;
    try{await api('POST',Object.fromEntries(new FormData(form)),'login');await load();}
    catch(err){$('login-error').textContent=err.message;}
    finally{submit.disabled=false;}
  };
}
const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const reviewPeriods = {weekly:7,monthly:30,yearly:365};
const checkinLabels = {'on-time':'On time',late:'Late',missed:'Missed',completed:'Completed'};
const historyDate = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
let notificationBusy=false, habitView='today', habitRange='weekly', cigaretteDay='', cigaretteHistory=7;
function checkinLabel(entry){
  if(!entry)return 'Completed';
  const status=checkinStatus(entry);
  return status==='completed'?`Checked in at ${entry.at}`:`${checkinLabels[status]} · ${entry.at}`;
}
function habitRow(h){
  const streak=habitStreak(h,currentDay), done=h.logs.includes(currentDay);
  return row(h.title,done?checkinLabel(h.checkins?.[currentDay]):`${h.time?h.time+' · ':''}${streak} in a row`,button(done?'Undo':'Complete','habit:'+h.id,done?'secondary':'primary'));
}
function habitCard(h){
  const today=scheduled(h,currentDay), done=h.logs.includes(currentDay), streak=habitStreak(h,currentDay);
  const summary=done?checkinLabel(h.checkins?.[currentDay]):streak?`${streak} day${streak===1?'':'s'} in a row`:'Ready for your next check-in';
  return `<article class="tile habit-card">
    <header class="section-head"><div><h2>${esc(h.title)}</h2><p class="muted habit-meta">${h.time?esc(h.time)+' · ':''}${h.days.length===7?'Every day':dayNames.filter((_,i)=>h.days.includes(i)).join(', ')}${h.reminder?' · Reminder on':''}</p></div>
      ${edit('habits',h.id)}</header>
    <footer class="habit-footer"><strong>${today?summary:'Rest day'}</strong>
      ${today?button(done?'Undo':'Complete','habit:'+h.id,done?'secondary':'primary'):''}</footer>
  </article>`;
}
function consistencyCard(h,count){
  const period=habitPeriod(h,currentDay,count);
  const prior=habitPeriod(h,currentDay,count,count);
  const change=period.percent===null||prior.percent===null?null:period.percent-prior.percent;
  const trend=change===null?'':change===0?'Same as previous period':`${Math.abs(change)} percentage points ${change>0?'higher':'lower'} than previous period`;
  const timed=period.onTime+period.late;
  return `<article class="tile habit-card"><h2>${esc(h.title)}</h2>
    ${!period.total?blank('Check in to start tracking.'):`
      <div class="habit-comparison habit-results">
        <div><small>Consistency</small><strong>${period.percent}%</strong>${meter(period.percent)}<small>${period.complete} of ${period.total} scheduled days</small></div>
        ${timed?`<div><small>On time</small><strong>${Math.round(period.onTime/timed*100)}%</strong>${meter(period.onTime/timed*100)}<small>${period.onTime} on time · ${period.late} late</small></div>`:''}
      </div>
      ${trend?`<p class="habit-footnote muted">${trend}</p>`:''}
      <details class="habit-history"><summary>Daily history</summary><ul>
      ${period.rows.map(({day,status,entry})=>`<li><span>${historyDate.format(new Date(day))}${entry?.due?`<small>Scheduled ${esc(entry.due)}</small>`:''}</span>
        <span class="habit-status status-${status}">${checkinLabels[status]}${entry?`<small>${esc(entry.at)}</small>`:''}</span></li>`).join('')}
      </ul></details>`}
    </article>`;
}
async function refreshPushPanel(){
  const slot=$('habit-push');
  if(!slot)return;
  if(!supportsPush()){slot.textContent='This browser does not support push notifications.';return;}
  try{
    const subscription=await currentSubscription();
    const active=Notification.permission==='granted'&&subscription&&(await api('POST',{endpoint:subscription.endpoint},'push-status')).enabled;
    if(!slot.isConnected)return;
    slot.innerHTML=active
      ?`<p>Notifications enabled on this device.</p><div class="actions">${button('Send test','notify:test')}${button('Turn off','notify:disable')}</div>`
      :`<p>Receive reminders on this device, even when Steady Days is closed.</p>${button('Enable notifications','notify:enable','primary')}`;
  }catch{
    if(slot.isConnected)slot.innerHTML=`<p>Notification status is unavailable.</p>${button('Enable notifications','notify:enable','primary')}`;
  }
}
async function manageNotifications(action){
  if(notificationBusy)return;
  notificationBusy=true;
  try{
    if(action==='enable'){await subscribe(api);toast('Notifications enabled on this device.');}
    else{
      const subscription=await currentSubscription();
      if(!subscription)throw new Error('Enable notifications on this device first.');
      await api('POST',{endpoint:subscription.endpoint},action==='test'?'push-test':'push-disable');
      if(action==='disable'){await subscription.unsubscribe();toast('Notifications turned off.');}
      else toast('Test notification sent.');
    }
  }finally{notificationBusy=false;await refreshPushPanel();}
}
function renderCigarettes(){
  const day=cigaretteDay||currentDay, count=data.cigarettes?.[day];
  const label=day===currentDay?'Today':historyDate.format(new Date(day));
  const summary=cigarettePeriod(data.cigarettes,currentDay,cigaretteHistory);
  main.innerHTML+=`<section class="tile cigarette-log">
    <div class="section-head"><div><h2>${label}</h2><p class="muted">${count===undefined?'No entry yet':`${count} cigarette${count===1?'':'s'} recorded`}</p></div>
      <label>Date<input id="cigarette-date" type="date" value="${esc(day)}" max="${currentDay}"></label></div>
    <form id="cigarette-count" class="cigarette-form">
      <label>Daily count<input type="number" name="count" inputmode="numeric" min="0" step="1" required value="${count??''}" placeholder="Enter total"></label>
      <button type="submit" class="primary">Save count</button>
      <button type="button" class="secondary" data-action="cigarette:add" aria-label="Add one cigarette">+1</button>
    </form>
  </section>
  <section class="tile cigarette-log">
    <div class="section-head"><h2>Daily history</h2><div class="segmented" role="group" aria-label="Cigarette history period">
      ${[7,30].map(n=>`<button data-action="cigarette-history:${n}" aria-pressed="${n===cigaretteHistory}">${n} days</button>`).join('')}</div></div>
    <div class="habit-comparison cigarette-stats">
      <div><small>Total cigarettes</small><strong>${summary.recorded?summary.total:'—'}</strong></div>
      <div><small>Days logged</small><strong>${summary.recorded}/${cigaretteHistory}</strong></div>
      <div><small>Smoke-free days</small><strong>${summary.smokeFree}</strong></div></div>
    <ul class="cigarette-days">${summary.rows.map(({day:date,count:n})=>`<li>
      <button data-action="cigarette-date:${date}" ${date===day?'aria-current="date"':''}><span>${historyDate.format(new Date(date))}</span>
      <span class="${n===undefined?'muted':''}">${n===undefined?'No entry':n===0?'Smoke-free':`${n} cigarette${n===1?'':'s'}`}</span></button></li>`).join('')}</ul>
  </section>`;
  $('cigarette-date').onchange=e=>{
    if(!validLogDate(e.target.value)||e.target.value>currentDay){e.target.value=day;return;}
    cigaretteDay=e.target.value;render();
  };
  $('cigarette-count').onsubmit=async e=>{
    e.preventDefault();
    const raw=e.currentTarget.elements.count.value;
    if(!raw||saving)return;
    try{await saveCigaretteCount(day,Number(raw));}catch(error){toast(error.message);}
  };
}
async function saveCigaretteCount(day,count){
  if(!validLogDate(day)||day>dateKey()||!validCigaretteCount(count))throw new Error('Enter a whole number of cigarettes for today or an earlier date.');
  await modify(next=>{next.cigarettes??={};next.cigarettes[day]=count;});
  toast('Daily count saved.');
}
function renderHabits(){
  const habits=[...data.habits].sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99'));
  main.innerHTML+=`<div class="segmented habit-tabs" role="group" aria-label="Habit view">
    <button data-action="habit-view:today" aria-pressed="${habitView==='today'}">Today</button>
    <button data-action="habit-view:consistency" aria-pressed="${habitView==='consistency'}">Consistency</button>
    <button data-action="habit-view:cigarettes" aria-pressed="${habitView==='cigarettes'}">Cigarette log</button></div>`;
  if(habitView==='cigarettes'){renderCigarettes();return;}
  if(habitView==='consistency'){
    const count=reviewPeriods[habitRange];
    main.innerHTML+=`<section class="tile habit-review"><div class="segmented" role="group" aria-label="Consistency period">
      ${Object.keys(reviewPeriods).map(key=>`<button data-action="habit-range:${key}" aria-pressed="${key===habitRange}">${key[0].toUpperCase()+key.slice(1)}</button>`).join('')}
      </div><p class="habit-footnote muted">Last ${count} days. Today counts after you check in. On time means checking in by the scheduled minute. Earlier check-ins without a recorded time count toward consistency.</p></section>
      <div class="habit-grid">${habits.map(h=>consistencyCard(h,count)).join('')||section('My habits',null,blank('Add a habit to start tracking.'))}</div>`;
    return;
  }
  const due=habits.filter(h=>scheduled(h,currentDay)), complete=due.filter(h=>h.logs.includes(currentDay)).length;
  main.innerHTML+=`<section class="tile habit-overview"><div><h2>Today</h2><p>${complete} of ${due.length} habits completed</p>${due.length?meter(complete/due.length*100):''}</div>${button('Add habit','edit:habits','primary')}</section>
    <section class="tile habit-notifications"><h2>Habit notifications</h2><div id="habit-push" aria-live="polite">Checking device settings…</div><small>Reminder times use Maldives time.</small></section>
    <div class="habit-grid">${habits.map(habitCard).join('')||section('My habits',null,blank('Add a habit and choose its schedule.'))}</div>`;
  refreshPushPanel();
}
function goalRow(g){
  return row(g.title,`${g.progress}% · ${g.category}${g.due?' · '+g.due:''}${g.next?' · '+g.next:''}${g.archived?' · Archived':''}`,edit('goals',g.id));
}
function savingsRows(hide=false){
  return data.savings.map(s=>{
    const saved=savedFor(s.id,data.transactions), currency=currencyOf(s);
    const percent=Math.round(saved/s.amount*100);
    const format = amount => hide?visible(amount,currency):money(amount,currency);
    const plan=savingsPlan(s,saved,currentDay);
    let guidance;
    switch(plan.status){
      case 'reached': guidance='Goal reached';break;
      case 'undated': guidance='Set a target date to calculate monthly savings.';break;
      case 'overdue': guidance=`Target date passed · ${format(plan.remaining)} remaining`;break;
      case 'due': guidance=`Due this month · ${format(plan.remaining)} remaining`;break;
      case 'monthly': guidance=`<strong>${format(plan.amount)}</strong> per month <small>${plan.months} monthly deposits starting this month</small>`;break;
    }
    const deposits=hide?[]:data.transactions.filter(t=>t.goal===s.id&&t.direction==='contribution'&&t.date<=currentDay);
    const latest=deposits.reduce((last,t)=>!last||t.date>=last.date?t:last,null);
    const deposit=hide?'':button('Record deposit',`deposit:${s.id}`,'primary');
    return row(s.title,`${format(saved)} saved of ${format(s.amount)} · ${percent}%${s.due?' · '+s.due:''}`,edit('savings',s.id))+
      meter(percent)+`<p class="savings-plan">${guidance}</p>`+
      (hide?'':`<div class="savings-deposit"><small>${latest?`Last deposit · ${format(latest.amount)} · ${esc(latest.date)}`:''}</small>${deposit}</div>`);
  }).join('')||blank('No savings goals yet.');
}
function render(){
  if(!data)return;
  main.onkeydown=null;
  const page=route();
  $('nav').innerHTML=Object.keys(pages).map(id=>navLink(id,page)).join('');
  $('dock-links').innerHTML=dockPages.map(id=>navLink(id,page)).join('');
  $('mobile-nav').innerHTML=['journal','settings'].map(id=>navLink(id,page)).join('');
  $('mobile-dock').hidden=false;
  menuButton.classList.toggle('current',!dockPages.includes(page));
  main.dataset.page=page;
  main.innerHTML=`<header class="top"><div><p class="eyebrow muted">${todayLabel()}</p><h1>${page==='dashboard'?'Your overview':pages[page]}</h1></div>${page==='dashboard'?`<div class="actions">${button('Add transaction','edit:transactions','primary')}</div>`:''}</header>`;
  if(page==='dashboard'){
    const q=dailyQuote(currentDay), month=currentDay.slice(0,7);
    const reports=new Map(currencies.map(c=>[c,totals(month,c)]));
    const due=data.habits.filter(h=>scheduled(h,currentDay));
    const spending=b=>reports.get(currencyOf(b)).categories.get(b.category)||0;
    const alerts=data.budgets.filter(b=>b.month===month&&spending(b)>=b.amount*.8);
    main.innerHTML+=`<section class="quote">
      <p class="eyebrow">Daily Islamic reflection</p>
      <blockquote>${esc(q.text)}</blockquote>
      <p class="quote-reflection">${esc(q.reflection)}</p>
      <a href="${q.url}" target="_blank" rel="noopener noreferrer">Read Qur’an ${q.ref} <span aria-hidden="true">↗</span></a>
    </section>
    <section class="overview-money" aria-labelledby="overview-money-title">
      <div class="section-head"><h2 id="overview-money-title">Money this month</h2><a class="text-link" href="#money">View money <span aria-hidden="true">↗</span></a></div>
      ${currencies.filter(c=>c==='MVR'||data.accounts.some(a=>currencyOf(a)===c)).map(c=>`<div class="overview-currency"><h3>${c}</h3>${statsTiles(reports.get(c),c,true)}</div>`).join('')}
    </section>
    <div class="grid overview-grid">
      ${section('Today’s habits',add('habits'),due.map(h=>habitRow(h)).join('')||blank('No habits scheduled today.'))}
      ${section('Goals in progress',add('goals'),data.goals.filter(g=>!g.archived&&g.progress<100).slice(0,3).map(goalRow).join('')||blank('No active goals yet.'))}
      ${section('Savings goals',add('savings'),savingsRows(true))}
      ${section('Budget alerts','',alerts.map(b=>row(b.category+' · '+currencyOf(b),(spending(b)>b.amount?'Over budget':'At or near limit'))).join('')||blank('No budget alerts this month.'))}
    </div>`;
  }
  if(page==='goals') main.innerHTML+=section('My goals',add('goals'),data.goals.map(goalRow).join('')||blank('Add a goal and choose your next action.'));
  if(page==='habits') renderHabits();
  if(page==='journal') main.innerHTML+=section('Private entries',add('journal'),[...data.journal].sort((a,b)=>b.date.localeCompare(a.date)).map(j=>`<article>${row(j.date,'',edit('journal',j.id))}<p class="journal">${esc(j.note)}</p></article>`).join('')||blank('What went well today? What would you like to do differently?'));
  if(page==='money') renderMoney();
  if(page==='settings')main.innerHTML+=`<div class="settings-layout">
    ${section('Security',null,`
      ${row('App PIN',pinEnabled?'Enabled · locks when you reopen the app.':'Require a six-digit PIN when you reopen the app.',button(pinEnabled?'Change PIN':'Set up PIN','edit:pin'))}
      ${pinEnabled?row('Lock workspace','Require your PIN now.',button('Lock now','pin-lock')):''}
      ${row(emailLogin?'Password':'Gmail sign-in',emailLogin?'Update your Steady Days password.':'Use your Gmail address with a separate app password.',button(emailLogin?'Change password':'Set up Gmail sign-in','credentials'))}
      ${row('Sign out','End this session on this device.',button('Sign out','logout'))}`)}
    ${section('Reports & backups',null,`
      ${row('Money report','Transactions, account balances, savings goals and budgets.',button('Download Excel','excel','primary'))}
      ${row('Workspace backup','Download all your workspace data as a JSON file.',button('Export JSON','json'))}`)}
    ${section('Preferences',null,row('Dashboard amounts',data.hidden?'Hidden':'Visible',button(data.hidden?'Show amounts':'Hide amounts','privacy')))}
    ${section('Delete data',null,row('Delete all records','Requires your account password.',button('Delete records','purge','danger')))}
  </div>`;
}
function filtered(){
  return byCurrency(filter.currency).filter(t=>t.date.startsWith(filter.month)&&(!filter.type||t.type===filter.type)&&(!filter.account||[t.account,t.destination].includes(filter.account))&&(!filter.category||t.category===filter.category)&&(!filter.search||[t.note,t.category,t.type,titleFor(t.account),titleFor(t.destination)].some(v=>v?.toLowerCase().includes(filter.search.toLowerCase())))).sort((a,b)=>b.date.localeCompare(a.date));
}
const options = (items, selected) => items.map(item=>{
  const [v,l]=Array.isArray(item)?item:[item,item];
  return `<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(l)}</option>`;
}).join('');
const moneyViews = { transactions:'Transactions', stats:'Statistics', accounts:'Accounts', planning:'Planning' };
const chartColors = ['#367d62','#c27746','#6985b4','#9871a5','#ac8738','#408c91','#989853','#b86470'];
const monthName = month => new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01'));
const dayName = day => new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(day));
let moneyView='transactions', reportType='expense', transactionView='daily', calendarDay='';

function transactionGroups(){
  const grouped=Map.groupBy(filtered().filter(t=>!calendarDay||t.date===calendarDay),t=>t.date);
  return [...grouped].map(([day,items])=>{
    const m=monthly(items,day), c=filter.currency;
    return `<section class="ledger-day"><div class="ledger-day-head"><h3>${dayName(day)}</h3>
      <span class="credit">+${money(m.income,c)}</span><span class="debit">−${money(m.expense,c)}</span></div>
      ${items.map(t=>`<button class="ledger-entry" data-action="edit:transactions:${esc(t.id)}">
        <span><strong>${esc(t.note||t.category||'Transfer')}</strong><small>${esc([t.note&&t.category,titleFor(t.account),t.type==='transfer'?'→ '+titleFor(t.destination):''].filter(Boolean).join(' · '))}</small></span>
        <span class="${t.type==='income'?'credit':t.type==='expense'?'debit':'muted'}">${t.type==='income'?'+':t.type==='expense'?'−':''}${money(t.amount,c)}</span>
      </button>`).join('')}</section>`;
  }).join('')||blank('No transactions for this selection.');
}
function calendar(){
  const first=filter.month+'-01', start=new Date(first), count=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
  const days=new Set(filtered().map(t=>t.date));
  return `<div class="ledger-calendar" aria-label="Transaction calendar">
    ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<small>${d}</small>`).join('')}
    ${'<span></span>'.repeat(start.getUTCDay())}
    ${Array.from({length:count},(_,i)=>{
      const day=shift(first,i);
      return `<button type="button" data-action="date:${day}" aria-label="${dayName(day)}${days.has(day)?', has transactions':''}" aria-pressed="${calendarDay===day}">${i+1}${days.has(day)?'<i></i>':''}</button>`;
    }).join('')}
  </div>`;
}
function renderMoney(){
  const c=filter.currency, m=totals(filter.month,c);
  main.innerHTML+=`<div class="money-workspace">
    <div class="money-toolbar">
      <div class="period-control">
        <button type="button" data-action="month:prev" aria-label="Previous month">‹</button>
        <input id="month" type="month" aria-label="Report month" value="${esc(filter.month)}">
        <button type="button" data-action="month:next" aria-label="Next month">›</button>
      </div>
      <label class="currency-control"><span>Currency</span><select id="report-currency">${options(currencies,c)}</select></label>
    </div>
    <nav class="money-nav" aria-label="Money sections">${Object.entries(moneyViews).map(([key,label])=>
      `<button type="button" data-action="money:${key}" aria-pressed="${key===moneyView}">${label}</button>`).join('')}</nav>
    <div id="money-content"></div>
  </div>`;
  $('report-currency').onchange=e=>{filter.currency=e.target.value;filter.account='';calendarDay='';render();};
  $('month').onchange=e=>{if(/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value)){filter.month=e.target.value;calendarDay='';render();}};
  const body=$('money-content');
  if(moneyView==='transactions'){
    const cats=[...new Set([...categories,...data.transactions.map(t=>t.category).filter(Boolean)])];
    body.innerHTML=statsTiles(m,c)+`<section class="tile ledger-panel">
      <div class="section-head"><div class="segmented" aria-label="Transaction view">${[['daily','Daily'],['calendar','Calendar']].map(([id,label])=>`<button data-action="layout:${id}" aria-pressed="${transactionView===id}">${label}</button>`).join('')}</div>
      <div class="actions">${button('Excel','transaction-excel')}${button('Export CSV','csv')}${button('+ Add transaction','edit:transactions','primary')}</div></div>
      <details class="ledger-filters" ${filter.search||filter.account||filter.category||filter.type?'open':''}><summary>Search and filters</summary>
      <div class="filters"><label>Type<select id="type-filter">${options([['','All types'],['expense','Expenses'],['income','Income'],['transfer','Transfers']],filter.type)}</select></label><label>Search<input id="search" value="${esc(filter.search)}" placeholder="Note, account or type"></label>
      <label>Account<select id="account-filter">${options([['','All accounts'],...data.accounts.filter(a=>currencyOf(a)===c).map(a=>[a.id,a.title])],filter.account)}</select></label>
      <label>Category<select id="category-filter">${options([['','All categories'],...cats],filter.category)}</select></label></div></details>
      <div id="calendar-slot"></div><div id="transactions"></div></section>`;
    const update=()=>{
      $('calendar-slot').innerHTML=transactionView==='calendar'?calendar():'';
      $('transactions').innerHTML=transactionGroups();
    };
    for(const [id,key] of [['type-filter','type'],['search','search'],['account-filter','account'],['category-filter','category']]) $(id).oninput=e=>{filter[key]=e.target.value;update();};
    update();
  }
  if(moneyView==='stats') renderStatistics(body,m,c);
  if(moneyView==='accounts'){
    const accounts=data.accounts.filter(a=>currencyOf(a)===c);
    const balances=accounts.map(a=>[a,accountsBalance(a,data.transactions)]);
    body.innerHTML=`<div class="money-balance"><small>Total account balance · ${c}</small><h2>${money(balances.reduce((sum,[,amount])=>sum+amount,0),c)}</h2></div>`+
      section('Accounts',add('accounts'),balances.map(([a,n])=>row(a.title,`${money(n,c)} · ${a.kind}${a.archived?' · Archived':''}`,edit('accounts',a.id))).join('')||blank('No accounts in this currency.'));
  }
  if(moneyView==='planning'){
    const budgets=data.budgets.filter(b=>b.month===filter.month&&currencyOf(b)===c);
    body.innerHTML=`<div class="grid">${section('Monthly budgets',add('budgets')+' '+button('Copy prior month','copy'),budgets.map(b=>{
      const spent=m.categories.get(b.category)||0, balance=b.amount-spent;
      return row(b.category,`${money(spent,c)} of ${money(b.amount,c)} · ${balance>=0?money(balance,c)+' remaining':money(-balance,c)+' over'}${spent>=b.amount*.8&&balance>=0?' · At or near limit':''}`,edit('budgets',b.id))+meter(spent/b.amount*100);
    }).join('')||blank('Add a monthly spending limit.'))}
    ${section('Savings goals',add('savings'),savingsRows())}</div>`;
  }
}
function renderStatistics(body,m,c){
  const prior=totals(shift(filter.month+'-01',-1).slice(0,7),c);
  const groups=Map.groupBy(byCurrency(c).filter(t=>t.date.startsWith(filter.month)&&t.type===reportType),t=>t.category);
  const parts=[...groups].map(([name,items])=>[name,items.reduce((sum,t)=>sum+t.amount,0)]).sort((a,b)=>b[1]-a[1]);
  const total=m[reportType];
  body.innerHTML=`<section class="tile ledger-panel">
    <div class="segmented stat-switch" aria-label="Statistics type">${[['expense','Expenses'],['income','Income']].map(([type,label])=>
      `<button data-action="report:${type}" aria-pressed="${type===reportType}"><span>${label}</span><strong>${money(m[type],c)}</strong></button>`).join('')}</div>
    <div class="chart-layout"><figure class="category-chart"><canvas width="480" height="480" aria-label="${reportType==='expense'?'Expenses':'Income'} by category. Values are listed alongside the chart." role="img"></canvas>
      <figcaption><small>${reportType==='expense'?'Total expenses':'Total income'}</small><strong>${money(total,c)}</strong></figcaption></figure>
    <div><h2>${monthName(filter.month)} breakdown</h2>
    ${parts.map(([name,n],i)=>`<button class="chart-row" data-action="category:${esc(encodeURIComponent(name))}"><span class="chart-swatch swatch-${i%chartColors.length}"></span><span>${esc(name)}</span><small>${(n/total*100).toFixed(1)}%</small><strong>${money(n,c)}</strong></button>`).join('')||blank('No transactions in this category breakdown.')}
    <p class="comparison">Previous month · ${money(prior[reportType],c)}</p></div></div></section>`;
  const ctx=body.querySelector('canvas').getContext('2d');
  let angle=-Math.PI/2;
  for(const [index, [,amount]] of (parts.length?parts:[['',1]]).entries()){
    const arc=2*Math.PI*(total?amount/total:1);
    ctx.beginPath();
    ctx.arc(240,240,192,angle,angle+arc);
    ctx.strokeStyle=total?chartColors[index%chartColors.length]:'#e3e8df';
    ctx.lineWidth=58;
    ctx.stroke();
    angle+=arc;
  }
}
const input=(label,name,value='',type='text',extra='')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const select=(label,name,values,value)=>`<label>${label}<select name="${name}">${options(values,value)}</select></label>`;
const note=(label,value,max)=>`<label>${label}<textarea name="note" maxlength="${max}" ${max>500?'required':''}>${esc(value??'')}</textarea></label>`;
const check=(label,name,value)=>`<label><span><input name="${name}" type="checkbox" ${value?'checked':''}> ${label}</span></label>`;
const cash=(label,name,v='',zero=false)=>input(label,name,v===''?'':v/100,'number',`required min="${zero?-1000000000:.01}" max="1000000000" step="0.01" inputmode="decimal"`);
function open(kind,id){
  const old=data[kind]?.find(x=>x.id===id)||{};
  const goal=kind==='deposit'&&data.savings.find(s=>s.id===id);
  const depositAccounts=goal?data.accounts.filter(a=>!a.archived&&currencyOf(a)===currencyOf(goal)):[];
  if(kind==='deposit'&&!goal)return;
  if(goal&&!depositAccounts.length)throw new Error(`Add an active ${currencyOf(goal)} account first under Money → Accounts.`);
  if(kind==='transactions'&&!id&&!data.accounts.some(a=>!a.archived)){toast('Create an active account first.');return open('accounts');}
  editing={kind,old,goal};
  $('form-title').textContent=kind==='deposit'?'Record deposit':kind==='pin'?(pinEnabled?'Change PIN':'Set up PIN'):kind==='credentials'?(emailLogin?'Change password':'Set up Gmail sign-in'):kind==='purge'?'Delete all records':(id?'Edit ':'Add ')+names[kind];
  $('form-error').textContent='';
  $('remove').hidden=!id||kind==='deposit';
  $('remove').textContent=kind==='accounts'?'Delete account':'Delete';
  const title=input('Name','title',old.title,'text','required maxlength="120"');
  const due=input('Target date','due',old.due,'date');
  const html={
    goals:()=>title+select('Category','category',['Faith','Health','Learning','Career','Finance','Other'],old.category)+due+input('Next action','next',old.next,'text','maxlength="500"')+input('Progress %','progress',old.progress??0,'number','min="0" max="100" required')+check('Archived','archived',old.archived),
    habits:()=>title+input('Time (Maldives)','time',old.time,'time')+check('Send a reminder','reminder',old.reminder)+`<fieldset><legend>Scheduled days</legend>${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>`<label><input type="checkbox" name="days" value="${i}" ${!id||old.days.includes(i)?'checked':''}>${d}</label>`).join('')}</fieldset>`,
    journal:()=>input('Date','date',old.date||currentDay,'date','required')+note('Reflection',old.note,10000),
    accounts:()=>title+select('Account type','kind',['Cash','Bank','Savings'],old.kind)+select('Currency','currency',currencies,old.id?currencyOf(old):filter.currency)+cash('Opening balance','opening',old.opening??0,true)+check('Archived','archived',old.archived),
    budgets:()=>input('Month','month',old.month||filter.month,'month','required')+select('Category','category',[...new Set([...categories,...data.transactions.map(t=>t.category),old.category].filter(Boolean))],old.category)+select('Currency','currency',currencies,old.id?currencyOf(old):filter.currency)+cash('Monthly limit','amount',old.amount),
    savings:()=>title+select('Currency','currency',currencies,old.id?currencyOf(old):filter.currency)+cash('Target amount','amount',old.amount)+due,
    deposit:()=>{
      const accounts=depositAccounts.map(a=>[a.id,a.title]);
      const destination=depositAccounts.find(a=>a.kind==='Savings')?.id||accounts[0][0];
      return `<p class="muted">${esc(goal.title)}</p>`+cash(`Deposit amount (${currencyOf(goal)})`,'amount')+
        input('Date','date',currentDay,'date','required')+
        select('Deposit into','destination',accounts,destination)+
        `<label>Money from<select name="account" required>${options([['','Choose a source'],['external','Outside my Steady Days accounts'],...accounts],'')}</select></label>`+
        note('Note',undefined,500);
    },
    transactions:()=>{
      const accountList=data.accounts.filter(a=>!a.archived||[old.account,old.destination].includes(a.id)).map(a=>[a.id,a.title+' ('+currencyOf(a)+')']);
      return `<div class="segmented transaction-types" role="group" aria-label="Transaction type">${['expense','income','transfer'].map(type=>`<label><input type="radio" name="type" value="${type}" ${type===(old.type||'expense')?'checked':''}><span>${type}</span></label>`).join('')}</div>`+input('Date','date',old.date||currentDay,'date','required')+cash('Amount','amount',old.amount)+select('Account','account',accountList,old.account||accountList.find(([id])=>accountCurrency(id)===filter.currency)?.[0])
        +`<div id="dest">${select('Destination account','destination',accountList,old.destination)}</div><div id="cat">${input('Category','category',old.category||'Other','text','maxlength="120" list="transaction-categories"')+`<datalist id="transaction-categories">${options([...new Set([...categories,...data.transactions.map(t=>t.category).filter(Boolean)])])}</datalist>`}</div>`
        +`<details class="allocation"> <summary>Savings allocation</summary>`+select('Savings goal','goal',[['','No allocation'],...data.savings.map(s=>[s.id,s.title+' ('+currencyOf(s)+')'])],old.goal)+select('Savings direction','direction',['contribution','withdrawal'],old.direction)+'</details>'+note('Note',old.note,500);
    },
    pin:()=>input('Account password','password','','password','required autocomplete="current-password"')+
      input('New six-digit PIN','pin','','password','inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"')+
      input('Confirm PIN','confirmPin','','password','inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"')+
      (pinEnabled?check('Turn off PIN instead','removePin',false):''),
    credentials:()=>(
      (emailLogin?'':input('Gmail address','email','','email','required autocomplete="username" autocapitalize="none"'))+
      input(emailLogin?'Current password':'Current owner passphrase','currentPassword','','password','required autocomplete="current-password"')+
      input('New password (at least 14 characters)','password','','password','required minlength="14" maxlength="128" autocomplete="new-password"')+
      input('Confirm new password','confirmPassword','','password','required minlength="14" maxlength="128" autocomplete="new-password"')+
      '<p class="muted">Saving signs you out on all devices.</p>'
    ),
    purge:()=>'<p>This permanently deletes all workspace records and signs out every session.</p>'+input(emailLogin?'Steady Days password':'Owner passphrase','password','','password','required autocomplete="current-password"')
  };
  dialog.classList.toggle('transaction-editor',kind==='transactions');
  $('fields').innerHTML=html[kind]();
  if(kind==='transactions'){
    const type=editor.elements.type;
    const update=()=>{
      const source=editor.elements.account.value, currency=accountCurrency(source);
      editor.elements.amount.previousSibling.textContent='Amount ('+currency+')';
      $('dest').hidden=type.value!=='transfer';
      $('cat').hidden=type.value==='transfer';
      const dest=editor.elements.destination, goal=editor.elements.goal;
      for(const o of dest.options)o.disabled=o.value===source||accountCurrency(o.value)!==currency;
      if(dest.selectedOptions[0]?.disabled)dest.value=Array.from(dest.options).find(o=>!o.disabled)?.value||'';
      for(const o of goal.options)o.disabled=!!o.value&&currencyOf(data.savings.find(s=>s.id===o.value))!==currency;
      if(goal.selectedOptions[0]?.disabled)goal.value='';
    };
    editor.elements.account.onchange=update;
    if(old.destination)editor.elements.destination.value=old.destination;
    for(const choice of type)choice.onchange=update;
    $('fields').querySelector('.allocation').open=!!old.goal;
    update();
  }
  if(goal){
    const source=editor.elements.account, destination=editor.elements.destination;
    const update=()=>{
      for(const option of source.options)option.disabled=option.value===destination.value;
      if(source.value===destination.value)source.value='';
    };
    destination.onchange=update;update();
  }
  if(kind==='pin'&&pinEnabled){
    const {removePin,pin,confirmPin}=editor.elements;
    removePin.onchange=()=>{pin.disabled=removePin.checked;confirmPin.disabled=removePin.checked;};
  }
  if(kind==='habits'){
    const time=editor.elements.time, reminder=editor.elements.reminder;
    const sync=()=>{time.required=reminder.checked;};
    reminder.onchange=sync;sync();
  }
  dialog.showModal();
}
async function commit(next){
  if(saving) throw new Error('A save is already in progress.');
  saving=true;
  const generation=viewGeneration;
  try {
    const result=await api('PUT',{revision,data:next});
    if(generation===viewGeneration){revision=result.revision;data=next;render();}
  }
  finally { saving=false; }
}
async function modify(fn){const next=structuredClone(data);fn(next);await commit(next);}
const clean = (record,keys)=>Object.fromEntries(keys.map(k=>[k,String(record[k]??'').trim()]));
editor.onsubmit=async e=>{
  e.preventDefault();
  const submit=editor.querySelector('[type=submit]');
  if(submit.disabled)return;
  submit.disabled=true;
  $('remove').disabled=true;
  const form=new FormData(editor), v=Object.fromEntries(form);
  const {kind,old,goal}=editing;
  const amount=k=>Math.round(Number(v[k])*100);
  try{
    if(kind==='pin'){
      const removePin=form.has('removePin');
      if(!removePin&&v.pin!==v.confirmPin)throw new Error('The PINs do not match.');
      const generation=viewGeneration;
      const result=await api('POST',{password:v.password,pin:v.pin},removePin?'pin-reset':'pin-set');
      if(generation!==viewGeneration)return;
      unlockToken=result.unlock||'';
      pinEnabled=!removePin;
      editor.reset();dialog.close();render();
      toast(removePin?'App PIN turned off.':'App PIN saved.');
      return;
    }
    if(kind==='credentials'){
      if(v.password!==v.confirmPassword)throw new Error('The new passwords do not match.');
      await api('POST',{email:v.email,currentPassword:v.currentPassword,password:v.password},'credentials');
      editor.reset();dialog.close();emailLogin=true;login();toast('Sign in with your Gmail address and new password.');return;
    }
    if(kind==='purge'){
      await api('DELETE',{password:v.password});
      dialog.close();login();return;
    }
    const fields={
      goals:()=>({...clean(v,['title','category','due','next']),progress:Number(v.progress),archived:form.has('archived')}),
      habits:()=>{
        const days=form.getAll('days').map(Number);
        if(!days.length)throw new Error('Choose at least one day.');
        const start=old.start||currentDay;
        const logs=old.logs||[];
        let schedules=old.schedules;
        if(old.id&&(days.length!==old.days.length||days.some(day=>!old.days.includes(day)))){
          const from=logs.includes(currentDay)?shift(currentDay,1):currentDay;
          schedules=(schedules||[{from:start,days:old.days}]).filter(entry=>entry.from<from);
          schedules.push({from,days});
        }
        return {...clean(v,['title','time']),reminder:form.has('reminder'),days,start,logs,checkins:old.checkins||{},...(schedules?{schedules}:{})};
      },
      journal:()=>clean(v,['date','note']),
      accounts:()=>({...clean(v,['title','kind','currency']),opening:amount('opening'),archived:form.has('archived')}),
      budgets:()=>({...clean(v,['month','category','currency']),amount:amount('amount')}),
      savings:()=>({...clean(v,['title','due','currency']),amount:amount('amount')}),
      deposit:()=>{
        if(!v.account||v.account===v.destination)throw new Error('Choose a different source account.');
        const external=v.account==='external';
        return {
          ...clean(v,['date','note']),amount:amount('amount'),goal:goal.id,direction:'contribution',
          type:external?'income':'transfer',account:external?v.destination:v.account,
          destination:external?'':v.destination,category:external?'Savings deposit':''
        };
      },
      transactions:()=>{
        if(v.type==='transfer'&&(!v.destination||v.account===v.destination||accountCurrency(v.account)!==accountCurrency(v.destination)))throw new Error('Choose a different account in the same currency.');
        return {...clean(v,['type','date','account','goal','direction','note']),amount:amount('amount'),destination:v.type==='transfer'?v.destination:'',category:v.type==='transfer'?'':v.category.trim()||'Other'};
      }
    };
    const record={id:old.id||crypto.randomUUID(),...fields[kind]()};
    await modify(next=>{
      if(kind==='accounts'&&old.id&&currencyOf(old)!==record.currency&&next.transactions.some(t=>t.account===old.id||t.destination===old.id))throw new Error('Create a new account to use a different currency. This account has transactions.');
      if(kind==='savings'&&old.id&&currencyOf(old)!==record.currency&&next.transactions.some(t=>t.goal===old.id))throw new Error('This goal has linked transactions. Remove the links before changing currency.');
      if(kind==='budgets'&&next.budgets.some(b=>b.id!==record.id&&b.month===record.month&&b.category===record.category&&currencyOf(b)===record.currency))throw new Error('A budget already exists for that category and month.');
      const records=next[goal?'transactions':kind];
      const i=records.findIndex(x=>x.id===record.id);
      if(i<0)records.push(record);else records[i]=record;
    });
    dialog.close();toast(goal?'Deposit recorded.':'Saved.');
  }catch(err){$('form-error').textContent=err.message;}
  finally{submit.disabled=false;$('remove').disabled=false;}
};
$('close').onclick=()=>dialog.close();
$('remove').onclick=async ()=>{
  if(saving)return;
  const {kind,old}=editing;
  const linkedTransactions=kind==='accounts'
    ? data.transactions.filter(t=>t.account===old.id||t.destination===old.id)
    : [];
  const linked=(kind==='transactions'&&old.goal)||(kind==='savings'&&data.transactions.some(t=>t.goal===old.id))
    ||linkedTransactions.some(t=>t.goal);
  const affected=linkedTransactions.length;
  const message=kind==='accounts'
    ? `Permanently delete “${old.title}” from Steady Days?${affected?` This will also remove ${affected} linked transaction${affected===1?'':'s'}, including any transfers. Other account balances and reports will reflect those removals.`:''}`
    : 'Delete this '+names[kind]+'?';
  if(!confirm(message+(linked?' Linked savings progress will be updated.':'')))return;
  $('remove').disabled=true;
  const submit=editor.querySelector('[type=submit]');
  submit.disabled=true;
  try{
    await modify(next=>{
      next[kind]=next[kind].filter(x=>x.id!==old.id);
      if(kind==='accounts')next.transactions=next.transactions.filter(t=>t.account!==old.id&&t.destination!==old.id);
      if(kind==='savings')for(const t of next.transactions)if(t.goal===old.id)t.goal='';
    });
    if(kind==='accounts'&&filter.account===old.id)filter.account='';
    dialog.close();toast(kind==='accounts'?'Account deleted.':'Deleted.');
  }catch(e){$('form-error').textContent=e.message;}
  finally{$('remove').disabled=false;submit.disabled=false;}
};
function download(name,content,type){
  const url=URL.createObjectURL(content instanceof Blob?content:new Blob([content],{type}));
  const a=document.createElement('a');a.href=url;a.download=name;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportCSV(){
  const quote=value=>{let s=String(value??'');if(/^[\s]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
  const rows=[['Date','Type','Account','Destination','Category','Currency','Amount','Note'],...filtered().filter(t=>!calendarDay||t.date===calendarDay).map(t=>[t.date,t.type,titleFor(t.account),titleFor(t.destination),t.category,accountCurrency(t.account),(t.amount/100).toFixed(2),t.note])];
  download('transactions-'+filter.month+'-'+filter.currency+'.csv',rows.map(r=>r.map(quote).join(',')).join('\r\n'),'text/csv;charset=utf-8');
}
main.addEventListener('click',async e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(!action||!data||saving)return;
  const [cmd,kind,id]=action.split(':');
  try{
    if(cmd==='habit-view'){habitView=kind;render();}
    if(cmd==='cigarette-history'){cigaretteHistory=Number(kind);render();}
    if(cmd==='cigarette-date'){cigaretteDay=kind;render();}
    if(cmd==='cigarette'){
      refreshDay();
      const day=cigaretteDay||currentDay;
      await saveCigaretteCount(day,(data.cigarettes?.[day]??0)+1);
    }
    if(cmd==='habit-range'){habitRange=kind;render();}
    if(cmd==='notify')await manageNotifications(kind);
    if(cmd==='money'){moneyView=kind;render();}
    if(cmd==='month'){
      const first=filter.month+'-01';
      filter.month=kind==='prev'?shift(first,-1).slice(0,7):shift(first,31).slice(0,7);
      calendarDay='';render();
    }
    if(cmd==='layout'){transactionView=kind;calendarDay='';render();}
    if(cmd==='date'){calendarDay=calendarDay===kind?'':kind;render();}
    if(cmd==='report'){reportType=kind;render();}
    if(cmd==='category'){filter.category=decodeURIComponent(kind);filter.type=reportType;filter.search='';filter.account='';calendarDay='';moneyView='transactions';transactionView='daily';render();}
    if(cmd==='edit')open(kind,id);
    if(cmd==='deposit')open('deposit',kind);
    if(cmd==='habit'){
      const now=new Date(), day=dateKey(now);
      if(day!==currentDay){refreshDay();return;}
      await modify(next=>{
        const h=next.habits.find(h=>h.id===kind);
        if(!h||!scheduled(h,day))return;
        h.checkins??={};
        if(h.logs.includes(day)){
          h.logs=h.logs.filter(d=>d!==day);
          delete h.checkins[day];
        }else{
          h.logs.push(day);
          h.checkins[day]={at:habitClock(now),due:h.time||''};
        }
      });
    }
    if(cmd==='privacy')await modify(next=>{next.hidden=!next.hidden;});
    if(cmd==='pin-lock')lockWorkspace();
    if(cmd==='excel')download('steady-days-money-report-'+currentDay+'.xlsx',financeReport(data));
    if(cmd==='transaction-excel'){
      const transactions=filtered().filter(t=>!calendarDay||t.date===calendarDay);
      download('transactions-'+filter.month+'-'+filter.currency+'.xlsx',workbook([['Transactions',transactionRows(data,transactions)]]));
    }
    if(cmd==='csv')exportCSV();
    if(cmd==='json')download('steady-days-backup.json',JSON.stringify(data,null,2),'application/json');
    if(cmd==='logout'){await api('POST',null,'logout');login();}
    if(cmd==='credentials')open('credentials');
    if(cmd==='purge')open('purge');
    if(cmd==='copy'){
      const prior=shift(filter.month+'-01',-1).slice(0,7);
      const available=data.budgets.filter(b=>b.month===prior&&currencyOf(b)===filter.currency&&!data.budgets.some(x=>x.month===filter.month&&x.category===b.category&&currencyOf(x)===filter.currency));
      if(!available.length){toast('No additional budgets to copy.');return;}
      await modify(next=>next.budgets.push(...available.map(b=>({...b,id:crypto.randomUUID(),month:filter.month}))));
      toast('Budget limits copied.');
    }
  }catch(err){toast(err.message);}
});
function refreshDay(){
  const day=dateKey();
  if(day!==currentDay){
    if(filter.month===currentDay.slice(0,7))filter.month=day.slice(0,7);
    currentDay=day;render();
  }
}
window.addEventListener('hashchange',()=>{
  render();
  if(data && mobileLayout.matches){
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&pinEnabled)lockWorkspace();
  else refreshDay();
});
window.addEventListener('pagehide',()=>{if(pinEnabled)lockWorkspace();});
setInterval(refreshDay,1000);
load();
