// Only modify render copies. Equipment, perks and inventory remain server-owned.
export const costume={worn:[]};
export const showcase=[1,2,3];
export function dressed(av,w=costume.worn) {
 const a=[...av];
 if(w[0]===1) {a[9]=0;a[5]=12;a[6]=6;}
 if(w[1]===2){a[3]=8;a[4]=8;}
 if(w[2]) a[13]=w[2]===9?5:4;
 if(w[3]) a[14]=4;
 return a;
}
export function styledWear(wear,w=costume.worn){
 return {...wear,coat:w[0]===1,cap:w[2]===3,pearl:w[3]===4,
  hat:w[2]===3?'':wear.hat};
}
