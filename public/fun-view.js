// Fun English: short, funny exercises for a free moment. Eight games in five levels.
import { readWords, splitExample } from './vocabulary.js?v=20261228-words';
export const FUN_LEVELS=['Basic','Easy','Middle','Strong','Advanced'];
const ROUND=8, CLOCK=60;
const games=[
  ['gap','Fill the gap','Choose the missing word','✏️'],
  ['order','Mixed-up words','Put the words in order','🧩'],
  ['joke','Finish the joke','Choose the funny ending','😂'],
  ['fix','Catch the mistake','Tap the wrong word','🔎'],
  ['silly','Sense or silly?','Is it normal or crazy?','🤪'],
  ['odd','Odd one out','Which word is different?','🐙'],
  ['spell','Mixed-up letters','Build the word','🔤'],
  ['story','Story mix','Put a funny story in order','📖']
];
const ranks=[[0,'Sleepy Coconut','🥥'],[150,'Curious Crab','🦀'],[500,'Brave Gecko','🦎'],[1200,'Chatty Parrot','🦜'],[2500,'Clever Octopus','🐙'],[4500,'Fast Dolphin','🐬'],[8000,'Wise Turtle','🐢'],[14000,'Island Legend','🏝️']];
const cheers=['Correct! The crab is clapping.','Yes! Even the coconut is impressed.','Boom! Your English is flexing.','Right! Somebody call the newspaper.','Perfect. The parrot wants your number.','Correct! Your brain just did a push-up.','Yes! Free imaginary ice cream for you.','Nailed it. No hammer needed.'];
const oops=['Oops! The crab saw that.','Not this time. The coconut fell.','Close! Blame the Wi-Fi.','Nope. Even the parrot is quiet.','Almost! Your brain asked for tea.','Wrong, but with great confidence.'];

