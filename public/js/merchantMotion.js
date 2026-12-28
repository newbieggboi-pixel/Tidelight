// World coordinates. Berth on the free side of the pier, opposite the player's boat.
// [boat centre, first plank, bend at the quay, stall, stall floor]
const stops = {
  pond: [351, 437, 460, 572, 354],
  reef: [624, 540, 516, 378, 371],
  sea:  [336, 422, 446, 558, 368]
};
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => v*v*(3-2*v);
const mix = (a,b,k) => a+(b-a)*k;

export function merchantMotion(town, t, elapsed, remaining) {
  const [berth, plank, turn, stall, floor] = stops[town];
  // Play the route backwards on departure. Joining near closing time
  // starts at the current departure pose instead of teleporting ashore.
  const leaving = remaining < 6.5;
  const u = leaving ? remaining : elapsed;
  const dir = Math.sign(plank-berth);
  const boat = berth - dir*440*(1-clamp(u/2.6))**1.65;
  const deck = 442 + Math.round(1.5*Math.sin(2*t));
  const cross = ease(clamp((u-2.75)/.44));
  const walk = clamp((u-3.19)/.71);
  const road = clamp((u-3.9)/1.68);
  const x = mix(mix(mix(boat+dir*19,plank,cross),turn,walk),stall,road);
  const y = mix(mix(mix(deck,428,cross),384,walk),floor,road);
  const stride = (u-2.75)*4;
  const walking = u>=2.75 && u<5.58;
  const lift = walking ? Math.abs(Math.sin(stride*Math.PI))*(cross<1?5:2) : 0;
  const frame = walking ? 1+Math.floor(stride)%2 : u<5.75 ? 0 : u<6.35 ? 3 : (t%8<.8 ? 5 : 4);
  return {
    boat:Math.round(boat), deck, x:Math.round(x), y:Math.round(y),
    lift:Math.round(lift), frame, cross, setup:ease(clamp((u-5.85)/.44)),
    chest:stall+dir*42, flip:walking && ((frame===1)===(leaving?dir<0:dir>0))
  };
}
