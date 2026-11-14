import {usesDifference,scoreFor,caseValue,differenceText} from '../lib/scoring.js';
const cash=(n:number)=>'$'+Number(n).toLocaleString('en-CA');
export default function WinnerResult({state}:{state:any}){
 const winners=state.players.filter((p:any)=>state.winners.includes(p.id));
 return <><h2>{winners.map((p:any)=>p.name).join(' & ')} {winners.length>1?'SHARE THE WIN':'WINS'}</h2>
 {usesDifference(state)?<>
  <strong>{differenceText(scoreFor(state,winners[0]))}</strong>
  <p className="differenceRule">Deal − own case value · higher difference wins</p>
  <table className="resultComparison"><thead><tr><th>Player</th><th>Payout</th><th>Own case</th><th>Difference</th></tr></thead><tbody>{state.players.map((p:any)=><tr key={p.id} className={state.winners.includes(p.id)?'winningDifference':''}><td>{p.name}</td><td>{cash(p.deal??caseValue(state,p))}</td><td>{cash(caseValue(state,p))}</td><td>{differenceText(scoreFor(state,p))}</td></tr>)}</tbody></table>
 </>:<strong>{cash(Math.max(...state.players.map((p:any)=>p.deal??p.value)))}</strong>}
 </>;
}
