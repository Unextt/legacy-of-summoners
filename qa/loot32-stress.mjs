import {Game} from '../src/core/game.mjs';
import fs from 'node:fs';
function stress(G){
 const ok=(x,m)=>{if(!x)throw Error(m)},L=G.Loot32,rows=[];
 for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs)for(const mode of ['pack','mix','fate']){
  const s=G.fresh('Предел');Object.assign(s,{lv:150,path,spec,jlv:50,gold:1000000,potions:5});
  s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
  const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'fairy');G.assignPet(s,a,'active');if(G.Echo.dualAllowed(s))G.Echo.setSecond(s,b);
  for(const id of [a,b])Object.assign(s.pets[id],{stage:3,lv:150,plus:5});
  s.companions=G.Companions.blank();
  for(const k of Object.keys(G.Companions.models))s.companions.bag[k]=2;
  for(const id of [a,b])for(const slot of ['weapon','armor','amulet']){
   const pick=Object.values(G.Companions.models).filter(x=>x.slot===slot).at(id===a?-1:-2);
   ok(G.Companions.change(s,id,slot,pick.id),'pet');
  }
  for(const [i,slot] of Object.keys(G.slots).entries()){
   const family=mode==='mix'?(i<2?'hunter':i<4?'bastion':null):'packlord';
   const list=Object.entries(G.gear).filter(([,g])=>g.slot===slot&&(mode==='fate'||!family?g.fate:g.family===family));
   const [key,g]=list.at(-1),id=G.grantGear(s,key,()=>.2345,true,{lv:150,boss:true});
   const item=s.items[id];item.plus=20;item.grade=10;
   if(!g.fate){delete item.lines;item.rarity=5;L.seedItem(item,g,5150+i)}
   for(const l of item.lines)l.roll=100;
   item.stones=slot==='weapon'?['aimstone_q5','luckstone_q5']:slot==='armor'?['amber_q5','sapphire_q5']:['pawstone_q5'];
   item.stones=item.stones.map(k=>G.stoneId(G.stoneTypes[k].family,G.stoneRanks.findLastIndex(r=>r<=g.rank)));
   if(G.awPools[slot])item.awaken={lines:G.awPools[slot].slice(0,3).map(stat=>({stat,value:1,quality:0})),spent:70000,pending:null};
   ok(G.equip(s,id),'equip');
  }
  const sets=G.setCounts(s);if(mode==='mix')ok(sets.hunter===2&&sets.bastion===2,'2+2');
  if(mode==='pack')ok(sets.packlord>=4,'four');
  s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  for(const [k,d] of Object.entries(G.skills))if(G.canLearn(s,k))s.skill[k]=G.skillRankCap(s,d);
  G.checkpoint(s,1796900000000);const snapshot=JSON.stringify(s);
  ok(G.load(snapshot),'extreme load '+spec+' '+mode);const stats=G.stats(s);
  ok(stats.interval>=.25&&stats.crit<1&&stats.critMult<=2.8,'caps');
  const raw=L.totals(s);
  for(const [k,d] of Object.entries(L.stats))ok(d.cap===null?L.stat(s,k,raw)===L.round(raw[k]||0):L.stat(s,k,raw)<=d.cap,k);
  const duel=G.WorldArena.play(s,G.WorldArena.offers(s).choices[0].id,'balanced',1796900000000,1);
  ok(duel&&JSON.stringify(s)===snapshot,'PvP');
  ok(G.start(s,'eternalking'),'boss');let n=13,t=0;
  const rng=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  const rotation=Object.keys(s.skill).filter(k=>s.skill[k]).reverse();
  while(s.fight&&t<180){
   if(s.hp<G.maxHp(s)*.35&&s.potions)G.potion(s);
   if(!s.fight.casting)for(const k of rotation)if(G.cast(s,k,rng))break;
   if(s.fight)G.tick(s,rng,.25);t+=.25;ok(Number.isFinite(s.hp+s.mp)&&s.hp>=0&&s.mp>=0&&s.hp<=G.maxHp(s)&&s.mp<=G.maxMp(s),'resources')}
  ok(!s.fight&&G.load(JSON.stringify(s)),'timeout or invalid save');
  rows.push({spec,mode,sets,stats,t,won:s.kills>0,arena:duel.record[4]});
 }
 return rows;
}
const test=stress(Game);fs.mkdirSync('qa-output/loot32',{recursive:true});
fs.writeFileSync('qa-output/loot32/stress.json',JSON.stringify(test,null,2));
console.log('Mixed sets, FATE, COMP, PvP and boss stress:',test.length,test.filter(x=>x.won).length);
