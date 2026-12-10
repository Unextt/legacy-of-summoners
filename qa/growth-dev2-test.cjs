'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {buildGrowthDev2}=require('./growth-dev2.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'0bac879211406abd55a3478cb034c2af3e2900c2011a9848b092a3515c6d9e7b');
function load(html){const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);return c.G;}
const B=load(source),json=x=>JSON.stringify(x),report={compat:[],speed:[],pilot:[]};
function rng(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
const pools={weapon:['attackSpeed','castSpeed'],ring:['attackSpeed','castSpeed'],armor:[],head:['castSpeed'],feet:['attackSpeed'],belt:['castSpeed']};
function gear(G,s,stat,q){const keys=[];for(const slot of Object.keys(G.slots)){const choices=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&g.lv<=s.lv&&!g.dropOnly).sort((a,b)=>b[1].rank-a[1].rank||b[1].lv-a[1].lv||a[0].localeCompare(b[0]));if(!choices.length)continue;const [k,g]=choices[0];const id=G.grantGear(s,k);assert(id);s.items[id].rarity=q;s.items[id].mastery=pools[slot].includes(stat)?{[stat]:q}:{};assert(G.equip(s,id));keys.push({slot,model:k,rank:g.rank,rarity:q,property:s.items[id].mastery});}assert(G.load(json(s)),'legal gear save');return keys;}
function profile(G,race,path,spec,lv=150){const s=G.fresh('QA',race);s.lv=lv;s.path=path;s.spec=spec;s.jlv=1;s.jp=100000;s.gold=10000;s.potions=3;for(const k of Object.keys(G.skills))if(G.canLearn(s,k))s.skill[k]=3;s.hp=G.maxHp(s);s.mp=G.maxMp(s);return s;}
function train(G,s){if(!G.growthCatalog)return 0;let count=0;for(const k of Object.keys(G.growthCatalog))while(G.growthTrain(s,k))count++;return count;}
for(const mode of ['A','B','C']){
 const G=load(buildGrowthDev2(source,mode));assert.equal(Object.keys(G.growthCatalog).length,36);assert(Object.values(G.growthCatalog).every(d=>d.ready));let profiles=0,trains=0,locked=0;
 for(const race of Object.keys(G.races))for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
  const old=profile(B,race,path,spec);const s=G.load(json(old));assert(s);const copy=JSON.parse(json(s));delete copy.growthMastery;assert.equal(json(copy),json(B.load(json(old))));
  const jp=s.jp;let spent=0;for(const [k,d] of Object.entries(G.growthCatalog)){const q=G.growthQuote(s,k);if(q.eligible){assert(G.growthTrain(s,k));spent+=q.cost;trains++;}else{assert(!G.growthTrain(s,k));locked++;}}
  assert.equal(s.jp,jp-spent);const re=G.load(json(s));assert(re);assert.equal(json(re.growthMastery),json(s.growthMastery));assert.equal(re.jp,s.jp);profiles++;
 }
 report.compat.push({mode,profiles,trains,locked,enabled:36});
 for(const scale of [1,2,3]){const M=load(buildGrowthDev2(source,mode,'all',scale));for(const lv of [50,100,150])for(const stat of ['attackSpeed','castSpeed']){
  const s=profile(M,'wild',stat==='attackSpeed'?'warrior':'mage',stat==='attackSpeed'?'ravager':'pyro',lv);const items=gear(M,s,stat,5);train(M,s);const t=M.combatTraits(s);report.speed.push({mode,scale,lv,stat,bonus:t[stat],aps:1/M.growthInterval(s),cast:M.castTime(s,'bolt'),items});
 }}
 // All 45 combinations: paired baseline/candidate, fixed seed, two actual enemies, legal equipment at 100.
 function fight(M,race,path,spec,enemy,seed){const s=profile(M,race,path,spec,100);gear(M,s,path==='mage'?'castSpeed':'attackSpeed',2);train(M,s);s.bosses=M.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);s.hp=M.maxHp(s);s.mp=M.maxMp(s);const r=rng(seed),hp0=s.hp,mp0=s.mp;
  assert(M.start(s,enemy.id),enemy.id);let time=0;const k0=s.kills,gold0=s.gold,jp0=s.jp;for(;time<120&&s.fight;time+=.25){const f=s.fight;if(s.hp/M.maxHp(s)<.35)M.potion(s);if(!f.casting){const keys=[...(f.telegraph>0?['stun']:[]),...(s.hp/M.maxHp(s)<.6?['drain','renewal','spiritward']:[]),...(s.hp/M.maxHp(s)<.8?['ward','bastion']:[]),'curse',...Object.keys(M.skills).filter(k=>!['bolt','drain','curse','ward','stun','renewal','spiritward','bastion'].includes(k)&&s.skill[k]),'bolt'];for(const k of keys)if(M.cast(s,k,r))break;}M.tick(s,r,.25);}
  return {win:s.kills>k0,timeout:!!s.fight,time,hp:s.hp/hp0,mp:s.mp/mp0,gold:s.gold-gold0,jp:s.jp-jp0,potions:s.potions};}
 const enemies=[...['normal','boss'].map(kind=>G.enemies.filter(e=>!e.dungeonOnly&&!!e.boss===(kind==='boss')&&G.zones[e.zone].lv<=100).sort((a,b)=>Math.abs(a.lv-100)-Math.abs(b.lv-100))[0])];
 for(const race of Object.keys(G.races))for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs)for(const e of enemies){const seed=1000+report.pilot.length;report.pilot.push({mode,race,path,spec,enemy:e.id,boss:!!e.boss,baseline:fight(B,race,path,spec,e,seed),candidate:fight(G,race,path,spec,e,seed)});}
}
const summary={compat:report.compat,speed:report.speed.filter(x=>x.lv===150).map(({mode,scale,stat,bonus,aps,cast})=>({mode,scale,stat,bonus,aps,cast})),pilot:['A','B','C'].flatMap(mode=>[false,true].map(boss=>{const a=report.pilot.filter(x=>x.mode===mode&&x.boss===boss);return {mode,boss,n:a.length,baselineWins:a.filter(x=>x.baseline.win).length,candidateWins:a.filter(x=>x.candidate.win).length,baselineMeanTime:a.reduce((n,x)=>n+x.baseline.time,0)/a.length,candidateMeanTime:a.reduce((n,x)=>n+x.candidate.time,0)/a.length};}))};
console.log(JSON.stringify(summary,null,2));fs.writeFileSync('growth-dev2-results.json',JSON.stringify(report,null,2));
