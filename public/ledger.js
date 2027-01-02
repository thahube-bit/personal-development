import { validTrading } from './trading-data.js';
import { validNakaiy } from './nakaiy.js';
import { validZikr } from './zikr.js';

export const dateKey = (date = new Date()) => new Intl.DateTimeFormat('en-CA', {timeZone:'Indian/Maldives', year:'numeric', month:'2-digit', day:'2-digit'}).format(date);
const maldivesClock = new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Maldives',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
export const habitClock = date => maldivesClock.format(date);
export const empty = () => ({goals:[], habits:[], journal:[], accounts:[], transactions:[], budgets:[], savings:[], hidden:false});
export const currencies = ['MVR', 'USD'];
export const currencyOf = record => record?.currency ?? 'MVR';
export function accountMovement(id, transaction){
  const source = transaction.account === id ? (transaction.type === 'income' ? transaction.amount : -transaction.amount) : 0;
  const incomingTransfer = transaction.type === 'transfer' && transaction.destination === id ? receivedAmount(transaction) : 0;
  return source + incomingTransfer;
}
export const accountsBalance = (account, transactions) => transactions.reduce((sum, t) => sum + accountMovement(account.id,t), account.opening);
export const accountKinds=['Cash','Bank','Savings','Investment'];
// Money in a separate account (savings, investment, joint) is not part of everyday cash flow.
export const separateKinds=['Savings','Investment'];
export const isSeparate = account => account.separate??(separateKinds.includes(account.kind)||/\bjoint\b|\binvest|\bsavings?\b/i.test(account.title));
// Net cash flow of a currency is the change in its everyday (not separate) accounts.
export const everydayIds = (accounts,currency) => new Set(accounts.filter(account=>currencyOf(account)===currency&&!isSeparate(account)).map(account=>account.id));
// A transfer between currencies also stores the amount received and the rate (MVR for 1 USD).
export const receivedAmount = transaction => transaction.received??transaction.amount;
export const exchangedAmount = (amount,from,rate) => Math.round(from==='USD'?amount*rate:amount/rate);
export const netFlow = (transaction,ids) => (ids.has(transaction.account)?accountMovement(transaction.account,transaction):0)
  +(transaction.type==='transfer'&&ids.has(transaction.destination)?receivedAmount(transaction):0);
export const totalFlow = (transactions,ids) => transactions.reduce((sum,transaction)=>sum+netFlow(transaction,ids),0);
export const transactionParts = t => t.split?.length?t.split:[{category:t.category,amount:t.amount}];
const defaultMoneyCategories = {
  expense:['Housing','Food','Shopping','Transport','Family','Utilities','Health','Education','Giving','Other'],
  income:['Salary','Other income','Other']
};
export const moneyCategoryKey = name => name.trim().toLowerCase();
export function moneyCategories(workspace,type){
  const settings=workspace.moneyCategorySettings?.[type];
  const historical=workspace.transactions.filter(t=>t.type===type).flatMap(transactionParts).map(part=>part.category);
  const budgetCategories=type==='expense'?workspace.budgets.map(b=>b.category):[];
  const seen=new Set(settings?.removed||[]);
  return [...(settings?.added||[]),...defaultMoneyCategories[type],...historical,...budgetCategories].filter(name=>{
    if(!name||seen.has(moneyCategoryKey(name)))return false;
    seen.add(moneyCategoryKey(name));
    return true;
  });
}

