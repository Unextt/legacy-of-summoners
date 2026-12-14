import {Game} from '../src/core/game.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {loadEngine,get} from './merge-pwa-fixture.cjs';
import {GAME,T,seed,profile,builds,stone} from './rebirth/lab.cjs';
const compiled=loadEngine(fs.readFileSync(GAME));
const pulse=process.argv.includes('--pulse'),legend=process.argv.includes('--legend');
const BASE=pulse?'7d913423a7f6c9bad84555fe4d8db418070ebf2b':'e49a2eb79ffaa22d336f56ce4dceb62a34211500',stable=loadEngine(get(BASE));
// Approved reporting changes: history gains typed rewards; chat may announce new valuable drops;
// rift report contains extra gear metadata. Compare actual inventory, balances, RNG, combat, and other save fields exactly.
function normalize(raw){
 const [s,result,rng]=raw;
 if(pulse)return raw;
 delete s.rewardMeta.history;
 delete s.worldChat;
 if(s.rifts.last?.loot){delete s.rifts.last.loot.gearStatus;delete s.rifts.last.loot.gearRarity;}
 return [s,result,rng];
}
let count=0,ticks=0;
function compare(s,name,action){
 const bytes=JSON.stringify(s);
 function play(g){
  const q=g.load(bytes);assert(q,name);
  const r=seed(1000+count),result=action(g,q,r);
  g.checkpoint(q,T+7200000);
  return JSON.parse(JSON.stringify([q,result,r()]));
 }
 // V0.29 intentionally changes late-game combat. Preserve exact historical V0.26/V0.27 modes;
 // LEGEND compares the source engine and shipped bundle without treating new mechanics as regressions.
 const expected=play(legend?compiled:stable);
 for(const g of [compiled,Game])assert.deepEqual(normalize(play(g)),normalize(JSON.parse(JSON.stringify(expected))),name);
 count++;
}
function fight(g,s,r){
 const trace=[];
 while(s.fight&&trace.length<1440){
  if(trace.length%4===0)for(const k of s.farm.skills)if(g.cast(s,k,r))break;
  if(trace.length%12===0)g.petCast(s,r);
  g.tick(s,r,.25);
  trace.push([s.hp,s.mp,s.fight?.hp,s.fight?.elapsed,s.fight?.cd.bolt,s.potions,s.gold,s.jp,s.xp]);
 }
 ticks+=trace.length;return trace;
}
const realNow=Date.now;
try{
 Date.now=()=>T;
 for(const lv of [1,75,150])compare(profile(lv),'profile '+lv,(g,s)=>Object.keys(g.pets).map(k=>g.tamingChance(s,k)));
 for(const [i,b] of builds.entries())for(const id of ['rat','eternalshade','eternalking','elite','tame']){
  compare(profile(150,i),b.spec+id,(g,s,r)=>{
   if(id==='elite'){s.encounterMeta.pending={kind:'elite',enemy:'eternalshade'};assert(g.encounterAccept(s))}
   else if(id==='tame'){s.cards.wolf++;assert(g.start(s,'wolf',true))}
   else assert(g.start(s,id));
   return fight(g,s,r);
  });
 }
 if(pulse)for(const [i,b] of builds.entries()){
  compare(profile(150,i),'auto '+b.spec,(g,s,r)=>{
   s.combatAuto={enabled:true,skills:s.farm.skills.slice()};
   assert(g.start(s,'eternalking'));g.vfxObserve(s,true);
   const trace=[];
   for(let j=0;s.fight&&j<1440;j++){
    g.tick(s,r,.25);trace.push([s.hp,s.mp,s.fight?.hp,s.fight?.cd]);
    if(j%5===0)g.battleReport?.(s);
   }
   ticks+=trace.length;return trace;
  });
  compare(profile(150,i),'PvP '+b.spec,(g,s)=>{
   const a=g.WorldArena,id=a.offers(s).choices[0].id;
   const result=a.play(s,id,'balanced',T,s.worldArena.seq);assert(result);
   return result;
  });
 }
 for(const [id,d] of Object.entries(stable.dungeons))compare(profile(),id,(g,s,r)=>{
  if(d.requires){s.keys[d.requires]=1;s.clears[d.requires]=1}
  assert(g.enterDungeon(s,id));const res=[];
  for(const _ of d.rooms){if(!s.run)break;assert(g.nextRoom(s));res.push(fight(g,s,r))}
  return res;
 });
 for(let i=0;i<8;i++)compare(profile(),'rift '+i,(g,s,r)=>{
  s.rifts.highest=i-1;const x=stone(g,s,i,1,3157,'forest');assert(g.Rifts.enter(s,x.id));assert(g.Rifts.begin(s));return fight(g,s,r);
 });
 for(const seconds of [60,7200])compare(profile(),'auto '+seconds,(g,s,r)=>{
  assert(g.startOfflineHunt(s,'rat').ok);g.checkpoint(s,T);const result=g.settleOffline(s,T+seconds*1000,r);
  assert.equal(g.settleOffline(s,T+seconds*1000,r),null);return result;
 });
}finally{Date.now=realNow}
console.log(JSON.stringify({base:BASE,sourceBundleIdentical:true,protectedMechanicsIdentical:!legend,scenarios:count,traceStepsAcrossThreeEngines:ticks,stepMs:250}));
