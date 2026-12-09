
import { tideStations, tideHour, tideMinute, gaugeQuery, gaugeReadings } from './tide-data.js?v=e30720d21d3c';

const timeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Maldives',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const dateTimeFormat=new Intl.DateTimeFormat('en-GB',{timeZone:'Indian/Maldives',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const metres=height=>height.toFixed(2)+' m';
const ioc='https://www.ioc-sealevelmonitoring.org/station.php?code=';
const met='https://v2.meteorology.gov.mv/';
const geo='https://geohub.msro.mv/';
let preferredStation='Male2';

function chart(points,start,end,label){
  if(points.length<2)return '';
  const low=Math.min(...points.map(p=>p.height));
  const high=Math.max(...points.map(p=>p.height));
  const spread=Math.max(high-low,.02);
  const line=points.map((point,i)=>{
    const x=((point.time-start)/(end-start)*480).toFixed(2);
    const y=(110-((point.height-low)/spread)*96).toFixed(2);
    const command=i&&point.time-points[i-1].time<=25*tideMinute?'L':'M';
    return command+x+','+y;
  }).join(' ');
  return `<figure class="tides-chart">
    <figcaption>${label} <small>${metres(low)} to ${metres(high)}</small></figcaption>
    <svg viewBox="0 0 480 124" preserveAspectRatio="none" aria-hidden="true">
      <path class="tides-gridlines" d="M0 14H480 M0 62H480 M0 110H480"></path>
      <path class="tides-line" d="${line}"></path>
    </svg>
    <div class="tides-chart-times">${[0,6,12,18,24].map(hours=>`<span>${timeFormat.format(start+hours*tideHour)}</span>`).join('')}</div>
  </figure>`;
}

function gaugeCard(feed,station,now){
  const points=feed?.observed.points??[];
  const last=points.at(-1);
  const delayed=last&&now-last.time>20*tideMinute;
  const label=!feed?'Checking':!last?'Unavailable':delayed?'Delayed':'Recent';
  return `<section class="tile tides-gauge" aria-labelledby="tides-gauge-title">
    <div class="section-head"><h2 id="tides-gauge-title">Observed sea level</h2><span class="tides-status ${last&&!delayed?'recent':''}">${label}</span></div>
    <p class="eyebrow">${tideStations[station]}</p>
    ${last?`<p class="tides-value">${metres(last.height)}</p>
      <p class="muted">Measured ${dateTimeFormat.format(last.time)} Maldives time · relative to the gauge datum</p>
      ${chart(points,feed.checkedAt-24*tideHour,feed.checkedAt,'Past 24 hours')}`:
      `<p>${feed?.observed.status==='upstream-error'?'Could not connect to the gauge feed. Open the station page for readings.':feed?'No gauge readings received for the past 24 hours.':'Loading the latest gauge readings…'}</p>`}
    <a class="text-link" href="${ioc+station}" target="_blank" rel="noopener noreferrer">IOC sea-level station ↗</a>
  </section>`;
}

function forecastCard(forecast,checkedAt,esc){
  const ready=forecast?.status==='available';
  const events=ready?['high','low'].map(type=>[type,forecast.events.find(entry=>entry.type===type)]):[];
  return `<section class="tile tides-forecast" aria-labelledby="tides-forecast-title">
    <h2 id="tides-forecast-title">Tide predictions</h2>
    ${ready?`<p class="muted">${esc(forecast.island)} · Maldives time</p>
      <div class="tides-events">${events.map(([type,event])=>`<div><span>Next ${type} tide</span>
        <strong>${event?dateTimeFormat.format(event.time):'Unavailable'}</strong>
        ${event?`<small>${metres(event.height)}</small>`:''}</div>`).join('')}</div>
      ${chart(forecast.points,checkedAt,checkedAt+24*tideHour,'Next 24 hours')}
      <a class="text-link" href="${geo}" target="_blank" rel="noopener noreferrer">Powered by MSRO ↗</a>`:
      `<p>${!forecast?'Checking prediction availability…':forecast.status==='setup-required'?
        'In-app predictions require GeoHub API access. The official tide chart is available below.':
        'The prediction feed is temporarily unavailable.'}</p>`}
    <a class="text-link" href="${met}" target="_blank" rel="noopener noreferrer">Maldives Meteorological Service tide chart ↗</a>
  </section>`;
}

export function mountTides(root,esc){
  const selector=root.querySelector('#tide-station');
  const refresh=root.querySelector('#tides-refresh');
  const result=root.querySelector('#tides-result');
  const status=root.querySelector('#tides-last-check');
  selector.value=preferredStation;
  let feed, controller, timer;

  function draw(){
    result.innerHTML=gaugeCard(feed,selector.value,Date.now())+forecastCard(feed?.forecast,feed?.checkedAt,esc);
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
      if(next.observed.status==='upstream-error'&&!request.signal.aborted){
        try{
          const now=Date.now();
          const upstream=await fetch(gaugeQuery(selector.value,now),{
            signal:AbortSignal.any([request.signal,AbortSignal.timeout(8000)])
          });
          if(upstream.ok){
            const observed=gaugeReadings(await upstream.json(),selector.value,now);
            if(observed.points.length)next.observed=observed;
          }
        }catch{
          // The source link remains available if the browser cannot read the feed.
        }
      }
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

