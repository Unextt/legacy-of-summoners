'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const publicCandidate='36d179a5cd939c30a6d41dc0a0532bb1214f07eb';
const expectedKernel='6699ca624bb604e7e1ee6a0d9d094526365e0e595a08a15d4e1aeef65e34f5c5';
const html=fs.readFileSync(path.join(process.argv[2]||process.cwd(),'summoners-v010c-demo.html'),'utf8');
const kernel=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const G=new Function(kernel+'\nreturn Game')();
const sha=crypto.createHash('sha256').update(kernel).digest('hex');
assert.equal(sha,expectedKernel,'not the verified '+publicCandidate+' gameplay kernel');
const seeds=[3,11,19,29,43,61,73,97,111,137,163,181];
const races=['shadow','dawn','wild'];
const ts=Date.parse('2026-12-18T11:00:00Z');
Date.now=()=>ts;
const mulberry32=seed=>()=>{let t=seed=(seed+0x6D2B79F5)|0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
const enemySalt={rat:0,wolf:1,guard:2,skel:3,shade:4,warden:5};
const tally=(m,k)=>m[k]=(m[k]||0)+1;

function hero(race){
 const s=G.fresh('Early QA '+race,race,{starterWolf:true});
 assert.equal(s.cards.wolf,0);assert.equal(s.starterWolfPending,true);
 return s;
}
function rest(s,h=1,m=.8){
 let seconds=0;
 while((s.hp<G.maxHp(s)*h-1e-8||s.mp<G.maxMp(s)*m-1e-8)&&seconds<40){G.tick(s,()=>.5,.5);seconds+=.5;}
 assert(s.hp>=G.maxHp(s)*h-1e-7&&s.mp>=G.maxMp(s)*m-1e-7,'real recovery stalled');
 return seconds;
}
function training(s){
 for(const k of ['drain','curse','ward','stun'])if(!s.skill[k]&&G.skillCanTrain(s,k))assert(G.learn(s,k),k);
}
function gearScore(s,id){
 const g=G.gearFor(id);
 return (G.itemBonus(s,id,'atk')||0)*2+(G.itemBonus(s,id,'def')||0)*2+(G.itemBonus(s,id,'hp')||0)*.24+(g?.lv||0)*.015;
}
function equipFound(s,gearActions){
 const current=slot=>slot==='weapon'?s.weapon:slot==='armor'?s.armor:s.extraGear[slot];
 for(const id of s.owned){
  const g=G.gearFor(id);if(!g||s.lv<g.lv||s.items[id].broken||current(g.slot)===id)continue;
  const old=current(g.slot);
  if(!old||gearScore(s,id)>gearScore(s,old))if(G.equip(s,id))gearActions.push({at:s.lv,action:'drop',id:G.gearModel(id)});
 }
}
function buyStage(s,stage,gearActions=[]){
 const current=slot=>slot==='weapon'?s.weapon:slot==='armor'?s.armor:s.extraGear[slot];
 const priorities=stage==='guard'?['blade','robe']:stage==='warden'?['blade2','robe2','belt','hood','boots','ring']:['blade','robe','belt','hood'];
 for(const model of priorities){
  const d=G.gear[model], old=current(d.slot);
  if(d.lv>s.lv||s.gold<d.price+15||old&&G.gearFor(old).lv>=d.lv&&(
  (G.itemBonus(s,old,'atk')||0)>=(d.atk||0)&&(G.itemBonus(s,old,'def')||0)>=(d.def||0)&&(G.itemBonus(s,old,'hp')||0)>=(d.hp||0)))continue;
  if(G.buy(s,model))gearActions.push({at:s.lv,action:'buy',id:model,cost:d.price});
 }
 while(s.potions<(stage==='guard'?3:4)&&s.gold>=15)if(!G.buy(s,'potion'))break;
}
function stat(s){
 const a=G.stats(s);
 return {lv:s.lv,jlv:s.jlv,hp:G.maxHp(s),mp:G.maxMp(s),atk:a.atk,def:a.def,potions:s.potions,gold:s.gold,jp:s.jp,
   pet:s.pets[s.activePet]?.lv||0,skills:Object.keys(s.skill).filter(k=>s.skill[k]),
   gear:G.equipped(s).map(k=>G.gearModel(k)+'+'+s.items[k].plus)};
}
function actions(s,id,way,rng,casts,noticed){
 const f=s.fight, hp=s.hp/G.maxHp(s), boss=G.enemies.find(e=>e.id===id).boss;
 const hot=boss&&f.telegraph>0;
 const use=k=>{if(G.cast(s,k,rng)){tally(casts,k);return true;}return false;};
 if(hp<(way==='prepared'? .59 :way==='timed'? .47 :.42)&&G.potion(s))tally(casts,'potion');
 if(way==='autoOnly')return;
 if(way==='prepared'){
  if(hot&&noticed>=.5&&use('stun'))return;
  if((f.shield||0)<G.maxHp(s)*.08&&hp<.82&&use('ward'))return;
  if(f.effects.weak<=.75&&f.racial?.poison<=.75&&use('curse'))return;
  if(f.effects.weak<=.75&&!f.racial?.poison&&use('curse'))return;
  if(hp<.72&&use('drain'))return;
  if(hot||boss&&f.bossNext<=1.25&&f.cd.stun<=1.25)return;
  if(f.effects.bond<=0&&s.activePet&&use('bond'))return;
  if(use('cleave')||use('bolt'))return;
  return;
 }
 if(way==='timed'&&hot&&noticed>=.5){
  if(use('stun'))return;
  if(f.effects.weak<=.75&&f.telegraph>=G.castTime(s,'curse')&&use('curse'))return;
  if((f.shield||0)<G.maxHp(s)*.12&&use('ward'))return;
  if(hp<.78&&f.telegraph>=G.castTime(s,'drain')&&use('drain'))return;
 }
 if(way==='timed'&&!hot&&boss&&f.bossNext<=1.5){
  // Don't start a cast likely to overlap the reaction window.
  if(hp<.62&&f.bossNext>=G.castTime(s,'drain'))use('drain');
  return;
 }
 if(way==='timed'&&hp<.77&&use('drain'))return;
 if(use('bolt'))return;
 if(way==='blind'){
   if(hp<.75&&use('drain'))return;
   if(use('curse')||use('ward')||use('stun'))return;
 }
}
function fight(s,id,way,seed,attempt=0){
 const rng=mulberry32(seed*1009+enemySalt[id]*9973+attempt*1543), before=stat(s);
 const kills=s.kills;Math.random=rng;G.vfxObserve(s);
 if(!G.start(s,id)){G.vfxObserve(s,false);return {result:'locked',before};}
 let elapsed=0,noticed=0,warning=0,heavy=0,interrupt=0,minHp=s.hp/G.maxHp(s),lastLog=null;
 const casts={},heroDamage=[];
 while(s.fight&&elapsed<180){
  if(s.fight.telegraph>0)noticed+=.25;else noticed=0;
  if(elapsed%.5===0)actions(s,id,way,rng,casts,noticed);
  if(s.fight)G.tick(s,rng,.25);
  elapsed+=.25;
  minHp=Math.min(minHp,s.hp/G.maxHp(s));
  for(const event of G.vfxDrain(s)){
   if(event.type==='bossWarn')warning++;
   if(event.type==='bossImpact'){heavy++;heroDamage.push(event.amount);}
  }
  const log=s.log.find(t=>t==='Тяжёлая атака прервана!');
  const cue=G.getBattleCues(s).find(([kind])=>kind==='interrupt')?.[1];
  const stamp=cue?.until??cue?.at??null;
  if((stamp!==null&&stamp!==lastLog)||!cue&&log&&lastLog===null){interrupt++;lastLog=stamp??'seen';}
 }
 G.vfxObserve(s,false);
 if(s.fight){G.retreat(s);return {result:'timeout',before,elapsed,heavy,warning,interrupt,casts};}
 const result=s.kills>kills?'win':'loss',m=G.battleReport(s).last;
 return {result,before,elapsed,heavy,warning,interrupt,casts,minHp,received:m?.received??null,
   petDamage:m?.pet??0,dot:m?.dot??0,damage:m?.total??null,heroDamage,after:{lv:s.lv,hp:s.hp,mp:s.mp,potions:s.potions,
     pet:s.pets[s.activePet]?.lv||0,starter:G.rewardReport(s)?.last?.starterWolf||null}};
}
function after(s,hit,stats){
 stats.combat+=hit.elapsed??0;stats.deaths+=Number(hit.result==='loss');
 if(s.encounterMeta.pending)G.encounterSkip(s);
 if(s.pendingLoot)G.claimPendingLoot(s);
 if(s.echo.reserve&&typeof G.Echo.claimReserve==='function')G.Echo.claimReserve(s);
 equipFound(s,stats.gearActions);
 // Default models a player who has not claimed City rewards. This optional
 // route actually claims ready stock tasks through the same engine as the City.
 if(process.env.QA_EARLY_CITY==='1'){
   for(const id of Object.keys(G.quests))if(G.City.ready(s,id)){
    if(G.claimQuest(s,id,G.quests[id].reward==='choice'?'gear':undefined))stats.quests.push(id);
   }
 }
}
function farmTo(s,lv,seed,state,way='timed'){
 let n=0;
 while(s.lv<lv&&n<60){
  training(s);
  state.rest+=rest(s,.83,.68);
  const id=s.lv<2?'rat':!G.openZone(s,1)?'wolf':s.lv<8?'skel':'shade';
  if(s.kills>0&&s.potions<1&&s.gold>=15)G.buy(s,'potion');
  const hit=fight(s,id,way,seed,state.tries++);
  if(hit.result==='locked'||hit.result==='timeout')throw Error('farm '+JSON.stringify(hit));
  after(s,hit,state);n++;
 }
 assert(s.lv>=lv,'failed to reach '+lv);
}
function stats(){return {tries:0,combat:0,deaths:0,rest:0,gearActions:[],quests:[]};}
function strengthen(s,branch,seed){
 const before={gold:s.gold,jp:s.jp};
 const find=k=>['weapon','armor'].includes(k)?s[k]:s.extraGear[k];
 if(branch!=='none'){
  if(s.jlv<10)G.trainToMilestone(s);
  if(G.changePath(s,branch)){
   if(s.jlv<3)G.trainToMilestone(s);
   const k=branch==='warrior'?'cleave':'bond';
   if(G.skillCanTrain(s,k))G.learn(s,k);
  }
  for(const k of ['drain','bolt','ward','curse','stun'])if(s.skill[k]===1&&G.skillCanTrain(s,k))G.learn(s,k);
  if(s.activePet&&G.petCanTrain(s,s.activePet,'power'))G.trainPet(s,s.activePet,'power');
  for(const slot of ['weapon','armor','belt']){
   const item=find(slot);if(!item)continue;
   for(let j=0;j<3&&s.items[item].plus<3;j++)if(!G.enchant(s,item,mulberry32(seed+j*100)))break;
  }
 }
 while(s.potions<7&&s.gold>=15)if(!G.buy(s,'potion'))break;
 rest(s,1,1);
 return {path:s.path,spentJP:before.jp-s.jp,spentGold:before.gold-s.gold};
}
const direct=[],profiles=[],routes=[],sensitivity=[];
let sample=null;
for(const race of races)for(const seed of seeds){
 // The wolf choice is shown at level 1; keep it separate from the realistic rat->wolf route.
 for(const way of ['blind','timed','autoOnly'])direct.push({race,seed,opponent:'wolf',way,...fight(hero(race),'wolf',way,seed)});
 const s=hero(race),state=stats();
 farmTo(s,2,seed,state);
 state.rest+=rest(s);const w=fight(s,'wolf','timed',seed,state.tries++);
 after(s,w,state);assert(w.result==='win'&&s.activePet&&G.petSpecies(s,s.activePet)==='wolf','lawful first wolf');
 farmTo(s,5,seed,state);
 buyStage(s,'guard',state.gearActions);training(s);state.rest+=rest(s,1,1);
 const guards=structuredClone(s);
 profiles.push({race,seed,checkpoint:'guard',state:structuredClone(state),snapshot:stat(guards)});
 // All forks use the same legally earned weapon, armor, consumables, level and skills.
 function forks(x,id,stage){
  for(const pet of [false,true])for(const way of ['blind','timed']){
   const y=structuredClone(x);
   if(!pet){assert(y.activePet);assert(G.assignPet(y,y.activePet,'reserve'));}
   routes.push({race,seed,id,stage,pet,way,...fight(y,id,way,seed)});
  }
 }
 forks(guards,'guard','prepared-5');
 const guardAttempts=[];
 let guard=fight(s,'guard','timed',seed,state.tries++);after(s,guard,state);guardAttempts.push(guard);
 // The region really stays locked on a defeat. Recovery is legal wolf farming;
 // the next level unlocks a real new action, not an injected equipment/stat boost.
 if(guard.result!=='win'){
  farmTo(s,7,seed,state);training(s);buyStage(s,'guard-ward',state.gearActions);state.rest+=rest(s,1,1);
  forks(s,'guard','prepared-7-after-loss');
  guard=fight(s,'guard','timed',seed,state.tries++);after(s,guard,state);guardAttempts.push(guard);
 }
 if(guard.result!=='win'){
  farmTo(s,8,seed,state);training(s);buyStage(s,'guard-ward',state.gearActions);state.rest+=rest(s,1,1);
  guard=fight(s,'guard','timed',seed,state.tries++);after(s,guard,state);guardAttempts.push(guard);
 }
 if(guard.result!=='win'){profiles.push({race,seed,checkpoint:'blocked-guard',state,guardAttempts});continue;}
 state.rest+=rest(s,1,1);
 forks(s,'warden','first-unlock');
 farmTo(s,9,seed,state);
 training(s);buyStage(s,'warden',state.gearActions);state.rest+=rest(s,1,1);
 forks(s,'warden','learned-interrupt-9');
 farmTo(s,10,seed,state);
 training(s);buyStage(s,'warden',state.gearActions);state.rest+=rest(s,1,1);
 forks(s,'warden','prepared-10');
 const step=stat(s),wardenAttempts=[];
 if(!sample&&race==='shadow'){sample={seed,guard:guards,warden:structuredClone(s)};}
 for(const branch of ['none','warrior','summoner']){
  const z=structuredClone(s),prep=strengthen(z,branch,seed);
  sensitivity.push({race,seed,branch,prep,...fight(z,'warden','prepared',seed)});
 }
 let warden=fight(s,'warden','timed',seed,state.tries++);after(s,warden,state);wardenAttempts.push(warden);
 for(const lv of [11,12])if(warden.result!=='win'){
   farmTo(s,lv,seed,state);training(s);buyStage(s,'warden',state.gearActions);state.rest+=rest(s,1,1);
   warden=fight(s,'warden','timed',seed,state.tries++);after(s,warden,state);wardenAttempts.push(warden);
 }
 profiles.push({race,seed,checkpoint:'warden',state,step,warden,kills:s.kills,guardAttempts,wardenAttempts});
}
const median=x=>{x=[...x].sort((a,b)=>a-b);return x.length?(x[Math.floor((x.length-1)/2)]+x[Math.ceil((x.length-1)/2)])/2:null;};
const summary=xs=>{
 const wins=xs.filter(x=>x.result==='win');
 return {n:xs.length,w:wins.length,l:xs.filter(x=>x.result==='loss').length,t:xs.filter(x=>x.result==='timeout').length,
   sec:median(wins.map(x=>x.elapsed)),allSec:median(xs.map(x=>x.elapsed)),heavy:median(xs.map(x=>x.heavy)),
   interruptions:median(xs.map(x=>x.interrupt)),
   minHpWin:median(wins.map(x=>100*x.minHp)),pots:median(xs.map(x=>x.casts?.potion||0)),
   petShare:median(wins.map(x=>100*x.petDamage/x.damage).filter(Number.isFinite)),
   received:median(xs.map(x=>x.received).filter(Number.isFinite)),
   mp:median(wins.map(x=>100*x.after.mp/x.before.mp))};
};
const label=r=>[r.opponent||r.id,r.stage||'direct',r.pet?'pet':'no-pet',r.way].join('/');
const keys=[...new Set([...direct,...routes].map(label))];
const result={head:publicCandidate,kernelSHA256:sha,seeds,races,cityRewards:process.env.QA_EARLY_CITY==='1',policy:'actual engine in 0.25s ticks, direct level-1 wolf + trained whole route and matched snapshots',
 summary:Object.fromEntries(keys.map(k=>[k,summary([...direct,...routes].filter(r=>label(r)===k))])),
 sensitivitySummary:Object.fromEntries(['none','warrior','summoner'].map(k=>[k,summary(sensitivity.filter(x=>x.branch===k))])),sensitivity,playtime:Object.fromEntries(['guard','warden'].map(k=>{const rr=profiles.filter(x=>x.checkpoint===k);return [k,{
   n:rr.length,cols:['chronological combat seconds','recover seconds','deaths so far','actions started'],
   medians:['combat','rest','deaths','tries'].map(f=>median(rr.map(x=>x.state[f]))),
   ...k==='warden'?{winBy12:rr.filter(x=>x.warden.result==='win').length,firstTryWins:rr.filter(x=>x.wardenAttempts[0].result==='win').length,kills:median(rr.map(x=>x.kills))}:{}
 }];})),profiles,routes,direct};
if(process.env.QA_EARLY_FIXTURE&&sample)fs.writeFileSync(process.env.QA_EARLY_FIXTURE,JSON.stringify(sample));
if(process.env.QA_EARLY_SUMMARY==='1'){
 for(const k of ['profiles','routes','direct','sensitivity'])delete result[k];
}
console.log(JSON.stringify(result,null,2));
