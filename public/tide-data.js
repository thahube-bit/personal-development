export const tideMinute=60000;
export const tideHour=60*tideMinute;
export const tideStations={
  Male2:'Malé / Hulhulé',
  hani:'Hanimaadhoo',
  ganm:'Gan, Addu'
};

export const tideStationCoordinates={
  Male2:[4.1874556,73.5251889],
  hani:[6.7667,73.1667],
  ganm:[-0.6878056,73.1520278]
};
const dayLength=24*tideHour;
const maldivesOffset=5*tideHour;
export function tideDayStart(time){
  return Math.floor((time+maldivesOffset)/dayLength)*dayLength-maldivesOffset;
}

export function tideExtremes(points){
  const events=[];
  let i=1;
  while(i<points.length-1){
    const start=i;
    while(i+1<points.length&&points[i+1].height===points[start].height&&points[i+1].time-points[i].time<=2*tideMinute)i++;
    const before=points[start-1], after=points[i+1];
    if(after&&points[start].time-before.time<=2*tideMinute&&after.time-points[i].time<=2*tideMinute){
      const height=points[start].height;
      const type=height>before.height&&height>after.height?'high':height<before.height&&height<after.height?'low':null;
      if(type)events.push({type,height,time:points[Math.floor((start+i)/2)].time});
    }
    i++;
  }
  return events;
}

const radarSensors={Male2:['rad','ra2'],hani:['ra2'],ganm:['rad','ra2','ra3','ras']};

export function gaugeQuery(station,now){
  const utcMinute=time=>new Date(time).toISOString().slice(0,16);
  const url=new URL('https://www.ioc-sealevelmonitoring.org/service.php');
  url.search=new URLSearchParams({query:'data',code:station,format:'json',
    timestart:utcMinute(now-24*tideHour),timestop:utcMinute(now)});
  for(const sensor of radarSensors[station])url.searchParams.append('includesensors[]',sensor);
  return url;
}

export function readings(rows,read,start,end){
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

export function thin(points,interval){
  const buckets=new Map(points.map(point=>[Math.floor(point.time/interval),point]));
  return [...buckets.values()];
}

export function gaugeReadings(rows,station,now){
  if(!Array.isArray(rows))return {status:'upstream-error',points:[]};
  const series=radarSensors[station].map(sensor=>readings(rows.filter(row=>row?.sensor===sensor),row=>{
    const stamp=String(row.stime??'').trim().replace(' ','T');
    return [/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?$/.test(stamp)?Date.parse(stamp+'Z'):NaN,row.slevel];
  },now-24*tideHour,now));
  // Keep each chart on a single radar datum. Prefer the first radar with fresh data.
  const recent=series.find(points=>points.length&&now-points.at(-1).time<=20*tideMinute);
  const freshest=series.reduce((best,points)=>(points.at(-1)?.time??0)>(best.at(-1)?.time??0)?points:best,[]);
  const points=recent||freshest;
  return {status:points.length?'available':'unavailable',points:thin(points,10*tideMinute)};
}

export const mmsTidesUrl='https://interlink.meteorology.gov.mv/api/dashboard';
const mmsStations={Male2:'hulhule',hani:'hanimaadhoo',ganm:'gan'};

export function mmsPrediction(body,station,now){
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

