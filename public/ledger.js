export const dateKey = (date = new Date()) => new Intl.DateTimeFormat('en-CA', {timeZone:'Indian/Maldives', year:'numeric', month:'2-digit', day:'2-digit'}).format(date);
export const empty = () => ({goals:[], habits:[], journal:[], accounts:[], transactions:[], budgets:[], savings:[], hidden:false});
export const currencies = ['MVR', 'USD'];
export const currencyOf = record => record?.currency ?? 'MVR';
export const accountsBalance = (account, transactions) => transactions.reduce((sum, t) => sum + (t.account === account.id ? (t.type === 'income' ? t.amount : -t.amount) : 0) + (t.type === 'transfer' && t.destination === account.id ? t.amount : 0), account.opening);
export const monthly = (transactions, month) => {
  const result = { income:0, expense:0, categories:new Map() };
  for (const t of transactions.filter(t => t.date.startsWith(month))) {
    if (t.type === 'transfer') continue;
    result[t.type] += t.amount;
    if (t.type === 'expense') result.categories.set(t.category, (result.categories.get(t.category) || 0) + t.amount);
  }
  return result;
};
export const savedFor = (id, transactions) => transactions.reduce((total,t) => total + (t.goal === id ? t.amount * (t.direction === 'withdrawal' ? -1 : 1) : 0), 0);
const label = (v, max = 120) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const optional = (v, max = 500) => typeof v === 'string' && v.length <= max;
const date = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
const month = v => typeof v === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(v);
const money = (v, min = 1) => Number.isSafeInteger(v) && v >= min && v <= 100000000000;
export function validate(d) {
  if (!d || typeof d.hidden !== 'boolean') return false;
  for (const k of Object.keys(empty()).filter(k => k !== 'hidden')) {
    if (!Array.isArray(d[k]) || d[k].length > 5000 || !d[k].every(x => x && label(x.id, 48)) || new Set(d[k].map(x=>x.id)).size !== d[k].length) return false;
  }
  const accounts = new Map(d.accounts.map(a=>[a.id,a]));
  const accountCurrency = id => currencyOf(accounts.get(id));
  const savings = new Map(d.savings.map(a=>[a.id,a]));
  return d.accounts.every(a=>currencies.includes(currencyOf(a)) && label(a.title) && ['Cash','Bank','Savings'].includes(a.kind) && money(a.opening,-100000000000) && typeof a.archived === 'boolean')
    && d.transactions.every(t=>['income','expense','transfer'].includes(t.type) && money(t.amount) && date(t.date) && accounts.has(t.account)
      && (t.type==='transfer' ? accounts.has(t.destination) && t.account!==t.destination && accountCurrency(t.account)===accountCurrency(t.destination) : label(t.category))
      && optional(t.note) && (!t.goal || savings.has(t.goal) && currencyOf(savings.get(t.goal))===accountCurrency(t.account) && ['contribution','withdrawal'].includes(t.direction)))
    && d.budgets.every(b=>currencies.includes(currencyOf(b)) && month(b.month) && label(b.category) && money(b.amount))
    && new Set(d.budgets.map(b=>JSON.stringify([b.month,b.category,currencyOf(b)]))).size===d.budgets.length
    && d.savings.every(s=>currencies.includes(currencyOf(s)) && label(s.title) && money(s.amount) && (!s.due || date(s.due)))
    && d.goals.every(g=>label(g.title) && label(g.category) && optional(g.next) && (!g.due || date(g.due)) && Number.isInteger(g.progress) && g.progress>=0 && g.progress<=100 && typeof g.archived==='boolean')
    && d.journal.every(j=>date(j.date) && label(j.note,10000))
    && d.habits.every(h=>label(h.title) && date(h.start) && Array.isArray(h.days) && h.days.length>0 && h.days.every(n=>Number.isInteger(n) && n>=0 && n<=6)
      && (h.time===undefined||typeof h.time==='string'&&(h.time===''||/^([01]\d|2[0-3]):[0-5]\d$/.test(h.time)))
      && (h.reminder===undefined||typeof h.reminder==='boolean'&&(!h.reminder||!!h.time))
      && Array.isArray(h.logs) && h.logs.every(x=>date(x) && scheduled(h,x)) && new Set(h.logs).size===h.logs.length);
}
export const shift = (day,n) => new Date(Date.parse(day)+86400000*n).toISOString().slice(0,10);
export const scheduled = (h,day) => day>=h.start && h.days.includes(new Date(day).getUTCDay());
export function habitStats(h,today) {
  const logs = new Set(h.logs);
  const period = (offset,count) => {
    const days = Array.from({length:count},(_,i)=>shift(today,-i-offset)).filter(d=>scheduled(h,d));
    const complete = days.filter(d=>logs.has(d)).length;
    return { complete, total:days.length, percent:days.length?Math.round(100*complete/days.length):null };
  };
  let streak=0;
  for(let day=today;day>=h.start;day=shift(day,-1)){
    if(!scheduled(h,day)) continue;
    if(!logs.has(day)){if(day===today) continue; break;}
    streak++;
  }
  return { streak, current:period(1,7), previous:period(8,7), month:period(1,30) };
}
