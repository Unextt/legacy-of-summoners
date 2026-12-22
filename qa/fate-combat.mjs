import assert from 'node:assert/strict';
import { Game as G } from '../src/core/game.mjs';
import { createJournal } from '../src/save/journal.mjs';
const F=G.FateCombat;
const keys=new Set(G.FateCatalog.map(x=>x.effect));
assert.equal(keys.size,42);
assert.deepEqual(new Set(Object.keys(F.effects)),keys);
for(const item of G.FateCatalog){
 const d=F.describe(item);
 assert(d,item.id);assert(d.chancePct>0&&d.chancePct<=100);assert(d.magnitude>0&&d.magnitude<=50);
 if(['fire','poison'].includes(d.kind))assert(d.ticks===3||d.ticks===4);
 if(d.kind==='ward')assert.equal(d.duration,4);
 if(item.owner==='pet'&&d.event==='guard'){
  assert(d.magnitude<=6);
  assert(F.describe(item,true).magnitude<=d.magnitude);
 }
}
const J=createJournal(G,'qa',()=>{throw Error('journal read must not touch storage');});
const s=G.fresh('Fate state validation','shadow');s.lv=150;s.path='mage';s.spec='pyro';s.jlv=50;
s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
const item=G.grantGear(s,'fate_hero_weapon_02',()=>.75,true,{lv:25,boss:true});
assert(item&&G.equip(s,item)&&G.start(s,'eternalking'));
Object.assign(s.fight,{heroNext:.25,enemyNext:250,bossNext:250});
G.tick(s,()=>0,.25);
assert(s.fight.fateProc?.dots.fire,'actual critical produced serializable fire');
assert(J.read(JSON.stringify(s)));
const cases=[
 p=>{p.cd.unknown=2;},
 p=>{p.cd.burnDamage=999;},
 p=>{p.dots.fire.left=999;},
 p=>{p.dots.fire.source='artifact';},
 p=>{p.dots.fire.power=0;},
 p=>{p.dots.fire.next=999;},
 p=>{p.offense=999;},
 p=>{p.basic=3;},
 p=>{p.roll=2**32;}
];
for(const change of cases){
 const copy=JSON.parse(JSON.stringify(s));change(copy.fight.fateProc);
 assert.equal(J.read(JSON.stringify(copy)),null,change.toString());
}
console.log('PASS source FATE rule coverage, defensive cap, real proc generation and corrupt journal rejection');
