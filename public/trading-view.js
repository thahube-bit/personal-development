import { lessons, levels, drills } from './trading-lessons.js?v=20270102-trading';
import { emptyTrading, setups, moods, breaks, checks, goodSide, planR, resultR, tradeStats, gates, signed, dayLock, lotSize, afterLosses, daysBetween } from './trading-data.js';

const WAIT=10*60000, PER_DAY=2;
let view={page:'today'}, context=null, timer=0, tools={account:'1000',stop:'20',risk:'',streakRisk:'1',streak:'8'};
export function openTrading(){view={page:'today'};clearInterval(timer);}
export const tradingInside=()=>!['today','lessons','practice','rules'].includes(view.page);
const money=value=>'$'+new Intl.NumberFormat('en',{maximumFractionDigits:value<100?2:0}).format(value);
const price=cents=>(cents/100).toFixed(2);
const cents=value=>Math.round(Number(value)*100);
const lessonId=index=>'g'+(index+1);
const seeded=(list,seed)=>{const copy=[...list];let n=seed*9301+49297;for(let i=copy.length-1;i>0;i--){n=(n*9301+49297)%233280;const j=Math.floor(n/233280*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}return copy;};
const icon=name=>`<span class="nav-icon icon-h-${name}" aria-hidden="true"></span>`;

export function mountTrading(root,ctx){
  context={...ctx,root};
  if(root.dataset.ready)return draw();
  root.dataset.ready='1';
  root.addEventListener('click',click);
  root.addEventListener('submit',submit);
  root.addEventListener('input',input);
  draw();
}
const today=()=>context.today;
const state=()=>context.state||emptyTrading(today());
const change=fn=>context.save(old=>{const next=structuredClone(old||emptyTrading(context.today));fn(next);return next;});
function go(next){
  const inside=!['today','lessons','practice','rules'].includes(next.page);
  if(inside&&!tradingInside())history.pushState(null,'',location.href);
  view=next;clearInterval(timer);draw();window.scrollTo(0,0);
  context.root.querySelector('[data-focus]')?.focus({preventScroll:true});
}
export function closeTradingPage(){if(!tradingInside())return false;view={page:view.from||'today'};clearInterval(timer);draw();window.scrollTo(0,0);return true;}
const back=()=>history.back();
const head=(title,sub='')=>`<div class="hb-top canvas-top"><button type="button" class="hb-back" data-do="back" aria-label="Back">${icon('left')}</button><div><h1 tabindex="-1" data-focus>${title}</h1>${sub?`<small>${sub}</small>`:''}</div></div>`;
const facts=list=>`<dl class="hb-facts${list.length===3?' three':''}">${list.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
const doneToday=()=>Object.values(state().lessons).filter(date=>date===today()).length;
const nextIndex=()=>lessons.findIndex((_,index)=>!state().lessons[lessonId(index)]);

function draw(){
  if(!context.root.isConnected)return;
  const pages={today:drawToday,lessons:drawLessons,practice:drawPractice,rules:drawRules,lesson:drawLesson,drill:drawDrill,pause:drawPause,plan:drawPlan,close:drawClose,trade:drawTrade};
  const body=pages[view.page]();
  context.root.innerHTML=tradingInside()?body:`<div class="segmented tr-tabs module-tabs" role="group" aria-label="Gold trading pages">${[['today','Today'],['lessons','Lessons'],['practice','Practice'],['rules','Rules']].map(([id,name])=>`<button type="button" data-do="tab:${id}" aria-pressed="${view.page===id}">${name}</button>`).join('')}</div>${body}`;
  document.documentElement.toggleAttribute('data-trading-inside',tradingInside());
}

function drawToday(){
  const s=state(), list=gates(s,today()), passed=list.filter(item=>item[1]).length, next=nextIndex(), learned=doneToday(), drill=s.drills[today()], lock=dayLock(s,today()), open=s.trades.filter(trade=>!trade.close), made=s.trades.filter(trade=>trade.date===today()).length, won=s.urges.filter(urge=>urge.won).length, all=passed===list.length;
  const row=(act,done,name,note,mark)=>`<button type="button" class="tr-row" data-do="${act}"><span class="tr-mark${done?' done':''}" aria-hidden="true">${done?icon('tick'):mark}</span><span><strong>${name}</strong><small>${note}</small></span><span aria-hidden="true">›</span></button>`;
  return `<section class="tr-lock"><div><span class="tr-state">${all?'Conditions passed':'Real money: not yet'}</span><strong>${passed} of ${list.length}</strong></div>
      <progress max="${list.length}" value="${passed}" aria-label="${passed} of ${list.length} conditions passed"></progress>
      <p>${all?'You passed your own training. This does not promise profit. Most people still lose with real money. Read lesson 28 and 29 before you decide.':'Train on a demo account until all conditions are green. Your money stays safe while you learn.'}</p>
      <details><summary>See my conditions</summary><ul>${list.map(([name,ok,now])=>`<li class="${ok?'ok':''}"><span class="tr-mark${ok?' done':''}" aria-hidden="true">${ok?icon('tick'):''}</span><span>${name}<small>${now}${ok?' · Passed':''}</small></span></li>`).join('')}</ul></details></section>
    <button type="button" class="tr-pause" data-do="pause"><strong>I want to trade real money now</strong><small>Press here first. Wait 10 minutes with me.</small></button>
    <section class="hb-panel tr-list"><h2>Today’s training</h2>
      ${next<0?row('tab:lessons',true,'All lessons finished','Read one again'):row(learned>=PER_DAY?'tab:lessons':'lesson:'+next,learned>0,learned>=PER_DAY?'Lessons finished for today':lessons[next].title,learned>=PER_DAY?'The next lesson opens tomorrow':`Lesson ${next+1} of ${lessons.length} · 3 minutes`,'1')}
      ${row('drill',drill!==undefined,'3 quick decisions',drill===undefined?'What would you do?':`${drill} of 3 right today`,'2')}
      ${row('tab:practice',made>0||open.length>0,open.length?`${open.length} demo ${open.length===1?'trade':'trades'} open`:made?'Demo trade written':'Demo practice',lock||(open.length?'Close it here when it ends':'No setup? No trade is also good work'),'3')}</section>
    ${facts([['Training days',Math.max(0,daysBetween(s.start,today()))+(context.state?1:0)],['Urges beat',won],['Clean trades',tradeStats(s.trades).streak]])}
    <section class="hb-panel tr-truth"><h2>Remember the odds</h2><p>In European checks, <b>74% to 89%</b> of small CFD accounts lost money. In a study in Brazil, <b>97%</b> of people who day traded for more than 300 days lost money.</p>
      <p><a href="https://www.esma.europa.eu/node/84933" target="_blank" rel="noopener noreferrer">ESMA, 2018 ↗</a> <a href="https://ssrn.com/abstract=3423101" target="_blank" rel="noopener noreferrer">Chague and others, 2020 ↗</a></p></section>
    <p class="tr-note">This page teaches. It gives no signals and no financial advice.</p>`;
}

function drawLessons(){
  const s=state(), next=nextIndex(), full=doneToday()>=PER_DAY, count=Object.keys(s.lessons).length;
  return `<section class="hb-panel"><div class="tr-line"><strong>${count} of ${lessons.length} lessons</strong><span>${full?'2 done today':'2 new a day'}</span></div><progress max="${lessons.length}" value="${count}" aria-label="Lessons finished"></progress></section>
    ${levels.map((name,level)=>`<section class="hb-panel tr-list"><h2>${level+1}. ${name}</h2>${lessons.slice(level*5,level*5+5).map((lesson,n)=>{const index=level*5+n, done=s.lessons[lessonId(index)], open=done||index===next&&!full;
      return `<button type="button" class="tr-row" data-do="lesson:${index}" ${open?'':'disabled'}><span class="tr-mark${done?' done':''}" aria-hidden="true">${done?icon('tick'):index+1}</span><span><strong>${lesson.title}</strong><small>${done?'Finished · Read again':index===next?full?'Opens tomorrow':'Your next lesson':'Finish the lesson before it'}</small></span><span aria-hidden="true">${open?'›':''}</span></button>`;}).join('')}</section>`).join('')}`;
}
function question(id,item,seed,given){
  const [ask,right,...rest]=item, why=rest.pop(), options=seeded([right,...rest],seed);
  return `<div class="tr-question"><p>${context.esc(ask)}</p><div class="tr-options">${options.map(option=>`<button type="button" data-do="answer:${id}:${item.indexOf(option)}" class="${given===undefined?'':option===right?'right':item.indexOf(option)===given?'wrong':''}" ${given===undefined?'':'aria-disabled="true"'}>${context.esc(option)}</button>`).join('')}</div>
    ${given===undefined?'':`<p class="tr-why ${given===1?'good':'bad'}" role="status"><b>${given===1?'Right.':'Not this one.'}</b> ${context.esc(why)}</p>`}</div>`;
}
function drawLesson(){
  const {index}=view, lesson=lessons[index], answers=view.answers||={}, done=state().lessons[lessonId(index)], both=[0,1].every(n=>answers[n]!==undefined), good=[0,1].every(n=>answers[n]===1);
  return `${head(lesson.title,`Lesson ${index+1} · ${levels[Math.floor(index/5)]}`)}
    <section class="hb-panel tr-read">${lesson.body.map(text=>`<p>${text}</p>`).join('')}</section>
    <section class="tr-task"><b>Do this</b><p>${lesson.task}</p></section>
    <section class="hb-panel"><h2>Check yourself</h2>${lesson.quiz.map((item,n)=>question(n,item,index*7+n+(view.round||0)*13,answers[n])).join('')}</section>
    ${done?`<button type="button" class="hb-add" data-do="back">Finished. Go back</button>`:!both?'':good?`<button type="button" class="hb-add" data-do="finish">Finish lesson</button>`:`<button type="button" class="hb-add" data-do="again">Try the questions again</button>`}`;
}
function drawDrill(){
  const day=Math.floor(Date.parse(today())/86400000), at=view.at||0, number=(day*3+at)%drills.length, item=drills[number], given=view.given;
  if(at>2)return `${head('3 quick decisions')}<section class="hb-panel tr-end"><strong>${view.right} of 3</strong><p>${view.right===3?'Calm and clear. Do the same when gold is moving.':'Good practice. The mistake was free today.'}</p></section><button type="button" class="hb-add" data-do="back">Done</button>`;
  return `${head('What would you do?',`${at+1} of 3`)}<section class="hb-panel">${question('d',item,day+at,given)}</section>${given===undefined?'':`<button type="button" class="hb-add" data-do="drill-next">${at===2?'See result':'Next'}</button>`}`;
}

const pauseWords=['Breathe slowly. In for 4, out for 6.','Gold will be there tomorrow. And next year.','Is this your setup, or only a feeling?','Think of your biggest loss. How did it start?','Who do you love more than this trade?','Drink a glass of water. Walk a little.','If it is a good trade, it is also good on demo.','Your job pays you every month. Gold does not.'];
function drawPause(){
  if(view.end===undefined)return `${head('Stop for 10 minutes')}<section class="hb-panel"><h2>How do you feel now?</h2><div class="tr-chips">${moods.map((mood,n)=>`<button type="button" data-do="mood:${n}">${mood}</button>`).join('')}</div></section>
    <p class="tr-note">There is no wrong answer. To feel the urge is normal. You only need to wait.</p>`;
  const left=Math.max(0,view.end-Date.now());
  clearInterval(timer);if(left)timer=setInterval(tick,1000);
  return `${head('Stop for 10 minutes')}<section class="hb-panel tr-clock"><strong id="tr-clock" role="timer">${clock(left)}</strong><p id="tr-word">${pauseWords[Math.floor(left/75000)%pauseWords.length]}</p></section>
    ${view.mood===0?'':`<section class="tr-task"><b>You said: ${moods[view.mood]}</b><p>${view.mood===3?'Anger wants the money back now. This is how the big losses start.':view.mood===1?'Excited people use a bigger size. Your rules say no trade with a strong feeling.':view.mood===2?'Fear of missing out is still fear. A missed trade costs nothing.':view.mood===4?'Boredom is not a setup. Open Fun English for 10 minutes.':'Tired people break rules. Sleep is the best trade tonight.'}</p></section>`}
    <button type="button" class="hb-add" data-do="urge:1">I will not trade. I won</button>
    <button type="button" class="tr-quiet" data-do="urge:0" id="tr-traded" ${left?'hidden':''}>I traded with real money</button>
    <p class="tr-note">If you cannot stop even when you want to, it can be like a gambling problem. You are not alone. Talk to someone you trust and to a doctor or counsellor. You can also ask your broker to close your account.</p>`;
}
const clock=left=>`${Math.floor(Math.ceil(left/1000)/60)}:${String(Math.ceil(left/1000)%60).padStart(2,'0')}`;
function tick(){
  const node=document.getElementById('tr-clock');if(!node||view.page!=='pause'){clearInterval(timer);return;}
  const left=Math.max(0,view.end-Date.now());node.textContent=clock(left);document.getElementById('tr-word').textContent=left?pauseWords[Math.floor(left/75000)%pauseWords.length]:'10 minutes are finished. Is the feeling smaller now?';
  if(!left){clearInterval(timer);document.getElementById('tr-traded').hidden=false;}
}

function curve(line){
  if(line.length<3)return '';
  const low=Math.min(...line), high=Math.max(...line), span=high-low||1, x=i=>(i/(line.length-1)*100).toFixed(2), y=value=>(37-34*(value-low)/span).toFixed(2);
  return `<svg class="tr-curve" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="Total result after each trade, now ${signed(line.at(-1))}"><line x1="0" x2="100" y1="${y(0)}" y2="${y(0)}"/><polyline points="${line.map((value,i)=>x(i)+','+y(value)).join(' ')}"/></svg>`;
}
function drawPractice(){
  const s=state(), stats=tradeStats(s.trades), lock=dayLock(s,today()), open=s.trades.filter(trade=>!trade.close), {esc,format}=context;
  const line=trade=>`<button type="button" class="tr-row" data-do="${trade.close?'trade':'close'}:${esc(trade.id)}"><span class="tr-side ${trade.side}">${trade.side==='buy'?'Buy':'Sell'}</span><span><strong>${price(trade.entry)}</strong><small>${format(trade.date)}${trade.close?trade.close.broke===-1?' · Rules kept':' · '+breaks[trade.close.broke]:' · Stop '+price(trade.stop)}</small></span><b class="${trade.close?resultR(trade)>0?'plus':'minus':''}">${trade.close?signed(resultR(trade)):'Close ›'}</b></button>`;
  const few=stats.count<30;
  return `${lock?`<section class="tr-task"><b>Practice is closed for today</b><p>${lock}</p></section>`:`<button type="button" class="hb-add" data-do="plan">${icon('plus')}Plan a demo trade</button>`}
    ${open.length?`<section class="hb-panel tr-list"><h2>Open now</h2>${open.map(line).join('')}</section>`:''}
    ${stats.count?`<section class="hb-panel"><div class="tr-line"><h2>My result</h2><span>${stats.count} ${stats.count===1?'trade':'trades'}</span></div>${curve(stats.line)}
      <p class="tr-help">${few?`Only ${stats.count} ${stats.count===1?'trade':'trades'}. It is too early to judge. Look only at your rules.`:stats.average>0?'The average is above zero so far. Keep everything the same.':'The average is not above zero. On demo, this lesson is free.'} 1R is the money you planned to lose.</p></section>
      ${facts([['Rules kept',stats.discipline+'%'],['Average trade',signed(stats.average)],['Winning trades',stats.wins+'%'],['Biggest drop',stats.drop.toFixed(1)+'R']])}
      ${stats.kept!==null&&stats.broken!==null?`<section class="hb-panel"><h2>What breaking rules costs</h2>${facts([['Rules kept',signed(stats.kept)],['Rules broken',signed(stats.broken)]])}<p class="tr-help">This is the average result of each trade.</p></section>`:''}
      <section class="hb-panel tr-list"><h2>Finished trades</h2>${stats.closed.slice().reverse().slice(0,view.more||15).map(line).join('')}${stats.count>(view.more||15)?'<button type="button" class="tr-quiet" data-do="more">Show more</button>':''}</section>`
      :`<section class="hb-panel tr-read"><h2>How it works</h2><p>1. Open a <b>demo</b> account on your trading app. It uses practice money.</p><p>2. Before each demo trade, write the plan here. All 6 checks must be true.</p><p>3. When the trade ends, write the price and if you kept your rules.</p><p>After 100 trades, the numbers will tell you the truth.</p></section>`}`;
}
const choice=(name,label,list,selected)=>`<label>${label}<select name="${name}" required><option value="">Choose</option>${list.map((text,n)=>`<option value="${n}" ${String(n)===String(selected)?'selected':''}>${text}</option>`).join('')}</select></label>`;
const number=(name,label,value='')=>`<label>${label}<input name="${name}" type="number" inputmode="decimal" step="0.01" min="0.01" max="100000" required value="${value}"></label>`;
function drawPlan(){
  const lock=dayLock(state(),today());
  if(lock)return `${head('Plan a demo trade')}<section class="tr-task"><b>Closed for today</b><p>${lock}</p></section>`;
  const promise=state().promise;
  return `${head('Plan a demo trade','Write it before you enter')}${promise?`<section class="tr-task"><b>My promise</b><p>${context.esc(promise)}</p></section>`:''}
    <form id="tr-plan" class="hb-panel tr-form">
      <fieldset class="tr-two"><legend>Direction</legend><label class="tr-pick"><input type="radio" name="side" value="buy" required> Buy</label><label class="tr-pick"><input type="radio" name="side" value="sell"> Sell</label></fieldset>
      ${number('entry','Entry price')}${number('stop','Stop loss price')}${number('target','Target price')}
      <p class="tr-help" id="tr-preview" aria-live="polite">Write the prices to see your plan.</p>
      ${choice('setup','My setup',setups)}<label>Why this trade?<textarea name="why" rows="2" maxlength="200" required placeholder="One short sentence"></textarea></label>
      ${choice('mood','How do I feel?',moods)}
      <fieldset class="tr-checks"><legend>All must be true</legend>${checks.map((text,n)=>`<label><input type="checkbox" name="check${n}" required> ${text}</label>`).join('')}</fieldset>
      <p class="tr-error" role="alert"></p><button class="hb-add">Save my plan</button></form>
    <p class="tr-note">If one check is not true, the answer is no trade. That is a win too.</p>`;
}
const found=()=>state().trades.find(trade=>trade.id===view.id);
const planFacts=trade=>facts([['Entry',price(trade.entry)],['Stop',price(trade.stop)],['Target',price(trade.target)]]);
function drawClose(){
  const trade=found();if(!trade)return head('Trade not found');
  return `${head('Close demo trade',`${trade.side==='buy'?'Buy':'Sell'} · ${context.format(trade.date)}`)}${planFacts(trade)}
    <form id="tr-close" class="hb-panel tr-form">${number('exit','Price where it closed')}<p class="tr-help" id="tr-preview" aria-live="polite">Use the real price from your demo account.</p>
      <label>Did I keep my rules?<select name="broke" required><option value="">Choose</option><option value="-1">Yes, all of them</option>${breaks.map((text,n)=>`<option value="${n}">No: ${text.toLowerCase()}</option>`).join('')}</select></label>
      <label>What did I learn?<textarea name="learned" rows="2" maxlength="200" placeholder="One short sentence"></textarea></label>
      <p class="tr-error" role="alert"></p><button class="hb-add">Save result</button></form>
    <button type="button" class="tr-quiet" data-do="remove">Delete this trade</button>`;
}
function drawTrade(){
  const trade=found();if(!trade)return head('Trade not found');const {esc,format}=context, r=resultR(trade);
  return `${head(`${trade.side==='buy'?'Buy':'Sell'} ${price(trade.entry)}`,format(trade.date))}<section class="hb-panel tr-end"><strong class="${r>0?'plus':'minus'}">${signed(r)}</strong><p>${trade.close.broke===-1?r>0?'Rules kept. Good trade.':'Rules kept. A loss with rules is a good trade.':r>0?'You won, but a rule was broken. This is a dangerous win.':'A rule was broken: '+breaks[trade.close.broke].toLowerCase()+'.'}</p></section>
    ${planFacts(trade)}<section class="hb-panel tr-read"><p><b>Closed at</b> ${price(trade.close.exit)}, ${format(trade.close.date)}</p><p><b>Setup</b> ${setups[trade.setup]}</p><p><b>Why</b> ${esc(trade.why)}</p><p><b>Feeling</b> ${moods[trade.mood]}</p>${trade.close.learned?`<p><b>Learned</b> ${esc(trade.close.learned)}</p>`:''}</section>
    <button type="button" class="tr-quiet" data-do="remove">Delete this trade</button>`;
}

function drawRules(){
  const s=state(), rules=s.rules, traded=s.trades.some(trade=>trade.date===today()), pick=(name,label,list)=>`<label>${label}<select name="${name}" ${traded?'disabled':''}>${list.map(([value,text])=>`<option value="${value}" ${rules[name]===value?'selected':''}>${text}</option>`).join('')}</select></label>`;
  tools.risk||=String(rules.risk/100);
  return `<form id="tr-rules" class="hb-panel tr-form"><h2>My limits</h2>${pick('risk','Loss for one trade',[[25,'0.25% of the account'],[50,'0.5% of the account'],[100,'1% of the account']])}${pick('trades','Trades in one day',[[1,'1 trade'],[2,'2 trades'],[3,'3 trades']])}${pick('losses','Stop the day after',[[1,'1 loss'],[2,'2 losses'],[3,'3 losses']])}
      <label>My promise<textarea name="promise" rows="3" maxlength="300" placeholder="For example: I trade only my one setup. I never move my stop. I never use my salary.">${context.esc(s.promise)}</textarea></label>
      ${traded?'<p class="tr-help">You traded today, so limits are locked until tomorrow. You can still change your promise.</p>':''}<p class="tr-error" role="alert"></p><button class="hb-add">Save my rules</button></form>
    <section class="hb-panel tr-form" id="tr-size"><h2>Lot size for gold</h2>${number('account','Account in US dollars',tools.account)}${number('risk','Loss for one trade, in %',tools.risk)}${number('stop','Stop distance, in dollars of gold price',tools.stop)}<div class="tr-answer" aria-live="polite">${sizeText()}</div></section>
    <section class="hb-panel tr-form" id="tr-streak"><h2>Losing streak</h2>${number('streakRisk','Loss for one trade, in %',tools.streakRisk)}<label>Losses in a row<input name="streak" type="number" inputmode="numeric" min="1" max="30" step="1" value="${tools.streak}"></label><div class="tr-answer" aria-live="polite">${streakText()}</div></section>
    <section class="hb-panel"><h2>10 rules that do not change</h2><ol class="tr-ten">${['No plan, no trade.','One setup only.','Stop loss in place from the first second.','I never move my stop further away.','I never add to a losing trade.','I stop at my daily limit, winning or losing.','No trade near big news.','No trade when I am angry, tired or bored.','I write every trade on the same day.','I never use salary, savings or borrowed money.'].map(text=>`<li>${text}</li>`).join('')}</ol></section>`;
}
function sizeText(){
  const account=Number(tools.account), risk=Number(tools.risk), stop=Number(tools.stop);
  if(!(account>0&&risk>0&&stop>0))return 'Write all three numbers.';
  if(risk>5)return '<strong>Too much risk</strong><span>A few losses would finish the account. Use 1% or less.</span>';
  const size=lotSize(account,risk,stop);
  if(size.lots<.01)return `<strong>No trade</strong><span>You can lose ${money(size.money)}. The smallest size, 0.01 lot, would lose ${money(size.smallest)}. This trade is too big for the account.</span>`;
  return `<strong>${size.lots.toFixed(2)} lot</strong><span>You can lose ${money(size.money)}. This size loses about ${money(size.loss)} at the stop, plus the spread. Based on 1 lot = 100 ounces. Check your broker.</span>`;
}
function streakText(){
  const risk=Number(tools.streakRisk), count=Number(tools.streak);
  if(!(risk>0&&risk<100&&count>=1&&count<=30))return 'Write both numbers.';
  const {left,need}=afterLosses(risk,Math.round(count)), fine=value=>value<10?value.toFixed(1):value>99999?'more than 99,999':new Intl.NumberFormat('en',{maximumFractionDigits:0}).format(value);
  return `<strong>${fine(100-left)}% is gone</strong><span>$1,000 becomes ${money(Math.round(left*10))}. You then need a ${fine(need)}% gain to come back.</span>`;
}

async function work(button,fn){
  if(button?.dataset.busy)return;if(button)button.dataset.busy='1';
  try{await fn();}catch(error){const box=context.root.querySelector('.tr-error');if(box)box.textContent=error.message;else context.toast(error.message);}
  finally{if(button)delete button.dataset.busy;}
}
// Leave an inner page first, so the phone's back button stays correct.
function leave(from){view.from=from;back();}
async function click(event){
  const node=event.target.closest('[data-do]');if(!node||node.disabled||node.getAttribute('aria-disabled')==='true')return;
  const [act,a,b]=node.dataset.do.split(':');
  if(act==='back')back();
  else if(act==='tab')go({page:a});
  else if(act==='lesson')go({page:'lesson',index:Number(a),from:view.page});
  else if(act==='drill')go({page:'drill',at:0,right:0,from:view.page});
  else if(act==='pause')go({page:'pause',from:'today'});
  else if(act==='plan')go({page:'plan',from:'practice'});
  else if(act==='close'||act==='trade')go({page:act,id:a,from:'practice'});
  else if(act==='more'){view.more=(view.more||15)+30;draw();}
  else if(act==='again'){view.answers={};view.round=(view.round||0)+1;draw();context.root.querySelector('.tr-question')?.scrollIntoView({block:'center'});}
  else if(act==='mood'){view.mood=Number(a);view.end=Date.now()+WAIT;draw();context.root.querySelector('[data-focus]')?.focus({preventScroll:true});}
  else if(act==='answer'){
    if(a==='d'){view.given=Number(b);if(view.given===1)view.right++;}else view.answers[a]=Number(b);
    const y=window.scrollY;draw();window.scrollTo(0,y);
    (context.root.querySelector(a==='d'?'[data-do="drill-next"]':'[data-do="finish"],[data-do="again"]')||context.root.querySelector('.tr-why'))?.scrollIntoView({block:'nearest'});
  }
  else if(act==='drill-next')await work(node,async()=>{
    if(view.at===2&&state().drills[today()]===undefined){const right=view.right, page=view;await change(next=>{next.drills[context.today]=right;});if(view!==page)return;}
    view.at++;delete view.given;draw();context.root.querySelector('[data-focus]')?.focus({preventScroll:true});
  });
  else if(act==='finish')await work(node,async()=>{const id=lessonId(view.index);await change(next=>{next.lessons[id]||=context.today;});context.toast('Lesson finished. Now do the small task.');leave(view.from||'lessons');});
  else if(act==='urge')await work(node,async()=>{
    const won=a==='1', mood=view.mood;await change(next=>{next.urges=[...next.urges,{id:crypto.randomUUID(),date:context.today,mood,won}].slice(-500);});
    context.toast(won?'You won this one. Your money is safe.':'Thank you for being honest. Close the trade app now and read “Revenge trading” again.');leave('today');
  });
  else if(act==='remove'&&confirm('Delete this trade? Your journal is honest only when you keep the bad ones too.'))await work(node,async()=>{const id=view.id;await change(next=>{next.trades=next.trades.filter(trade=>trade.id!==id);});leave('practice');});
}
function input(event){
  const form=event.target.form, name=event.target.name;
  if(event.target.closest('#tr-size')){tools[name]=event.target.value;context.root.querySelector('#tr-size .tr-answer').innerHTML=sizeText();}
  else if(event.target.closest('#tr-streak')){tools[name]=event.target.value;context.root.querySelector('#tr-streak .tr-answer').innerHTML=streakText();}
  else if(form?.id==='tr-plan'){
    const trade=readPlan(form), box=context.root.querySelector('#tr-preview');
    if(!trade.side||!trade.entry||!trade.stop||!trade.target)return;
    const far=Math.abs(trade.entry-trade.stop)/100;
    box.textContent=!goodSide(trade)?trade.side==='buy'?'For a buy, the stop is below the entry and the target is above.':'For a sell, the stop is above the entry and the target is below.'
      :`Stop is $${far.toFixed(2)} away: about ${money(far)} loss with 0.01 lot. Target is ${planR(trade).toFixed(1)}R.${planR(trade)<1?' The target is smaller than the risk.':''}`;
  }else if(form?.id==='tr-close'&&name==='exit'&&Number(event.target.value)>0){
    context.root.querySelector('#tr-preview').textContent='Result: '+signed(resultR({...found(),close:{exit:cents(event.target.value)}}));
  }
}
const readPlan=form=>({side:form.elements.side.value,entry:cents(form.elements.entry.value),stop:cents(form.elements.stop.value),target:cents(form.elements.target.value)});
async function submit(event){
  event.preventDefault();
  const form=event.target, box=form.querySelector('.tr-error'), fields=form.elements;if(box)box.textContent='';
  await work(form.querySelector('.hb-add'),async()=>{
    if(form.id==='tr-plan'){
      const trade=readPlan(form);if(!goodSide(trade))throw Error(trade.side==='buy'?'For a buy, the stop must be below the entry and the target above it.':'For a sell, the stop must be above the entry and the target below it.');
      if(!fields.why.value.trim())throw Error('Write one short reason.');
      const lock=dayLock(state(),today());if(lock)throw Error(lock);
      if(state().trades.length>=400)throw Error('You have 400 trades here. Delete some old ones first.');
      const made={id:crypto.randomUUID(),date:context.today,...trade,setup:Number(fields.setup.value),mood:Number(fields.mood.value),why:fields.why.value.trim()};
      await change(next=>{next.trades.push(made);});context.toast('Plan saved. Now leave the stop alone.');leave('practice');
    }else if(form.id==='tr-close'){
      const id=view.id, close={date:context.today,exit:cents(fields.exit.value),broke:Number(fields.broke.value),learned:fields.learned.value.trim()};
      await change(next=>{const trade=next.trades.find(item=>item.id===id);if(trade)trade.close=close;});
      context.toast(close.broke===-1?'Saved. Rules kept: that is the real win.':'Saved. Honest writing makes you better.');leave('practice');
    }else if(form.id==='tr-rules'){
      const traded=fields.risk.disabled, rules={risk:Number(fields.risk.value),trades:Number(fields.trades.value),losses:Number(fields.losses.value)}, promise=fields.promise.value.trim();
      await change(next=>{if(!traded)next.rules=rules;next.promise=promise;});tools.risk=String(state().rules.risk/100);context.toast('Your rules are saved.');draw();
    }
  });
}