export function setMoneyCategory(workspace,type,name,enabled){
  const key=moneyCategoryKey(name);
  const settings=workspace.moneyCategorySettings??={};
  const previous=settings[type]||{added:[],removed:[]};
  const added=previous.added.filter(category=>moneyCategoryKey(category)!==key);
  const removed=previous.removed.filter(category=>category!==key);
  if(enabled)added.push(name);
  else removed.push(key);
  settings[type]={added,removed};
}
export const monthly = (transactions, month) => {
  const result = { income:0, expense:0, categories:new Map() };
  for (const t of transactions.filter(t => t.date.startsWith(month))) {
    if (t.type === 'transfer') continue;
    result[t.type] += t.amount;
    if(t.type==='expense'){
      for(const part of transactionParts(t))result.categories.set(part.category,(result.categories.get(part.category)||0)+part.amount);
    }
  }
  return result;
};
export const savedFor = (id, transactions) => transactions.reduce((total,t) => total + (t.goal === id ? t.amount * (t.direction === 'withdrawal' ? -1 : 1) : 0), 0);
export function savingsPlan(goal,saved,today) {
  const remaining=Math.max(0,goal.amount-saved);
  if(!remaining)return {status:'reached'};
  if(!goal.due)return {status:'undated'};
  if(goal.due<today)return {status:'overdue',remaining};
  const monthIndex = date => Number(date.slice(0,4))*12+Number(date.slice(5,7));
  const months=monthIndex(goal.due)-monthIndex(today);
  if(!months)return {status:'due',remaining};
  return {status:'monthly',months,amount:Math.ceil(remaining/months)};
}
const label = (v, max = 120) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const optional = (v, max = 500) => typeof v === 'string' && v.length <= max;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const month = v => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const clockTime = t => typeof t==='string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const weekdays = days => Array.isArray(days) && days.length>0 && days.length<=7 && new Set(days).size===days.length && days.every(n=>Number.isInteger(n)&&n>=0&&n<=6);
const validSchedule = h => h.schedules===undefined || (Array.isArray(h.schedules)&&h.schedules.length>0
  && h.schedules[0]?.from===h.start && h.schedules.every((entry,i)=>entry&&date(entry.from)&&weekdays(entry.days)&&(!i||entry.from>h.schedules[i-1].from)));
const money = (v, min = 1) => Number.isSafeInteger(v) && v >= min && v <= 100000000000;
export const validCigaretteCount = count => Number.isSafeInteger(count) && count>=0;
export const validLogDate = date;
export function cigarettePeriod(log, today, days) {
  const rows=Array.from({length:days},(_,i)=>{
    const day=shift(today,-i);
    return {day,count:log?.[day]};
  });
  const recorded=rows.filter(row=>row.count!==undefined);
  return {
    rows, recorded:recorded.length,
    total:recorded.reduce((sum,row)=>sum+row.count,0),
    smokeFree:recorded.filter(row=>row.count===0).length
  };
}
function validCigaretteLog(log){
  return log===undefined || (log!==null&&typeof log==='object'&&!Array.isArray(log)
    && Object.keys(log).length<=5000
    && Object.entries(log).every(([day,count])=>date(day)&&validCigaretteCount(count)));
}
function validTransactionExtras(t){
  if(t.merchant!==undefined&&!optional(t.merchant,120))return false;
  if(t.tags!==undefined&&!optional(t.tags,120))return false;
  if(t.recurring!==undefined&&typeof t.recurring!=='boolean')return false;
  if(t.receipt!==undefined&&(typeof t.receipt!=='string'||t.receipt.length>48000||
    (t.receipt!==''&&!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(t.receipt))))return false;
  if(t.split===undefined)return true;
  return t.type==='expense'&&Array.isArray(t.split)&&t.split.length===2
    && t.split.every(part=>part&&label(part.category)&&money(part.amount))
    && t.split[0].category!==t.split[1].category&&t.split[0].amount+t.split[1].amount===t.amount;
}
function validMoneyCategorySettings(settings){
  if(settings===undefined)return true;
  if(!settings||typeof settings!=='object'||Array.isArray(settings))return false;
  const validList=(list,max)=>Array.isArray(list)&&list.length<=5000
    &&list.every(name=>label(name,max))&&new Set(list.map(moneyCategoryKey)).size===list.length;
  return Object.entries(settings).every(([type,value])=>{
    if(!Object.hasOwn(defaultMoneyCategories,type)||!value||!validList(value.added,120)||!validList(value.removed,240))return false;
    const removed=new Set(value.removed);
    return value.removed.every(name=>name===moneyCategoryKey(name))
      &&value.added.every(name=>!removed.has(moneyCategoryKey(name)));
  });
}
function validEnglishPractice(sessions){
  if(sessions===undefined)return true;
  return Array.isArray(sessions)&&sessions.length<=90&&sessions.every((session,index)=>
    session&&date(session.date)&&typeof session.marks==='string'&&/^[FHR]{1,10}$/.test(session.marks)
    &&(index===sessions.length-1||session.marks.length===10)
    &&(!index||sessions[index-1].date<session.date));
}
function validCopyPractice(practice,maxCopies){
  return practice===undefined||!!(practice&&date(practice.date)
    &&Number.isInteger(practice.count)&&practice.count>=1&&practice.count<=maxCopies);
}
export const countdownDays = (today,target) => (Date.parse(target)-Date.parse(today))/86400000;

