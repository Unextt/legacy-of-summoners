'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {buildSpeedBurst}=require('./dev3b-speed.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
const script=buildSpeedBurst(source).match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);const G=c.G;
function setup(race,spec,lv=150,q=5,train=true){const s=G.fresh('Burst',race);s.lv=lv;s.path='warrior';s.spec=spec;s.jlv=40;s.jp=30000;
 for(const slot of Object.keys(G.slots)){const choices=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly).sort((a,b)=>b[1].rank-a[1].rank||b[1].lv-a[1].lv);if(!choices.length)continue;const id=G.grantGear(s,choices[0][0]);s.items[id].rarity=q;s.items[id].mastery=q&&['weapon','ring','feet'].includes(slot)?{attackSpeed:q}:{};assert(G.equip(s,id));}
 if(train)for(const k of Object.keys(G.growthCatalog))while(G.growthTrain(s,k)){}
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);assert(G.load(JSON.stringify(s)));assert(G.start(s,'rat'));s.fight.hp=1e12;s.fight.enemyNext=s.fight.bossNext=1e6;return s;}
const results=[];
for(const race of Object.keys(G.races))for(const spec of ['ravager','assassin','ranger','guardian'])for(const [lv,q,trained] of [[150,5,true],[119,5,true],[150,3,true],[150,5,false]]){
 const s=setup(race,spec,lv,q,trained),eligible=G.burstEligible(s),expected=lv>=120&&q>=4&&trained&&spec!=='guardian';assert.equal(eligible,expected);G.vfxObserve(s,true);let hits=0,burstHits=0,burstTicks=0,starts=0,last=false,peak=0;for(let i=0;i<1200;i++){const active=s.fight.burstLeft>0;if(active&&!last)starts++;last=active;const bonus=G.combatTraits(s).attackSpeed;peak=Math.max(peak,bonus);G.tick(s,()=>.99,.25);const n=G.vfxDrain(s).filter(e=>e.type==='hit'&&e.source==='hero').length;hits+=n;if(active){burstHits+=n;burstTicks++;}}
 assert.equal(starts>0,expected);assert(burstTicks<=Math.ceil(300/28)*16);assert(hits<=1200);if(expected)assert(peak>200);results.push({race,spec,lv,q,trained,eligible,starts,peak,meanAPS:hits/300,burstAPS:burstTicks?burstHits/(burstTicks*.25):0,uptime:burstTicks/1200});}
console.log(JSON.stringify({scenarios:results.length,qualified:results.filter(x=>x.eligible)}));fs.writeFileSync('dev3b-speed.json',JSON.stringify(results));
