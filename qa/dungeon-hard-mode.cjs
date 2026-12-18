'use strict';
// node qa/dungeon-hard-mode.cjs BASE.html CANDIDATE.html [REGIONAL_HELPER.cjs]
// All characters and storage are synthetic. Rewards/migrations are exercised by actual victory ticks,
// with HP set to 1 only in the functional test. The separate paired balance matrix never sets fight HP.
const fs=require('node:fs'),a=require('node:assert/strict');
const [base,candidate='summoners-v010c-demo.html',helper=__dirname+'/regional-dungeon-independent.cjs']=process.argv.slice(2);
if(!base)throw Error('Provide baseline HTML exported from 2d0246c.');
const src=fs.readFileSync(helper,'utf8').split('(async()=>{')[0];
const {load,fixture,journal,loaded,enemy,finish,rnd,plain,fixed,unchangedScenario,liveFight}=Function('require',src+
 '\nreturn {load,fixture,journal,loaded,enemy,finish,rnd,plain,fixed,unchangedScenario,liveFight};')(require);
const A=load(base),B=load(candidate),O=A.G,G=B.G,D=G.Roots;
a.equal(A.sha,'08a8b516111545b7b8c48a51643970a914f6c1ac321f97e4984a766f855b2b65','exact baseline');
for(const k of ['dungeons','enemies','zones','gear','FateChances','FateCatalog','quests'])a.deepEqual(plain(G[k]),plain(O[k]),k+' original authored values');
const all=Object.keys(O.dungeons),normal=all.filter(id=>!O.dungeons[id].requires),special=all.filter(id=>O.dungeons[id].requires);
a.equal(normal.length,14);a.equal(special.length,4);
const target=(s,id,t)=>s.rewardMeta.history.flatMap(h=>h.items).filter(k=>k.type==='gear'&&
  D.rewardDungeon(k.roots)===id&&k.roots?.tier===t);
const own=(x,k)=>Object.hasOwn(x,k);
const tag=(s,run)=>s.Roots.contract(run)?.tier;
const allKeys=s=>plain(s.keys);
const named=(E,reward)=>reward.items.filter(x=>x.type==='gear'&&E.G.gear[x.id]?.fate).map(x=>x.id);
function setSequence(E,s,id,model){
 const boss=enemy(E.G,E.G.dungeons[id].rooms.at(-1)),len=E.G.dungeons[id].rooms.length;
 for(let seq=100;seq<100000;seq++)if((E.G.fateSelect(s,'dungeon',boss.lv,id,seq+len,s.lv,1)?.id??null)===model){s.kills=seq;return seq;}
 throw Error('Cannot find RNG witness '+[id,model]);
}
function finishRun(E,s,id,tier=null){
 const rooms=[];
 while(s.run){
  const was=s.run.room,end=was===E.G.dungeons[id].rooms.length-1;
  if(!s.fight)a(E.G.nextRoom(s),id+' start / '+was);
  if(tier!==null&&!end)a.equal(target(s,id,tier).length,0,id+' no premature selected reward');
  rooms.push(finish(E,s));
 }
 a.equal(rooms.at(-1).dungeon,id);
 return rooms;
}
function baselineParity(id,tier=1){
 const E=A,old=E.G,d=old.dungeons[id],level=tier===2?10:Math.max(d.lv,d.entryLv);
 E.setRand(fixed);B.setRand(fixed);
 const s=fixture(old,d,level);
 if(tier===2)s.clears[id]=1;
 if(old.Roots.supports(id)){
  a(old.Roots.select(s,'slot','armor',id));
  if(tier===2)a(old.Roots.select(s,'tier',2,id));
 }else a(!old.Roots.select(s,'tier',2,id));
 a(old.enterDungeon(s,id)&&old.nextRoom(s));
 old.tick(s,rnd(91),.75);
 const x=loaded(A,s,id+' old active journal'), y=loaded(B,s,id+' existing active save must be accepted');
 a.deepEqual(plain(y),plain(x),id+' initial migration snapshot / '+tier);
 const currentA=finish(A,x),currentB=finish(B,y);
 a.deepEqual(currentB,currentA,id+' reward in original active room / '+tier);
 const second=loaded(B,x,id+' old between-room snapshot');
 a.deepEqual(finishRun(B,second,id),finishRun(A,x,id),id+' across remaining rooms / '+tier);
 a.deepEqual(plain(second),plain(x),id+' legacy final snapshot/keys / '+tier);
 return true;
}
const oldAlongside=normal.map(id=>[id,baselineParity(id)]);
for(const id of special){
 a(!D.supports(id),id+' keyed dungeon must not join system');
 a(D.slots.every(x=>!D.models(1,x,id).length&&!D.models(2,x,id).length));
 baselineParity(id);
 const s=fixture(G,G.dungeons[id],150);
 a(!D.allowed(s,2,id)&&!D.select(s,'tier',2,id));
 const out=plain(s);out.keys[G.dungeons[id].requires]=0;
 a(!G.enterDungeon(out,id),id+' keyed access without a key');
}
baselineParity('roots',2);
a.deepEqual(plain(D.tiers),plain(O.Roots.tiers),'Roots original exposed tiers');
const field=G.enemies.filter(e=>!e.boss&&!e.dungeonOnly);
const fieldProof=G.zones.map((_,z)=>field.filter(e=>e.zone===z).at(-1)).filter(Boolean).map(e=>
 unchangedScenario(A,B,E=>{
  const g=E.G,s=fixture(g,{zone:e.zone,lv:e.lv},Math.max(e.lv,5));
  a(g.start(s,e.id));a(!g.Roots.active(s)&&!g.Roots.modifier(s));
  g.tick(s,rnd(9),.75);
  const x=loaded(E,s,'normal field fight');
  return [finish(E,x),x];
 },e.id));