function validCountdowns(events){
  if(events===undefined)return true;
  return Array.isArray(events)&&events.length<=5000&&events.every(event=>
    event&&label(event.id,48)&&label(event.title)&&date(event.date)&&typeof event.favorite==='boolean')
    &&new Set(events.map(event=>event.id)).size===events.length;
}

export const byHeartGoal = 10;
export const byHeartMaxLength = 500;

function validByHeart(sentences){
  if(sentences===undefined)return true;
  return Array.isArray(sentences)&&sentences.length<=5000&&sentences.every(sentence=>
    sentence&&label(sentence.id,48)&&label(sentence.text,byHeartMaxLength)
    &&Number.isInteger(sentence.count)&&sentence.count>=0&&sentence.count<=byHeartGoal)
    &&new Set(sentences.map(sentence=>sentence.id)).size===sentences.length;
}

function validYouTubeWatched(days){
  if(days===undefined)return true;
  if(!days||typeof days!=='object'||Array.isArray(days))return false;
  const entries=Object.entries(days);
  return entries.length<=10000&&entries.every(([day,record])=>date(day)
    &&record&&typeof record==='object'&&!Array.isArray(record)
    &&Object.entries(record).every(([key,id])=>['finance','engineering','english'].includes(key)
      &&typeof id==='string'&&/^[a-zA-Z0-9_-]{11}$/.test(id)));
}

function validVideoLog(log){
  if(log===undefined)return true;
  return !!log&&typeof log==='object'&&!Array.isArray(log)&&Object.keys(log).length<=2000
    &&Object.values(log).reduce((sum,entry)=>sum+(entry?.note?.length||0),0)<=80000
    &&Object.entries(log).every(([id,entry])=>/^[a-zA-Z0-9_-]{11}$/.test(id)&&entry&&typeof entry==='object'&&!Array.isArray(entry)
      &&(entry.date===undefined||date(entry.date))&&(entry.note===undefined||label(entry.note,500)));
}

function validEnglishFluency(records){
  if(records===undefined)return true;
  if(!records||typeof records!=='object'||Array.isArray(records))return false;
  return Object.entries(records).every(([day,record])=>/^(?:[1-9]|[1-8][0-9]|90)$/.test(day)
    &&record&&typeof record==='object'&&!Array.isArray(record)
    &&typeof record.spoken==='boolean'&&typeof record.complete==='boolean'
    &&typeof record.writing==='string'&&record.writing.length<=3000
    &&(!record.complete||(record.spoken&&!!record.writing.trim())));
}

function validEnglishGrammar(scores){
  if(scores===undefined)return true;
  return !!scores&&typeof scores==='object'&&!Array.isArray(scores)
    &&Object.entries(scores).every(([unit,score])=>/^(?:[1-9]|[1-8][0-9]|90)$/.test(unit)
      &&Number.isInteger(score)&&score>=0&&score<=3);
}

