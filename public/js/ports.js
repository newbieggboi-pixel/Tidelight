// The town is a view of an unlocked fishing zone, never a new save field.
export const ports={
 pond:{id:'pond',name:'หมู่บ้านต้นน้ำ'},
 reef:{id:'reef',name:'เกาะปะการัง',spots:{
  pier:[480,444,1],sail:[423,442,-1],wear:[480,444,1],
  quest:[790,380,1],sell:[588,380,1],store:[697,380,-1],
  shop:[486,282,1],museum:[290,282,-1],bed:[676,282,1],merch:[365,382,-1]
 }},
 sea:{id:'sea',name:'เกาะพายุ',spots:{
  pier:[490,440,1],sail:[550,440,1],wear:[490,440,1],
  quest:[189,378,-1],sell:[287,378,1],store:[401,378,-1],
  shop:[670,288,1],museum:[497,288,1],bed:[291,288,-1],merch:[534,378,1]
 }}
};
export const harbor={id:'pond',spots:null};
