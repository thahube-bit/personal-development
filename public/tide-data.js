export const tideMinute=60000;
export const tideHour=60*tideMinute;
export const tideStations={
  Male2:'Malé / Hulhulé',
  hani:'Hanimaadhoo',
  ganm:'Gan, Addu'
};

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
