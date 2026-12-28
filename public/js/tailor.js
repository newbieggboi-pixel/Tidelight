// Pixel coordinates in a 64 x 92 pose. Keep the palm, soles and crown independent.
export function rig(pose,bob,swing) {
  const profile=pose===5;
  return {
    crown:12+bob, chin:50+bob, shoulder:54+bob, waist:64+bob,
    left: profile?30:22, right:profile?34:41,
    hands: profile?[30-Math.round(6*swing),34+Math.round(6*swing)]:[19,44]
  };
}
const ink=[28,16,48], garnet=[108,14,54], red=[186,24,54], light=[243,54,61],
  gold=[250,177,52],shine=[255,237,142], snow=[255,249,239], shade=[193,177,225],
  belt=[53,30,54], lining=[47,37,76];
export function captain({P,box,cap,body,side,bk,fish,joy,lift,s,cs}) {
  const y=body.shoulder;
  // The split tails sit above the trousers but behind the sleeves.
  for(let row=0;row<22;row++){
    const half=(side?6:9)+(row>11?Math.floor((row-10)/3):row<3?1:0);
    const drift=row>12?Math.round(cs*(row-12)/6):0;
    for(let dx=-half;dx<half;dx++){
      const edge=half-Math.abs(dx+.5),inner=Math.abs(dx+.5);
      const cut=!bk&&row>12&&inner<(row-12)*.51;
      let col=edge<1||row===21?ink:row>=18?row===20?shade:snow:
        row===10||row===11?belt:row===9||row===12?ink:
        edge<3?garnet:!bk&&inner<1?gold:dx<0?light:red;
      if(cut)col=row===21?ink:lining;
      else if(!bk&&row>12&&inner<(row-12)*.51+1)col=gold;
      P(32+dx+drift,y+row,col);
    }
  }
  const cx=side?35:31;
  if(!bk){
    box(cx-2,y+9,cx+3,y+12,gold);box(cx,y+10,cx+1,y+11,belt);
    for(const dx of [-4,4])for(const row of [4,7]){
      box(cx+dx,y+row,cx+dx+1,y+row+1,gold);P(cx+dx,y+row,shine);
    }
  }
  function sleeve(i){
    const x=i?body.right:body.left, hand=body.hands[i], dy=lift(i);
    cap(x,y+2,hand,y+12-dy,2.55,red,garnet);
    box(hand-2,y+11-dy,hand+2,y+14-dy,ink);
    box(hand-1,y+12-dy,hand+1,y+13-dy,s[1]);
    box(hand-2,y+12-dy,hand,y+12-dy,s[2]);
    box(hand-3,y+8-dy,hand+3,y+11-dy,ink);
    box(hand-2,y+8-dy,hand+2,y+10-dy,snow);
    box(hand-2,y+10-dy,hand+2,y+10-dy,shade);
    box(hand-2,y+7-dy,hand+2,y+7-dy,gold);
    box(x-3,y,x+3,y+2,gold);box(x-2,y,x+2,y,shine);
    for(const d of [-2,0,2])P(x+d,y+3,gold);
  }
  if(!joy)sleeve(0);
  if(!fish&&!joy&&!side)sleeve(1);
  // Separate fur yoke, cut away at the throat.
  for(let x=-9;x<9;x++){
    const drop=Math.round((9-Math.abs(x+.5))*.47);
    for(let j=-4;j<1;j++)P(32+x,y+drop+j,j===0||j===-4?ink:j===-1?shade:snow);
  }
}
