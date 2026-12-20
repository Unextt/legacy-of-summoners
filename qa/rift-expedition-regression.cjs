'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const B=loadEngine(get('be9b8e115c54a694bfff7ca4624dbd065ec33d1c'));
const G=loadEngine(fs.readFileSync(GAME)),R=G.Rifts;
const clone=(g,s)=>{let b=g.load(JSON.stringify(s));assert(b,'profile rejected at '+(s.run?.phase||s.run?.room||'idle'));return b};
const band=[1,15,50,150],tierIds=[0,1,2,3,4,5,6,7];
const report=(tag,value)=>console.log(JSON.stringify({tag,...value}));
const rng=()=>.37;
const themeAt=(r,tier)=>Object.values(r.themes).find(t=>t.tier===tier)?.id;
const stone=(s,r,tier,theme=themeAt(r,tier),seed=29301)=>{let x={id:s.rifts.seq++,seed,rarity:0,tier,theme,stored:false};s.rifts.stones.push(x);return x};
const equipped=['weapon','armor','head','feet','ring','belt'];
const summary=s=>({lv:s.lv,xp:s.xp,gold:s.gold,jp:s.jp,cubes:s.cubes,armorCubes:s.armorCubes,ancient:s.ancient,wins:s.rifts.wins,losses:s.rifts.losses,queue:[...s.rifts.queue],last:s.rifts.last,history:s.rewardMeta.history.map(({mode,...v})=>v),stones:s.rifts.stones.map(x=>x.id)});
function prep(hero,lv){
 const s=hero.fresh('Rift QA','shadow');s.lv=lv;
 if(lv<=1)return s;
 if(lv>=50){s.path='mage';s.spec=lv===150?'oracle':'pyro';s.jlv=lv===150?50:20}
 s.jp=200000;s.gold=200000;s.potions=lv>=50?12:5;
 s.bosses=hero.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
 for(const slot of equipped){
  const pair=Object.entries(hero.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly&&!g.fate&&id!=='twig'&&(!g.art32||lv>=50)).sort((a,b)=>b[1].lv-a[1].lv)[0];
  if(!pair)continue;
  const id=hero.grantGear(s,pair[0]);assert(id&&hero.equip(s,id));
  s.items[id].plus=lv===150?12:lv>=50?6:3;
 }
 const id=hero.grantPet(s,lv>=50?'titan':'wolf');assert(id&&hero.assignPet(s,id,'active'));
 Object.assign(s.pets[id],{lv:Math.max(1,lv-5),stage:lv>120?3:lv>60?2:1,plus:lv>60?4:0});
 if(lv>=50&&hero.Echo.dualAllowed(s)){
  const id2=hero.grantPet(s,'fairy');assert(id2&&hero.Echo.setSecond(s,id2));
  Object.assign(s.pets[id2],{lv:lv-5,stage:lv>120?3:lv>60?2:1,plus:lv>60?4:0});
 }
 for(const [k,d] of Object.entries(hero.skills))if(hero.canLearn(s,k)){
  while(s.skill[k]<Math.min(hero.skillRankCap(s,d),lv>=50?5:3)&&hero.learn(s,k)){}
 }
 s.hp=hero.maxHp(s);s.mp=hero.maxMp(s);return clone(hero,s);
}
function nativeRoute(g,s,{wager=false,max=1800,assist=false,stopAtDecision=false}={}){
 const r=g.Rifts,rooms=[],start=s.rifts.wins;
 let t=0,last=null,decisions=0;
 while(s.run&&t<max){
  const f=s.fight;
  if(r.decision?.(s)){if(stopAtDecision)break;decisions++;assert(r.resolveDecision(s,wager),'decision handler'); }
  else if(!f){
   const row=r.current(s);if(!row)break;
   if(['cache','altar','trial'].includes(row.kind))assert(r.choose(s,row.kind==='cache'));
   else assert(r.begin(s),row.kind);
  }else{
   if(last!==f){last=f;rooms.push({row:r.current(s).kind,level:r.rules(s).lv,hp:f.maxHp,atk:r.rules(s).atk})}
   if(assist){f.hp=1;f.heroNext=.25;f.enemyNext=30;}
   if(f.telegraph>0){g.cast(s,'stun',rng);if(f.telegraph>0)g.cast(s,'ward',rng);}
   if(s.hp<g.maxHp(s)*.48)g.potion(s);
   if(s.hp<g.maxHp(s)*.85)g.cast(s,'drain',rng);
   if(s.hp<g.maxHp(s)*.67)g.cast(s,'ward',rng);
   if(!f.effects.weak&&s.hp<g.maxHp(s)*.9)g.cast(s,'curse',rng);
   for(const k of ['renewal','legend_oracle_3','legend_pyro_1','sig_pyro','legend_pyro_2','legend_pyro_3','astral','arcane','bolt']){
    if(k==='renewal'&&s.hp>g.maxHp(s)*.75)continue;
    g.cast(s,k,rng);
   }
   g.tick(s,rng,.25);t+=.25;
  }
 }
 return {rooms,t,decisions,won:s.rifts.wins===start+1,last:s.rifts.last,status:s.run?.phase??s.rifts.last?.status};
}
for(const lv of band)for(const t of tierIds){
 let s=G.fresh('Gate QA','wild');s.lv=lv;s.hp=G.maxHp(s);
 const x=stone(s,R,t,themeAt(R,t),9100+t);
 assert.equal(R.entryReason(s,x,t),'',lv+'/'+t);
 assert(R.enter(s,x.id,t));
 assert(!R.stone(s,x.id)&&R.active(s));
 s=clone(G,s);assert(R.begin(s));s=clone(G,s);
 const f=s.fight,q=R.rules(s),route=R.rooms(s.run);
 assert(f.maxHp>0&&q.atk>0&&route.at(-1).kind==='boss');
 assert(R.lose(s,'Отступление'));
 assert.equal(s.rifts.wins,0);assert(!R.stone(s,x.id));assert.deepEqual(Object.keys(s.rifts.last.loot),[]);
 clone(G,s);
}
{
 let s=G.fresh('Starter QA','shadow');
 const x=R.claimStarter(s);assert(x,'no starter');
 assert(!R.claimStarter(s),'repeat claim');
 const high=clone(G,s);
 assert.equal(R.entryReason(high,x,7),'','L1 starter cannot be used for VIII');
 assert(R.enter(high,x.id,7));
 assert.equal(high.run.stone.tier,7);
 assert(R.active(clone(G,high)));
 s=clone(G,s);assert(!R.claimStarter(s),'repeat after reload');
 const selling=clone(G,s);
 assert(!R.sell(selling,x.id)&&!R.forge(selling,x.id,'rarity'),'starter must not be a trade or craft resource');
 assert(R.enter(s,x.id,0));
 const opener=nativeRoute(G,s);assert(opener.won,'unseeded starter must be beatable with the standard initial profile');
 report('starter real route',opener);
 assert(!R.claimStarter(s),'repeat after exit');
}
for(const [lv,t] of [[15,1],[50,3],[150,6],[150,7]]){
 const s=prep(G,lv),x=stone(s,R,t);assert(R.enter(s,x.id,t));
 const out=nativeRoute(G,s);report('live combat',{lv,t,time:out.t,won:out.won});
}
{
 let old=prep(B,18),x=stone(old,B.Rifts,0);
 assert(B.Rifts.enter(old,x.id)&&B.Rifts.begin(old));
 B.tick(old,rng,.25);
 const before={route:B.Rifts.rooms(old.run),fight:old.fight,rules:B.Rifts.rules(old)};
 const moved=clone(G,old),after={route:R.rooms(moved.run),fight:moved.fight,rules:R.rules(moved)};
 const plain=x=>JSON.parse(JSON.stringify(x));
 assert.deepEqual(plain(before),plain(after));
 report('legacy active reload',{hp:moved.fight.hp,room:moved.run.room,legacyPhase:typeof moved.run.phase});
 const previous=nativeRoute(B,old,{assist:true}),current=nativeRoute(G,moved,{assist:true});
 assert(previous.won&&current.won);
 assert.deepEqual(plain(previous.last),plain(current.last),'legacy in-flight clear must retain its old loot and completion');
 assert.deepEqual(plain(old.rifts.stones),plain(moved.rifts.stones),'legacy replacement stones must preserve act/rarity');
 assert.deepEqual(['gold','jp','xp','cubes','armorCubes','ancient'].map(k=>old[k]),['gold','jp','xp','cubes','armorCubes','ancient'].map(k=>moved[k]));
}
{
 const themes=Object.values(R.themes),seenMechanics=new Set(),bosses=new Set();
 for(const [i,t] of themes.entries())for(const tier of [0,7]){
  const state=G.fresh('Act QA'),x=stone(state,R,t.tier,t.id,27301+i);
  const info=R.profile(x,tier);assert(info&&info.act===t.id&&info.tier===tier);
  assert(t.mobs.includes(info.firstEnemy)&&t.bosses.includes(info.enemy));
  assert(R.enter(state,x.id,tier));const restored=clone(G,state);
  assert.equal(R.rooms(restored.run).at(-1).enemy,info.enemy);
  seenMechanics.add(info.mechanic);bosses.add(info.enemy);
 }
 assert.equal(themes.length,12);assert(seenMechanics.size>=3&&bosses.size>=8);
 report('current acts',{themes:themes.length,mechanics:seenMechanics.size,firstLastTierChecks:themes.length*2});
}
{
 let s=prep(G,50),x=stone(s,R,3);
 assert(R.enter(s,x.id,3));
 const result=nativeRoute(G,s,{assist:true,stopAtDecision:true});
 assert(R.decision(s)&&s.run.phase==='decision'&&s.rifts.wins===1,'victory not posted exactly once before seal choice or no decision');
 s=clone(G,s);
 const d=R.decision(s),safe=clone(G,s),risk=clone(G,s);
 assert(R.resolveDecision(safe,false));
 assert(!R.resolveDecision(safe,false),'safe payout replay');
 const cubeRows=t=>t.rewardMeta.history.flatMap(x=>x.items).filter(x=>x.type==='resource'&&x.id==='cubes').reduce((n,x)=>n+x.count,0);
 assert.equal(safe.rewardMeta.wins,1);assert.equal(cubeRows(safe),d.safeCubes);
 assert.equal(cubeRows(clone(G,safe)),d.safeCubes);
 assert(R.resolveDecision(risk,true)&&risk.run?.phase==='surge','surge did not start');
 const mid=clone(G,risk);
 assert.deepEqual(JSON.parse(JSON.stringify(mid.run)),JSON.parse(JSON.stringify(risk.run)));
 assert(!R.resolveDecision(mid,true),'surge replay started');
 nativeRoute(G,mid,{assist:true});
 assert.equal(mid.rifts.last?.wager,'won');
 assert.equal(mid.rewardMeta.wins,1);
 assert.equal(cubeRows(mid),d.wagerCubes);
 assert.deepEqual(['gold','jp','xp','armorCubes','ancient'].map(k=>mid[k]),['gold','jp','xp','armorCubes','ancient'].map(k=>safe[k]));
 assert(R.lose(risk,'Отступление')&&risk.rifts.wins===1&&risk.rifts.last?.wager==='lost'&&!risk.rifts.last?.loot.cubes,'wager retreat lost the base win or paid optional wager');
 report('decision atomic',{preview:d,banked:safe.rifts.last?.loot.cubes,won:mid.rifts.last?.loot.cubes,lost:risk.rifts.last?.loot.cubes,control:result.status});
}
{
 const initial=prep(G,150);
 const stones=[stone(initial,R,0,'forest',387),stone(initial,R,1,'crypt',328),stone(initial,R,2,'ruins',43)];
 const all=stones.map(x=>x.id);
 // Queue with the actual public action, ordered as the player requested.
 for(const [i,x] of all.slice(1).entries())assert(R.toggleQueue(initial,x,i+1));
 assert(R.enter(initial,all[0],0));
 initial.farm.skills=['astral','arcane','bolt'];
 initial.rifts.offline=true;initial.rifts.auto=true;
 const on=clone(G,initial),off=clone(G,initial);
 let used=0;while(used<1800&&(on.run||on.rifts.queue.length)){G.tick(on,rng,.25);used+=.25}
 const paid=R.offline(off,1800);
 const deltas=s=>JSON.parse(JSON.stringify(summary(s)));
 assert.deepEqual(deltas(on),deltas(off),'online/offline delta');
 assert.equal(on.rifts.wins,3,'queue did not actually finish three');
 assert.deepEqual(['cubes','armorCubes','skillCubes'].map(k=>on[k]),['cubes','armorCubes','skillCubes'].map(k=>initial[k]),'low-tier practice must not mint cube payouts');
 assert.equal(R.stake(on,{theme:'forest',tier:6,rarity:0}).practice,false,'endgame VII remains a real reward route');
 assert.equal(R.stake(on,{theme:'forest',tier:6,rarity:0}).safeCubes,1);
 assert(!all.some(x=>R.stone(on,x))&&!on.rifts.queue.length&&!on.run);
 const restored=clone(G,off);const before=deltas(restored);assert.equal(R.offline(restored,120),0);assert.deepEqual(deltas(restored),before);
 report('real queue parity',{ids:all,wins:on.rifts.wins,paid,used,left:restored.rifts.offlineLeft,cubes:on.cubes-initial.cubes});
}

