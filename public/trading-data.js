// Gold trading practice: records, statistics and the conditions before real money.
export const MIN_TRADES=100, MIN_DAYS=90, RECENT=50, LESSON_TOTAL=30;
export const defaultRules={risk:50,trades:2,losses:2};
export const setups=['With the trend, after a pullback','Breakout, then retest','Strong support or resistance','Edge of a range','Other'];
export const moods=['Calm','Excited','Afraid','Angry','Bored','Tired'];
export const breaks=['Moved my stop','Closed too early','Held too long','Size too big','No clear plan','Too many trades','Revenge trade'];
export const checks=[
  'This trade matches my written setup.',
  'I know the exact price where I am wrong. My stop is there.',
  'My loss is small. I worked out the lot size.',
  'No big news is coming in the next hour.',
  'I am calm, and I slept well.',
  'I am not trying to win back a loss.'
];
const record=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const day=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value));
const text=(value,max)=>typeof value==='string'&&value.length<=max;
const price=value=>Number.isSafeInteger(value)&&value>0&&value<=10000000;
const whole=(value,low,high)=>Number.isInteger(value)&&value>=low&&value<=high;
export function validTrading(state){
  if(state===undefined)return true;
  if(!record(state)||!day(state.start)||!record(state.lessons)||!record(state.drills)||!Array.isArray(state.trades)||!Array.isArray(state.urges))return false;
  if(!record(state.rules)||!whole(state.rules.risk,10,100)||!whole(state.rules.trades,1,3)||!whole(state.rules.losses,1,3)||!text(state.promise,300))return false;
  return Object.keys(state.lessons).length<=100&&Object.entries(state.lessons).every(([id,date])=>/^g\d{1,2}$/.test(id)&&day(date))
    &&Object.keys(state.drills).length<=3000&&Object.entries(state.drills).every(([date,right])=>day(date)&&whole(right,0,3))
    &&state.urges.length<=500&&state.urges.every(urge=>record(urge)&&text(urge.id,48)&&day(urge.date)&&whole(urge.mood,0,moods.length-1)&&typeof urge.won==='boolean')
    &&state.trades.length<=400&&new Set(state.trades.map(trade=>trade?.id)).size===state.trades.length&&state.trades.every(trade=>record(trade)&&text(trade.id,48)&&trade.id&&day(trade.date)
      &&['buy','sell'].includes(trade.side)&&[trade.entry,trade.stop,trade.target].every(price)&&goodSide(trade)&&whole(trade.setup,0,setups.length-1)&&whole(trade.mood,0,moods.length-1)&&text(trade.why,200)
      &&(trade.close===undefined||record(trade.close)&&day(trade.close.date)&&trade.close.date>=trade.date&&price(trade.close.exit)&&whole(trade.close.broke,-1,breaks.length-1)&&text(trade.close.learned,200)));
}
export const goodSide=trade=>trade.side==='buy'?trade.stop<trade.entry&&trade.target>trade.entry:trade.stop>trade.entry&&trade.target<trade.entry;
// R is the result divided by the money planned to lose: −1R is one full planned loss.
export const resultR=trade=>(trade.side==='buy'?1:-1)*(trade.close.exit-trade.entry)/Math.abs(trade.entry-trade.stop);
export const planR=trade=>Math.abs(trade.target-trade.entry)/Math.abs(trade.entry-trade.stop);
export const emptyTrading=today=>({start:today,lessons:{},drills:{},trades:[],urges:[],rules:{...defaultRules},promise:''});
export const daysBetween=(from,to)=>Math.round((Date.parse(to)-Date.parse(from))/86400000);

export function tradeStats(trades){
  const closed=trades.filter(trade=>trade.close).sort((a,b)=>a.close.date<b.close.date?-1:a.close.date>b.close.date?1:0);
  const results=closed.map(resultR), sum=list=>list.reduce((total,value)=>total+value,0), average=list=>list.length?sum(list)/list.length:null;
  let total=0,top=0,drop=0;const line=[0];
  for(const value of results){total+=value;top=Math.max(top,total);drop=Math.max(drop,top-total);line.push(total);}
  const clean=closed.map(trade=>trade.close.broke===-1), recent=clean.slice(-RECENT);
  let streak=0;while(streak<clean.length&&clean[clean.length-1-streak])streak++;
  return {closed,count:closed.length,total,drop,line,streak,average:average(results),
    wins:closed.length?Math.round(100*results.filter(value=>value>0).length/closed.length):null,
    discipline:recent.length?Math.round(100*recent.filter(Boolean).length/recent.length):null,
    kept:average(results.filter((_,i)=>clean[i])),broken:average(results.filter((_,i)=>!clean[i]))};
}
export function gates(state,today){
  const stats=tradeStats(state.trades), days=Math.max(0,daysBetween(state.start,today)), lessons=Object.keys(state.lessons).length;
  return [
    ['Finish all lessons',lessons>=LESSON_TOTAL,`${Math.min(lessons,LESSON_TOTAL)} of ${LESSON_TOTAL}`],
    [`Train for ${MIN_DAYS} days`,days>=MIN_DAYS,`${Math.min(days,MIN_DAYS)} of ${MIN_DAYS}`],
    [`Close ${MIN_TRADES} demo trades`,stats.count>=MIN_TRADES,`${Math.min(stats.count,MIN_TRADES)} of ${MIN_TRADES}`],
    [`Keep your rules in 95% of your last ${RECENT} trades`,stats.count>=RECENT&&stats.discipline>=95,stats.discipline===null?'No trades yet':stats.discipline+'%'],
    ['Average result is above zero, after costs',stats.count>=MIN_TRADES&&stats.average>0,stats.average===null?'No trades yet':signed(stats.average)],
    ['Biggest drop is under 10R',stats.count>=MIN_TRADES&&stats.drop<10,stats.count?stats.drop.toFixed(1)+'R':'No trades yet']
  ];
}
export const signed=value=>(value>0?'+':value<0?'−':'')+Math.abs(value).toFixed(2)+'R';
export function dayLock(state,today){
  const made=state.trades.filter(trade=>trade.date===today).length;
  const lost=state.trades.filter(trade=>trade.close?.date===today&&resultR(trade)<0).length;
  if(lost>=state.rules.losses)return `You had ${lost} ${lost===1?'loss':'losses'} today. Your rule says stop. Come back tomorrow.`;
  if(made>=state.rules.trades)return `You made ${made} ${made===1?'trade':'trades'} today. That is your limit. Come back tomorrow.`;
  return '';
}
// XAUUSD: 1 lot is 100 ounces on most brokers, so a $1 move is $100 for 1 lot and $1 for 0.01 lot.
export function lotSize(account,risk,stop){
  const money=account*risk/100, lots=Math.floor(money/(stop*100)*100+1e-9)/100;
  return {money,lots,loss:lots*stop*100,smallest:stop};
}
export function afterLosses(risk,count){const left=100*(1-risk/100)**count;return {left,need:left>0?100*(100/left-1):Infinity};}
