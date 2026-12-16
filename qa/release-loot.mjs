import assert from 'node:assert/strict';
import {Game as G} from '../src/core/game.mjs';
import {battleGearReward,win} from '../src/combat/battle.mjs';
import fs from 'node:fs';

// Exercise the exact reward functions used by live and offline victories.
// Synthetic profiles isolate generation from combat duration and inventory capacity.
const levels=[30,60,90,120,150],rows=[];
const rngFor=seed=>()=>{seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296;};
const best=(pool,lv)=>pool.filter(e=>e.lv<=lv).sort((a,b)=>b.lv-a.lv)[0];
const field=G.enemies.filter(e=>!e.dungeonOnly);
const finals=Object.entries(G.dungeons).map(([id,d])=>({id,room:d.rooms.length-1,enemy:G.enemies.find(e=>e.id===d.rooms.at(-1))}));
function clean(s){for(const id of s.owned.slice(1))delete s.items[id];s.owned.length=1;delete s.pendingLoot;}
function row(level,source,sourceLevel,n,luck,generate){
 const s=G.fresh('LootAudit-'+level+'-'+source),rng=rngFor(0x5eeda11+level*13+source.length);s.lv=level;
 const rarity=[0,0,0,0,0,0],models=new Set();let unique=0,drops=0;
 for(let seq=1;seq<=n;seq++){
  s.kills=seq;const r=generate(s,rng,seq,luck);if(!r)continue;
  const g=G.gear[r.model];assert(g&&r.rarity>=0&&r.rarity<=5&&g.lv<=Math.max(level,sourceLevel),source+' invalid item');assert.equal(r.status,'kept');
  const id=s.owned.at(-1);assert.equal(G.gearModel(id),r.model);assert.equal(s.items[id].rarity,r.rarity);
  assert(G.Loot32.valid(s.items[id],g),r.model+' invalid properties');
  drops++;rarity[r.rarity]++;models.add(r.model);if(g.dropOnly)unique++;
  clean(s);
 }
 const result={level,source,sourceLevel,n,luck,drops,rarity,unique,models:models.size};rows.push(result);return result;
}
function battle(level,source,e,n,luck=1,run=null){
 const f={id:e.id,elite:source==='elite',tame:false};
 return row(level,source,e.lv,n,luck,(s,rng,seq,bias)=>battleGearReward(s,e,f,run,level,rng,bias));
}
for(const level of levels){
 const mob=best(field.filter(e=>!e.boss),level),boss=best(field.filter(e=>e.boss),level);
 const d=finals.filter(d=>d.enemy.lv<=level).sort((a,b)=>b.enemy.lv-a.enemy.lv)[0];
 const normal=battle(level,'normal',mob,100000);
 assert(Math.abs(normal.drops/normal.n-.10)<.003,'ordinary gear volume');assert(normal.unique>0&&normal.rarity[5]>0,'ordinary rare access '+level);
 const elite=battle(level,'elite',mob,25000);assert(elite.unique>0&&elite.rarity[5]>0);
 const b=battle(level,'boss',boss,25000);assert.equal(b.drops,b.n);assert(b.unique>0&&b.rarity[5]>0);
 const dungeon=battle(level,'dungeon',d.enemy,25000,1,{id:d.id,room:d.room});assert.equal(dungeon.drops,dungeon.n);assert(dungeon.unique>0&&dungeon.rarity[5]>0);
 const tier=G.Rifts.levels.findLastIndex(l=>l<=level),lv=G.Rifts.levels[tier],theme=Object.values(G.Rifts.themes).find(t=>t.tier===tier).id;
 const x={id:1,tier,theme,seed:1,rarity:0,stored:false},factor=1+G.Rifts.bonus(x)/100;
 const rift=row(level,'rift',lv,25000,1,(s,rng,seq,bias)=>{
  x.seed=seq;const event=x.theme+':'+x.id+':'+x.seed,fate=G.fateSelect(s,'rift',lv,event,seq,level,bias);
  const a=G.Rifts.gearReward(s,boss,x,lv,factor,rng,fate,seq,bias);
  return a.gear?{model:a.gear,rarity:a.gearRarity,status:a.gearStatus}:null;
 });assert(rift.rarity[5]>0,'rift rarity '+level);
 // No rift-family uniques exist below level 50, intentionally.
 assert(level===30?rift.unique===0:rift.unique>0,'rift unique '+level);
 const i=G.zones.findLastIndex(z=>z.lv<=level),key='gear:'+i,sourceLevel=Math.min(level,G.zones[i].lv+8);
 const chest=row(level,'equipment chest',sourceLevel,10000,1,(s,rng)=>{
  s.cityStory.parcels[key]=1;assert(G.City.openParcel(s,key,rng),key);const id=s.owned.at(-1);
  return {model:G.gearModel(id),rarity:s.items[id].rarity,status:'kept'};
 });assert.equal(chest.drops,chest.n);assert(chest.rarity[5]>0&&chest.unique===0,'chest policy');
}
const mob90=best(field.filter(e=>!e.boss),90),noLuck=battle(90,'normal',mob90,100000),lucky=battle(90,'normal',mob90,100000,1.12);
assert.equal(noLuck.drops,lucky.drops,'luck changes number of ordinary equipment drops');assert(lucky.unique>=noLuck.unique&&lucky.rarity[5]>=noLuck.rarity[5]);
assert.equal(G.rollRarity(.9968,{lv:90,kind:'normal'},G.gear.blade),4);assert.equal(G.rollRarity(.9968,{lv:90,kind:'normal',luck:1.12},G.gear.blade),5);
assert.equal(G.rollRarity(.9999,{lv:24},G.gear.blade),3);assert.equal(G.rollRarity(.9999,{lv:30,relevant:false},G.gear.blade),3);
const finder=G.fresh('Finder');finder.lv=90;const pet=G.grantPet(finder,'wolf');G.assignPet(finder,pet,'active');finder.echo.quality[pet]={rank:3,talents:['find3']};
assert.equal(G.Echo.lootBias(finder,mob90,{}),1.05);assert.equal(G.Echo.lootBias(G.fresh('No finder'),mob90,{}),1);

