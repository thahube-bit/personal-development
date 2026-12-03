// The English headline and reflection are editorial text inspired by the linked verse.
const entries = [
  ['94/5','Hold on to hope in hard times.','Choose one step you can take today, even if the whole problem feels too big.'],
  ['2/153','Meet difficulty with patience and prayer.','Before reacting to a stressful moment, pause and pray.'],
  ['14/7','Make time for gratitude.','Write down one blessing you overlooked yesterday.'],
  ['20/114','Ask Allah to increase you in knowledge.','Spend a few minutes learning a skill you can put to use.'],
  ['53/39','Give attention to the effort you can make.','Set aside a short, focused session for your most important goal.'],
  ['3/159','Decide with care and put your trust in Allah.','Seek advice, make a decision, and take the next step.'],
  ['25/67','Spend with balance.','Review one spending category and choose a limit you can keep.'],
  ['17/26','Give others their due and avoid waste.','Use what you already own before buying a replacement.'],
  ['59/18','Make time to consider what you are preparing for.','Review one choice you made this week and decide what you would repeat.'],
  ['39/53','Keep hope in Allah’s mercy.','If you fell short yesterday, choose one action you can correct today.'],
  ['49/12','Be careful with assumptions about others.','Ask a clear question before interpreting someone’s intentions.'],
  ['16/90','Practice justice and good conduct.','Look for one small way to treat someone fairly today.'],
  ['31/19','Speak with moderation.','In your next difficult conversation, slow down and lower your voice.'],
  ['2/261','Make generosity part of your plans.','Set aside something you can share, even if the amount is small.']
];
export function dailyQuote(day) {
  const days = Math.floor((Date.parse(day) - Date.parse('2026-12-03')) / 86400000);
  const [ref, text, reflection] = entries[((days % entries.length) + entries.length) % entries.length];
  return {ref:ref.replace('/',':'), url:'https://quran.com/'+ref, text, reflection};
}
