'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {buildGrowthDev2}=require('./growth-dev2.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
function load(html){const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);return c.G;}
const B=load(source),json=x=>JSON.stringify(x),report=[];
function rng(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function make(M,race,path,spec,lv){const s=M.fresh('Economy',race);s.lv=lv;s.path=path;s.spec=spec;s.jlv=40;s.jp=30000;s.gold=10000;s.potions=10;s.bosses=M.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 for(const slot of Object.keys(M.slots)){const choices=Object.entries(M.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly).sort((a,b)=>b[1].rank-a[1].rank||b[1].lv-a[1].lv);if(!choices.length)continue;const id=M.grantGear(s,choices[0][0]);s.items[id].rarity=lv>=120?4:2;if(path==='warrior'&&['weapon','ring','feet'].includes(slot))s.items[id].mastery={attackSpeed:lv>=120?4:2};if(['weapon','armor','head','feet'].includes(slot))s.items[id].plus=lv>=120?8:4;assert(M.equip(s,id));}
 for(const k of Object.keys(M.skills))if(M.canLearn(s,k))s.skill[k]=3;
 const id=M.grantPet(s,path==='summoner'?'mistlynx':'wolf'),p=s.pets[id];p.lv=Math.floor(lv*.8);p.stage=p.lv>115?3:p.lv>60?2:1;p.plus=1;p.training={power:1,skill:1,unity:1};p.gear={weapon:1,armor:1};assert(M.assignPet(s,id,'active'));
 if(M.growthCatalog)for(const k of Object.keys(M.growthCatalog))for(let i=0;i<3;i++)M.growthTrain(s,k);
 s.hp=M.maxHp(s);s.mp=M.maxMp(s);s.farm.skills=['drain','ward','curse',...Object.keys(M.skills).filter(k=>!['bolt','drain','ward','curse','stun'].includes(k)&&s.skill[k]),'bolt'];assert(M.load(json(s)));return s;}
function simulate(M,race,path,spec,lv,seed){const s=make(M,race,path,spec,lv),e=M.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&M.zones[e.zone].lv<=lv).sort((a,b)=>Math.abs(a.lv-lv)-Math.abs(b.lv-lv))[0];assert(M.startOfflineHunt(s,e.id).ok);const start=1796900000000;assert(M.checkpoint(s,start));const old=M.load(json(s));const q=M.settleOffline(old,start+600000,rng(seed));assert(q&&q.elapsed===600);assert(M.settleOffline(old,start+600000,rng(seed))===null);assert(M.load(json(old)));return {kills:q.kills,gold:q.gold,jp:q.jp,xp:q.xp,simulated:q.simulated,reason:q.reason,potions:q.potions,enemy:e.id};}


const {buildAwaken3}=require('./awaken3-prototype.cjs'),A=require('./awaken1-model.cjs'),D=require('./awaken2-directed.cjs'),M=load(buildAwaken3(source));
function run(race,path,spec,lv,seed,paid){const s=make(M,race,path,spec,lv),plus=lv===100?10:15,startGold=5000000,r=rng(seed^91711);s.gold=startGold;let spend=0,rolls=0;
 for(const id of M.equipped(s)){const g=M.gearFor(id);if(!A.pools[g.slot])continue;s.items[id].plus=plus;if(!paid)continue;
  const before=s.gold;assert(M.awTransact(s,id,'unlock',[],r,'M'));const desired=path==='mage'?['castSpeed','mpRegen','hpRegen']:path==='summoner'?['petPower','mpRegen','hpRegen']:['attackSpeed','hpRegen','mpRegen'];
  // Budget-limited deliberate rerolls, keep good old result, no ideal manufactured bonuses.
  const score=lines=>lines.reduce((n,x)=>n+(desired.includes(x.stat)?(x.quality+1)*2:0),0);
  for(let i=0;i<5;i++){const a=s.items[id].awaken,locks=a.lines.flatMap((x,j)=>desired.includes(x.stat)&&x.quality>=2?[j]:[]);if(locks.length===a.lines.length)break;const q=M.awQuote(s,id,'reroll',locks,'M');if(!q?.can||startGold-s.gold+q.cost>1000000)break;assert(M.awTransact(s,id,'reroll',locks,r,'M'));rolls++;assert(M.awDecide(s,id,score(s.items[id].awaken.pending.lines)>score(s.items[id].awaken.lines)));}
  spend+=before-s.gold;
 }
 assert.equal(s.gold,startGold-spend);s.hp=M.maxHp(s);s.mp=M.maxMp(s);const active=M.aw(s),e=M.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&M.zones[e.zone].lv<=lv).sort((a,b)=>Math.abs(a.lv-lv)-Math.abs(b.lv-lv))[0];assert(M.startOfflineHunt(s,e.id).ok);const start=1796900000000;assert(M.checkpoint(s,start));const old=M.load(json(s));assert(old);const q=M.settleOffline(old,start+600000,rng(seed));assert(q&&q.elapsed===600);assert(M.settleOffline(old,start+600000,rng(seed))===null);assert(M.load(json(old)));return {spend,rolls,active,gold:q.gold,jp:q.jp,kills:q.kills,simulated:q.simulated,net:old.gold-startGold};}
for(const race of Object.keys(M.races))for(const [path,spec] of [['mage','oracle'],['warrior','ravager'],['summoner','beast']])for(const lv of [100,150]){const seed=111021+report.length;report.push({race,path,spec,lv,base:run(race,path,spec,lv,seed,false),paid:run(race,path,spec,lv,seed,true)});}
const summary=[100,150].map(lv=>{const a=report.filter(x=>x.lv===lv),agg=k=>({n:a.length,gold:a.reduce((n,x)=>n+x[k].gold,0),jp:a.reduce((n,x)=>n+x[k].jp,0),kills:a.reduce((n,x)=>n+x[k].kills,0),spend:a.reduce((n,x)=>n+x[k].spend,0),rolls:a.reduce((n,x)=>n+x[k].rolls,0),net:a.reduce((n,x)=>n+x[k].net,0),seconds:a.reduce((n,x)=>n+x[k].simulated,0)});return {lv,base:agg('base'),paid:agg('paid')};});
console.log(JSON.stringify({pairs:report.length,summary}));fs.writeFileSync('awaken3-economy.json',json({summary,report}));
