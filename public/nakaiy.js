export const nakaiyTotal=27;
export const nakaiySeasons=['Iruvaa','Hulhangu'];
export const nakaiyNotes=[
  ['weather','Traditional weather'],['fishing','Fishing'],['agriculture','Agriculture'],
  ['meaning','Name and traditions'],['asterism','Asterism']
];
export const nakaiyAverages=[
  ['rainfall','Rainfall','mm'],['wind','Wind','knots'],['sunshine','Sunshine','hours']
];

const entries=[
  {
    id:'mula',title:'Mula',season:'Iruvaa',start:'12-10',end:'12-22',
    summary:'The start of Iruvaa, with strong winds and rough seas.',
    weather:'Winds are strong and variable as Iruvaa begins, generally coming from the northeast. Seas are traditionally described as rough.',
    rainfall:84.0,wind:11,sunshine:86.4,
    fishing:'Traditional accounts describe good tuna fishing but poor bonito fishing, with plentiful live bait in the northern Maldives.',
    meaning:'First Nakaiy of Iruvaa. An older Dhivehi spelling is Mulahalha. The source records a badi helun ceremony on the third day. It associates the 19th Hindu lunar mansion, Mula, with “the root” and Nirriti, and the 19th Arabic lunar station, Ash-Shaulah, with the sting of a scorpion. The Sinhala name is Mula and the figure is a lion’s tail.',
    asterism:'Epsilon, Mu, Xi, Eta, Theta, Iota, Chi, Upsilon and Lambda (Shaula) in Scorpius.'
  },
  {
    id:'furahalha',title:'Furahalha',season:'Iruvaa',start:'12-23',end:'01-05',
    summary:'Strong northeasterly winds and rough seas.',
    weather:'Strong winds generally come from the northeast, and seas are traditionally described as rough.',
    rainfall:76.5,wind:12,sunshine:97.1,
    fishing:'Traditionally good in the northern Maldives.',
    meaning:'Second Nakaiy of Iruvaa. The supplied account glosses Purva-Ashadha, the 20th Hindu lunar mansion, as the former of a paired asterism, with Ashadha meaning “unsubdued”. The source associates it with Apa Deva and with the 20th Arabic lunar station, An-Na’am, “the pasturing cattle”. The Sinhala name is Puvasala. Its traditional figure is a bed or couch.',
    asterism:'Delta and Epsilon (Kaus Australis) in Sagittarius.'
  },
  {
    id:'uthura-halha',title:'Uthura-halha',season:'Iruvaa',start:'01-06',end:'01-18',
    summary:'Clear skies, strong winds and rough seas.',
    weather:'Strong winds come from the northeast, with rough seas.',
    rainfall:21.6,wind:12,sunshine:null,
    fishing:'Traditionally average.',
    agriculture:'Traditionally a time to plant millet.',
    meaning:'Third Nakaiy of Iruvaa and the latter of the two Halha asterisms. The source links it to the 21st Hindu lunar mansion, Uttara-Ashadtha, with uttara meaning “latter”, and names Vicve Deva. It also gives the 21st Arabic lunar station, Al-Baldah, “the town”, and Sinhala Uthurusala. The figure is an elephant’s tusk.',
    asterism:'Sigma (Nunki) and Zeta in Sagittarius.'
  },
  {
    id:'huvan',title:'Huvan',season:'Iruvaa',start:'01-19',end:'01-31',
    summary:'Calm seas and blue skies.',
    weather:'The sea is traditionally calm, with moderate northeasterly winds.',
    rainfall:24.2,wind:12,sunshine:101.6,
    fishing:'Traditionally good on the eastern fishing grounds of the Maldives.',
    meaning:'Fourth Nakaiy of Iruvaa. The source associates the 23rd Hindu lunar mansion, Cravana, with hearing or the ear and with Visnu. For the 23rd Arabic lunar station, the names include Sa’d Bula and Al-Bula, associated with a devourer. The Sinhala name is Suvana. The traditional figure is three steps.',
    asterism:'Alpha (Altair), Beta and Gamma in Aquila.'
  },
  {
    id:'dhinasha',title:'Dhinasha',season:'Iruvaa',start:'02-01',end:'02-13',
    summary:'Northeasterly winds, moderate seas and plenty of sunshine.',
    weather:'Seas are traditionally moderate and winds come from the northeast.',
    rainfall:37.8,wind:11,sunshine:107.4,
    fishing:'The source describes this as historically favourable for shark fishing.',
    meaning:'Fifth Nakaiy of Iruvaa. Sailors historically departed for Cochin and other ports on the Malabar coast. The 24th Hindu lunar mansion, Cravishtha, is glossed as “most famous” and associated with the eight Vasus. The 24th Arabic lunar station, Sa’d as-Su’ud, means “felicity of felicities”. The Sinhala name is Dhenata. The figure is a drum.',
    asterism:'Alpha, Beta, Gamma and Delta in Delphinus.'
  },
  {
    id:'hiyavihaa',title:'Hiyavihaa',season:'Iruvaa',start:'02-14',end:'02-26',
    summary:'Calm seas with hot days and nights.',
    weather:'Seas are traditionally calm, currents are moderate and winds come from the northeast.',
    rainfall:14.4,wind:9,sunshine:126.5,
    fishing:'Traditionally good, with schools of fish closer to the coast.',
    agriculture:'Traditionally a time to sow fields.',
    meaning:'Sixth Nakaiy of Iruvaa. The 25th Hindu lunar mansion, Catabhishaj, is explained as “having a hundred physicians” and associated with Varuna. The 25th Arabic lunar station, Sa’d al-Akhbiyah, is glossed as “felicity of tents”. The Sinhala name is Siyavasa. The figure is a circle.',
    asterism:'Lambda in Aquarius.'
  },
  {
    id:'fura-badhuruva',title:'Fura-badhuruva',season:'Iruvaa',start:'02-27',end:'03-11',
    summary:'Short bursts of thunder and lightning.',
    weather:'Brief storms and frequent thunder and lightning are described. Winds are generally moderate and northeasterly.',
    rainfall:43.2,wind:7,sunshine:120,
    fishing:'Traditionally very good.',
    agriculture:'Traditional field preparation included cutting and drying magoo (Scaevola taccada), uni (Guettarda speciosa) and dhakadhaa (Premna obtusifolia).',
    meaning:'Seventh Nakaiy of Iruvaa. The 26th Hindu lunar mansion is the earlier half of the Bhadrapada pair, associated with “beautiful foot”, the name Proshthapada and Ajikapada. The 26th Arabic lunar station, Al-Fargh al-Mukdim, refers to the front spout of a water jar. The Sinhala name is Puvaputupa. The figure is a couch.',
    asterism:'Alpha (Markab) and Beta (Scheat) in Pegasus.'
  },
  {
    id:'fas-badhuruva',title:'Fas-badhuruva',season:'Iruvaa',start:'03-12',end:'03-25',
    summary:'Usually clear skies, with a storm traditionally associated with the period.',
    weather:'A storm with thunder and lightning is traditionally associated with the third or fourth day. Winds are generally moderate and northeasterly.',
    rainfall:31.8,wind:7,sunshine:131.3,
    fishing:'Traditionally very good.',
    agriculture:'A folk belief associates frequent thunder during this Nakaiy with a good yam harvest.',
    meaning:'Eighth Nakaiy of Iruvaa. The 27th Hindu lunar mansion, Uttara-Bhadrapada, forms a pair with the preceding asterism and is associated with Ahi Budhnya. The 27th Arabic lunar station, Al-Fargh al-Mukhir, refers to the rear spout of a water jar. The Sinhala name is Uthuruputupa. The figure has two faces.',
    asterism:'Gamma (Algenib) in Pegasus and Alpha (Alpheratz) in Andromeda.'
  },
  {
    id:'reyva',title:'Reyva',season:'Iruvaa',start:'03-26',end:'04-07',
    summary:'Storms, if they occur, may be severe.',
    weather:'The traditional account describes northwesterly winds and associates nighttime storms with more severe conditions.',
    rainfall:5.2,wind:7,sunshine:103.4,
    fishing:'Traditionally good in the northern atolls.',
    agriculture:'The source records the historic practice of cutting and drying mirihi (Wedelia biflora) ahead of burning in the fields.',
    meaning:'Ninth and final Nakaiy of Iruvaa. The supplied account calls Revati the 28th Hindu lunar mansion. Revati means “wealthy” or “abundant” and is associated with Pushan. The 28th Arabic lunar station, Batn al-Hut, means “the fish’s belly”. The Sinhala name is Revathi. The figure is a tabor, a small drum.',
    asterism:'Xi in Pisces.'
  },
  {
    id:'assidha',title:'Assidha',season:'Hulhangu',start:'04-08',end:'04-21',
    summary:'Hulhangu begins with a storm, then becomes hot and dry.',
    weather:'The traditional start of the southwest monsoon. The initial storm is followed by hot, dry conditions, little rain and weak westerly winds.',
    rainfall:49.6,wind:7,sunshine:116.1,
    fishing:'Traditionally poor. The source records sharks among historic catches.',
    agriculture:'Traditional activities included planting millet and trees, and hoeing the land.',
    meaning:'First Nakaiy of Hulhangu. A recorded folk custom is to get wet in the first rains for good luck. The source links the first Hindu lunar mansion, Acvini, to “two horsemen” and the Acvins. The first Arabic lunar station, Ash-Sharatan, means “the two tokens”. The Sinhala name is Asvidha. The figure is a horse’s head.',
    asterism:'Alpha (Hamal), Beta (Sheratan) and Gamma in Aries.'
  }
];

