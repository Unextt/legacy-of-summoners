'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {buildGrowthDev2}=require('./growth-dev2.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
function load(mode,stage){const html=buildGrowthDev2(source,mode,stage);const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1].replace('return {growthCatalog,growthQuote,','return {damageEnemy,damageHero,growthOwnHeal,growthAsPet,enemyRules:enemyRules,growthCatalog,growthQuote,');const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);return c.G;}
function setup(G,race,path,spec,lv=150){let s=G.fresh('QA',race);s.lv=lv;s.path=path;s.spec=spec;s.jlv=1;s.jp=1e6;s.hp=G.maxHp(s)*.3;s.mp=0;return s;}
function max(G,s,stat){for(const [k,d] of Object.entries(G.growthCatalog))if(!stat||d.stat===stat)while(G.growthTrain(s,k)){};}
function start(G,s,e='rat'){s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);assert(G.start(s,e));s.fight.hp=1e8;s.fight.heroNext=s.fight.enemyNext=s.fight.bossNext=1e6;}
const rng=()=>.99,report={effects:[],regen:[]};
for(const mode of ['A','B','C']){
 const G=load(mode,'passive');
 // Passive effects are tested separately, with the same base profile and fixed no-crit RNG.
 function pair(r,p,s,stat,fn,e='rat'){const a=setup(G,r,p,s),b=setup(G,r,p,s);max(G,b,stat);start(G,a,e);start(G,b,e);const result=fn(a,b);report.effects.push({mode,stat,result});}
 pair('shadow','mage','bloodsage','lifesteal',(a,b)=>{let hp=b.hp;G.damageEnemy(b,1000,true,rng,'pet');assert.equal(b.hp,hp);G.growthAsPet(b,()=>G.damageEnemy(b,1000,true,rng));assert.equal(b.hp,hp);for(let i=0;i<8;i++)G.damageEnemy(b,1000,true,rng);const healed=b.hp-hp;assert(healed>0&&healed<=G.maxHp(b)*.003+1e-8);const before=b.hp;b.fight.hp=1;G.damageEnemy(b,10000,true,rng);assert(b.hp-before<=.06+1e-8);return healed;});
 pair('shadow','warrior','ravager','directPower',(a,b)=>{const x=G.damageEnemy(a,1000,false,rng),y=G.damageEnemy(b,1000,false,rng);assert(y>x);const p=G.damageEnemy(a,1000,false,rng,'pet'),q=G.damageEnemy(b,1000,false,rng,'pet');assert.equal(p,q);return y-x;});
 const high=G.enemies.filter(e=>!e.dungeonOnly&&G.enemyRules[e.id][2]>0).sort((a,b)=>G.enemyRules[b.id][2]-G.enemyRules[a.id][2])[0];
 pair('shadow','mage','chaos','magicPen',(a,b)=>{const x=G.damageEnemy(a,100000,true,rng),y=G.damageEnemy(b,100000,true,rng);assert(y>x);const p=G.damageEnemy(a,100000,false,rng),q=G.damageEnemy(b,100000,false,rng);assert.equal(p,q);return y-x;},high.id);
 pair('dawn','warrior','guardian','ordinaryGuard',(a,b)=>{a.hp=b.hp=G.maxHp(a);const x=G.damageHero(a,1000,false,true),y=G.damageHero(b,1000,false,true);assert(y<x);const p=G.damageHero(a,1000,true,false),q=G.damageHero(b,1000,true,false);assert.equal(p,q);return x-y;});
 pair('dawn','mage','oracle','healPower',(a,b)=>{a.skill.drain=b.skill.drain=3;a.mp=G.maxMp(a);b.mp=G.maxMp(b);const ah=a.hp,bh=b.hp;assert(G.cast(a,'drain',rng)&&G.cast(b,'drain',rng));G.tick(a,rng,1);G.tick(b,rng,1);assert(b.hp-bh>a.hp-ah);return (b.hp-bh)-(a.hp-ah);});
 pair('wild','summoner','dragonmaster','petPower',(a,b)=>{const x=G.petPower(a),y=G.petPower(b);assert(y>x&&y/x<=1.06+1e-8);return y/x;});
 const R=load(mode,'all');
 for(const lv of [1,50,100,150])for(const race of Object.keys(R.races)){const s=setup(R,race,lv>=50?'mage':null,lv>=50?'oracle':null,lv);max(R,s);start(R,s);const h=s.hp,m=s.mp,rates=R.growthRegenRates(s);R.tick(s,rng,10);assert(Math.abs(s.hp-Math.min(R.maxHp(s),h+10*rates.hp))<1e-6);assert(Math.abs(s.mp-Math.min(R.maxMp(s),m+10*rates.mp))<1e-6);report.regen.push({mode,lv,race,hpPerSec:rates.hp,mpPerSec:rates.mp});}
}
console.log(JSON.stringify({effects:report.effects,regen150:report.regen.filter(x=>x.lv===150),regenScenarios:report.regen.length},null,2));fs.writeFileSync('dev2-effects-results.json',JSON.stringify(report,null,2));
