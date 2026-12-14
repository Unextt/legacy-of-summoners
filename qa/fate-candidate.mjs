import assert from 'node:assert/strict';
import {FateCatalog as c,FateEffects as effects,fateCandidates,fatePick} from '../src/data/fate-candidate.mjs';
assert.equal(c.length,108);assert.equal(new Set(c.map(x=>x.id)).size,108);assert.equal(new Set(c.map(x=>x.name)).size,108);
const slots={hero:['weapon','armor','head','feet','ring','belt'],pet:['weapon','armor','amulet']};
for(const [owner,ss] of Object.entries(slots))for(const slot of ss)assert.equal(c.filter(x=>x.owner===owner&&x.slot===slot).length,12);
for(const x of c){assert.ok(Object.hasOwn(effects,x.effect));assert.ok(Number.isInteger(x.pct)&&x.pct>=5&&x.pct<=12);assert.ok(fateCandidates(c,x.source,x.level,x.owner).includes(x));}
for(const owner of Object.keys(slots))for(const source of ['elite','dungeon','boss','rift'])for(const level of [15,25,40,50,60,75,90,100,115,125,140,150]){const p=fateCandidates(c,source,level,owner);assert.equal(fatePick(c,source,level,owner,0),p[0]??null);assert.equal(fatePick(c,source,level,owner,.999999),p.at(-1)??null);}
assert.equal(fatePick(c,'boss',150,'hero',1),null);assert.equal(fatePick(c,'boss',150,'hero',-1),null);assert.equal(fateCandidates(c,'boss',151,'hero').length,0);assert.equal(fateCandidates(c,'normal',50,'hero').length,0);
console.log('FATE.0 candidate catalog PASS (not gameplay integration)');
