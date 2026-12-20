'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const {execFileSync}=require('node:child_process');
const G=loadEngine(fs.readFileSync(GAME)),R=G.Rifts;
const legacyHead=process.env.RIFT_SCENARIO_LEGACY_HEAD||execFileSync('git',['log','-1','--format=%H','--grep=^Add named Rifts, endgame marks and mobile hall$'],{encoding:'utf8'}).trim();
const B=loadEngine(get(legacyHead));
const enterOld=(s,id,tier)=>{
 const legacy=B.load(JSON.stringify(s));assert(legacy);
 assert(B.Rifts.enter(legacy,id,tier));return restore(legacy);
};
const rng=()=>.37,plain=x=>JSON.parse(JSON.stringify(x));
const restore=s=>{const out=G.load(JSON.stringify(s));assert(out,'restore at '+(s.run?.legendState?.choice||'no choice'));return out};
const seedStone=(s,theme='forest',seed=29301,tier=0,rarity=0)=>{
 const x={id:s.rifts.seq++,seed,rarity,tier,theme,stored:false};s.rifts.stones.push(x);return x;
};
function prep(lv){
 let s=G.fresh('Legend QA','shadow');s.lv=lv;
 if(lv>1){
  s.path='mage';s.spec=lv===150?'oracle':'pyro';s.jlv=lv===150?50:20;s.jp=210000;s.gold=200000;s.potions=12;
  s.bosses=G.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
  for(const slot of ['weapon','armor','head','feet','ring','belt']){
   const pick=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly&&!g.fate&&id!=='twig').sort((a,b)=>b[1].lv-a[1].lv)[0];
   if(pick){const id=G.grantGear(s,pick[0]);assert(id&&G.equip(s,id));s.items[id].plus=lv===150?12:6;}
  }
  for(const [k,d] of Object.entries(G.skills))if(G.canLearn(s,k))
   while(s.skill[k]<Math.min(G.skillRankCap(s,d),5)&&G.learn(s,k)){}
 }
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);return restore(s);
}
function route(s,{option=null,untilChoice=false,assist=false,protect=true}={}){
 let time=0,tell=false,seen=false,mechanic=null;
 while(s.run&&time<700){
  if(R.legendChoice(s)){
   if(untilChoice)break;
   assert(R.chooseLegend(s,option||R.legendChoice(s).options[0]));seen=true;
  }else if(R.decision(s)){
   assert(R.resolveDecision(s,false));
  }else if(!s.fight){
   const row=R.current(s);
   if(['cache','altar','trial'].includes(row.kind))assert(R.choose(s,row.kind==='cache'));
   else assert(R.begin(s),'begin '+row.kind);
  }else{
   const f=s.fight,kind=R.current(s).kind,c=R.legendStatus(s);
   if(c?.ready)mechanic=c;
   if(assist){f.hp=1;f.heroNext=.25;f.enemyNext=30;}
   if(protect&&f.telegraph>0){tell=true;if(!G.cast(s,'stun',rng))G.cast(s,'ward',rng);}
   if(s.hp<G.maxHp(s)*.48)G.potion(s);
   if(s.hp<G.maxHp(s)*.85)G.cast(s,'drain',rng);
   if(s.hp<G.maxHp(s)*.67)G.cast(s,'ward',rng);
   if(!f.effects.weak&&s.hp<G.maxHp(s)*.9)G.cast(s,'curse',rng);
   if(!c||!['alternating','cadence'].includes(c.choice)||c.ready||kind!=='boss'){
    for(const k of ['renewal','legend_oracle_3','legend_pyro_1','sig_pyro','legend_pyro_2','legend_pyro_3','astral','arcane','bolt']){
     if(k==='renewal'&&s.hp>G.maxHp(s)*.75)continue;
     G.cast(s,k,rng);
    }
   }else if(c.choice==='cadence'||f.heroNext>.5) G.cast(s,'bolt',rng);
   G.tick(s,rng,.25);time+=.25;
  }
 }
 return {time,tell,seen,mechanic,last:s.rifts.last};
}
const resetHp=s=>{s.hp=G.maxHp(s);s.mp=G.maxMp(s);};
{
 let s=prep(1);
 const d=plain(s);delete d.rifts.legendMarks;delete d.rifts.legendActs;assert.deepEqual(plain(R.legendProgress(restore(d))),{acts:[],count:0,needed:3,ready:false,held:false,marks:0,maxMarks:4});
 for(const theme of ['forest','forest','crypt','ice']){
  resetHp(s);let x=seedStone(s,theme);assert(R.enter(s,x.id,0));
  const result=route(s);assert.equal(result.last.status,'Победа');
 }
 assert.deepEqual([...R.legendProgress(s).acts],['forest','crypt','ice']);assert(R.legendProgress(s).ready);
 const x=R.claimLegend(s,'echo');assert(x&&!R.claimLegend(s,'duet')&&x.legend==='echo');assert.equal(R.salePrice(x),0);
 assert(!R.sell(s,x.id)&&!R.forge(s,x.id,'up')&&!R.toggleQueue(s,x.id));
 assert(R.move(s,x.id,true));s=restore(s);assert(R.legendProgress(s).held&&!R.legendProgress(s).ready);
 assert(R.move(s,x.id,false));resetHp(s);assert.equal(R.entryReason(s,R.stone(s,x.id),7),'');
 s=enterOld(s,x.id,0);route(s,{untilChoice:true});assert(!R.begin(s)&&!R.advance(s)&&!R.chooseLegend(s,'junk'));
 s=restore(s);assert.deepEqual([...R.legendChoice(s).options],['armor','heavy']);assert(R.chooseLegend(s,'armor')&&!R.chooseLegend(s,'heavy'));
 s=restore(s);assert(!R.legendChoice(s)&&R.begin(s));
 G.tick(s,rng,1);s=restore(s);assert(R.legendStatus(s).count>0);
 const result=route(s);assert.equal(result.last.status,'Победа');assert.equal(result.last.legendObjective,true);assert.equal(s.rifts.legendMarks,0);
 console.log('starter: three distinct actual acts, claim+store+reload, true L1 armor defeat, no endgame mark');
}
{
 for(const [key,option,expectMark] of [['echo','armor',true],['echo','heavy',true],['duet','alternating',true],['duet','cadence',true],['borrowed','borrow',true],['borrowed','decline',false]]){
  let s=prep(150);s.rifts.legendActs=['forest','crypt','ice'];
  const x=R.claimLegend(s,key);assert(x);s=enterOld(s,x.id,6);
  route(s,{untilChoice:true});assert(s.run&&R.legendChoice(s),key);
  s=restore(s);assert(R.chooseLegend(s,option));s=restore(s);
  const winBefore=s.rewardMeta.wins;
  const outcome=route(s);
  assert.equal(outcome.last?.status,'Победа',key+': '+JSON.stringify(outcome));
  assert.equal(outcome.last.legendObjective,expectMark,key+': objective');
  assert.equal(s.rifts.legendMarks,+expectMark,key+': marks');
  assert.equal(s.rewardMeta.wins-winBefore,1);
  assert.equal(s.rifts.last.wager,'banked');assert.equal(s.rifts.last.loot.cubes,1);
  assert(!R.victory || !R.active(s));s=restore(s);
  assert.equal(s.rewardMeta.history.filter(h=>h.rift?.stoneId===x.id).length,1);
  assert.equal(s.rewardMeta.history.find(h=>h.rift?.stoneId===x.id).rift.legendMarks??0,+expectMark);
  assert.equal(s.rifts.legendMarks,+expectMark);
  console.log(key,option,outcome.time,'s',+expectMark,'mark');
 }
}
{
 const s=prep(150),x=seedStone(s,'chaos',11,6,2);
 assert.deepEqual(plain(R.lootPreview(s,x,6)),{equipment:false,echo:false,returnStone:true,practice:false});
 assert.deepEqual(plain(R.lootPreview(s,x,7)),{equipment:true,echo:true,returnStone:true,practice:false});
 assert.deepEqual(plain(R.lootPreview(s,x,0)),{equipment:false,echo:false,returnStone:false,practice:true});
 const legacyVsNew=[0,0];
 for(let seed=1;seed<=32;seed++)for(let modern=0;modern<=1;modern++){
  const h=prep(150);h.rifts.entropy=(seed*1923823)>>>0;const r=seedStone(h,'chaos',seed,6,2);assert(R.enter(h,r.id,6));
  if(!modern)delete h.run.returnVersion;h.rifts.completed=255;
  const result=route(h,{assist:true});
  assert.equal(result.last.status,'Победа');assert(!result.last.loot.gear&&!result.last.loot.echo);
  if(result.last.loot.stone)legacyVsNew[modern]++;
 }
 assert.equal(legacyVsNew[0],0);assert(legacyVsNew[1]>0&&legacyVsNew[1]<32,JSON.stringify(legacyVsNew));
 console.log('controlled VII: legacy returns',legacyVsNew[0]+'/32, new',legacyVsNew[1]+'/32, gear/Echo unchanged');
}
{
 for(const mode of ['retreat','auto','offline','cast-helper','cap']){
  let s=prep(150);s.rifts.legendActs=['forest','crypt','ice'];s.rifts.legendMarks=mode==='cap'?4:0;
  const x=R.claimLegend(s,'echo');s=enterOld(s,x.id,7);route(s,{untilChoice:true});
  assert(R.chooseLegend(s,'armor'));assert(R.begin(s));
  if(mode==='retreat'){assert(R.lose(s,'Отступление'));assert(!R.stone(s,x.id)&&s.rifts.legendMarks===0);}
  else if(mode==='cap'){const result=route(s);assert.equal(result.last?.status,'Победа');assert(result.last.legendObjective);}
  else if(mode==='auto'){s.rifts.auto=true;G.tick(s,rng,.25);s.rifts.auto=false;const result=route(s);assert.equal(result.last?.status,'Победа');assert(result.last.legendObjective);}
  else if(mode==='cast-helper'){s.combatAuto.enabled=true;s.combatAuto.skills=['bolt'];G.tick(s,rng,.25);s.combatAuto.enabled=false;const result=route(s);assert.equal(result.last?.status,'Победа');assert(result.last.legendObjective);}
  else {s.rifts.auto=true;s.rifts.offline=true;s.farm.skills=['astral','arcane','bolt'];assert(R.offline(s,1800)>0);assert.equal(s.rifts.legendMarks,0);}
  assert.equal(restore(s).rifts.legendMarks,mode==='cap'?4:0);
  assert(!s.rifts.last?.loot?.legendMarks);
 }
}
console.log('PASS: legend routes, actual counters, cap/auto/offline, save/history and targeted VII return');