{
 const s=G.fresh('First true wager','shadow'),x=R.claimStarter(s);
 assert(R.enter(s,x.id,0));
 const out=nativeRoute(G,s,{wager:true});
 assert.equal(s.rifts.wins,1);assert.equal(s.rewardMeta.wins,1);
 assert.equal(out.last?.wager,'won');report('starter real wager',{seconds:out.t,cubes:out.last.loot.cubes});
}
{
 let s=prep(G,150);
 const a=stone(s,R,0,'forest',401),b=stone(s,R,0,'forest',500),c=stone(s,R,2,'ruins',527);
 assert(R.toggleQueue(s,b.id,1)&&R.toggleQueue(s,c.id,3));
 assert(R.enter(s,a.id,0));s.rifts.auto=true;s.rifts.offline=true;
 assert(R.lose(s,'Отступление'));
 s=clone(G,s);
 assert(s.rifts.queuePaused&&s.rifts.queue.join(',')===[b.id,c.id].join(','));
 assert.equal(R.offline(s,120),0);
 assert(R.resumeQueue(s));
 assert(s.run.stone.id===b.id&&s.run.stone.tier===1&&!R.stone(s,b.id)&&R.stone(s,c.id));
 s=clone(G,s);assert.equal(s.rifts.queueTiers[c.id],3);
 report('cancel pause resume', {active:[s.run.stone.id,s.run.stone.tier],queued:[...s.rifts.queue],nextTier:s.rifts.queueTiers[c.id]});
}