function validReadingProgress(progress){
  if(progress===undefined)return true;
  if(!progress||typeof progress!=='object'||Array.isArray(progress))return false;
  const entries=Object.entries(progress);
  return entries.length<=30&&entries.every(([id,v])=>/^[a-f0-9]{64}$/.test(id)&&v&&typeof v==='object'&&!Array.isArray(v)
    &&Object.keys(v).every(key=>['total','page','read','updated'].includes(key))
    &&Number.isInteger(v.total)&&v.total>=1&&v.total<=2500&&Number.isInteger(v.page)&&v.page>=1&&v.page<=v.total
    &&typeof v.read==='string'&&v.read.length===v.total&&/^[01]+$/.test(v.read)&&Number.isSafeInteger(v.updated)&&v.updated>=0);
}
function validGrammarMistakePractice(s){
  if(s===undefined)return true;
  const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
  if(!obj(s)||!date(s.day)||!obj(s.attempts)||!obj(s.mastered)||Object.keys(s).some(k=>!['day','attempts','mastered'].includes(k)))return false;
  const attempts=Object.entries(s.attempts),mastered=Object.entries(s.mastered);
  const unit=k=>/^[1-9]\d{0,2}$/.test(k)&&Number(k)<=145;
  return attempts.length<=10&&attempts.every(([k,v])=>{const parts=k.split(':');return parts.length===2&&unit(parts[0])&&/^(0|[1-9]\d{0,2})$/.test(parts[1])&&Number(parts[1])<150&&['R','W'].includes(v);})
    &&mastered.length<=145&&mastered.every(([k,v])=>unit(k)&&typeof v==='string'&&/^[01]{1,150}$/.test(v));
}
function validGrammarBookScores(scores){
  if(scores===undefined)return true;
  if(!scores||typeof scores!=='object'||Array.isArray(scores))return false;
  const entries=Object.entries(scores);
  return entries.length<=145&&entries.every(([key,s])=>{
    const n=Number(key);
    if(!Number.isInteger(n)||n<1||n>145||String(n)!==key||!s||typeof s!=='object'||Array.isArray(s)||!date(s.day)
      ||!Number.isInteger(s.right)||!Number.isInteger(s.wrong)||s.right<0||s.wrong<0||s.right+s.wrong<1||s.right+s.wrong>150)return false;
    if(Object.keys(s).some(k=>!['right','wrong','day','markCodes'].includes(k)))return false;
    return s.markCodes===undefined||(typeof s.markCodes==='string'&&/^[RW]+$/.test(s.markCodes)&&s.markCodes.length===s.right+s.wrong&&[...s.markCodes].filter(c=>c==='R').length===s.right);
  });
}
function validCareerProgress(progress){
  if(progress===undefined)return true;
  if(!progress||typeof progress!=='object'||Array.isArray(progress))return false;
  return Object.entries(progress).every(([track,records])=>{
    if(!['software','chief','ai'].includes(track)||!records||typeof records!=='object'||Array.isArray(records))return false;
    const entries=Object.entries(records);
    return entries.length<=150&&entries.every(([id,record])=>/^[a-z0-9-]{1,48}$/.test(id)
      &&record&&typeof record.complete==='boolean'&&typeof record.notes==='string'&&record.notes.length<=1500
      &&(record.quizPassed===undefined||typeof record.quizPassed==='boolean'));
  });
}

function validCareerDailyProgress(progress){
  if(progress===undefined)return true;
  if(!progress||typeof progress!=='object'||Array.isArray(progress))return false;
  return Object.entries(progress).every(([track,dates])=>
    ['software','chief','ai'].includes(track)&&Array.isArray(dates)&&dates.length<=365&&
    dates.every((day,index)=>date(day)&&(index===0||dates[index-1]<day)));
}

function validSelfDevelopment(progress){
 if(progress===undefined)return true;
 return Array.isArray(progress)&&progress.length<=365&&progress.every((r,i)=>r&&typeof r==='object'&&!Array.isArray(r)&&Object.keys(r).every(k=>k==='date'||k==='reflection')&&date(r.date)&&typeof r.reflection==='string'&&r.reflection.length<=240&&(i===0||progress[i-1].date<r.date));
}

function validYearPlan(done){
 if(done===undefined)return true;
 return !!done&&typeof done==='object'&&!Array.isArray(done)&&Object.entries(done).every(([id,day])=>/^([1-9]|1[0-2])-([1-4]-[1-6]|goal)$/.test(id)&&date(day));
}

