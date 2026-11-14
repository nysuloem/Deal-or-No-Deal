export const usesDifference=s=>s.players?.length===2;
export const caseValue=(s,p)=>Number.isFinite(p.value)?p.value:s.cases?.find(c=>c.n===p.case)?.value;
export function scoreFor(s,p){
 const value=caseValue(s,p),payout=p.deal??value;
 if(!Number.isFinite(payout))return null;
 if(!usesDifference(s))return payout;
 if(!Number.isFinite(value))return null;
 return (Math.round(payout*100)-Math.round(value*100))/100;
}
export function winningIds(s){
 const rows=s.players.map(p=>({id:p.id,score:scoreFor(s,p)}));
 if(!rows.length||rows.some(row=>row.score===null))return [];
 const best=Math.max(...rows.map(row=>row.score));
 return rows.filter(row=>row.score===best).map(row=>row.id);
}
export const differenceText=n=>(n<0?'−$':n>0?'+$':'$')+Math.abs(n).toLocaleString('en-CA');