{
 const s=G.fresh('Training recovery QA'),x=R.claimStarter(s);
 assert(R.enter(s,x.id,7)&&R.lose(s,'Отступление'));
 const refill=R.offer(s,'hunt',1,false);
 assert(refill?.training&&!R.sell(s,refill.id),'first relevant hunt after a spent training stone must refill without opening a payout');
 assert(!R.forge(s,refill.id,'rarity'));
 const seller=G.fresh('Liquidation QA');
 let immediate=0;
 for(let i=0;i<6;i++){
  const trade=stone(seller,R,0);assert(R.sell(seller,trade.id));
  const next=R.offer(seller,'hunt',1,false);
  if(next){immediate++;assert(R.sell(seller,next.id));}
 }
 assert(immediate<6,'liquidating the last stone must not guarantee a replacement');
 report('training recovery and liquidation',{trainingRefill:refill.id,immediateRandomReplacements:immediate});
}
{
 const s=G.fresh('Reward preview QA'),x=stone(s,R,0,'forest',17797);
 assert.deepEqual(JSON.parse(JSON.stringify(R.lootPreview(s,x,0))),
  {equipment:true,echo:false,returnStone:true,practice:false},'tier I never drops a Rift Echo wing or relic');
 assert.equal(R.lootPreview(s,x,1).echo,true,'tier II can drop an Echo item');
 report('accurate first-tier preview',{equipment:true,echoI:false,echoII:true});
}
report('current Rift contract',{admissionReloadCases:band.length*tierIds.length,legacySnapshot:true,queue:true,wager:true});
