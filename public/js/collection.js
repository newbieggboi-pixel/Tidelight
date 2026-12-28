// The server freezes equipped Limited perks when issuing a cast.
export const costume={worn:[]};
export function dressed(av,w=costume.worn) {
 const a=[...av];
 if(w[0]) { a[9]=0;a[5]=12;a[6]=6;a[7]=12;a[8]=1;a[10]=4; }
 if(w[1]) { a[3]=12;a[4]=8; }
 if(w[2]) a[13]=w[2]===9?5:0;
 if(w[3]) a[14]=6;
 return a;
}
// Render only. Never put the seasonal hat into the stat-bearing equipment save.
export const styledWear=wear=>costume.worn[2]===3 ? {...wear,hat:'santa'} : wear;
