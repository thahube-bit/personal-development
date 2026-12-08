const scenarios = [
  ['Amin','check the pool pump','pump','pumps','pool plant room','pool inspection'],
  ['Leena','reorder hand tools','wrench','wrenches','workshop','tool inventory'],
  ['Sam','review room temperatures','thermostat','thermostats','staff office','temperature log'],
  ['Maya','compare supplier prices','envelope','envelopes','purchasing office','supplier comparison'],
  ['Nadia','update the repair schedule','ladder','ladders','maintenance office','repair schedule'],
  ['Hasan','inspect the filters','filter','filters','water plant','filter checklist'],
  ['Sara','collect the meeting documents','agenda','agendas','meeting room','meeting summary'],
  ['Ali','check the generator readings','meter','meters','powerhouse','generator log'],
  ['Farah','organise the delivery','box','boxes','receiving bay','delivery schedule'],
  ['Omar','check the cold room','sensor','sensors','kitchen','cold-room report'],
  ['Riya','prepare the room inspection','key','keys','front office','room inspection'],
  ['Zain','review the weekly budget','receipt','receipts','accounts office','budget summary'],
  ['Eva','prepare the training session','exercise sheet','exercise sheets','training room','training outline'],
  ['Imran','confirm the boat transfer','invoice','invoices','jetty office','transfer schedule'],
  ['Noor','record the water usage','gauge','gauges','pump room','water usage report'],
  ['Hana','book the flight','itinerary','itineraries','travel desk','travel request'],
  ['Ravi','measure the new shelf','bracket','brackets','carpentry shop','shelf drawing'],
  ['Aisha','collect the laundry supplies','apron','aprons','laundry','supply list'],
  ['Ben','check the emergency lighting','torch','torches','security office','lighting inspection'],
  ['Layla','draft the handover email','update','updates','engineering office','handover summary'],
  ['Dev','count the spare parts','valve','valves','spare-parts room','stock report'],
  ['Sofia','practise speaking English','notebook','notebooks','library','study plan'],
  ['Ilyas','check the door hardware','hinge','hinges','storage room','door repair request'],
  ['Maryam','confirm the kitchen delivery','item','items','kitchen store','order confirmation'],
  ['Dan','prepare the morning briefing','notice','notices','reception area','briefing agenda'],
  ['Zara','check the rooftop equipment','air filter','air filters','service area','equipment list'],
  ['Tariq','compare the battery quotations','battery','batteries','parts counter','battery quotation'],
  ['Emma','coordinate the next shift','assignment','assignments','duty office','shift roster'],
  ['Hassan','review the pool maintenance plan','cover','covers','pool store','maintenance plan'],
  ['Lina','send the monthly report','attachment','attachments','admin office','monthly summary']
].map(([person,job,item,plural,place,doc])=>({person,job,item,plural,place,doc}));

