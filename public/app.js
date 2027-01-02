import { mountReading, mergeReadingProgress, mountCareerDictionary, mountBookYear, booksToday, openBooks, BOOK_TOTAL } from './reader.js?v=20261228-books';
import { mountDailyStory, storyStatus } from './daily-story.js?v=20261228-english';
import { careers, careerPractice } from './careers.js?v=20261228-career';
import { careerCourses, careerDayState, recordCareerDay, CAREER_DAYS } from './career-year.js?v=20261223-ai-course';
import { selfTasks, planMonths, planLevels, planPosition, planWeekDates, monthTasks, setPlanTask, PLAN_YEAR, PLAN_TOTAL } from './self-development.js?v=20261228-plan';
import { mountBookGrammar, mergeBookScores, mountGrammarMistakes, recordGrammarMistake } from './book-grammar.js?v=20261228-english';
import { mountGrammarCourse, openGrammar, nextLesson, reviewToday, courseStats } from './grammar.js?v=20261228-course';
import { empty, validate, dateKey, accountsBalance, accountMovement, monthly, savedFor, savingsPlan, scheduled, habitStreak, habitPeriod, habitClock, checkinStatus, shift, currencies, currencyOf, accountKinds, separateKinds, isSeparate, everydayIds, receivedAmount, exchangedAmount, netFlow, totalFlow, transactionParts, moneyCategories, moneyCategoryKey, setMoneyCategory, cigarettePeriod, validCigaretteCount, validLogDate, countdownDays, byHeartGoal, byHeartMaxLength, changeVocabulary } from './ledger.js?v=20270102-trading';
import { todayView, listView, detailView } from './habits-view.js?v=20261231-habits';
import { createOffline, same } from './offline.js?v=20261231-setup';
import { monthOffset, cashTimeline, investmentHistory, usdToMvr, moneyChart, receiptPhoto } from './money-viz.js?v=20261228-exchange';
import { financeReport, transactionReport } from './excel.js?v=20270102-report';
import { look, loadLook, saveLook, applyLook, homeIds, mountLook } from './look.js?v=20270102-look';
import { dailyQuote } from './quotes.js';
import { supportsPush, currentSubscription, subscribe } from './notifications.js';
import { englishLesson, englishAnswerKey, lessonDays, questionsPerLesson } from './english.js?v=6cf517ea0cbb';
import { dailyWisdom, copyCorrection, wisdomCopies } from './wisdom.js?v=48e0c86a96fa';
import { applyZikrBatch, initialZikr, zikrEntry } from './zikr.js?v=15a2ef9c70f8';
import { createZikrView } from './zikr-view.js?v=20261227-zikr';
import { dailySentence } from './sentences.js?v=d89af938a7bd';
import { dailyVocabulary, mountWords, openWords, testOwnWord, wordStats, WORD_GOAL, WORD_TOTAL } from './vocabulary.js?v=20261228-words';
import { nakaiyEntries, nakaiySeasons, nakaiyTotal, nakaiyNotes, nakaiyAverages, validNakaiy, validateNakaiyEntry, inNakaiy, nakaiyStart, nakaiyOccurrence, nakaiyRangeLabel, nakaiyDayLabel, nextNakaiy } from './nakaiy.js?v=e46c72c9ef78';
import { tideStations } from './tide-data.js?v=afe37e24a35f';
import { mountVideos, openVideos, clearVideoDrafts } from './youtube.js?v=20261229-english';
import { mountTrading, openTrading, closeTradingPage } from './trading-view.js?v=20270102-trading';
import { mountFun, openFun } from './fun-view.js?v=20261231-fun';
import { mountTides } from './tides-view.js?v=0b8747ae71b3';

const $ = id => document.getElementById(id);
const main = $('main'), dialog = $('dialog'), editor = $('editor');
const sidebar = $('sidebar'), sidebarToggle = $('toggle-sidebar');
const mobileMenu = $('mobile-menu'), menuButton = $('open-menu');
const themePreference = 'steady-days:theme';
const themes = {
  macaw:{label:'Blue & Gold',color:'#0a1320',base:'night'},
  daylight:{label:'Daylight',color:'#f4f6fa'},
  night:{label:'Steady Night',color:'#241d30'},
  finch:{label:'Finch',color:'#142d26'},
  graphite:{label:'Graphite',color:'#303437'},
  'slate-olive':{label:'Slate & Olive',color:'#283447'},
  woodland:{label:'Woodland',color:'#153c36'},
  eagle:{label:'Eagle',color:'#212126'},
  'blue-macaw':{label:'Blue Macaw',color:'#13364d'},
  'scarlet-macaw':{label:'Scarlet Macaw',color:'#55222b'}
};
let activeTheme='finch';
function applyTheme(theme){
  if(!Object.hasOwn(themes,theme))return;
  activeTheme=theme;
  document.documentElement.dataset.theme=themes[theme].base||theme;
  document.documentElement.dataset.palette=theme;
  document.querySelector('meta[name="theme-color"]').content=themes[theme].color;
  applyLook({dark:isDark(),modern:['macaw','daylight'].includes(theme)});
}
const phoneDark=window.matchMedia('(prefers-color-scheme:dark)');
const autoTheme=()=>phoneDark.matches?'macaw':'daylight';
phoneDark.addEventListener('change',()=>{if(look.mode==='auto'){applyTheme(autoTheme());if(data&&route()==='settings')render();}});
try{
  // One-time switch to the new Steady Night look; any theme chosen later in Settings is kept.
  if(!localStorage.getItem('steady-days:night-intro')){localStorage.setItem('steady-days:night-intro','1');localStorage.setItem(themePreference,'night');}
  // One-time switch to the Blue & Gold macaw palette.
  if(!localStorage.getItem('steady-days:macaw-intro')){localStorage.setItem('steady-days:macaw-intro','1');localStorage.setItem(themePreference,'macaw');}
  loadLook();
  applyTheme(look.mode==='auto'?autoTheme():localStorage.getItem(themePreference));
}catch{}
function isDark(){return (themes[activeTheme].base||activeTheme)==='night';}
function toggleLightDark(){
  const theme=isDark()?'daylight':'macaw';
  saveLook({mode:''});
  applyTheme(theme);
  try{localStorage.setItem(themePreference,theme);}catch{}
  document.querySelectorAll('[data-theme-toggle]').forEach(control=>{control.outerHTML=themeToggle();});
  if(data&&route()==='settings')render();
}
const themeToggle = () => {
  const label=isDark()?'Light mode':'Dark mode';
  return `<button type="button" class="nav-theme" data-theme-toggle aria-label="${label}" title="${label}">
    <span class="nav-icon icon-${isDark()?'sun':'moon'}" aria-hidden="true"></span><span class="sidebar-label">${label}</span></button>`;
};
const sidebarPreference = 'steady-days:compact-sidebar';
function setSidebarCompact(compact){
  sidebar.classList.toggle('compact',compact);
  const label=compact?'Expand sidebar':'Collapse sidebar';
  sidebarToggle.setAttribute('aria-label',label);
  sidebarToggle.title=label;
}
try{setSidebarCompact(localStorage.getItem(sidebarPreference)==='true');}catch{}
sidebarToggle.onclick=()=>{
  const compact=!sidebar.classList.contains('compact');
  setSidebarCompact(compact);
  try{localStorage.setItem(sidebarPreference,String(compact));}catch{}
};
const mobileLayout = matchMedia('(max-width: 850px)');
const tabs = [['dashboard','Home','dashboard'],['habits','Habits','habits'],['add','Add','plus'],['money','Money','money'],['all','More','all']];
function renderTabbar(page){
  const known=tabs.some(([id])=>id===page);
  $('tabbar').hidden=false;
  $('tabbar').innerHTML=tabs.map(([id,label,icon])=>{
    const inner=`<span class="nav-icon icon-${icon}" aria-hidden="true"></span><span>${label}</span>`;
    if(id==='add')return `<button type="button" class="tab-add" data-tab="add" aria-label="Add new" aria-haspopup="dialog">${inner}</button>`;
    if(id==='all')return `<button type="button" id="tab-more" data-tab="all" aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded="false"${known?'':' class="active"'}>${inner}</button>`;
    return `<a href="#${id}"${id===page?' aria-current="page"':''}>${inner}</a>`;
  }).join('');
}
main.addEventListener('click',e=>{
  const control=e.target.closest('[data-speak]');
  if(control)speakEnglish(control.dataset.speak);
});
addEventListener('hashchange',()=>{openGrammar();if('speechSynthesis' in window)speechSynthesis.cancel();});
$('tabbar').addEventListener('click',e=>{
  const tab=e.target.closest('[data-tab]')?.dataset.tab;
  if(tab==='add'){if(route()==='money'&&data)open('transactions');else $('quick-add').showModal();}
  if(tab==='all')openWorkspaceMenu($('tab-more'));
  if(e.target.closest('a[aria-current]')&&habitOpen){history.back();return;}
  if(e.target.closest('a[aria-current]'))window.scrollTo({top:0,behavior:'smooth'});
});
$('close-quick-add').onclick=()=>$('quick-add').close();
$('quick-add').addEventListener('click',e=>{
  if(e.target===$('quick-add')){$('quick-add').close();return;}
  const kind=e.target.closest('[data-quick]')?.dataset.quick;
  if(!kind||!data)return;
  $('quick-add').close();
  try{open(kind);}catch(err){toast(err.message);}
});
function openWorkspaceMenu(trigger){
  $('mobile-nav').innerHTML=workspaceNavigation(route());
  mobileMenu.showModal();
  trigger.setAttribute('aria-expanded','true');
}
menuButton.onclick=()=>openWorkspaceMenu(menuButton);
$('close-menu').onclick = () => mobileMenu.close();
mobileMenu.addEventListener('close',()=>{
  menuButton.setAttribute('aria-expanded','false');
  $('dashboard-menu')?.setAttribute('aria-expanded','false');
  $('tab-more')?.setAttribute('aria-expanded','false');
  main.querySelector('[data-zikr=menu]')?.removeAttribute('aria-expanded');
});
mobileMenu.addEventListener('click',e=>{
  if(e.target===mobileMenu){
    const bounds=mobileMenu.getBoundingClientRect();
    if(e.clientY<bounds.top || e.clientY>=bounds.bottom || e.clientX<bounds.left || e.clientX>=bounds.right)mobileMenu.close();
    return;
  }
  if(e.target.closest('[data-theme-toggle]')){toggleLightDark();return;}
  if(e.target.closest('[data-signout]')){mobileMenu.close();signOut();return;}
  const link=e.target.closest('a');
  if(!link)return;
  mobileMenu.close();
  if(link.hash===location.hash)main.focus({preventScroll:true});
});
mobileLayout.addEventListener('change',e=>{
  if(!e.matches && mobileMenu.open)mobileMenu.close();
});
const pages = { dashboard:'Overview', goals:'Goals', habits:'Habits', self:'Self Development', english:'English Practice', play:'Fun English', youtube:'YouTube', zikr:'Zikr', countdowns:'Countdown', nakaiy:'Nakaiy', tides:'Sea Tides', journal:'Journal', money:'Money', software:'Software Engineer', chief:'Resort Chief Engineer', ai:'Artificial Intelligence', trading:'Gold Trading', settings:'Settings' };
const navGroups = [
  ['Daily',['dashboard','goals','habits','self','journal']],
  ['Practice',['english','play','youtube','zikr']],
  ['Career',['software','chief','ai','trading']],
  ['Tools',['money','countdowns','nakaiy','tides']]
];
const navLink = (id,page) => `<a href="#${id}" aria-label="${pages[id]}" title="${pages[id]}" ${id===page?'aria-current="page"':''}>
  <span class="nav-icon icon-${id}" aria-hidden="true"></span><span class="sidebar-label">${pages[id]}</span></a>`;
function workspaceNavigation(page,desktop=false){
  return navGroups.map(([label,ids])=>`<div class="sidebar-group" role="group" aria-label="${label}">
    <p class="sidebar-group-title" aria-hidden="true">${label}</p>
    ${ids.map(id=>navLink(id,page)+(desktop&&id==='money'&&page===id
      ?`<div class="money-subnav" role="group" aria-label="Money sections">${moneySectionButtons()}</div>`:'')).join('')}
  </div>`).join('')+`<div class="sidebar-footer">${navLink('settings',page)}${themeToggle()}<button type="button" class="nav-signout" data-signout aria-label="Sign out" title="Sign out">
    <span class="nav-icon icon-signout" aria-hidden="true"></span><span class="sidebar-label">Sign out</span></button></div>`;
}
function offlineRow(){
  const {ready,waiting,online}=offline.status();
  if(waiting)return row('Use without internet',`${waiting===1?'1 change is':waiting+' changes are'} waiting to be saved online.`,online?button('Send now','offline-sync'):'');
  if(ready)return row('Use without internet','Ready. Your saved copy on this device is locked with your PIN.');
  return row('Use without internet','Not ready yet. Type your PIN one time to turn it on.',pinEnabled?button('Turn on','offline-setup','primary'):'');
}
async function signOut(){
  try{if(await endSession())login();}catch(error){toast(error.message);}
}
$('nav').addEventListener('click',e=>{
  if(e.target.closest('[data-theme-toggle]')){toggleLightDark();return;}
  if(e.target.closest('[data-signout]')){signOut();return;}
  const section=e.target.closest('[data-money-view]');
  if(section)selectMoneyView(section.dataset.moneyView);
});
const names = {goals:'goal',habits:'habit',journal:'entry',accounts:'account',transactions:'transaction',budgets:'budget',savings:'savings goal',nakaiy:'Nakaiy',countdowns:'event',byHeart:'sentence'};
const moneyCategoryTypes={expense:'Expense',income:'Income'};
let data, revision, currentDay = dateKey(), filter = {month:currentDay.slice(0,7),account:'',category:'',currency:'MVR',type:''};
let editing, saving = false, statusTimer, emailLogin = false;
let englishTurn=null, englishReview=null;
let careerSelection={};
let selfSelection=null;
let englishSection='home', byHeartId='';
let vocabEditId='';
let nakaiyDate='';
const unlockStorageKey='steady-days:unlock';
let pinEnabled=false, unlockToken=restoreUnlock(), viewGeneration=0;

const passkeyStorageKey='steady-days:passkey';
let passkeyId='';
try{passkeyId=localStorage.getItem(passkeyStorageKey)||'';}catch{}
const supportsPasskeys = !!globalThis.PublicKeyCredential?.parseCreationOptionsFromJSON &&
  !!PublicKeyCredential.parseRequestOptionsFromJSON && !!PublicKeyCredential.prototype.toJSON;
function rememberPasskey(id=''){
  passkeyId=id;
  try{
    if(id)localStorage.setItem(passkeyStorageKey,id);
    else localStorage.removeItem(passkeyStorageKey);
  }catch{}
}
function deviceVerificationError(error){
  if(error.name==='NotAllowedError'||error.name==='AbortError')return 'Device verification was cancelled or timed out.';
  if(error.name==='InvalidStateError')return 'This device already has that passkey. Select a new one in your device settings.';
  return error.status?error.message:'Device verification is unavailable in this browser.';
}

function restoreUnlock(){
  try{
    // A new launch or restored history entry must start locked.
    if(performance.getEntriesByType('navigation')[0]?.type==='reload'){
      return sessionStorage.getItem(unlockStorageKey)||'';
    }
    sessionStorage.removeItem(unlockStorageKey);
  }catch{
    // Continue with a locked session when browser storage is unavailable.
  }
  return '';
}

function setUnlock(token=''){
  unlockToken=token;
  try{
    if(token)sessionStorage.setItem(unlockStorageKey,token);
    else sessionStorage.removeItem(unlockStorageKey);
  }catch{
    // The current page can still use the token without browser storage.
  }
}
function esc(value='') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
const money = (n, currency='MVR') => new Intl.NumberFormat('en-MV',{style:'currency',currency,currencyDisplay:'code'}).format(n/100);
const zikr=createZikrView({getWorkspace:()=>data,saveWorkspace:saveZikrWorkspace,
  canSave:()=>!saving,getDay:()=>currentDay,getToday:dateKey,openWorkspace:openWorkspaceMenu,escape:esc});
const todayLabel = () => new Intl.DateTimeFormat('en-GB',{dateStyle:'full',timeZone:'Indian/Maldives'}).format(new Date());
const route = () => Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : 'dashboard';
const button = (title, action, kind='secondary') => `<button class="${kind}" data-action="${esc(action)}">${esc(title)}</button>`;
const section = (title,action,body) => `<section class="tile"><div class="section-head"><h2>${title}</h2>${action||''}</div>${body}</section>`;
const blank = text => `<p class="empty">${text}</p>`;
const row = (title,sub,actions='') => `<div class="row"><div><strong>${esc(title)}</strong><small>${esc(sub)}</small></div><div class="actions">${actions}</div></div>`;
const edit = (kind,id) => button('Edit',`edit:${kind}:${kind==='accounts'?encodeURIComponent(id):id}`);
const add = (kind,title='Add '+names[kind]) => button(title,`edit:${kind}`);
const meter = value => `<progress value="${Math.max(0,Math.min(100,value))}" max="100" aria-label="Progress"></progress>`;
const titleFor = id => data.accounts.find(a=>a.id===id)?.title || '';
const accountCurrency = id => currencyOf(data.accounts.find(a=>a.id===id));
const byCurrency = currency => data.transactions.filter(t=>accountCurrency(t.account)===currency||t.received!==undefined&&accountCurrency(t.destination)===currency);
const amountIn = (t,currency) => accountCurrency(t.account)===currency?t.amount:receivedAmount(t);
// Money that entered (+) or left (−) a currency through transfers between currencies.
const exchangeFlow = (transactions,currency) => transactions.reduce((sum,t)=>
  sum+(t.received===undefined?0:accountCurrency(t.account)===currency?-t.amount:t.received),0);
const exchangeNote = t => t.received===undefined?'':`${money(t.amount,accountCurrency(t.account))} → ${money(t.received,accountCurrency(t.destination))} at ${t.rate}`;
const movedToSeparate = (transactions,currency) => data.accounts.filter(a=>currencyOf(a)===currency&&isSeparate(a)).map(account=>
  ({account,amount:transactions.reduce((sum,t)=>sum+accountMovement(account.id,t),0)})).filter(({amount})=>amount);
