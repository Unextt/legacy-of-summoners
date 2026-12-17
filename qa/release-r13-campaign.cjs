'use strict';
// A single persistent hero per run. No direct writes to level, XP, gold,
// equipment stats, boss flags, pet levels or quest progress.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME));
const seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
function run(path,spec,random){
 let s=G.fresh('Campaign QA'),seconds=0,attempts=0,wins=0,losses=0,blocked=null;
 const milestones=[],bossTrials=[],bossAfter=new Map(),bossLosses=new Map();
 const score=(g,item)=>g?((g.atk||0)+(g.def||0)+(g.hp||0)/6)*(1+.12*(item?.rarity||0)+.07*(item?.grade||0)+.06*(item?.plus||0)):0;
 function current(slot){return slot==='weapon'?s.weapon:slot==='armor'?s.armor:s.extraGear[slot];}
 function manage(){
  if(s.encounterMeta.pending)G.encounterSkip(s);
  for(const slot of Object.keys(G.slots)){
   const owned=s.owned.filter(id=>{const g=G.gearFor(id);return g&&g.slot===slot&&g.lv<=s.lv&&!s.items[id].broken;});
   const best=owned.sort((a,b)=>score(G.gearFor(b),s.items[b])-score(G.gearFor(a),s.items[a]))[0];
   if(best&&best!==current(slot)&&score(G.gearFor(best),s.items[best])>score(G.gearFor(current(slot)),s.items[current(slot)]))G.equip(s,best);
  }
  for(const id of s.owned.slice())if(s.owned.length>35&&G.canSellGear(s,id))G.sellGear(s,id);
  if(s.pendingLoot)G.claimPendingLoot(s);
  if(s.echo.reserve&&typeof G.Echo.claim==='function')G.Echo.claim(s);
  for(const id of Object.keys(G.quests))if(G.questAvailable(s,id)){G.acceptQuest(s,id);G.claimQuest(s,id);}
  if(!s.path){while(s.jlv<G.pathJob(s)&&G.trainJob(s)){}G.changePath(s,path);}
  else if(!s.spec){while(s.jlv<G.specJob(s)&&G.trainJob(s)){}G.specialize(s,spec);}
  else if(s.jlv<G.jobCap(s)&&s.jp>300)G.trainJob(s);
  const keys=Object.keys(G.skills).filter(k=>G.canLearn(s,k));
  for(const key of keys.sort((a,b)=>(s.skill[a]||0)-(s.skill[b]||0)))if(s.jp>80||s.skill[key]===0)G.learn(s,key);
  const pet=s.pets[s.activePet];
  if(pet){G.evolvePet(s,s.activePet);for(const k of ['power','skill','unity'])G.trainPet(s,s.activePet,k);if(s.lv>=35&&s.gold>1000)for(const k of ['weapon','armor'])G.improvePetGear(s,s.activePet,k);}
  for(const slot of Object.keys(G.slots)){
   const old=current(slot),oldScore=score(G.gearFor(old),s.items[old]);
   const options=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&!g.dropOnly&&g.lv<=s.lv&&g.price>0&&g.price<=s.gold-45&&score(g)>oldScore*1.25);
   options.sort((a,b)=>score(b[1])-score(a[1]));
   if(options[0])G.buy(s,options[0][0]);
  }
  // Use earned resources and normal player-facing improvement APIs.
  // Grade, safe enchantments, socketing, skill cards and passive training were
  // absent from the first diagnostic, making its repeated boss losses misleading.
  for(const id of G.equipped(s)){
   const item=s.items[id],g=G.gearFor(id);if(!item||!g||item.broken)continue;
   const target=s.lv>=100?10:s.lv>=50?6:s.lv>=20?3:1;
   while(item.grade<target&&s.gold>G.gradeCost(s,id)+100&&G.improve(s,id)){}
   if(['weapon','armor','head','feet'].includes(g.slot)){
    const q=G.forgeQuote(s,id);if(item.plus<4&&q&&!q.risk&&s.gold>q.cost+100)G.enchant(s,id,random);
    else if(s.lv>=100&&item.plus<8&&q&&s.powder>0&&s.gold>q.cost+500)G.enchant(s,id,random,true);
   }
   for(const stone of Object.keys(G.stoneTypes).sort((a,b)=>(G.stoneTypes[b].minLv||0)-(G.stoneTypes[a].minLv||0))){
    if(G.stoneCanSocket(s,id,stone))G.socket(s,id,stone);
   }
  }
  for(const key of keys)for(let rank=5;rank>G.cardRank(s,key);rank--)if(G.equipCard(s,key,rank))break;
  if(s.spec)for(const key of Object.keys(G.Talent.catalog))G.Talent.train(s,key);
  if(s.jp>500){
   for(const key of Object.keys(G.PM.catalog))if(s.jp>500)G.PM.train(s,key);
   for(const key of Object.keys(G.growthCatalog))if(s.jp>500)G.growthTrain(s,key);
  }
  // Earned collections can improve a stalled late-game build without raw stat edits.
  if(s.lv>=50){
   for(const k of Object.keys(G.Echo.chest))if(s.echo.chests[k]>0&&G.Echo.count(s.echo,false)<G.Echo.limit)G.Echo.open(s,k,Math.min(10,s.echo.chests[k],G.Echo.limit-G.Echo.count(s.echo,false)),random);
   const echoScore=x=>{
    const m=G.Echo.catalog[x.model];
    return m.slot==='wing'?Object.entries(G.Echo.wingBonuses(s,m.id)).reduce((n,[k,v])=>n+v*({hp:.15,atk:1,def:2,leech:30,evasion:10,attackSpeed:path==='warrior'?12:2,castSpeed:path==='warrior'?2:12,pet:path==='summoner'?15:3}[k]||1),0):
     x.effects.reduce((n,k)=>{const a=G.Echo.effects[k];return n+a.value*({guard:3,ward:3,brace:3,leech:3,critHeal:2,boss:3,magic:path==='warrior'?0:2,phys:path==='warrior'?2:0,pack:path==='summoner'?2:1,save:2}[a.group]||.3);},0);
   };
   for(const slot of G.Echo.slots){
    const best=Object.entries(s.echo.items).filter(([id,x])=>G.Echo.catalog[x.model].slot===slot&&G.Echo.mayWear(s,x)).sort((a,b)=>echoScore(b[1])-echoScore(a[1]))[0];
    if(best&&s.echo.worn[slot]!==best[0])G.Echo.equip(s,best[0]);
   }
   const best=s.bossCards.slice().sort((a,b)=>{const score=id=>{const c=G.bossCards[id];return c.value*({hp:.22,def:3,atk:1}[c.stat]||0);};return score(b)-score(a);})[0];
   if(best&&s.bossCard!==best)G.equipBossCard(s,best);
  }
  while(s.potions<(s.lv>=100?20:s.lv>=50?8:3)&&s.gold>=45&&G.buy(s,'potion')){}
 }
 function recover(){
  let n=0;
  while((s.hp<G.maxHp(s)*.95||s.mp<G.maxMp(s)*.9)&&n<60){G.tick(s,random,1);seconds++;n++;}
 }
 function fight(e,tame=false){
  s.petMode=e.boss&&s.lv>=50?'manual':'auto';
  if(!G.start(s,e.id,tame))return 'entry-blocked';
  const before=s.kills;let ticks=0;
  while(s.fight&&ticks<2400){
   if(ticks%4===0){
    const ratio=s.hp/G.maxHp(s);
    if(ratio<(e.boss ? .62 : .5))G.potion(s);
    if(s.petMode==='manual'&&s.activePet&&s.fight)G.petCast(s,random);
    if(!s.fight){ticks++;break;}
    const learned=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k));
    const classSkills=learned.filter(k=>G.skills[k].spec===s.spec&&s.spec).sort((a,b)=>(G.skills[b].legendTier??-1)-(G.skills[a].legendTier??-1));
    const rotation=(bossLosses.get(e.id)||0)%3;
    const defensive=['ward','drain','spiritward','renewal'];
    const order=[...new Set(['stun',...(rotation===1?classSkills: defensive),...(rotation===1?defensive:classSkills),...learned.filter(k=>k.startsWith('sig_')),'bolt',...learned])];
    for(const k of order){
     if(!learned.includes(k)||k==='stun'&&!s.fight.telegraph||['drain','spiritward','renewal'].includes(k)&&ratio>.75)continue;
     if(G.cast(s,k,random))break;
    }
   }
   G.tick(s,random,.25);ticks++;
  }
  seconds+=ticks/4;attempts++;
  if(s.fight)return 'timeout';
  if(s.kills>before){wins++;return 'win';}
  losses++;return 'defeat';
 }
 const targets=[10,20,50,80,110,130,150];
 const campaignBosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly);
 while(attempts<12000){
  manage();recover();
  if(s.lv===150&&campaignBosses.every(e=>s.bosses.includes(e.id)))break;
  const eligible=G.enemies.filter(e=>!e.dungeonOnly&&G.openZone(s,e.zone)&&e.lv<=s.lv);
  const normal=eligible.filter(e=>!e.boss).sort((a,b)=>b.lv-a.lv);
  const gate=eligible.filter(e=>e.boss&&!s.bosses.includes(e.id)&&attempts>=(bossAfter.get(e.id)||0)).sort((a,b)=>a.lv-b.lv)[0];
  const tame=!s.activePet&&eligible.find(e=>!e.boss&&e.pet&&s.cards[e.pet]>0);
  // After repeated defeats, temporarily farm a weaker eligible opponent.
  const fallback=Math.min(normal.length-1,Math.floor(Math.max(0,losses-wins)/3));
  const e=gate||tame||normal[Math.max(0,fallback)];
  if(!e){blocked='no eligible encounter';break;}
  const oldLv=s.lv;
  const outcome=fight(e,!!tame&&e===tame&&!gate);
  if(gate){
   bossTrials.push({id:e.id,lv:oldLv,outcome,seconds,attack:G.attack(s),defense:G.def(s),maxHp:G.maxHp(s)});
   if(outcome!=='win'){
    const n=(bossLosses.get(e.id)||0)+1;bossLosses.set(e.id,n);
    // Allow time for earned upgrades; no hundreds of identical immediate retries.
    bossAfter.set(e.id,attempts+Math.min(80,8+n*4));
   }
  }
  if(outcome==='entry-blocked'||outcome==='timeout'){blocked=outcome+': '+e.id;break;}
  for(const lv of targets)if(oldLv<lv&&s.lv>=lv)milestones.push({lv,attempts,wins,losses,seconds});
  if(attempts%100===0){
   const loaded=G.load(JSON.stringify(s));assert(loaded,'earned campaign save rejected at '+attempts);
   assert.equal(loaded.lv,s.lv);assert.equal(loaded.gold,s.gold);assert.equal(loaded.kills,s.kills);s=loaded;
  }
 }
 const remaining=campaignBosses.filter(e=>!s.bosses.includes(e.id)).map(e=>e.id);
 return {path,spec,level:s.lv,seconds,attempts,wins,losses,milestones,bossTrials,remaining,blocked:blocked||(attempts>=12000?'attempt cap':null),complete:s.lv===150&&!remaining.length&&!blocked,actualSpec:s.spec,pet:!!s.activePet};
}
const chosen=Object.entries(G.paths).map(([path,p])=>[path,p.specs[0]]);
const rows=chosen.map(([path,spec],i)=>{const r=run(path,spec,seed(98100+i));console.log('R1.3 CAMPAIGN '+JSON.stringify(r));return r;});
fs.mkdirSync('qa-output/release-i18n',{recursive:true});
fs.writeFileSync('qa-output/release-i18n/r13-campaign.json',JSON.stringify({rows,limitations:'Automated persistent ordinary hunt and world bosses using actual gates, rewards, shops, JP and combat. One specialization per path; earned grade/safe and protected enchant/stone/skill-card/talent/mastery, equipped relics/wings/boss cards, pet gear and manual boss skill preparation, adaptive retry spacing and alternative rotations; skips optional encounters and dungeons. Simulated combat/recovery seconds, not human playtime. A stalled heuristic is not proof of impossible progression.'},null,2));
if(process.argv.includes('--gate')&&rows.some(r=>!r.complete||r.actualSpec!==r.spec))process.exitCode=1;
