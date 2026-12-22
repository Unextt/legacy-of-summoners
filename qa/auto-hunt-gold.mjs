import {Game as CURRENT} from '../src/core/game.mjs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import {automaticHuntCoins} from '../src/offline/farm.mjs';
const require=createRequire(import.meta.url);
const {loadEngine,get}=require('./merge-pwa-fixture.cjs');
const A=loadEngine(get('2ba99cd4003d0a0950f94b601f86bfd4bc29023f')),C=CURRENT;
const r=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
function build(G,lv){
 const s=G.fresh('Field hunt economy','shadow');Object.assign(s,{lv,jlv:Math.max(1,Math.min(50,lv)),path:lv>=10?'warrior':null,spec:lv>=50?'ranger':null,petMode:'auto'});
 s.bosses=G.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
 if(lv>=10){
  for(const slot of Object.keys(G.slots)){const row=Object.entries(G.gear).filter(([id,g])=>!g.fate&&!g.dropOnly&&id!=='twig'&&g.slot===slot&&g.lv<=lv).sort((a,b)=>b[1].lv-a[1].lv||(b[1].atk||0)-(a[1].atk||0)||b[1].price-a[1].price)[0];
   const [id,model]=row,k=G.grantGear(s,id,()=>.75,true,{lv:model.lv,kind:'boss'});G.equip(s,k);
   const o=s.items[k];o.plus=4;o.rarity=2;o.grade=3;delete o.lines;G.Loot32.seedItem(o,model,1257);}
  const p=G.grantPet(s,'wolf');Object.assign(s.pets[p],{lv,stage:lv>=100?3:lv>=50?2:1,plus:1});G.assignPet(s,p,'active');
 }
 for(const [k,v] of Object.entries(G.skills))if(G.canLearn(s,k))s.skill[k]=Math.min(5,G.skillRankCap(s,v));s.farm.skills=['cleave','bolt','drain'].filter(k=>s.skill[k]);s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 return s;
}