const services=[];
services.push(unchangedScenario(A,B,E=>{
 const g=E.G,s=fixture(g,g.dungeons.starDungeon,50);
 a(g.configureFarm(s,'enabled',true));a(g.configureFarm(s,'offline',true));
 a(g.startOfflineHunt(s,'starmage').ok);a(g.checkpoint(s,1797850000000));
 const x=loaded(E,s,'offline checkpoint');
 const out=g.settleOffline(x,1797850120000,rnd(214));
 a(out&&out.kills>0);
 return [loaded(E,x),out];
},'120s offline hunting & gains'));
services.push(unchangedScenario(A,B,E=>{
 const g=E.G,s=fixture(g,g.dungeons.eternalTrial,150),R=g.Rifts;
 const x={id:s.rifts.seq++,seed:3157,rarity:1,tier:0,theme:'forest',stored:false};
 s.rifts.stones.push(x);a(R.enter(s,x.id)&&R.begin(s));
 a(!g.Roots.active(s)&&!g.Roots.modifier(s));
 g.tick(s,rnd(22),.75);
 const b=loaded(E,s,'active Rift');
 Object.assign(b.fight,{hp:1,heroNext:.25,enemyNext:250,bossNext:250});
 g.tick(b,fixed,2);
 a(b.run.room===1&&!b.fight);
 return [R.rooms(b.run),loaded(E,b)];
},'Rift active & first room'));
services.push(unchangedScenario(A,B,E=>{
 const g=E.G,s=fixture(g,g.dungeons.eternalTrial,150),C=g.Dominion;
 a(!C.enter(s,'land',0,1));s.clears.eternalTrial=1;
 a(C.enter(s,'land',0,1));const v=loaded(E,s,'Dominion fight');
 a(!g.Roots.active(v)&&!g.Roots.modifier(v));
 Object.assign(v.fight,{hp:1,heroNext:.25,enemyNext:250,bossNext:250});
 g.tick(v,fixed,2);a(!v.fight&&C.get(v).lands[0]===1);
 return [g.rewardReport(v),loaded(E,v)];
},'Dominion entry, reload, kill and drop'));
services.push(unchangedScenario(A,B,E=>{
 const g=E.G,s=fixture(g,g.dungeons.starDungeon,50);s.ruby=5;
 a(g.marketBuy(s,'potions'));a(g.warehouseMove(s,'potions',1,true));a(g.warehouseMove(s,'potions',1,false));
 a(g.marketPost(s,'ruby',85));
 g.tick(s,fixed,60);g.tick(s,fixed,20);a(g.marketCollect(s));
 return loaded(E,s);
},'market, auction, storage'));
function gateLevel(id){
 const d=G.dungeons[id];
 const s=fixture(G,d,150);s.clears[id]=1;
 for(let v=1;v<=150;v++)if(D.allowed({...s,lv:v},2,id))return v;
 throw Error(id+': tier2 impossible at cap');
}
function tiersFor(id){
 const d=G.dungeons[id],boss=enemy(G,d.rooms.at(-1)),levels={};
 for(const slot of D.slots){
  const p1=plain(D.models(1,slot,id)),p2=plain(D.models(2,slot,id));
  a.deepEqual(p1,plain(O.Roots.models(1,slot,id)),id+'/'+slot+' tier1 drop pool changed');
  a(p2.length&&new Set(p2).size===p2.length,id+'/'+slot+' invalid tier2 pool');
  for(const k of p2){const g=G.gear[k];a(g&&g.slot===slot&&k!=='twig'&&!g.dropOnly&&!g.fate,k);}
  const l2=plain(D.levels(2,slot,id)),l1=plain(D.levels(1,slot,id));
  a.deepEqual(l2,[...new Set(p2.map(k=>G.gear[k].lv))].sort((a,b)=>a-b),id+'/'+slot+' displayed false pool');
  a(l2.at(-1)>=l1.at(-1),id+'/'+slot+' tier2 can only award lower gear');
  if(id==='roots')a.deepEqual(p2,plain(O.Roots.models(2,slot,id)),'Roots legacy tier2 loot identical');
  else a.deepEqual(l2,[l1.at(-1)],id+'/'+slot+' tier2 must give precisely upper existing models');
  levels[slot]={normal:l1,hard:l2};
 }
 return levels;
}
function seededClear(E,s,id,t,slot){
 const g=E.G;
 a(g.Roots.select(s,'slot',slot,id)&&g.Roots.select(s,'tier',t,id),id+' choose '+t);
 a(g.enterDungeon(s,id));
 a.equal(tag(g,s.run),t);
 return finishRun(E,s,id,t);
}
function probe(id,mod,s,e,m){
 let x=loaded(B,s,id+' tier2 '+mod+' witness');
 const f=x.fight;
 Object.assign(f,{heroNext:250,enemyNext:250,petCd:250,petNext:250,bossNext:250});
 if(mod==='bark'){
  a.equal(f.rootsLayers,m.barkLayers);
  f.heroNext=.25;
  G.tick(x,fixed,.25);a.equal(f.rootsLayers,m.barkLayers-1,id+' normal direct hit consumes a layer');
 }
 if(mod==='rage'){
  f.hp=Math.floor(f.maxHp*.51);a(!D.enraged(x),id+' should wait until 50%');
  f.hp=Math.floor(f.maxHp*.49);a(D.enraged(x));a.equal(D.attackFactor(x,true),1+m.rageBonus/100);a.equal(D.attackFactor(x,false),1);
 }
 if(mod==='recover'){
  f.hp=Math.floor(f.maxHp*.54);const before=f.hp;
  G.tick(x,fixed,.25);a.equal(f.dungeonRecovery.phase,'casting');
  a.equal(f.dungeonRecovery.end-f.elapsed,m.recoverTime);
  x=loaded(B,x,id+' channels across journal reload');
  G.tick(x,fixed,m.recoverTime);a.equal(x.fight.dungeonRecovery.phase,'healed');
  a.equal(x.fight.hp-before,Math.ceil(f.maxHp*m.recoverHp/100),id+' exact actual heal');
  G.tick(x,fixed,5);a.equal(x.fight.dungeonRecovery.phase,'healed');
 }
 if(mod==='heavy'){
  f.hp=Math.floor(f.maxHp*.54);
  G.tick(x,fixed,.25);a.equal(f.telegraph,m.heavyTime);a.equal(f.dungeonHeavy,'spent');
  x=loaded(B,x,id+' heavy warning persisted');
  G.tick(x,fixed,.25);a.equal(x.fight.telegraph,m.heavyTime-.25);
 }
}
function regionalCheck(id){
 A.setRand(fixed);B.setRand(fixed);
 const d=G.dungeons[id],boss=enemy(G,d.rooms.at(-1)),lv=gateLevel(id),pools=tiersFor(id);
 a.equal(lv,id==='roots'?10:Math.min(G.MAX_LEVEL,boss.lv+2),id+' wrong exact unlock level');
 a.equal(D.tierInfo(id,2).level,lv);
 const exact=id==='roots'?null:{barkLayers:5,barkCut:65,rageAt:50,rageBonus:60,recoverAt:55,recoverHp:30,recoverTime:2.25,heavyAt:55,heavyTime:2,heavyPower:2.05};
 if(exact)for(const [k,v] of Object.entries(exact))a.equal(D.mechanic(id,2)[k],v,id+' '+k);
 const start=fixture(G,d,lv,'prepared','Tier II Reserve');
 a(!D.allowed(start,2,id)&&!D.select(start,'tier',2,id),id+' direct gate (level only)');
 // A new profile with an injected tier-2 menu choice must not enter tier-2 before a normal win.
 const bad=plain(start);
 if(id==='roots')bad.rootsPlan={tier:2,slot:'ring'};
 else if(id==='crypt')bad.cryptPlan={tier:2,slot:'ring'};
 else if(id==='frostDungeon')bad.frostPlan={tier:2,slot:'ring'};
 else bad.dungeonPlans={[id]:{tier:2,slot:'ring'}};
 const b=journal(B).read(JSON.stringify(bad));
 if(b){a.equal(D.plan(b,id).tier,1);a(G.enterDungeon(b,id));a.equal(tag(G,b.run),1);}
 a(G.enterDungeon(start,id)&&G.nextRoom(start));a.equal(tag(G,start.run),1);
 a(!D.select(start,'tier',2,id)&&!D.select(start,'slot','ring',id),'A live contract must be immutable');
 a(G.retreat(start));a(!D.allowed(start,2,id),'retreat cannot unlock');
 const ordinary=fixture(G,d,lv,'prepared','Tier II Win');
 a(G.enterDungeon(ordinary,id));finishRun(B,ordinary,id,1);
 a.equal(ordinary.clears[id],1);
 a(D.allowed(ordinary,2,id),'ordinary victory and level must suffice: '+id);
 const low=fixture(G,d,lv-1);low.clears[id]=1;
 a(!D.allowed(low,2,id)&&!D.select(low,'tier',2,id),'ordinary victory alone cannot bypass level: '+id);
 // Previously cleared profiles have no new save fields and remain valid unlock witnesses.
 const historic=fixture(O,d,lv);historic.clears[id]=1;
 const migrated=loaded(B,historic,id+' previous clear');a(D.allowed(migrated,2,id),id+' previous clear lost');
 const selected='feet';
 a(D.select(migrated,'slot',selected,id)&&D.select(migrated,'tier',2,id));
 const choice=loaded(B,migrated,id+' menu selection after reload');
 a.equal(D.plan(choice,id).tier,2);a.equal(D.plan(choice,id).slot,selected);
 a(G.enterDungeon(choice,id));
 a.equal(tag(G,choice.run),2);a.equal(D.contract(choice.run).slot,selected);
 a(!D.select(choice,'tier',1,id)&&!D.select(choice,'slot','head',id));
 const expectedKey=d.key?choice.keys[d.key]:null;
 const mods=[],scales=[];
 let current=choice;
 while(current.run){
  current=loaded(B,current,id+' interroom tier2 at '+current.run.room);
  const room=current.run.room,e=enemy(G,d.rooms[room]);
  a(G.nextRoom(current));
  a.equal(current.fight.maxHp,D.roomStats(current,e).hp,id+' actual stat scaling');
  const hp=current.fight.maxHp/e.hp, attack=D.roomStats(current,e).atk/e.atk;
  if(id==='roots'){a.equal(current.fight.maxHp,Math.ceil(e.hp*2.2));a.equal(attack,1.75);}
  else {a.equal(hp,1,id+' no HP sponge');a.equal(attack,1,id+' no baseline attack spike');}
  const mod=D.modifier(current);
  a.equal(mod,O.Roots.roomModifier(id,room),id+' displaced modifier or boss mechanic');
  if(room===d.rooms.length-1)a.equal(mod,null,id+' do not add hard modifier to final boss');
  scales.push({hp,attack});mods.push(mod);
  if(exact && mod)probe(id,mod,current,e,exact);
  G.tick(current,rnd(733),.75);
  current=loaded(B,current,id+' active tier2 fight at '+room);
  if(room===0){
   const bad=plain(current);bad.fight.maxHp=e.hp-1;
   a(!journal(B).read(JSON.stringify(bad)),id+' malformed HP not rejected');
   const wrong=plain(current);
   if(wrong.run.dungeonPlan)wrong.run.dungeonPlan.dungeon=id==='ash'?'mistDungeon':'ash';
   else wrong.run[id].tier=3;
   a(!journal(B).read(JSON.stringify(wrong)),id+' invalid hard contract');
  }
  finish(B,current);
 }
 a.equal(current.clears[id],2);
 const earned=target(current,id,2);a.equal(earned.length,1,id+' no exact tier2 reward');
 a.equal(earned[0].roots.slot,selected);a(D.models(2,selected,id).includes(earned[0].id));
 if(d.key)a.equal(current.keys[d.key],expectedKey+1,id+' old key reward amount');
 a.equal(target(loaded(B,current),id,2).length,1,id+' claim replay');
 a(!D.claim(current));
 // Both historical and upgraded live states remain accepted at the level cap.
 let cap=fixture(G,d,G.MAX_LEVEL,'prepared','Tier II Max');
 cap.clears[id]=1;a(D.allowed(cap,2,id));D.select(cap,'tier',2,id);D.select(cap,'slot','ring',id);
 cap=loaded(B,cap,id+' cap choice state');
 a.equal(D.plan(cap,id).tier,2);
 a(G.enterDungeon(cap,id)&&G.nextRoom(cap));
 cap=loaded(B,cap,id+' cap active fight');
 a.equal(tag(G,cap.run),2);const capKeys=allKeys(cap);
 a(G.retreat(cap));a.equal(target(cap,id,2).length,0);a.deepEqual(allKeys(cap),capKeys);
 a.equal(D.plan(loaded(B,cap),id).tier,2,id+' cap persisted choice after flee');
 const eligible=G.fateCandidates(G.FateCatalog,'dungeon',boss.lv,'hero').map(x=>x.id);
 const witness=eligible[0]??null;
 // Prove previous loot can coexist with named level and chosen-slot completion.
 const checkLevel=Math.max(lv,boss.lv);
 const old=fixture(O,d,checkLevel,'prepared','Tier II Fate'),fresh=fixture(G,d,checkLevel,'prepared','Tier II Fate');
 old.clears[id]=fresh.clears[id]=1;
 fresh.kills=setSequence(A,old,id,witness);
 const oldR=seededClear(A,old,id,1,'ring').at(-1),newR=seededClear(B,fresh,id,2,'ring').at(-1);
 a.deepEqual(named(A,oldR),witness?[witness]:[]);
 a.deepEqual(named(B,newR),named(A,oldR),id+' old FATE lost or switched');
 a.deepEqual(newR.values,oldR.values,id+' XP, gold, JP, crystals must not drift');
 a.deepEqual(newR.items.filter(x=>x.type!=='gear'),oldR.items.filter(x=>x.type!=='gear'),id+' non-gear payout drifted');
 let bag=fixture(G,d,checkLevel,'prepared','Tier II Reserve');
 bag.clears[id]=1;setSequence(B,bag,id,witness);
 a(D.select(bag,'slot','ring',id)&&D.select(bag,'tier',2,id)&&G.enterDungeon(bag,id));
 while(bag.owned.length<G.ITEM_LIMIT)a(G.grantGear(bag,'robe'));
 finishRun(B,bag,id,2);
 a.equal(bag.rootsPrize?.tier,2,id+' no enhanced reserve');
 a.equal(bag.pendingLoot?.model,witness??undefined,id+' FATE reserve');
 bag=loaded(B,bag,id+' independent full bag reserves');
 a(!D.claim(bag)&&!G.enterDungeon(bag,id));
 const item=bag.rootsPrize.model,sell=()=>a(G.sellGear(bag,bag.owned.find(k=>G.gearModel(k)==='robe')));
 sell();a.equal(G.gearModel(D.claim(bag)),item);a(!D.claim(bag));a.equal(target(loaded(B,bag),id,2)[0].status,'kept');
 if(witness){sell();a.equal(G.gearModel(G.claimPendingLoot(bag)),witness);a(!G.claimPendingLoot(bag));}
 return {id,gate:lv,modifiers:mods,scales,pools,key:d.key??null,fate:witness,legacy:true,cap:true};
}
const rows=normal.map(regionalCheck);
const med=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)];
const controls=['ash','frostDungeon','eternalDungeon'].filter(id=>normal.includes(id));
const tactical=[];
if(process.env.QA_RUN_BALANCE==='1')for(const id of controls){
 const meta=rows.find(x=>x.id===id),d=G.dungeons[id],lv=Math.max(meta.gate,d.lv);
 for(const t of [1,2]){
  const samples=[];
  for(const seed of [7,29,43]){
   const s=fixture(G,d,lv,'prepared','Tier Comparison '+seed,id==='eternalDungeon'?'summoner':'warrior');
   const r=rnd(seed);B.setRand(r);s.clears[id]=1;
   a(D.select(s,'tier',t,id)&&G.enterDungeon(s,id));
   const b=[];
   while(s.run&&b.length<d.rooms.length){
    a(G.nextRoom(s));const won=liveFight(G,s,r,250);b.push(won);
    if(!won.win)break;
   }
   samples.push({won:b.length===d.rooms.length&&b.every(x=>x.win),lastHp:b.at(-1).left,seconds:b.reduce((n,x)=>n+x.seconds,0),potions:b.reduce((n,x)=>n+x.potions,0)});
  }
  tactical.push({id,tier:t,wins:samples.filter(x=>x.won).length,total:samples.length,medianTime:med(samples.map(x=>x.seconds)),samples});
 }
}
console.log(JSON.stringify({pass:true,base:A.sha,candidate:B.sha,normal:rows,special,oldAlongside,fieldProof,services,tactical,limits:'All synthetic. Engine and embedded real journal. Fixtures use staging for functional victories; tactical variant never forces HP. No physical device or exhaustive live progression.'},null,2));
