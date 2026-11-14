import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreFor,winningIds} from '../lib/scoring.js';
import {createRoom,mutate,publicState,acceptDeal} from '../lib/game.js';
import {hostLine,automaticAction} from '../lib/show.js';
const game=rows=>({players:rows.map(([deal,value],i)=>({id:String(i),deal,value})),cases:[]});
for(const [label,rows,winners] of [
 ['lower payout can win',[[30000,5000],[50000,40000]],['0']],
 ['absolute dollar gain determines winner',[[5000,100],[30000,10000]],['1']],
 ['both negative',[[10000,50000],[20000,75000]],['0']],
 ['keeping case scores zero',[[null,100000],[50000,75000]],['0']],
 ['equal gains share win',[[30000,5000],[50000,25000]],['0','1']],
 ['cents compare exactly',[[1,.01],[100,99.01]],['0','1']],
 ['three players keep payout rule',[[30000,1],[50000,750000],[40000,5]],['1']]
])test(label,()=>assert.deepEqual(winningIds(game(rows)),winners));
test('kept case score is zero',()=>{const s=game([[null,750000],[30000,5]]);assert.equal(scoreFor(s,s.players[0]),0)});
test('both reveals precede two-player winner, including persisted old winner',()=>{
 const host='host-session-123456789012345',s=createRoom('SCORE1',host);
 for(let i=0;i<2;i++)mutate(s,{type:'join',name:'Player '+i},'player-session-123456789012345-'+i);
 s.players.forEach((p,i)=>p.case=i+1);s.cases[0].value=5000;s.cases[1].value=40000;
 s.players[0].deal=30000;acceptDeal(s,s.players[1],50000);
 assert.deepEqual(s.winners,[]);s.winners=[s.players[1].id];
 const before=publicState(s,'viewer');assert.deepEqual(before.winners,[]);assert(before.players.every(p=>p.value===undefined));assert.doesNotMatch(hostLine(s),/Player [01] wins/);
 mutate(s,{type:'next'},host);assert.deepEqual(publicState(s,'viewer').winners,[]);
 mutate(s,{type:'next'},host);assert.deepEqual(s.winners,[s.players[0].id]);assert.match(hostLine(s),/Player 0 wins/);assert.match(hostLine(s),/25,000/);
 s.automatic=true;s.autoAt=1;assert.deepEqual(automaticAction(s,1e15),{type:'finish'});mutate(s,{type:'finish'},host);assert.deepEqual(publicState(s,'viewer').winners,[s.players[0].id]);
});
