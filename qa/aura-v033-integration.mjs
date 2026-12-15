import assert from 'node:assert/strict';
import {Game as G} from '../src/core/game.mjs';
import {win} from '../src/combat/battle.mjs';
import {xpTotal} from '../src/offline/farm.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function profile(lv=50,name='Pet release'){const s=G.fresh(name);s.lv=lv;s.hp=G.maxHp(s);s.mp=G.maxMp(s);return s;}
const reload=s=>G.load(JSON.stringify(s));
const legacy=G.fresh('migration');delete legacy.aura;
assert.deepEqual(reload(legacy).aura,G.Aura.blank());
for(const m of Object.values(G.Aura.catalog)){
 const s=G.fresh('roundtrip');s.aura.owned.push(m.id);
 assert(G.Aura.equip(s.aura,m.id,m.source==='arena'));assert.deepEqual(reload(s).aura,s.aura);
}
const dust=G.Aura.blank();dust.dust=24;assert(G.Aura.exchange(dust));assert.equal(dust.chests,1);assert.equal(dust.dust,0);assert(!G.Aura.exchange(dust));
for(const lv of [10,20,30,50,80,100,140]){
 const e=G.enemies.find(e=>Math.abs(e.lv-lv)<=2&&!e.dungeonOnly&&!e.boss&&G.zones[e.zone].lv<=lv);if(!e)continue;
 for(let i=1;i<=8;i++){
  const a=profile(lv,'Aura test '+i);a.bosses=G.enemies.filter(e=>e.boss).map(e=>e.id);a.zone=e.zone;
  const b=clone(a),c=clone(a);b.aura.owned=['astral'];b.aura.worn='astral';c.aura.owned=['fracture'];c.aura.worn='fracture';
  for(const s of [a,b,c]){assert(G.start(s,e.id));win(s,rng(i));}
  assert.equal(b.gold,a.gold);assert.equal(b.jp,a.jp);assert.deepEqual(b.owned,a.owned);
  assert.equal(c.jp,a.jp);assert.equal(c.lv,a.lv);assert.equal(c.xp,a.xp);assert.deepEqual(c.owned,a.owned);
  assert(xpTotal(b)>=xpTotal(a));assert(c.gold>=a.gold);assert.deepEqual(G.stats(c),G.stats(a));
 }
}
let drop=false;
for(let i=1;i<=600&&!drop;i++){
 const e=G.enemies.find(e=>Math.abs(e.lv-30)<=2&&e.boss&&!e.dungeonOnly&&G.zones[e.zone].lv<=30)||G.enemies.find(e=>Math.abs(e.lv-30)<=2&&!e.boss&&!e.dungeonOnly&&G.zones[e.zone].lv<=30);
 const s=profile(30,'drop '+i);s.bosses=G.enemies.filter(e=>e.boss).map(e=>e.id);s.zone=e.zone;
 assert(G.start(s,e.id));win(s,rng(i));
 if(s.aura.chests){drop=true;assert(G.rewardReport(s).last.items.some(x=>x.type==='auraChest'));assert(reload(s).rewardMeta.history.some(h=>h.items.some(x=>x.type==='auraChest')));}
}
assert(drop);
for(let seed=1;seed<=12;seed++){
 const R=G.Rifts,z=profile(R.levels[0],'rift '+seed);z.rifts.highest=-1;z.bosses=G.enemies.filter(e=>e.boss).map(e=>e.id);
 const x={id:z.rifts.seq++,seed,rarity:0,tier:0,theme:Object.values(R.themes).find(t=>t.tier===0).id,stored:false};z.rifts.stones.push(x);
 assert(R.enter(z,x.id));z.run.room=R.rooms(z.run).length-1;assert(R.begin(z));
 const a=clone(z),b=clone(z),c=clone(z);b.aura.owned=['astral'];b.aura.worn='astral';c.aura.owned=['fracture'];c.aura.worn='fracture';
 for(const q of [a,b,c])R.victory(q);
 assert.equal(a.rifts.last.status,'Победа');assert.equal(b.gold,a.gold);assert.equal(b.jp,a.jp);assert(b.rifts.last.loot.xp>=a.rifts.last.loot.xp);
 assert.equal(c.xp,a.xp);assert.equal(c.jp,a.jp);assert(c.gold>=a.gold);assert(reload(a));
}
for(const role of ['active','belt','farm','reserve','secondary']){
 const s=profile(),id=G.grantPet(s,'wolf'),other=G.grantPet(s,'skel');assert(id&&other);
 if(role==='secondary'){G.assignPet(s,other,'active');s.echo.second=id;}else if(role!=='reserve')assert(G.assignPet(s,id,role));
 const model=Object.values(G.Companions.models).find(m=>m.level<=s.lv);s.companions=G.Companions.blank();s.companions.bag[model.id]=1;assert(G.Companions.change(s,id,model.slot,model.id));
 G.Echo.changeQuality(s,id,1);assert(s.echo.quality[id]);
 assert(G.setPetFavorite(s,id,true));assert(!G.releasePet(s,id));assert.equal(reload(s).pets[id].favorite,true);assert(G.setPetFavorite(s,id,false));
 s.fight={};assert(!G.releasePet(s,id));s.fight=null;s.run={};assert(!G.releasePet(s,id));s.run=null;
 assert(G.releasePet(s,id));assert(!s.pets[id]&&s.pets[other]);assert(!s.echo.quality[id]&&s.echo.second!==id);
 assert(s.activePet!==id&&s.petFarm!==id&&!s.petBelt.includes(id));assert.equal(s.companions.bag[model.id],1);assert(!s.companions.worn[id]);assert(reload(s));assert(!G.releasePet(s,id));
}
{const s=profile(),a=G.grantPet(s,'wolf'),b=G.grantPet(s,'wolf');s.gold=10000;G.setPetFavorite(s,b,true);assert(!G.enchantPet(s,a,b,()=>0));assert(s.pets[b]);}
const T=1797336000000;
for(const duration of [20,30,120]){
 const original=profile(10,'Offline aura');original.last=T;original.stamina=100;original.gold=1000;
 const a=clone(original),b=clone(original),c=clone(original);
 b.aura.owned=['astral'];b.aura.worn='astral';c.aura.owned=['fracture'];c.aura.worn='fracture';
 const reports=[];
 for(const s of [a,b,c]){
  assert(G.startOfflineHunt(s,'rat').ok);G.checkpoint(s,T);const q=reload(s);assert(q);
  const r=G.settleOffline(q,T+duration*1000,rng(77));assert(r&&r.kills>0);
  assert.equal(r.auraChests,q.aura.chests);assert.equal(G.settleOffline(q,T+duration*1000,rng(77)),null);
  reports.push({kills:r.kills,xp:r.xp,gold:r.gold,jp:r.jp,chests:r.auraChests,lv:q.lv,simulated:r.simulated});
 }
 if(duration===20){assert.equal(reports[1].kills,reports[0].kills);assert.equal(reports[2].kills,reports[0].kills);assert.equal(reports[1].gold,reports[0].gold);assert.equal(reports[2].xp,reports[0].xp);assert(reports[1].xp>reports[0].xp);assert(reports[2].gold>reports[0].gold);}
 console.log('Offline',duration,JSON.stringify(reports));
}
console.log('PASS aura economy, migration, loot journal, rift, protected pet release and offline');
