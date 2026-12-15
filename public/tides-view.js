import { tideStationCoordinates, tideDayStart, tideHour, tideMinute, gaugeQuery, gaugeReadings, mmsTidesUrl, mmsPrediction } from './tide-data.js?v=afe37e24a35f';

const timeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Maldives',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const dateTimeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Maldives',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const metres=height=>height.toFixed(2)+' m';
const ioc='https://www.ioc-sealevelmonitoring.org/station.php?code=';
const met='https://v2.meteorology.gov.mv/';
const geo='https://geohub.msro.mv/';
const dayLength=24*tideHour;
const maxChartGap=25*tideMinute;
let preferredStation='Male2';

function atTime(points,time){
  const index=points.findIndex(point=>point.time>=time);
  if(index<0)return null;
  const after=points[index], before=points[index-1];
  if(after.time===time)return after;
  if(!before||after.time-before.time>maxChartGap)return null;
  const height=before.height+(after.height-before.height)*(time-before.time)/(after.time-before.time);
  return {time,height};
}

function chart(points,start,end,label,marker,localDay=false){
  const plotted=points.filter(p=>p.time>start&&p.time<end);
  const first=atTime(points,start), last=atTime(points,end);
  if(first)plotted.unshift(first);
  if(last)plotted.push(last);
  if(plotted.length<2)return '';
  const low=Math.min(...plotted.map(p=>p.height));
  const high=Math.max(...plotted.map(p=>p.height));
  const x=time=>((time-start)/(end-start)*480).toFixed(1);
  const y=height=>(211-(height-low)/Math.max(high-low,.02)*176).toFixed(1);
  const runs=[];
  for(const point of plotted){
    const run=runs.at(-1);
    if(!run||point.time-run.at(-1).time>maxChartGap)runs.push([point]);
    else run.push(point);
  }
  const paths=runs.filter(run=>run.length>1).map(run=>{
    const line=run.map(point=>x(point.time)+','+y(point.height)).join(' L');
    const fill='M'+x(run[0].time)+',236 L'+line+' L'+x(run.at(-1).time)+',236 Z';
    return `<path class="tides-area" d="${fill}"></path><path class="tides-line" d="M${line}"></path>`;
  }).join('');
  return `<figure class="tides-chart">
    <figcaption class="visually-hidden">${label}, ${metres(low)} to ${metres(high)}</figcaption>
    <svg viewBox="0 0 480 236" preserveAspectRatio="none" aria-hidden="true">
      ${paths}
      ${marker&&marker.time>=start&&marker.time<=end?`<line class="tides-now-line" x1="${x(marker.time)}" x2="${x(marker.time)}" y1="8" y2="236"></line>
        <circle class="tides-now-dot" cx="${x(marker.time)}" cy="${y(marker.height)}" r="6"></circle>
        ${localDay?`<text class="tides-now-label" x="${Math.min(457,Math.max(23,Number(x(marker.time))))}" y="16" text-anchor="middle">now</text>`:''}`:''}
    </svg>
    <div class="tides-chart-times" aria-hidden="true">${[0,6,12,18,24].map(hours=>`<span>${localDay?String(hours).padStart(2,'0'):timeFormat.format(start+hours*tideHour)}</span>`).join('')}</div>
  </figure>`;
}

function duration(ms){
  const minutes=Math.max(1,Math.ceil(ms/tideMinute));
  return minutes<60?`${minutes} m`:`${Math.floor(minutes/60)} h ${minutes%60} m`;
}

function daylight(station,start){
  // NOAA solar declination and equation of time at local noon.
  const [latitude,longitude]=tideStationCoordinates[station];
  const year=new Date(start+12*tideHour).getUTCFullYear();
  const jan1=Date.UTC(year,0,1);
  const daysInYear=(Date.UTC(year+1,0,1)-jan1)/dayLength;
  const dayIndex=Math.floor((start+12*tideHour-jan1)/dayLength);
  const angle=2*Math.PI*dayIndex/daysInYear;
  const cos=n=>Math.cos(n*angle), sin=n=>Math.sin(n*angle);
  const eq=229.18*(.000075+.001868*cos(1)-.032077*sin(1)-.014615*cos(2)-.040849*sin(2));
  const decl=.006918-.399912*cos(1)+.070257*sin(1)-.006758*cos(2)+.000907*sin(2)-.002697*cos(3)+.00148*sin(3);
  const radians=Math.PI/180, lat=latitude*radians;
  const hourAngle=Math.acos(Math.cos(90.833*radians)/(Math.cos(lat)*Math.cos(decl))-Math.tan(lat)*Math.tan(decl))/radians;
  const noon=1020-4*longitude-eq;
  return [noon-4*hourAngle,noon+4*hourAngle].map(minutes=>timeFormat.format(start+Math.round(minutes)*tideMinute));
}

