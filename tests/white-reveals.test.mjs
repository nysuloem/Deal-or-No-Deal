import test from 'node:test';
import assert from 'node:assert/strict';
import {caseDress} from '../lib/stage.js';
import {REVEALS,selectReveal,revealRect} from '../lib/reveals.js';
test('all white stage models use the new white footage at every prize value',()=>{
 for(const n of [5,6,11,12,13,20,25,26]){assert.equal(caseDress(n),'white');for(const value of [.01,10,75,1000,25000,300000,1000000])assert.equal(selectReveal({last:{n,value}}).dress,'white');}
 assert.equal(REVEALS.filter(c=>c.dress==='white').length,3);
});
test('tracked fronts stay inside their footage and amount masks appear without a fade',()=>{
 for(const clip of REVEALS.filter(c=>c.dress==='white'))for(let ms=0;ms<=4000;ms+=10){const rect=revealRect(clip,ms);assert.equal(rect.length,4);assert(rect.every(Number.isFinite));const [x,y,w,h]=rect;assert(x>=0&&y>=0&&x+w<=100&&y+h<=100);}
 const clip=REVEALS.find(c=>c.originalAmount===75&&c.dress==='white');assert.notDeepEqual(revealRect(clip,1000),revealRect(clip,1800));assert.deepEqual(revealRect(clip,clip.revealMs),clip.plate);assert(clip.frontEndMs>clip.revealMs);
});
