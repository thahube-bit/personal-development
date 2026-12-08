// Original reflections and actions, written for the copy practice.
const themes = [
  ['Sincerity', [
    'A good deed begins with a sincere intention.',
    'Seek the pleasure of Allah even when no one notices your effort.',
    'The quiet good you do can shape the person you become.',
    'Be the same honest person in private and in public.',
    'Give your best effort even when someone else gets the credit.',
    'A small act done sincerely is worth doing well.',
    'Start good work with a clear intention and finish it with care.',
    'Let your actions express the goodness you hope to grow in your heart.'
  ], [
    'Pause before you begin and reflect on why you are doing it.',
    'Do one helpful thing today without announcing it.',
    'Give your full attention to the task in front of you.',
    'Take a moment to renew your intention.',
    'Thank someone whose effort often goes unnoticed.',
    'Choose one small act of goodness and do it carefully.',
    'Keep one good deed between you and Allah.',
    'Ask yourself what would make your next action sincere.'
  ]],
  ['Mercy', [
    'A gentle word can make a difficult day easier.',
    'Treat people with the kindness you hope to receive.',
    'Mercy begins when we notice what another person may be carrying.',
    'Listening patiently is one way to show kindness.',
    'Your strength can bring comfort to someone who feels alone.',
    'Correct a mistake with care and protect the dignity of the person.',
    'Gentleness can reach a heart that anger would push away.',
    'Compassion can be as simple as making time for someone.'
  ], [
    'Ask how someone is and make time for the answer.',
    'Choose a gentle tone in your next conversation.',
    'Give someone room to explain what happened.',
    'Offer help to someone who seems overwhelmed.',
    'Let someone finish speaking before you reply.',
    'Send a kind message to someone who has had a hard day.',
    'Look for a kind way to say what needs to be said.',
    'Notice one chance to be a little more patient with someone.'
  ]],
  ['Patience', [
    'Patience grows when we pause before we speak.',
    'A difficult moment is a chance to practise self-control.',
    'Trust Allah and take the next step you are able to take.',
    'Steady effort can carry you through an uncertain day.',
    'Waiting becomes easier when you use the time well.',
    'Slow progress still counts when you keep moving.',
    'Meet a setback with patience and look for what you can learn.',
    'A calm response gives you time to choose wisely.'
  ], [
    'Take a slow breath before you answer.',
    'Break one hard task into a small first step.',
    'Give yourself time to learn from one mistake.',
    'Choose a useful task while you wait.',
    'Ask Allah for patience and take one practical step.',
    'Notice when you feel rushed and slow down for a moment.',
    'Finish one small thing you have been putting off.',
    'Think about which part of a problem you can change today.'
  ]],
  ['Gratitude', [
    'Gratitude helps us notice goodness in ordinary days.',
    'Thank Allah for blessings you might otherwise overlook.',
    'A grateful heart notices the people who make life easier.',
    'Remember the help you received when you celebrate a success.',
    'An ordinary meal is worth a moment of gratitude.',
    'Gratitude can inspire us to care for what we have.',
    'A brief thank you can make another person feel seen.',
    'Notice what is good while you work to improve what is difficult.'
  ], [
    'Name one blessing you received today.',
    'Thank someone for something specific they did.',
    'Take a quiet moment to appreciate a simple comfort.',
    'Remember a person who helped you learn.',
    'Care for something useful you already have.',
    'Share one good thing about your day with a friend.',
    'Pause after your next meal and give thanks.',
    'Write a short note of gratitude before you sleep.'
  ]],
  ['Honesty', [
    'Trust grows when our words and actions agree.',
    'An honest answer is valuable even when it is difficult to give.',
    'Keep your promises and speak up when you cannot meet them.',
    'An honest mistake is easier to correct when you admit it early.',
    'Choose words that are both truthful and kind.',
    'Take care of what others have placed in your hands.',
    'A fair decision becomes easier when you listen to both sides.',
    'Admitting that you are unsure can be an act of honesty.'
  ], [
    'Check a fact before passing it on.',
    'Give a clear update on a promise you made.',
    'Admit one thing you still need to learn.',
    'Correct a small error as soon as you notice it.',
    'Give credit to the person who did the work.',
    'Return something that someone lent you.',
    'Pause to make sure your next promise is one you can keep.',
    'Speak plainly and respectfully in your next difficult conversation.'
  ]],
  ['Forgiveness', [
    'A sincere apology can begin to repair trust.',
    'Leaving room for forgiveness can ease the weight of resentment.',
    'Recognise a wrong and take a step toward making it right.',
    'Regret can become useful when it leads to better action.',
    'You can be firm about a boundary and still speak with mercy.',
    'When you fall short, turn to Allah and try again.',
    'Give people a fair chance to show that they can change.',
    'Let go of the desire to embarrass someone who made a mistake.'
  ], [
    'Apologise clearly if you have spoken harshly.',
    'Think of one thing you can do to repair a mistake.',
    'Let a small irritation pass without repeating it to others.',
    'Ask Allah for forgiveness and choose a better response.',
    'Take a quiet moment before responding to a hurt feeling.',
    'Notice when someone makes a sincere effort to improve.',
    'Write down one lesson you learned from a mistake.',
    'Call to mind a time someone was patient with your mistake.'
  ]],
  ['Humility', [
    'There is something to learn from a person who sees things differently.',
    'A humble person can accept good advice from anyone.',
    'Knowing your strengths leaves room to admit your limits.',
    'Share what you know with respect for what others know.',
    'Welcome a useful correction as a chance to improve.',
    'Remember that others helped you reach where you are today.',
    'You can be confident and still ask a sincere question.',
    'Be willing to learn even when you are the most experienced person in the room.'
  ], [
    'Ask someone how they would approach a task.',
    'Listen to a suggestion before making up your mind.',
    'Thank someone who corrects you kindly.',
    'Try saying that you need help when you really do.',
    'Learn one useful thing from a colleague today.',
    'Share what you learned without talking down to anyone.',
    'Let someone else lead a task they know well.',
    'Take a moment to remember who taught you a useful skill.'
  ]],
  ['Generosity', [
    'Generosity includes giving your time and attention.',
    'A useful act of help can mean more than a costly gift.',
    'Sharing knowledge can make another person more confident.',
    'Give what you can with respect for the person receiving it.',
    'A generous heart looks for chances to make work lighter for others.',
    'Offer help in a way that protects the dignity of the person.',
    'A small act of service can be a good use of a busy day.',
    'Give willingly when you have something useful to share.'
  ], [
    'Show someone a skill you know.',
    'Offer to help with one task you can do well.',
    'Make time for a person who needs to talk.',
    'Share something useful with a colleague.',
    'Help before you are asked if you can do so respectfully.',
    'Save a little time in your day to help someone else.',
    'Ask someone what kind of help would be useful.',
    'Look for a small way to serve someone today.'
  ]]
];

export const wisdomCopies=3;

export function dailyWisdom(day){
  const elapsed=(Date.parse(day)-Date.UTC(2026,11,8))/86400000;
  const themeCount=themes.length;
  const lessonsPerRound=themeCount*themes[0][1].length;
  const cycle=Math.floor(elapsed/lessonsPerRound);
  const slot=((elapsed%lessonsPerRound)+lessonsPerRound)%lessonsPerRound;
  const [theme,reflections,actions]=themes[slot%themeCount];
  const index=Math.floor(slot/themeCount);
  const actionIndex=((index+cycle)%actions.length+actions.length)%actions.length;
  return {theme,text:reflections[index]+' '+actions[actionIndex]};
}

export function wisdomCorrection(expected,entry){
  const typed=entry.trim();
  if(!typed)return 'Type the reflection above to begin.';
  if(typed===expected)return '';
  const index=[...expected].findIndex((character,i)=>character!==typed[i]);
  if(index===-1)return 'Check the end of your copy. There are extra characters after the last sentence.';
  const character=expected[index];
  const hint=character===' '?'a space':`“${character}”`;
  return typed.length<=index
    ? `Keep going. The next character is ${hint}.`
    : `Check character ${index+1}. It should be ${hint}.`;
}