// Exhaustive reachability of regular hero gear and all 108 FATE hero/pet models.
const srcLevels={elite:field.filter(e=>!e.boss).map(e=>e.lv),boss:field.filter(e=>e.boss).map(e=>e.lv),dungeon:finals.map(d=>d.enemy.lv),rift:G.Rifts.levels};
for(const a of G.FateCatalog)assert(srcLevels[a.source].some(l=>G.fateCandidates(G.FateCatalog,a.source,l,a.owner).some(x=>x.id===a.id)),a.id);
let normalModels=0;
for(const [id,g] of Object.entries(G.gear)){if(id==='twig'||g.dropOnly)continue;assert(field.some(e=>g.lv<=e.lv&&(e.lv<=15||g.lv>=Math.max(10,e.lv-13))),id);normalModels++;}
assert.equal(normalModels+G.FateCatalog.filter(x=>x.owner==='hero').length+4,Object.keys(G.gear).length);
// Drive real selection for every regular item, rather than only testing the
// declarative level window. Rare source models are obtained through their
// actual deterministic selector / pet grant with a bounded sequence search.
let reachedHero=0,reachedPet=0;
const reach=G.fresh('AllLootModels');
for(const [id,g] of Object.entries(G.gear)){
 if(id==='twig'||g.dropOnly)continue;
 const e=field.find(e=>e.id!=='dragon'&&!e.boss&&g.lv<=e.lv&&(e.lv<=15||g.lv>=Math.max(10,e.lv-13)))||field.find(e=>e.id!=='dragon'&&g.lv<=e.lv&&(e.lv<=15||g.lv>=Math.max(10,e.lv-13)));
 assert(e,id+' reward path');reach.lv=e.lv;reach.kills=1;
 const list=Object.keys(G.gear).filter(k=>k!=='twig'&&!G.gear[k].dropOnly&&G.gear[k].lv<=e.lv&&(e.lv<=15||G.gear[k].lv>=Math.max(10,e.lv-13)));
 const old=list.filter(k=>!G.gear[k].art32),modern=list.filter(k=>G.gear[k].art32),bucket=g.art32?modern:old,pos=(bucket.indexOf(id)+.5)/bucket.length;
 const pick=old.length&&modern.length?(g.art32?.45+.55*pos:.45*pos):pos;
 const source=e.boss?'boss':'normal';while(G.fateSelect(reach,source,e.lv,e.id,reach.kills,reach.lv))reach.kills++;
 const draws=e.boss?[pick,.5]:[0,pick,.5];const kept=battleGearReward(reach,e,{elite:false,tame:false},null,reach.lv,()=>draws.shift()??.5);
 assert.equal(kept?.model,id,id+' actual selection');assert.equal(kept.status,'kept');clean(reach);
}
for(const a of G.FateCatalog){
 const lv=srcLevels[a.source].find(l=>l>=a.level&&l-a.level<=24),p=G.fresh('Reach-'+a.id);p.lv=lv;
 let item=null;
 for(let seq=1;seq<=100000;seq++){
  const candidate=a.owner==='hero'?G.fateSelect(p,a.source,lv,'coverage',seq,lv):G.Companions.grant(p,a.source,lv,'coverage',seq,lv);
  if(candidate?.id===a.id){item=candidate;break;}
 }
 assert(item,a.id+' actual selection');
 if(a.owner==='hero'){assert.equal(G.grantGear(p,a.id,()=>.5,true,{lv,boss:false}),a.id);assert.equal(p.items[a.id].rarity,a.rarity);reachedHero++;}
 else {assert(p.companions.bag[a.id]>0);reachedPet++;}
}
// Forced legacy route and a real victory with a saved/loaded high-quality item.
const legacy=G.fresh('Legacy');legacy.lv=15;legacy.kills=1;const dragon=field.find(e=>e.id==='dragon');
assert.equal(battleGearReward(legacy,dragon,{elite:false},null,15,()=>.5).model,'relic');
const trial=G.enemies.find(e=>e.id==='eternalTrialBoss');legacy.lv=150;legacy.kills++;
assert.equal(battleGearReward(legacy,trial,{elite:false},{id:'eternalTrial',room:G.dungeons.eternalTrial.rooms.length-1},150,()=>0).model,'eternal_relic');
const end=G.fresh('RiftBelt');end.lv=150;const belt=G.Rifts.gearReward(end,trial,{id:1,tier:7,rarity:4,theme:'eternity',seed:1},150,3,()=>0,null,1);
assert.equal(belt.gear,'rift_watch_belt');assert(G.load(JSON.stringify(end)));
// Echo wing and aura chests are separate collections, not hero equipment.
for(const [id,c] of Object.entries(G.Echo.chest))assert(c.weights[5]>0&&c.pity>0,id);assert(G.Aura.chest.weights[5]>0);
const collections={wings:Object.fromEntries(Object.entries(G.Echo.chest).map(([id,c])=>[id,{mythicWeight:c.weights[5],pity:c.pity}])),aura:{mythicWeight:G.Aura.chest.weights[5],pity:G.Aura.chest.pity},relicTierUnlock:G.Echo.unlock};

