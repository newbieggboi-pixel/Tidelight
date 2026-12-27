// Special exhibition only. Keep out of ordinary spawns, markets, quests and tank totals.
export const keeper = {
  id:'ringkeeper', name:'ผู้พิทักษ์แหวน', rarity:'mythic', zone:'pond',
  tier:2, time:'any', move:'glide', school:1, glow:'#66ffda', hunt:true,
  len:220, kg:88, move_:'ตราแห่งสายน้ำ',
  bite:{win:1.2,gap:.58,fake:0},
  fight:{kind:'glide',pull:.95,speed:22,sta:12,every:[2,3],burst:.6,mul:1.65,tell:.65,rest:1.25}
};
export const title='ผู้ครองวงธารา';
export const seals=['stop','hold','mash'];
export const bottom=115;
