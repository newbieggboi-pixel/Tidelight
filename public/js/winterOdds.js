export function winterOdds({owned,winterWeights}){
 if(!Array.isArray(winterWeights)||winterWeights.length!==8||!winterWeights.every(w=>Number.isInteger(w)&&w>0))return null;
 const pool=winterWeights.map((w,i)=>owned.includes(i+1)?0:w);
 const total=pool.reduce((a,b)=>a+b,0);
 return pool.map(w=>w?Number((100*w/total).toFixed(2))+'%':'ได้รับแล้ว');
}