function validPlanNotes(notes){
 if(notes===undefined)return true;
 return !!notes&&typeof notes==='object'&&!Array.isArray(notes)&&Object.values(notes).join('').length<=100000
  &&Object.entries(notes).every(([id,text])=>/^([1-9]|1[0-2])-([1-4]-[1-6]|goal)$/.test(id)&&label(text,1000));
}
function validFunEnglish(s){
 if(s===undefined)return true;
 const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v), whole=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
 return obj(s)&&obj(s.done)&&obj(s.days)&&whole(s.xp,100000000)&&whole(s.best,1000)
  &&Object.entries(s.done).every(([key,marks])=>/^([1-5](gap|order|joke|fix|odd|silly|story)|w(gap|order|spell))$/.test(key)&&typeof marks==='string'&&/^[01]{1,1000}$/.test(marks))
  &&Object.keys(s.days).length<=10000&&Object.entries(s.days).every(([day,count])=>date(day)&&whole(count,100000));
}
function validWordCourse(s){
 if(s===undefined)return true;
 const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
 return obj(s)&&typeof s.learned==='string'&&/^[01]{0,1000}$/.test(s.learned)&&obj(s.learning)&&obj(s.today)
  &&Object.entries(s.learning).every(([k,v])=>/^[1-9]\d{0,3}$/.test(k)&&Number(k)<=1000&&obj(v)&&Number.isInteger(v.step)&&v.step>=1&&v.step<=4&&date(v.due))
  &&(s.today.day===''||date(s.today.day))&&Number.isInteger(s.today.count)&&s.today.count>=0&&s.today.count<=1000;
}
function validBookYear(s){
 if(s===undefined)return true;
 const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v), book=k=>/^[1-9]\d{0,2}$/.test(k)&&Number(k)<=365;
 return obj(s)&&obj(s.read)&&obj(s.notes)&&Object.entries(s.read).every(([k,v])=>book(k)&&date(v))
  &&Object.entries(s.notes).every(([k,v])=>book(k)&&typeof v==='string'&&v.length<=300);
}
function validGrammarCourse(s){
 if(s===undefined)return true;
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x), whole=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
 const lesson=k=>/^[1-9]\d?$/.test(k)&&Number(k)<=72;
 return obj(s)&&obj(s.lessons)&&obj(s.review)&&obj(s.stages)&&obj(s.reviewed)&&Array.isArray(s.tests)&&Array.isArray(s.days)&&whole(s.fixed,1e6)
  &&Object.entries(s.lessons).every(([k,v])=>lesson(k)&&obj(v)&&date(v.day)&&whole(v.best,10)&&typeof v.spoke==='boolean')
  &&Object.entries(s.review).every(([k,v])=>/^\d{1,2}-(c[0-5]|f[01]|[bl][0-3])$/.test(k)&&lesson(k.split('-')[0])&&obj(v)&&date(v.due)&&whole(v.step,3))
  &&Object.entries(s.stages).every(([k,v])=>/^([1-9]|1[0-2])$/.test(k)&&obj(v)&&date(v.day)&&whole(v.best,12))
  &&(s.reviewed.day===''||date(s.reviewed.day))&&whole(s.reviewed.count,1e4)
  &&s.days.length<=400&&s.days.every(date)
  &&s.tests.length<=40&&s.tests.every(t=>obj(t)&&date(t.day)&&whole(t.right,24)&&whole(t.start,72)&&t.start>=1);
}

