import { dateKey, shift } from '../../public/ledger.js';
import { tideStations, tideHour, tideMinute, tideDayStart, tideStationCoordinates, tideExtremes, gaugeQuery, gaugeReadings, readings, thin } from '../../public/tide-data.js';

const mmsUrl='https://interlink.meteorology.gov.mv/api/dashboard';
const mmsStations={Male2:'hulhule',hani:'hanimaadhoo',ganm:'gan'};
const msroUrl='https://dlcgwsrtoihwascuencq.supabase.co/functions/v1/tide-api';

async function jsonFrom(url,headers={}){
  const result=await fetch(url,{headers:{Accept:'application/json',...headers},signal:AbortSignal.timeout(8000),redirect:'error'});
  if(!result.ok)throw new Error('Tide source unavailable.');
  return result.json();
}

async function observations(station,now){
  const url=gaugeQuery(station,now);
  const result=await fetch(url.href,{signal:AbortSignal.timeout(9000)});
  if(!result.ok)return {status:'upstream-error',points:[]};
  return gaugeReadings(await result.json(),station,now);
}

async function geoHubPrediction(env,station,now){
  const [lat,lng]=tideStationCoordinates[station];
  const location=station==='Male2'?{island:env.MSRO_TIDE_ISLAND||'.Hulhumaale'}:{lat,lng};
  const today=dateKey(new Date(now));
  const url=new URL(msroUrl);
  url.search=new URLSearchParams({...location,start_date:today,end_date:shift(today,1),format:'json'});
  const body=await jsonFrom(url,{'x-api-key':env.MSRO_TIDES_API_KEY});
  if(!Array.isArray(body?.data)||typeof body.island!=='string')throw new Error('Unexpected prediction response.');
  const start=tideDayStart(now);
  const end=now+24*tideHour;
  const points=readings(body.data,row=>[Date.parse(row?.time_utc_plus5),row?.tide_m],start,end+tideMinute);
  if(points.length<2)return {status:'unavailable'};
  const events=tideExtremes(points).filter(event=>event.time<=end);
  const chartPoints=thin(points,10*tideMinute).filter(point=>point.time<=end);
  const samples=new Map([...chartPoints,...events,points[0]].map(point=>[point.time,point]));
  return {
    status:'available',source:'msro',island:body.island==='.Hulhumaale'?'Hulhumalé':body.island,
    events,points:[...samples.values()].sort((a,b)=>a.time-b.time)
  };
}

async function mmsPrediction(station,now){
  const body=await jsonFrom(mmsUrl);
  const series=body?.tideSeries?.[mmsStations[station]];
  if(!Array.isArray(series?.predicted)||!Array.isArray(series?.extremes)||typeof series.name!=='string'){
    return {status:'unavailable'};
  }
  const start=tideDayStart(now), end=now+24*tideHour;
  // Keep the samples that bracket midnight and the current time for interpolation.
  const samples=readings(series.predicted,row=>[Number(row?.[0])*1000,row?.[1]],start-tideHour,end+tideHour);
  if(!samples.some(point=>point.time>=now&&point.time<now+tideHour))return {status:'unavailable'};
  const byType=['high','low'].flatMap(type=>readings(series.extremes.filter(event=>event?.type===type),
    event=>[Date.parse(event.time),event.level],start,end).map(event=>({...event,type})));
  return {
    status:'available',source:'mms',island:series.name,datum:series.datum==='MSL'?'MSL':undefined,
    events:byType.sort((a,b)=>a.time-b.time),points:samples
  };
}

async function prediction(env,station,now){
  if(env.MSRO_TIDES_API_KEY){
    const forecast=await geoHubPrediction(env,station,now).catch(()=>({status:'unavailable'}));
    if(forecast.status==='available')return forecast;
  }
  return mmsPrediction(station,now);
}

export async function tideRequest(request,env){
  const url=new URL(request.url);
  const station=url.searchParams.get('station')||'Male2';
  if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}});
  if(!Object.hasOwn(tideStations,station))return Response.json({error:'Unknown gauge station.'},{status:400});
  const cache=globalThis.caches?.default;
  const key=new Request(url.origin+'/api/tides?station='+station+'&feed=v3');
  const cached=await cache?.match(key).catch(()=>null);
  if(cached)return cached;
  const now=Date.now();
  const [observed,forecast]=await Promise.all([
    observations(station,now).catch(()=>({status:'upstream-error',points:[]})),
    prediction(env,station,now).catch(()=>({status:'unavailable'}))
  ]);
  const response=Response.json({station,checkedAt:now,observed,forecast},{
    headers:{'Cache-Control':'public, max-age=60, s-maxage=120'}
  });
  await cache?.put(key,response.clone()).catch(()=>{});
  return response;
}
