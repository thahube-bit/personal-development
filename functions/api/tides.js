import { dateKey, shift } from '../../public/ledger.js';
import { tideStations, tideHour, tideMinute, tideExtremes } from '../../public/tide-data.js';

const gaugeUrl='https://www.ioc-sealevelmonitoring.org/service.php';
const msroUrl='https://dlcgwsrtoihwascuencq.supabase.co/functions/v1/tide-api';

function readings(rows, read, start, end){
  const byTime=new Map();
  for(const row of rows){
    const [time,value]=read(row);
    if(!Number.isFinite(time)||time<start||time>end||value==null||
       typeof value!=='number'&&typeof value!=='string'||String(value).trim()==='')continue;
    const height=Number(value);
    if(Number.isFinite(height)&&Math.abs(height)<100)byTime.set(time,{time,height});
  }
  return [...byTime.values()].sort((a,b)=>a.time-b.time);
}

function thin(points, interval){
  const buckets=new Map(points.map(point=>[Math.floor(point.time/interval),point]));
  return [...buckets.values()];
}

async function jsonFrom(url,headers={}){
  const result=await fetch(url,{headers:{Accept:'application/json',...headers},signal:AbortSignal.timeout(8000),redirect:'error'});
  if(!result.ok)throw new Error('Tide source unavailable.');
  return result.json();
}

async function observations(station,now){
  const start=now-24*tideHour;
  const utcMinute=time=>new Date(time).toISOString().slice(0,16);
  const url=new URL(gaugeUrl);
  url.search=new URLSearchParams({
    query:'data',code:station,format:'json',timestart:utcMinute(start),timestop:utcMinute(now),'includesensors[]':'rad'
  });
  const rows=await jsonFrom(url);
  if(!Array.isArray(rows))throw new Error('Unexpected gauge response.');
  const points=readings(rows.filter(row=>row?.sensor==='rad'), row=>{
    const stamp=String(row.stime??'').trim().replace(' ','T');
    return [/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?$/.test(stamp)?Date.parse(stamp+'Z'):NaN,row.slevel];
  },start,now);
  return {status:points.length?'available':'unavailable',points:thin(points,10*tideMinute)};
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
  const key=new Request(url.origin+'/api/tides?station='+station+'&feed=v1');
  const cached=await cache?.match(key).catch(()=>null);
  if(cached)return cached;
  const now=Date.now();
  const [observed,forecast]=await Promise.all([
    observations(station,now).catch(()=>({status:'unavailable',points:[]})),
    prediction(env,now).catch(()=>({status:'unavailable'}))
  ]);
  const response=Response.json({station,checkedAt:now,observed,forecast},{
    headers:{'Cache-Control':'public, max-age=60, s-maxage=120'}
  });
  await cache?.put(key,response.clone()).catch(()=>{});
  return response;
}