function single(G,{id='rat',lv=1,auto=false,soloSkills=false,toggle=false,elite=false,special=false}={}){
 const s=build(G,lv),base=s.gold,carry=s.farmGoldCarry;assert(G.start(s,id));
 s.combatAuto={enabled:soloSkills,skills:['bolt']};s.auto=auto;
 if(elite)s.fight.elite=true;if(special)s.fight.autoEncounter=true;
 if(toggle){s.auto=true;s.fight.heroNext=90;s.fight.petNext=90;G.tick(s,()=>.83,.25);s.auto=false;}
 Object.assign(s.fight,{hp:1,heroNext:.01,enemyNext:60,petNext:70});G.tick(s,()=>.83,.25);
 return {gold:s.gold-base,xp:s.xp,jp:s.jp,kills:s.kills,bosses:Array.from(s.bosses),carry:s.farmGoldCarry,prevCarry:carry};
}
// Identical manual bounties, including auto-cast, act I boss, and elite bonus.
for(const config of [{},{id:'wolf',lv:15,soloSkills:true},{id:'guard',lv:15},{id:'rat',lv:15,elite:true}]){
 const a=single(A,config),b=single(C,config);for(const field of ['gold','xp','jp','kills','bosses'])assert.deepEqual(a[field],b[field],field+JSON.stringify(config));
 assert.equal(b.carry,b.prevCarry);assert.equal(b.kills,1);
}
assert.equal(single(C,{toggle:true}).gold,0,'last-instant off must not turn a farmed kill into a full manual purse');
assert.equal(single(C,{auto:true}).gold,0); // L1 rat = 0.96 coins carried forward.
for(const [lv,id] of [[1,'rat'],[15,'mistwolf'],[50,'starmage'],[144,'eternalshade'],[150,'mistwolf']]){
 const s=build(C,lv),e=C.enemies.find(v=>v.id===id),gross=e.gold,saved=s.gold;let total=0;
 const rate=800+Math.round(400*(Math.min(lv,e.lv)-1)/149),rel=lv<=15?100:Math.max(5,100-9*Math.max(0,lv-e.lv-5));let live=s;
 for(let i=0;i<101;i++){total+=automaticHuntCoins(live,e,gross);if(i===53){const v=C.load(JSON.stringify(live));assert(v);assert.equal(v.farmGoldCarry,live.farmGoldCarry);live=v;}}
 assert.equal(total,Math.floor(101*gross*rate*rel/1e6));assert.equal(live.gold,saved,'helper should not touch wallet');
}
const old=A.fresh('Existing wallet','shadow');old.gold=1234567;const migration=C.load(JSON.stringify(old));
assert.equal(migration.gold,1234567);assert.equal(migration.farmGoldCarry,0);migration.farmGoldCarry=1e6;assert.equal(C.load(JSON.stringify(migration)),null);
const autoElite=single(C,{lv:50,id:'starmage',elite:true,special:true,auto:true});
const e=C.enemies.find(x=>x.id==='starmage'),sandbox=build(C,50);
assert.equal(autoElite.gold,automaticHuntCoins(sandbox,e,e.gold)+automaticHuntCoins(sandbox,e,Math.floor(e.gold*.5)));
if(process.argv.includes('--events')){
 const s=build(C,50);s.encounterMeta.pending={kind:'chest',enemy:e.id};let wallet=s.gold;
 const x=build(C,50),expected=automaticHuntCoins(x,e,e.gold);assert(C.encounterAccept(s,true));assert.equal(s.gold-wallet,expected);
 assert.equal(s.farmGoldCarry,x.farmGoldCarry);assert(!C.encounterAccept(s,true));assert.equal(s.gold-wallet,expected);
 s.encounterMeta.pending={kind:'chest',enemy:e.id};wallet=s.gold;assert(C.encounterAccept(s));assert.equal(s.gold-wallet,e.gold);
}
function farm(G,lv,id,mode,seed=61,stable=false){
 const original=build(G,lv),rng=r(seed),s=G.load(JSON.stringify(original));assert(s);if(stable){
   // Identical repeatable regular target for both engines. A pre-existing optional
   // encounter keeps the unrelated new auto-event policy out of this rate control.
   // Echo rolls use a separate stream seeded from last save time; compare like for like.
   s.echo.rng=0x5eeda123;s.last=1796900000000;
   s.encounterMeta.pending={enemy:id,kind:'shrine'};
   s.potions=200;s.farm.stopHp=10;s.farm.potionAt=75;
   if(lv===144){G.assignPet(s,s.activePet,'reserve');s.farm.skills=['drain'];}
   for(const k of G.equipped(s)){s.items[k].plus=9;s.items[k].grade=5;}
   s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 }
 const old=s.gold,beforeN=s.kills,e=G.enemies.find(e=>e.id===id);assert(G.startOfflineHunt(s,id).ok);let sec=0;
 if(mode==='offline'){
  assert(G.checkpoint(s,100000000));const summary=G.settleOffline(s,101800000,rng);assert(summary);assert.equal(G.settleOffline(s,101800000,rng),null);sec=summary.simulated;assert.equal(summary.gold,s.gold-old);
 }else for(;sec<1800&&s.auto&&s.fight;sec+=.25)G.tick(s,rng,.25);
 assert(G.load(JSON.stringify(s)));
 return {lv,id,mode,seconds:sec,kills:s.kills-beforeN,finalLevel:s.lv,base:e.gold,gold:s.gold-old,
  weaponPrice:G.gearFor(original.weapon).price,enchCost:G.forgeQuote(original,original.weapon)?.cost,
  ...(stable?{nonGold:createHash('sha256').update(JSON.stringify([s.lv,s.xp,s.jp,s.crystals,s.souls,s.owned,s.items,s.companions?.bag,s.cubes,s.armorCubes,s.skillCubes,s.skillCards,s.cards,s.echo.chests])).digest('hex')}:{reason:s.farmReason})};
}
// A same-level L144 hero and a weak target for a capped hero. Gold is much
// lower, but still buys meaningful upgrades. Items, XP/JP and health change are
// tested separately; offline/online combat may give different XP by design.
const paired={};
for(const [lv,id] of [[144,'eternalshade'],[150,'mistwolf']])for(const mode of ['online','offline']){
 const a=farm(A,lv,id,mode,61,true),b=farm(C,lv,id,mode,61,true);
 assert.equal(a.kills,b.kills);assert.equal(a.nonGold,b.nonGold,'XP,JP,equipment,cards,materials,chests must be identical');assert.equal(a.seconds,b.seconds);assert.equal(a.finalLevel,b.finalLevel);
 assert(a.gold>b.gold*5&&b.gold>0);if(lv===144){assert.equal(a.seconds,1800);assert(a.finalLevel<=149&&b.finalLevel<=149);assert.equal(b.gold,Math.floor(b.kills*1088*(800+Math.round(400*143/149))/10000));}
 const parity=[a.gold,b.gold,b.kills,b.seconds];if(mode==='online')paired[lv]=parity;else assert.deepEqual(parity,paired[lv]);
 console.log(JSON.stringify({control:'stable target',lv,id,mode,kills:a.kills,seconds:a.seconds,before:a.gold,after:b.gold,finalLevel:b.finalLevel}));
}
if(process.argv.includes('--matrix'))for(const [lv,id] of [[1,'rat'],[15,'mistwolf'],[50,'starmage'],[100,'celestialseraph'],[150,'eternalshade'],[150,'mistwolf']])for(const mode of ['online','offline']){
 const a=farm(A,lv,id,mode),b=farm(C,lv,id,mode);console.log(JSON.stringify({old:a,new:b}));
}
console.log('PASS manual/solo auto-cast/act boss/elite parity, repeat toggle, exact fractions, migrated wallet and 30-minute real auto-hunts');
