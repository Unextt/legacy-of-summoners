'use strict';
// Matched, isolated cast probes. The no-rider copy differs only in the three
// coefficient cells, not learned rank, cards, RNG, caster, enemy or native skill.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {get,loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const buf=fs.readFileSync(GAME),G=loadEngine(buf),control=loadEngine(buf);
const baseline=loadEngine(get('2a07a6cc86b9f3c8d79df29e67afece465e21f83'));
const rng=()=>.5;
for(const a of Object.values(control.skills))if(a.technique)a.technique.fill(0,2);
function run(g,k,rank,primed){
 const a=g.skills[k],s=g.fresh('Skill acceptance','shadow'),path=Object.keys(g.paths).find(p=>g.paths[p].specs.includes(a.spec));
 Object.assign(s,{lv:150,path,spec:a.spec,jlv:50,jp:1e6});
 const signature=Object.keys(g.skills).find(id=>g.skills[id].spec===s.spec&&!g.skills[id].legend);
 assert(signature&&g.learn(s,signature));for(let i=0;i<rank;i++)assert(g.learn(s,k),k);
 const pet=g.grantPet(s,'wolf');assert(g.assignPet(s,pet,'active'));s.petMode='manual';
 if(a.technique[0]==='pair'&&primed)assert(g.Echo.setSecond(s,g.grantPet(s,'fairy')));
 s.hp=g.maxHp(s);s.mp=g.maxMp(s);assert(g.start(s,'rat'));
 const f=s.fight;Object.assign(f,{maxHp:1e7,hp:1e7,heroNext:40,petNext:40,enemyNext:40,bossNext:40});
 f.cd[signature]=12;s.mp=g.maxMp(s)*.7;
 if(primed)switch(a.technique[0]){
 case 'weak':f.effects.weak=10;break;case 'burn':g.Legend.burn(s,.8,5);break;
 case 'slow':f.identitySlow=10;break;case 'bleed':f.effects.bleed=8;f.bleedNext=1;break;
 case 'guard':f.shield=5;f.effects.ward=8;break;case 'heavy':f.telegraph=5;break;
 case 'wound':case 'criticalHp':s.hp=g.maxHp(s)*.3;break;case 'lowMp':s.mp=g.maxMp(s)*.35;break;
 case 'charged':for(let i=0;i<2;i++)g.Legend.hit(s,true,true,false,5,null);break;
 case 'bond':f.effects.bond=8;break;case 'packguard':f.packWard=100;f.packWardLeft=8;break;
 case 'prey':case 'execute':f.hp=f.maxHp*.30;break;case 'pair':break;default:assert.fail('unknown condition');
 }
 assert(g.cast(s,k,rng),k);while(s.fight?.casting)g.tick(s,rng,.25);assert(s.fight);
 return {mana:s.mp,ward:f.shield,slow:f.identitySlow||0,signature:-f.cd[signature],hero:-f.heroNext,pet:-f.petNext}[a.technique[1]];
}
let rows=0,probes=0;
for(const [k,a] of Object.entries(G.skills).filter(([,v])=>v.legend)){
 assert.equal(a.technique.length,5,k);
 for(let lv=50;lv<=150;lv++)assert(G.skillRankCap({lv},a)>=baseline.skillRankCap({lv},baseline.skills[k]),k+' no save cap reduced');
 for(const rank of [2,3,6,10]){
  const effect=a.technique[1],v=a.technique[rank===10?4:rank===6?3:2];
  const inactive=run(G,k,rank,false)-run(control,k,rank,false);assert(Math.abs(inactive)<1e-8,k+' condition leaked at '+rank+': '+inactive);
  const added=run(G,k,rank,true)-run(control,k,rank,true);if(rank===2)assert.equal(added,0,k+' early rider');else{
   assert(added>0,k+' rider at '+rank+' masked '+effect+'='+added);if(!['ward','slow'].includes(effect))assert(Math.abs(added-v)<1e-8,k+' coefficient mismatch '+added+' '+v);
  }probes+=2;
 }rows++;
}
assert.equal(rows,45);console.log('PASS '+rows+' distinct JP skill techniques; '+probes+' paired real cast checks, condition present/absent at ranks 2/3/6/10, and no lost old rank eligibility');
