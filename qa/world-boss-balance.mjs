import {Game as G} from '../src/core/game.mjs';
import assert from 'node:assert/strict';
// Legal synthetic snapshots; report is not player telemetry. Gear and skill sets
// are resolved from the actual level band. Use --live to drive the shipped mode.
const live=process.argv.includes('--live'),full=process.argv.includes('--full');
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function build(lv,path,spec,gearTier){
 const s=G.fresh('Audit 30 seconds','shadow');Object.assign(s,{lv,jlv:Math.max(1,Math.min(50,lv)),path:lv>=10?path:null,spec:lv>=50?spec:null,petMode:'auto'});
 s.bosses=G.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
 if(gearTier){
  for(const slot of Object.keys(G.slots)){
    const row=Object.entries(G.gear).filter(([id,g])=>!g.fate&&!g.dropOnly&&id!=='twig'&&g.slot===slot&&g.lv<=lv).sort((a,b)=>b[1].lv-a[1].lv||(b[1].atk||0)-(a[1].atk||0)||(b[1].price||0)-(a[1].price||0))[0];
    const [id,model]=row,k=G.grantGear(s,id,()=>.75,true,{lv:model.lv,kind:'boss'});G.equip(s,k);
    const o=s.items[k];o.plus=lv<10?0:gearTier===1?2:6;o.rarity=gearTier;o.grade=gearTier===1?2:4;delete o.lines;G.Loot32.seedItem(o,model,1257);
  }
  if(lv>=3){const p=G.grantPet(s,'wolf');Object.assign(s.pets[p],{lv,stage:lv>=100?3:lv>=50?2:1,plus:gearTier-1});G.assignPet(s,p,'active');}
 }
 for(const [k,v] of Object.entries(G.skills))if(G.canLearn(s,k))s.skill[k]=Math.min(gearTier===2?5:gearTier===1?3:1,G.skillRankCap(s,v));
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);return s;
}
function fight(lv,path,spec,band,seed,cast){
 const s=build(lv,path,spec,band),random=rng(seed);
 // Baseline dummy: rat has 0/0 def; turn off incoming attacks, use a finite
 // numeric sentinel (no Infinity); one-point armor discrepancy is disclosed.
 if(live){assert(G.WorldBoss?.start);assert(G.WorldBoss.start(s,Date.now()));}
 else{assert(G.start(s,'rat'));Object.assign(s.fight,{maxHp:1e10,hp:1e10,enemyNext:1e10,bossNext:1e10});}
 const f=s.fight,eligible=Object.keys(s.skill).filter(k=>s.skill[k]&&G.canLearn(s,k));
 const casts=[...eligible.filter(k=>k.startsWith('legend_')).reverse(),...eligible.filter(k=>k.startsWith('sig_')),'huntcall','calamity','frenzy','bond','arcane','cleave','bolt','drain'];
 for(let i=0;i<120;i++){if(cast&&s.fight)for(const k of casts)if(s.skill[k])G.cast(s,k,random);if(s.fight)G.tick(s,random,.25);}
 if(live){G.WorldBoss.settle(s,Date.now()+30001);const q=G.WorldBoss.status(s);assert(q.pending?.damage>0);return q.pending.damage;}return 1e10-f.hp;
}
const tests=full?Object.entries(G.paths).flatMap(([path,v])=>v.specs.map(spec=>[path,spec])):[['warrior','guardian'],['mage','pyro'],['summoner','beast']];
for(const lv of (full?[1,10,30,50,80,110,150]:[1,10,30,50,100,150])){
 const rows=[];for(const [path,spec] of tests)for(const band of [0,1,2])for(const manual of [false,true])rows.push({path,spec,band,manual,damage:fight(lv,path,spec,band,61,manual)});
 const groups={};for(const band of [0,1,2])for(const manual of [false,true]){const r=rows.filter(v=>v.band===band&&v.manual===manual).map(v=>v.damage);groups[band+'-'+(manual?'active':'basic')]=[Math.min(...r),Math.max(...r)];}
 console.log(JSON.stringify({lv,groups,...(live?{thresholds:G.WorldBoss.quote(build(lv,'warrior','guardian',1),0,1).thresholds}:{})}));
}