const article = item => /^[aeiou]/i.test(item)?'an':'a';
const foundation = [
  ({person,job},i)=>['Present simple questions',`Every Monday, ___ ${i%2?'they':person} ${job}?`,i%2?'do':'does',['do','does','doing'],
    'Look at the subject just after the blank.',i%2?'Use “do” for a question with “they”.':'Use “does” for a question with one person. The next verb stays in its base form.'],
  ({item,place})=>['A or an',`We need ___ ${item} in the ${place}.`,article(item),['a','an','many'],
    'Say the next word aloud. Does it start with a vowel sound?',`“${item}” starts with a ${article(item)==='an'?'vowel':'consonant'} sound, so use “${article(item)}”.`],
  ({job},i)=>{
    const [answer,time]=[['at','8:30 a.m.'],['on','Tuesday'],['in','December']][i%3];
    return ['Time prepositions',`We plan to ${job} ___ ${time}.`,answer,['at','on','in'],
      'Use a different preposition for a clock time, a day, and a month.','Use “at” for clock times, “on” for days, and “in” for months.'];
  },
  ({person,doc},i)=>['Present continuous',`Right now, ${i%2?person+' and the team':person} ___ reading the ${doc}.`,i%2?'are':'is',['is','are','am'],
    '“Right now” describes something happening at this moment.','Use “is” with one person and “are” with two or more people before a verb ending in “-ing”.'],
  ({item,plural,place},i)=>['Was or were',`The ${i%2?plural:item} ___ in the ${place} yesterday.`,i%2?'were':'was',['was','were','is'],
    '“Yesterday” puts the sentence in the past. Count the subject.', 'Use “was” with a singular subject and “were” with a plural subject in the past.'],
  ({person,doc})=>['Simple past',`Yesterday, ${person} ___ the ${doc}.`,'completed',['complete','completes','completed'],
    'Which form refers to a finished action in the past?','“Yesterday” calls for the simple past. Add “-d” to “complete” because it already ends in “e”.'],
  ({doc})=>['Countable nouns',`How ___ copies of the ${doc} do we need?`,'many',['much','many','more'],
    'You can count individual copies.','Use “how many” with countable nouns, such as copies. Use “how much” with uncountable nouns, such as water.'],
  ({person,doc})=>['Object pronouns',`${person} needs the ${doc}. Please give ___ a copy.`,'them',['they','them','their'],
    'The blank receives the action of “give”.','“Them” is the object pronoun. It can refer to one person when their gender is unspecified.'],
  ({item,plural,place})=>['Singular or plural',`Please bring two ___ to the ${place}. (Use the word “${item}”.)`,plural,[item,plural,`${item}’s`],
    '“Two” means you need the plural form.','Use the plural after “two”. An apostrophe usually shows possession, as in “the engineer’s bag”.'],
  ({person,job})=>{
    const [verb,...rest]=job.split(' ');
    return ['Can + verb',`${person} can ___ ${rest.join(' ')}.`,verb,[verb,`${verb}s`,`to ${verb}`],
      'A modal like “can” is followed by the base form.','After “can”, use the base verb without “to” or “-s”.'];
  }
];

const practical = [
  ({person,doc},i)=>['Present perfect',`So far today, ${i%2?person+' and I':person} ___ finished the ${doc}.`,i%2?'have':'has',['have','has','having'],
    'Use a form of “have” that matches the subject.','Use “has finished” with one third-person subject and “have finished” with “I”, “you”, “we”, and “they”.'],
  ({person,job},i)=>['Since or for',`${person} has been available to ${job} ___ ${i%2?'three days':'Monday'}.`,i%2?'for':'since',['since','for','during'],
    'Is the phrase a starting point or a length of time?','Use “since” for a starting point and “for” for a duration.'],
  ({doc})=>['Polite requests',`___ you send me a copy of the ${doc}, please?`,'could',['Could','Do','Does'],
    'Pick the modal verb that makes a polite request.','“Could you …, please?” is a polite way to ask someone to do something.'],
  ({job})=>['Future promises',`I promise I ___ ${job} tomorrow.`,'will',['will','was','have'],
    'A promise about tomorrow needs a future form.','Use “will” followed by the base verb to make a promise about the future.'],
  ({doc})=>['Obligation',`We ___ submit the ${doc} before noon. It is required.`,'must',['must','might','could'],
    'The sentence says this is required.','“Must” expresses an obligation. “Might” and “could” express possibility here.'],
  ({person,doc})=>['Useful prepositions',`${person} is responsible ___ the ${doc}.`,'for',['for','of','at'],
    'Think of the usual phrase that follows “responsible”.','Use “responsible for” before a duty, object, or activity.'],
  ({doc})=>['Concession',`___ the ${doc} is short, it covers every item.`,'although',['Although','Despite','Because of'],
    'A full clause follows the blank. It has both a subject and a verb.','“Although” introduces a clause that contrasts with the main idea. “Despite” takes a noun or an “-ing” phrase.'],
  ({doc})=>['Business collocations',`We need to ___ a decision about the ${doc}.`,'make',['make','do','write'],
    'Which verb naturally goes with “a decision”?','“Make a decision” is a common English word combination.'],
  ({item,place})=>['Adverbs of manner',`Please inspect the ${item} ___ in the ${place}.`,'carefully',['careful','carefully','care'],
    'The missing word describes how to inspect.','“Carefully” is an adverb that describes the action. “Careful” is an adjective that describes a person or thing.'],
  ({job})=>['First conditional',`If the delivery ___ on time, we’ll be able to ${job} today.`,'arrives',['arrives','arrive','will arrive'],
    'Use the present simple in the “if” part of a likely future situation.','In the first conditional, use “if” plus the present simple, then “will” in the result clause.']
];