function skyCard(station,start){
  const [sunrise,sunset]=daylight(station,start);
  // NASA reference new moon and mean lunar cycle, used for a broad phase estimate.
  const elapsed=(start+12*tideHour-Date.UTC(2000,0,6,18,14))/dayLength;
  const cycle=29.530588;
  const age=((elapsed%cycle)+cycle)%cycle;
  const phase=age<1||age>cycle-1?'New':Math.abs(age-cycle/2)<1?'Full':age<cycle/2?'Waxing':'Waning';
  return `<div class="tides-sky" role="group" aria-label="Estimated daylight and moon phase">
    <div><span>Sunrise</span><strong>${sunrise}</strong></div>
    <div><span>Sunset</span><strong>${sunset}</strong></div>
    <div><span>Moon</span><strong>${phase}</strong></div>
  </div>`;
}

function gaugeCard(feed,station,now){
  const points=feed?.observed.points??[];
  const last=points.at(-1);
  const delayed=last&&now-last.time>20*tideMinute;
  return `<section class="tile tides-gauge tides-hero" aria-labelledby="tides-gauge-title">
    <div class="tides-headline">
      <div><h2 id="tides-gauge-title">Observed sea level</h2>
      ${last?`<p class="tides-value">${metres(last.height)}</p>`:''}</div>
      <span class="tides-status ${last&&!delayed?'recent':''}">${!feed?'Checking':!last?'Unavailable':delayed?'Delayed':'Recent'}</span>
    </div>
    ${last?`<p class="muted">Measured ${dateTimeFormat.format(last.time)}</p>
      ${chart(points,feed.checkedAt-dayLength,feed.checkedAt,'Observed sea level over the past 24 hours',last)}`:
      `<p>${feed?.observed.status==='upstream-error'?'Could not connect to the gauge feed.':feed?'No gauge readings received in the past 24 hours.':'Loading the latest gauge readings…'}</p>`}
    <a class="text-link" href="${ioc+station}" target="_blank" rel="noopener noreferrer">IOC sea-level station ↗</a>
  </section>`;
}

function forecastCard(forecast,now,start,esc){
  const mark=atTime(forecast.points,now);
  const next=forecast.events.find(event=>event.time>now);
  const earlier=atTime(forecast.points,now-5*tideMinute);
  const later=atTime(forecast.points,now+5*tideMinute);
  const tideTrend=mark&&earlier&&later?(later.height>earlier.height?' · Rising':later.height<earlier.height?' · Falling':''):'';
  const mms=forecast.source==='mms';
  return `<section class="tile tides-hero tides-prediction" aria-labelledby="tides-prediction-title">
    <div class="tides-headline">
      <div><h2 id="tides-prediction-title">Predicted now${tideTrend}</h2>
        <p class="tides-value">${mark?metres(mark.height):'—'}</p></div>
      ${next?`<div class="tides-next"><span>${next.type==='high'?'High':'Low'} tide in</span><strong>${duration(next.time-now)}</strong></div>`:''}
    </div>
    ${chart(forecast.points,start,start+dayLength,'Today’s predicted tide heights',mark,true)}
    <p class="tides-prediction-source">${esc(forecast.island)}${forecast.datum==='MSL'?' · Mean sea level':''} ·
      <a href="${mms?met:geo}" target="_blank" rel="noopener noreferrer">${mms?'MMS':'MSRO'} predictions ↗</a></p>
  </section>`;
}

