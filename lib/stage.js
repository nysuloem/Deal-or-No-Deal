// Measured against the 1761 × 891 stage artwork. Each overlay fits its own case.
const geometry=[
 [284,511,64,49],[408,509,59,47],[522,507,57,45],[630,505,55,44],[729,502,53,43],[827,501,51,42],
 [167,431,59,43],[287,431,57,42],[398,432,55,41],[508,431,53,40],[601,431,51,40],[696,431,49,39],[783,432,48,39],
 [76,359,52,39],[190,361,50,39],[297,363,49,38],[401,367,47,37],[496,369,46,36],[583,372,44,35],[673,373,43,35],
 [103,304,50,38],[201,309,48,37],[305,312,47,36],[400,315,45,35],[490,318,43,34],[573,321,41,33]
];
const white=new Set([6,9,23]);
const blue=new Set([1,3,5,7,9,11,13,14,17,19,21,23,25]);
export const STAGE_CASES=geometry.map(([x,y,width,height],i)=>({n:i+1,x,y,width,height,dress:white.has(i+1)?'white':blue.has(i+1)?'blue':'red'}));
export const caseDress=n=>STAGE_CASES.find(c=>c.n===n)?.dress;