export function nakaiyEntries(overrides=[]){
  const byId=new Map(entries.map(entry=>[entry.id,entry]));
  for(const entry of overrides)byId.set(entry.id,entry);
  return [...byId.values()].sort((a,b)=>
    Number(a.start<'12-10')-Number(b.start<'12-10')||a.start.localeCompare(b.start));
}

export function inNakaiy(entry,day){
  const date=day.slice(-5);
  return entry.start<=entry.end?date>=entry.start&&date<=entry.end:date>=entry.start||date<=entry.end;
}

export function validNakaiyDate(value){
  if(typeof value!=='string'||!/^\d{2}-\d{2}$/.test(value))return false;
  const date=new Date('2001-'+value);
  return !Number.isNaN(+date)&&date.toISOString().slice(5,10)===value;
}

export function validateNakaiyEntry(entry){
  if(!entry||typeof entry.id!=='string'||!/^[a-z0-9-]{1,48}$/.test(entry.id)||
    typeof entry.title!=='string'||!entry.title.trim()||entry.title.length>120||
    !nakaiySeasons.includes(entry.season)||!validNakaiyDate(entry.start)||!validNakaiyDate(entry.end))return false;
  return ['summary',...nakaiyNotes.map(([field])=>field)].every(field=>
    entry[field]===undefined||typeof entry[field]==='string'&&entry[field].length<=3000)
    &&nakaiyAverages.every(([field])=>{
      const value=entry[field];
      return value===undefined||value===null||Number.isFinite(value)&&value>=0&&value<=10000;
    });
}

