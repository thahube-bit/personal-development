const minute=60000;
const maxRows=10000;
const decimal=/^-?(?:\d+(?:\.\d+)?|\.\d+)$/;
const iso=/^(\d{4}-\d{2}-\d{2})T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

function candleTime(value){
  if(/^\d{10}$/.test(value))return Number(value)*1000;
  if(/^\d{13}$/.test(value))return Number(value);
  const match=value.match(iso);
  if(!match)return NaN;
  const date=Date.parse(match[1]);
  if(!Number.isFinite(date)||new Date(date).toISOString().slice(0,10)!==match[1])return NaN;
  return Date.parse(value);
}

function parts(line){
  return line.split(',').map(value=>value.trim().replace(/^"([^"]*)"$/,'$1'));
}

export function parseCandles(csv){
  const lines=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(line=>line.trim());
  const header=parts(lines.shift()||'').map(value=>value.toLowerCase());
  const fields=['timestamp','open','high','low','close'];
  if(header[0]==='time')header[0]='timestamp';
  const positions=fields.map(name=>header.indexOf(name));
  if(positions.some(index=>index<0)||new Set(header).size!==header.length){
    throw Error('Use a CSV header with timestamp, open, high, low and close.');
  }
  if(lines.length<2||lines.length>maxRows)throw Error('Include between 2 and 10,000 candle rows.');
  const candles=lines.map((line,index)=>{
    const row=parts(line);
    const [stamp,...prices]=positions.map(position=>row[position]||'');
    const time=candleTime(stamp);
    if(!Number.isSafeInteger(time)||time%minute!==0){
      throw Error(`Data row ${index+1} needs a timestamp on a whole minute with a timezone or a Unix timestamp.`);
    }
    const [open,high,low,close]=prices.map(Number);
    if(row.length!==header.length||!prices.every(price=>decimal.test(price)&&Number.isFinite(Number(price)))
      ||low>Math.min(open,close)||high<Math.max(open,close)){
      throw Error(`Data row ${index+1} has invalid open, high, low or close prices.`);
    }
    return {time,open,high,low,close};
  });
  candles.sort((a,b)=>a.time-b.time);
  for(let index=1;index<candles.length;index++){
    if(candles[index].time===candles[index-1].time)throw Error('Remove duplicate candle timestamps.');
  }
  return candles;
}

export function sampleCandles(){
  let open=100;
  const start=Date.UTC(2026,0,1,4);
  return Array.from({length:120},(_,index)=>{
    const delta=[3,1,2,-2,1,-3,-1,-2,0,1,2,-1][index%12];
    const close=Math.round((open+delta/10)*100)/100;
    const candle={time:start+index*minute,open,close,high:Math.max(open,close)+.1,low:Math.min(open,close)-.1};
    open=close;
    return candle;
  });
}

export function runReplay(candles,{rule,balance,stake,payout}){
  const moneyLimit=100000000;
  if(!['follow','reverse'].includes(rule)||!Number.isSafeInteger(balance)||!Number.isSafeInteger(stake)
    ||balance<1||balance>moneyLimit||stake<1||stake>balance||!Number.isInteger(payout)||payout<1||payout>100){
    throw Error('Enter a valid virtual balance, stake and payout. The stake must fit your starting balance.');
  }
  const initial=balance;
  const winAmount=Math.round(stake*payout/100);
  const trades=[];
  let wins=0,losses=0,ties=0,gaps=0,stopped=false;
  for(let index=1;index<candles.length;index++){
    const prior=candles[index-1], current=candles[index];
    if(current.time-prior.time!==minute){gaps++;continue;}
    const signal=Math.sign(prior.close-prior.open);
    if(!signal)continue;
    if(balance<stake){stopped=true;break;}
    const direction=rule==='follow'?signal:-signal;
    const outcome=Math.sign(current.close-current.open)*direction;
    const change=outcome>0?winAmount:outcome<0?-stake:0;
    if(outcome>0)wins++;
    else if(outcome<0)losses++;
    else ties++;
    balance+=change;
    trades.push({time:current.time,expires:current.time+minute,direction:direction>0?'Up':'Down',
      entry:current.open,exit:current.close,result:outcome>0?'Win':outcome<0?'Loss':'Tie',change,balance});
  }
  return {trades,wins,losses,ties,gaps,stopped,balance,net:balance-initial};
}
