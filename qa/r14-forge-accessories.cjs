'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const old=loadEngine(execFileSync('git',['show','28da1a38362d455bf760019c18af8bddd4f7a230:'+GAME],{maxBuffer:10e6}));
const pure=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 const {Game:G}=await import('../src/core/game.mjs');
 for(const [slot,model,stat,heroStat] of [
  ['ring','silver_ring','atk','attack'],['belt','silver_belt','hp','maxHp'],
 ]){
  const before=old.fresh('Forge QA','shadow');Object.assign(before,{lv:60,gold:100000,armorCubes:100,ancient:10,powder:10,restore:10});
  const baseId=old.grantGear(before,model);
  assert(old.equip(before,baseId));
  assert.equal(old.enchant(before,baseId,()=>0),false,'known baseline bug');
  const s=G.load(JSON.stringify(before));assert(s);assert.deepEqual(pure(s.items[baseId]),pure(before.items[baseId]));
  const rank=G.gearFor(baseId).rank, initial=G.itemBonus(s,baseId,stat), hero=G[heroStat](s);
  const gold=s.gold;assert(G.enchant(s,baseId,()=>0));
  assert.equal(s.items[baseId].plus,1);assert.equal(s.gold,gold-30*rank);
  assert.equal(s.armorCubes,99);assert.equal(G.itemBonus(s,baseId,stat)-initial,1);
  assert(G[heroStat](s)>hero);assert.equal(s.up,0,'legacy weapon enhancement mirror unaffected');
  for(let i=1;i<5;i++)assert(G.enchant(s,baseId,()=>0));
  assert.equal(G.itemBonus(s,baseId,stat)-initial,6,'+5 milestone');
  assert.equal(G.forgeQuote(s,baseId).cost,30*rank);assert(G.forgeQuote(s,baseId).risk);
  assert(G.enchant(s,baseId,()=>.999,true,true));
  assert.equal(s.ancient,9);assert.equal(s.powder,9);assert(!s.items[baseId].broken);assert.equal(s.items[baseId].plus,5);
  assert(G.enchant(s,baseId,()=>.999));assert(s.items[baseId].broken);
  assert.equal(G.itemBonus(s,baseId,stat),0);
  assert(G.repair(s,baseId));assert.equal(s.restore,9);assert.equal(s.items[baseId].plus,5);
  for(let i=5;i<19;i++)assert(G.enchant(s,baseId,()=>0));
  assert.equal(G.forgeQuote(s,baseId).cost,310*rank);assert.equal(G.forgeQuote(s,baseId).chance,.15);
  assert(G.enchant(s,baseId,()=>0));assert.equal(s.items[baseId].plus,20);
  assert.equal(G.itemBonus(s,baseId,stat)-initial,26,'+20 milestone');
  assert(!G.enchant(s,baseId,()=>0));
  assert.deepEqual(pure(G.load(JSON.stringify(s)).items[baseId]),pure(s.items[baseId]));
  const donor=baseId,target=G.grantGear(s,model), wrong=G.grantGear(s,slot==='ring'?'silver_belt':'silver_ring');
  assert(G.equip(s,target));assert(!G.transferQuote(s,donor,wrong));
  assert.equal(G.transferQuote(s,donor,target).plus,20);
  assert(G.transfer(s,donor,target));assert.equal(s.items[donor].plus,0);assert.equal(s.items[target].plus,20);
  assert.equal(G.load(JSON.stringify(s)).items[target].plus,20);
  if(G.WorldChat.gmAnswer){
   const lines=G.WorldChat.gmAnswer(s,slot==='ring'?'Заточка кольца':'Заточка пояса');
   assert(lines.some(l=>l.includes(G.gearFor(target).name)&&l.includes('+20')));
  }
  console.log('PASS '+slot+': +1/+5/+20, equipped stat, material and prices, protected/ancient, break/repair, transfer, old/new saves');
 }
 const oa=old.fresh('Old gear','shadow'),a=G.fresh('Old gear','shadow');
 for(const [id,g] of Object.entries(G.gear)){
  if(!['weapon','armor','head','feet'].includes(g.slot)||g.dropOnly)continue;
  const x=old.grantGear(oa,id),y=G.grantGear(a,id);if(!x||!y)break;
  for(const plus of [0,1,5,20]){
   oa.items[x].plus=a.items[y].plus=plus;
   for(const stat of ['atk','hp','def'])assert.equal(G.itemBonus(a,y,stat),old.itemBonus(oa,x,stat),id+stat);
   assert.deepEqual(pure(G.forgeQuote(a,y)),pure(old.forgeQuote(oa,x)),id+' price +'+plus);
  }
  old.sellGear(oa,x);G.sellGear(a,y);
 }
 console.log('PASS deterministic regression: existing weapon/armor/head/feet costs and stats are unchanged');
})().catch(err=>{console.error(err);process.exitCode=1;});