export function validNakaiy(overrides){
  if(overrides===undefined)return true;
  if(!Array.isArray(overrides)||overrides.length>nakaiyTotal||!overrides.every(validateNakaiyEntry)
     ||new Set(overrides.map(entry=>entry.id)).size!==overrides.length)return false;
  const combined=nakaiyEntries(overrides);
  if(combined.length>nakaiyTotal||new Set(combined.map(e=>e.title.trim().toLowerCase())).size!==combined.length)return false;
  return combined.every((entry,index)=>combined.slice(index+1).every(other=>
    !inNakaiy(entry,other.start)&&!inNakaiy(other,entry.start)));
}

const shortDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
const fullDate=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
export const nakaiyDayLabel=day=>fullDate.format(new Date(day));
export const nakaiyDateLabel=date=>shortDate.format(new Date('2000-'+date));
export const nakaiyRangeLabel=entry=>nakaiyDateLabel(entry.start)+' – '+nakaiyDateLabel(entry.end);

function occurrence(date,year){
  const stamp=new Date(year+'-'+date);
  return stamp.toISOString().slice(0,10);
}

export function nakaiyStart(entry,day){
  const year=Number(day.slice(0,4));
  const startYear=entry.start>entry.end&&day.slice(-5)<=entry.end?year-1:year;
  return occurrence(entry.start,startYear);
}

export function nakaiyOccurrence(entry,day){
  const start=nakaiyStart(entry,day);
  const end=occurrence(entry.end,Number(start.slice(0,4))+Number(entry.start>entry.end));
  const startFormat=start.slice(0,4)===end.slice(0,4)?shortDate:fullDate;
  return startFormat.format(new Date(start))+' – '+fullDate.format(new Date(end));
}

export function nextNakaiy(catalog,day){
  const year=Number(day.slice(0,4));
  return catalog.map(entry=>({
    entry,start:occurrence(entry.start,entry.start>day.slice(-5)?year:year+1)
  })).sort((a,b)=>a.start.localeCompare(b.start))[0];
}
