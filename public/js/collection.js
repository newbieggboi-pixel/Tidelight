// Only modify render copies. Equipment, perks and inventory remain server-owned.
export const costume={worn:[]};
export const showcase=[1,2,3];
export function dressed(av,w=costume.worn) {
 const a=[...av];
 if(w[0]===1) {a[9]=0;a[5]=12;a[7]=12;a[8]=1;a[11]=3;}
 if(w[2]) a[13]=w[2]===9?5:0;
 if(w[3]) a[14]=0;
 return a;
}
export function styledWear(wear,w=costume.worn){
 return {...wear,coat:w[0]===1,bob:w[1]===2,cap:w[2]===3,pearl:w[3]===4,
  hat:w[2]===3?'':wear.hat};
}