export function vocabularyWordKey(word){
  return String(word||'').normalize('NFKC').trim().replace(/\s+/g,' ').replace(/[’]/g,"'").toLocaleLowerCase('en');
}
export function validVocabularyBuilder(entries){
  if(entries===undefined)return true;
  return Array.isArray(entries)&&entries.length<=1000&&entries.every(e=>e&&typeof e==='object'
    &&Object.keys(e).every(k=>['id','word','meaning','example','learned'].includes(k))
    &&label(e.id,48)&&label(e.word,100)&&typeof e.meaning==='string'&&e.meaning.length<=500
    &&typeof e.example==='string'&&e.example.length<=500&&typeof e.learned==='boolean'
    &&(!e.learned||(e.meaning.trim()&&e.example.trim())))
    &&new Set(entries.map(e=>e.id)).size===entries.length&&new Set(entries.map(e=>vocabularyWordKey(e.word))).size===entries.length;
}
export function changeVocabulary(entries=[],op){
  if(!validVocabularyBuilder(entries))throw Error('The saved vocabulary list is invalid.');
  const list=entries.map(e=>({...e}));
  if(op.type==='add'||op.type==='create'){
    const word=String(op.word||'').trim().replace(/\s+/g,' ');
    if(!label(word,100))throw Error('Enter a word or short phrase (up to 100 characters).');
    const existing=list.find(e=>vocabularyWordKey(e.word)===vocabularyWordKey(word));
    if(existing){if(op.type==='create')throw Error('This word is already in your vocabulary list. Edit the saved word instead.');return {list,id:existing.id};}
    if(list.length>=1000)throw Error('Your vocabulary list contains 1,000 words.');
    const entry={id:op.id,word,meaning:op.type==='create'?String(op.meaning||'').trim():'',example:op.type==='create'?String(op.example||'').trim():'',learned:false};
    list.push(entry);
    if(!validVocabularyBuilder(list))throw Error('Invalid vocabulary entry.');
    return {list,id:entry.id};
  }
  const entry=list.find(e=>e.id===op.id);
  if(op.type==='delete')return {list:list.filter(e=>e.id!==op.id),id:op.id};
  if(!entry)throw Error('This word is no longer available.');
  if(op.type==='edit'){
    const word=String(op.word||'').trim().replace(/\s+/g,' '),meaning=String(op.meaning||'').trim(),example=String(op.example||'').trim();
    if(!label(word,100)||meaning.length>500||example.length>500)throw Error('Enter a word and keep each note under 500 characters.');
    if(list.some(e=>e.id!==entry.id&&vocabularyWordKey(e.word)===vocabularyWordKey(word)))throw Error('This word is already in your vocabulary list.');
    Object.assign(entry,{word,meaning,example,learned:entry.learned&&!!meaning&&!!example});
  }else if(op.type==='learned'){
    if(op.learned&&(!entry.meaning.trim()||!entry.example.trim()))throw Error('Write your own meaning and example before marking this word complete.');
    entry.learned=!!op.learned;
  }else throw Error('Unknown vocabulary action.');
  if(!validVocabularyBuilder(list))throw Error('Invalid vocabulary entry.');
  return {list,id:entry.id};
}

const validExchange = (t,exchange) => exchange
  ? money(t.received) && Number.isFinite(t.rate) && t.rate>0 && t.rate<=1000000
  : t.received===undefined && t.rate===undefined;

