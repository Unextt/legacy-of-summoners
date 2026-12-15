
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game as G} from '../src/core/game.mjs';
import A from '../r10e-assets.js';
const rows=[],seen=new Set();
const entries=JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (.*);/)[1]);
const cache=new Set(entries.map(x=>x.path));
for(const x of G.FateCatalog){
 const file='assets/fate/'+(x.owner==='hero'?'hero/':'companions/')+x.id+'.webp';
 assert(!seen.has(file));seen.add(file);assert(fs.existsSync(file));
 if(x.owner==='pet'){assert(!G.gear[x.id]);assert(cache.has(file));assert.equal(G.Companions.models[x.id].id,x.id);continue;}
 assert.equal(A.gear(G,x.id),file);assert.equal(A.gear(G,x.id+'~2'),file);assert(cache.has(file));
 const g=G.gear[x.id],base=G.gear[g.fate.baseModel];assert(base);
 const st=['atk','def','hp'].find(k=>base[k]);assert(st);
 rows.push({id:x.id,level:x.level,stat:st,base:base[st],unique:g[st],effect:x.effect,pct:x.pct,baseDeficit:base[st]-g[st]});
}
assert.equal(seen.size,108);assert.equal(rows.length,72);
assert.equal(G.gear.fate_hero_ring_08.fate.pct,12);
const f=G.FateCombat.blank(), b={seriesEcho:12},c={own:true,ordinary:true,hp:.5,mp:.5,targetHp:.5,elapsed:0};
for(let i=1;i<=30;i++)assert.equal(G.FateCombat.damagePct(b,c,f),i%3===0?12:0);
const old={...G.FateCombat.blank(),ordinary:4};assert(G.FateCombat.valid({fate:old}));G.FateCombat.damagePct(b,c,old);assert(old.ordinary<=2);
fs.writeFileSync('qa/fate-art-evidence.json',JSON.stringify({art:108,hero:72,petActive:36,ringOrdinaryRawAveragePct:4,scope:'static comparison of base stats, not total DPS or boss balance',rows},null,2)+'\n');
console.log('FATE.3 art/cache/instance resolver/ring/static usefulness audit PASS');