let bank=null, funRedraw=null, clockTimer=0;
let funView={page:'home',level:0};
export function openFun(){clearInterval(clockTimer);funView={page:'home',level:0};}
const funState=state=>({done:{},xp:0,days:{},best:0,...state});
const plain=text=>text.toLowerCase().replace(/[^a-z0-9’' ]+/g,'').replace(/\s+/g,' ').trim();

export function readFun(text,wordText){
  const items=[];let level=0,kind='',count={};
  for(const line of text.trim().split('\n')){
    if(line.startsWith('## ')){level++;count={};continue;}
    if(line[0]==='='){kind=line.slice(1);continue;}
    const at=count[kind]=(count[kind]??-1)+1, item={game:kind,kind,level,key:level+kind,at}, part=line.split('|');
    if(kind==='gap'||kind==='fix'){
      const [,before,word,after]=/^([^[]*)\[([^\]]+)\](.*)$/.exec(part[0]);Object.assign(item,{before,word,after});
      if(kind==='gap')Object.assign(item,{options:[word,part[1],part[2]],why:part[3]});else Object.assign(item,{right:part[1]==='-'?'':part[1],why:part[2]});
    }
    else if(kind==='order')item.text=line;
    else if(kind==='joke')Object.assign(item,{ask:part[0],end:part[1]});
    else if(kind==='odd'){const words=part[0].split(',');Object.assign(item,{options:words,word:words[3],why:part[1]});}
    else if(kind==='silly')Object.assign(item,{sense:line[0]==='+',text:line.slice(2)});
    else {const cut=line.indexOf(': ');Object.assign(item,{title:line.slice(0,cut),lines:line.slice(cut+2).split(' > ')});}
    items.push(item);
  }
  // The 1,000 words of the Vocabulary Builder give more gaps, sentences and letters. Longer sentences are harder.
  const {list}=readWords(wordText);
  for(const word of list){
    const size=word.example.split(' ').length, level=Math.min(5,Math.max(1,size-3)), cut=splitExample(word.example,word.word), base={level,at:word.id-1,entry:word};
    if(cut)items.push({...base,game:'gap',kind:'wgap',key:'wgap',before:cut[0],word:cut[1],after:cut[2],why:word.word+' = '+word.meaning});
    if(size>=4&&size<=10&&!/[.?!,].+/.test(word.example))items.push({...base,game:'order',kind:'worder',key:'worder',text:word.example});
    if(/^[a-z]{4,10}$/.test(word.word))items.push({...base,level:Math.min(5,Math.max(1,word.word.length-3)),game:'spell',kind:'wspell',key:'wspell',word:word.word,why:word.example});
  }
  return items;
}
const isDone=(state,item)=>state.done[item.key]?.[item.at]==='1';
const shiftDay=(day,by)=>{const date=new Date(day+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+by);return date.toISOString().slice(0,10);};
export function funStats(state,today){
  const s=funState(state);let streak=0,day=s.days[today]?today:shiftDay(today,-1);
  while(s.days[day]){streak++;day=shiftDay(day,-1);}
  const rank=ranks.findLastIndex(([xp])=>s.xp>=xp);
  return {xp:s.xp,today:s.days[today]||0,streak,best:s.best,rank,solved:Object.values(s.done).reduce((n,marks)=>n+marks.split('1').length-1,0)};
}
// Results: {item, right}. Only a right first try is solved and gives points.
export function saveFun(state,results,today,{perfect=false,clock=0}={}){
  const next=structuredClone(funState(state));
  for(const {item,right} of results)if(right){
    const marks=(next.done[item.key]||'').padEnd(item.at+1,'0');
    next.done[item.key]=marks.slice(0,item.at)+'1'+marks.slice(item.at+1);next.xp+=10;
  }
  if(perfect)next.xp+=20;
  if(results.length)next.days[today]=(next.days[today]||0)+results.length;
  next.best=Math.max(next.best,clock);
  return next;
}
const mix=list=>{const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
const pick=list=>list[Math.floor(Math.random()*list.length)];
// Wrong words come from other topics, so only one word fits the meaning.
function gapOptions(item){
  if(item.options)return mix(item.options);
  const size=item.entry.word.length, others=bank.filter(other=>other.kind==='wgap'&&other.entry.topic!==item.entry.topic&&Math.abs(other.entry.word.length-size)<4&&other.entry.meaning!==item.entry.meaning), chosen=new Set([item.word]);
  while(chosen.size<3&&others.length>2)chosen.add(pick(others).word.toLowerCase());
  return mix([...chosen]);
}
function chooseItems(state,level,game,count){
  const pool=bank.filter(item=>item.level===level&&(game==='mix'||(game==='clock'?['gap','silly','odd'].includes(item.game):item.game===game)));
  const fresh=mix(pool.filter(item=>!isDone(state,item))), again=mix(pool.filter(item=>isDone(state,item))), all=[...fresh,...again];
  if(game!=='mix'&&game!=='clock')return all.slice(0,count);
  // A mix takes the games in turn, so no two questions in a row are the same game.
  const kinds=mix(games.map(([id])=>id)).filter(id=>game==='mix'||id==='gap'||id==='silly'||id==='odd'), out=[];
  for(let i=0;out.length<count&&all.length;i++){const at=all.findIndex(item=>item.game===kinds[i%kinds.length]);if(at>=0)out.push(all.splice(at,1)[0]);else if(i>count*8)break;}
  return out;
}

export function mountFun(root,{today,state,save,speak}){
  const el=(tag,text='',cls='')=>{const node=document.createElement(tag);if(text!=='')node.textContent=text;if(cls)node.className=cls;return node;};
  const button=(text,cls,action)=>{const node=el('button',text,cls);node.type='button';node.onclick=action;return node;};
  const card=(...items)=>{const node=el('section','','en-card en-pad');node.append(...items);return node;};
  const bar=(value,max,label)=>{const node=el('progress');node.max=max;node.value=value;node.setAttribute('aria-label',label);return node;};
  const face=(text,cls='fe-face')=>{const node=el('span',text,cls);node.setAttribute('aria-hidden','true');return node;};
  const sound=text=>{const node=button('','en-speak',()=>speak(text));node.setAttribute('aria-label','Listen');node.append(el('span','','icon-e-speak'));return node;};
  const canSpeak='speechSynthesis' in window, s=funState(state), stats=funStats(state,today);
  if(!bank){
    root.append(el('p','Waking up the crab…','muted'));
    Promise.all([import('./fun-english.js?v=20261231-fun'),import('./words.js?v=20261228-words')]).then(([fun,words])=>{bank=readFun(fun.funText,words.wordText);funRedraw?.();},()=>{if(root.isConnected)root.replaceChildren(el('p','The games could not be opened. Check your internet and open this page again.','warning'));});
  }
  // Until a level is chosen, start at the first level that is not almost finished.
  const inLevel=level=>bank.filter(item=>item.level===level), solvedIn=items=>items.filter(item=>isDone(s,item)).length;
  const level=()=>funView.level||=[1,2,3,4,5].find(n=>{const items=inLevel(n);return solvedIn(items)<items.length*.8;})||5;
  const go=next=>{clearInterval(clockTimer);if(canSpeak)speechSynthesis.cancel();funView={...next,level:next.level||funView.level};funRedraw();window.scrollTo(0,0);root.querySelector('[data-focus]')?.focus({preventScroll:true});};
  const start=(game,at=level())=>{
    const items=chooseItems(s,at,game,game==='clock'?70:game==='story'?3:ROUND);
    if(items.length)go({page:'game',level:at,game,queue:items,total:items.length,asked:0,results:[],combo:0,top:0,end:game==='clock'?Date.now()+CLOCK*1000:0});
  };

  function drawHome(){
    const now=level(), [,name,icon]=ranks[stats.rank], next=ranks[stats.rank+1], items=inLevel(now), solved=solvedIn(items);
    const top=el('section','','en-card en-hero'), line=el('div','','fe-hero'), words=el('div');
    words.append(el('h2',name),el('p',next?`${(next[0]-stats.xp).toLocaleString('en')} points to ${next[1]} ${next[2]}`:'You are the top of the island!'));
    line.append(face(icon),words);
    top.append(line,bar(stats.xp-ranks[stats.rank][0],next?next[0]-ranks[stats.rank][0]:1,'Points to the next name'));
    top.append(button('Surprise me','primary',()=>start('mix')),button('60-second challenge'+(stats.best?' · Best '+stats.best:''),'secondary',()=>start('clock')));
    const numbers=el('div','','fe-stats');for(const [value,text] of [[stats.today,'today'],[stats.streak,stats.streak===1?'day in a row':'days in a row'],[stats.solved.toLocaleString('en'),'solved']]){const box=el('div');box.append(el('strong',String(value)),el('span',text));numbers.append(box);}
    root.append(top,numbers);
    const levels=el('div','','fe-levels');levels.setAttribute('role','group');levels.setAttribute('aria-label','Level');
    FUN_LEVELS.forEach((text,i)=>{const node=button(text,'',()=>{funView.level=i+1;funRedraw();document.querySelector(`[data-fun-level="${i+1}"]`)?.focus({preventScroll:true});});node.dataset.funLevel=i+1;node.setAttribute('aria-pressed',String(now===i+1));levels.append(node);});
    const status=el('div','','fe-level');status.append(el('strong',FUN_LEVELS[now-1]),el('span',`${solved} of ${items.length} solved`),bar(solved,items.length,FUN_LEVELS[now-1]+' level solved'));
    root.append(levels,card(status));
    const list=el('section','','en-card');
    for(const [id,title,text,emoji] of games){
      const mine=items.filter(item=>item.game===id), known=solvedIn(mine), row=button('','fe-row',()=>start(id)), copy=el('span');row.dataset.game=id;
      copy.append(el('strong',title),el('small',text));row.append(face(emoji,'fe-icon'),copy,el('span',known===mine.length?'✓':`${known}/${mine.length}`,known===mine.length?'fe-ok':'fe-count'));list.append(row);
    }
    root.append(list);
  }

  const current=()=>funView.queue[0];
  function answer(right,given){
    if(funView.done)return;
    const item=current(), retry=item.again;
    if(!retry)funView.results.push({item,right});
    funView.combo=right?funView.combo+1:0;funView.top=Math.max(funView.top,funView.combo);
    funView.done={right,given,line:pick(right?cheers:oops)};
    funRedraw();
    if(funView.game==='clock'){const mine=funView;setTimeout(()=>{if(funView===mine&&mine.done)advance();},right?550:1700);return;}
    root.querySelector('.fe-next')?.focus({preventScroll:true});root.querySelector('.fe-result')?.scrollIntoView({block:'nearest'});
  }
  function advance(){
    const item=funView.queue.shift();if(!funView.done.right&&funView.game!=='clock')funView.queue.push({...item,again:true,shown:null});
    funView.asked++;funView.done=null;funView.made=[];
    if(funView.queue.length){funRedraw();if(funView.game!=='clock')root.querySelector('[data-focus]')?.focus({preventScroll:true});return;}
    finish();
  }
  function finish(){
    clearInterval(clockTimer);
    const {results,game,level,top}=funView;
    if(!results.length){go({page:'home',level});return;}
    funView={page:'result',results,game,level,top,before:stats.rank};window.scrollTo(0,0);store();
  }
  function store(){
    const mine=funView;if(mine.saving)return;mine.saving=true;mine.error='';
    const good=mine.results.filter(result=>result.right).length, perfect=mine.game!=='clock'&&mine.results.length>=3&&good===mine.results.length;
    save(old=>saveFun(old,mine.results,today,{perfect,clock:mine.game==='clock'?good:0})).then(()=>{mine.saved=true;},error=>{mine.error=error.message;}).finally(()=>{mine.saving=false;funRedraw?.();});
    funRedraw();
  }
  // A list of pieces to tap into the right order: words, letters or story lines.
  function builder(box,item,pieces,{check,joiner=' ',tall=false,ending=''}){
    const order=item.shown||=mix(pieces.map((text,i)=>({text,i}))), made=funView.made||=[], done=funView.done;
    if(!done&&pieces.length>1&&order.every((piece,i)=>piece.text===pieces[i])&&!made.length)order.push(order.shift());
    const target=el('div','',tall?'fe-lines':'fe-made'), rest=el('div','',tall?'fe-lines':'fe-tiles');target.setAttribute('aria-label','Your answer');
    const ready=button('Check','primary',()=>check(made.map(n=>order[n].text).join(joiner)));
    const redraw=()=>{
      ready.hidden=made.length<order.length;
      target.replaceChildren(...made.map((n,at)=>{const node=button((tall?at+1+'. ':'')+order[n].text,'fe-tile',()=>{made.splice(at,1);redraw();});node.disabled=!!done;return node;}));
      if(!made.length)target.append(el('span','Tap the pieces below.','muted'));else if(ending&&made.length===order.length)target.append(el('b',ending));
      rest.replaceChildren(...order.map((piece,n)=>{const node=button(piece.text,'fe-tile',()=>{made.push(n);redraw();if(made.length===order.length)ready.focus({preventScroll:true});});node.disabled=!!done||made.includes(n);if(tall)node.hidden=made.includes(n);return node;}));
    };
    redraw();box.append(target);if(!done)box.append(rest,ready);
  }
  function choices(box,options,isRight,given){
    const list=el('div','','fe-options');
    options.forEach(option=>{const node=button(option,'',()=>answer(isRight(option),option));if(funView.done){node.setAttribute('aria-disabled','true');node.className=isRight(option)?'right':option===given?'wrong':'';}list.append(node);});
    box.append(list);
  }
  function drawGame(){
    const item=current(), done=funView.done, clock=funView.game==='clock', [,title]=games.find(([id])=>id===item.game);
    root.append(button('✕ Stop','fe-back',finish));
    const head=el('div','','fe-head'), left=el('span',clock?'':item.again?'One more try':`${funView.asked+1} of ${funView.total}`);
    head.append(left,el('span',funView.combo>1?`🔥 ${funView.combo} in a row`:clock?`${funView.results.filter(result=>result.right).length} right`:FUN_LEVELS[item.level-1]));
    const time=bar(0,1,clock?'Time left':'Questions done'), box=card(head,time);
    const tick=()=>{if(!clock)return;const rest=Math.max(0,funView.end-Date.now());left.textContent=Math.ceil(rest/1000)+' seconds';time.max=CLOCK*1000;time.value=rest;if(!rest&&funView.page==='game')finish();};
    clearInterval(clockTimer);
    if(clock){tick();if(funView.page!=='game')return;clockTimer=setInterval(()=>{if(!root.isConnected&&!document.getElementById('fun-root')){clearInterval(clockTimer);return;}tick();},250);}
    else{time.max=funView.total;time.value=Math.min(funView.asked,funView.total);}
    const name=el('h3',title);name.tabIndex=-1;name.dataset.focus='';box.append(name);
    const sentence=(before,middle,after)=>{const line=el('p','','fe-sentence');line.append(before,el('b',middle),after);return line;};
    let full='', extra=item.why||'';
    if(item.game==='gap'){
      full=item.before+item.word+item.after;box.append(sentence(item.before,done?item.word:'_____',item.after));
      if(item.entry&&!done)box.append(el('p','Meaning: '+item.entry.meaning,'muted'));
      choices(box,item.shown||=gapOptions(item),option=>option.toLowerCase()===item.word.toLowerCase(),done?.given);
    }else if(item.game==='order'){
      full=item.text;const ending=full.at(-1), words=full.slice(0,-1).split(' ');
      if(item.level>2&&!/^I(’|$)/.test(words[0]))words[0]=words[0][0].toLowerCase()+words[0].slice(1);
      builder(box,item,words,{ending,check:text=>answer(plain(text)===plain(full),text)});
    }else if(item.game==='joke'){
      full=item.ask+' '+item.end;box.append(el('p',item.ask,'fe-sentence'));
      const others=bank.filter(other=>other.game==='joke'&&other.level===item.level&&other!==item&&other.end!==item.end);
      choices(box,item.shown||=mix([item.end,...mix(others).slice(0,2).map(other=>other.end)]),option=>option===item.end,done?.given);
    }else if(item.game==='fix'){
      full=(item.before+item.right+item.after).replace(/ {2,}/g,' ').replace(/ ([.,?!])/g,'$1');
      const words=[...item.before.trim().split(' ').filter(Boolean).map(text=>[text]),[item.word+(/^[^ ]*/.exec(item.after)[0]),true],...item.after.replace(/^[^ ]*/,'').trim().split(' ').filter(Boolean).map(text=>[text])], line=el('div','','fe-tiles');
      words.forEach(([text,wrong],i)=>{const node=button(text,'fe-tile',()=>answer(!!wrong,i));if(done){node.setAttribute('aria-disabled','true');if(wrong)node.classList.add('right');else if(done.given===i)node.classList.add('wrong');}line.append(node);});box.append(line);
      extra=(item.right?`${item.word} → ${item.right}. `:`Remove “${item.word}”. `)+item.why;
    }else if(item.game==='silly'){
      full=item.text;box.append(el('p',item.text,'fe-sentence'));choices(box,['It makes sense','That is silly!'],option=>(option==='It makes sense')===item.sense,done?.given);
    }else if(item.game==='odd'){
      choices(box,item.shown||=mix(item.options),option=>option===item.word,done?.given);
    }else if(item.game==='spell'){
      full=item.word+'. '+item.why;box.append(el('p',item.entry.meaning,'fe-sentence'));builder(box,item,[...item.word],{joiner:'',check:text=>answer(text===item.word,text)});
    }else{
      full=item.lines.join(' ');box.append(el('p',item.title,'fe-sentence'));builder(box,item,item.lines,{tall:true,joiner:' ',check:text=>answer(text===full,text)});
    }
    if(done){
      const result=el('div','','fe-result '+(done.right?'good':'bad'));result.setAttribute('role','status');
      const head=el('div','','fe-said');head.append(face(done.right?'🦀':'🥥','fe-pop'),el('strong',done.line));result.append(head);
      if(!clock||!done.right){
        if(item.game==='story')item.lines.forEach((line,i)=>result.append(el('p',i+1+'. '+line)));
        else if(item.game!=='odd'&&item.game!=='silly'&&(item.game!=='joke'||!done.right))result.append(el('p',item.game==='spell'?item.word:full,'fe-full'));
        if(item.game==='silly')result.append(el('small',item.sense?'This one is normal.':'This cannot happen. We hope.'));
        if(extra)result.append(el('small',extra));
        if(item.game==='order'&&!done.right)result.append(el('small','Another order can sometimes be right too. This is ours.'));
      }
      if(!clock){const pair=el('div','','fe-actions');if(canSpeak&&full)pair.append(sound(full));pair.append(button(funView.queue.length===1&&done.right?'See my score':'Next','primary fe-next',advance));result.append(pair);}
      box.append(result);
    }else if(item.game==='order'&&funView.made?.length===0&&canSpeak&&item.again)box.append(sound(full));
    root.append(box);
  }
  function drawResult(){
    const {results,game,level:at}=funView, good=results.filter(result=>result.right).length, clock=game==='clock', perfect=!clock&&good===results.length, wrong=results.filter(result=>!result.right);
    const title=el('h2',clock?`${good} right in 60 seconds`:perfect?'Perfect! Are you even real?':good>=results.length*.6?'Very good! The crab is proud.':'Good try! The coconut believes in you.');title.tabIndex=-1;title.dataset.focus='';
    const box=card(face(perfect||clock&&good>=10?'🏆':good>=results.length*.6?'🦀':'🥥','fe-face fe-pop'),title,el('strong',clock?String(good):`${good} of ${results.length}`,'fe-score'));box.classList.add('fe-end');
    box.append(el('p',`+${good*10+(perfect&&results.length>=3?20:0)} points`+(funView.top>2?` · ${funView.top} in a row`:'')));
    if(funView.saved&&stats.rank>funView.before)box.append(el('p',`New name: ${ranks[stats.rank][1]} ${ranks[stats.rank][2]}`,'fe-ok'));
    if(clock&&funView.saved&&good&&good===stats.best)box.append(el('p','This is your best score!','fe-ok'));
    box.append(el('p',funView.error?'Not saved: '+funView.error:funView.saved?'Saved ✓':'Saving…',funView.error?'warning':'muted'));
    if(funView.error)box.append(button('Try saving again','primary',store));
    if(funView.saved){
      box.append(button('Play again','primary',()=>start(game,at)));
      if(perfect&&at<5)box.append(button('Try '+FUN_LEVELS[at]+' level','secondary',()=>start(game,at+1)));
      box.append(button('Other games','secondary',()=>go({page:'home',level:at})));
    }
    root.append(box);
    if(wrong.length){
      const list=card(el('h3','Look again'));
      for(const {item} of wrong){const text=item.game==='gap'?item.before+item.word+item.after:item.game==='fix'?(item.before+(item.right||'')+item.after).replace(/ {2,}/g,' '):item.game==='joke'?item.ask+' '+item.end:item.game==='odd'?item.options.join(', '):item.game==='spell'?item.word+' = '+item.entry.meaning:item.game==='story'?item.lines.join(' '):item.text;
        const row=el('div','','fe-again');row.append(el('p',text));if(item.why&&item.game!=='spell')row.append(el('small',item.why));if(item.game==='silly')row.append(el('small',item.sense?'It makes sense.':'It is silly.'));list.append(row);}
      root.append(list);
    }
  }
  funRedraw=()=>{if(!root.isConnected||!bank)return;root.replaceChildren();({home:drawHome,game:drawGame,result:drawResult})[funView.page]();};
  funRedraw();
}
