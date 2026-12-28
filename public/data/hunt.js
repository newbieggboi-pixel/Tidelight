// Special exhibition only. Keep out of ordinary spawns, markets, quests and tank totals.
export const keeper = {
  id:'ringkeeper', name:'ผู้พิทักษ์แหวน', rarity:'mythic', zone:'pond',
  tier:2, time:'any', move:'glide', school:1, glow:'#66ffda', hunt:true,
  len:220, kg:88, move_:'ตราแห่งสายน้ำ',
  bite:{win:1.2,gap:.58,fake:0},
  fight:{kind:'glide',pull:5,speed:46,sta:24,every:[1.5,2.4],burst:1.15,mul:1.6,tell:.5,rest:1}
};
export const title='ผู้ครองวงธารา';
export const seals=['stop','hold','mash'];
export const bottom=115;
