import test from 'node:test';
import assert from 'node:assert/strict';
import {bank,createRoom,mutate,publicState,previousOffers} from '../lib/game.js';
const host='host-history-session-123456789';
function setup(){const s=createRoom('HISTORY',host);mutate(s,{type:'join',name:'Alex'},'player-history-session-123456');s.players[0].case=1;s.roundOpeners=[s.players[0].id];s.automatic=true;s.round=1;return s;}
test('only announced offers enter the recap and the next offer remains concealed during calls',()=>{
 const s=setup();bank(s);const first=s.offer;assert.equal(s.phase,'banker_call');assert.deepEqual(publicState(s,'viewer').previousOffers,[]);assert.equal(publicState(s,'viewer').offer,undefined);assert(!s.log.some(line=>line.startsWith('Banker offers')));
 mutate(s,{type:'offer'},host);assert.deepEqual(previousOffers(s),[]);assert.equal(s.offerHistory.length,1);const restored=JSON.parse(JSON.stringify(s));restored.round++;bank(restored);assert.deepEqual(publicState(restored,'viewer').previousOffers,[first]);assert.equal(publicState(restored,'viewer').offer,undefined);
 mutate(restored,{type:'offer'},host);assert.deepEqual(previousOffers(restored),[first]);mutate(restored,{type:'close_offer'},host);assert.equal(restored.offerHistory.length,2);
});
test('identical amounts in different rounds are retained and counteroffers do not add duplicate offers',()=>{
 const s=setup();bank(s);mutate(s,{type:'offer'},host);const amount=s.offer;bank(s);mutate(s,{type:'offer'},host);assert.equal(s.offer,amount);assert.deepEqual(previousOffers(s),[amount]);
 s.phase='counteroffer';s.pendingCounter={amount:amount+10};assert.deepEqual(previousOffers(s),[amount]);assert.equal(s.offerHistory.length,2);
});
test('existing rooms recover prior offers from their old logs without disclosing the pending one',()=>{
 const s={phase:'banker_call',log:['Banker offers $30,000','Alex opened case 4: $1','Banker offers $17,000','Banker offers $26,000']};assert.deepEqual(previousOffers(s),[26000,17000]);
});
test('a round without eligible players does not add an unoffered amount to history',()=>{
 const s=setup();bank(s);mutate(s,{type:'offer'},host);const amount=s.offer;s.players[0].deal=100;bank(s);assert.equal(s.phase,'banker_closed');assert.equal(s.offerHistory.length,1);assert.deepEqual(previousOffers(s),[amount]);
});
