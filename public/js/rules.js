import {capacity,rodItem,mutation} from '../data/giants.js';
import {phase,season,hasEvent} from './state.js';
// Pure rules shared by the browser and the server replay. No wallet mutations here.
import { S, activeRod, has, pas, mod, power, speed, tough, passives, bossPull, weatherId, weather, rodPower, ownRare } from './state.js';
import { rnd } from '../data/events.js';
import { RARE, GOODS } from '../data/merchant.js';

export function stock(k) {
  const shuffle = (a, n) => a.map((x,i) => [rnd(Math.floor((k+7)/24) % 99991 * 1.37 + i * 7.7 + n), x])
    .sort((p,q) => p[0] - q[0]).map(p => p[1]);
  const rare = shuffle(RARE, 3).filter(i => !ownRare(i) || S.mb.k === k && S.mb.b.includes(i.id)).slice(0,3);
  return [...rare, ...shuffle(GOODS, 51).slice(0, 5 - rare.length)];
}
export function specimen(ticket,f,w=[],weatherSize=weather(f.zone).size||1) {
  const random=fightRandom(ticket.slice(9,13)+ticket.slice(20,24));
  const rare=random()<.015;
  const u=(random()+random()+random())/3;
  const bonus=weatherSize*(pas('gravity',w)?1.12:1)*(1+mod('size')/100);
  const s=rare?1.38*(2+random()*3)**(1/2.6):Math.min(1.38,(.62+.76*u)*bonus);
  const mu=mutation(fightRandom(ticket.slice(15,18)+ticket.slice(24,29))(),{
    aurora:hasEvent('aurora',f.zone),winter:season().id==='winter',
    storm:weatherId(f.zone)==='storm',night:phase()==='night'
  },activeRod(w).id,w);
  return {s:Math.round(s*1000)/1000,mu};
}
export function fightGear(spec,size=1,w=[]) {
  const boss = spec.boss, snow = spec.zone === 'xmas';
  const local=pas('lilyfrog',w) && spec.zone==='pond' ? 1.6 :
    pas('jellyrod',w) && spec.glow ? 1.4 :
    pas('sailwind',w) && ['rain','storm'].includes(weatherId(spec.zone)) ? 1.55 : 1;
  const cap=capacity(rodPower(activeRod(w)),w);
  const overload=boss||spec.hunt?0:Math.min(1.5,Math.max(0,Math.log2(spec.kg*size**2.6/cap)));
  const boost=rodItem(w)===8?1.12:rodItem(w)===6?1.06:1;
  return { cap,overload,power: power(S.zone,w) * boost * local * (boss && spec.weak.includes(activeRod(w).id) ? 1.25 : 1),
    speed: speed(), tough: tough()/(1+.35*overload), pas: passives(w), pull: boss ? 1 : pas('rainbow',w) ? Math.min(1,weather(spec.zone).pull??1) : weather(spec.zone).pull,
    pullOf: boss ? bossPull(spec,w) : snow ? spec.fight.pull * rodPower(activeRod(w)) : undefined };
}
export function fightRandom(ticket) {
  let n = parseInt(ticket.slice(0,8),16) || 1;
  return () => { n = (Math.imul(n,1664525) + 1013904223) >>> 0; return n / 4294967296; };
}

// Server-issued ticket is also the seed for the catch bonuses shown in the card.
export function catchBonus(ticket,w=[]) {
  const roll=fightRandom(ticket.slice(-8));
  const [twin,gift,ruby]=[roll(),roll(),roll()];
  return {
    twin:twin<(pas('twin',w) ? .18:0)+(has('tentacle') ? .1:0)+mod('twin')/100,
    gift:pas('gift',w) && gift<.2,
    ruby:has('rubyluck') && ruby<.3 ? 1 : 0
  };
}
