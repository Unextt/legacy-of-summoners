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


const {buildDev3c}=require('./dev3c-prototype.cjs');
const base=buildDev3c(source);
function variant(hp,mp){const needle="B:{attack:[125,200],cast:[75,100],hp:1,mp:1,baseHp:.15,baseMp:.20}";assert.equal(base.split(needle).length,2);return load(base.replace(needle,"B:{attack:[125,200],cast:[75,100],hp:1,mp:1,baseHp:"+hp+",baseMp:"+mp+"}"));}
const id=process.argv[2]||'E1',M=id==='E1'?variant(.08,.12):variant(.10,.15);
for(const race of Object.keys(B.races))for(const [path,spec] of [['mage','oracle'],['warrior','ravager'],['summoner','beast'],['warrior','assassin'],['warrior','ranger']])for(const lv of [100,150]){const seed=24000+lv+Object.keys(B.races).indexOf(race)*100+Object.keys(B.specs).indexOf(spec);report.push({race,path,spec,lv,result:simulate(M,race,path,spec,lv,seed)});}
const v=report.map(x=>x.result),summary={id,n:v.length,kills:v.reduce((n,x)=>n+x.kills,0),gold:v.reduce((n,x)=>n+x.gold,0),jp:v.reduce((n,x)=>n+x.jp,0),xp:v.reduce((n,x)=>n+x.xp,0),seconds:v.reduce((n,x)=>n+x.simulated,0),stopped:v.filter(x=>x.simulated<600).length};console.log(JSON.stringify(summary));fs.writeFileSync('dev3c-econ-'+id+'.json',json({summary,report}));
