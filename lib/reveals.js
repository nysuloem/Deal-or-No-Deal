import {caseDress} from './stage.js';
// Footage tiers follow prize size; host commentary separately follows the opener’s strategy.
export const reactionTier=value=>value<=1000?'small':value>=100000?'large':'medium';
export const REVEALS=[
 {src:'/media/reveal-white-300000.mp4',dress:'white',originalAmount:300000,revealMs:2850,frontEndMs:3050,aspect:960/592,closed:[31,58,27,32],plate:[29,66,31,17],closedTrack:[[0,31,58,27,32],[1500,31,58,27,32],[2150,27,63,36,32],[2700,27,74,36,26],[2850,27,76,36,24],[2950,27,89,36,11],[3050,27,99,36,1]]},
 {src:'/media/reveal-white-75.mp4',dress:'white',originalAmount:75,revealMs:1800,frontEndMs:2070,aspect:960/664,closed:[28,60,25,33],plate:[22.5,67,34,18],closedTrack:[[0,28,60,25,33],[1000,28,60,25,33],[1600,27,66,26,32],[1850,26,79,26,20],[1970,26,89,26,11],[2070,26,99,26,1]]},
 {src:'/media/reveal-white-10.mp4',dress:'white',originalAmount:10,revealMs:1800,frontEndMs:1980,aspect:960/640,closed:[24,59,24,32],plate:[20,63,33,17],closedTrack:[[0,24,59,24,32],[1000,24,59,24,32],[1500,22,65,26,31],[1700,21,70,27,30],[1800,21,74,27,26],[1900,21,90,27,10],[1980,21,99,27,1]]},
 {src:'/media/reveal-blue-300000.mp4',originalAmount:300000,revealMs:100,closed:[23,33,38,61],plate:[26.5,60.5,31,18]},
 {src:'/media/reveal-blue-25.mp4?v=2',originalAmount:25,revealMs:1100,closed:[27,54,34,42],plate:[30,69,28,16]},
 {src:'/media/reveal-blue-50.mp4?v=2',originalAmount:50,revealMs:1050,closed:[25,49,35,47],plate:[28.5,62.5,28,17]},
 {src:'/media/reveal-20.mp4',originalAmount:10000,revealMs:1150,closed:[29,60,29,34],plate:[29,66,26,18]},
 {src:'/media/reveal-15.mp4',originalAmount:500000,revealMs:1050,closed:[28,62,27,30],plate:[26,59,30,18]},
 {src:'/media/reveal-5.mp4',originalAmount:200000,revealMs:1450,closed:[32,62,22,38],plate:[29,69,27,17]},
 {src:'/media/reveal-21.mp4',originalAmount:50000,revealMs:600,closed:[27,70,34,30],plate:[30,64,31,17]},
 {src:'/media/reveal-penny.mp4?v=3',originalAmount:.01,revealMs:2100,closed:[26,58,29,35],plate:[28.5,69.5,26,17]},
 {src:'/media/reveal-300.mp4',originalAmount:300,revealMs:400,closed:[5,65,47,35],plate:[4.4,78.2,51.6,21.8]}
].map(c=>({...c,dress:c.dress||(c.src.includes('blue-')?'blue':'red')}));
export function selectReveal(s){const value=s.last?.value,dress=caseDress(s.last?.n);
 const prizeTier=reactionTier(value);
 const finalReveal=s.phase==='final_reveal'||s.phase==='final_case_reveal';
 // A small elimination is good news. For a held case, a large prize is good news.
 const clipTier=finalReveal&&prizeTier!=='medium'?(prizeTier==='large'?'small':'large'):prizeTier;
 const pool=dress?REVEALS.filter(c=>c.dress===dress):REVEALS;
 const tier=pool.filter(c=>reactionTier(c.originalAmount)===clipTier);
 const exact=tier.filter(c=>c.originalAmount===value);
 // Dress continuity takes priority. Blue and white have no medium-prize clip;
 // use the nearest original amount rather than changing dress colour.
 const nearest=Number.isFinite(value)?pool.reduce((a,c)=>Math.abs(Math.log1p(c.originalAmount)-Math.log1p(value))<Math.abs(Math.log1p(a.originalAmount)-Math.log1p(value))?c:a):null;
 const candidates=exact.length?exact:Number.isFinite(value)?tier.length?tier:[nearest]:pool;
 const usage=s.revealUsage??={};const least=Math.min(...candidates.map(c=>usage[c.src]||0));let choices=candidates.filter(c=>(usage[c.src]||0)===least);if(choices.length>1)choices=choices.filter(c=>c.src!==s.revealClip?.src);const selected=choices[Math.floor(Math.random()*choices.length)];usage[selected.src]=(usage[selected.src]||0)+1;s.revealUsage=usage;s.revealClip=selected;return selected;}


// Measured overlays move with the face of the opening case in the new clips.
export function revealRect(clip,timeMs,layer=timeMs>=clip.revealMs?'plate':'closed'){
 const revealed=layer==='plate',track=revealed?clip.plateTrack:clip.closedTrack;
 if(!track?.length)return revealed?clip.plate:clip.closed;
 if(timeMs<=track[0][0])return track[0].slice(1);
 for(let i=1;i<track.length;i++)if(timeMs<track[i][0]){const a=track[i-1],b=track[i],t=(timeMs-a[0])/(b[0]-a[0]);return a.slice(1).map((v,j)=>v+(b[j+1]-v)*t);}
 return track.at(-1).slice(1);
}
