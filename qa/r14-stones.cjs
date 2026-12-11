'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{execFileSync}=require('node:child_process');
const {loadEngine,fixture,GAME}=require('./merge-pwa-fixture.cjs');
const BASE='dad3d7e864c540eb3201c405321cf304ae82ced2';
const source=fs.readFileSync(GAME,'utf8'),before=execFileSync('git',['show',BASE+':'+GAME],{encoding:'utf8',maxBuffer:10*1024*1024});
const A=loadEngine(Buffer.from(before)),G=loadEngine(Buffer.from(source));
const plain=x=>JSON.parse(JSON.stringify(x));
const eq=(a,b)=>assert.deepEqual(plain(a),plain(b));
const engine=x=>x.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
assert.equal(engine(source),require('./r14-text.cjs').normalizeStoneEngine(engine(before).replace('stoneScale=[1,1.12,1.24,1.36,1.48,1.60]','stoneScale=[1,1.3,1.65,2.05,2.5,3]').replace('Math.floor(v*rank):Math.round(v*100)/100','Math.round(v*rank):Math.round(v*100)/100')));
eq(G.stoneCaps,A.stoneCaps);eq(G.stoneRanks,A.stoneRanks);eq(G.stoneLevels,A.stoneLevels);eq(G.stoneTypes,A.stoneTypes);
assert.equal(Object.keys(G.stoneTypes).length,60);
let rankChecks=0,operations=0,migrations=0;
for(const [id,t] of Object.entries(G.stoneTypes)){
  for(let rank=t.minRank;rank<=7;rank++){
    const n=G.stoneValue(id,rank);
    assert(n>=A.stoneValue(id,rank),id+' regression');
    if(!t.quality)assert.equal(n,A.stoneValue(id,rank));
    else assert(n>G.stoneValue(G.stoneId(t.family,t.quality-1),rank),id+' equal to lower rarity R'+rank);
    rankChecks++;
  }
  const s=G.fresh('Stone audit','wild');s.lv=150;s.gold=1000000;s[id]=2;
  const model=Object.keys(G.gear).find(k=>G.gear[k].rank===t.minRank&&G.gear[k].slot==='weapon'&&!G.gear[k].dropOnly);
  assert(model);const k=G.grantGear(s,model);assert(G.equip(s,k));assert(G.socket(s,k,id));
  assert.equal(s[id],1);eq(s.items[k].stones,[id]);
  assert.equal(G.stoneBonus(s,t.stat),Math.min(G.stoneCaps[t.stat]??Infinity,G.stoneValue(id,G.gearFor(k).rank)));
  const old=A.load(JSON.stringify(s)),loaded=G.load(JSON.stringify(old));assert(old&&loaded);eq(loaded.items,old.items);
  for(const key of Object.keys(G.stoneTypes))assert.equal(loaded[key],old[key]);
  assert.equal(loaded.gold,old.gold);migrations++;
  const gold=loaded.gold;assert(G.unsocket(loaded,k,0));assert.equal(loaded.gold,gold-15);assert.equal(loaded[id],1);eq(loaded.items[k].stones,[]);operations+=2;
  if(t.quality){
    const q=G.stoneCraftQuote(s,id);eq(q,A.stoneCraftQuote(s,id));s[q.from]=2;const original=JSON.stringify(s);
    assert(!G.stoneCraft(s,id));assert.equal(JSON.stringify(s),original);s[q.from]=3;const oldGold=s.gold;
    assert(G.stoneCraft(s,id));assert.equal(s[q.from],0);assert.equal(s[id],2);assert.equal(s.gold,oldGold-q.gold);operations+=2;
  }
  const other=G.stoneId(G.stoneFamilies.find(([f])=>f!==t.family)[0],t.quality);
  s[other]=2;const money=s.gold,n=s[id];assert(G.stoneExchange(s,other,id));assert.equal(s[other],0);assert.equal(s[id],n+1);assert.equal(s.gold,money-40*(t.quality+1));operations++;
}
const caps=[];
for(const [f,name,st] of G.stoneFamilies){
  const s=G.fresh('Caps','wild');s.lv=150;const id=G.stoneId(f,5);s[id]=20;
  for(const slot of ['weapon','armor','head','feet','ring','belt']){
    const model=Object.keys(G.gear).find(k=>G.gear[k].rank===7&&G.gear[k].slot===slot&&!G.gear[k].dropOnly);
    assert(model);const k=G.grantGear(s,model);assert(G.equip(s,k));while(G.stoneCanSocket(s,k,id))assert(G.socket(s,k,id));
  }
  const n=G.equipped(s).reduce((sum,k)=>sum+s.items[k].stones.length,0);assert.equal(n,8);
  const expected=Math.min(G.stoneCaps[st]??Infinity,Math.round(n*G.stoneValue(id,7)*100)/100);assert.equal(G.stoneBonus(s,st),expected);
  const k=G.equipped(s)[0];s.items[k].broken=true;
  assert.equal(G.stoneBonus(s,st),Math.min(G.stoneCaps[st]??Infinity,Math.round((n-s.items[k].stones.length)*G.stoneValue(id,7)*100)/100));
  caps.push({name,slots:n,effective:expected,cap:G.stoneCaps[st]??null});
}
let profiles=0;
for(const [path,p] of Object.entries(A.paths))for(const spec of p.specs)for(const race of Object.keys(A.races)){
  const s=fixture(A,path,spec,race,0);
  const a=A.load(JSON.stringify(s)),b=G.load(JSON.stringify(s));assert(a&&b);eq(b,a);
  eq(G.stats(b),A.stats(a));assert.equal(G.maxHp(b),A.maxHp(a));assert.equal(G.maxMp(b),A.maxMp(a));profiles++;
}
const result={status:'PASS',base:BASE,rankChecks,operations,migrations,legacyProfiles:profiles,caps,table:G.stoneFamilies.map(([id,name])=>({name,values:[0,1,2,3,4,5].map(q=>G.stoneValue(G.stoneId(id,q),7))}))};
fs.mkdirSync('qa-output/stones',{recursive:true});fs.writeFileSync('qa-output/stones/r14-stones.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result));
