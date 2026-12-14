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
