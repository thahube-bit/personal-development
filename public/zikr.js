const presets = [
  ['astaghfirullah','Astaghfirullah','أَسْتَغْفِرُ اللَّهَ','I seek forgiveness from Allah.',100],
  ['subhanallah','Subhanallah','سُبْحَانَ اللَّهِ','Glory be to Allah.',33],
  ['alhamdulillah','Alhamdulillah','الْحَمْدُ لِلَّهِ','Praise be to Allah.',33],
  ['allahu-akbar','Allahu Akbar','اللَّهُ أَكْبَرُ','Allah is the Greatest.',33],
  ['tahlil','La ilaha illa Allah','لَا إِلَٰهَ إِلَّا اللَّهُ','There is no deity worthy of worship except Allah.',100]
];

export const maxZikrCounters=24;
export const maxZikrCount=1000000;
const maxReceipts=96;
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const integer=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
const text=(value,max)=>typeof value==='string'&&value.length<=max;
const idPattern=/^[a-z0-9-]{1,48}$/;
const validId=value=>typeof value==='string'&&idPattern.test(value)&&!Object.hasOwn(Object.prototype,value);
const validCounter=c=>isRecord(c)&&validId(c.id)&&text(c.title,90)&&c.title.trim()&&text(c.arabic,250)
  &&text(c.meaning,240)&&integer(c.size,1,10000)&&integer(c.goal,1,maxZikrCount)&&typeof c.archived==='boolean';

export function initialZikr(){
  return {
    counters:presets.map(([id,title,arabic,meaning,size])=>({id,title,arabic,meaning,size,goal:100,archived:false})),
    days:{},receipts:[],lastActive:'astaghfirullah',preferences:{sound:false,vibration:false}
  };
}
export function validZikr(value, validDate){
  if(value===undefined)return true;
  if(!isRecord(value)||!Array.isArray(value.counters)||value.counters.length<1||value.counters.length>maxZikrCounters
     ||!value.counters.every(validCounter)||!isRecord(value.days)
     ||!Array.isArray(value.receipts)||value.receipts.length>maxReceipts||!value.receipts.every(validId)
     ||!isRecord(value.preferences)||typeof value.preferences.sound!=='boolean'||typeof value.preferences.vibration!=='boolean')return false;
  const ids=new Set(value.counters.map(c=>c.id));
  return ids.size===value.counters.length&&value.counters.some(c=>!c.archived)
    &&(value.lastActive===undefined||ids.has(value.lastActive))
    &&Object.entries(value.days).every(([id,days])=>ids.has(id)&&isRecord(days)&&Object.entries(days).every(([day,e])=>
      validDate(day)&&isRecord(e)&&integer(e.count,0,maxZikrCount)&&integer(e.seconds,0,86400)
      &&integer(e.offset,0,e.count)&&integer(e.banked,0,e.offset)&&integer(e.size,1,10000)));
}

export function zikrEntry(state,counter,day){
  return state.days[counter.id]?.[day]??{count:0,seconds:0,offset:0,banked:0,size:counter.size};
}
export const zikrRounds=e=>e.banked+Math.floor((e.count-e.offset)/e.size);
export const zikrRoundProgress=e=>(e.count-e.offset)%e.size;

function newRound(entry,size){
  entry.banked=zikrRounds(entry);
  entry.offset=entry.count;
  entry.size=size;
}

export function applyZikrEvent(state,event){
  if(event.type==='select'){
    if(state.counters.some(c=>c.id===event.id&&!c.archived))state.lastActive=event.id;
    return;
  }
  if(event.type==='preferences'){
    state.preferences[event.key]=event.enabled;
    return;
  }
  if(event.type==='counter'){
    const index=state.counters.findIndex(c=>c.id===event.counter.id);
    if(index===-1){
      if(state.counters.length>=maxZikrCounters)throw new Error('You have reached the counter limit.');
      state.counters.push(event.counter);
      return;
    }
    const existing=state.counters[index];
    if(event.counter.archived&&!state.counters.some(c=>c.id!==existing.id&&!c.archived)){
      throw new Error('Keep at least one active counter.');
    }
    const entry=state.days[existing.id]?.[event.day];
    if(entry&&entry.size!==event.counter.size)newRound(entry,event.counter.size);
    state.counters[index]=event.counter;
    return;
  }
  const counter=state.counters.find(c=>c.id===event.id);
  if(!counter)return;
  const entry=zikrEntry(state,counter,event.day);
  if(entry.size!==counter.size)newRound(entry,counter.size);
  if(event.type==='tap'){
    entry.count=Math.min(maxZikrCount,entry.count+1);
    if(!counter.archived)state.lastActive=counter.id;
  }
  if(event.type==='undo'&&entry.count>entry.offset)entry.count--;
  if(event.type==='round')newRound(entry,counter.size);
  if(event.type==='time')entry.seconds=Math.min(86400,entry.seconds+event.seconds);
  if(entry.count||entry.seconds){
    (state.days[counter.id]??={})[event.day]=entry;
  }else{
    delete state.days[counter.id]?.[event.day];
  }
}

export function applyZikrBatch(workspace,batch){
  const state=workspace.zikr??=initialZikr();
  if(state.receipts.includes(batch.id))return;
  for(const event of batch.events)applyZikrEvent(state,event);
  state.receipts.push(batch.id);
  if(state.receipts.length>maxReceipts)state.receipts.shift();
}

const dayMillis=86400000;
export const zikrDayOffset=(day,n)=>new Date(Date.parse(day)+dayMillis*n).toISOString().slice(0,10);
export const zikrMonthOffset=(month,n)=>{
  const first=new Date(month+'-01');
  first.setUTCMonth(first.getUTCMonth()+n);
  return first.toISOString().slice(0,7);
};

export function zikrSummary(state,id,today){
  const entries=state.days[id]??{};
  let day=entries[today]?.count?today:zikrDayOffset(today,-1);
  let streak=0;
  while(entries[day]?.count){
    streak++;
    day=zikrDayOffset(day,-1);
  }
  const lifetime=Object.values(entries).reduce((sum,e)=>sum+e.count,0);
  return {entries,lifetime,streak};
}

export function zikrPeriod(entries,today,range){
  const monthly=range==='year';
  const size=monthly?12:range==='month'?30:7;
  const end=monthly?today.slice(0,7):today;
  const slots=Array.from({length:size},(_,i)=>({
    key:(monthly?zikrMonthOffset:zikrDayOffset)(end,i-size+1),count:0
  }));
  const byKey=new Map(slots.map(slot=>[slot.key,slot]));
  const first=monthly?slots[0].key+'-01':slots[0].key;
  const totals={count:0,seconds:0,rounds:0,activeDays:0};
  for(const [day,entry] of Object.entries(entries)){
    if(day<first||day>today)continue;
    const slot=byKey.get(monthly?day.slice(0,7):day);
    slot.count+=entry.count;
    totals.count+=entry.count;
    totals.seconds+=entry.seconds;
    totals.rounds+=zikrRounds(entry);
    totals.activeDays+=Number(entry.count>0);
  }
  return {...totals,slots,days:Math.round((Date.parse(today)-Date.parse(first))/dayMillis)+1,monthly};
}
