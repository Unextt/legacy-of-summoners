'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {get,loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const base=process.env.QA_FROM||'ca6366098a64e29a288fdd70aa8c53680a6002aa';
const A=loadEngine(get(base)),G=loadEngine(fs.readFileSync(GAME));
const extreme=process.argv.includes('--fate');
const endgame=extreme||process.argv.includes('--endgame');
const deep=endgame||process.argv.includes('--deep');
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function build(g,path,spec,lv,strong,index){
 const s=g.fresh('QA',Object.keys(g.races)[index%3]);
 Object.assign(s,{lv,jlv:50,path,spec,jp:50000});
 s.bosses=g.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
 for(const slot of Object.keys(g.slots)){
  if(extreme){
   const [id,model]=Object.entries(g.gear).filter(([id,o])=>o.fate&&o.slot===slot&&o.lv<=lv&&
    (slot!=='weapon'||o.fate.baseModel.includes(path==='warrior'?'blade':'staff'))).sort((a,b)=>b[1].lv-a[1].lv)[0];
   const k=g.grantGear(s,id,()=>.75,true,{lv:model.lv,boss:true,kind:'boss'});assert(k&&g.equip(s,k),id);
   const item=s.items[k];Object.assign(item,{plus:20,rarity:model.fate.rarity,grade:4});
   delete item.lines;g.Loot32.seedItem(item,model,1257);continue;
  }
  const options=Object.entries(g.gear).filter(([id,o])=>id!=='twig'&&!o.fate&&!o.dropOnly&&o.slot===slot&&o.lv<=(strong?lv:lv*.68)).sort((a,b)=>b[1].lv-a[1].lv);
  if(!options.length)continue;
  const [id,model]=options[0],k=g.grantGear(s,id,()=>.5,true,{lv:model.lv,kind:'boss'});assert(g.equip(s,k));
  const o=s.items[k];o.plus=strong?10:1;o.grade=strong?4:1;o.rarity=strong?4:1;delete o.lines;g.Loot32.seedItem(o,model,1234);
 }
 const pets=Object.keys(g.pets);
 for(let i=0;i<(g.Echo.dualAllowed(s)?2:1);i++){
  const id=g.grantPet(s,pets[(index+i)%pets.length]);
  Object.assign(s.pets[id],{lv,stage:lv>=100?3:2,plus:extreme?5:strong?2:0});
  assert(i?g.Echo.setSecond(s,id):g.assignPet(s,id,'active'));
 }
 for(const [k,a] of Object.entries(g.skills))if(g.canLearn(s,k))s.skill[k]=g.skillRankCap(s,a);
 const nodes=g.Talent.bySpec[spec];
 for(const b of [index%3,(index+1)%3,(index+2)%3])for(const d of nodes.filter(v=>v.branch===b))for(let i=0;i<2;i++)g.Talent.train(s,d.id);
 if(deep&&strong){
  for(const [k,d] of Object.entries(g.PM.catalog))for(let i=0;i<100&&g.PM.train(s,k);i++){}
  s.potions=12;
  if(extreme){
   for(const k of Object.keys(g.skills))if(s.skill[k]&&g.canLearn(s,k)){
    s.skillCards[k][4]=1;assert(g.equipCard(s,k,5));
   }
   s.hp=g.maxHp(s);s.mp=g.maxMp(s);
   const q=g.load(JSON.stringify(s));assert(q,'invalid FATE fixture '+spec);
   assert.equal(g.equipped(q).length,6);
   for(const k of g.equipped(q))assert(q.items[k].plus===20&&g.gear[g.gearModel(k)].fate);
   return q;
  }
  for(const k of g.equipped(s))s.items[k].plus=15;
 }
 s.hp=g.maxHp(s);s.mp=g.maxMp(s);return s;
}
function trial(g,s,manual,seed,route){
 const boss=g.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=s.lv).at(-1);
 if(route){
  s.clears.eternalTrial=1;
  s.dominion={lands:Array(14).fill(5),lords:Array(6).fill(4),floor:49,marks:{}};
  const [mode,i,t]=route;
  assert(g.Dominion.enter(s,mode,i,t));
 }else assert(g.start(s,boss.id));
 const f=s.fight,initial=f.hp,random=rng(seed);
 const keys=Object.keys(g.skills).filter(k=>s.skill[k]&&g.canLearn(s,k));
 const casts=manual?[...keys.filter(k=>g.skills[k].legend).reverse(),...keys.filter(k=>!g.skills[k].legend&&k!=='stun').reverse()]:keys;
 let count=0;
 for(let i=0;i<(deep?720:240)&&s.fight;i++){
  if(deep&&s.hp<g.maxHp(s)*.5)g.potion(s);
  if(manual&&f.telegraph)g.cast(s,'stun',random);
  if(i%4===0)for(const k of casts)if(g.cast(s,k,random)){count++;break}
  if(s.fight)g.tick(s,random,.25);
  assert(Number.isFinite(s.hp+s.mp+f.hp)&&s.hp>0&&s.mp>=0&&s.hp<=g.maxHp(s)&&s.mp<=g.maxMp(s));
 }
 return {id:f.id,seconds:f.elapsed,dmg:initial-f.hp,outcome:f.hp<=0?'win':s.fight?'timeout':'loss',casts:count};
}
const rows=[];let index=0;
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 if(endgame){
  for(const route of [['lord',index%6,1],['lord',index%6,5],['deep',50,1]]){
   const seed=100+index,hero=build(G,path,spec,150,true,seed);
   const after=trial(G,hero,true,seed,route);
   rows.push({spec,route,seed,after});
  }
  index++;console.error('PASS endgame',spec);continue;
 }
 for(const lv of (deep?[100,150]:[50,100,150]))for(const strong of (deep?[true]:[false,true]))for(const manual of [false,true]){
  const seed=100+index+Number(manual)*2+Number(strong);
  const old=build(A,path,spec,lv,strong,seed),save=JSON.stringify(old);
  const a=A.load(save),b=G.load(save);assert(a&&b);assert.equal(JSON.stringify(a),JSON.stringify(b));
  const before=trial(A,a,manual,seed),after=trial(G,b,manual,seed);
  rows.push({spec,lv,strong,manual,seed,before,after});
 }
 index++;console.error('PASS',spec);
}
assert.equal(rows.length,endgame?45:deep?60:180);
console.log(JSON.stringify(rows));
