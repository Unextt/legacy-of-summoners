import assert from 'node:assert/strict';
import {Game as G} from '../src/core/game.mjs';
import {FateCatalog,FateChances} from '../src/data/fate-candidate.mjs';
const models=Object.entries(G.gear).filter(([,g])=>g.fate);assert.equal(models.length,72);
const levels={elite:G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv>=5).map(e=>e.lv),boss:G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.lv),dungeon:Object.values(G.dungeons).map(d=>G.enemies.find(e=>e.id===d.rooms.at(-1)).lv),rift:G.Rifts.levels};
for(const a of FateCatalog)assert.ok(levels[a.source].some(l=>l>=a.level&&l-a.level<=24),a.id);
for(const [id,g] of models){const s=G.fresh('FateQA');assert.equal(G.grantGear(s,id,()=>.5,true,{lv:g.lv,boss:true}),id);assert.equal(s.items[id].rarity,g.fate.rarity);assert.ok(!G.manualBulkEligible(s,id)&&!G.bulkEligible(s,id));assert.ok(!G.buy(s,id));assert.ok(G.load(JSON.stringify(s)));assert.notEqual(G.grantGear(s,id,()=>.5,true,{lv:g.lv,boss:true}),id);s.items[id].rarity=0;assert.equal(G.load(JSON.stringify(s)),null);}
let s=G.fresh('Full');for(let i=1;i<G.ITEM_LIMIT;i++)G.grantGear(s,'blade');assert.equal(s.owned.length,G.ITEM_LIMIT);const [id,g]=models[0];assert.equal(G.grantGear(s,id,()=>.5,true,{lv:g.lv,boss:true}),false);assert.equal(s.pendingLoot.model,id);s=G.load(JSON.stringify(s));assert.ok(s);assert.ok(G.sellGear(s,s.owned[1]));assert.equal(G.claimPendingLoot(s),id);assert.equal(G.claimPendingLoot(s),false);
for(const source of Object.keys(levels)){let n=0;const p=G.fresh('DropQA');p.lv=100;const level=levels[source].find(x=>x>=96&&x<=120)??levels[source].at(-1);for(let i=1;i<=20000;i++){const x=G.fateSelect(p,source,level,'target',i,p.lv);if(x){n++;assert.equal(x.owner,'hero');assert.equal(x.source,source);assert.ok(x.level<=level)}}assert.ok(Math.abs(n/20000-FateChances[source])<.008,source);}
assert.equal(G.fateBattleSource({boss:true,id:'a'},{tame:true},null,{}),null);assert.equal(G.fateBattleSource({boss:true,id:'a'},{},{id:'x',room:0},{x:{rooms:['a','b']}}),null);assert.equal(G.fateBattleSource({boss:true,id:'b'},{},{id:'x',room:1},{x:{rooms:['a','b']}}),'dungeon');
console.log('FATE.1 targeted catalog, persistence and selector PASS');

// Synthetic near-death fixtures drive actual reward paths through Game.tick. Not balance tests.
function fixture(name,lv){let p=G.fresh(name);p.lv=lv;p.bosses=['guard','warden','dragon','mistking','ironking','frostking','starking','sunking','glassking','moonking','celestialking'];p.hp=G.maxHp(p);p.mp=G.maxMp(p);return p}
function forceWin(p,rng){assert.ok(p.fight);p.fight.hp=1;p.fight.heroNext=0;G.tick(p,rng,.25);assert.ok(!p.fight)}
function selectSequence(p,source,e,event){let seq=1;while(!G.fateSelect(p,source,e.lv,event,seq,p.lv)&&seq<5000)seq++;let picked=G.fateSelect(p,source,e.lv,event,seq,p.lv);assert.ok(picked);p.kills=seq-1;return picked}
{
let p=fixture('FateBattle',22),e=G.enemies.find(e=>e.id==='mistking'),picked=selectSequence(p,'boss',e,e.id);assert.ok(G.start(p,e.id));forceWin(p,()=>0);assert.ok(p.owned.includes(picked.id));assert.ok(G.rewardReport(p).last.items.some(x=>x.type==='gear'&&x.id===picked.id));assert.ok(G.load(JSON.stringify(p)));
let el=fixture('FateElite',19);e=G.enemies.find(x=>x.id==='mistwitch');picked=selectSequence(el,'elite',e,e.id);el.encounterMeta.pending={kind:'elite',enemy:e.id};assert.ok(G.encounterAccept(el));forceWin(el,()=>.5);assert.ok(el.owned.includes(picked.id));assert.ok(G.load(JSON.stringify(el)));
let d=fixture('FateDungeon',22),did='mistDungeon';e=G.enemies.find(x=>x.id===G.dungeons[did].rooms.at(-1));picked=selectSequence(d,'dungeon',e,did);assert.ok(G.enterDungeon(d,did));d.run.room=G.dungeons[did].rooms.length-1;assert.ok(G.nextRoom(d));forceWin(d,()=>0);assert.ok(!d.run);assert.ok(d.owned.includes(picked.id));assert.ok(G.load(JSON.stringify(d)));
let q=fixture('FateRift',50);let stone={id:1,seed:1,rarity:0,tier:2,theme:'forest',stored:false};q.rifts.highest=1;q.rifts.seq=2;let found=null;for(let i=1;i<10000;i++){stone.seed=i;found=G.fateSelect(q,'rift',50,stone.theme+':'+stone.id+':'+stone.seed,1,q.lv);if(found)break}assert.ok(found);q.rifts.stones=[stone];assert.ok(G.Rifts.enter(q,stone.id));q.run.room=G.Rifts.rooms(q.run).length-1;assert.ok(G.Rifts.begin(q));q.fight.hp=1;q.fight.heroNext=0;q.fight.riftShield=0;G.tick(q,()=>.5,1);assert.ok(!q.run&&!q.fight);assert.ok(q.owned.includes(found.id));assert.equal(q.rifts.last.loot.gear,found.id);assert.ok(G.load(JSON.stringify(q)));
}
console.log('FATE.1 actual reward paths PASS (synthetic near-death fixtures)');
