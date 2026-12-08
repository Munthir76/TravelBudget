export const currencies=['SAR','USD','EUR','GBP','AED','JPY','TRY','EGP','CAD','AUD','CHF','THB','MYR','INR','KWD','QAR','BHD','OMR'];
export const categories=['Accommodation','Food','Transport','Activities','Shopping','Other'];
export const money=(amount,currency)=>new Intl.NumberFormat('en',{style:'currency',currency,currencyDisplay:'code',maximumFractionDigits:2}).format(amount);
export const round=number=>Math.round((number+Number.EPSILON)*100)/100;
export const positive=value=>Number.isFinite(Number(value))&&Number(value)>0&&Number(value)<=1000000000&&round(Number(value))>0;
export function totals(trip){const spent=round(trip.expenses.reduce((sum,e)=>sum+e.amount,0));return {spent,remaining:round(trip.budget-spent),percent:Math.round(spent/trip.budget*100)}}
export function categoryTotals(expenses){return categories.map(name=>({name,total:round(expenses.filter(e=>e.category===name).reduce((s,e)=>s+e.amount,0))})).filter(c=>c.total>0)}
export const makeId=()=>globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