const advanced = [
  ({person,doc})=>['Past perfect',`By the time the meeting started, ${person} ___ already read the ${doc}.`,'had',['had','has','have'],
    'One completed event happened before another past event.','Use “had” plus the past participle for the earlier event.'],
  ({doc})=>['Passive reports',`Yesterday the ${doc} ___ reviewed by the supervisor.`,'was',['was','is','were'],
    'The subject is singular and the review took place yesterday.','The past passive uses “was” or “were” plus the past participle. Here the subject is singular, so use “was reviewed”.'],
  ({job})=>['Second conditional',`If we had more time, we ___ ${job} today.`,'would',['would','will','did'],
    'This is an imagined situation in the present.','Use “if” plus the past simple and “would” plus the base verb for an imagined present or future situation.'],
  ({doc})=>['Third conditional',`We would ___ finished the ${doc} yesterday if the figures had arrived earlier.`,'have',['have','had','has'],
    'You are imagining a past result that did not happen.','The result clause uses “would have” plus the past participle, as in “would have finished”.'],
  ({place,doc})=>['Relative clauses',`The ${place} is the place ___ we keep the ${doc}.`,'where',['where','who','whose'],
    'The clause describes a place.','Use “where” to link a place to what happens there. “Who” refers to people, and “whose” shows possession.'],
  ({person,job})=>['Reported promises',`Yesterday, ${person} promised that the team ___ ${job} the following morning.`,'would',['would','was','had'],
    'The promise was in the past, but the action was still in the future at that time.','“Would” expresses the future from a past point of view.'],
  ({doc})=>['Linking ideas',`The ${doc} was incomplete. ___, we asked for a revised copy.`,'therefore',['Therefore','Although','Meanwhile'],
    'The second sentence is a result of the first.','“Therefore” introduces a result. With this sentence structure, put a comma after it.'],
  ({doc})=>['Polite email wording',`I would appreciate it if you ___ send the ${doc} by Friday.`,'could',['could','to','sending'],
    'A modal is needed before “send”.','“I would appreciate it if you could …” is a polite pattern for professional emails.'],
  ({item})=>['Gerunds after verbs',`We recommend ___ the ${item} before the next shift.`,'checking',['checking','check','to check'],
    'When the next word after “recommend” is a verb, try the “-ing” form.','“Recommend” can be followed directly by an “-ing” verb, as in “recommend checking”.'],
  ({doc})=>['Natural work English',`Please ___ me know when the ${doc} is ready.`,'let',['let','tell','make'],
    'Think of a short, natural way to ask someone to inform you.','“Let me know” means “tell me when you have the information”.']
];

export const lessonDays=90;
export const questionsPerLesson=10;
const phases=[
  ['Build the basics',foundation],
  ['Use English at work',practical],
  ['Write with confidence',advanced]
];

export function englishLesson(day){
  const [title,patterns]=phases[Math.floor((day-1)/scenarios.length)];
  const scenarioDay=(day-1)%scenarios.length;
  const questions=patterns.map((pattern,index)=>{
    // Rotate contexts so each lesson covers different situations instead of repeating one scene.
    const scenarioIndex=(scenarioDay+index*7)%scenarios.length;
    const [topic,prompt,answer,choices,hint,explanation]=pattern(scenarios[scenarioIndex],scenarioIndex);
    const rotate=(day+index*2)%choices.length;
    const ordered=[...choices.slice(rotate),...choices.slice(0,rotate)];
    const completed=prompt.replace('___',(blank,offset)=>offset===0?answer[0].toUpperCase()+answer.slice(1):answer);
    return {topic,prompt,answer,choices:ordered,hint,explanation,completed};
  });
  const first=scenarioDay%questions.length;
  return {title,questions:[...questions.slice(first),...questions.slice(0,first)]};
}

export const englishAnswerKey = text => text.trim().toLowerCase().replace(/[.!?]+$/,'').trim();