// Integration: force a legitimate mythic roll in a field win using the actual
// combat victory path; prove the item and history survive serialization.
let live=G.fresh('LootIntegration');live.lv=30;live.bosses=['guard','warden','dragon','mistking','ironking'];live.hp=G.maxHp(live);live.mp=G.maxMp(live);
const d=field.find(e=>e.id==='ironking');assert(G.start(live,d.id));while(G.fateSelect(live,'boss',d.lv,d.id,live.kills+1,live.lv))live.kills++;const stable=live.kills;
win(live,()=>(500+.9999)/997);assert.equal(live.kills,stable+1);
const won=G.rewardReport(live).last.items.find(x=>x.type==='gear');assert.equal(won?.rarity,5);const restored=G.load(JSON.stringify(live));assert(restored&&restored.items[won.id]?.rarity===5,'live reward save');
// Offline settlement restarts the encounter; use a prepared synthetic hero
// so the actual combat loop reaches a preselected normal FATE sequence.
const offline=G.fresh('OfflineLoot');offline.lv=30;offline.bosses=['guard','warden','dragon','mistking'];
for(const model of ['rune_blade','rune_armor','rune_head','rune_feet','rune_ring','rune_belt']){
 const id=G.grantGear(offline,model);offline.items[id].plus=20;offline.items[id].grade=7;assert(G.equip(offline,id));
}
offline.hp=G.maxHp(offline);offline.mp=G.maxMp(offline);const target=field.find(e=>e.id==='ironmage');let seq=1,picked;
while(!(picked=G.fateSelect(offline,'normal',target.lv,target.id,seq,offline.lv))&&seq<10000)seq++;
assert(picked);offline.kills=seq-1;assert(G.startOfflineHunt(offline,target.id).ok);
const stamp=Date.now();assert(G.checkpoint(offline,stamp));const settled=G.settleOffline(offline,stamp+60000,()=>0);
assert(settled.kills>0&&offline.owned.includes(picked.id));const saved=G.load(JSON.stringify(offline));
assert(saved&&saved.rewardMeta.history.some(h=>h.mode==='offline'&&h.items.some(i=>i.type==='gear'&&i.id===picked.id)));
const full=G.fresh('FullMythic');full.lv=30;while(full.owned.length<G.ITEM_LIMIT)G.grantGear(full,'blade');
full.kills=1;while(G.fateSelect(full,'boss',d.lv,d.id,full.kills,full.lv))full.kills++;
const reserved=battleGearReward(full,d,{elite:false,tame:false},null,full.lv,()=>(500+.9999)/997);
assert.equal(reserved.status,'pending');assert.equal(full.pendingLoot.item.rarity,5);
const recovered=G.load(JSON.stringify(full));assert(recovered&&G.sellGear(recovered,recovered.owned[1]));
assert.equal(G.claimPendingLoot(recovered),reserved.model);assert.equal(recovered.items[reserved.model].rarity,5);
const report={stage:'V1.0 loot audit',method:'actual battleGearReward, Rifts.gearReward and City.openParcel with seeded RNG; full live victory and offline hunt smoke; synthetic profiles, not fight-time simulation',rows,reachability:{regularHero:normalModels,starting:1,legacyUnique:3,fateHero:reachedHero,fatePet:reachedPet,allRegularGenerated:true},collections,integration:{liveMythic:true,offlineUnique:true,saveReload:true,fullInventoryMythic:true,offlineKills:settled.kills}};
if(typeof fs!=='undefined')fs.writeFileSync('qa/release-loot.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
