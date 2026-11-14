export default function PreviousOffers({offers}:{offers:number[]}){
 if(!offers.length)return null;
 return <aside className="previousOffers" aria-label="Previous banker offers">
  <h3>PREVIOUS OFFERS</h3>
  <ol>{offers.map((amount,index)=><li key={index} aria-label={'Previous offer '+(index+1)+': $'+amount.toLocaleString('en-CA')}><span aria-hidden="true">$</span><strong>{amount.toLocaleString('en-CA')}</strong></li>)}</ol>
 </aside>;
}
