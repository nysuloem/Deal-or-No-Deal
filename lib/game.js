import {recordTap,awardPeeks,usePeek} from './hidden.js';
export const MONEY=[.01,1,5,10,25,50,75,100,200,300,400,500,750,1000,5000,10000,25000,50000,75000,100000,200000,300000,400000,500000,750000,1000000];
export {FACT_QUESTIONS as QUESTIONS} from './questions.js';
const fail=m=>{throw Error(m)};
export function createRoom(code,host){let values=[...MONEY];for(let i=values.length-1;i>0;i--){let j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[values[i],values[j]]=[values[j],values[i]];}return {code,host,phase:'lobby',players:[],cases:values.map((value,i)=>({n:i+1,value,open:false})),round:0,used:[],log:[],offerHistory:[],offerSequence:0,revision:0};}
export const active=s=>s.players.filter(p=>p.deal==null);
export const participants=s=>s.players;
export const free=s=>s.cases.filter(c=>!c.open&&!s.players.some(p=>p.case===c.n));
export function challenge(s,kind,q,now){s.kind=kind;s.question=q;s.answers={};s.ranking=[];s.deadline=now+30000;s.phase='challenge';s.used.push(q[0]);}
export const offerPlayers=s=>s.players.filter(p=>p.deal==null&&(s.offerEligible||[]).includes(p.id));
function legacyOffers(s){return (s.log||[]).filter(line=>/^Banker offers \$[\d,.]+$/.test(line)).reverse().map((line,i)=>({id:i+1,amount:Number(line.slice('Banker offers $'.length).replaceAll(',',''))}));}
function recordOffer(s){
 s.offerHistory??=[];
 if(!s.offerHistory.some(row=>row.id===s.offerSequence)){s.offerHistory.push({id:s.offerSequence,round:s.round,amount:s.offer});s.log.unshift(`Banker offers $${s.offer.toLocaleString()}`);}
}
export function previousOffers(s){
 if(!Array.isArray(s.offerHistory)){const rows=legacyOffers(s);return ['banker_call','banker','banker_closed','counteroffer','counter_result'].includes(s.phase)?rows.slice(0,-1).map(r=>r.amount):rows.map(r=>r.amount);}
 const current=['banker','banker_closed','counteroffer','counter_result'].includes(s.phase);
 return s.offerHistory.filter(row=>!current||row.id!==s.offerSequence).map(row=>row.amount);
}
export function bank(s){s.offerHistory??=legacyOffers(s);s.offerSequence=Math.max(s.offerSequence||0,...s.offerHistory.map(row=>row.id),0)+1;s.offerEligible=[...new Set(s.roundOpeners||s.queue?.slice(0,s.turn)||[])].filter(id=>s.players.some(p=>p.id===id&&p.deal==null));s.phase=!offerPlayers(s).length?'banker_closed':s.automatic?'banker_call':'banker';s.passes=[];s.accepted=null;s.pendingCounter=null;s.counterResult=null;s.final=free(s).length<=2;let left=s.cases.filter(c=>!c.open);let factor=Math.min(.95,.38+s.round*.065);s.offer=Math.max(.01,Math.round(left.reduce((a,c)=>a+c.value,0)/left.length*factor/10)*10);if(s.phase==='banker')recordOffer(s);}
export function acceptDeal(s,p,amount){s.offer=amount;p.deal=amount;s.accepted=p.id;s.phase='banker_closed';s.log.unshift(`${p.name} accepted $${s.offer.toLocaleString()}`);if(!active(s).length){s.phase='final_reveal';s.endReason='all_deals';s.revealIndex=0;s.autoAt=null;const best=Math.max(...s.players.map(p=>p.deal));s.winners=s.players.filter(p=>p.deal===best).map(p=>p.id);}}
export function mutate(s,a,token,now=Date.now()){
 let p=s.players.find(p=>p.token===token),host=token===s.host;
 if(a.type==='join'){if(s.phase!=='lobby')fail('This game has started.');if(s.players.length>=12)fail('This room is full.');let name=String(a.name||'').trim().slice(0,30);if(!name)fail('Enter your name.');if(s.players.some(p=>p.token===token))return s; if(!token||token.length<20)fail('Invalid player session.'); if(a.photo&&(!/^data:image\/(jpeg|png|webp);base64,/.test(a.photo)||a.photo.length>180000))fail('Please use a smaller photo.');s.players.push({id:crypto.randomUUID(),token,name,photo:a.photo||'',case:null,deal:null,revealed:false});}
 else if(a.type==='tap'){recordTap(s,p,a,now);}
 else if(a.type==='peek'){usePeek(s,p,a.n,now);}
 else if(a.type==='guess'){if(s.mechanic==='hidden')fail('Tap the box on your phone.');if(!p||!participants(s).some(x=>x.id===p.id)||s.phase!=='challenge'||now>s.deadline||(s.automatic&&now<s.challengeStartsAt))fail('Answers are closed.');if(s.answers[p.id])fail('Your answer is already locked.');let n=Number(a.value);if(a.value===''||!Number.isFinite(n)||Math.abs(n)>1e15)fail('Enter a valid number.');s.answers[p.id]={value:n,time:now,sequence:Object.keys(s.answers).length};}
 else if(a.type==='rank'){if(!host||s.phase!=='challenge')fail('Only the host can reveal answers.');if(now<s.deadline&&participants(s).some(p=>!s.answers[p.id]))fail('Wait for answers or the timer.');if(s.mechanic==='hidden')awardPeeks(s);s.ranking=participants(s).map(p=>{let v=s.answers[p.id];return {id:p.id,distance:v?(s.mechanic==='hidden'?v.distanceSquared:Math.abs(v.value-s.question[1])):null,time:v?.time??Infinity,sequence:v?.sequence??Infinity};}).sort((a,b)=>(a.distance??Infinity)-(b.distance??Infinity)||a.time-b.time||a.sequence-b.sequence||a.id.localeCompare(b.id)).map(x=>x.id);s.phase='ranking';}
 else if(a.type==='begin'){if(!host||s.phase!=='ranking')fail('Not ready.');s.queue=s.kind==='eliminate'?s.ranking.slice(0,Math.min(2,s.ranking.length)):s.kind==='swap'?s.ranking.filter(id=>s.players.find(p=>p.id===id)?.deal==null):s.ranking.slice();s.turn=0;s.phase=s.kind==='initial'?'choose':s.kind==='swap'?'swap':'eliminate';s.picks=0;if(s.kind==='eliminate')s.roundOpeners=[];}
 else if(a.type==='case'){if(!p||s.queue?.[s.turn]!==p.id)fail('It is not your turn.');let c=s.cases.find(c=>c.n===Number(a.n));if(!c||c.open||!free(s).some(x=>x.n===c.n))fail('That case is unavailable.');if(s.phase==='choose'){p.case=c.n;s.turn++;if(s.turn>=s.queue.length)s.phase='ready';}
 else if(s.phase==='eliminate'){if(s.automatic){s.pending={n:c.n,by:p.name,playerId:p.id};s.phase='case_selected';s.revision++;return s;}c.open=true;s.roundOpeners??=[];s.roundOpeners.push(p.id);s.last={n:c.n,value:c.value,by:p.name,playerId:p.id};s.log.unshift(`${p.name} opened case ${c.n}: $${c.value.toLocaleString()}`);s.picks++;s.turn++;s.phase='case_reveal';}
 else if(s.phase==='swap'){p.case=c.n;s.turn++;if(s.turn>=s.queue.length){s.phase='final_reveal';s.revealIndex=0;}}else fail('Cases cannot be chosen now.');}
 else if(a.type==='keep'){if(!p||s.phase!=='swap'||s.queue[s.turn]!==p.id)fail('It is not your turn.');s.turn++;if(s.turn>=s.queue.length){s.phase='final_reveal';s.revealIndex=0;}}
 else if(a.type==='deal'){if(!p||!offerPlayers(s).some(x=>x.id===p.id)||s.phase!=='banker'||s.passes.includes(p.id)||(s.automatic&&now<s.offerOpensAt))fail('This offer is no longer available.');acceptDeal(s,p,s.offer);}
 else if(a.type==='counteroffer'){
 if(!p||s.phase!=='banker'||!offerPlayers(s).some(x=>x.id===p.id)||s.passes.includes(p.id)||(s.automatic&&now<s.offerOpensAt))fail('You cannot counter this offer.');
 if(p.counterUsed)fail('You have already used your counteroffer.');
 const amount=a.amount;if(typeof amount!=='number'||!Number.isFinite(amount)||amount<=s.offer||amount>1000000||Math.abs(amount*100-Math.round(amount*100))>.00001)fail('Enter a counteroffer above the banker’s offer, up to $1,000,000.');
 p.counterUsed=true;s.pendingCounter={playerId:p.id,amount,originalOffer:s.offer};s.counterResult=null;s.phase='counteroffer';
 }
 else if(a.type==='resolve_counter'){
 if(!host||s.phase!=='counteroffer'||!s.pendingCounter)fail('No counteroffer is pending.');
 const counter=s.pendingCounter,player=s.players.find(p=>p.id===counter.playerId),left=s.cases.filter(c=>!c.open),mean=left.reduce((sum,c)=>sum+c.value,0)/left.length;
 const ceiling=Math.min(mean*.95,counter.originalOffer*(1.12+Math.min(s.round||0,8)*.01));
 const accepted=counter.amount<=ceiling;s.counterResult={...counter,accepted};s.pendingCounter=null;
 if(accepted)acceptDeal(s,player,counter.amount);else s.phase='counter_result';
 }
 else if(a.type==='resume_offer'){if(!host||s.phase!=='counter_result')fail('No rejected counteroffer to resume.');s.phase='banker';}
 else if(a.type==='pass'){if(!p||!offerPlayers(s).some(x=>x.id===p.id)||s.phase!=='banker'||(s.automatic&&now<s.offerOpensAt))fail('This offer is closed.');if(!s.passes.includes(p.id))s.passes.push(p.id);if(offerPlayers(s).every(p=>s.passes.includes(p.id)))s.phase='banker_closed';}
 else if(a.type==='next'){if(!host)fail('Host only.');if(s.phase==='case_reveal'){if(s.turn<s.queue.length&&free(s).length>2)s.phase='eliminate';else bank(s);}else if(s.phase==='final_reveal'){let p=s.players[s.revealIndex++];if(!p)fail('All cases are revealed.');p.revealed=true;s.last={n:p.case,value:s.cases.find(c=>c.n===p.case).value,by:p.name,playerId:p.id};if(s.revealIndex>=s.players.length){s.phase='final_case_reveal';let best=Math.max(...s.players.map(p=>p.deal??s.cases.find(c=>c.n===p.case).value));s.winners=s.players.filter(p=>(p.deal??s.cases.find(c=>c.n===p.case).value)===best).map(p=>p.id);}}else fail('No reveal to continue.');}
 else if(a.type==='open'&&host&&s.phase==='case_selected'){let c=s.cases.find(c=>c.n===s.pending.n);c.open=true;s.roundOpeners??=[];s.roundOpeners.push(s.pending.playerId||s.queue[s.turn]);s.last={n:c.n,value:c.value,by:s.pending.by,playerId:s.pending.playerId||s.queue[s.turn]};s.pending=null;s.picks++;s.turn++;s.phase='case_reveal';}
 else if(a.type==='offer'&&host&&s.phase==='banker_call'){s.phase='banker';if(!Array.isArray(s.offerHistory)){s.offerHistory=legacyOffers(s).slice(0,-1);s.offerSequence=(s.offerHistory.at(-1)?.id||0)+1;}recordOffer(s);}
 else if(a.type==='finish'){if(!host||s.phase!=='final_case_reveal')fail('The final case has not finished.');s.phase='finished';}
 else if(a.type==='close_offer'&&host&&s.phase==='banker'){s.phase='banker_closed';}
 else fail('Unknown action.');
 s.revision++;return s;
}
export function publicState(s,token){
 const host=token===s.host,me=s.players.find(p=>p.token===token),{hiddenChallenge,...rest}=s;
 const hide=s.phase==='challenge';
 return {...rest,previousOffers:previousOffers(s),serverNow:Date.now(),offer:s.phase==='banker_call'?undefined:s.offer,host:undefined,isHost:host,
 players:s.players.map(({token:secret,peekCredits,peeks,...p})=>({...p,isMe:secret===token,value:p.revealed?s.cases.find(c=>c.n===p.case)?.value:undefined})),
 cases:s.cases.map(c=>({...c,value:c.open?c.value:undefined})),
 target:hiddenChallenge?{id:hiddenChallenge.id,size:hiddenChallenge.size,objectSize:hiddenChallenge.objectSize,...(hide?{}:{x:hiddenChallenge.x,y:hiddenChallenge.y,object:hiddenChallenge.object,hitRadius:hiddenChallenge.hitRadius})}:undefined,
 myTap:me&&s.answers?.[me.id]?{x:s.answers[me.id].x,y:s.answers[me.id].y}:undefined,
 myPeek:me?{credits:me.peekCredits||0,history:me.peeks||[],ready:!!me.case}:undefined,
 question:s.question?[s.question[0],...(hide?[]:s.question.slice(1))]:undefined,
 answers:hide?Object.fromEntries(Object.keys(s.answers).map(k=>[k,{submitted:true}])):s.answers};
}

