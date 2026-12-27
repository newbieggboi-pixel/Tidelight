// Pure rules shared by the browser and the server replay. No wallet mutations here.
import { S, g, has, pas, mod, power, speed, tough, passives, bossPull, weatherId, weather, rodPower, ownRare } from './state.js';
import { rnd } from '../data/events.js';
import { RARE, GOODS } from '../data/merchant.js';

export function stock(k) {
  const shuffle = (a, n) => a.map((x,i) => [rnd(Math.floor((k+7)/24) % 99991 * 1.37 + i * 7.7 + n), x])
    .sort((p,q) => p[0] - q[0]).map(p => p[1]);
  const rare = shuffle(RARE, 3).filter(i => !ownRare(i) || S.mb.k === k && S.mb.b.includes(i.id)).slice(0,3);
  return [...rare, ...shuffle(GOODS, 51).slice(0, 5 - rare.length)];
}
export function fightGear(spec) {
  const boss = spec.boss, snow = spec.zone === 'xmas';
  const local=pas('lilyfrog') && spec.zone==='pond' ? 1.6 :
    pas('jellyrod') && spec.glow ? 1.4 :
    pas('sailwind') && ['rain','storm'].includes(weatherId(spec.zone)) ? 1.55 : 1;
  return { power: power() * local * (boss && spec.weak.includes(S.rod) ? 1.25 : 1),
    speed: speed(), tough: tough(), pas: passives(), pull: boss ? 1 : pas('rainbow') ? Math.min(1,weather(spec.zone).pull??1) : weather(spec.zone).pull,
    pullOf: boss ? bossPull(spec) : snow ? spec.fight.pull * rodPower(g('rod')) : undefined };
}
export function fightRandom(ticket) {
  let n = parseInt(ticket.slice(0,8),16) || 1;
  return () => { n = (Math.imul(n,1664525) + 1013904223) >>> 0; return n / 4294967296; };
}

// Server-issued ticket is also the seed for the catch bonuses shown in the card.
export function catchBonus(ticket) {
  const roll=fightRandom(ticket.slice(-8));
  const [twin,gift,ruby]=[roll(),roll(),roll()];
  return {
    twin:twin<(pas('twin') ? .18:0)+(has('tentacle') ? .1:0)+mod('twin')/100,
    gift:pas('gift') && gift<.2,
    ruby:has('rubyluck') && ruby<.3 ? 1 : 0
  };
}
