'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const {dictionaries,languages,placeholders}=require('../i18n.js');
const base='28da1a38362d455bf760019c18af8bddd4f7a230';
const source=fs.readFileSync(GAME);
const old=execFileSync('git',['show',base+':'+GAME],{maxBuffer:10*1024*1024});
const kernel=x=>x.toString().match(/<script>([\s\S]*?)<\/script>/)[1];
if(process.argv.includes('--isolated-copy'))assert.equal(kernel(source),kernel(old),'Isolated copy patch must preserve the baseline kernel byte for byte');
assert(source.toString().includes('<script>'+fs.readFileSync('i18n.js','utf8')+'\n'),'stale packaged localization');
assert.deepEqual(Object.keys(dictionaries.ru).sort(),Object.keys(dictionaries.en).sort());
const obsolete=/п\s*\.\s*п\s*\.|percentage points?/iu;
for(const [k,v] of Object.entries(dictionaries.ru)){
 const e=dictionaries.en[k];
 assert(v.trim()&&e.trim(),k);
 assert.deepEqual(placeholders(v),placeholders(e),k);
 assert(!(/[\u0400-\u04ff]/u.test(e)||obsolete.test(v)||obsolete.test(e)),k);
}
for(const f of ['help','inventory','trade']){
 const ui=fs.readFileSync('src/ui/'+f+'.js','utf8');
 assert(!obsolete.test(ui)&&!ui.includes('G.Loot32.stats[t.stat]?.unit')&&!ui.includes('G.Loot32.stats[g.profile].unit'),'old unit escaped into UI '+f);
}
const G=loadEngine(source),A=loadEngine(old);
const assertCopy=(k,max=210)=>{
 for(const lang of languages)assert(dictionaries[lang][k]?.length&&dictionaries[lang][k].length<=max,k+' '+lang);
};
const readable=Object.keys(G.skills).filter(k=>!G.raceSlots.includes(k)).map(k=>'skill.'+k+'.desc');
for(const race of Object.keys(G.races))for(const id of G.raceSlots)readable.push('racial.'+race+'.'+id+'.desc');
for(const k of readable)assertCopy(k);
for(const id of Object.keys(G.Legend.catalog))assertCopy('identity.'+id+'.desc');
const effectKeys=JSON.parse(fs.readFileSync('src/ui/session.js','utf8').match(/const skillEffectKeys=Object.freeze\(([^\n]+)\);/)[1]);
let projections=0;
for(const race of Object.keys(G.races))for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const s=G.fresh('Copy QA',race);Object.assign(s,{lv:150,path,spec,jlv:40});
 G.assignPet(s,G.grantPet(s,'wolf'),'active');s.skill.arcane=1;
 const unchanged=JSON.stringify(s),a=A.load(unchanged);assert(a);
 for(const id of Object.keys(G.skills)){
  if(!G.canLearn(s,id))continue;
  for(const [rank,card] of [[1,0],[1,5],[G.skillMaxRank(G.skills[id]),0],[G.skillMaxRank(G.skills[id]),5]]){
   const q=G.skillPreview(s,id,rank,card);
   assert.equal(JSON.stringify(q),JSON.stringify(A.skillPreview(a,id,rank,card)),[race,path,spec,id,rank,card].join('/'));
   for(const row of q.rows){
    assert(Object.hasOwn(effectKeys,row.label),id+' / '+row.label);
    assertCopy('skill.effect.'+effectKeys[row.label]);
   }
   projections++;
  }
 }
 assert.equal(JSON.stringify(s),unchanged);
}
/* Display copy may differ from the original core descriptions; check numbers and mechanics instead. */
const bossHitKinds = new Set(['hit','magicHit','physicalHit','bossHit','critHit','execute']);
for (const [id,a] of Object.entries(G.BossSignature.catalog)) {
 assert.equal(dictionaries.ru['boss.signature.'+id+'.name'],a.name,id);
 for (const lang of languages) {
  const desc = dictionaries[lang]['boss.signature.'+id+'.desc'];
  const has = (n,unit='') => new RegExp('(?:^|[^0-9])'+n+unit+'(?![0-9])').test(desc);
  if(a.kind==='fatal'){assert(has(1,' HP')&&has(20,'%'),id+' '+lang);continue;}
  assert(has(a.pct,'%'),id+' bonus '+lang);
  if(a.at)assert(has(a.at,['execute','lowShield','lowHeal','lowMana'].includes(a.kind)?'%':''),id+' trigger '+lang);
  if(bossHitKinds.has(a.kind))assert(has(2,'%')&&has(1)&&/base HP|базового HP/.test(desc),id+' base HP cap '+lang);
  if(a.kind==='regen'||a.kind==='regenMana')assert(has(95,'%'),id+' 95% threshold '+lang);
  if(a.kind==='startShield'||a.kind==='lowShield'||a.kind==='slow')assert(has({startShield:8,lowShield:6,slow:4}[a.kind],lang==='ru'?' с':' s'),id+' duration '+lang);
 }
}
console.log(JSON.stringify({status:'PASS',base,engine:process.argv.includes('--isolated-copy')?'byte-identical':'skill projections identical to production',skillDescriptions:readable.length,skillProjections:projections,bossCards:Object.keys(G.BossSignature.catalog).length,locales:languages}));