function eventsCard(forecast,now,start){
  const events=forecast?.status==='available'?forecast.events.filter(event=>event.time>=start&&event.time<start+dayLength):[];
  const next=events.find(event=>event.time>=now);
  return `<section class="tides-day" aria-labelledby="tides-day-title">
    <h2 id="tides-day-title">Today’s tides</h2>
    ${events.length?`<ul class="tile tides-events">${events.map(event=>`<li class="${event.time<now?'is-past':''}" ${event===next?'aria-current="true"':''}>
      <span class="tides-event-icon" aria-hidden="true">${event.type==='high'?'↑':'↓'}</span>
      <strong>${event.type==='high'?'High':'Low'}</strong><span>${metres(event.height)}</span>
      <time datetime="${new Date(event.time).toISOString()}">${timeFormat.format(event.time)}</time>
    </li>`).join('')}</ul>`:`<p class="tile tides-unavailable">${!forecast?'Checking predictions…':forecast.status==='setup-required'?'In-app tide predictions are unavailable.':
      forecast.status==='available'?'No predicted tide events were received for today.':'The tide prediction feed is temporarily unavailable.'}</p>`}
    <a class="text-link" href="${met}" target="_blank" rel="noopener noreferrer">Maldives Meteorological Service tide charts ↗</a>
  </section>`;
}

export function mountTides(root,selector,esc){
  const refresh=root.querySelector('#tides-refresh');
  const result=root.querySelector('#tides-result');
  const status=root.querySelector('#tides-last-check');
  selector.value=preferredStation;
  let feed, controller, timer;

  function draw(){
    const now=Date.now(), start=tideDayStart(now);
    const forecast=feed?.forecast;
    const ready=forecast?.status==='available'&&forecast.points.some(point=>point.time>=start&&point.time<start+dayLength);
    const gauge=gaugeCard(feed,selector.value,now);
    const open=result.querySelector('.tides-observations')?.open;
    result.innerHTML=(ready?forecastCard(forecast,now,start,esc):gauge)+skyCard(selector.value,start)
      +eventsCard(ready||forecast?.status!=='available'?forecast:{status:'unavailable'},now,start)
      +(ready?`<details class="tile tides-observations" ${open?'open':''}><summary>Observed sea level</summary>${gauge}</details>`:'');
  }

  async function loadFallback(url,read,request){
    try{
      const upstream=await fetch(url,{
        signal:AbortSignal.any([request.signal,AbortSignal.timeout(8000)])
      });
      return upstream.ok?read(await upstream.json()):null;
    }catch{
      return null;
    }
  }

  async function load(){
    if(!root.isConnected)return;
    if(document.hidden){timer=setTimeout(load,120000);return;}
    clearTimeout(timer);
    controller?.abort();
    const request=new AbortController();
    controller=request;
    refresh.disabled=true;
    try{
      const response=await fetch('/api/tides?station='+encodeURIComponent(selector.value),{signal:request.signal});
      if(!response.ok)throw new Error('Tide feed unavailable.');
      const next=await response.json();
      const station=selector.value, now=Date.now();
      const [measured,predicted]=await Promise.all([
        next.observed.status==='upstream-error'?loadFallback(gaugeQuery(station,now),data=>gaugeReadings(data,station,now),request):null,
        next.forecast.status!=='available'?loadFallback(mmsTidesUrl,data=>mmsPrediction(data,station,now),request):null
      ]);
      if(measured?.points.length)next.observed=measured;
      if(predicted?.status==='available')next.forecast=predicted;
      if(request.signal.aborted)return;
      feed=next;
      status.textContent='Feed checked '+dateTimeFormat.format(feed.checkedAt)+' · Maldives time';
    }catch{
      if(request.signal.aborted)return;
      status.textContent=feed?'Refresh failed. Showing the last received readings.':'Unable to connect to the tide feeds.';
      feed??={observed:{status:'upstream-error',points:[]},forecast:{status:'unavailable'}};
    }finally{
      if(controller===request&&!request.signal.aborted&&root.isConnected){
        refresh.disabled=false;
        draw();
        timer=setTimeout(load,120000);
      }
    }
  }

  selector.onchange=()=>{
    preferredStation=selector.value;
    feed=undefined;
    status.textContent='';
    draw();
    void load();
  };
  refresh.onclick=()=>void load();
  draw();
  void load();
}
