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

const additionalEntries=[
  {
    id:'kethi',title:'Kethi',season:'Hulhangu',start:'05-06',end:'05-19',
    summary:'Dark clouds and frequent rain.',
    weather:'The southwest monsoon becomes established as the stormy part of Hulhangu begins. A Maldivian saying associates this Nakaiy with seven storms.',
    rainfall:11.9,wind:11,sunshine:97.4,
    fishing:'Traditionally poor.',
    agriculture:'Historic field preparation included burning dried leaves, spreading the ash and sowing.',
    meaning:'Third Nakaiy of Hulhangu. The third Hindu lunar mansion is Krittika, associated with Agni. The third Arabic lunar station, Ath-Thuraiya, names a small, closely grouped cluster. The Sinhala name is Kethi. The figure is a flame or razor.',
    asterism:'The Pleiades in Taurus.'
  },
  {
    id:'roanu',title:'Roanu',season:'Hulhangu',start:'05-20',end:'06-02',
    summary:'Storms, strong winds and rough seas.',
    weather:'Traditionally stormy, with heavy rain, strong westerly winds and rough seas.',
    rainfall:119.7,wind:13,sunshine:89.3,
    fishing:'The catch is traditionally mainly kawakawa.',
    agriculture:'Fields are sown on some islands.',
    meaning:'Fourth Nakaiy of Hulhangu. The fourth Hindu lunar mansion, Rohini, means “ruddy” and is associated with Prajapati. The fourth Arabic lunar station, Ad-Dabaran, means “the follower”. The Sinhala name is Rehena. It is depicted as a wagon or temple.',
    asterism:'Alpha, Theta, Gamma, Delta and Epsilon in Taurus.'
  },
  {
    id:'miahelli',title:'Miahelli',season:'Hulhangu',start:'06-03',end:'06-16',
    summary:'Storms, rough seas and strong westerly winds.',
    weather:'Traditional accounts describe stormy weather, strong winds generally from the west, and seas rough enough to disrupt travel.',
    rainfall:80.1,wind:11,sunshine:95.6,
    fishing:'Traditionally poor.',
    agriculture:'Fields are sown and weeded.',
    meaning:'Fifth Nakaiy of Hulhangu. The fifth Hindu lunar mansion is Mogacirsha or Mogaciras, meaning “antelope’s head”, associated with Soma. The fifth Arabic lunar station is Al-Hak’ah. The Sinhala name is Muvasirisa. The figure is an antelope’s head.',
    asterism:'Lambda, Phi¹ and Phi² in Orion.'
  },
  {
    id:'adha',title:'Adha',season:'Hulhangu',start:'06-17',end:'06-30',
    summary:'Storms and southwesterly winds.',
    weather:'The source associates this period with storms and generally southwesterly winds.',
    rainfall:65.8,wind:11,sunshine:100.6,
    fishing:'Traditionally good, with large schools of fish.',
    agriculture:'Traditional work includes weeding, thinning, filling gaps and transplanting.',
    meaning:'Sixth Nakaiy of Hulhangu. The sixth Hindu lunar mansion, Ardra, means “moist” and is associated with Rudra. The sixth Arabic lunar station, Al Han’ah, is glossed as “the pile”. The Sinhala name is Adha, and the figure is a gem.',
    asterism:'Alpha (Betelgeuse) in Orion.'
  },
  {
    id:'funoas',title:'Funoas',season:'Hulhangu',start:'07-01',end:'07-14',
    summary:'Storms, rough seas and frequent sudden gales.',
    weather:'Traditionally stormy, with rough seas and frequent gusts. Winds generally come from the west.',
    rainfall:61.2,wind:10,sunshine:102.9,
    fishing:'Traditionally average.',
    agriculture:'Traditional work includes weeding, thinning, filling gaps and transplanting.',
    meaning:'Seventh Nakaiy of Hulhangu. The seventh Hindu lunar mansion, Punarvasu, means “good or brilliant again” and is associated with Aditi. The seventh Arabic lunar station, Adh-Dhira, is associated with a paw. The Sinhala name is Punavasa. The figure is a house.',
    asterism:'Alpha (Castor) and Beta (Pollux) in Gemini.'
  },
  {
    id:'fus',title:'Fus',season:'Hulhangu',start:'07-15',end:'07-28',
    summary:'Wet and overcast.',
    weather:'Traditionally rainy and mostly overcast, with winds generally from the west.',
    rainfall:88.6,wind:11,sunshine:89.0,
    fishing:'Traditionally good, with schools very close to the coast.',
    meaning:'Eighth Nakaiy of Hulhangu. The eighth Hindu lunar mansion is Pushya, associated with nourishment and growth, or Tishya, meaning “auspicious”. The source associates it with Brahaspati. The eighth Arabic lunar station, An-Nathrah, is glossed as “the nose-gap”. The Sinhala name is Pusha. The figure is a crescent or a barbed arrowhead.',
    asterism:'Theta, Delta and Gamma in Cancer.'
  },
  {
    id:'ahuliha',title:'Ahuliha',season:'Hulhangu',start:'07-29',end:'08-10',
    summary:'Fewer storms and calmer days.',
    weather:'The stormier days of Hulhangu begin to ease. Conditions are traditionally calmer, drier and sunnier, with winds generally from the west.',
    rainfall:67.3,wind:10,sunshine:96.9,
    fishing:'Traditionally good, with schools moving away from the coast.',
    agriculture:'Traditionally a time to reap the grain harvest.',
    meaning:'Ninth Nakaiy of Hulhangu. The ninth Hindu lunar mansion, Aclesha, means “entwiner or embracer” and is associated with the Sarpas. The ninth Arabic lunar station, At-Tarf, means “the look”. The Sinhala name is Aslisa. The figure is a wheel.',
    asterism:'Eta, Sigma, Delta, Epsilon and Rho in Hydra.'
  },
  {
    id:'maa',title:'Maa',season:'Hulhangu',start:'08-11',end:'08-23',
    summary:'Generally calm.',
    weather:'Traditionally calm, with winds generally from the west. A Maldivian saying holds that stormy weather during Ahuliha may carry into Maa.',
    rainfall:106.0,wind:11,sunshine:76.9,
    fishing:'Traditionally possible during breaks in the rain.',
    agriculture:'Harvesting.',
    meaning:'Tenth Nakaiy of Hulhangu. The tenth Hindu lunar mansion, Magha, means “mighty” and is associated with the Pitaras. The tenth Arabic lunar station, Aj-Jabhah, means “the forehead”. Magha is also the Sinhala name.',
    asterism:'Alpha (Regulus), Zeta, Gamma (Algieba), Mu, Epsilon and Eta in Leo.'
  },
  {
    id:'fura',title:'Fura',season:'Hulhangu',start:'08-24',end:'09-06',
    summary:'The rainy period eases, with isolated showers and light northwesterly winds.',
    weather:'Traditionally marks the end of the rainy days of Hulhangu. Isolated showers occur and winds generally come from the northwest.',
    rainfall:48.0,wind:10,sunshine:107.8,
    fishing:'Traditionally average, with schools far from the coast.',
    agriculture:'Harvesting.',
    meaning:'Eleventh Nakaiy of Hulhangu. The eleventh Hindu lunar mansion is the former of the Phalguni pair, Purva Phalguni, and is associated with Bhaga. The source notes an association between the name Phalguni and a type of fig tree. The eleventh Arabic lunar station, Az-Zubrah, means “the mane”. The Sinhala name is Puvapal. The figure is a couch.',
    asterism:'Delta and Theta in Leo.'
  },
  {
    id:'uthura',title:'Uthura',season:'Hulhangu',start:'09-07',end:'09-20',
    summary:'Strong northwesterly winds.',
    weather:'Winds are generally from the northwest.',
    rainfall:116.6,wind:12,sunshine:90.7,
    fishing:'Traditionally average. The source also associates this period with historic voyages to Bengal.',
    meaning:'Twelfth Nakaiy of Hulhangu. The twelfth Hindu lunar mansion, Uttara Phalguni, pairs with the preceding one and is associated with Aryaman. The twelfth Arabic lunar station, As-Sarfah, means “the turn”. The Sinhala name is Uthurupal. The figure is a bed.',
    asterism:'Beta (Denebola) in Leo.'
  },
  {
    id:'atha',title:'Atha',season:'Hulhangu',start:'09-21',end:'10-03',
    summary:'Generally clear and calm, with isolated showers.',
    weather:'Traditionally clear and calm, with occasional minor storms. Winds generally come from the west.',
    rainfall:96.1,wind:13,sunshine:80.5,
    fishing:'Traditionally good, with schools moving closer to the coast.',
    meaning:'Thirteenth Nakaiy of Hulhangu. The thirteenth Hindu lunar mansion, Hasta, means “hand” and is associated with Savitar. The thirteenth Arabic lunar station, Al-Auwa, is glossed as “the barking dog”. The Sinhala name is Hatha. The figure is a hand.',
    asterism:'Alpha, Beta, Gamma, Delta and Epsilon in Corvus.'
  },
  {
    id:'hitha',title:'Hitha',season:'Hulhangu',start:'10-04',end:'10-17',
    summary:'Light winds and isolated showers.',
    weather:'Traditional notes describe short, isolated showers and generally weak westerly winds.',
    rainfall:104.2,wind:12,sunshine:106.1,
    fishing:'Traditionally average, with schools closer to the coast. The source also records historic sailing towards Sri Lanka.',
    meaning:'Fourteenth Nakaiy of Hulhangu. The fourteenth Hindu lunar mansion, Citra, means “brilliant” and is associated with Tvashtar. The fourteenth Arabic lunar station is As-Simak. The Sinhala name is Sitha. The figure is a pearl or lamp.',
    asterism:'Alpha (Spica) in Virgo.'
  },
  {
    id:'hei',title:'Hei',season:'Hulhangu',start:'10-18',end:'10-31',
    summary:'Strong, variable winds.',
    weather:'Winds may change direction but generally come from the west.',
    rainfall:111.0,wind:12,sunshine:109.7,
    fishing:'Traditionally good, with generally large fish in the catch.',
    meaning:'Fifteenth Nakaiy of Hulhangu. The fifteenth Hindu lunar mansion, Svati, is glossed as “sword”. The fifteenth Arabic lunar station, Al-Ghafr, means “the covering”. The Sinhala name is Saa. The figure is a coral bead, a gem or a pearl.',
    asterism:'Alpha (Arcturus) in Boötes.'
  },
  {
    id:'vihaa',title:'Vihaa',season:'Hulhangu',start:'11-01',end:'11-13',
    summary:'Calm days.',
    weather:'Traditionally calm, with winds generally from the west.',
    rainfall:96.3,wind:11,sunshine:93.0,
    fishing:'Traditionally good. These fishing days are known as Noraahi.',
    meaning:'Sixteenth Nakaiy of Hulhangu. The sixteenth Hindu lunar mansion, Vicakha, refers to spreading branches and is associated with Indra and Agni. The sixteenth Arabic lunar station, Az-Zubanan, means “the two claws”. The Sinhala name is Visaa. The figure is a gate.',
    asterism:'Alpha, Beta, Gamma and Iota in Libra.'
  },
  {
    id:'nora',title:'Nora',season:'Hulhangu',start:'11-14',end:'11-26',
    summary:'Light winds, some sun and showers.',
    weather:'Winds are generally light and northwesterly, with unsettled currents. Tradition associates the third day with the first signs of Iruvaa currents.',
    rainfall:84.5,wind:9,sunshine:90.0,
    fishing:'An old saying links good fishing with the first storm coming from the east.',
    meaning:'Seventeenth Nakaiy of Hulhangu. The seventeenth Hindu lunar mansion, Anuradha, means “success” and is associated with Mitra. The seventeenth Arabic lunar station, Al-Iklil, means “the crown”. The Sinhala name is Anura. The figure is a row.',
    asterism:'Beta, Delta and Pi in Scorpius.'
  },
  {
    id:'dhosha',title:'Dhosha',season:'Hulhangu',start:'11-27',end:'12-09',
    summary:'Light northeasterly winds.',
    weather:'Traditionally weak winds, generally from the northeast.',
    rainfall:101.6,wind:9,sunshine:97.6,
    fishing:'Traditionally good, with the fishing season beginning in the south.',
    meaning:'Eighteenth and final Nakaiy of Hulhangu. The eighteenth Hindu lunar mansion, Jyeshtha, means “oldest” and is associated with Indra. The eighteenth Arabic lunar station, Al-Qalb, means “the heart”. The Sinhala name is Dheta. The figure is a ring or earring.',
    asterism:'Alpha (Antares), Sigma and Tau in Scorpius.'
  }
];

export function nakaiyEntries(overrides=[]){
  const byId=new Map(entries.map(entry=>[entry.id,entry]));
  for(const entry of overrides)byId.set(entry.id,entry);
  // Keep dates and names already saved in the workspace when new reference entries are released.
  const catalog=[...byId.values()];
  for(const entry of additionalEntries){
    if(byId.has(entry.id)||catalog.length>=nakaiyTotal||catalog.some(saved=>
      saved.title.trim().toLowerCase()===entry.title.toLowerCase()||
      inNakaiy(entry,saved.start)||inNakaiy(saved,entry.start)))continue;
    catalog.push(entry);
  }
  return catalog.sort((a,b)=>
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