const totals = (month,currency) => monthly(byCurrency(currency),month);
function toast(text){ $('status').textContent=text; clearTimeout(statusTimer); statusTimer=setTimeout(()=>$('status').textContent='',5500); }
const offline=createOffline({request:serverRequest,validate,onUnlock:setUnlock,onData:adoptData,onLocked:()=>{if(data)lockWorkspace();},onChange:showConnection});
async function serverRequest(method,payload,action){
  const headers={};
  if(payload)headers['Content-Type']='application/json';
  if(unlockToken)headers['X-Workspace-Unlock']=unlockToken;
  let r,result;
  try{
    r=await fetch('/api/workspace'+(action?'?action='+action:''),{method,headers,body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(15000)});
    // A Wi-Fi sign-in page or an outage page is not an answer from Steady Days.
    result=await r.json();
  }catch{throw Object.assign(new Error('No internet.'),{offline:true});}
  if(!r.ok) throw Object.assign(new Error(result.error||'Request failed.'),{status:r.status});
  return result;
}
// Data that arrived after sending waiting changes, or from another device.
function adoptData(result,sent){
  if(!data)return;
  if(saving){const generation=viewGeneration;setTimeout(()=>{const latest=offline.current();if(generation===viewGeneration&&latest)adoptData(latest,sent);},300);return;}
  const different=!same(data,result.data);
  revision=result.revision;data=result.data;
  const typing=main.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select');
  if(different&&!dialog.open&&!typing&&['dashboard','goals','habits','journal','money','countdowns','self'].includes(route()))render();
  if(sent)toast(sent===1?'Your change is saved online.':'All your changes are saved online.');
}
let offlineReady=null;
function showConnection({online,waiting,issue,syncing,ready}={}){
  if(data&&ready&&offlineReady===false)toast('Ready. You can now use the app without internet.');
  if(data||ready)offlineReady=!!ready;
  const bar=$('connection');
  const count=waiting===1?'1 change':waiting+' changes';
  const text=!data&&!waiting?'':issue==='old-pin'?'Some changes need your old PIN':issue==='choose'?'Choose which copy to keep':issue==='sign-in'?'Sign in again to send '+count:
    !online?(waiting?`No internet · ${count} saved on this phone`:'No internet · You can keep working'):
    waiting?(syncing?`Sending ${count}…`:issue==='failed'?`${count} not sent yet · Try again`:`${count} to send`):'';
  const show=!!data&&!!text;
  bar.hidden=!show;bar.textContent=text;bar.disabled=!issue;
  document.documentElement.toggleAttribute('data-connection',show);
}
$('connection').onclick=()=>{
  const {issue}=offline.status();
  if(issue==='sign-in')void api('GET',null,'auth').then(result=>{emailLogin=result.emailLogin;login();},error=>toast(error.message));
  else if(issue==='failed')offline.refresh(true);
  else if(issue==='choose')open('offlineChoice');
  else if(issue==='old-pin')open('offlinePin');
};
async function endSession(){
  const {waiting,online}=offline.status();
  if(waiting&&!confirm(`${waiting===1?'1 change is':waiting+' changes are'} not saved online yet. Sign out and lose ${waiting===1?'it':'them'}?`))return false;
  if(!online&&!navigator.onLine)throw new Error('You need internet to sign out.');
  await api('POST',null,'logout');
  await offline.wipe();
  return true;
}
async function api(method='GET',payload,action=''){
  try{return await offline.call(method,payload,action);}
  catch(error){if(error.status===423)lockWorkspace();throw error;}
}
async function load(){
  const generation=viewGeneration;
  if(resetLink()){resetPassword(resetLink());return;}
  try {
    const result=await api();
    if(generation!==viewGeneration)return;
    pinEnabled=!!result.pinEnabled;
    if(!pinEnabled&&unlockToken)setUnlock();
    revision=result.revision; data=result.data||empty(); emailLogin=result.emailLogin; render(); showConnection(offline.status());
  }catch(e){
    if(generation!==viewGeneration||e.status===423)return;
    if(e.status!==401){if(e.noCopy)showNoCopy();else showError(e.message);return;}
    try { emailLogin=(await api('GET',null,'auth')).emailLogin; login(); }
    catch(err){showError(err.message);}
  }
}
function showNoCopy(){
  hidePrivateWorkspace();
  main.dataset.page='locked';
  main.innerHTML=`<section class="pin-screen" aria-labelledby="no-copy-title"><header class="pin-header">
    <img class="pin-emblem" src="/steady-days-mark.webp?v=2cba5d7c437a" alt="" width="64" height="64"><h1 id="no-copy-title">No internet</h1>
    <p class="pin-note">Your data is not saved on this phone yet. Connect to the internet and type your PIN one time. After that, the app opens without internet.</p></header>
    <button type="button" class="primary" id="try-again">Try again</button></section>`;
  const generation=viewGeneration, retry=()=>{
    window.removeEventListener('online',retry);
    if(generation!==viewGeneration||!$('try-again'))return;
    $('try-again').disabled=true;$('try-again').textContent='Connecting…';void load();
  };
  $('try-again').onclick=retry;
  window.addEventListener('online',retry);
}
function showError(message){ main.replaceChildren(); const p=document.createElement('p');p.textContent=message;main.append(p); }
function hidePrivateWorkspace(){
  careerSelection={};
  selfSelection=null;
  zikr.clear();
  nakaiyDate='';
  data=null;offline.lock();for(const id of Object.keys(planDrafts))delete planDrafts[id];
  clearVideoDrafts();openVideos();openFun();openTrading();
  main.onkeydown=null;
  $('nav').replaceChildren();
  $('mobile-nav').replaceChildren();
  menuButton.hidden=true;
  $('tabbar').hidden=true;
  if($('quick-add').open)$('quick-add').close();
  sidebar.hidden=true;
  if(mobileMenu.open)mobileMenu.close();
  if(dialog.open)dialog.close();
  editor.reset();
  $('fields').replaceChildren();
  editing=null;
  englishTurn=null;
  englishReview=null;
  byHeartId='';vocabEditId='';
  accountHistoryId='';
  activitySearch='';
  activityFiltersOpen=false;
  delete main.dataset.page;
  $('status').textContent='';
}
let fingerprintRequest=null;
function lockWorkspace(recovery=false,ask=true,note=''){
  fingerprintRequest?.abort();
  fingerprintRequest=null;
  viewGeneration++;
  setUnlock();
  pinEnabled=true;
  hidePrivateWorkspace();
  main.dataset.page='locked';
  const connection=offline.status(), noNetwork=!navigator.onLine||!connection.online, pinOnly=!!note||noNetwork||connection.needsPin;
  const setUp=!recovery&&!pinOnly&&!connection.ready&&connection.possible;
  // The first time, the PIN is needed to lock the copy on this device.
  if(setUp){ask=false;note='Type your PIN one time to use the app without internet. After that, your fingerprint opens it again.';}
  note||=recovery?'':noNetwork?'No internet. Type your PIN to open your saved copy.':connection.needsPin?'Type your PIN to send the changes you made without internet.':'';
  main.innerHTML=`<section class="pin-screen" aria-labelledby="pin-title">
    <header class="pin-header">
      <img class="pin-emblem" src="/steady-days-mark.webp?v=2cba5d7c437a" alt="" width="64" height="64">
      <h1 id="pin-title">${recovery?'Reset app PIN':'Enter your PIN'}</h1>
      ${note?`<p class="pin-note">${note}</p>`:''}
    </header>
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
    ${!recovery&&!pinOnly&&supportsPasskeys&&passkeyId?'<button type="button" class="secondary" id="pin-passkey">Unlock with fingerprint</button>':''}
    <div class="pin-actions">
      <button type="button" id="pin-recovery">${recovery?'Back to PIN':'Forgot PIN?'}</button>
      <button type="button" id="pin-logout">Sign out</button>
    </div>
  </section>`;
  const form=$('pin-lock'), keypad=$('pin-keypad'), errorMessage=$('pin-error');
  const generation=viewGeneration;
  const fingerprint=$('pin-passkey');
  let digits='', submitting=false;
  // Asks for the fingerprint. An automatic request stays quiet if it is cancelled, and typing the PIN stops it.
  async function unlockWithFingerprint(automatic){
    if(submitting||fingerprintRequest)return;
    const request=fingerprintRequest=new AbortController();
    const current=()=>generation===viewGeneration&&fingerprintRequest===request;
    fingerprint.disabled=true;
    errorMessage.textContent='';
    try{
      const options=await api('POST',{id:passkeyId},'passkey-unlock-options');
      if(!current())return;
      const credential=await navigator.credentials.get({publicKey:PublicKeyCredential.parseRequestOptionsFromJSON(options),signal:request.signal});
      if(!current())return;
      submitting=true;
      updateDots();
      const result=await api('POST',{response:credential.toJSON()},'passkey-unlock-verify');
      if(!current())return;
      setUnlock(result.unlock);
      await load();
      if(data&&!offline.status().ready)toast('To use the app without internet, type your PIN one time: Settings, Use without internet.');
    }catch(error){
      if(!current())return;
      if(error.status===401){await load();return;}
      if(error.status===404){rememberPasskey();fingerprint.hidden=true;}
      if(!automatic||error.status)errorMessage.textContent=deviceVerificationError(error);
    }finally{
      if(current()){
        fingerprintRequest=null;
        submitting=false;
        fingerprint.disabled=false;
        if(form.isConnected)updateDots();
      }
    }
  }
  if(fingerprint){
    fingerprint.onclick=()=>unlockWithFingerprint(false);
    // Ask when the app opens, and again when the person comes back to a locked app.
    let waiting=ask;
    const askNow=()=>{
      if(generation!==viewGeneration||!form.isConnected){document.removeEventListener('visibilitychange',seen);window.removeEventListener('focus',askNow);return;}
      if(!waiting||document.hidden||!document.hasFocus()||digits)return;
      waiting=false;
      void unlockWithFingerprint(true);
    };
    // The device's own fingerprint window can hide the page. That is not a new visit.
    const seen=()=>{if(document.hidden&&!fingerprintRequest)waiting=true;askNow();};
    document.addEventListener('visibilitychange',seen);
    window.addEventListener('focus',askNow);
    askNow();
  }
  function updateDots(){
    if(!keypad)return;
    form.querySelectorAll('.pin-dots span').forEach((dot,i)=>dot.classList.toggle('entered',i<digits.length));
    $('pin-progress').textContent=submitting?'Checking PIN':`${digits.length} of 6 digits entered`;
    keypad.querySelectorAll('button').forEach(key=>{key.disabled=submitting||(key.dataset.pinKey==='erase'&&!digits);});
  }
  function enterKey(key){
    if(submitting)return;
    if(fingerprintRequest){fingerprintRequest.abort();fingerprintRequest=null;fingerprint.disabled=false;}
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
  $('pin-recovery').onclick=()=>{
    if(!recovery&&offline.status().waiting&&!confirm('You have changes that are not saved online yet. Removing the PIN will lose them. Continue?'))return;
    lockWorkspace(!recovery,false);
  };
  $('pin-logout').onclick=async()=>{
    try{if(await endSession())await load();}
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
      setUnlock(result.unlock);
      if(recovery)rememberPasskey();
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
  setUnlock();
  hidePrivateWorkspace();
  cigaretteDay='';
  delete main.dataset.page;
  main.innerHTML=`<div class="login"><img class="login-brand" src="/steady-days-mark.webp?v=2cba5d7c437a" alt="Steady Days" width="64" height="64"><h1>Welcome back</h1><p class="login-tagline">Your habits, money and learning in one place.</p><form id="login" class="tile formstack">
    ${emailLogin?`<label>Gmail address<input required type="email" name="email" autocomplete="username" autocapitalize="none"></label>`:''}
    <div class="login-password">
      <label for="login-password">${emailLogin?'Steady Days password':'Owner passphrase'}</label>
      <div class="login-password-field">
        <input id="login-password" required type="password" name="password" autocomplete="current-password" autocapitalize="none" spellcheck="false">
        <button type="button" id="login-password-toggle" aria-label="Show password" aria-controls="login-password"><span aria-hidden="true"></span></button>
      </div>
      ${emailLogin?'<small class="login-hint">Use your Steady Days password, not your Google password.</small>':''}
    </div>
    <button type="submit" class="primary">Sign in</button><p id="login-error" role="alert"></p>
    ${emailLogin?'<button type="button" class="link-button" id="forgot-password">Forgot password?</button>':''}</form></div>`;
  const password=$('login-password');
  const toggle=$('login-password-toggle');
  toggle.onclick=()=>{
    const show=password.type==='password';
    password.type=show?'text':'password';
    toggle.setAttribute('aria-label',show?'Hide password':'Show password');
  };
  if(emailLogin)$('forgot-password').onclick=forgotPassword;
  $('login').onsubmit=async e=>{
    e.preventDefault();
    const form=e.currentTarget, submit=form.querySelector('[type=submit]');
    submit.disabled=true;
    try{await api('POST',Object.fromEntries(new FormData(form)),'login');await load();}
    catch(err){$('login-error').textContent=err.message;}
    finally{submit.disabled=false;}
  };
}
function forgotPassword(){
  main.innerHTML=`<div class="login"><img class="login-brand" src="/steady-days-mark.webp?v=2cba5d7c437a" alt="Steady Days" width="64" height="64"><h1>Reset password</h1><form id="reset-request" class="tile formstack">
    <p class="muted">Enter your Gmail address. If it matches this workspace, we’ll email you a link to choose a new password. The link works for 30 minutes.</p>
    <label>Gmail address<input required type="email" name="email" autocomplete="username" autocapitalize="none"></label>
    <button class="primary">Send reset link</button><p id="reset-message" role="status"></p>
    <button type="button" class="link-button" id="back-to-login">Back to sign in</button></form></div>`;
  $('back-to-login').onclick=login;
  $('reset-request').onsubmit=async e=>{
    e.preventDefault();
    const form=e.currentTarget, submit=form.querySelector('.primary');
    submit.disabled=true;
    try{
      await api('POST',Object.fromEntries(new FormData(form)),'reset-request');
      $('reset-message').textContent='If that address matches, a reset link is on its way. Check your inbox and spam folder.';
    }catch(err){$('reset-message').textContent=err.message;}
    finally{submit.disabled=false;}
  };
}
function resetPassword(resetToken){
  hidePrivateWorkspace();
  delete main.dataset.page;
  main.innerHTML=`<div class="login"><img class="login-brand" src="/steady-days-mark.webp?v=2cba5d7c437a" alt="Steady Days" width="64" height="64"><h1>Choose a new password</h1><form id="reset-confirm" class="tile formstack">
    <label>New password<input required type="password" name="password" minlength="14" maxlength="128" autocomplete="new-password"></label>
    <label>Repeat new password<input required type="password" name="repeat" minlength="14" maxlength="128" autocomplete="new-password"></label>
    <p class="muted">Use 14 to 128 characters. Every signed-in device will be signed out.</p>
    <button class="primary">Save new password</button><p id="reset-error" role="alert"></p></form></div>`;
  $('reset-confirm').onsubmit=async e=>{
    e.preventDefault();
    const form=e.currentTarget, submit=form.querySelector('.primary');
    const {password,repeat}=Object.fromEntries(new FormData(form));
    if(password!==repeat){$('reset-error').textContent='The two passwords don’t match.';return;}
    submit.disabled=true;
    try{
      await api('POST',{token:resetToken,password},'reset-confirm');
      history.replaceState(null,'',location.pathname);
      emailLogin=true;
      login();
      $('login-error').textContent='Password changed. Sign in with your new password.';
    }catch(err){$('reset-error').textContent=err.message;submit.disabled=false;}
  };
}
const resetLink = () => location.hash.match(/^#reset=([a-f0-9-]{72})$/)?.[1];
const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const reviewPeriods = {weekly:7,monthly:30,yearly:365};
const checkinLabels = {'on-time':'On time',late:'Late',missed:'Missed',completed:'Completed'};
const historyDate = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
let notificationBusy=false, habitView='today', habitRange='weekly', cigaretteDay='', cigaretteHistory=7, habitDay='', habitOpen=null;
function checkinLabel(entry){
  if(!entry)return 'Completed';
  const status=checkinStatus(entry);
  return status==='completed'?`Checked in at ${entry.at}`:`${checkinLabels[status]} · ${entry.at}`;
}
function habitRow(h){
  const streak=habitStreak(h,currentDay), done=h.logs.includes(currentDay);
  return row(h.title,done?checkinLabel(h.checkins?.[currentDay]):`${h.time?h.time+' · ':''}${streak} in a row`,button(done?'Undo':'Complete','habit:'+h.id,done?'secondary':'primary'));
}
function consistencyCard(h,period,prior){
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
function habitTotals(periods){
  const total=periods.reduce((sum,period)=>sum+period.total,0);
  const complete=periods.reduce((sum,period)=>sum+period.complete,0);
  return {total,complete,percent:total?Math.round(100*complete/total):null};
}
function renderHabitProgress(habits){
  const count=reviewPeriods[habitRange];
  const records=habits.map(h=>({h,period:habitPeriod(h,currentDay,count),prior:habitPeriod(h,currentDay,count,count)}));
  const current=habitTotals(records.map(r=>r.period)), prior=habitTotals(records.map(r=>r.prior));
  const change=current.percent===null||prior.percent===null?null:current.percent-prior.percent;
  const points=Array.from({length:habitRange==='monthly'?5:7},()=>({total:0,complete:0}));
  for(const {period} of records){
    for(const {day,status} of period.rows){
      const offset=count-1+countdownDays(currentDay,day);
      const point=points[Math.floor(offset*points.length/count)];
      point.total++;
      if(status!=='missed')point.complete++;
    }
  }
  const since=offset=>shift(currentDay,offset-count+1);
  const shortDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
  const formatDate=day=>shortDate.format(new Date(day));
  main.innerHTML+=`<div class="habit-workspace">
    <section class="habit-hero tile" aria-labelledby="habit-progress-title">
      <h2 id="habit-progress-title">Completion</h2>
      <div class="habit-hero-number"><strong>${current.percent===null?'—':current.percent+'%'}</strong></div>
      <p>${current.total?`${current.complete} of ${current.total} scheduled check-ins`:'No scheduled check-ins counted in this period.'}</p>
      ${change===null?'':`<p class="habit-hero-comparison">${change===0?'Same as the previous period':`${Math.abs(change)} percentage points ${change>0?'higher':'lower'} than the previous period`}</p>`}
    </section>
    <section class="tile habit-review" aria-labelledby="habit-trend-title">
      <div class="section-head"><h2 id="habit-trend-title">Completion trend</h2>
        <div class="segmented" role="group" aria-label="Consistency period">
          ${Object.keys(reviewPeriods).map(key=>`<button data-action="habit-range:${key}" aria-pressed="${key===habitRange}">${key[0].toUpperCase()+key.slice(1)}</button>`).join('')}
        </div>
      </div>
      <ol class="habit-trend">
        ${points.map(({total,complete},i)=>{
          const start=since(Math.ceil(i*count/points.length));
          const end=since(Math.ceil((i+1)*count/points.length)-1);
          const label=start===end?formatDate(start):`${formatDate(start)} – ${formatDate(end)}`;
          const percent=total?Math.round(100*complete/total):0;
          const summary=total?`${percent}% · ${complete} of ${total}`:'No check-ins counted';
          return `<li title="${label} · ${summary}">
            <strong>${total?percent+'%':'—'}</strong>
            <progress max="100" value="${percent}" aria-label="${label} · ${summary}"></progress>
            <small>${habitRange==='weekly'?dayNames[new Date(start).getUTCDay()]:formatDate(start)}</small>
          </li>`;
        }).join('')}
      </ol>
      <p class="habit-footnote muted">Last ${count} days. Today counts after you check in. On time means checking in by one hour after the scheduled time. Earlier check-ins without a recorded time count toward consistency.</p>
    </section>
    ${records.length?`<section><h2>By habit</h2><div class="habit-grid">${records.map(({h,period,prior})=>consistencyCard(h,period,prior)).join('')}</div></section>`:''}
  </div>`;
}
const habitOrder=()=>[...data.habits].sort((a,b)=>(a.time||'99:99').localeCompare(b.time||'99:99'));
const openedHabit=()=>habitOpen&&data.habits.find(h=>h.id===habitOpen.id);
function renderHabits(){
  const habits=habitOrder(), opened=openedHabit();
  if(opened){
    main.innerHTML=detailView({h:opened,habits,today:currentDay,tab:habitOpen.tab,month:habitOpen.month,esc});
    return;
  }
  habitOpen=null;
  main.innerHTML+=`<div class="segmented habit-tabs module-tabs" role="group" aria-label="Habit view">
    ${[['today','Today'],['list','Habits'],['consistency','Trends'],['cigarettes','Smoking']].map(([key,name])=>`<button data-action="habit-view:${key}" aria-pressed="${habitView===key}">${name}</button>`).join('')}</div>`;
  if(habitView==='cigarettes'){renderCigarettes();return;}
  if(habitView==='consistency'){renderHabitProgress(habits);return;}
  if(habitView==='list'){main.innerHTML+=listView({habits,today:currentDay,esc});refreshPushPanel();return;}
  if(habitDay>shift(currentDay,3)||habitDay<shift(currentDay,-14))habitDay='';
  main.innerHTML+=todayView({habits,events:data.countdowns||[],today:currentDay,day:habitDay||currentDay,esc});
}
function showHabitDay(){
  const strip=main.querySelector('.hb-strip'), chosen=strip?.querySelector('[aria-current]');
  if(chosen)strip.scrollLeft=chosen.offsetLeft-strip.offsetLeft-(strip.clientWidth-chosen.offsetWidth)/2;
}
window.addEventListener('popstate',()=>{if(data&&habitOpen&&route()==='habits'){habitOpen=null;render();}});
function savingsRows(){
  return data.savings.map(s=>{
    const saved=savedFor(s.id,data.transactions), currency=currencyOf(s);
    const percent=Math.round(saved/s.amount*100);
    const format = amount => money(amount,currency);
    const plan=savingsPlan(s,saved,currentDay);
    let guidance;
    switch(plan.status){
      case 'reached': guidance='Goal reached';break;
      case 'undated': guidance='Set a target date to calculate monthly savings.';break;
      case 'overdue': guidance=`Target date passed · ${format(plan.remaining)} remaining`;break;
      case 'due': guidance=`Due this month · ${format(plan.remaining)} remaining`;break;
      case 'monthly': guidance=`<strong>${format(plan.amount)}</strong> per month <small>${plan.months} monthly deposits starting this month</small>`;break;
    }
    const deposits=data.transactions.filter(t=>t.goal===s.id&&t.direction==='contribution'&&t.date<=currentDay);
    const latest=deposits.reduce((last,t)=>!last||t.date>=last.date?t:last,null);
    const deposit=button('Record deposit',`deposit:${s.id}`,'primary');
    return row(s.title,`${format(saved)} saved of ${format(s.amount)} · ${percent}%${s.due?' · '+s.due:''}`,edit('savings',s.id))+
      meter(percent)+`<p class="savings-plan">${guidance}</p>`+
      `<div class="savings-deposit"><small>${latest?`Last deposit · ${format(latest.amount)} · ${esc(latest.date)}`:''}</small>${deposit}</div>`;
  }).join('')||blank('No savings goals yet.');
}
function englishPlan(){
  const sessions=data.englishPractice||[];
  const finished=sessions.filter(session=>session.marks.length===questionsPerLesson).length;
  const last=sessions[finished-1];
  const active=sessions[finished];
  const ready=finished<lessonDays && (!!active||!last||last.date<currentDay);
  let streak=0;
  let expected=last?.date===currentDay?currentDay:shift(currentDay,-1);
  for(let index=finished-1;index>=0&&sessions[index].date===expected;index--){
    streak++;
    expected=shift(expected,-1);
  }
  return {sessions,finished,last,ready,streak};
}

const englishSections={
  blanks:['Grammar Review','Your mistakes come back until you know them','fix',0],
  wisdom:['Daily Wisdom','Copy a short reflection','moon',2],
  sentences:['Sentence Practice','Copy one useful sentence','pen',6],
  vocabulary:['Vocabulary','Learn two new words','words',5],
  grammar:['Grammar Practice','Learn, play and speak','abc',7],
  'daily-story':['Daily Story','Read one short story','story',3],
  reading:['Reading','A book summary every day','books',8],
  'vocab-builder':['Vocabulary Builder','1,000 words for speaking','saved',4],
  'by-heart':['By Heart','Write sentences from memory','brain',1],
  'old-book':['Old grammar book','Your uploaded book','books',8],
  'old-mistakes':['Old book mistakes','Mistakes from your uploaded book','fix',0]
};
const englishBadge=id=>`<span class="en-badge tone-${englishSections[id][3]} icon-e-${englishSections[id][2]}" aria-hidden="true"><i></i></span>`;
function speakEnglish(text,rate=.92){
  if(!('speechSynthesis' in window))return;
  speechSynthesis.cancel();
  const speech=new SpeechSynthesisUtterance(text);speech.lang='en-GB';speech.rate=rate;speechSynthesis.speak(speech);
}
const speakButton=text=>'speechSynthesis' in window?`<button type="button" class="en-speak" data-speak="${esc(text)}" aria-label="Listen"><span class="icon-e-speak" aria-hidden="true"></span></button>`:'';
const stepDots=(done,total)=>`<div class="en-dots" role="img" aria-label="${done} of ${total} done">${Array.from({length:total},(_,i)=>`<i class="${i<done?'done':i===done?'now':''}"></i>`).join('')}</div>`;
// What each daily activity needs today. Activities that are not set up yet have no total.
function englishToday(){
  const count=(record,total)=>({done:data[record]?.date===currentDay?data[record].count:0,total});
  const words=wordStats(data.wordCourse,currentDay), books=booksToday(data.bookYear,currentDay), course=data.grammarCourse, review=reviewToday(course,currentDay), lesson=nextLesson(course), lessonsToday=courseStats(course,currentDay).today, story=storyStatus(currentDay);
  return {
    reading:{done:books.done,total:1,note:books.day?`Book ${books.day} of ${BOOK_TOTAL}`:'A book summary every day'},
    'vocab-builder':{done:Math.min(words.today,words.due?WORD_GOAL-1:WORD_GOAL),total:WORD_GOAL,note:words.due?`${words.due} ${words.due===1?'word':'words'} to review`:`${words.learned} of ${WORD_TOTAL.toLocaleString('en')} words learned`},
    blanks:review.total?{done:review.done,total:review.total,note:'Your mistakes come back until you know them'}:{total:0,note:review.waiting?'Nothing to review today':'No mistakes yet'},
    wisdom:count('wisdomPractice',wisdomCopies), sentences:count('sentencePractice',5), vocabulary:count('vocabularyPractice',2),
    grammar:lesson||lessonsToday?{done:lessonsToday?1:0,total:1,note:lesson?`Lesson ${lesson.number} · ${lesson.title}`:'All 72 lessons finished'}:{total:0,note:'All 72 lessons finished'},
    'daily-story':story?{done:story.done?1:0,total:1,note:story.title}:{total:0,note:'Add your story book'}
  };
}
function renderEnglishHome(){
  const today=englishToday(), active=Object.entries(today).filter(([,task])=>task.total), left=active.filter(([,task])=>task.done<task.total);
  const word=dailyVocabulary(currentDay)[0], hearts=data.byHeart||[];
  const row=(id,note,end)=>`<button type="button" class="en-row" data-action="english-section:${id}">${englishBadge(id)}<span><strong>${englishSections[id][0]}</strong><small>${esc(note)}</small></span>${end}</button>`;
  const arrow='<span class="en-arrow" aria-hidden="true">›</span>';
  main.insertAdjacentHTML('beforeend',`<div class="en">
    <section class="en-card en-hero" aria-labelledby="en-today-title">
      <div class="en-hero-top"><div><h2 id="en-today-title">${left.length?'Today’s practice':'Well done!'}</h2><p>${left.length?`${active.length-left.length} of ${active.length} finished`:'You finished everything for today.'}</p></div>
        <strong class="en-count" aria-hidden="true">${active.length-left.length}<span>/${active.length}</span></strong></div>
      ${stepDots(active.length-left.length,active.length)}
      ${left.length?`<button type="button" class="primary" data-action="english-section:${left[0][0]}">${left.length===active.length&&!left[0][1].done?'Start':'Continue'}: ${englishSections[left[0][0]][0]}</button>`:''}
    </section>
    ${word?`<section class="en-card en-word" aria-labelledby="word-title"><div><p>Word of the day</p><h2 id="word-title">${esc(word.word)}</h2><p class="en-meaning">${esc(word.meaning)}</p><p class="en-example">${esc(word.example)}</p></div>${speakButton(word.word+'. '+word.example)}</section>`:''}
    <section class="en-group"><h3>Every day</h3><div class="en-card">${Object.entries(today).map(([id,task])=>{
      const finished=task.total&&task.done>=task.total;
      return row(id,task.note||englishSections[id][1],finished?'<span class="en-pill done">Done ✓</span>':task.total>1?`<span class="en-pill">${task.done} of ${task.total}</span>`:arrow);
    }).join('')}</div></section>
    <section class="en-group"><h3>Any time</h3><div class="en-card">
      ${row('by-heart',hearts.length?`${hearts.filter(entry=>entry.count<byHeartGoal).length} in progress · ${hearts.filter(entry=>entry.count===byHeartGoal).length} complete`:'Add a sentence to remember',arrow)}
    </div></section></div>`);
}
const wordKey=text=>text.normalize('NFKC').replace(/[’‘]/g,"'").replace(/[“”]/g,'"');
// Colours each word of the shown text while the copy is typed.
function followCopy(target,typed){
  const words=typed.trim().split(/\s+/).filter(Boolean).map(wordKey), typing=!/\s$/.test(typed);
  target.querySelectorAll('span').forEach((span,index)=>{
    const wanted=wordKey(span.textContent), given=words[index];
    span.className=given===undefined?'':given===wanted?'ok':typing&&index===words.length-1&&wanted.startsWith(given)?'now':'bad';
  });
}
const copyWords=text=>text.split(/\s+/).map(word=>`<span>${esc(word)}</span>`).join(' ');

function renderCopyPractice(section){
  const day=currentDay;
  const vocabulary=section==='vocabulary';
  const sentence=section==='sentences';
  const record=vocabulary?'vocabularyPractice':sentence?'sentencePractice':'wisdomPractice';
  const copies=vocabulary?2:sentence?5:wisdomCopies;
  const completed=data[record]?.date===day?data[record].count:0;
  const done=completed===copies;
  const words=vocabulary?dailyVocabulary(day):null;
  const passage=vocabulary?{text:words[completed]?.example}:sentence?dailySentence(day):dailyWisdom(day);
  main.insertAdjacentHTML('beforeend',`<div class="en">
    ${vocabulary?words.map(({word,meaning,example},index)=>`<section class="en-card en-term ${index===completed?'current':''}">
        <header><div><h2>${esc(word)}</h2><p>${esc(meaning)}</p></div>${index<completed?'<span class="en-pill done">Done ✓</span>':''}${speakButton(word+'. '+example)}</header>
        <blockquote ${index===completed?'id="copy-text"':''}>${index===completed?copyWords(example):esc(example)}</blockquote>
      </section>`).join(''):`<section class="en-card en-passage" aria-label="${sentence?'Today’s sentence':'Today’s reflection'}">
      <header><span class="en-topic">${esc(passage.topic??passage.theme)}</span>${speakButton(passage.text)}</header>
      <blockquote id="copy-text">${copyWords(passage.text)}</blockquote>
      ${sentence?'':'<p class="wisdom-source">Original reflection inspired by Islamic values.</p>'}
    </section>`}
    <section class="en-card en-write" aria-labelledby="copy-practice-title">
      <header><h2 id="copy-practice-title" tabindex="-1">${done?'Done for today!':vocabulary?`Write the example for “${esc(words[completed].word)}”`:`Copy ${completed+1} of ${copies}`}</h2>${stepDots(completed,copies)}</header>
      ${done?`<p>${vocabulary?'Two new words are waiting tomorrow.':`A new ${sentence?'sentence':'reflection'} is waiting tomorrow.`}</p>${nextEnglishButton(section)}`:`<form id="copy-form" class="formstack">
        <label><span class="visually-hidden">Type the text shown above</span><textarea id="copy-entry" rows="3" maxlength="500" required autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Type it here…" aria-describedby="copy-help copy-error"></textarea></label>
        <p id="copy-help" class="en-help">Words turn green when they are right. Match the capital letters and punctuation too.</p>
        <p id="copy-error" class="warning" role="status"></p>
        <button type="submit" class="primary">Check</button>
      </form>`}
    </section>
  </div>`);
  if(done)return;
  const form=$('copy-form'), entry=$('copy-entry'), feedback=$('copy-error');
  entry.oninput=()=>{
    entry.removeAttribute('aria-invalid');
    feedback.textContent='';
    followCopy($('copy-text'),entry.value);
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    if(saving)return;
    if(day!==dateKey()){refreshDay();return;}
    const error=copyCorrection(passage.text,entry.value);
    if(error){
      entry.setAttribute('aria-invalid','true');
      feedback.textContent=error;
      entry.focus();
      return;
    }
    const submit=form.querySelector('[type=submit]');
    submit.disabled=true;
    try{
      await modify(next=>{next[record]={date:day,count:completed+1};});
      if(route()==='english'&&englishSection===section){
        ($('copy-entry')||$('copy-practice-title'))?.focus({preventScroll:true});
      }
    }catch(err){feedback.textContent=err.message;}
    finally{submit.disabled=false;}
  };
}

function nextEnglishButton(section){
  const next=Object.entries(englishToday()).find(([id,task])=>id!==section&&task.total&&task.done<task.total);
  return next?`<button type="button" class="primary" data-action="english-section:${next[0]}">Next: ${englishSections[next[0]][0]}</button>`:button('Back to English','english-section:home');
}

function renderByHeart(){
  const sentences=data.byHeart||[];
  const active=sentences.find(sentence=>sentence.id===byHeartId);
  if(!active){
    const inProgress=sentences.filter(sentence=>sentence.count<byHeartGoal);
    const completed=sentences.filter(sentence=>sentence.count===byHeartGoal);
    const list=(entries,done=false)=>entries.map(sentence=>`<article class="en-card en-heart">
      <button type="button" data-action="by-heart:${esc(encodeURIComponent(sentence.id))}"><strong>${esc(sentence.text)}</strong>
        ${stepDots(sentence.count,byHeartGoal)}<small>${done?'Complete ✓':`${sentence.count} of ${byHeartGoal} · Tap to practise`}</small></button>
      <button type="button" class="en-more" data-action="edit:byHeart:${esc(encodeURIComponent(sentence.id))}" aria-label="Edit sentence"><span class="nav-icon icon-pencil" aria-hidden="true"></span></button>
    </article>`).join('');
    main.insertAdjacentHTML('beforeend',`<div class="en">
      <section class="en-card en-intro"><div><h2 id="by-heart-title" tabindex="-1">Learn it by heart</h2><p>${sentences.length?'Tap a sentence. It hides, and you write it from memory.':'Add a sentence you want to remember. Then write it correctly 10 times from memory.'}</p></div>${button('+ Add sentence','edit:byHeart','primary')}</section>
      ${inProgress.length?`<section class="en-group"><h3>Learning</h3><div class="en-list">${list(inProgress)}</div></section>`:''}
      ${completed.length?`<section class="en-group"><h3>Completed</h3><div class="en-list">${list(completed,true)}</div></section>`:''}
    </div>`);
    return;
  }
  const done=active.count===byHeartGoal, letters=active.text.replace(/([\p{L}\p{N}])[\p{L}\p{N}'’]*/gu,'$1…');
  main.insertAdjacentHTML('beforeend',`<div class="en"><section class="en-card en-write" aria-labelledby="by-heart-title">
    <header><h2 id="by-heart-title" tabindex="-1">${done?'You know it by heart!':`Write it from memory · ${active.count+1} of ${byHeartGoal}`}</h2>${stepDots(active.count,byHeartGoal)}</header>
    ${done?`<blockquote>${esc(active.text)}</blockquote><p>You wrote this sentence correctly 10 times.</p>`:`
      <p id="by-heart-hint" class="en-hint" hidden>${esc(letters)}</p>
      <form id="by-heart-form" class="formstack">
        <label><span class="visually-hidden">Write the sentence from memory</span>
          <textarea id="by-heart-entry" rows="4" maxlength="${byHeartMaxLength}" required placeholder="Write the sentence…"
            autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-describedby="by-heart-feedback"></textarea>
        </label>
        <p id="by-heart-feedback" class="warning" role="status"></p>
        <button type="submit" class="primary">Check</button>
        <button type="button" class="secondary" id="by-heart-help">Show first letters</button>
      </form>`}
    ${button('Back to sentences','by-heart')}
  </section></div>`);
  if(done)return;
  const form=$('by-heart-form'), entry=$('by-heart-entry'), feedback=$('by-heart-feedback');
  $('by-heart-help').onclick=event=>{const hint=$('by-heart-hint');hint.hidden=!hint.hidden;event.currentTarget.textContent=hint.hidden?'Show first letters':'Hide first letters';entry.focus();};
  entry.oninput=()=>{
    entry.removeAttribute('aria-invalid');
    feedback.textContent='';
  };
  form.onsubmit=async event=>{
    event.preventDefault();
    if(saving)return;
    if(entry.value.trim()!==active.text.trim()){
      const wanted=active.text.trim().split(/\s+/), given=entry.value.trim().split(/\s+/), wrong=wanted.findIndex((word,index)=>word!==given[index]);
      entry.setAttribute('aria-invalid','true');
      feedback.textContent=wrong<0?given.length>wanted.length?'Almost. You wrote extra words at the end.':'Almost. Check the spaces between the words.':given[wrong]===undefined?`Good so far. ${wanted.length-given.length} more ${wanted.length-given.length===1?'word is':'words are'} missing.`:`Look at word ${wrong+1}: “${given[wrong]}”. It is not right yet.`;
      entry.focus();
      return;
    }
    const submit=form.querySelector('[type=submit]');
    submit.disabled=true;
    try{
      await modify(next=>{next.byHeart.find(sentence=>sentence.id===active.id).count++;});
      if(route()==='english'&&englishSection==='by-heart'&&byHeartId===active.id){
        ($('by-heart-entry')||$('by-heart-title'))?.focus({preventScroll:true});
      }
    }catch(error){feedback.textContent=error.message;}
    finally{submit.disabled=false;}
  };
}

async function saveVocabularyChange(op){
  if(saving)throw Error('Another save is in progress. Try again.');
  const generation=viewGeneration;saving=true;
  try{
    for(let attempt=0;attempt<3;attempt++){
      const latest=await api();
      if(generation!==viewGeneration||!data)throw Error('Please unlock or sign in again.');
      revision=latest.revision;data=latest.data||empty();
      const result=changeVocabulary(data.vocabularyBuilder||[],op);
      const next={...data,vocabularyBuilder:result.list};
      try{
        const response=await api('PUT',{revision,data:next});
        if(generation!==viewGeneration)throw Error('Workspace closed during save.');
        revision=response.revision;data=next;return result.id;
      }catch(error){if(error.status!==409||attempt===2)throw error;}
    }
  }finally{saving=false;}
}
async function saveVocabularyWord(word){
  return saveVocabularyChange({type:'add',id:crypto.randomUUID(),word});
}
let vocabTab='learning', vocabCard=null, readingTab='year';
function renderVocabularyBuilder(){
  main.insertAdjacentHTML('beforeend','<div id="word-course-root" class="en"></div>');
  mountWords($('word-course-root'),{today:currentDay,state:data.wordCourse,own:data.vocabularyBuilder||[],speak:speakEnglish,drawOwn:renderOwnWords,
    save:change=>modify(workspace=>{workspace.wordCourse=change(workspace.wordCourse);}),
    passOwn:async id=>{await saveVocabularyChange({type:'learned',id,learned:true});if(route()==='english'&&englishSection==='vocab-builder')render();}});
}
function renderOwnWords(){
  const entries=data.vocabularyBuilder||[],learned=entries.filter(e=>e.learned),learning=entries.filter(e=>!e.learned);
  const active=entries.find(e=>e.id===vocabEditId);
  const cards=learning.filter(e=>e.meaning.trim());
  if(vocabCard&&!cards.length)vocabCard=null;
  if(vocabCard){
    vocabCard.index%=cards.length;
    const entry=cards[vocabCard.index];
    main.insertAdjacentHTML('beforeend',`<div class="en" data-own-words><section class="en-card en-flash" aria-live="polite"><p>Card ${vocabCard.index+1} of ${cards.length}</p><h2>${esc(entry.word)}</h2>${speakButton(entry.word)}
      ${vocabCard.open?`<p class="en-meaning">${esc(entry.meaning)}</p>${entry.example?`<p class="en-example">${esc(entry.example)}</p>`:''}`:'<p>Do you remember the meaning?</p>'}
      <button type="button" class="primary" id="flash-next">${vocabCard.open?'Next word':'Show meaning'}</button><button type="button" class="secondary" id="flash-close">Finish</button></section></div>`);
    $('flash-next').onclick=()=>{vocabCard=vocabCard.open?{index:vocabCard.index+1,open:false}:{...vocabCard,open:true};render();$('flash-next').focus({preventScroll:true});};
    $('flash-close').onclick=()=>{vocabCard=null;render();};
    return;
  }
  const shown=vocabTab==='completed'?learned:learning;
  const rows=shown.map(e=>`<article class="en-card en-saved">
      <header><h3>${esc(e.word)}</h3>${speakButton(e.word+(e.example?'. '+e.example:''))}</header>
      ${e.meaning?`<p class="en-meaning">${esc(e.meaning)}</p>`:'<p class="en-help">Add your own meaning, then your own example.</p>'}
      ${e.example?`<p class="en-example">${esc(e.example)}</p>`:e.meaning?'<p class="en-help">Add your own example.</p>':''}
      <footer>${e.learned||e.meaning.trim()&&e.example.trim()?`<button type="button" class="${e.learned?'secondary':'primary'}" data-vocab-learn="${esc(e.id)}">${e.learned?'Learn again':'Take the test'}</button>`:`<button type="button" class="primary" data-vocab-edit="${esc(e.id)}">Add notes</button>`}
        <span><button type="button" class="en-more" data-vocab-edit="${esc(e.id)}" aria-label="Edit ${esc(e.word)}"><span class="nav-icon icon-pencil" aria-hidden="true"></span></button>
        <button type="button" class="en-more en-delete" data-vocab-delete="${esc(e.id)}" aria-label="Delete ${esc(e.word)}"><span class="icon-e-trash" aria-hidden="true"></span></button></span></footer>
    </article>`).join('');
  main.insertAdjacentHTML('beforeend',`<div class="en" data-own-words>
    <section class="en-card en-hero"><div class="en-hero-top"><div><h2>${learned.length} of ${entries.length} words learned</h2><p>${entries.length?`${learning.length} still learning`:'Save a word and write what it means to you.'}</p></div></div>
      <progress value="${learned.length}" max="${Math.max(entries.length,1)}" aria-label="Vocabulary learning progress"></progress>
      ${cards.length?'<button type="button" class="primary" id="flash-start">Practise with cards</button>':''}</section>
    <details class="en-card en-form" ${active||!entries.length?'open':''}><summary>${active?`Edit “${esc(active.word)}”`:'+ Add a word'}</summary>
      <form id="vocab-form" class="formstack">
        <label>Word<input id="vocab-word" name="word" maxlength="100" required value="${esc(active?.word||'')}" placeholder="Word or short phrase"></label>
        <label>My meaning<textarea id="vocab-meaning" name="meaning" maxlength="500" rows="2" placeholder="In your own words">${esc(active?.meaning||'')}</textarea></label>
        <label>My example<textarea name="example" maxlength="500" rows="2" placeholder="Your own sentence with this word">${esc(active?.example||'')}</textarea></label>
        <p id="vocab-status" role="status" class="warning"></p>
        <button type="submit" class="primary">Save word</button>${active?'<button type="button" class="secondary" id="vocab-cancel">Cancel</button>':''}
      </form>
    </details>
    ${entries.length?`<div class="en-switch" role="group" aria-label="Show words">${[['learning','Learning',learning],['completed','Completed',learned]].map(([id,label,list])=>`<button type="button" data-vocab-tab="${id}" aria-pressed="${vocabTab===id}">${label} · ${list.length}</button>`).join('')}</div>
    <div class="en-list">${rows||`<p class="en-empty">${vocabTab==='completed'?'Words come here after you pass the test.':'You know all your saved words. Add a new one.'}</p>`}</div>`:''}
  </div>`);
  for(const control of main.querySelectorAll('[data-vocab-tab]'))control.onclick=()=>{vocabTab=control.dataset.vocabTab;render();main.querySelector(`[data-vocab-tab="${vocabTab}"]`).focus({preventScroll:true});};
  if($('flash-start'))$('flash-start').onclick=()=>{vocabCard={index:0,open:false};render();window.scrollTo(0,0);};
  const status=$('vocab-status'),form=$('vocab-form');
  if($('vocab-cancel'))$('vocab-cancel').onclick=()=>{vocabEditId='';render();};
  form.onsubmit=async e=>{
    e.preventDefault();const submit=form.querySelector('[type=submit]');if(submit.disabled)return;
    submit.disabled=true;status.textContent='';
    const values=Object.fromEntries(new FormData(form));
    try{
      if(active)await saveVocabularyChange({type:'edit',id:active.id,...values});
      else {
        const id=crypto.randomUUID();
        // Add and write notes in one revision-safe operation.
        await saveVocabularyChange({type:'create',id,...values});
      }
      vocabEditId='';if(route()==='english'&&englishSection==='vocab-builder'){render();toast('Word saved.');}
    }catch(error){status.textContent=error.message;submit.disabled=false;}
  };
  for(const control of main.querySelectorAll('[data-vocab-edit]'))control.onclick=()=>{vocabEditId=control.dataset.vocabEdit;render();$('vocab-form').closest('details').scrollIntoView({block:'start'});$('vocab-meaning').focus({preventScroll:true});};
  for(const control of main.querySelectorAll('[data-vocab-delete]'))control.onclick=async()=>{
    const entry=entries.find(e=>e.id===control.dataset.vocabDelete);
    if(!entry||control.disabled||!window.confirm('Delete "'+entry.word+'" and its meaning, example and progress from Vocabulary Builder?'))return;
    control.disabled=true;
    try{
      await saveVocabularyChange({type:'delete',id:entry.id});
      if(vocabEditId===entry.id)vocabEditId='';
      if(route()==='english'&&englishSection==='vocab-builder'){render();toast('Word deleted.');}
    }catch(error){toast(error.message);control.disabled=false;}
  };
  for(const control of main.querySelectorAll('[data-vocab-learn]'))control.onclick=async()=>{
    const entry=entries.find(e=>e.id===control.dataset.vocabLearn);if(!entry||control.disabled)return;
    if(!entry.learned){testOwnWord(entry);window.scrollTo(0,0);return;}
    control.disabled=true;
    try{await saveVocabularyChange({type:'learned',id:entry.id,learned:!entry.learned});if(route()==='english'&&englishSection==='vocab-builder')render();}
    catch(error){toast(error.message);control.disabled=false;}
  };
}

function renderEnglish(){
  if('speechSynthesis' in window)speechSynthesis.cancel();
  if(!Object.hasOwn(englishSections,englishSection)){renderEnglishHome();return;}
  main.insertAdjacentHTML('beforeend',`<div class="en-bar"><button type="button" data-action="english-section:home"><span aria-hidden="true">‹</span> All practice</button></div>`);
  const root=id=>{main.insertAdjacentHTML('beforeend',`<div id="${id}" class="en"></div>`);return $(id);};
  if(englishSection==='vocab-builder'){renderVocabularyBuilder();return;}
  if(englishSection==='by-heart'){renderByHeart();return;}
  if(englishSection==='grammar'||englishSection==='blanks'){
    const prior=englishPlan().finished, open=section=>{englishSection=section;render();window.scrollTo(0,0);};
    mountGrammarCourse(root('grammar-course-root'),{today:currentDay,state:data.grammarCourse,speak:speakEnglish,openOld:open,
      openCourse:englishSection==='blanks'?()=>open('grammar'):null,
      save:async change=>{await modify(workspace=>{workspace.grammarCourse=change(workspace.grammarCourse);});return data.grammarCourse;}});
    if(prior&&englishSection==='grammar')main.insertAdjacentHTML('beforeend',`<details class="en-card en-form en-prior"><summary>Previous 90-day course</summary><p>${prior} of ${lessonDays} days completed. Your previous results are preserved.</p></details>`);
    return;
  }
  if(englishSection==='old-book'){void mountBookGrammar(root('book-grammar-root'),currentDay,syncGrammarBookScores);return;}
  if(englishSection==='reading'){
    main.insertAdjacentHTML('beforeend',`<div class="en"><div class="en-switch" role="group" aria-label="Reading">${[['year','A book a day'],['own','My books']].map(([id,label])=>`<button type="button" data-reading-tab="${id}" aria-pressed="${readingTab===id}">${label}</button>`).join('')}</div></div>`);
    for(const control of main.querySelectorAll('[data-reading-tab]'))control.onclick=()=>{readingTab=control.dataset.readingTab;render();main.querySelector(`[data-reading-tab="${readingTab}"]`).focus({preventScroll:true});};
    if(readingTab==='own'){void mountReading(root('reading-root'),syncReadingWorkspace,{onAddWord:saveVocabularyWord});return;}
    mountBookYear(root('book-year-root'),{today:currentDay,state:data.bookYear,onAddWord:saveVocabularyWord,save:change=>modify(workspace=>{workspace.bookYear=change(workspace.bookYear);})});
    return;
  }
  if(englishSection==='daily-story'){mountDailyStory(root('daily-story-root'),currentDay,panel=>mountCareerDictionary(panel,{story:true,onAddWord:saveVocabularyWord}));return;}
  if(englishSection!=='old-mistakes'){renderCopyPractice(englishSection);return;}
  const mistakes=root('grammar-mistakes-root');
  void mountGrammarMistakes(mistakes,currentDay,data.grammarBookScores,data.grammarMistakePractice,async local=>{
    const scores=await syncGrammarBookScores(local);
    return {scores,state:data.grammarMistakePractice};
  },saveGrammarMistakeResult);
}

function currentEnglishQuestion(){
  if(englishReview){
    const {questions,index}=englishReview;
    return {question:questions[index],index,total:questions.length,title:'Review practice',key:'review-'+index};
  }
  const {sessions,finished,ready}=englishPlan();
  if(!ready)return null;
  const index=sessions[finished]?.marks.length||0;
  const day=finished+1;
  const {title,questions}=englishLesson(day);
  return {question:questions[index],index,total:questionsPerLesson,title:`Day ${day} · ${title}`,key:`day-${day}-${index}`,day};
}

function renderEnglishQuestion(focus=false){
  const item=currentEnglishQuestion();
  if(!item)return;
  const {question,index,total,title,key}=item;
  if(englishTurn?.key!==key)englishTurn={key,tries:0,result:'',answer:''};
  const turn=englishTurn;
  const choices=question.choices.map(choice=>button(choice,`english-choice:${encodeURIComponent(choice)}`)).join('');
  $('english-game').innerHTML=`<section class="tile english-question" aria-labelledby="english-prompt">
    <div class="english-question-head"><span>${title}</span><strong>${index+1} / ${total}</strong></div>
    <progress value="${index+(turn.result?1:0)}" max="${total}" aria-label="Lesson progress"></progress>
    <p class="eyebrow english-topic">${esc(question.topic)}</p>
    <h2 id="english-prompt" tabindex="-1">${question.prompt.split('___').map(part=>esc(part)).join('<span class="english-blank" aria-label="blank">____</span>')}</h2>
    ${turn.result?`<div class="english-feedback ${turn.result==='R'?'correction':'correct'}" role="status" tabindex="-1" id="english-result">
      <strong>${turn.result==='R'?'Answer revealed':turn.result==='F'?'Correct on the first try!':'Correct! The hint helped.'}</strong>
      <p class="english-sentence">${esc(question.completed)}</p>
      <p>${esc(question.explanation)}</p>
    </div>
    <div class="actions">${button(index+1===total?'Finish practice':'Next question','english-next','primary')}</div>`:
    `<form id="english-answer-form" class="formstack">
      <label>Type your answer<input id="english-answer" name="answer" type="text" value="${esc(turn.answer)}" maxlength="80" autocomplete="off" autocorrect="off" spellcheck="false" required></label>
      <div class="actions"><button type="submit" class="primary">Check answer</button></div>
    </form>
    <div class="actions english-choices" role="group" aria-label="Or choose an answer">${choices}</div>
    ${turn.tries?`<div class="english-feedback hint" role="status" tabindex="-1" id="english-result"><strong>Try again</strong><p>${esc(question.hint)}</p></div><div class="actions">${button('Show answer','english-reveal')}</div>`:''}`}
    ${englishReview?button('Back to course','english-end-review'):''}
  </section>`;
  const form=$('english-answer-form');
  if(form)form.onsubmit=event=>{event.preventDefault();checkEnglishAnswer($('english-answer').value);};
  if(focus)($('english-result')||$('english-prompt')).focus({preventScroll:true});
}

function checkEnglishAnswer(answer){
  const item=currentEnglishQuestion();
  if(!item||englishTurn?.key!==item.key||englishTurn.result||!englishAnswerKey(answer))return;
  englishTurn.answer=answer;
  if(englishAnswerKey(answer)===englishAnswerKey(item.question.answer)){
    englishTurn.result=englishTurn.tries?'H':'F';
  }else if(++englishTurn.tries>=2){
    englishTurn.result='R';
  }
  renderEnglishQuestion(true);
}

async function nextEnglishQuestion(){
  const item=currentEnglishQuestion();
  if(!item||englishTurn?.key!==item.key||!englishTurn.result)return;
  if(englishReview){
    if(++englishReview.index===englishReview.questions.length){
      englishReview=null;
      englishTurn=null;
      render();
      toast('Review complete.');
    }else renderEnglishQuestion(true);
    return;
  }
  const mark=englishTurn.result;
  await modify(next=>{
    const sessions=next.englishPractice??=[];
    const current=sessions[item.day-1]||{date:currentDay,marks:''};
    sessions[item.day-1]={date:currentDay,marks:current.marks+mark};
  });
  if(route()==='english')($('english-feedback-title')||$('english-prompt'))?.focus({preventScroll:true});
}

function startEnglishReview(){
  const {sessions,finished}=englishPlan();
  const questions=[];
  for(let day=finished;day>0&&questions.length<questionsPerLesson;day--){
    const marks=sessions[day-1].marks;
    const lesson=englishLesson(day);
    for(const [index,mark] of [...marks].entries()){
      if(mark!=='F')questions.push(lesson.questions[index]);
    }
  }
  if(!finished)return;
  englishReview={index:0,questions:questions.length?questions.slice(0,questionsPerLesson):englishLesson(finished).questions};
  englishTurn=null;
  render();
  $('english-prompt')?.focus({preventScroll:true});
}

function renderFun(){
  main.insertAdjacentHTML('beforeend','<div id="fun-root" class="en"></div>');
  mountFun($('fun-root'),{today:currentDay,state:data.funEnglish,speak:speakEnglish,
    save:async change=>{if(saving)throw Error('Another save is in progress. Try again.');await modify(workspace=>{workspace.funEnglish=change(workspace.funEnglish);});}});
}
function renderTrading(){
  main.insertAdjacentHTML('beforeend','<div id="trading-root" class="hb tr"></div>');
  mountTrading($('trading-root'),{today:currentDay,state:data.trading,esc,toast,format:day=>historyDate.format(new Date(day)),
    save:async change=>{if(saving)throw Error('Another save is in progress. Try again.');await modify(workspace=>{workspace.trading=change(workspace.trading);});}});
}
window.addEventListener('popstate',()=>{if(data&&route()==='trading')closeTradingPage();});
let lookOpen=false, excelPeriod='all';
window.addEventListener('popstate',()=>{if(data&&lookOpen&&route()==='settings'){lookOpen=false;render();}});
function renderLook(){
  main.innerHTML='<div id="look-root" class="hb lk"></div>';
  const choose=theme=>{applyTheme(theme);try{localStorage.setItem(themePreference,theme);}catch{}};
  mountLook($('look-root'),{esc,toast,themes,theme:activeTheme,current:()=>activeTheme,pages,labels:launcherLabels,all:homeChoices(),isDark,auto:autoTheme,setTheme:choose,apply:()=>applyTheme(activeTheme),back:()=>history.back()});
}
function excelPeriods(){
  const month=currentDay.slice(0,7), prior=monthOffset(month,-1), years=[...new Set(data.transactions.map(t=>t.date.slice(0,4)))].sort().reverse();
  return [{id:'all',label:'All records'},...years.map(year=>({id:year,label:'Year '+year,from:year+'-01-01',to:year+'-12-31'})),
    ...[month,prior].map(id=>({id,label:monthName(id),from:id+'-01',to:monthEnd(id)}))];
}
function renderYouTube(){
  main.insertAdjacentHTML('beforeend','<div id="videos-root" class="en"></div>');
  mountVideos($('videos-root'),{today:currentDay,data,esc,shift,toast,format:day=>historyDate.format(new Date(day)),
    save:change=>{if(saving)throw Error('Another save is in progress. Try again.');return modify(change);}});
}

function renderTides(){
  main.insertAdjacentHTML('beforeend',`<div id="tides-root" class="tides-layout">
    <div id="tides-result" class="tides-results"></div>
    <div class="tides-tools">
      <a class="secondary tides-link" href="#nakaiy">Nakaiy calendar</a>
      <button type="button" class="secondary" id="tides-refresh">Refresh</button>
      <p id="tides-last-check" class="muted" role="status"></p>
    </div>
    <p class="muted tides-note">Times are in Maldives time. Gauge heights use the station’s own reference level. Check official marine forecasts and warnings before travelling at sea.</p>
  </div>`);
  mountTides($('tides-root'),$('tide-station'),esc);
}

function renderNakaiy(){
  const day=nakaiyDate||currentDay;
  const catalog=nakaiyEntries(data.nakaiy);
  const current=catalog.find(entry=>inNakaiy(entry,day));
  const upcoming=current?null:nextNakaiy(catalog,day);
  const averages=current?nakaiyAverages.filter(([key])=>current[key]!=null):[];
  let tracker=null, around='';
  if(current){
    const start=nakaiyStart(current,day);
    const end=(Number(start.slice(0,4))+Number(current.start>current.end))+'-'+current.end;
    const length=Math.round((Date.parse(end)-Date.parse(start))/86400000)+1;
    const index=Math.round((Date.parse(day)-Date.parse(start))/86400000)+1;
    if(length>0&&length<=40&&index>=1&&index<=length)tracker={length,index};
    const at=catalog.indexOf(current);
    const pick=n=>catalog[(at+n+catalog.length)%catalog.length];
    const startOf=entry=>{let year=Number(day.slice(0,4));let s=year+'-'+entry.start;if(s<=day)s=(year+1)+'-'+entry.start;return s;};
    around=`<section class="nakaiy-around" aria-labelledby="nakaiy-around-title"><h2 id="nakaiy-around-title">Around ${day===currentDay?'now':'this date'}</h2>
      ${[-1,0,1,2].map(n=>{const entry=pick(n);const number=catalog.indexOf(entry)+1;
        const status=n<0?'Ended':n===0?(day===currentDay?'Now':'Selected'):(()=>{const d=countdownDays(day,startOf(entry));return d===1?'In 1 day':`In ${d} days`;})();
        return `<button type="button" class="nakaiy-around-row${n===0?' current':''}" data-action="nakaiy-select:${esc(entry.id)}">
          <span class="nakaiy-number">${number}</span><span class="nakaiy-around-copy"><strong>${esc(entry.title)}</strong><small>${esc(nakaiyRangeLabel(entry))}</small></span>
          <span class="nakaiy-status">${status}</span></button>`;}).join('')}</section>`;
  }
  main.innerHTML+=`<div class="nakaiy-layout">
    <div class="nakaiy-content">
      <div class="tile nakaiy-date-bar">
        <label>Find Nakaiy by date<input id="nakaiy-date" type="date" min="1900-01-01" max="9998-12-31" value="${esc(day)}"></label>
        ${button('Today','nakaiy-today')}
      </div>
      <section class="nakaiy-feature" aria-labelledby="nakaiy-name">
        <div class="nakaiy-feature-top"><p class="eyebrow">${current?`${day===currentDay?'Current':'Selected'} Nakaiy · ${catalog.indexOf(current)+1} of ${catalog.length} · ${esc(current.season)}`:(day===currentDay?'Today in Maldives':esc(nakaiyDayLabel(day)))}</p>
          ${current?edit('nakaiy',current.id):''}</div>
        <h2 id="nakaiy-name">${current?esc(current.title):'No entry for this date yet'}</h2>
        ${current?`<p class="nakaiy-range">${esc(nakaiyOccurrence(current,day))}${tracker?` · day ${tracker.index} of ${tracker.length}`:''}</p>
          ${tracker?`<div class="nakaiy-days" aria-hidden="true">${Array.from({length:tracker.length},(_,i)=>`<i class="${i+1<tracker.index?'past':i+1===tracker.index?'now':''}"></i>`).join('')}</div>`:''}
          ${current.summary?`<p class="nakaiy-summary">${esc(current.summary)}</p>`:''}`:
          `<p class="nakaiy-summary">Next recorded Nakaiy is ${esc(upcoming.entry.title)} on ${esc(nakaiyDayLabel(upcoming.start))}.</p>
          ${button('View '+upcoming.entry.title,'nakaiy-date:'+upcoming.start)}`}
      </section>
      ${around}
      ${averages.length?`<section class="tile nakaiy-averages"><h2>Reference averages</h2>
        <dl>${averages.map(([key,label,unit])=>`<div><dt>${label}</dt><dd>${esc(current[key])} <small>${unit}</small></dd></div>`).join('')}</dl>
      </section>`:''}
      ${current?`<div class="nakaiy-notes">${nakaiyNotes.filter(([key])=>current[key]).map(([key,label])=>
        `<section class="tile"><h2>${label}</h2><p>${esc(current[key])}</p></section>`).join('')}</div>`:''}
      <p class="nakaiy-source muted">Traditional calendar and reference averages from the supplied records. For current weather and sea conditions, check the official forecast.</p>
    </div>
    <section class="tile nakaiy-catalog" aria-labelledby="nakaiy-list">
      <div class="section-head"><h2 id="nakaiy-list">Recorded Nakaiy</h2><strong>${catalog.length} of ${nakaiyTotal}</strong></div>
      ${nakaiySeasons.filter(season=>catalog.some(entry=>entry.season===season)).map(season=>`
        <h3>${season}</h3><ul>${catalog.filter(entry=>entry.season===season).map(entry=>`
          <li><button type="button" data-action="nakaiy-select:${esc(entry.id)}" aria-pressed="${entry.id===current?.id}">
          <span>${esc(entry.title)}</span><small>${esc(nakaiyRangeLabel(entry))}</small></button></li>`).join('')}</ul>`).join('')}
    </section>
  </div>`;
  const field=$('nakaiy-date');
  field.onchange=()=>{
    if(field.value&&field.validity.valid){nakaiyDate=field.value;render();$('nakaiy-date').focus({preventScroll:true});}
  };
}

const journalPrompts=['What small moment today are you thankful for?','What went well today?','What would you do differently tomorrow?',
  'Who made your day a little better?','What did you learn today?','What is one thing you are proud of today?','What is on your mind tonight?'];
const weekdayShort=new Intl.DateTimeFormat('en-GB',{weekday:'short',timeZone:'UTC'});
const monthYear=new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'});
function renderJournal(){
  const entries=[...data.journal].sort((a,b)=>b.date.localeCompare(a.date));
  const prompt=journalPrompts[Math.floor(Date.parse(currentDay)/86400000)%journalPrompts.length];
  const thisMonth=entries.filter(j=>j.date.slice(0,7)===currentDay.slice(0,7)).length;
  main.innerHTML+=`<div class="journal-workspace">
    <section class="journal-compose" aria-labelledby="journal-prompt">
      <p class="eyebrow">Tonight’s prompt</p>
      <p class="journal-prompt" id="journal-prompt">${prompt}</p>
      <form id="journal-quick">
        <label class="visually-hidden" for="journal-note">Journal entry for today</label>
        <textarea id="journal-note" name="note" maxlength="10000" required placeholder="Start writing…"></textarea>
        <button class="primary">Save entry</button><p id="journal-error" role="alert"></p>
      </form>
    </section>
    <section aria-labelledby="journal-recent">
      <div class="section-head"><h2 id="journal-recent">Recent entries</h2><small class="muted">${thisMonth} this month</small></div>
      <div class="journal-list">${entries.map(j=>`<details class="journal-row">
        <summary><span class="journal-date"><strong>${Number(j.date.slice(8))}</strong><small>${weekdayShort.format(new Date(j.date))}</small></span>
          <span class="journal-preview"><strong>${monthYear.format(new Date(j.date))}</strong><span>${esc(j.note)}</span></span></summary>
        <div class="journal-full"><p class="journal">${esc(j.note)}</p>${edit('journal',j.id)}</div>
      </details>`).join('')||blank('No entries yet. Write your first one above.')}</div>
    </section>
  </div>`;
  $('journal-quick').onsubmit=async e=>{
    e.preventDefault();
    const note=$('journal-note').value.trim(), submit=e.currentTarget.querySelector('.primary');
    if(!note)return;
    submit.disabled=true;
    try{await modify(next=>next.journal.push({id:crypto.randomUUID(),date:currentDay,note}));toast('Journal entry saved.');}
    catch(err){$('journal-error').textContent=err.message;submit.disabled=false;}
  };
}

let countdownTimer=null;
function renderCountdowns(){
  clearInterval(countdownTimer);
  const events=[...(data.countdowns||[])].sort((a,b)=>a.date.localeCompare(b.date)||a.title.localeCompare(b.title));
  if(!events.length){
    main.innerHTML+=section('Your countdowns',null,blank('Add an event to see how many days are left or how many days have passed.'));
    return;
  }
  const upcoming=events.filter(event=>event.date>=currentDay);
  const pinned=upcoming.find(event=>event.favorite)||upcoming[0];
  const actions=event=>`<div class="countdown-actions">
          <button type="button" class="countdown-heart" data-action="countdown-favorite:${esc(event.id)}"
            aria-label="Favourite ${esc(event.title)}" aria-pressed="${event.favorite}">${event.favorite?'♥':'♡'}</button>
          <button type="button" class="countdown-edit" data-action="edit:countdowns:${esc(event.id)}" aria-label="Edit ${esc(event.title)}" title="Edit"><span class="nav-icon icon-pencil" aria-hidden="true"></span></button>
        </div>`;
  const cards=(title,id,list)=>list.length?`<section class="countdown-group" aria-labelledby="countdown-${id}">
    <h2 id="countdown-${id}">${title}</h2><div class="countdown-list">${list.map(event=>{
      const days=countdownDays(currentDay,event.date);
      const number=Math.abs(days);
      return `<article class="countdown-card countdown-${id}">
        <div class="countdown-number">${days===0?'<strong>Today</strong>':`<strong>${number.toLocaleString('en-GB')}</strong>
          <span>${number===1?'day':'days'}${days>0?'':' ago'}</span>`}</div>
        <div class="countdown-detail"><h3>${esc(event.title)}</h3><time datetime="${esc(event.date)}">${historyDate.format(new Date(event.date))}</time></div>
        ${actions(event)}
      </article>`;
    }).join('')}</div>
  </section>`:'';
  main.innerHTML+=`<div class="countdown-workspace">
    ${pinned?`<section class="countdown-hero" aria-labelledby="countdown-pinned">
      <div class="countdown-hero-head"><div><p class="eyebrow">${pinned.favorite?'Pinned':'Next up'}</p>
        <h2 id="countdown-pinned">${esc(pinned.title)}</h2><p class="muted">${historyDate.format(new Date(pinned.date))}</p></div>${actions(pinned)}</div>
      <div class="countdown-clock" id="countdown-clock" data-target="${esc(pinned.date)}">
        ${['days','hours','min','sec'].map(unit=>`<div><strong data-unit="${unit}">0</strong><small>${unit}</small></div>`).join('')}
      </div>
    </section>`:''}
    ${cards(pinned?'Coming up':'Upcoming','upcoming',upcoming.filter(event=>event!==pinned))}
    ${cards('Previous','previous',events.filter(event=>event.date<currentDay).reverse())}
  </div>`;
  const clock=$('countdown-clock');
  if(!clock)return;
  const target=Date.parse(clock.dataset.target+'T00:00:00+05:00');
  const tick=()=>{
    if(!clock.isConnected){clearInterval(countdownTimer);return;}
    const left=Math.max(0,target-Date.now());
    const parts={days:Math.floor(left/86400000),hours:Math.floor(left/3600000)%24,min:Math.floor(left/60000)%60,sec:Math.floor(left/1000)%60};
    clock.querySelectorAll('[data-unit]').forEach(el=>{el.textContent=String(parts[el.dataset.unit]).padStart(el.dataset.unit==='days'?1:2,'0');});
  };
  tick();
  countdownTimer=setInterval(tick,1000);
}

let dashboardAlertMinute='';
function updateDashboardAlerts(time=habitClock()){
  const trigger=$('dashboard-alerts');
  if(!trigger)return;
  const month=currentDay.slice(0,7);
  const reports=new Map(currencies.map(c=>[c,totals(month,c)]));
  const budgets=data.budgets.filter(b=>b.month===month).flatMap(b=>{
    const currency=currencyOf(b);
    const spent=reports.get(currency).categories.get(b.category)||0;
    if(spent<b.amount*.8)return [];
    const state=spent>b.amount?'Over budget':spent===b.amount?'Budget limit reached':'Near budget limit';
    return [row(b.category+' · '+currency,state,button('View budget','dashboard-budget:'+currency))];
  });
  const reminders=data.habits.filter(h=>h.reminder===true&&h.time&&h.time<=time&&scheduled(h,currentDay)&&!h.logs.includes(currentDay))
    .sort((a,b)=>a.time.localeCompare(b.time))
    .map(h=>row(h.title,`Scheduled for ${h.time} · Maldives time`,button('Open habits','dashboard-habits')));
  const count=budgets.length+reminders.length;
  trigger.setAttribute('aria-label',count?`Notifications, ${count} active`:'Notifications');
  const badge=$('dashboard-alert-count');
  badge.hidden=!count;
  badge.textContent=count;
  $('dashboard-alert-list').innerHTML=count
    ? (budgets.length?`<section><h3>Budget alerts</h3>${budgets.join('')}</section>`:'')+
      (reminders.length?`<section><h3>Habit reminders</h3>${reminders.join('')}</section>`:'')
    : '<p class="muted">No active alerts or reminders.</p>';
  dashboardAlertMinute=time;
}

function dashboardProgress({id,icon,title,description,href,action,label,complete,total}){
  const percent=total?Math.round(100*complete/total):0;
  return `<section class="tile dashboard-progress dashboard-${id}" aria-labelledby="dashboard-${id}-title">
    <div class="dashboard-glyph" aria-hidden="true"><span class="nav-icon icon-${icon}"></span></div>
    <div class="dashboard-progress-copy">
      <h2 id="dashboard-${id}-title">${title}</h2>
      <p class="muted">${description}</p>
      <a class="dashboard-pill" href="#${href}" data-action="${action}">${label}</a>
    </div>
    <div class="dashboard-ring" data-progress="${percent}" aria-hidden="true"><span>${percent}%</span></div>
  </section>`;
}

function dashboardGlance(){
  const goals=data.goals.filter(g=>!g.archived);
  const goalAverage=goals.length?Math.round(goals.reduce((sum,g)=>sum+g.progress,0)/goals.length):0;
  const spent=totals(currentDay.slice(0,7),'MVR').expense;
  const next=[...(data.countdowns||[])].filter(e=>e.date>=currentDay).sort((a,b)=>a.date.localeCompare(b.date))[0];
  const nextDays=next?countdownDays(currentDay,next.date):null;
  const entries=data.journal.filter(j=>j.date.slice(0,7)===currentDay.slice(0,7)).length;
  const tile=(id,icon,label,value,detail)=>`<a class="glance-tile glance-${id}" href="#${icon}">
    <span class="glance-icon" aria-hidden="true"><span class="nav-icon icon-${icon}"></span></span>
    <small>${label}</small><strong>${value}</strong><span class="glance-detail">${detail}</span></a>`;
  return `<section class="dashboard-glance" aria-label="Today at a glance">
    ${tile('goals','goals','Goals',goals.length?goalAverage+'%':'—',goals.length?`${goals.length} active`:'Add your first goal')}
    ${tile('money','money','Spent this month',money(spent,'MVR'),'MVR accounts')}
    ${tile('countdowns','countdowns','Next event',next?(nextDays===0?'Today':nextDays+(nextDays===1?' day':' days')):'—',next?esc(next.title):'No upcoming events')}
    ${tile('journal','journal','Journal',String(entries),entries===1?'entry this month':'entries this month')}
  </section>`;
}

const pageGroup = page => navGroups.find(([,ids])=>ids.includes(page))?.[0]||'Workspace';
const canvasHeader = (page,title,actions='') => `<header class="top canvas-top">
  <button id="dashboard-menu" type="button" class="top-menu" data-action="dashboard-menu" aria-label="Open navigation menu"
    aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded="false"><span class="nav-icon icon-menu" aria-hidden="true"></span></button>
  <div class="top-title"><p class="eyebrow">${pageGroup(page)}</p><h1>${title}</h1></div>${actions}</header>`;
const alertsButton = () => `<button id="dashboard-alerts" class="secondary dashboard-alerts" type="button" data-action="dashboard-alerts"
    aria-label="Notifications" aria-haspopup="dialog" aria-controls="dashboard-alert-dialog">
    <span class="nav-icon icon-bell" aria-hidden="true"></span><span id="dashboard-alert-count" class="dashboard-alert-count" aria-hidden="true" hidden></span></button>`;

const goalIdeas=[
  ['Pray all five prayers every day','Faith','2027-12-31','Protect my Fajr streak this week.','The base for everything else.'],
  ['Read the whole Qur’an with its meaning','Faith','2027-12-31','Read 2 pages after Fajr tomorrow.','2 pages a day finishes it in about 10 months.'],
  ['Walk 30 minutes, 5 days a week','Health','2027-03-31','Walk for 15 minutes after work tomorrow.','More energy and better sleep.'],
  ['Speak English for 5 minutes without stopping','Learning','2027-04-30','Speak aloud for 5 minutes tonight.','Confidence with guests and in meetings.'],
  ['Read 12 books','Learning','2027-12-31','Choose the January book and read 10 pages.','One book a month.'],
  ['Save one month of expenses','Finance','2027-06-30','Move a small amount to savings on payday.','Peace of mind when something goes wrong.'],
  ['Learn one new skill for my job','Career','2027-06-30','Choose the skill and finish one lesson.','Opens the door to better work.'],
  ['One phone-free evening with family each week','Other','2027-12-31','Choose the evening for this week.','The people who matter most get your full attention.']
];
const goalIdeasHidden='steady-days:goal-ideas-2027-hidden';
const remainingGoalIdeas=()=>goalIdeas.map((idea,index)=>({idea,index})).filter(({idea})=>!data.goals.some(goal=>goal.title===idea[0]));
function goalIdeasCard(){
  try{if(localStorage.getItem(goalIdeasHidden))return '';}catch{}
  const ideas=remainingGoalIdeas();
  if(!ideas.length)return '';
  return `<section class="tile goal-ideas" aria-labelledby="goal-ideas-title">
    <h2 id="goal-ideas-title" tabindex="-1">Goals for 2027</h2>
    <p class="muted">Small steps for a better year. Start with two or three. You can edit them after you add them.</p>
    <ul>${ideas.map(({idea:[title,category,due,next,why],index})=>`<li><div><small>${category==='Other'?'Family':category} · by ${historyDate.format(new Date(due))}</small>
      <strong>${esc(title)}</strong><span class="muted">${esc(why)}</span><span>First step: ${esc(next)}</span></div>
      <button type="button" class="secondary" data-action="goal-idea:${index}" aria-label="Add goal: ${esc(title)}">Add</button></li>`).join('')}</ul>
    <div class="actions">${button('Add all '+ideas.length,'goal-idea:all','primary')}${button('Hide this list','goal-ideas-hide')}</div>
  </section>`;
}
const launcherLabels={self:'Self growth',english:'English',play:'Fun English',software:'Software',chief:'Engineer',ai:'AI',trading:'Gold',tides:'Sea tides'};
const homeChoices=()=>[...navGroups.flatMap(([,group])=>group).filter(id=>id!=='dashboard'),'settings'];
function launcher(left){
  const badges={habits:left};
  const ids=homeIds(homeChoices()).filter(id=>!look.hidden.includes(id));
  return `<section class="launcher" aria-label="All sections">
    <form class="launcher-search" id="home-search" role="search" hidden><span class="nav-icon icon-search" aria-hidden="true"></span>
      <input type="search" placeholder="Search" aria-label="Search sections" autocomplete="off" enterkeyhint="go"></form>
    <div class="launcher-grid">${ids.map(id=>`<a class="launcher-app app-${id}" href="#${id}" data-search="${esc((pages[id]+' '+(launcherLabels[id]||'')).toLowerCase())}">
      <span class="launcher-icon" aria-hidden="true"><span><span class="nav-icon icon-${id}"></span></span></span>
      ${badges[id]?`<span class="launcher-badge"><span aria-hidden="true">${badges[id]}</span><span class="visually-hidden">${badges[id]} left today, </span></span>`:''}
      <span class="launcher-label">${launcherLabels[id]||pages[id]}</span></a>`).join('')}</div>
    <p class="launcher-empty" role="status" hidden>No section with that name.</p>
  </section>`;
}
function connectLauncher(){
  const form=$('home-search'), input=form.querySelector('input'), toggle=$('home-search-open');
  const apps=[...main.querySelectorAll('.launcher-app')];
  const filter=()=>{
    const text=input.value.trim().toLowerCase();
    apps.forEach(app=>{app.hidden=!app.dataset.search.includes(text);});
    main.querySelector('.launcher-empty').hidden=apps.some(app=>!app.hidden);
  };
  const show=open=>{
    form.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    main.querySelector('.overview').classList.toggle('searching',open);
    if(open)input.focus();else{input.value='';filter();}
  };
  toggle.onclick=()=>show(form.hidden);
  input.oninput=filter;
  input.onkeydown=event=>{if(event.key==='Escape'){show(false);toggle.focus();}};
  form.onsubmit=event=>{
    event.preventDefault();
    const match=input.value.trim()&&apps.find(app=>!app.hidden);
    if(match)location.hash=match.hash;
  };
}
// What to do now: habits whose time has come, then learning, then the rest of the day.
let homeStep=0;
function homeSteps(){
  const time=habitClock(), hour=Number(time.slice(0,2)), day=currentDay, english=englishToday();
  const waiting=data.habits.filter(h=>scheduled(h,day)&&!h.logs.includes(day)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
  const habit=h=>{const streak=habitStreak(h,day);return {habit:h.id,icon:'habits',tone:'habits',title:h.title,note:h.time?(h.time<=time?'Planned for ':'Later at ')+h.time:streak?`${streak} ${streak===1?'day':'days'} in a row`:'Habit for today'};};
  const page=(id,title,note,href=id)=>({href,icon:id,tone:id,title,note});
  const lesson=Object.entries(english).find(([,task])=>task.total&&task.done<task.total), videos=data.youtubeWatched?.[day]||{};
  const plan=homePlan(), task=plan.tasks.find(item=>!data.yearPlan2027?.[item.id]);
  const event=(data.countdowns||[]).filter(item=>item.date>=day&&countdownDays(day,item.date)<=7).sort((a,b)=>a.date.localeCompare(b.date))[0], days=event&&countdownDays(day,event.date);
  const due=waiting.filter(h=>h.time&&h.time<=time), open=waiting.filter(h=>!h.time), later=waiting.filter(h=>h.time&&h.time>time);
  return [
    event&&days<=1&&page('countdowns',event.title,days?'Tomorrow':'Today'),
    ...due.map(habit),
    hour>=18&&!data.transactions.some(item=>item.date===day)&&page('money','Add today’s spending','Nothing is written for today'),
    open[0]&&habit(open[0]),
    lesson&&{...page('english',englishSections[lesson[0]][0],lesson[1].note||'English practice'),section:lesson[0]},
    !videos.english&&page('youtube','Today’s English video','One short lesson'),
    ...open.slice(1).map(habit),
    task&&page('self',task.title,plan.before?'Your 2027 plan starts on 1 January':'This week in your plan'),
    data.trading&&Object.keys(data.trading.lessons).length<30&&!Object.values(data.trading.lessons).includes(day)&&page('trading','Gold lesson for today','Learn first, trade later'),
    hour>=17&&!data.journal.some(item=>item.date===day)&&page('journal','Write about your day','Two sentences are enough'),
    event&&days>1&&page('countdowns',event.title,`In ${days} days`),
    ...later.map(habit)
  ].filter(Boolean);
}
function homePlan(){
  const {month,week,before}=planPosition(currentDay);
  return {before,tasks:planMonths[month-1].weeks[week-1]};
}
function homeToday(){
  const due=data.habits.filter(h=>scheduled(h,currentDay)), done=due.filter(h=>h.logs.includes(currentDay)).length, percent=due.length?Math.round(100*done/due.length):0;
  const steps=homeSteps(), at=steps.length?homeStep%steps.length:0, step=steps[at];
  const copy=step&&`<span class="home-step-icon app-${step.tone}" aria-hidden="true"><span class="launcher-icon"><span><span class="nav-icon icon-${step.icon}"></span></span></span></span>
      <span class="home-step-copy"><strong>${esc(step.title)}</strong><small>${esc(step.note)}</small></span>`;
  return `<section class="home-card home-today" aria-labelledby="home-today-title">
    <a class="home-score" href="#habits"><span class="home-ring" data-progress="${percent}" aria-hidden="true"><b>${percent}%</b></span>
      <span><strong id="home-today-title">${!due.length?'No habits for today':done===due.length?'All habits done. Well done!':`${done} of ${due.length} habits done`}</strong>
        <small>${!due.length?'Add one small habit':done===due.length?'See you tomorrow, in shā’ Allāh':done?'Keep going':'Start with one small step'}</small></span><span class="home-arrow" aria-hidden="true">›</span></a>
    ${step?`<div class="home-next"><p><span>Do this next</span>${steps.length>1?`<button type="button" id="home-skip" aria-label="Show another suggestion">Skip ›</button>`:''}</p>
      ${step.habit?`<div class="home-step">${copy}<button type="button" class="home-done" data-action="habit:${esc(step.habit)}" aria-label="Complete ${esc(step.title)}">Done</button></div>`
        :step.section?`<button type="button" class="home-step" data-home-section="${step.section}">${copy}<span class="home-open" aria-hidden="true">Open</span></button>`
        :`<a class="home-step" href="#${step.href}">${copy}<span class="home-open" aria-hidden="true">Open</span></a>`}</div>`
      :'<p class="home-finished">Everything is done for today. Rest well.</p>'}
  </section>`;
}
function homeTiles(){
  const english=Object.values(englishToday()).filter(task=>task.total), learned=english.filter(task=>task.done>=task.total).length;
  const watched=Object.keys(data.youtubeWatched?.[currentDay]||{}).length, plan=homePlan().tasks, planned=plan.filter(task=>data.yearPlan2027?.[task.id]).length;
  const spent=byCurrency('MVR').filter(item=>item.date===currentDay&&item.type==='expense').reduce((sum,item)=>sum+item.amount,0), month=totals(currentDay.slice(0,7),'MVR').expense;
  const short=value=>new Intl.NumberFormat('en',{notation:value>=1000000?'compact':'standard',maximumFractionDigits:value>=1000000?1:0}).format(value/100);
  const tile=(id,label,value,total,spoken)=>`<a class="home-card home-tile" href="#${id}" aria-label="${spoken}"><small>${label}</small><strong>${value}<span>/${total}</span></strong><progress max="${total}" value="${value}" aria-hidden="true"></progress></a>`;
  return `<section class="home-tiles" aria-label="Today at a glance">
    ${tile('english','English',learned,english.length||1,`English, ${learned} of ${english.length} done today`)}
    ${tile('youtube','Videos',Math.min(3,watched),3,`Videos, ${watched} of 3 watched today`)}
    ${tile('self','Plan',planned,plan.length,`This week’s plan, ${planned} of ${plan.length} done`)}
    <a class="home-card home-tile" href="#money" aria-label="Spent today ${money(spent,'MVR')}, this month ${money(month,'MVR')}"><small>Spent today</small><strong>${short(spent)}<span> MVR</span></strong><em>${short(month)} in ${new Intl.DateTimeFormat('en-GB',{month:'short',timeZone:'UTC'}).format(new Date(currentDay))}</em></a>
  </section>`;
}
function renderOverview(){
  const q=dailyQuote(currentDay);
  const left=data.habits.filter(h=>scheduled(h,currentDay)&&!h.logs.includes(currentDay)).length;
  const hour=Number(habitClock().slice(0,2));
  const period=hour<12?'morning':hour<18?'afternoon':'evening';
  const nakaiy=nakaiyEntries(data.nakaiy).find(entry=>inNakaiy(entry,currentDay));
  const today=new Intl.DateTimeFormat('en-GB',{weekday:'long',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(currentDay));
  main.innerHTML=`<div class="dashboard-content overview">
    <header class="top canvas-top home-top">
      <div class="top-title"><p class="eyebrow">${today}${nakaiy?` · ${esc(nakaiy.title)}`:''}</p><h1>Good ${period}${look.name?', '+esc(look.name):''}</h1></div>
      <div class="home-buttons"><button id="home-search-open" class="secondary dashboard-alerts" type="button" aria-label="Search sections" aria-expanded="false" aria-controls="home-search"><span class="nav-icon icon-search" aria-hidden="true"></span></button>${alertsButton()}</div></header>
    ${homeToday()}
    ${homeTiles()}
    <details class="home-card home-verse"><summary><span><small>Reflection · Qur’an ${q.ref}</small><strong>${esc(q.text)}</strong></span></summary>
      <p>${esc(q.reflection)}</p><a href="${q.url}" target="_blank" rel="noopener noreferrer">Read Qur’an ${q.ref} <span aria-hidden="true">↗</span></a></details>
    ${launcher(left)}
  </div>
  ${workspaceAlerts()}`;
  connectLauncher();
  main.querySelector('.home-ring').style.setProperty('--progress',main.querySelector('.home-ring').dataset.progress+'%');
  const skip=$('home-skip');
  if(skip)skip.onclick=()=>{homeStep++;const count=homeSteps().length;if(homeStep>=count)homeStep=0;render();$('home-skip')?.focus({preventScroll:true});};
  const practice=main.querySelector('[data-home-section]');
  if(practice)practice.onclick=()=>{englishSection=practice.dataset.homeSection;location.hash='english';};
  updateDashboardAlerts();
}

const workspaceBar = () => `<header class="dashboard-bar">
        <button id="dashboard-menu" class="secondary dashboard-menu" type="button" data-action="dashboard-menu"
          aria-label="Open navigation menu" aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded="false">
          <span class="nav-icon icon-menu" aria-hidden="true"></span>
        </button>
        <div class="dashboard-brand"><img src="/steady-days-mark.webp?v=2cba5d7c437a" alt="" width="42" height="42"><span>Steady Days</span></div>
        <button id="dashboard-alerts" class="secondary dashboard-alerts" type="button" data-action="dashboard-alerts"
          aria-label="Notifications" aria-haspopup="dialog" aria-controls="dashboard-alert-dialog">
          <span class="nav-icon icon-bell" aria-hidden="true"></span><span id="dashboard-alert-count" class="dashboard-alert-count" aria-hidden="true" hidden></span>
        </button>
      </header>`;

const workspaceAlerts = () => `<dialog id="dashboard-alert-dialog" aria-labelledby="dashboard-alert-title">
      <header><h2 id="dashboard-alert-title">Notifications</h2>
        <button class="secondary" type="button" data-action="dashboard-alert-close" aria-label="Close notifications" autofocus>×</button>
      </header>
      <div id="dashboard-alert-list"></div>
    </dialog>`;

const planAreas={Goal:['goals',1],Faith:['zikr',5],Health:['e-heart',0],Family:['e-home',4],Money:['money',3],Mind:['e-brain',2],
  Engineering:['chief',6],Leadership:['e-team',7],English:['english',10],Digital:['ai',11]};
function planTaskRow(task,done){
  const [icon,tone]=planAreas[task.area], date=done[task.id];
  return `<li class="yp-task ${date?'done':''}"><label><input type="checkbox" data-plan-task="${task.id}" ${date?'checked':''}>
      <span><strong>${esc(task.title)}</strong><span>${esc(task.how)}</span></span></label>
    <p><span class="yp-area tone-${tone}"><i class="icon-${icon}" aria-hidden="true"></i>${task.area==='Goal'?'Month goal':task.area}</span>
      ${date?`<span>Done ${historyDate.format(new Date(date))}</span>`:''}${task.open?`<a href="#${task.open}">Open ${esc(launcherLabels[task.open]||pages[task.open])} <span aria-hidden="true">›</span></a>`:''}</p>
    ${planNote(task)}</li>`;
}
// Text being written is kept here, so ticking a task or changing the week does not lose it.
const planDrafts={};
const PLAN_NOTE_MAX=1000;
function planNote(task){
  const saved=data.yearPlanNotes?.[task.id]||'', draft=planDrafts[task.id];
  if(draft!==undefined)return `<form class="yp-write" data-plan-note="${task.id}"><label for="plan-note-${task.id}">My notes</label>
      <textarea id="plan-note-${task.id}" rows="4" maxlength="${PLAN_NOTE_MAX}" placeholder="Write anything about this task">${esc(draft)}</textarea>
      <p class="warning" role="alert"></p><div><button type="submit" class="primary">Save</button><button type="button" class="secondary" data-note-cancel>Cancel</button></div></form>`;
  return `<div class="yp-written">${saved?`<p>${esc(saved)}</p>`:''}<button type="button" data-note-open="${task.id}" aria-label="${saved?'Edit my notes':'Write notes'}: ${esc(task.title)}"><span class="nav-icon icon-pencil" aria-hidden="true"></span>${saved?'Edit':'Write notes'}</button></div>`;
}
function bindPlanNotes(){
  const redraw=(id,selector)=>{render();main.querySelector(selector.replace('ID',id))?.focus({preventScroll:true});};
  for(const control of main.querySelectorAll('[data-note-open]'))control.onclick=()=>{const id=control.dataset.noteOpen;planDrafts[id]=data.yearPlanNotes?.[id]||'';redraw(id,'#plan-note-ID');};
  for(const form of main.querySelectorAll('[data-plan-note]')){
    const id=form.dataset.planNote, field=form.querySelector('textarea'), warning=form.querySelector('.warning');
    field.oninput=()=>{planDrafts[id]=field.value;};
    form.querySelector('[data-note-cancel]').onclick=()=>{delete planDrafts[id];redraw(id,'[data-note-open="ID"]');};
    form.onsubmit=async event=>{
      event.preventDefault();const text=field.value.trim(), submit=form.querySelector('[type=submit]');
      if(submit.disabled)return;
      if(saving){warning.textContent='Another save is in progress. Try again.';return;}
      submit.disabled=true;field.readOnly=true;warning.textContent='';
      try{
        await modify(workspace=>{
          const notes={...workspace.yearPlanNotes};if(text)notes[id]=text;else delete notes[id];
          if(Object.values(notes).join('').length>100000)throw Error('Your notes are full. Make some notes shorter.');
          workspace.yearPlanNotes=notes;
        });
        delete planDrafts[id];
        if(route()==='self')redraw(id,'[data-note-open="ID"]');
        toast(text?'Notes saved.':'Notes removed.');
      }catch(error){
        submit.disabled=false;field.readOnly=false;
        const shown=form.isConnected?warning:main.querySelector(`[data-plan-note="${id}"] .warning`);if(shown)shown.textContent='Not saved: '+error.message;
      }
    };
  }
}
// All notes from the plan in one list, in plan order.
function planNotesList(){
  const notes=data.yearPlanNotes||{}, rows=planMonths.flatMap(m=>monthTasks(m).filter(task=>notes[task.id]).map(task=>[m,task]));
  return rows.length?`<details class="en-card en-form"><summary>All my notes · ${rows.length}</summary><ul class="yp-earlier">${rows.map(([m,task])=>`<li><strong>${esc(task.title)}</strong><small>${m.name}</small><p>${esc(notes[task.id])}</p></li>`).join('')}</ul></details>`:'';
}
function renderSelfDevelopment(){
  const done=data.yearPlan2027||{}, now=planPosition(currentDay), shown=selfSelection||now;
  const month=planMonths[shown.month-1], tasks=month.weeks[shown.week-1];
  const count=list=>list.filter(task=>done[task.id]).length;
  const finished=count(tasks), total=count(planMonths.flatMap(monthTasks)), isNow=shown.month===now.month&&shown.week===now.week;
  const [first,last]=planWeekDates(shown.month,shown.week);
  // Unfinished tasks from weeks that have already passed.
  const missed=now.before?[]:planMonths.flatMap(m=>m.weeks.flatMap((week,w)=>m.number<now.month||m.number===now.month&&w+1<now.week?week:[])).filter(task=>!done[task.id]);
  const list=career=>`<ul class="yp-tasks">${tasks.filter(task=>task.career===career).map(task=>planTaskRow(task,done)).join('')}</ul>`;
  const next=shown.week<4?[shown.month,shown.week+1]:shown.month<12?[shown.month+1,1]:null;
  main.insertAdjacentHTML('beforeend',`<div class="en">
    ${now.before?`<p class="yp-note">Your ${PLAN_YEAR} plan starts on Friday, 1 January. You can start early if you like.</p>`:''}
    <section class="en-card en-hero" aria-labelledby="plan-title">
      <div class="en-hero-top"><div><p>${month.name} ${PLAN_YEAR} · ${month.level}</p><h2 id="plan-title" tabindex="-1">${esc(month.theme)}</h2></div>
        <strong class="en-count" aria-label="${finished} of ${tasks.length} tasks done this week">${finished}<span>/${tasks.length}</span></strong></div>
      ${stepDots(finished,tasks.length)}
      <div class="yp-weeks" role="group" aria-label="Weeks of ${month.name}">${month.weeks.map((week,w)=>`<button type="button" data-plan-week="${month.number}-${w+1}" aria-pressed="${w+1===shown.week}">
        <strong>Week ${w+1}</strong><small>${count(week)===week.length?'Done ✓':planWeekDates(month.number,w+1).join('–')}</small></button>`).join('')}</div>
      ${isNow?'':`<button type="button" class="secondary" data-plan-week="now">${now.before?'Back to the first week':'Back to this week'}</button>`}
    </section>
    ${finished===tasks.length?`<section class="en-card en-pad yp-won"><h2>Week complete. Well done!</h2><p>You finished all ${tasks.length} tasks.</p>${next?`<button type="button" class="primary" data-plan-week="${next.join('-')}">See the next week</button>`:''}</section>`:''}
    <section class="en-group"><h3>Personal life</h3><div class="en-card">${list(false)}</div></section>
    <section class="en-group"><h3>Career</h3><div class="en-card">${list(true)}</div></section>
    <section class="en-group"><h3>Big goal for ${month.name}</h3><div class="en-card"><ul class="yp-tasks">${planTaskRow(month.goal,done)}</ul></div></section>
    <p class="yp-note">Do the tasks in any order, about one a day. Dates in this week: ${first}–${last} ${month.name}.</p>
    <p id="plan-error" class="warning" role="alert"></p>
    ${missed.length?`<button type="button" class="en-card yp-missed" data-plan-week="${missed[0].id.split('-').slice(0,2).join('-')}"><span><strong>${missed.length} ${missed.length===1?'task':'tasks'} left from earlier weeks</strong><small>Catch up when you have time</small></span><span class="en-arrow" aria-hidden="true">›</span></button>`:''}
    <section class="en-card en-pad"><h2>Your year</h2><p>${total} of ${PLAN_TOTAL} tasks done</p><progress max="${PLAN_TOTAL}" value="${total}" aria-label="Tasks done in ${PLAN_YEAR}"></progress></section>
    ${planLevels.map((level,l)=>`<section class="en-group"><h3>${level}</h3><div class="en-card">${planMonths.slice(l*4,l*4+4).map(m=>{
      const all=monthTasks(m), ready=count(all), open=m.weeks.findIndex(week=>count(week)<week.length);
      return `<button type="button" class="en-row" data-plan-week="${m.number}-${m.number===now.month?now.week:Math.max(0,open)+1}"${m.number===shown.month?' aria-current="true"':''}><span class="en-badge yp-month tone-${m.number-1}" aria-hidden="true">${m.name.slice(0,3)}</span>
        <span><strong>${m.name}</strong><small>${esc(m.theme)}</small></span><span class="en-pill ${ready===all.length?'done':''}">${ready===all.length?'Done ✓':ready+' of '+all.length}</span></button>`;
    }).join('')}</div></section>`).join('')}
    ${planNotesList()}
    ${earlierProgram()}
  </div>`);
  for(const control of main.querySelectorAll('[data-plan-week]'))control.onclick=()=>{
    const [m,w]=control.dataset.planWeek.split('-').map(Number), tab=!!control.closest('.yp-weeks');
    selfSelection=control.dataset.planWeek==='now'||m===now.month&&w===now.week?null:{month:m,week:w};
    render();
    if(tab)main.querySelector(`.yp-weeks [data-plan-week="${m}-${w}"]`).focus({preventScroll:true});
    else{window.scrollTo(0,0);$('plan-title').focus({preventScroll:true});}
  };
  bindPlanNotes();
  for(const box of main.querySelectorAll('[data-plan-task]'))box.onchange=async()=>{
    const id=box.dataset.planTask, complete=box.checked;
    if(saving){box.checked=!complete;return;}
    for(const other of main.querySelectorAll('[data-plan-task]'))other.disabled=true;
    try{
      await modify(workspace=>{workspace.yearPlan2027=setPlanTask(workspace.yearPlan2027,id,dateKey(),complete);});
      if(route()!=='self')return;
      main.querySelector(`[data-plan-task="${id}"]`)?.focus({preventScroll:true});
      toast(complete?'Task done.':'Task opened again.');
    }catch(error){
      const warning=$('plan-error');if(warning)warning.textContent=error.message;
      if(box.isConnected){box.checked=!complete;for(const other of main.querySelectorAll('[data-plan-task]'))other.disabled=false;}
      toast(error.message);
    }
  };
}
// The daily program used before the 2027 plan. Its finished tasks and notes stay readable.
function earlierProgram(){
  const records=data.selfDevelopmentProgress||[];
  if(!records.length)return '';
  return `<details class="en-card en-form"><summary>Earlier program · ${records.length} done</summary><ul class="yp-earlier">${records.map((record,i)=>`<li><strong>${esc(selfTasks[i].title)}</strong><small>${historyDate.format(new Date(record.date))}</small>${record.reflection?`<p>${esc(record.reflection)}</p>`:''}</li>`).reverse().join('')}</ul></details>`;
}

const mixed=list=>{
  // The same question always shows its options in the same order.
  const seed=text=>[...text].reduce((n,ch)=>(n*31+ch.charCodeAt(0))%9973,7);
  return [...list].sort((x,y)=>seed(x)-seed(y));
};
const quizCard=(items,title)=>`<section class="cr-quiz" data-quiz><h3>${title}</h3>${items.map((item,n)=>`<fieldset data-right="${esc(item.right)}"><legend>${items.length>1?n+1+'. ':''}${esc(item.question)}</legend>
  ${mixed(item.options).map(option=>`<button type="button" data-answer="${esc(option)}">${esc(option)}</button>`).join('')}
  <p role="status" data-why="${esc(item.why)}"></p></fieldset>`).join('')}${items.length>1?'<p class="cr-score" role="status"></p>':''}</section>`;
function connectQuiz(){
  for(const quiz of main.querySelectorAll('[data-quiz]'))quiz.onclick=event=>{
    const chosen=event.target.closest('[data-answer]'), field=chosen?.closest('fieldset');
    if(!field||field.dataset.done)return;
    const right=chosen.dataset.answer===field.dataset.right, note=field.querySelector('[data-why]');
    field.dataset.done=right?'right':'wrong';
    for(const option of field.querySelectorAll('button')){
      option.setAttribute('aria-disabled','true');
      if(option.dataset.answer===field.dataset.right)option.className='right';
      else if(option===chosen)option.className='wrong';
    }
    note.textContent=(right?'Correct. ':`The answer is: ${field.dataset.right}. `)+note.dataset.why;
    const fields=[...quiz.querySelectorAll('fieldset')], score=quiz.querySelector('.cr-score');
    if(score&&fields.every(item=>item.dataset.done)){
      const good=fields.filter(item=>item.dataset.done==='right').length;
      score.textContent=`Your score: ${good} of ${fields.length}. ${good===fields.length?'Excellent!':good>=fields.length-2?'Good. Read the ones you missed again.':'Read this week’s lessons again, then try once more.'}`;
    }
  };
}
// Hides the words of the name, so the sentence does not give the answer away.
function hiddenName(text,name){
  const stems=name.toLowerCase().split(/[^a-z]+/).filter(word=>word.length>2&&word!=='and').map(word=>word.slice(0,Math.max(3,word.length-2)));
  return text.replace(/[A-Za-z]+/g,word=>stems.some(stem=>word.toLowerCase().startsWith(stem))?'____':word);
}
function careerLesson(trackId,course,lesson,index){
  const week=careerPractice[trackId]?.[lesson.week-1], unit=course.units[lesson.week-1], day=index%7;
  const prose=(title,list)=>`<section class="career-reading-prose"><h3>${title}</h3>${list.map(text=>`<p>${esc(text)}</p>`).join('')}</section>`;
  if(!week)return {title:lesson.title,kind:lesson.kind,body:`${prose('Learn',lesson.reading)}${prose('Do it',[lesson.application])}
    <details class="cr-answer"><summary>Show a sample answer</summary><div class="career-reading-prose">${lesson.sample.split(/\n\n/).map(text=>`<p>${esc(text)}</p>`).join('')}</div></details>
    ${prose('Remember',[lesson.recall])}<details class="cr-answer"><summary>Check the key points</summary><div class="career-reading-prose">${lesson.answer.split(/\n\n/).map(text=>`<p>${esc(text)}</p>`).join('')}</div></details>`};
  const facts=`<section class="career-reading-prose cr-know"><h3>This week’s key facts</h3>${week.facts.map(fact=>`<p>${esc(fact)}</p>`).join('')}</section>`;
  if(day<4)return {title:lesson.title,kind:'Learn',body:`${prose('The idea',[lesson.reading[0]])}
    <section class="career-reading-prose cr-know"><h3>Know this</h3><p>${esc(week.facts[day])}</p></section>
    ${prose('Example',[lesson.sample])}
    ${day%2?quizCard([week.questions[(day-1)/2]],'Quick check'):prose('Say it in English',[`Explain “${lesson.title}” to a new team member in 30 seconds. Say it aloud, with one example from your work.`])}`};
  if(day===4)return {title:'Work it out',kind:'Problem',body:`${prose('The problem',[week.problem])}
    <p class="cr-tip">Try it on paper first. Then open the answer.</p>
    <details class="cr-answer"><summary>Show the answer</summary><div class="career-reading-prose"><p>${esc(week.answer)}</p></div></details>${facts}`};
  if(day===5)return {title:week.title,kind:'Job task',body:`<section class="career-reading-prose"><h3>Steps</h3><ol>${week.steps.map(step=>`<li><p>${esc(step)}</p></li>`).join('')}</ol></section>
    <p class="cr-tip">Keep your result in one folder. It becomes proof of your skill for a better job.</p>${facts}`};
  const names=unit.concepts.map(concept=>concept.name);
  return {title:'Week quiz',kind:'Quiz',body:`${quizCard([...week.questions,...unit.concepts.map(concept=>({question:`Which idea is this? “${hiddenName(concept.reading.match(/^[^.!?]+[.!?]/)?.[0]||concept.reading,concept.name)}”`,right:concept.name,options:names,why:concept.reading}))],'6 questions')}${facts}`};
}
function renderCareer(trackId){
  const course=careerCourses[trackId],track=careers[trackId];
  const dates=data.careerDailyProgress?.[trackId]||[];
  const today=currentDay,state=careerDayState(dates,today);
  const stored=careerSelection[trackId];
  const index=stored?.day===today&&Number.isInteger(stored.index)&&stored.index>=0&&stored.index<=state.available?stored.index:state.available;
  const lesson=course.lessons[index],done=index<state.done;
  const view=careerLesson(trackId,course,lesson,index), last=lesson.week===53, start=(lesson.week-1)*7;
  const name=i=>careerLesson(trackId,course,course.lessons[i],i).title;
  const canComplete=!done&&!state.completedToday&&!state.finished&&index===state.done;
  const levels=['Basic','Intermediate','Advanced'].map(level=>{
    const all=course.lessons.filter(item=>item.level===level);
    return {level,total:all.length,ready:all.filter(item=>item.day<=state.done).length};
  });
  const message=state.finished?'You finished the whole course. Congratulations!':state.completedToday?'Today’s lesson is done. The next one opens tomorrow.':done?'You finished this lesson.':'';
  main.insertAdjacentHTML('beforeend',`<div class="en">
    <section class="en-card en-hero" aria-label="Course progress">
      <div class="en-hero-top"><div><p>${last?'Last lesson':'Week '+lesson.week+' of 52'} · ${lesson.level}</p><h2>${esc(lesson.chapter)}</h2></div>
        <strong class="en-count" aria-label="${state.done} of ${CAREER_DAYS} lessons done">${state.done}<span>/${CAREER_DAYS}</span></strong></div>
      ${last?'':`<div class="cr-days" role="group" aria-label="Lessons of this week">${[0,1,2,3,4,5,6].map(d=>{
        const i=start+d;
        return `<button type="button" data-lesson="${i}" class="${i<state.done?'done':''}" aria-pressed="${i===index}" ${i>state.available?'disabled':''} aria-label="Day ${i+1}: ${esc(name(i))}${i<state.done?', done':''}">${i<state.done?'✓':d+1}</button>`;
      }).join('')}</div>`}
      <div class="cr-levels">${levels.map(item=>`<div><span>${item.level}</span><progress max="${item.total}" value="${item.ready}" aria-label="${item.level}: ${item.ready} of ${item.total} lessons"></progress></div>`).join('')}</div>
    </section>
    <article class="en-card career-year-page" aria-labelledby="career-lesson-title">
      <header><span class="en-topic">${view.kind}</span>${done?'<span class="en-pill done">Done ✓</span>':''}</header>
      <h2 id="career-lesson-title" tabindex="-1">${esc(view.title)}</h2>
      <p class="career-reading-time">Day ${lesson.day} · about 15 minutes</p>
      ${view.body}
      ${trackId==='chief'?'<p class="cr-tip">For study only. At work, follow approved procedures and let qualified people do technical work.</p>':''}
      ${message?`<p class="cr-tip" role="status">${message}</p>`:''}
      ${canComplete?'<button type="button" class="primary" id="career-complete">I finished this lesson</button>':''}
      <div class="cr-move"><button type="button" class="secondary" id="career-prev" ${index===0?'disabled':''}>‹ Previous</button>
        ${index<state.available?`<button type="button" class="secondary" data-lesson="${index+1}">Next ›</button>`:''}</div>
      <p id="career-error" class="warning" role="alert"></p>
    </article>
    <details class="en-card en-form cr-weeks"><summary>All 52 weeks</summary><ol>${course.units.map(unit=>{
      const first=(unit.week-1)*7, ready=Math.max(0,Math.min(7,state.done-first));
      return `<li><button type="button" data-lesson="${first}" ${first>state.available?'disabled':''}><span>${unit.week}</span><strong>${esc(unit.title)}</strong><small>${ready===7?'Done ✓':ready?ready+' of 7':unit.level}</small></button></li>`;
    }).join('')}</ol></details>
    ${track.resources.length?`<details class="en-card en-form"><summary>Learn more on other sites</summary><ul class="cr-links">${track.resources.map(([title,url])=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a></li>`).join('')}${trackId==='chief'?'<li><a href="https://www.energy.gov/sites/default/files/2020/04/f74/omguide_complete_w-eo-disclaimer.pdf" target="_blank" rel="noopener noreferrer">Operations &amp; maintenance best practices ↗</a></li>':''}</ul></details>`:''}
  </div>`);
  mountCareerDictionary(main.querySelector('.career-year-page'),{onAddWord:saveVocabularyWord});
  connectQuiz();
  const move=next=>{
    careerSelection[trackId]={day:today,index:next};
    render();
    $('career-lesson-title')?.focus({preventScroll:true});
    $('career-lesson-title')?.scrollIntoView({block:'start',behavior:'auto'});
  };
  for(const control of main.querySelectorAll('[data-lesson]'))control.onclick=()=>move(Number(control.dataset.lesson));
  $('career-prev').onclick=()=>{if(index>0)move(index-1);};
  const complete=$('career-complete');if(complete)complete.onclick=async()=>{
    if(saving||complete.disabled)return;
    complete.disabled=true;
    try{
      const actualDay=dateKey();
      if(actualDay!==today)throw Error('A new day has started. Refresh the page and continue.');
      careerSelection[trackId]={day:today,index};
      await modify(workspace=>{
        workspace.careerDailyProgress??={};
        workspace.careerDailyProgress[trackId]=recordCareerDay(workspace.careerDailyProgress[trackId]||[],actualDay,index);
      });
      if(route()===trackId)toast('Lesson done. Well done!');
    }catch(error){
      const warning=$('career-error');if(warning)warning.textContent=error.message;
      if(complete.isConnected)complete.disabled=false;
    }
  };
}

function render(){
  if(!data)return;
  main.onkeydown=null;
  const page=route(), previousPage=main.dataset.page;
  $('nav').innerHTML=workspaceNavigation(page,true);
  sidebar.hidden=false;
  menuButton.hidden=false;
  renderTabbar(page);
  main.dataset.page=page;
  const addButton=(kind,label)=>`<button type="button" class="primary add-button" data-action="edit:${kind}" aria-label="${label}" title="${label}"><span aria-hidden="true">+</span></button>`;
  const headerActions={
    goals:addButton('goals','Add goal'),
    countdowns:addButton('countdowns','Add event'),
    journal:addButton('journal','Add entry'),
    nakaiy:'<a class="secondary tides-link" href="#tides">Sea Tides</a>'+
      (nakaiyEntries(data.nakaiy).length<nakaiyTotal?button('+ Add Nakaiy','edit:nakaiy','primary'):''),
    tides:`<label class="tides-station"><span class="visually-hidden">Tide station</span><select id="tide-station">${options(Object.entries({...tideStations,Male2:'Malé'}))}</select></label>`
  };
  const title=page==='money'&&extraMoneyViews.includes(moneyView)?'Money · '+moneyViews[moneyView]:page==='english'&&englishSections[englishSection]?englishSections[englishSection][0]:pages[page];
  main.innerHTML=page==='dashboard'?'':canvasHeader(page,title,headerActions[page]?`<div class="actions">${headerActions[page]}</div>`:'');
  if(page==='dashboard')renderOverview();
  if(page==='goals')main.innerHTML+=`<div class="module-cards">${data.goals.map(g=>`<article class="tile goal-card">
    <header class="section-head"><div><small>${esc(g.category)}${g.archived?' · Archived':''}</small><h2>${esc(g.title)}</h2></div>${edit('goals',g.id)}</header>
    ${g.next?`<p class="goal-next">${esc(g.next)}</p>`:''}
    ${g.note?`<p class="goal-note">${esc(g.note)}</p>`:''}
    <div class="goal-progress"><small>${g.due?'Due '+historyDate.format(new Date(g.due)):'Progress'}</small><strong>${g.progress}%</strong></div>${meter(g.progress)}
  </article>`).join('')||section('My goals',null,blank('Add a goal and choose your next action.'))}</div>${goalIdeasCard()}`;
  if(page==='habits'){renderHabits();showHabitDay();}
  if(page==='english')renderEnglish();
  if(page==='play')renderFun();
  if(page==='trading')renderTrading();
  if(page==='youtube')renderYouTube();
  if(Object.hasOwn(careers,page))renderCareer(page);
  if(page==='self')renderSelfDevelopment();
  if(page==='countdowns')renderCountdowns();
  if(page==='nakaiy')renderNakaiy();
  if(page==='tides')renderTides();
  if(page==='zikr'){
    main.insertAdjacentHTML('beforeend','<div id="zikr-root"></div>');
    zikr.mount($('zikr-root'),previousPage!=='zikr');
  }
  if(page==='journal')renderJournal();
  if(page==='money'){
    main.insertAdjacentHTML('beforeend',`
      <div class="segmented module-tabs money-tabs" role="group" aria-label="Money sections">${moneySectionButtons(true)}</div>
      <dialog id="money-more-dialog" aria-labelledby="money-more-title">
        <header><h2 id="money-more-title">More money tools</h2>
          <button type="button" class="secondary" data-action="money-more-close" aria-label="Close money tools">×</button>
        </header>
        <div class="money-more-links">${extraMoneyViews.map(moneyToolTile).join('')}</div>
      </dialog>
      ${workspaceAlerts()}`);
    renderMoney();
    updateDashboardAlerts();
  }
  if(page==='settings'&&lookOpen){renderLook();}
  else if(page==='settings')main.innerHTML+=`<div class="settings-layout">
    ${section('Security',null,`
      ${row('App PIN',pinEnabled?'Enabled · required when you open a new app session.':'Require a six-digit PIN when you open the app.',button(pinEnabled?'Change PIN':'Set up PIN','edit:pin'))}
      ${pinEnabled?row('Fingerprint unlock',
        passkeyId?'A passkey is saved for this browser. Your device may use a fingerprint, face recognition or screen lock.':
        supportsPasskeys?'Set up a device passkey. Your app PIN stays available.':'Fingerprint unlock requires a browser with passkey support.',
        passkeyId?button('Remove passkey','edit:passkeyRemove'):supportsPasskeys?button('Set up fingerprint','edit:passkey'):''):''}
      ${pinEnabled?row('Lock workspace','Require your PIN or device verification now.',button('Lock now','pin-lock')):''}
      ${row(emailLogin?'Password':'Gmail sign-in',emailLogin?'Update your Steady Days password.':'Use your Gmail address with a separate app password.',button(emailLogin?'Change password':'Set up Gmail sign-in','credentials'))}
      ${offlineRow()}
      ${row('Sign out','End this session on this device.',button('Sign out','logout'))}`)}
    ${section('Appearance',null,row('Personalize','Colours, home background, your photo, icons, text size and more.',button('Personalize','look-open','primary')))}
    ${section('Reports & backups',null,`
      ${row('Money report','A full Excel report with a summary, charts, spending, budgets and accounts.',`<div class="report-choice"><label><span class="visually-hidden">Report period</span><select id="report-period">${options(excelPeriods().map(({id,label})=>[id,label]),excelPeriod)}</select></label>${button('Download Excel','excel','primary')}</div>`)}
      ${row('Workspace backup','Download all your workspace data as a JSON file.',button('Export JSON','json'))}`)}
    ${section('Delete data',null,row('Delete all records','Requires your account password.',button('Delete records','purge','danger')))}
  </div>`;
}
function activityPeriod(){
  return byCurrency(filter.currency).filter(({date})=>activityRange
    ? datesInRange(activityRange,date)
    : date.startsWith(filter.month));
}
function activityTransactions(){
  const query=activitySearch.trim().toLocaleLowerCase();
  return activityPeriod().filter(t=>
    (!filter.type||(filter.type==='recurring'?t.recurring:t.type===filter.type))
    &&(!filter.account||[t.account,t.destination].includes(filter.account))
    &&(!filter.category||transactionParts(t).some(p=>p.category===filter.category))
    &&(!query||[t.merchant,t.note,t.tags,t.date,t.type,titleFor(t.account),titleFor(t.destination),
      ...transactionParts(t).map(part=>part.category)].filter(Boolean).join(' ').toLocaleLowerCase().includes(query))
  ).sort((a,b)=>b.date.localeCompare(a.date));
}
const options = (items, selected) => items.map(item=>{
  const [v,l]=Array.isArray(item)?item:[item,item];
  return `<option value="${esc(v)}" ${v===selected?'selected':''}>${esc(l)}</option>`;
}).join('');
const moneyViews = { transactions:'Trans.', stats:'Stats', accounts:'Accounts', planning:'Goals & budgets', investments:'Investments', ask:'Ask', settings:'Settings' };
const moneyIcons = {
  transactions:'journal', stats:'money-insights', accounts:'money',
  planning:'goals', investments:'money-investments', ask:'money-ask', settings:'settings'
};
const extraMoneyViews=['planning','investments','ask','settings'];
const moneySectionButton=(key,label,mobile,extra=false)=>
  `<button type="button" ${mobile?`data-action="money:${key}"`:`data-money-view="${key}"`}
    ${extra?'class="money-extra-tab"':''} aria-pressed="${route()==='money'&&key===moneyView}">
    <span class="nav-icon icon-${moneyIcons[key]}" aria-hidden="true"></span><span>${label}</span>
  </button>`;
const moneyTools={planning:['target','Limits and savings',3],investments:['invest','Your portfolio',6],ask:['ask','Tips to spend less',7],settings:['gear','Categories and exports',8]};
const moneyToolTile=key=>`<button type="button" data-action="money:${key}" aria-pressed="${key===moneyView}"><span class="mm-badge tone-${moneyTools[key][2]} icon-c-${moneyTools[key][0]}" aria-hidden="true"><i></i></span><b>${moneyViews[key]}</b><small>${moneyTools[key][1]}</small></button>`;
const moneySectionButtons = (mobile=false) =>
  Object.entries(moneyViews).map(([key,label])=>moneySectionButton(key,mobile&&key==='planning'?'Planning':!mobile&&key==='transactions'?'Transactions':label,mobile,mobile&&extraMoneyViews.includes(key))).join('')+
  (mobile?`<button type="button" class="money-more-tab" data-action="money-more" aria-haspopup="dialog" aria-controls="money-more-dialog"
    aria-pressed="${extraMoneyViews.includes(moneyView)}"><span class="nav-icon icon-more" aria-hidden="true"></span><span>More</span></button>`:'');

function selectMoneyView(view){
  if(!data||!Object.hasOwn(moneyViews,view))return;
  moneyView=view;
  accountHistoryId='';
  if(route()!=='money'){
    location.hash='money';
    return;
  }
  render();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
const reportPeriods = [['week','Weekly'],['month','Monthly'],['year','Annually'],['custom','Custom dates']];
const investmentRateLabel='Fixed rate · USD 1 = MVR 15.42';
const reportPalette=['#d95254','#e7ad3c','#7861c5','#51a67a','#d35f97','#26a1ad','#4479c6','#e07a42','#a77853','#87a64c','#5365a8','#a45b80'];
const reportColor=index=>reportPalette[index%reportPalette.length];
const monthName = month => new Intl.DateTimeFormat('en-GB',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01'));
const dayName = day => new Intl.DateTimeFormat('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(day));
const activityDateFormat = new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'});
let moneyView='transactions', reportType='expense', flowRange='month', moneyQuestion='';
let activityRange=null, accountHistoryId='', activitySearch='', activityFiltersOpen=false;
let reportPeriod='month', reportAnchor='', customReportRange=null;
const dateRangeLabel = ({from,to}) => activityDateFormat.formatRange(new Date(from),new Date(to));
const datesInRange = ({from,to},date) => date>=from&&date<=to;
const validDateRange = (from,to) => validLogDate(from)&&validLogDate(to)&&from<=to;

function reportRange(){
  const anchor=reportAnchor||(currentDay.startsWith(filter.month)?currentDay:filter.month+'-01');
  const month=anchor.slice(0,7), year=anchor.slice(0,4);
  if(reportPeriod==='week'){
    const weekday=new Date(anchor).getUTCDay();
    const from=shift(anchor,-((weekday+6)%7));
    return {from,to:shift(from,6),anchor};
  }
  if(reportPeriod==='year')return {from:year+'-01-01',to:year+'-12-31',anchor};
  if(reportPeriod==='custom'&&customReportRange)return {...customReportRange,anchor};
  return {from:month+'-01',to:shift(monthOffset(month,1)+'-01',-1),anchor};
}

function selectReportMonth(month){
  filter.month=month;
  if(moneyView==='transactions')activityRange=null;
  render();
}

function activityDatePicker(){
  const first=filter.month+'-01';
  const last=shift(monthOffset(filter.month,1)+'-01',-1);
  const {from,to}=activityRange||{from:first,to:last};
  const summary=activityRange
    ? 'Date range · '+dateRangeLabel({from,to})
    : 'Custom date range';
  return `<details class="tile ledger-filters">
    <summary id="activity-date-summary">${esc(summary)}</summary>
    <form id="activity-date-form">
      <div class="filters">
        <label>From<input type="date" name="from" value="${esc(from)}" required></label>
        <label>To<input type="date" name="to" value="${esc(to)}" required></label>
      </div>
      <p id="activity-date-error" class="warning" role="alert"></p>
      <div class="actions"><button type="submit" class="primary">Apply date range</button>
      ${activityRange?'<button type="button" class="secondary" data-action="activity-month">Use report month</button>':''}</div>
    </form>
  </details>`;
}

const moneyGlyph=(icon,tone='')=>`<span class="money-glyph ${tone}" aria-hidden="true"><span class="nav-icon icon-${icon}"></span></span>`;
const lastRate = () => data.transactions.filter(t=>t.rate).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)?.rate??15.42;
// Money screens: Daily, Calendar, Monthly, Total, Stats and Accounts.
const plainMoney = n => new Intl.NumberFormat('en-MV',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n/100);
const shortMonth = month => new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01'));
const dotted = day => day.slice(8)+'.'+day.slice(5,7);
const monthEnd = month => shift(monthOffset(month,1)+'-01',-1);
const weekStart = day => shift(day,-new Date(day).getUTCDay());
const ledgerTabs={daily:'Daily',calendar:'Calendar',monthly:'Monthly',total:'Total'};
let ledgerTab='daily', openMonth='', ledgerDay='';
function flowTotals(transactions,c){
  const {income,expense}=monthly(transactions,'');
  return {income,expense,total:totalFlow(transactions,everydayIds(data.accounts,c))};
}
function totalsStrip({income,expense,total},c,label=shortMonth(filter.month)){
  const moved=total-income+expense, share=income?Math.round(expense/income*100):0;
  const note=[income?(expense>income?'You spent more than your income':`You spent ${share}% of your income`):expense?'No income recorded yet':'',
    moved?`${moved>0?'+':'−'}${money(Math.abs(moved),c)} from transfers`:''].filter(Boolean).join(' · ');
  return `<section class="mm-card mm-summary" aria-label="Summary"><p>Net cash flow · ${esc(label)}</p><strong class="${total<0?'mm-out':''}">${money(total,c)}</strong>
    <div class="mm-flows"><div><span class="mm-dot mm-in" aria-hidden="true">↓</span><span><small>Income</small><b>${money(income,c)}</b></span></div>
      <div><span class="mm-dot mm-out" aria-hidden="true">↑</span><span><small>Expenses</small><b>${money(expense,c)}</b></span></div></div>
    ${income||expense?`<progress class="mm-spent" max="${Math.max(income,expense)}" value="${expense}" aria-label="Expenses compared with income"></progress>`:''}${note?`<small>${note}</small>`:''}</section>`;
}
const categoryIcons=[['salary',/salary|wage|payroll/],['shop',/shop|store|market|grocer/],['food',/food|eat|restaurant|coffee|cafe|lunch|dinner|snack/],['car',/transport|taxi|car|fuel|petrol|bus|trip|boat|ferry|travel|flight/],
  ['home',/hous|home|rent|furniture/],['bill',/util|electric|water|bill|internet/],['phone',/phone|mobile|telegram|sim/],['ai',/\bai\b|subscri|claude|app|software|netflix/],['health',/health|doctor|medic|hospital|pharma/],
  ['learn',/educat|school|book|course|class/],['give',/donat|giv|charity|zakat|sadaq/],['gift',/gift|birthday/],['family',/famil|\bmom\b|\bmum\b|\bdad\b|wife|husband|kid|child/],['bank',/loan|bank|debt/],['invest',/invest|income|profit|saving/]];
let toneData, toneKeys=[];
function categoryTone(name){
  if(toneData!==data){
    toneData=data;
    toneKeys=[...new Set(data.transactions.filter(t=>t.type==='expense').flatMap(transactionParts).map(part=>moneyCategoryKey(part.category)))];
  }
  const key=moneyCategoryKey(name||''), index=toneKeys.indexOf(key);
  return (index<0?[...key].reduce((n,ch)=>n+ch.charCodeAt(0),0):index)%reportPalette.length;
}
function categoryBadge(name,transfer,income){
  if(transfer)return '<span class="mm-badge mm-plain icon-c-transfer" aria-hidden="true"><i></i></span>';
  const icon=categoryIcons.find(([,match])=>match.test(name.toLowerCase()))?.[0];
  return `<span class="mm-badge tone-${income?'income':categoryTone(name)}${icon?' icon-c-'+icon:''}" aria-hidden="true">${icon?'<i></i>':esc([...name.trim()][0]?.toUpperCase()||'•')}</span>`;
}
const dayLabel = day => day===currentDay?'Today':day===shift(currentDay,-1)?'Yesterday':new Intl.DateTimeFormat('en-GB',{weekday:'long',timeZone:'UTC'}).format(new Date(day));
const currencySelect = () => `<label class="mm-currency"><span class="visually-hidden">Currency</span><select id="report-currency">${options(currencies,filter.currency)}</select></label>`;
const stepper = (action,label,content) => `<div class="mm-period">
  <button type="button" data-action="${action}:prev" aria-label="Previous ${label}">‹</button>${content}
  <button type="button" data-action="${action}:next" aria-label="Next ${label}">›</button></div>`;
const monthStepper = () => stepper('month','month',`<label class="mm-month"><span aria-hidden="true">${shortMonth(filter.month)}</span><input id="month" type="month" aria-label="Report month" value="${esc(filter.month)}"></label>`);
function connectMoneyBar(){
  if($('report-currency'))$('report-currency').onchange=e=>{filter.currency=e.target.value;filter.account='';render();$('report-currency')?.focus({preventScroll:true});};
  const picker=$('month');
  if(!picker)return;
  picker.onclick=()=>{try{picker.showPicker();}catch{}};
  picker.onchange=e=>{if(/^\d{4}-(0[1-9]|1[0-2])$/.test(e.target.value))selectReportMonth(e.target.value);};
}
const activityFiltered = () => !!(activityRange||filter.type||filter.account||filter.category||activitySearch.trim());
function ledgerRows(transactions,c,account){
  const everyday=everydayIds(data.accounts,c);
  return [...Map.groupBy(transactions,t=>t.date)].map(([day,items])=>{
    const sums=account
      ? items.reduce((sum,t)=>{const m=accountMovement(account.id,t);sum[m>0?'income':'expense']+=Math.abs(m);return sum;},{income:0,expense:0})
      : flowTotals(items,c);
    return `<section class="mm-day"><header><h3>${dayLabel(day)} <small>${activityDateFormat.format(new Date(day))}</small></h3>
      <span>${sums.income?`<span class="mm-in">+${money(sums.income,c)}</span>`:''}${sums.expense?`<span class="mm-out">−${money(sums.expense,c)}</span>`:''}</span></header>
      <div class="mm-card">${items.map(t=>{
        const transfer=t.type==='transfer', category=transactionParts(t).map(part=>part.category).join(', ');
        const movement=account?accountMovement(account.id,t):t.type==='income'?t.amount:t.type==='expense'?-t.amount:netFlow(t,everyday);
        const place=transfer?titleFor(t.account)+' → '+titleFor(t.destination):titleFor(t.account);
        const heading=[t.merchant,t.note].map(text=>text?.trim()).filter(Boolean).join(' · ');
        const kind=transfer?'Transfer':category;
        const under=[heading?kind:'',place,t.recurring?'Recurring':'',t.tags].filter(Boolean).join(' · ');
        return `<button type="button" class="mm-row" data-action="edit:transactions:${esc(t.id)}">${categoryBadge(category||'Other',transfer,t.type==='income')}
          <span class="mm-detail"><strong>${esc(heading||kind)}</strong><small>${esc(under)}</small>${t.received===undefined?'':`<small>${esc(exchangeNote(t))}</small>`}</span>
          <span class="mm-amount ${movement>0?'mm-in':movement<0?'mm-out':''}">${movement>0?'+':movement<0?'−':''}${money(amountIn(t,c),c)}</span>
        </button>`;
      }).join('')}</div></section>`;
  }).join('');
}
function renderDaily(body,c){
  const cats=[...new Set([...moneyCategories(data,'expense'),...moneyCategories(data,'income'),
    ...data.transactions.flatMap(transactionParts).map(p=>p.category).filter(Boolean)])].sort((a,b)=>a.localeCompare(b));
  body.innerHTML=`<div id="activity-filter-panel" class="mm-filters" ${activityFiltersOpen?'':'hidden'}>
      <label><span class="visually-hidden">Search transactions</span><input id="activity-search" type="search" placeholder="Search transactions" value="${esc(activitySearch)}"></label>
      <div class="filters">
        <label>Type<select id="type-filter">${options([['','All'],['expense','Expenses'],['income','Income'],['recurring','Recurring'],['transfer','Transfers']],filter.type)}</select></label>
        <label>Account<select id="account-filter">${options([['','All accounts'],...data.accounts.filter(a=>currencyOf(a)===c).map(a=>[a.id,a.title])],filter.account)}</select></label>
        <label>Category<select id="category-filter">${options([['','All categories'],...cats],filter.category)}</select></label>
      </div>
      ${activityDatePicker()}
    </div>
    <div id="mm-filtered"></div><div id="mm-summary"></div><div id="transactions"></div>`;
  $('activity-date-form').onsubmit=e=>{
    e.preventDefault();
    const fields=new FormData(e.currentTarget);
    const from=fields.get('from'), to=fields.get('to');
    if(!validDateRange(from,to)){
      $('activity-date-error').textContent='Enter a start date on or before the end date.';
      return;
    }
    activityRange={from,to};
    render();
    $('activity-date-summary').focus();
  };
  const update=()=>{
    const list=activityTransactions();
    $('mm-filtered').innerHTML=activityFiltered()?`<div class="mm-filtered"><span>${esc([activityRange?(activityRange.from===activityRange.to?dayName(activityRange.from):dateRangeLabel(activityRange)):'',
      {expense:'Expenses',income:'Income',recurring:'Recurring',transfer:'Transfers'}[filter.type],titleFor(filter.account),filter.category,activitySearch.trim()].filter(Boolean).join(' · '))}</span>${button('Show all','activity-clear')}</div>`:'';
    $('mm-summary').innerHTML=totalsStrip(flowTotals(list,c),c,activityFiltered()?'Selected':shortMonth(filter.month));
    $('transactions').innerHTML=ledgerRows(list,c)||blank(activityFiltered()?'No transactions match.':'No transactions this month. Tap the + button below to add one.');
  };
  $('activity-search').oninput=e=>{activitySearch=e.target.value;update();};
  for(const key of ['type','account','category'])$(key+'-filter').oninput=e=>{filter[key]=e.target.value;update();};
  update();
}
function renderCalendar(body,c){
  const list=byCurrency(c), days=Map.groupBy(list,t=>t.date);
  const first=filter.month+'-01', last=monthEnd(filter.month);
  const cells=[];
  for(let day=weekStart(first);day<=last||new Date(day).getUTCDay();day=shift(day,1))cells.push(day);
  const compact=n=>{const v=Math.round(n/100);return v<1000?String(v):v<100000?(v/1000).toFixed(1).replace('.0','')+'k':Math.round(v/1000)+'k';};
  if(!ledgerDay.startsWith(filter.month))ledgerDay=currentDay.startsWith(filter.month)?currentDay:list.filter(t=>t.date.startsWith(filter.month)).map(t=>t.date).sort().at(-1)||first;
  const chosen=(days.get(ledgerDay)||[]);
  body.innerHTML=`<section class="mm-card mm-calendar"><div class="mm-weekdays" aria-hidden="true">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<span>${d}</span>`).join('')}</div>
    <div class="mm-days">${cells.map(day=>{
      const items=days.get(day)||[], sum=flowTotals(items,c);
      return `<button type="button" data-action="ledger-day:${day}" class="${day.startsWith(filter.month)?'':'outside'}${day===currentDay?' today':''}" aria-pressed="${day===ledgerDay}"
        aria-label="${esc(dayName(day)+(items.length?`, income ${money(sum.income,c)}, expenses ${money(sum.expense,c)}`:', no transactions'))}">
        <b>${Number(day.slice(8))}</b><span class="mm-in">${sum.income?'+'+compact(sum.income):''}</span><span class="mm-out">${sum.expense?'−'+compact(sum.expense):items.length&&!sum.income?'•':''}</span></button>`;
    }).join('')}</div></section>
    <div id="mm-chosen">${ledgerRows(chosen,c)||`<section class="mm-day"><header><h3>${dayLabel(ledgerDay)} <small>${activityDateFormat.format(new Date(ledgerDay))}</small></h3></header><div class="mm-card">${blank('No transactions on this day.')}</div></section>`}</div>
    ${totalsStrip(flowTotals(list.filter(t=>t.date.startsWith(filter.month)),c),c)}`;
}
function renderMonthly(body,c){
  const year=filter.month.slice(0,4), list=byCurrency(c).filter(t=>t.date.startsWith(year));
  const months=Array.from({length:12},(_,i)=>`${year}-${String(12-i).padStart(2,'0')}`)
    .map(month=>{const items=list.filter(t=>t.date.startsWith(month));return {month,items,sum:flowTotals(items,c)};}).filter(({month,items})=>items.length||month<=currentDay.slice(0,7));
  const peak=Math.max(1,...months.flatMap(({sum})=>[sum.income,sum.expense]));
  const signed=n=>`<strong class="${n<0?'mm-out':n>0?'mm-in':''}">${n<0?'−':n>0?'+':''}${money(Math.abs(n),c)}</strong>`;
  const bars=(sum,top)=>`<span class="mm-pair"><progress class="mm-bar-in" max="${top}" value="${sum.income}" aria-hidden="true"></progress><small>${money(sum.income,c)}</small></span><span class="mm-pair"><progress class="mm-bar-out" max="${top}" value="${sum.expense}" aria-hidden="true"></progress><small>${money(sum.expense,c)}</small></span>`;
  body.innerHTML=totalsStrip(flowTotals(list,c),c,year)+`<p class="mm-key"><span class="mm-in">■</span> Income <span class="mm-out">■</span> Expenses · tap a month to see its weeks</p><section class="mm-card mm-months">${months.map(({month,items,sum})=>{
    const open=openMonth===month, last=monthEnd(month), weeks=[];
    if(open)for(let day=weekStart(last);day>shift(month+'-01',-7);day=shift(day,-7)){
      const week={from:day<month+'-01'?month+'-01':day,to:shift(day,6)>last?last:shift(day,6)}, inside=items.filter(t=>datesInRange(week,t.date));
      if(inside.length)weeks.push({...week,sum:flowTotals(inside,c)});
    }
    const name=new Intl.DateTimeFormat('en-GB',{month:'long',timeZone:'UTC'}).format(new Date(month+'-01'));
    return items.length?`<button type="button" class="mm-month-row" data-action="ledger-month:${month}" aria-expanded="${open}"><span><b>${name}</b>${signed(sum.total)}</span>${bars(sum,peak)}</button>
      ${weeks.map(week=>`<button type="button" class="mm-week" data-action="ledger-week:${week.from}:${week.to}"><span>${Number(week.from.slice(8))}${week.from===week.to?'':'–'+Number(week.to.slice(8))} ${name.slice(0,3)}</span><span class="mm-in">${week.sum.income?'+'+money(week.sum.income,c):''}</span><span class="mm-out">${week.sum.expense?'−'+money(week.sum.expense,c):''}</span><span aria-hidden="true">›</span></button>`).join('')}`
      :`<p class="mm-quiet"><span>${name}</span><small>No transactions</small></p>`;
  }).join('')}</section>`;
}
function renderTotal(body,c){
  const all=byCurrency(c), list=all.filter(t=>t.date.startsWith(filter.month)), sum=flowTotals(list,c);
  const prior=totals(monthOffset(filter.month,-1),c).expense, m=monthly(list,'');
  const budgets=data.budgets.filter(b=>b.month===filter.month&&currencyOf(b)===c);
  const kinds=[...Map.groupBy(list.filter(t=>t.type==='expense'),t=>data.accounts.find(a=>a.id===t.account)?.kind)];
  const movedAccounts=movedToSeparate(list,c), exchanges=list.filter(t=>t.received!==undefined).sort((a,b)=>b.date.localeCompare(a.date));
  const signed=n=>(n>0?'+':n<0?'−':'')+money(Math.abs(n),c);
  const points=cashTimeline(all,filter.month,flowRange,currentDay,everydayIds(data.accounts,c));
  const end=label=>flowRange==='year'?monthName(label):dayName(label);
  body.innerHTML=totalsStrip(sum,c)+`
    <section class="mm-card mm-block"><header><h2><span class="nav-icon icon-pencil" aria-hidden="true"></span>Budget</h2><button type="button" class="mm-chip" data-action="money:planning">${budgets.length?'Edit':'Set a budget'} ›</button></header>${budgets.length?'':'<p class="mm-hint">Choose a monthly limit and see how much is left.</p>'}
      ${budgets.map(b=>{const spent=m.categories.get(b.category)||0;return `<div class="mm-budget"><div><span>${esc(b.category)}</span><span>${money(spent,c)} of ${money(b.amount,c)}</span></div>${meter(spent/b.amount*100)}</div>`;}).join('')}
    </section>
    <section class="mm-card mm-block"><header><h2><span class="nav-icon icon-money" aria-hidden="true"></span>Accounts</h2><span class="mm-range">${dotted(filter.month+'-01')}.${filter.month.slice(0,4)} ~ ${dotted(monthEnd(filter.month))}</span></header>
      <dl class="mm-box">
        <div><dt>Compared expenses <span>(last month)</span></dt><dd>${prior?Math.round(sum.expense/prior*100)+'%':'—'}</dd></div>
        ${kinds.map(([kind,items])=>`<div><dt>Expenses <span>(${esc(kind)})</span></dt><dd>${money(items.reduce((s,t)=>s+t.amount,0),c)}</dd></div>`).join('')||`<div><dt>Expenses</dt><dd>${money(0,c)}</dd></div>`}
        ${movedAccounts.map(({account,amount})=>`<div><dt>Transfer <span>(→ ${esc(account.title)})</span></dt><dd>${money(amount,c)}</dd></div>`).join('')}
        ${exchanges.map(t=>`<div><dt>Exchange <span>(${esc(titleFor(t.account))} → ${esc(titleFor(t.destination))}, ${esc(exchangeNote(t))})</span></dt><dd>${signed(accountCurrency(t.account)===c?-t.amount:t.received)}</dd></div>`).join('')}
      </dl>
      <button type="button" class="mm-export" data-action="month-excel">Export data to Excel</button>
    </section>
    <section class="mm-card mm-block mm-flow"><header><h2><span class="nav-icon icon-money-insights" aria-hidden="true"></span>Cash flow</h2>
      <div class="mm-switch" role="group" aria-label="Cash flow range">${[['week','Week'],['month','Month'],['year','Year']].map(([key,label])=>`<button type="button" data-action="money-range:${key}" aria-pressed="${flowRange===key}">${label}</button>`).join('')}</div></header>
      <canvas width="760" height="204" role="img" aria-label="Cash flow trend"></canvas>
      <div class="money-chart-label"><span>${end(points[0].label)}</span><span>${end(points.at(-1).label)}</span></div></section>`;
  moneyChart(body.querySelector('canvas'),points,flowRange==='year'?'bars':'line');
}
function renderLedger(c){
  const year=filter.month.slice(0,4);
  main.insertAdjacentHTML('beforeend',`<div class="mm">
    <div class="mm-bar">${ledgerTab==='monthly'?stepper('ledger-year','year',`<strong>${year}</strong>`):monthStepper()}
      ${currencySelect()}
      <button type="button" class="mm-icon" data-action="activity-search" aria-label="Search transactions"><span class="nav-icon icon-search" aria-hidden="true"></span></button>
      <button type="button" class="mm-icon" data-action="activity-filters" aria-label="Filter transactions" aria-expanded="${ledgerTab==='daily'&&activityFiltersOpen}"><span class="nav-icon icon-filter" aria-hidden="true"></span></button></div>
    <div class="mm-tabs" role="group" aria-label="Transactions view">${Object.entries(ledgerTabs).map(([key,label])=>`<button type="button" data-action="ledger:${key}" aria-pressed="${key===ledgerTab}">${label}</button>`).join('')}</div>
    <div id="money-content"></div>
    </div>`);
  connectMoneyBar();
  ({daily:renderDaily,calendar:renderCalendar,monthly:renderMonthly,total:renderTotal})[ledgerTab]($('money-content'),c);
}
function renderInvestments(body){
  const accounts=data.accounts.filter(a=>a.kind==='Investment');
  const histories=currencies.map(c=>investmentHistory(accounts.filter(a=>currencyOf(a)===c),data.transactions,filter.month));
  const [mvr,usd]=histories.map(series=>series.at(-1).value);
  const converted=usdToMvr(usd), total=mvr+converted;
  const combined=histories[0].map(({label,value},index)=>({label,value:value+usdToMvr(histories[1][index].value)}));
  const share=total>0&&mvr>=0&&usd>=0?Math.round(100*converted/total):null;
  const end=monthOffset(filter.month,1)+'-01';
  const transactions=data.transactions.filter(t=>t.date<end);
  body.innerHTML=`<section class="money-feature portfolio-card">
    <p class="eyebrow">Combined portfolio</p><h2>${money(total,'MVR')}</h2>
    <p>${investmentRateLabel}</p>
    ${share!==null?`<div class="portfolio-allocation">
      <p class="eyebrow">Allocation</p>
      <div class="portfolio-bar" aria-hidden="true"></div>
      <div class="portfolio-legend"><span>${share}% USD</span><span>${100-share}% MVR</span></div>
    </div>`:''}
  </section>
  ${section('Investment accounts',null,accounts.map(a=>{
    const amount=a.opened&&a.opened>=end?0:accountsBalance(a,transactions);
    return `<div class="account-row">
      <button class="money-list-row" type="button" data-action="account-history:${esc(encodeURIComponent(a.id))}">
        ${moneyGlyph('money-investments')}<span><strong>${esc(a.title)}</strong><small>${money(amount,currencyOf(a))}${a.archived?' · Archived':''}</small></span>
        <span class="account-arrow" aria-hidden="true">›</span>
      </button>${edit('accounts',a.id)}
    </div>`;
  }).join('')+button('+ Add investment account','investment:add','primary'))}
  ${accounts.length?`<details class="tile ledger-filters portfolio-history">
    <summary>Portfolio history</summary>
    <div class="money-feature"><canvas width="760" height="204" role="img" aria-label="Recorded combined investment balance over 12 months in MVR"></canvas>
      <div class="money-chart-label"><span>${monthName(combined[0].label)}</span><span>${monthName(filter.month)}</span></div></div>
  </details>`:''}`;
  body.querySelector('.portfolio-bar')?.style.setProperty('--usd-share',share+'%');
  if(accounts.length)moneyChart(body.querySelector('canvas'),combined);
}
const moneyQuestions={
  safe:['Spend less','How much can I spend each day?','wallet',2],
  buy:['Spend less','Should I buy this?','shop',0],
  cut:['Spend less','Where can I cut spending?','target',3],
  small:['Spend less','How much do small purchases cost me?','food',7],
  days:['Spend less','Which day do I spend the most?','bill',1],
  nospend:['Spend less','How many no-spend days did I have?','health',5],
  cash:['My money','How much did I have left?','salary',6],
  spending:['My money','Where did I spend the most?','shop',4],
  change:['My money','How did spending change?','transfer',9],
  recurring:['My money','How much did I spend on recurring expenses?','phone',10],
  savings:['My money','How much have I saved toward my goals?','piggy',3]
};
let buyPrice='';
const answerBar=(name,value,max,note,tone=3)=>`<div class="mm-line"><div><span>${esc(name)}</span><b>${note}</b></div><progress class="tone-${tone}" max="${Math.max(1,max)}" value="${Math.max(0,value)}" aria-hidden="true"></progress></div>`;
// Everyday money shared over the days until the next salary (or the end of the month).
function spendingAllowance(c){
  const ids=everydayIds(data.accounts,c), soFar=data.transactions.filter(t=>t.date<=currentDay);
  const balance=data.accounts.filter(a=>ids.has(a.id)&&!a.archived).reduce((sum,a)=>sum+accountsBalance(a,soFar),0);
  const paid=soFar.filter(t=>t.type==='income'&&accountCurrency(t.account)===c&&/salary|wage|payroll/i.test(t.category)).map(t=>t.date).sort().at(-1);
  const month=paid&&monthOffset(paid.slice(0,7),1), last=month&&monthEnd(month);
  let next=paid?(month+paid.slice(7)>last?last:month+paid.slice(7)):'';
  const salary=next>currentDay;
  if(!salary)next=shift(monthEnd(currentDay.slice(0,7)),1);
  const days=countdownDays(currentDay,next);
  return {balance,days,next,salary,daily:Math.floor(Math.max(0,balance)/days)};
}
function moneyAnswer(key,m,c){
  const month=filter.month, name=monthName(month), list=byCurrency(c).filter(t=>t.date.startsWith(month)&&t.date<=currentDay);
  const expenses=list.filter(t=>t.type==='expense'), cats=[...m.categories].sort((a,b)=>b[1]-a[1]), none={value:'Nothing yet',text:`No expenses recorded in ${name}.`};
  const plural=(n,word)=>`${n} ${word}${n===1?'':'s'}`;
  if(key==='safe'){
    const a=spendingAllowance(c), until=a.salary?`your next salary, around ${dayName(a.next)}`:'the end of this month';
    if(a.balance<=0)return {value:money(0,c),text:`Your everyday ${c} accounts have no money left to spend.`,tip:'Buy only what you need until more money comes in.'};
    return {value:money(a.daily,c),label:'a day',text:`You have ${money(a.balance,c)} in your everyday accounts for ${plural(a.days,'day')}, until ${until}.`,
      tip:'Keep money for bills first. If you spend less than this today, tomorrow’s amount goes up.'};
  }
  if(key==='buy'){
    const a=spendingAllowance(c), price=Math.round(Number(buyPrice)*100);
    const form=`<form id="money-buy-form"><label>Price (${c})<input name="price" type="number" inputmode="decimal" min="0.01" max="1000000000" step="0.01" required value="${esc(buyPrice)}" placeholder="0.00"></label><button type="submit" class="primary">Check</button></form>`;
    if(!(price>0))return {value:'Check before you buy',text:'Type the price. You will see what it does to your daily money.',form};
    if(price>a.balance)return {value:'Not now',bad:true,text:`This costs more than the ${money(Math.max(0,a.balance),c)} in your everyday accounts.`,form,tip:'Save for it first. You can add it as a savings goal in Goals & budgets.'};
    const after=Math.floor((a.balance-price)/a.days), used=a.daily?price/a.daily:0;
    return {value:used<1?'Less than 1 day':plural(Math.round(used),'day'),label:'of your spending money',form,
      rows:answerBar('Now, each day',a.daily,a.daily,money(a.daily,c),3)+answerBar('After buying, each day',after,a.daily,money(after,c),7),
      text:`This price is ${reportShare(price/a.balance)} of the ${money(a.balance,c)} you have for ${plural(a.days,'day')}.`,
      tip:'Ask yourself: Do I need it? Do I already have something like it? Will I still want it tomorrow? If you are not sure, wait 24 hours.'};
  }
  if(key==='cut'){
    if(!expenses.length)return none;
    const easy=cats.filter(([category])=>['shop','food','car'].includes(categoryIcons.find(([,match])=>match.test(category.toLowerCase()))?.[0])||moneyCategoryKey(category)==='other').slice(0,4);
    if(!easy.length)return {value:'Already careful',text:`I found no shopping, food or transport spending in ${name}.`};
    const total=easy.reduce((sum,[,amount])=>sum+amount,0), saved=Math.round(total*.1);
    return {value:money(saved,c),label:'less each month',text:`That is 10% less on these. In one year it is ${money(saved*12,c)}.`,
      rows:easy.map(([category,amount])=>answerBar(category,amount,easy[0][1],`${money(amount,c)} → ${money(Math.round(amount*.9),c)}`,categoryTone(category))).join(''),
      tip:`Start with ${easy[0][0]} only. Set a monthly budget for it, so you can see when you are close to the limit.`,action:['Set a budget','money:planning']};
  }
  if(key==='small'){
    const limit=c==='USD'?1500:20000, small=expenses.filter(t=>t.amount<=limit), total=small.reduce((sum,t)=>sum+t.amount,0);
    if(!small.length)return {value:money(0,c),text:`No purchases of ${money(limit,c)} or less in ${name}.`};
    return {value:money(total,c),label:`from ${plural(small.length,'small purchase')}`,text:`Purchases of ${money(limit,c)} or less were ${reportShare(total/m.expense)} of your spending in ${name}.`,
      rows:[...Map.groupBy(small,t=>t.category||'Other')].map(([category,items])=>[category,items.reduce((sum,t)=>sum+t.amount,0),items.length]).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([category,amount,count],_,all)=>answerBar(`${category} (${count})`,amount,all[0][1],money(amount,c),categoryTone(category))).join(''),
      tip:'Write a list before you go to the shop, and buy only what is on it.'};
  }
  if(key==='days'){
    const recent=byCurrency(c).filter(t=>t.type==='expense'&&t.date<=currentDay&&t.date>shift(currentDay,-90));
    if(!recent.length)return {value:'Nothing yet',text:'No expenses recorded in the last 90 days.'};
    const totals=Array(7).fill(0);
    for(const t of recent)totals[new Date(t.date).getUTCDay()]+=t.amount;
    const names=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], peak=Math.max(...totals), top=totals.indexOf(peak);
    return {value:names[top],text:`You spent ${money(peak,c)} on ${names[top]}s in the last 90 days. That is ${reportShare(peak/totals.reduce((a,b)=>a+b,0))} of your spending.`,
      rows:totals.map((amount,i)=>answerBar(names[i],amount,peak,money(amount,c),i===top?7:3)).join(''),tip:`Before each ${names[top]}, decide how much you will spend that day.`};
  }
  if(key==='nospend'){
    if(month>currentDay.slice(0,7))return {value:'Not started',text:`${name} has not started yet.`};
    const last=month===currentDay.slice(0,7)?Number(currentDay.slice(8)):Number(monthEnd(month).slice(8)), spent=new Set(expenses.map(t=>t.date));
    let free=0, run=0, best=0;
    for(let i=0;i<last;i++){if(spent.has(shift(month+'-01',i)))run=0;else{free++;run++;best=Math.max(best,run);}}
    return {value:plural(free,'day'),label:'without spending',text:`That is out of ${plural(last,'day')} in ${name}, counting ${c} only. Your longest run was ${plural(best,'day')}.`,
      rows:answerBar('No-spend days',free,last,`${free} of ${last}`,3),tip:'Choose two no-spend days each week. Days you forgot to record also count here, so add every expense.'};
  }
  if(key==='cash'){
    const flow=flowTotals(byCurrency(c).filter(t=>t.date.startsWith(month)),c), moved=flow.total-flow.income+flow.expense, max=Math.max(flow.income,flow.expense);
    return {value:money(flow.total,c),bad:flow.total<0,text:`This is your net cash flow in ${name}.${moved?` It includes ${moved>0?'+':'−'}${money(Math.abs(moved),c)} from transfers.`:''}`,
      rows:answerBar('Income',flow.income,max,money(flow.income,c),3)+answerBar('Expenses',flow.expense,max,money(flow.expense,c),0)};
  }
  if(key==='spending'){
    if(!cats.length)return none;
    return {value:cats[0][0],text:`${money(cats[0][1],c)}, which is ${reportShare(cats[0][1]/m.expense)} of your spending in ${name}.`,rows:cats.slice(0,5).map(([category,amount])=>answerBar(category,amount,cats[0][1],money(amount,c),categoryTone(category))).join('')};
  }
  if(key==='change'){
    const before=monthOffset(month,-1), prior=totals(before,c), delta=m.expense-prior.expense;
    if(!prior.expense)return {value:'No comparison yet',text:`No expenses are recorded in ${monthName(before)}.`};
    const up=cats.map(([category,amount])=>[category,amount-(prior.categories.get(category)||0)]).filter(([,more])=>more>0).sort((a,b)=>b[1]-a[1]).slice(0,4);
    return {value:delta===0?'No change':money(Math.abs(delta),c),label:delta?(delta>0?'more than last month':'less than last month'):'',bad:delta>0,text:`${name}: ${money(m.expense,c)}. ${monthName(before)}: ${money(prior.expense,c)}.${up.length?' These went up the most:':''}`,
      rows:up.map(([category,more])=>answerBar(category,more,up[0][1],'+'+money(more,c),categoryTone(category))).join('')};
  }
  if(key==='recurring'){
    const recurring=expenses.filter(t=>t.recurring), total=recurring.reduce((sum,t)=>sum+t.amount,0);
    return {value:money(total,c),text:recurring.length?`${plural(recurring.length,'expense')} marked recurring in ${name}. In one year this is about ${money(total*12,c)}.`:`No expenses in ${name} are marked recurring.`,
      rows:recurring.sort((a,b)=>b.amount-a.amount).slice(0,5).map(t=>answerBar(t.merchant||t.note||t.category,t.amount,recurring[0].amount,money(t.amount,c),categoryTone(t.category))).join(''),tip:recurring.length?'Stop any subscription you did not use this month.':''};
  }
  const goals=data.savings.filter(g=>currencyOf(g)===c), saved=goals.map(g=>savedFor(g.id,data.transactions));
  if(!goals.length)return {value:'No goals yet',text:`You have no savings goals in ${c}.`,action:['Add a savings goal','money:planning']};
  const plans=goals.map((g,i)=>savingsPlan(g,saved[i],currentDay)), first=plans.findIndex(plan=>plan.status==='monthly');
  return {value:money(saved.reduce((a,b)=>a+b,0),c),label:`of ${money(goals.reduce((sum,g)=>sum+g.amount,0),c)}`,text:'Your savings so far:',
    rows:goals.map((g,i)=>answerBar(g.title,saved[i],g.amount,`${money(saved[i],c)} · ${reportShare(saved[i]/g.amount)}`,3)).join(''),
    tip:first<0?'':`Save ${money(plans[first].amount,c)} each month to reach “${goals[first].title}” on time.`,action:['Open goals','money:planning']};
}
function renderMoneyQuestions(body,m,c){
  const selected=Object.hasOwn(moneyQuestions,moneyQuestion)?moneyQuestion:'safe';
  const badge=key=>`<span class="mm-badge tone-${moneyQuestions[key][3]} icon-c-${moneyQuestions[key][2]}" aria-hidden="true"><i></i></span>`;
  const a=moneyAnswer(selected,m,c);
  body.innerHTML=`<section class="mm-card mm-answer" aria-labelledby="money-answer-title">
      <header>${badge(selected)}<h2 id="money-answer-title" tabindex="-1">${moneyQuestions[selected][1]}</h2></header>
      ${a.form||''}<div role="status"><p class="mm-value ${a.bad?'mm-out':''}"><strong>${esc(a.value)}</strong>${a.label?` <span>${esc(a.label)}</span>`:''}</p>
      <p>${esc(a.text)}</p>${a.rows?`<div class="mm-lines">${a.rows}</div>`:''}
      ${a.tip?`<p class="mm-tip"><b>Try this</b>${esc(a.tip)}</p>`:''}</div>
      ${a.action?button(a.action[0],a.action[1]):''}
    </section>
    ${['Spend less','My money'].map(group=>`<section class="mm-group"><h3><span>${group}</span></h3><div class="mm-card">${Object.entries(moneyQuestions).filter(([,q])=>q[0]===group).map(([key,q])=>
      `<button type="button" class="mm-question" data-action="money-question:${key}" aria-pressed="${key===selected}">${badge(key)}<span>${q[1]}</span><span aria-hidden="true">›</span></button>`).join('')}</div></section>`).join('')}
    <form id="money-ask-form" class="mm-ask"><label><span class="visually-hidden">Ask about your money</span><input name="question" placeholder="Type a question…" required></label>
      <button type="submit" class="primary">Ask</button><p id="money-ask-feedback" role="status"></p></form>`;
  if($('money-buy-form'))$('money-buy-form').onsubmit=e=>{e.preventDefault();buyPrice=e.currentTarget.elements.price.value;render();$('money-answer-title').focus({preventScroll:true});};
  $('money-ask-form').onsubmit=e=>{
    e.preventDefault();
    const question=e.currentTarget.elements.question.value.trim().toLocaleLowerCase(), clean=text=>text.toLocaleLowerCase().replace(/[?]/g,'').trim();
    const key=Object.keys(moneyQuestions).find(key=>clean(moneyQuestions[key][1])===clean(question))||
      [['buy',/\bbuy\b|afford|price|worth/],['nospend',/no.?spend|without spending/],['small',/small|little|snack/],['days',/which day|weekday|weekend/],['recurring',/recurring|subscription/],
        ['cut',/cut|reduce|decrease|less|save money|stop spending/],['safe',/each day|per day|daily|a day|can i spend/],['savings',/saved|savings|goal/],['change',/change|previous|last month|more than/],
        ['spending',/most|largest|biggest|where/],['cash',/left|cash flow|income|balance/]].find(([,match])=>match.test(question))?.[0];
    if(key)showMoneyQuestion(key);
    else $('money-ask-feedback').textContent='I can’t answer that one. Please choose a question above.';
  };
}
function showMoneyQuestion(key){
  moneyQuestion=key;render();
  window.scrollTo(0,0);
  $('money-answer-title').focus({preventScroll:true});
}

function renderMoneySettings(){
  const period=activityRange?dateRangeLabel(activityRange):monthName(filter.month);
  const count=activityTransactions().length;
  main.innerHTML+=`<section class="money-feature money-exports">
    <h2 class="eyebrow">Activity exports</h2><p>${esc(period)} · ${filter.currency} · ${count} ${count===1?'transaction':'transactions'} matching your Daily filters</p>
    <div class="actions">${button('Export Excel','transaction-excel','primary')}${button('Export CSV','csv','primary')}</div>
  </section>`+
    `<div class="stack"><p class="muted">Deleting a category hides it from new transactions. Past transactions keep their categories.</p>
    <div class="grid">${Object.entries(moneyCategoryTypes).map(([type,label])=>{
      const names=moneyCategories(data,type).sort((a,b)=>a.localeCompare(b));
      return section(label+' categories',null,`<form class="formstack" id="money-categories-${type}">
        ${input(label+' category name','category','','text','required maxlength="120"')}
        <div class="actions"><button type="submit" class="primary">Add category</button></div>
      </form><div class="stack">${names.map(name=>`<div class="money-list-row">${categoryBadge(name,false,type==='income')}
        <strong>${esc(name)}</strong>${button('Delete',`delete-category:${type}:${encodeURIComponent(name)}`,'danger')}</div>`).join('')||blank('No categories yet.')}</div>`);
    }).join('')}</div></div>`;
  for(const type of Object.keys(moneyCategoryTypes)){
    const form=$('money-categories-'+type);
    form.onsubmit=async e=>{
      e.preventDefault();
      if(saving)return;
      const name=form.elements.category.value.trim();
      if(!name){toast('Enter a category name.');return;}
      if(moneyCategories(data,type).some(category=>moneyCategoryKey(category)===moneyCategoryKey(name))){
        toast('That category already exists.');return;
      }
      const submit=form.querySelector('[type=submit]');
      submit.disabled=true;
      try{
        await modify(next=>setMoneyCategory(next,type,name,true));
        $('money-categories-'+type)?.elements.category.focus();
        toast('Category added.');
      }catch(error){toast(error.message);}
      finally{submit.disabled=false;}
    };
  }
}

function renderAccountHistory(){
  const account=data.accounts.find(a=>a.id===accountHistoryId);
  if(!account)return false;
  const c=currencyOf(account);
  const transactions=data.transactions.filter(t=>accountMovement(account.id,t)!==0).sort((a,b)=>b.date.localeCompare(a.date));
  const {moneyIn,moneyOut,balance}=accountFlow(account);
  main.insertAdjacentHTML('beforeend',`<section class="mm">
    <div class="mm-bar"><button type="button" class="mm-icon mm-back" data-action="account-history" aria-label="${moneyView==='investments'?'Back to investments':'Back to accounts'}">‹</button>
      <h2 id="account-history-title" class="mm-title" tabindex="-1">${esc(account.title)}</h2>${button('Edit','edit:accounts:'+encodeURIComponent(account.id))}</div>
    <dl class="mm-card mm-box mm-sum">
      <div><dt>Opening balance</dt><dd>${money(account.opening,c)}</dd></div>
      <div><dt>Money in</dt><dd class="mm-in">+${money(moneyIn,c)}</dd></div>
      <div><dt>Money out</dt><dd class="mm-out">−${money(moneyOut,c)}</dd></div>
      <div><dt><strong>Balance</strong></dt><dd><strong>${money(balance,c)}</strong></dd></div></dl>
    ${ledgerRows(transactions,c,account)||blank('No transactions recorded for this account.')}</section>`);
  return true;
}
function accountFlow(account){
  let moneyIn=0, moneyOut=0;
  for(const t of data.transactions){
    const movement=accountMovement(account.id,t);
    moneyIn+=Math.max(0,movement);
    moneyOut+=Math.max(0,-movement);
  }
  return {account,moneyIn,moneyOut,balance:account.opening+moneyIn-moneyOut};
}
const kindBadge = kind => `<span class="mm-badge mm-plain icon-c-${{Cash:'wallet',Bank:'bank',Savings:'piggy',Investment:'invest'}[kind]||'wallet'}" aria-hidden="true"><i></i></span>`;
function renderAccounts(){
  const all=data.accounts.map(accountFlow), c=filter.currency;
  const accounts=all.filter(({account})=>currencyOf(account)===c);
  const sum=items=>items.reduce((total,{balance})=>total+balance,0);
  const tone=n=>n<0?'mm-out':'';
  const groups=accountKinds.map(kind=>[kind,accounts.filter(({account})=>account.kind===kind)]).filter(([,items])=>items.length);
  const others=currencies.filter(x=>x!==c).map(x=>[x,all.filter(({account})=>currencyOf(account)===x)]).filter(([,items])=>items.length);
  const investments=all.filter(({account})=>account.kind==='Investment');
  const investmentTotal=investments.reduce((total,{account,balance})=>total+(currencyOf(account)==='USD'?usdToMvr(balance):balance),0);
  main.insertAdjacentHTML('beforeend',`<div class="mm">
    <div class="mm-bar"><h2 id="accounts-title" class="mm-title" tabindex="-1">Accounts</h2>${currencySelect()}
      <button type="button" class="mm-icon mm-plus" data-action="edit:accounts" aria-label="Add account">+</button></div>
    <section class="mm-card mm-summary" aria-label="Total balance"><p>Total ${c} balance</p><strong class="${tone(sum(accounts))}">${money(sum(accounts),c)}</strong>
      <div class="mm-flows"><div><span class="mm-dot mm-in" aria-hidden="true">+</span><span><small>Assets</small><b>${money(sum(accounts.filter(({balance})=>balance>0)),c)}</b></span></div>
      <div><span class="mm-dot mm-out" aria-hidden="true">−</span><span><small>Liabilities</small><b>${money(0-sum(accounts.filter(({balance})=>balance<0)),c)}</b></span></div></div></section>
    ${groups.map(([kind,items])=>`<section class="mm-group"><h3><span>${esc(kind)}</span><span>${items.length>1?money(sum(items),c):''}</span></h3><div class="mm-card">
      ${items.map(({account:a,balance})=>{const id=esc(encodeURIComponent(a.id));return `<div class="mm-account"><button type="button" data-action="account-history:${id}">${kindBadge(kind)}<span>${esc(a.title)}${a.archived?' <small>Archived</small>':isSeparate(a)?' <small>Kept separate</small>':''}</span><b class="${tone(balance)}">${money(balance,c)}</b></button>
        <button type="button" class="mm-icon" data-action="edit:accounts:${id}" aria-label="Edit ${esc(a.title)}"><span class="nav-icon icon-more" aria-hidden="true"></span></button></div>`;}).join('')}</div></section>`).join('')||blank(`No ${c} accounts yet.`)}
    ${others.length||investments.length?`<section class="mm-group"><h3><span>See also</span></h3><div class="mm-card">
      ${others.map(([x,items])=>`<div class="mm-account"><button type="button" data-action="account-currency:${x}">${kindBadge('Cash')}<span>${x} accounts</span><b class="${tone(sum(items))}">${money(sum(items),x)} ›</b></button></div>`).join('')}
      ${investments.length?`<div class="mm-account"><button type="button" data-action="money:investments">${kindBadge('Investment')}<span>All investments <small>${investmentRateLabel}</small></span><b>${money(investmentTotal,'MVR')} ›</b></button></div>`:''}</div></section>`:''}
  </div>`);
  connectMoneyBar();
}

function renderMoney(){
  if(moneyView==='settings'){renderMoneySettings();return;}
  if((moneyView==='accounts'||moneyView==='investments')&&renderAccountHistory())return;
  if(moneyView==='accounts'){renderAccounts();return;}
  const c=filter.currency;
  if(moneyView==='transactions'){renderLedger(c);return;}
  if(moneyView==='stats'){renderStatistics(c);return;}
  const m=totals(filter.month,c);
  main.insertAdjacentHTML('beforeend',`<div class="mm money-view-${moneyView}">
    <div class="mm-bar">${monthStepper()}${moneyView==='investments'?'':currencySelect()}</div>
    <div id="money-content"></div></div>`);
  connectMoneyBar();
  const body=$('money-content');
  if(moneyView==='investments')renderInvestments(body);
  if(moneyView==='ask')renderMoneyQuestions(body,m,c);
  if(moneyView==='planning'){
    const budgets=data.budgets.filter(b=>b.month===filter.month&&currencyOf(b)===c);
    body.innerHTML=`<div class="grid">${section('Monthly budgets',null,budgets.map(b=>{
      const spent=m.categories.get(b.category)||0, balance=b.amount-spent;
      return row(b.category,`${money(spent,c)} of ${money(b.amount,c)} · ${balance>=0?money(balance,c)+' remaining':money(-balance,c)+' over'}${spent>=b.amount*.8&&balance>=0?' · At or near limit':''}`,edit('budgets',b.id))+meter(spent/b.amount*100);
    }).join('')+(budgets.length?'':blank('Add a budget to track your spending.'))+
      `<div class="actions money-planning-actions">${button('Add budget','edit:budgets','primary')}${button('Copy last month','copy')}</div>`)}
    ${section('Savings goals',add('savings'),savingsRows())}</div>`;
  }
}
function drawReportPie(canvas,parts,total){
  const ctx=canvas?.getContext('2d');
  if(!ctx)return;
  const ratio=Math.min(3,window.devicePixelRatio||1), width=canvas.clientWidth||360, height=canvas.clientHeight||270;
  canvas.width=width*ratio;canvas.height=height*ratio;ctx.scale(ratio,ratio);
  const style=getComputedStyle(canvas), x=width/2, y=height/2, radius=Math.min(width*.22,height*.38), colour=name=>reportColor(categoryTone(name));
  const labels=[];
  let start=-Math.PI/2;
  for(const [index,[name,amount]] of parts.entries()){
    const end=start+amount/total*Math.PI*2, middle=(start+end)/2;
    ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,radius,start,end);ctx.closePath();
    ctx.fillStyle=colour(name);ctx.fill();
    ctx.strokeStyle=style.backgroundColor;ctx.lineWidth=1.5;if(parts.length>1)ctx.stroke();
    if(amount/total>=.03||parts.length<=6)labels.push({name,share:amount/total,index,right:Math.cos(middle)>=0,px:x+Math.cos(middle)*radius,py:y+Math.sin(middle)*radius,y:y+Math.sin(middle)*(radius+22)});
    start=end;
  }
  ctx.beginPath();ctx.arc(x,y,radius*.62,0,Math.PI*2);ctx.fillStyle=style.backgroundColor;ctx.fill();
  ctx.fillStyle=style.color;ctx.textAlign='center';
  ctx.font='400 12px '+style.fontFamily;ctx.fillText('Total',x,y-6);
  ctx.font='700 '+(total>=10000000?12:14)+'px '+style.fontFamily;ctx.fillText(plainMoney(total),x,y+12);
  const gap=35;
  for(const right of [true,false]){
    const side=labels.filter(l=>l.right===right).sort((a,b)=>a.y-b.y).slice(0,Math.floor(height/gap));
    side.forEach((l,i)=>{l.y=Math.max(l.y,i?side[i-1].y+gap:gap/2+2);});
    for(let i=side.length-1;i>=0;i--)side[i].y=Math.min(side[i].y,i===side.length-1?height-gap/2-2:side[i+1].y-gap);
    for(const l of side){
      const edge=right?x+radius+20:x-radius-20, room=right?width-edge-10:edge-10;
      ctx.beginPath();ctx.moveTo(l.px,l.py);ctx.quadraticCurveTo((l.px+edge)/2,l.y,edge,l.y);
      ctx.strokeStyle=colour(l.name);ctx.lineWidth=1.5;ctx.stroke();
      ctx.textAlign=right?'left':'right';ctx.fillStyle=style.color;
      ctx.font='650 13px '+style.fontFamily;
      let text=l.name;
      while(text.length>2&&ctx.measureText(text).width>room)text=text.slice(0,-2).trimEnd()+'…';
      ctx.fillText(text,edge+(right?5:-5),l.y-2);
      ctx.font='400 13px '+style.fontFamily;
      ctx.fillText((l.share*100).toFixed(1)+' %',edge+(right?5:-5),l.y+14);
    }
  }
}
const reportShare = new Intl.NumberFormat('en-MV',{style:'percent',maximumFractionDigits:1}).format;

function renderStatistics(c){
  const range=reportRange();
  const transactions=byCurrency(c).filter(t=>datesInRange(range,t.date));
  const summary=monthly(transactions,'');
  const groups=reportType==='expense'?summary.categories:new Map();
  if(reportType==='income'){
    for(const t of transactions.filter(t=>t.type==='income')){
      for(const {category,amount} of transactionParts(t)){
        groups.set(category,(groups.get(category)||0)+amount);
      }
    }
  }
  const parts=[...groups].filter(([,amount])=>amount>0).sort((a,b)=>b[1]-a[1]);
  const total=summary[reportType], label=reportType==='expense'?'Expenses':'Income';
  const title=reportPeriod==='month'?shortMonth(range.from.slice(0,7)):reportPeriod==='year'?range.from.slice(0,4)
    :`${dotted(range.from)} ~ ${dotted(range.to)}`;
  main.insertAdjacentHTML('beforeend',`<section class="mm" aria-label="Money statistics">
    <div class="mm-bar">${reportPeriod==='custom'?`<div class="mm-period"><strong>${title}</strong></div>`:stepper('stats-step','period',`<strong>${title}</strong>`)}
      ${currencySelect()}
      <label class="mm-select"><span class="visually-hidden">Period</span><select id="stats-period">${options(reportPeriods,reportPeriod)}</select></label></div>
    ${reportPeriod==='custom'?`<form id="stats-date-form" class="mm-filters">
      <div class="filters"><label>From<input type="date" name="from" value="${esc(range.from)}" required></label>
      <label>To<input type="date" name="to" value="${esc(range.to)}" required></label></div>
      <button type="submit" class="primary">Apply dates</button>
      <p id="stats-date-error" class="warning" role="alert"></p>
    </form>`:''}
    <div class="mm-tabs mm-tabs-wide" role="group" aria-label="Breakdown type">${[['income','Income'],['expense','Expenses']].map(([type,name])=>
      `<button type="button" data-action="report:${type}" aria-pressed="${type===reportType}"><small>${name}</small><span>${money(summary[type],c)}</span></button>`).join('')}</div>
    ${parts.length?`<section class="mm-card"><canvas class="mm-pie" role="img" aria-label="${label} by category. The list below gives every amount."></canvas>
      <ul class="mm-shares" aria-label="${label} by category">${parts.map(([name,amount])=>
        `<li><button type="button" data-action="category:${esc(encodeURIComponent(name))}">${categoryBadge(name)}<span class="mm-detail"><span><strong>${esc(name)}</strong><b>${money(amount,c)}</b></span>
          <span><progress class="tone-${categoryTone(name)}" max="${total}" value="${amount}" aria-hidden="true"></progress><small>${reportShare(amount/total)}</small></span></span></button></li>`).join('')}</ul></section>`
      :blank(`No ${label.toLowerCase()} recorded for this period.`)}
    <div class="mm-foot">${button('View transactions for this period','report-activity')}</div>
  </section>`);
  connectMoneyBar();
  $('stats-period').onchange=e=>{
    reportPeriod=e.target.value;
    render();
    $('stats-period').focus();
  };
  if(reportPeriod==='custom'){
    $('stats-date-form').onsubmit=e=>{
      e.preventDefault();
      const fields=new FormData(e.currentTarget);
      const from=fields.get('from'), to=fields.get('to');
      if(!validDateRange(from,to)){
        $('stats-date-error').textContent='Enter a start date on or before the end date.';
        return;
      }
      customReportRange={from,to};
      render();
      $('stats-date-form').querySelector('button').focus();
    };
  }
  if(parts.length)drawReportPie(main.querySelector('.mm-pie'),parts,total);
}

function openReportActivity(category=''){
  const {from,to}=reportRange();
  const month=from.slice(0,7);
  filter.month=month;
  filter.category=category;
  activitySearch='';
  filter.type=category?reportType:'';
  filter.account='';
  activityRange=reportPeriod==='month'?null:{from,to};
  activityFiltersOpen=false;
  moneyView='transactions';ledgerTab='daily';
  render();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}

const input=(label,name,value='',type='text',extra='')=>`<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const select=(label,name,values,value)=>`<label>${label}<select name="${name}">${options(values,value)}</select></label>`;
const note=(label,value,max)=>`<label>${label}<textarea name="note" maxlength="${max}" ${max>500?'required':''}>${esc(value??'')}</textarea></label>`;
const check=(label,name,value)=>`<label><span><input name="${name}" type="checkbox" ${value?'checked':''}> ${label}</span></label>`;
const cash=(label,name,v='',zero=false)=>input(label,name,v===''?'':v/100,'number',`required min="${zero?-1000000000:.01}" max="1000000000" step="0.01" inputmode="decimal"`);
function nakaiyEditorFields(old){
  const monthNames=new Intl.DateTimeFormat('en-GB',{month:'long',timeZone:'UTC'});
  const months=Array.from({length:12},(_,i)=>[String(i+1).padStart(2,'0'),monthNames.format(new Date(Date.UTC(2000,i)))]);
  const days=Array.from({length:31},(_,i)=>[String(i+1).padStart(2,'0'),String(i+1)]);
  const recurringDate=(label,key,fallback)=>{
    const [month,day]=(old[key]||fallback).split('-');
    return `<div class="nakaiy-editor-grid">${select(label+' month',key+'Month',months,month)}
      ${select(label+' day',key+'Day',days,day)}</div>`;
  };
  const selected=(nakaiyDate||currentDay).slice(-5);
  const fallback=selected==='02-29'?'02-28':selected;
  return input('Name','title',old.title,'text','required maxlength="120"')+
    select('Season','season',nakaiySeasons,old.season)+
    '<p class="muted">Dates repeat every year and include both the first and last day.</p>'+
    recurringDate('Start','start',fallback)+recurringDate('End','end',fallback)+
    input('Summary (optional)','summary',old.summary,'text','maxlength="3000"')+
    `<div class="nakaiy-editor-grid">${nakaiyAverages.map(([key,label,unit])=>
      input(label+' ('+unit+')',key,old[key]??'','number','min="0" max="10000" step="any"')).join('')}</div>`+
    nakaiyNotes.map(([key,label])=>`<label>${label}<textarea name="${key}" maxlength="3000">${esc(old[key]??'')}</textarea></label>`).join('');
}

function open(kind,id,prefill={}){
  const old=(kind==='nakaiy'?nakaiyEntries(data.nakaiy):data[kind])?.find(x=>x.id===id)||prefill;
  const goal=kind==='deposit'&&data.savings.find(s=>s.id===id);
  const depositAccounts=goal?data.accounts.filter(a=>!a.archived&&currencyOf(a)===currencyOf(goal)):[];
  if(kind==='deposit'&&!goal)return;
  if(goal&&!depositAccounts.length)throw new Error(`Add an active ${currencyOf(goal)} account first under Money → Accounts.`);
  if(kind==='transactions'&&!id&&!data.accounts.some(a=>!a.archived)){toast('Create an active account first.');return open('accounts');}
  if(kind==='budgets'&&!id&&!moneyCategories(data,'expense').length)throw new Error('Add an expense category in Money → Settings first.');
  editing={kind,old,goal,receipt:old.receipt||''};
  $('form-title').textContent=kind==='deposit'?'Record deposit':kind==='pin'?(pinEnabled?'Change PIN':'Set up PIN'):kind==='credentials'?(emailLogin?'Change password':'Set up Gmail sign-in'):kind==='purge'?'Delete all records':kind==='offlineChoice'?'Which copy do you want?':kind==='offlinePin'?'Type your old PIN':kind==='passkey'?'Set up fingerprint unlock':kind==='passkeyRemove'?'Remove this passkey':(id?'Edit ':'Add ')+names[kind];
  $('form-error').textContent='';
  $('remove').hidden=!id||kind==='deposit'||kind==='nakaiy';
  $('remove').textContent=kind==='accounts'?'Delete account':'Delete';
  const title=input('Name','title',old.title,'text','required maxlength="120"');
  const due=input('Target date','due',old.due,'date');
  const html={
    goals:()=>title+select('Category','category',['Faith','Health','Learning','Career','Finance','Other'],old.category)+due+input('Next action','next',old.next,'text','maxlength="500"')+input('Progress %','progress',old.progress??0,'number','min="0" max="100" required')+`<label>My notes<textarea name="note" rows="5" maxlength="2000" placeholder="Write anything about this goal">${esc(old.note||'')}</textarea></label>`+check('Archived','archived',old.archived),
    habits:()=>input('Habit name','title',old.title,'text','required maxlength="120" placeholder="e.g. Read 20 pages"')+
      `<fieldset class="habit-schedule"><legend>Scheduled days</legend>
        <div class="segmented habit-frequency" role="group" aria-label="Habit frequency">
          <button type="button" data-frequency="daily">Daily</button>
          <button type="button" data-frequency="weekdays">Weekdays</button>
          <button type="button" data-frequency="custom">Custom</button>
        </div>
        <div class="habit-weekdays">${dayNames.map((short,i)=>`<label><input type="checkbox" name="days" value="${i}" ${!id||old.days.includes(i)?'checked':''}><span>${short}</span></label>`).join('')}</div>
      </fieldset>
      <div class="habit-reminder">${input('Time (Maldives)','time',old.time,'time')}${check('Send a reminder','reminder',old.reminder)}</div>`,
    nakaiy:()=>nakaiyEditorFields(old),
    byHeart:()=>input('Sentence','text',old.text,'text',`required maxlength="${byHeartMaxLength}"`)
      +(old.count?'<p class="muted">Changing the sentence resets its progress.</p>':''),
    countdowns:()=>title+input('Event date','date',old.date||currentDay,'date','required')+check('Favourite','favorite',old.favorite),
    journal:()=>input('Date','date',old.date||currentDay,'date','required')+note('Reflection',old.note,10000),
    accounts:()=>title+select('Account type','kind',accountKinds,old.kind)+`<div id="opening-date">${input('Opening date','opened',old.opened||currentDay,'date')}</div>`+select('Currency','currency',currencies,old.id?currencyOf(old):filter.currency)+cash('Opening balance','opening',old.opening??0,true)+check('Separate from everyday money (transfers here reduce net cash flow)','separate',old.id&&isSeparate(old))+check('Archived','archived',old.archived),
    budgets:()=>input('Month','month',old.month||filter.month,'month','required')+select('Category','category',[...new Set([...moneyCategories(data,'expense'),old.category].filter(Boolean))],old.category)+select('Currency','currency',currencies,old.id?currencyOf(old):filter.currency)+cash('Monthly limit','amount',old.amount),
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
      return `<div class="segmented transaction-types" role="group" aria-label="Transaction type">${['expense','income','transfer'].map(type=>`<label><input type="radio" name="type" value="${type}" ${type===(old.type||'expense')?'checked':''}><span>${type}</span></label>`).join('')}</div>
        <div class="amount-entry">${cash('Amount','amount',old.amount)}</div>`+
        input('Date','date',old.date||currentDay,'date','required')+
        select('Account','account',accountList,old.account||accountList.find(([id])=>accountCurrency(id)===filter.currency)?.[0])+
        `<div id="dest">${select('Destination account','destination',accountList,old.destination)}
          <div id="exchange" class="exchange" hidden>
            ${input('Exchange rate (1 USD = how many MVR?)','rate',old.rate??lastRate(),'number','required min="0.0001" max="1000000" step="any" inputmode="decimal"')}
            <p id="exchange-result" role="status"></p>
          </div></div>
        <div id="cat"><div id="category-chips" class="mm-chips" role="group" aria-label="Quick categories"></div>${select('Category','category',[])}</div>
        <div id="new-cat" hidden>${input('New category','newCategory','','text','maxlength="120"')}</div>
        ${note('Notes (optional)',old.note,500)}
        <label>Receipt photo<input id="receipt-photo" type="file" accept="image/*"></label>
        <div id="receipt-preview"></div>`;
    },
    passkey:()=>'<p>Confirm your account password, then follow your device’s passkey prompt.</p>'+
      input('Account password','password','','password','required autocomplete="current-password"'),
    offlineChoice:()=>`<p>This phone and your online copy both changed, and they cannot be joined. Choose one. The other changes will be lost.</p>
      <label class="choice"><input type="radio" name="keep" value="mine" required> Keep the copy on this phone</label>
      <label class="choice"><input type="radio" name="keep" value="online"> Keep the online copy</label>`,
    offlinePin:()=>'<p>You changed your PIN before some changes were sent. Type the old PIN to send them.</p>'+input('Old PIN','pin','','password','required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="off"'),
    passkeyRemove:()=>'<p>Remove fingerprint unlock for the passkey saved in this browser? You can still unlock with your app PIN.</p>',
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
  dialog.classList.toggle('habit-editor',kind==='habits');
  $('fields').innerHTML=html[kind]();
  editor.querySelector('[type=submit]').textContent=kind==='passkey'?'Continue':kind==='passkeyRemove'?'Remove passkey':'Save';
  if(kind==='transactions'){
    const type=editor.elements.type;
    let categoryType, chosen=!!old.destination;
    const update=()=>{
      const source=editor.elements.account.value, currency=accountCurrency(source);
      editor.elements.amount.previousSibling.textContent='Amount ('+currency+')';
      const transfer=type.value==='transfer';
      const {destination,category,newCategory}=editor.elements;
      if(!transfer&&categoryType!==type.value){
        categoryType=type.value;
        const cats=moneyCategories(data,categoryType);
        const previous=old.type===categoryType?old.category:null;
        if(previous&&!cats.includes(previous))cats.push(previous);
        const selected=previous||(cats.includes('Other')?'Other':cats[0]||'');
        category.innerHTML=options([...cats.sort((a,b)=>a.localeCompare(b)),['','Add a category…']],selected);
      }
      $('dest').hidden=destination.disabled=!transfer;
      $('cat').hidden=category.disabled=transfer;
      const addCategory=!transfer&&category.value==='';
      $('new-cat').hidden=newCategory.disabled=!addCategory;
      if(!transfer){
        const uses=new Map();
        for(const t of data.transactions)if(t.type===type.value)for(const part of transactionParts(t))uses.set(part.category,(uses.get(part.category)||0)+1);
        const names=Array.from(category.options,o=>o.value).filter(Boolean).sort((a,b)=>(uses.get(b)||0)-(uses.get(a)||0)).slice(0,8);
        $('category-chips').innerHTML=names.map(name=>`<button type="button" data-category="${esc(name)}" aria-pressed="${name===category.value}">${categoryBadge(name,false,type.value==='income')}<span>${esc(name)}</span></button>`).join('');
      }
      newCategory.required=addCategory;
      for(const option of destination.options)option.disabled=option.value===source;
      if(!chosen||destination.selectedOptions[0]?.disabled){
        const free=Array.from(destination.options).filter(o=>!o.disabled);
        destination.value=(free.find(o=>accountCurrency(o.value)===currency)||free[0])?.value||'';
      }
      const target=accountCurrency(destination.value), exchange=transfer&&!!destination.value&&target!==currency;
      const {amount,rate}=editor.elements;
      $('exchange').hidden=rate.disabled=!exchange;
      const received=exchangedAmount(Math.round(Number(amount.value)*100),currency,Number(rate.value));
      $('exchange-result').textContent=exchange&&received>0&&Number.isFinite(received)
        ?`${titleFor(destination.value)} will receive ${money(received,target)}`:'Enter the amount and rate to see what will be received.';
    };
    editor.elements.destination.onchange=()=>{chosen=true;update();};
    editor.elements.amount.oninput=editor.elements.rate.oninput=update;
    editor.elements.account.onchange=update;
    editor.elements.category.onchange=update;
    $('category-chips').onclick=e=>{
      const name=e.target.closest('[data-category]')?.dataset.category;
      if(!name)return;
      editor.elements.category.value=name;update();
      $('category-chips').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
    };
    if(old.destination)editor.elements.destination.value=old.destination;
    for(const choice of type)choice.onchange=update;
    configureReceipt();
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
  if(kind==='accounts'){
    const type=editor.elements.kind, opened=editor.elements.opened;
    const update=()=>{$('opening-date').hidden=type.value!=='Investment';opened.disabled=type.value!=='Investment';opened.required=!opened.disabled;};
    const suggest=()=>{if(!old.id)editor.elements.separate.checked=separateKinds.includes(type.value);};
    type.onchange=()=>{update();suggest();};update();suggest();
  }
  if(kind==='pin'&&pinEnabled){
    const {removePin,pin,confirmPin}=editor.elements;
    removePin.onchange=()=>{pin.disabled=removePin.checked;confirmPin.disabled=removePin.checked;};
  }
  if(kind==='habits'){
    const {time,reminder}=editor.elements;
    const sync=()=>{time.required=reminder.checked;};
    reminder.onchange=sync;sync();
    const days=[...editor.querySelectorAll('input[name="days"]')];
    const presets={daily:()=>true,weekdays:day=>day>=1&&day<=5};
    const buttons=[...editor.querySelectorAll('[data-frequency]')];
    const weekdayChoices=editor.querySelector('.habit-weekdays');
    const setFrequency=key=>{
      weekdayChoices.hidden=key!=='custom';
      for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.frequency===key));
    };
    setFrequency(Object.keys(presets).find(key=>days.every(day=>day.checked===presets[key](Number(day.value))))||'custom');
    for(const button of buttons)button.onclick=()=>{
      const key=button.dataset.frequency;
      if(presets[key])for(const day of days)day.checked=presets[key](Number(day.value));
      setFrequency(key);
    };
  }
  dialog.showModal();
}
function configureReceipt(){
  const draft=editing;
  const preview=$('receipt-preview'), file=$('receipt-photo');
  const showReceipt=()=>{
    preview.innerHTML=draft.receipt?`<img src="${esc(draft.receipt)}" alt="Attached receipt"><button type="button" class="secondary">Remove receipt</button>`:'';
    const remove=preview.querySelector('button');
    if(remove)remove.onclick=()=>{draft.receipt='';file.value='';showReceipt();};
  };
  showReceipt();
  file.onchange=async()=>{
    if(!file.files[0])return;
    const submit=editor.querySelector('[type=submit]');
    submit.disabled=true;
    try{
      const receipt=await receiptPhoto(file.files[0]);
      if(editing!==draft||!dialog.open)return;
      draft.receipt=receipt;
      showReceipt();
    }catch(error){
      if(editing===draft&&dialog.open)$('form-error').textContent=error.message||'This receipt image could not be opened.';
    }finally{if(editing===draft)submit.disabled=false;}
  };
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
async function saveZikrWorkspace(batch){
  const generation=viewGeneration;
  saving=true;
  try{
    for(let attempt=0;attempt<3;attempt++){
      if(generation!==viewGeneration||!data)return;
      const next=structuredClone(data);
      if(next.zikr?.receipts.includes(batch.id))return;
      applyZikrBatch(next,batch);
      try{
        const result=await api('PUT',{revision,data:next});
        if(generation===viewGeneration){revision=result.revision;data=next;}
        return;
      }catch(error){
        if(error.status!==409||attempt===2)throw error;
        const latest=await api();
        if(generation!==viewGeneration)return;
        revision=latest.revision;
        data=latest.data||empty();
      }
    }
  }finally{saving=false;}
}
async function syncReadingWorkspace(local){
  if(saving)throw Error('Another save is in progress. Try again.');
  const generation=viewGeneration;saving=true;
  try{
    for(let attempt=0;attempt<3;attempt++){
      const latest=await api();
      if(generation!==viewGeneration||!data)throw Error('Please unlock or sign in again.');
      revision=latest.revision;data=latest.data||empty();
      const remote=data.readingProgress||{},merged=mergeReadingProgress(local,remote);
      const changed=Object.keys(merged).length!==Object.keys(remote).length||Object.keys(merged).some(key=>JSON.stringify(merged[key])!==JSON.stringify(remote[key]));
      if(!changed)return merged;
      const next={...data,readingProgress:merged};
      try{
        const result=await api('PUT',{revision,data:next});
        if(generation!==viewGeneration)throw Error('Workspace closed during sync.');
        revision=result.revision;data=next;return merged;
      }catch(error){if(error.status!==409||attempt===2)throw error;}
    }
  }finally{saving=false;}
}
async function syncGrammarBookScores(local){
  if(saving)throw Error('Another save is in progress. Try again.');
  const generation=viewGeneration;
  saving=true;
  try{
    for(let attempt=0;attempt<3;attempt++){
      const latest=await api();
      if(generation!==viewGeneration||!data)throw Error('Please unlock or sign in again.');
      revision=latest.revision;data=latest.data||empty();
      const remote=data.grammarBookScores||{};
      const merged=mergeBookScores(local,remote);
      const changed=Object.keys(merged).some(key=>JSON.stringify(merged[key])!==JSON.stringify(remote[key]));
      if(!changed)return merged;
      const next={...data,grammarBookScores:merged};
      try{
        const result=await api('PUT',{revision,data:next});
        if(generation!==viewGeneration)throw Error('Workspace closed during sync.');
        revision=result.revision;data=next;return merged;
      }catch(error){
        if(error.status!==409||attempt===2)throw error;
      }
    }
  }finally{saving=false;}
}
async function saveGrammarMistakeResult(day,key,mark){
  if(saving)throw Error('Another save is in progress. Try again.');
  const generation=viewGeneration;saving=true;
  try{
    for(let attempt=0;attempt<3;attempt++){
      const latest=await api();
      if(generation!==viewGeneration||!data)throw Error('Please unlock or sign in again.');
      revision=latest.revision;data=latest.data||empty();
      const nextState=recordGrammarMistake(data.grammarMistakePractice,day,key,mark,data.grammarBookScores);
      const next={...data,grammarMistakePractice:nextState};
      try{
        const response=await api('PUT',{revision,data:next});
        if(generation!==viewGeneration)throw Error('Workspace closed during sync.');
        revision=response.revision;data=next;return nextState;
      }catch(error){if(error.status!==409||attempt===2)throw error;}
    }
  }finally{saving=false;}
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
  const {kind,old,goal,receipt}=editing;
  const amount=k=>Math.round(Number(v[k])*100);
  try{
    if(kind==='passkey'||kind==='passkeyRemove'){
      const generation=viewGeneration;
      if(kind==='passkey'){
        if(!await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()){
          throw new Error('Set up a screen lock or fingerprint in your device settings first.');
        }
        const options=await api('POST',{id:passkeyId,password:v.password},'passkey-setup-options');
        if(generation!==viewGeneration||!dialog.open)return;
        let credential;
        try{
          credential=await navigator.credentials.create({publicKey:PublicKeyCredential.parseCreationOptionsFromJSON(options)});
        }catch(error){
          throw new Error(deviceVerificationError(error));
        }
        if(generation!==viewGeneration||!dialog.open)return;
        const result=await api('POST',{response:credential.toJSON()},'passkey-setup-verify');
        if(generation!==viewGeneration)return;
        rememberPasskey(result.id);
      }else{
        await api('POST',{id:passkeyId},'passkey-remove');
        if(generation!==viewGeneration)return;
        rememberPasskey();
      }
      editor.reset();dialog.close();render();
      toast(kind==='passkey'?'Fingerprint unlock is ready.':'Passkey removed from Steady Days.');
      return;
    }
    if(kind==='pin'){
      const removePin=form.has('removePin');
      if(!removePin&&v.pin!==v.confirmPin)throw new Error('The PINs do not match.');
      const generation=viewGeneration;
      const result=await api('POST',{password:v.password,pin:v.pin},removePin?'pin-reset':'pin-set');
      if(generation!==viewGeneration)return;
      setUnlock(result.unlock);
      pinEnabled=!removePin;
      rememberPasskey();
      editor.reset();dialog.close();render();
      toast(removePin?'App PIN turned off.':'App PIN saved.');
      return;
    }
    if(kind==='credentials'){
      if(v.password!==v.confirmPassword)throw new Error('The new passwords do not match.');
      await api('POST',{email:v.email,currentPassword:v.currentPassword,password:v.password},'credentials');
      rememberPasskey();editor.reset();dialog.close();emailLogin=true;login();toast('Sign in with your Gmail address and new password.');return;
    }
    if(kind==='offlineChoice'){
      dialog.close();await offline.choose(v.keep==='mine');return;
    }
    if(kind==='offlinePin'){
      await offline.useOldPin(v.pin);editor.reset();dialog.close();return;
    }
    if(kind==='purge'){
      await api('DELETE',{password:v.password});
      dialog.close();login();return;
    }
    if(kind==='nakaiy'){
      const day=nakaiyDate||currentDay;
      const record={id:old.id||crypto.randomUUID(),
        ...clean(v,['title','season','summary',...nakaiyNotes.map(([key])=>key)]),
        start:v.startMonth+'-'+v.startDay,end:v.endMonth+'-'+v.endDay,
        ...Object.fromEntries(nakaiyAverages.map(([key])=>[key,v[key]===''?null:Number(v[key])]))};
      if(!validateNakaiyEntry(record))throw new Error('Enter a name and valid recurring dates. A period can include 29 February between its start and end dates.');
      await modify(next=>{
        const other=nakaiyEntries(next.nakaiy).filter(entry=>entry.id!==record.id);
        const conflict=other.find(entry=>inNakaiy(entry,record.start)||inNakaiy(record,entry.start));
        if(conflict)throw new Error('This date range overlaps '+conflict.title+'.');
        const overrides=[...(next.nakaiy||[]).filter(entry=>entry.id!==record.id),record];
        if(!validNakaiy(overrides))throw new Error('Use a unique name and keep the calendar within 27 entries.');
        next.nakaiy=overrides;
      });
      dialog.close();
      if(!inNakaiy(record,day)&&route()==='nakaiy'){
        nakaiyDate=nakaiyStart(record,day);
        render();
      }
      toast('Nakaiy saved.');
      return;
    }
    const fields={
      goals:()=>({...clean(v,['title','category','due','next','note']),progress:Number(v.progress),archived:form.has('archived')}),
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
      byHeart:()=>{
        const text=v.text.trim();
        if(!text)throw new Error('Write a sentence to practise.');
        return {text,count:text===old.text?old.count:0};
      },
      countdowns:()=>({...clean(v,['title','date']),favorite:form.has('favorite')}),
      accounts:()=>({...clean(v,['title','kind','currency']),opening:amount('opening'),separate:form.has('separate'),archived:form.has('archived'),...(v.kind==='Investment'?{opened:v.opened}:{})}),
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
        if(v.type==='transfer'&&(!v.destination||v.account===v.destination))throw new Error('Choose a different destination account.');
        const total=amount('amount');
        const requestedCategory=(v.category||v.newCategory||'').trim();
        const existingCategory=v.type==='transfer'||v.category?null:moneyCategories(data,v.type)
          .find(category=>moneyCategoryKey(category)===moneyCategoryKey(requestedCategory));
        const category=v.type==='transfer'?'':existingCategory||requestedCategory;
        if(v.type!=='transfer'&&!category)throw new Error('Choose a category or enter a name for the new one.');
        if(old.goal&&accountCurrency(v.account)!==accountCurrency(old.account)){
          throw new Error('This transaction is linked to a savings goal. Choose an account in the original currency.');
        }
        const entry={...old,...clean(v,['type','date','account','note']),amount:total,
          destination:v.type==='transfer'?v.destination:'',category,receipt};
        delete entry.received;delete entry.rate;
        if(v.type==='transfer'&&accountCurrency(v.account)!==accountCurrency(v.destination)){
          entry.rate=Number(v.rate);
          entry.received=exchangedAmount(total,accountCurrency(v.account),entry.rate);
          if(!(entry.received>0))throw new Error('Enter a larger amount or check the exchange rate.');
        }
        if(old.split){
          if(v.type!=='expense')throw new Error('This transaction has a saved split and must remain an expense.');
          const [first,second]=old.split;
          if(category===second.category)throw new Error('Choose a category other than the saved second category ('+second.category+').');
          if(total<2)throw new Error('Enter at least 0.02 to keep both saved categories.');
          const partial=Math.min(total-1,Math.max(1,Math.round(total*(second.amount/(first.amount+second.amount)))));
          entry.split=[{category,amount:total-partial},{category:second.category,amount:partial}];
        }
        return entry;
      }
    };
    const record={id:old.id||crypto.randomUUID(),...fields[kind]()};
    await modify(next=>{
      if(kind==='transactions'&&record.type!=='transfer'&&!v.category
        && !moneyCategories(next,record.type).includes(record.category)){
        setMoneyCategory(next,record.type,record.category,true);
      }
      if(kind==='accounts'&&old.id&&currencyOf(old)!==record.currency&&next.transactions.some(t=>t.account===old.id||t.destination===old.id))throw new Error('Create a new account to use a different currency. This account has transactions.');
      if(kind==='savings'&&old.id&&currencyOf(old)!==record.currency&&next.transactions.some(t=>t.goal===old.id))throw new Error('This goal has linked transactions. Remove the links before changing currency.');
      if(kind==='budgets'&&next.budgets.some(b=>b.id!==record.id&&b.month===record.month&&b.category===record.category&&currencyOf(b)===record.currency))throw new Error('A budget already exists for that category and month.');
      if(kind==='countdowns'||kind==='byHeart')next[kind]??=[];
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
const activityExportName = () => 'transactions-'+(activityRange
  ? activityRange.from+'_to_'+activityRange.to
  : filter.month)+'-'+filter.currency;
function exportCSV(){
  const quote=value=>{let s=String(value??'');if(/^[\s]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
  const rows=[['Date','Type','Account','Destination','Category','Currency','Amount','Note','Received currency','Received amount','Exchange rate (MVR per USD)'],...activityTransactions().map(t=>[t.date,t.type,titleFor(t.account),titleFor(t.destination),t.category,accountCurrency(t.account),(t.amount/100).toFixed(2),t.note,...(t.received===undefined?['','','']:[accountCurrency(t.destination),(t.received/100).toFixed(2),t.rate])])];
  download(activityExportName()+'.csv',rows.map(r=>r.map(quote).join(',')).join('\r\n'),'text/csv;charset=utf-8');
}
main.addEventListener('click',async e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;
  if(!action||!data||saving)return;
  const [cmd,kind,id]=action.split(':');
  try{
    if(cmd==='goal-ideas-hide'){
      try{localStorage.setItem(goalIdeasHidden,'1');}catch{}
      main.querySelector('.goal-ideas')?.remove();
      toast('List hidden on this device.');
      return;
    }
    if(cmd==='goal-idea'){
      const chosen=remainingGoalIdeas().filter(({index})=>kind==='all'||index===Number(kind));
      if(!chosen.length)return;
      await modify(next=>next.goals.push(...chosen.map(({idea:[title,category,due,step]})=>
        ({id:crypto.randomUUID(),title,category,due,next:step,progress:0,archived:false}))));
      toast(chosen.length===1?'Goal added.':chosen.length+' goals added.');
      $('goal-ideas-title')?.focus({preventScroll:true});
      return;
    }
    if(cmd==='countdown-favorite'){
      await modify(next=>{
        const event=next.countdowns.find(event=>event.id===kind);
        if(event)event.favorite=!event.favorite;
      });
      if(route()==='countdowns')main.querySelector(`[data-action="${CSS.escape(action)}"]`)?.focus({preventScroll:true});
    }
    if(cmd==='nakaiy-today'||cmd==='nakaiy-date'||cmd==='nakaiy-select'){
      if(cmd==='nakaiy-select'){
        const entry=nakaiyEntries(data.nakaiy).find(entry=>entry.id===kind);
        if(!entry)return;
        nakaiyDate=nakaiyStart(entry,nakaiyDate||currentDay);
      }else nakaiyDate=cmd==='nakaiy-today'?'':kind;
      render();
      $('nakaiy-date').focus({preventScroll:true});
      $('nakaiy-name').scrollIntoView({block:'nearest'});
    }
    if(cmd==='habit-pick'){
      habitDay=kind===currentDay?'':kind;render();
      main.querySelector(`[data-action="habit-pick:${kind}"]`)?.focus({preventScroll:true});
    }
    if(cmd==='habit-open'){
      habitOpen={id:kind,tab:id,month:currentDay.slice(0,7)};
      history.pushState(null,'',location.href);
      render();window.scrollTo(0,0);
      main.querySelector('.hb-back')?.focus({preventScroll:true});
    }
    if(cmd==='habit-close')history.back();
    if(cmd==='habit-tab'&&habitOpen){habitOpen.tab=kind;render();main.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});}
    if((cmd==='habit-month'||cmd==='habit-year')&&habitOpen){
      const [year,month]=habitOpen.month.split('-').map(Number), step=Number(kind);
      habitOpen.month=cmd==='habit-month'?new Date(Date.UTC(year,month-1+step,1)).toISOString().slice(0,7):`${year+step}-01`;
      if(habitOpen.month>currentDay.slice(0,7)||cmd==='habit-year'&&String(year+step)===currentDay.slice(0,4))habitOpen.month=currentDay.slice(0,7);
      render();main.querySelector(`[data-action="${action}"]`)?.focus({preventScroll:true});
    }
    if(cmd==='habit-view'){
      habitView=kind;
      render();
      if(mobileLayout.matches)window.scrollTo(0,0);
      main.querySelector(`[data-action="habit-view:${kind}"]`)?.focus({preventScroll:true});
    }
    if(cmd==='cigarette-history'){cigaretteHistory=Number(kind);render();}
    if(cmd==='cigarette-date'){cigaretteDay=kind;render();}
    if(cmd==='cigarette'){
      refreshDay();
      const day=cigaretteDay||currentDay;
      await saveCigaretteCount(day,(data.cigarettes?.[day]??0)+1);
    }
    if(cmd==='habit-range'){
      habitRange=kind;render();
      main.querySelector(`[data-action="habit-range:${kind}"]`)?.focus({preventScroll:true});
    }
    if(cmd==='notify')await manageNotifications(kind);
    if(cmd==='money'){
      const more=$('money-more-dialog');
      if(more?.open)more.close();
      selectMoneyView(kind);
    }
    if(cmd==='money-more')$('money-more-dialog').showModal();
    if(cmd==='money-more-close')$('money-more-dialog').close();
    if(cmd==='dashboard-menu')openWorkspaceMenu($('dashboard-menu'));
    if(cmd==='dashboard-open-habits')habitView='today';
    if(cmd==='dashboard-open-english'){
      englishSection='home';
      englishReview=null;
      englishTurn=null;
    }
    if(cmd==='dashboard-alerts'){
      updateDashboardAlerts();
      $('dashboard-alert-dialog').showModal();
    }
    if(cmd==='dashboard-alert-close')$('dashboard-alert-dialog').close();
    if(cmd==='dashboard-budget'&&currencies.includes(kind)){
      $('dashboard-alert-dialog').close();
      filter.currency=kind;
      filter.month=currentDay.slice(0,7);
      filter.account='';
      selectMoneyView('planning');
    }
    if(cmd==='dashboard-habits'){
      $('dashboard-alert-dialog').close();
      habitView='today';
      location.hash='habits';
    }
    if(cmd==='account-history'){
      const previous=accountHistoryId;
      accountHistoryId=kind?decodeURIComponent(kind):'';
      render();
      const target=accountHistoryId?$('account-history-title'):
        main.querySelector(`[data-action="account-history:${CSS.escape(encodeURIComponent(previous))}"]`);
      (target||$('accounts-title')||main)?.focus();
      if(accountHistoryId)window.scrollTo(0,0);
    }
    if(cmd==='english-section'){
      const previous=englishSection;
      openGrammar(kind==='blanks'?'review-start':'home');openBooks();openWords();readingTab='year';
      englishSection=kind;
      byHeartId='';vocabEditId='';vocabCard=null;
      render();
      window.scrollTo(0,0);
      (kind==='home'&&main.querySelector(`.en-row[data-action="english-section:${previous}"]`)||main).focus({preventScroll:true});
    }
    if(cmd==='by-heart'){
      byHeartId=kind?decodeURIComponent(kind):'';
      render();
      window.scrollTo(0,0);
      ($('by-heart-entry')||$('by-heart-title'))?.focus({preventScroll:true});
    }
    if(cmd==='english-choice')checkEnglishAnswer(decodeURIComponent(kind));
    if(cmd==='english-reveal'&&englishTurn?.tries&&!englishTurn.result){
      englishTurn.result='R';
      renderEnglishQuestion(true);
    }
    if(cmd==='english-next')await nextEnglishQuestion();
    if(cmd==='english-review')startEnglishReview();
    if(cmd==='english-end-review'){
      englishReview=null;
      englishTurn=null;
      render();
      $('english-feedback-title')?.focus({preventScroll:true});
    }
    if(cmd==='delete-category'&&Object.hasOwn(moneyCategoryTypes,kind)){
      const name=decodeURIComponent(id);
      if(!confirm(`Delete “${name}” from ${moneyCategoryTypes[kind].toLowerCase()} categories? Past transactions will keep it.`))return;
      await modify(next=>setMoneyCategory(next,kind,name,false));
      $('money-categories-'+kind)?.elements.category.focus();
      toast('Category deleted.');
    }
    if(cmd==='report-activity')openReportActivity();
    if(cmd==='money-range'){flowRange=kind;render();}
    if(cmd==='money-question')showMoneyQuestion(kind);
    if(cmd==='ledger'&&Object.hasOwn(ledgerTabs,kind)){
      ledgerTab=kind;
      if(kind==='monthly')openMonth=filter.month;
      render();
      main.querySelector(`[data-action="ledger:${kind}"]`).focus({preventScroll:true});
    }
    if(cmd==='ledger-day'){
      ledgerDay=kind;filter.month=kind.slice(0,7);
      render();
      main.querySelector(`[data-action="ledger-day:${kind}"]`).focus({preventScroll:true});
      $('mm-chosen').scrollIntoView({block:'nearest',behavior:'smooth'});
    }
    if(cmd==='ledger-week'){
      Object.assign(filter,{type:'',account:'',category:'',month:kind.slice(0,7)});
      activitySearch='';activityFiltersOpen=false;
      activityRange={from:kind,to:id||kind};ledgerTab='daily';
      render();window.scrollTo(0,0);
    }
    if(cmd==='ledger-month'){
      openMonth=openMonth===kind?'':kind;filter.month=kind;activityRange=null;
      render();
      main.querySelector(`[data-action="ledger-month:${kind}"]`).focus({preventScroll:true});
    }
    if(cmd==='ledger-year'){
      filter.month=monthOffset(filter.month,kind==='prev'?-12:12);openMonth='';activityRange=null;
      render();
      main.querySelector(`[data-action="ledger-year:${kind}"]`).focus({preventScroll:true});
    }
    if(cmd==='activity-clear'){
      Object.assign(filter,{type:'',account:'',category:''});
      activitySearch='';activityRange=null;activityFiltersOpen=false;render();
    }
    if(cmd==='activity-filters'||cmd==='activity-search'){
      const search=cmd==='activity-search';
      activityFiltersOpen=search||ledgerTab!=='daily'||!activityFiltersOpen;
      ledgerTab='daily';render();
      (search?$('activity-search'):main.querySelector('[data-action="activity-filters"]')).focus({preventScroll:!search});
    }
    if(cmd==='account-currency'&&currencies.includes(kind)){filter.currency=kind;filter.account='';render();window.scrollTo(0,0);}
    if(cmd==='month-excel')download('money-report-'+filter.month+'-'+filter.currency+'.xlsx',financeReport(data,{from:filter.month+'-01',to:monthEnd(filter.month),label:monthName(filter.month),today:currentDay,name:look.name,only:filter.currency}));
    if(cmd==='investment')open('accounts',undefined,{kind:'Investment'});
    if(cmd==='month'){
      selectReportMonth(monthOffset(filter.month,kind==='prev'?-1:1));
    }
    if(cmd==='activity-month'){
      selectReportMonth(filter.month);
      $('activity-date-summary').focus();
    }
    if(cmd==='report'){reportType=kind;render();}
    if(cmd==='stats-step'){
      const {from}=reportRange();
      const direction=kind==='prev'?-1:1;
      if(reportPeriod==='week')reportAnchor=shift(from,7*direction);
      else reportAnchor=monthOffset(from.slice(0,7),direction*(reportPeriod==='year'?12:1))+'-01';
      render();
      main.querySelector(`[data-action="stats-step:${kind}"]`).focus();
    }
    if(cmd==='category')openReportActivity(decodeURIComponent(kind));
    if(cmd==='edit')open(kind,id&&['accounts','byHeart'].includes(kind)?decodeURIComponent(id):id);
    if(cmd==='deposit')open('deposit',kind);
    if(cmd==='habit'){
      const now=new Date(), today=dateKey(now), day=id||today;
      if(today!==currentDay){refreshDay();return;}
      if(day>today)return;
      const ticked=data.habits.find(h=>h.id===kind)?.logs.includes(day);
      if(day!==today&&ticked&&!confirm(`Remove the tick for ${historyDate.format(new Date(day))}?`))return;
      await modify(next=>{
        const h=next.habits.find(h=>h.id===kind);
        if(!h||!scheduled(h,day)&&!h.logs.includes(day))return;
        h.checkins??={};
        if(h.logs.includes(day)){
          h.logs=h.logs.filter(d=>d!==day);
          delete h.checkins[day];
        }else{
          h.logs=[...h.logs,day].sort();
          // The time is only known for a tick made on the same day.
          if(day===today)h.checkins[day]={at:habitClock(now),due:h.time||''};
        }
      });
      main.querySelector(`[data-action="${CSS.escape(action)}"]`)?.focus({preventScroll:true});
    }
    if(cmd==='pin-lock')lockWorkspace(false,false);
    if(cmd==='excel'){
      const period=excelPeriods().find(({id})=>id===($('report-period')?.value||excelPeriod))||excelPeriods()[0];
      excelPeriod=period.id;
      download('steady-days-money-report-'+(period.id==='all'?currentDay:period.id)+'.xlsx',financeReport(data,{...period,today:currentDay,name:look.name}));
      toast('Your Excel report is ready.');
    }
    if(cmd==='look-open'){lookOpen=true;history.pushState(null,'',location.href);render();window.scrollTo(0,0);main.querySelector('h1')?.focus({preventScroll:true});}
    if(cmd==='transaction-excel'){
      download(activityExportName()+'.xlsx',transactionReport(data,activityTransactions(),activityExportName().replace('transactions-','').replaceAll('_',' ')));
    }
    if(cmd==='csv')exportCSV();
    if(cmd==='json')download('steady-days-backup.json',JSON.stringify(data,null,2),'application/json');
    if(cmd==='logout'&&await endSession())login();
    if(cmd==='offline-setup')lockWorkspace(false,false,'Type your PIN one time to turn on offline use.');
    if(cmd==='offline-sync')offline.refresh(true);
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
  }else if(data&&$('dashboard-alerts')){
    const time=habitClock();
    if(time!==dashboardAlertMinute)updateDashboardAlerts(time);
  }
}
window.addEventListener('hashchange',()=>{
  if(resetLink()){resetPassword(resetLink());return;}
  if(mobileMenu.open)mobileMenu.close();
  if(main.dataset.page==='zikr'&&route()!=='zikr')zikr.pause();
  if(route()!=='english'){byHeartId='';}
  if(route()!=='youtube')openVideos();
  if(route()!=='play')openFun();
  if(route()!=='trading')openTrading();
  lookOpen=false;
  habitOpen=null;
  if(route()!=='money')accountHistoryId='';
  render();
  if(data && mobileLayout.matches){
    window.scrollTo(0,0);
    main.focus({preventScroll:true});
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)zikr.pause();
  else refreshDay();
});
window.addEventListener('online',()=>void zikr.flush());
window.addEventListener('beforeunload',event=>{
  if(!zikr.hasPending())return;
  event.preventDefault();
  event.returnValue='';
});
window.addEventListener('pagehide',event=>{
  zikr.pause();
  if(event.persisted&&pinEnabled)lockWorkspace();
});
setInterval(()=>{zikr.timerTick();refreshDay();},1000);
if('serviceWorker' in navigator)void navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});
load();
