import { dateKey, shift } from '../../public/ledger.js';
import { tideStations, tideHour, tideMinute, tideExtremes, gaugeQuery, gaugeReadings, readings, thin } from '../../public/tide-data.js';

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

async function prediction(env,now){
  if(!env.MSRO_TIDES_API_KEY)return {status:'setup-required'};
  const island=env.MSRO_TIDE_ISLAND||'.Hulhumaale';
  const today=dateKey(new Date(now));
  const url=new URL(msroUrl);
  url.search=new URLSearchParams({island,start_date:today,end_date:shift(today,1),format:'json'});
  const body=await jsonFrom(url,{'x-api-key':env.MSRO_TIDES_API_KEY});
  if(!Array.isArray(body?.data)||typeof body.island!=='string')throw new Error('Unexpected prediction response.');
  const end=now+24*tideHour;
  const points=readings(body.data,row=>[Date.parse(row?.time_utc_plus5),row?.tide_m],now-24*tideHour,end+tideHour);
  const upcoming=points.filter(point=>point.time>=now&&point.time<=end);
  if(!upcoming.length)return {status:'unavailable'};
  return {
    status:'available',island:body.island==='.Hulhumaale'?'Hulhumalé':body.island,
    events:tideExtremes(points).filter(event=>event.time>=now&&event.time<=end),
    points:thin(upcoming,10*tideMinute)
  };
}

export async function tideRequest(request,env){
  const url=new URL(request.url);
  const station=url.searchParams.get('station')||'Male2';
  if(request.method!=='GET')return new Response(null,{status:405,headers:{Allow:'GET'}});
  if(!Object.hasOwn(tideStations,station))return Response.json({error:'Unknown gauge station.'},{status:400});
  const cache=globalThis.caches?.default;
  const key=new Request(url.origin+'/api/tides?station='+station+'&feed=v2');
  const cached=await cache?.match(key).catch(()=>null);
  if(cached)return cached;
  const now=Date.now();
  const [observed,forecast]=await Promise.all([
    observations(station,now).catch(()=>({status:'upstream-error',points:[]})),
    prediction(env,now).catch(()=>({status:'unavailable'}))
  ]);
  const response=Response.json({station,checkedAt:now,observed,forecast},{
    headers:{'Cache-Control':'public, max-age=60, s-maxage=120'}
  });
  await cache?.put(key,response.clone()).catch(()=>{});
  return response;
}