export function validate(d) {
  if (!d || typeof d.hidden !== 'boolean' || !validCigaretteLog(d.cigarettes)
    || !validMoneyCategorySettings(d.moneyCategorySettings) || !validEnglishPractice(d.englishPractice) || !validEnglishFluency(d.englishFluency) || !validEnglishGrammar(d.englishGrammar) || !validGrammarBookScores(d.grammarBookScores) || !validGrammarMistakePractice(d.grammarMistakePractice) || !validReadingProgress(d.readingProgress) || !validCareerProgress(d.careerProgress) || !validCareerDailyProgress(d.careerDailyProgress) || !validSelfDevelopment(d.selfDevelopmentProgress) || !validYearPlan(d.yearPlan2027) || !validPlanNotes(d.yearPlanNotes) || !validGrammarCourse(d.grammarCourse) || !validBookYear(d.bookYear) || !validWordCourse(d.wordCourse) || !validFunEnglish(d.funEnglish)
    || !validCopyPractice(d.wisdomPractice,3) || !validCopyPractice(d.sentencePractice,5) || !validCopyPractice(d.vocabularyPractice,2)
    || !validYouTubeWatched(d.youtubeWatched) || !validVideoLog(d.videoLog) || !validByHeart(d.byHeart) || !validVocabularyBuilder(d.vocabularyBuilder) || !validZikr(d.zikr,date) || !validNakaiy(d.nakaiy) || !validCountdowns(d.countdowns) || !validTrading(d.trading)) return false;
  for (const k of Object.keys(empty()).filter(k => k !== 'hidden')) {
    if (!Array.isArray(d[k]) || d[k].length > 5000 || !d[k].every(x => x && label(x.id, 48)) || new Set(d[k].map(x=>x.id)).size !== d[k].length) return false;
  }
  const accounts = new Map(d.accounts.map(a=>[a.id,a]));
  const accountCurrency = id => currencyOf(accounts.get(id));
  const savings = new Map(d.savings.map(a=>[a.id,a]));
  return d.accounts.every(a=>currencies.includes(currencyOf(a)) && label(a.title) && accountKinds.includes(a.kind) && (a.opened===undefined||date(a.opened)) && money(a.opening,-100000000000) && typeof a.archived === 'boolean' && (a.separate===undefined||typeof a.separate==='boolean'))
    && d.transactions.every(t=>['income','expense','transfer'].includes(t.type) && money(t.amount) && date(t.date) && accounts.has(t.account)
      && (t.type==='transfer' ? accounts.has(t.destination) && t.account!==t.destination && validExchange(t,accountCurrency(t.account)!==accountCurrency(t.destination)) : label(t.category) && validExchange(t,false))
      && optional(t.note) && validTransactionExtras(t) && (!t.goal || savings.has(t.goal) && currencyOf(savings.get(t.goal))===accountCurrency(t.account) && ['contribution','withdrawal'].includes(t.direction)))
    && d.budgets.every(b=>currencies.includes(currencyOf(b)) && month(b.month) && label(b.category) && money(b.amount))
    && new Set(d.budgets.map(b=>JSON.stringify([b.month,b.category,currencyOf(b)]))).size===d.budgets.length
    && d.savings.every(s=>currencies.includes(currencyOf(s)) && label(s.title) && money(s.amount) && (!s.due || date(s.due)))
    && d.goals.every(g=>label(g.title) && label(g.category) && optional(g.next) && (g.note===undefined||optional(g.note,2000)) && (!g.due || date(g.due)) && Number.isInteger(g.progress) && g.progress>=0 && g.progress<=100 && typeof g.archived==='boolean')
    && d.journal.every(j=>date(j.date) && label(j.note,10000))
    && d.habits.every(h=>label(h.title) && date(h.start) && weekdays(h.days) && validSchedule(h)
      && (h.time===undefined||h.time===''||clockTime(h.time))
      && (h.reminder===undefined||typeof h.reminder==='boolean'&&(!h.reminder||!!h.time))
      && Array.isArray(h.logs) && h.logs.every(x=>date(x) && scheduled(h,x)) && new Set(h.logs).size===h.logs.length
      && validCheckins(h));
}
function validCheckins(h) {
  if(h.checkins===undefined)return true;
  if(!h.checkins||typeof h.checkins!=='object'||Array.isArray(h.checkins))return false;
  const completed=new Set(h.logs);
  return Object.entries(h.checkins).every(([day,entry])=>completed.has(day)&&entry
    && clockTime(entry.at)&&(entry.due===''||clockTime(entry.due)));
}
export const shift = (day,n) => new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10);
export function scheduled(h,day) {
  if(day<h.start)return false;
  const days=h.schedules?.findLast(entry=>entry.from<=day)?.days||h.days;
  return days.includes(new Date(day).getUTCDay());
}
export function checkinStatus(entry) {
  if(!entry?.due)return 'completed';
  const minutes=time=>Number(time.slice(0,2))*60+Number(time.slice(3,5));
  return minutes(entry.at)<=minutes(entry.due)+60?'on-time':'late';
}
export function habitPeriod(h,today,count,offset=0) {
  const logs=new Set(h.logs);
  const rows=[];
  for(let i=offset;i<offset+count;i++){
    const day=shift(today,-i);
    const completed=logs.has(day);
    if(!scheduled(h,day)&&!completed)continue;
    if(i===0&&!completed)continue;
    const entry=h.checkins?.[day];
    const status=completed?checkinStatus(entry):'missed';
    rows.push({day,status,entry});
  }
  const complete=rows.filter(row=>row.status!=='missed').length;
  const onTime=rows.filter(row=>row.status==='on-time').length;
  const late=rows.filter(row=>row.status==='late').length;
  return {rows,complete,total:rows.length,onTime,late,percent:rows.length?Math.round(100*complete/rows.length):null};
}
export function habitStreak(h,today) {
  const logs = new Set(h.logs);
  let streak=0;
  for(let day=today;day>=h.start;day=shift(day,-1)){
    if(!scheduled(h,day)) continue;
    if(!logs.has(day)){if(day===today) continue; break;}
    streak++;
  }
  return streak;
}
