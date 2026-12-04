import { accountsBalance, monthly, shift } from './ledger.js';

export function monthOffset(month, offset){
  const d=new Date(month+'-01T00:00:00Z');
  d.setUTCMonth(d.getUTCMonth()+offset);
  return d.toISOString().slice(0,7);
}

export function cashTimeline(transactions,month,range,today){
  const end=today.startsWith(month)?today:shift(monthOffset(month,1)+'-01',-1);
  const days=range==='week'?7:Number(end.slice(8));
  if(range==='year'){
    return Array.from({length:12},(_,i)=>{
      const m=monthOffset(month,i-11), {income,expense}=monthly(transactions,m);
      return {label:m,value:income-expense};
    });
  }
  const amounts=new Map();
  for(const t of transactions){
    if(t.type!=='transfer')amounts.set(t.date,(amounts.get(t.date)||0)+(t.type==='income'?t.amount:-t.amount));
  }
  let value=0;
  return Array.from({length:days},(_,i)=>{
    const day=shift(end,i-days+1);
    value+=amounts.get(day)||0;
    return {label:day,value};
  });
}

export function investmentHistory(accounts,transactions,month){
  return Array.from({length:12},(_,i)=>{
    const label=monthOffset(month,i-11), end=monthOffset(label,1)+'-01';
    const included=transactions.filter(t=>t.date<end);
    const value=accounts.reduce((sum,a)=>sum+(a.opened&&a.opened>=end?0:accountsBalance(a,included)),0);
    return {label,value};
  });
}

export function moneyChart(canvas,points,kind='line'){
  if(!canvas||!points.length)return;
  const ctx=canvas.getContext('2d'), {width:w,height:h}=canvas;
  if(!ctx)return;
  const values=points.map(p=>p.value);
  const lower=Math.min(0,...values), upper=Math.max(1,...values);
  const x=i=>24+i*(w-48)/Math.max(1,points.length-1);
  const y=value=>h-25-(value-lower)*(h-48)/(upper-lower);
  ctx.clearRect(0,0,w,h);
  ctx.lineWidth=1;
  ctx.strokeStyle='#e0d9cc';
  for(const i of [0,.33,.67,1]){
    const yy=y(lower+i*(upper-lower));
    ctx.beginPath();ctx.moveTo(20,yy);ctx.lineTo(w-20,yy);ctx.stroke();
  }
  if(kind==='bars'){
    const step=(w-52)/points.length;
    values.forEach((value,i)=>{
      ctx.fillStyle=i===values.length-1?'#b47d2b':'#d9cbb5';
      const top=Math.min(y(value),y(0));
      ctx.fillRect(28+i*step,top,Math.max(2,step*.55),Math.max(1,Math.abs(y(value)-y(0))));
    });
    return;
  }
  const path=new Path2D();
  values.forEach((value,i)=>{if(i)path.lineTo(x(i),y(value));else path.moveTo(x(i),y(value));});
  const fill=new Path2D(path);
  fill.lineTo(x(values.length-1),y(0));fill.lineTo(x(0),y(0));fill.closePath();
  const gradient=ctx.createLinearGradient(0,0,0,h);
  gradient.addColorStop(0,'#e8ba6c89');gradient.addColorStop(1,'#e8ba6c16');
  ctx.fillStyle=gradient;ctx.fill(fill);
  ctx.strokeStyle='#a76d23';ctx.lineWidth=4;ctx.lineJoin='round';ctx.stroke(path);
}

export async function receiptPhoto(file){
  const image=await createImageBitmap(file);
  try{
    let scanned='';
    if('TextDetector' in globalThis){
      try{scanned=(await new TextDetector().detect(image)).map(row=>row.rawValue).join('\n');}catch{}
    }
    const canvas=document.createElement('canvas');
    for(const size of [900,640,440,320]){
      const scale=Math.min(1,size/Math.max(image.width,image.height));
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const url=canvas.toDataURL('image/jpeg',.63);
      if(url.length<=48000)return {url,scanned};
    }
    throw new Error('This receipt image is too detailed. Crop it before attaching.');
  }finally{image.close();}
}
