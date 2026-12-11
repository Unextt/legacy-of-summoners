'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const {loadEngine,fixture,GAME}=require('./merge-pwa-fixture.cjs');
const BASE='070454c8f1ea85e7c5aff707e1d3727f6aa72cf2';
const engine=x=>x.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
const replacements=[
 ['Крит +8 п.п., быстрее атаки','Повышает шанс крита (например, 10% → 18%, максимум базового шанса 35%), быстрее атаки'],
 ['Шанс попадания героя повышается на 8 процентных пунктов на 4 с.','На 4 с повышает шанс попадания героя: например, 90% → 98%, не выше 100% и общего лимита точности.'],
 ['На 4 с: магам +8 процентных пунктов скорости колдовства, остальным +4 пункта к шансу попадания. Действуют пределы характеристик.','На 4 с: магам увеличивает бонус скорости колдовства (например, +10% → +18%), остальным — шанс попадания (например, 90% → 94%). Действуют общие пределы.'],
 ['На 4 с: магам +8 процентных пунктов скорости колдовства, остальным +4 пункта к шансу попадания.','На 4 с: магам увеличивает бонус скорости колдовства (например, +10% → +18%), остальным — шанс попадания (например, 90% → 94%). Действуют общие пределы.'],
 ["add('Скорость атаки (до общего лимита)',6,' п.п.')","add('Прибавка к бонусу скорости атаки (до общего лимита)',6,'%')"]
];
// The auto/manual starbat wording became identical; match its complete JSON fields instead.
function updateDescriptions(source){
  let s=source;
  for(const [a,b] of replacements)s=s.split(a).join(b);
  return s;
}
function normalizeStoneEngine(source){return updateDescriptions(source);}
if(require.main===module){
  const before=execFileSync('git',['show',BASE+':'+GAME],{encoding:'utf8',maxBuffer:10*1024*1024}),after=fs.readFileSync(GAME,'utf8');
  assert.equal(engine(after),updateDescriptions(engine(before)),'unexpected engine change');
  assert(!/п\s*\.\s*п\s*\.|процентн[а-яё]+ пункт|[0-9]+ пункта к шансу/i.test(after),'old user-facing wording');
  const A=loadEngine(Buffer.from(before)),B=loadEngine(Buffer.from(after)),plain=x=>JSON.parse(JSON.stringify(x));
  let profiles=0,projections=0,values=0;
  for(const [path,p] of Object.entries(A.paths))for(const spec of p.specs)for(const race of Object.keys(A.races)){
    const a=fixture(A,path,spec,race,0),b=B.load(JSON.stringify(a));assert(b);assert.deepEqual(plain(b),plain(A.load(JSON.stringify(a))));
    assert.deepEqual(plain(A.stats(a)),plain(B.stats(b)));
    for(const k of Object.keys(A.skills))if(A.canLearn(a,k))for(const rank of [1,3,5])for(const card of [0,5]){
      const x=A.skillPreview(a,k,rank,card),y=B.skillPreview(b,k,rank,card);
      assert.deepEqual(plain(x.rows.map(r=>r.value)),plain(y.rows.map(r=>r.value)));
      for(const field of ['mp','cd','cast'])assert.equal(x[field],y[field]);
      projections++;values+=x.rows.length;
    }
    profiles++;
  }
  const result={status:'PASS',base:BASE,profiles,projections,values,engine:'only approved textual replacements'};
  fs.mkdirSync('qa-output/text',{recursive:true});fs.writeFileSync('qa-output/text/core.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}
module.exports={normalizeStoneEngine};
