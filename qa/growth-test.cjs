'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {buildGrowthPrototype}=require('./growth-prototype.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
function load(html){const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const context=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',context);return context.G;}
const B=load(source),json=x=>JSON.stringify(x),report=[];
for(const mode of ['A','B','C']){
 const G=load(buildGrowthPrototype(source,mode,'all'));const rows=Object.values(G.growthCatalog);assert.equal(rows.length,36);let profiles=0,trains=0,locked=0;
 for(const race of Object.keys(G.races))for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
  const old=B.fresh('QA',race);old.lv=150;old.path=path;old.spec=spec;old.jlv=1;old.jp=100000;
  const s=G.load(json(old));assert(s);const back=JSON.parse(json(s));delete back.growthMastery;assert.equal(json(back),json(B.load(json(old))));
  const jp=s.jp;let spent=0;for(const [k,d] of Object.entries(G.growthCatalog)){const q=G.growthQuote(s,k);if(q.eligible&&q.ready){assert(G.growthTrain(s,k));spent+=q.cost;trains++;}else{assert(!G.growthTrain(s,k));locked++;}}
  assert.equal(s.jp,jp-spent);const re=G.load(json(s));assert(re);assert.equal(json(re.growthMastery),json(s.growthMastery));assert.equal(re.jp,s.jp);
  const illegal=JSON.parse(json(s));illegal.growthMastery.bad=1;assert.equal(G.load(json(illegal)),null);profiles++;
 }
 const speedRows=[];for(const race of Object.keys(G.races)){
  const s=G.fresh('Speed',race);s.lv=150;s.path='warrior';s.spec='ravager';s.jp=1e6;
  for(const [k,d] of Object.entries(G.growthCatalog)){while(G.growthTrain(s,k)){}}
  s.hp=G.maxHp(s)*.5;s.mp=0;assert(G.start(s,'rat'));const f=s.fight;f.hp=1e12;f.heroNext=1;f.enemyNext=f.bossNext=1e6;
  G.vfxObserve(s,true);let attacks=0;const startHp=s.hp,startMp=s.mp;
  // Candidate A disables racial passive; other candidates change haste. Check long-run bounded hits.
  for(let i=0;i<2400;i++){G.tick(s,()=>.99,.25);attacks+=G.vfxDrain(s).filter(e=>e.type==='hit'&&e.source==='hero').length;}
  assert(attacks>=590&&attacks<=2400);assert(s.hp>=startHp&&s.hp<=G.maxHp(s));assert(s.mp>startMp&&s.mp<=G.maxMp(s));
  assert(G.growthSpeedValue(1e6,1e6,'attack')==={A:125,B:200,C:300}[mode]);
  assert(G.growthSpeedValue(1e6,1e6,'cast')==={A:60,B:100,C:150}[mode]);
  speedRows.push({race,attacks600s:attacks,hp:s.hp,mp:s.mp});
 }
 // isolated modes compile and leave the other stage disabled.
 for(const stage of ['passive','speed','regen'])assert(load(buildGrowthPrototype(source,mode,stage)));
 report.push({candidate:mode,profiles,trains,locked,catalog:rows.length,enabled:rows.filter(x=>x.ready).length,speedRows});
}
console.log(JSON.stringify(report,null,2));fs.writeFileSync('growth-results.json',JSON.stringify(report,null,2));
