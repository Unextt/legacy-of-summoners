'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {buildGrowthDev2}=require('./growth-dev2.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'0bac879211406abd55a3478cb034c2af3e2900c2011a9848b092a3515c6d9e7b');
function load(html){const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);return c.G;}
const mode=process.argv[2]||'B',B=load(source),G=load(buildGrowthDev2(source,mode)),json=x=>JSON.stringify(x);
function rng(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
const pools={weapon:['attackSpeed','castSpeed'],ring:['attackSpeed','castSpeed'],armor:[],head:['castSpeed'],feet:['attackSpeed'],belt:['castSpeed']};
function make(M,race,path,spec,lv,tier,pet){const s=M.fresh('QA',race);s.lv=lv;s.path=path;s.spec=spec;s.jlv=path?40:10;s.jp=30000;s.gold=10000;s.potions=3;s.bosses=M.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 const stat=path==='mage'?'castSpeed':'attackSpeed',q=[0,2,4][tier],plus=[0,4,8][tier];
 for(const slot of Object.keys(M.slots)){const choices=Object.entries(M.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly).sort((a,b)=>b[1].rank-a[1].rank||b[1].lv-a[1].lv||a[0].localeCompare(b[0]));if(!choices.length)continue;const [k,g]=choices[tier===0?Math.min(2,choices.length-1):0];const id=M.grantGear(s,k);assert(id);s.items[id].rarity=q;s.items[id].mastery=q&&pools[slot].includes(stat)?{[stat]:q}:{};if(['weapon','armor','head','feet'].includes(slot))s.items[id].plus=plus;assert(M.equip(s,id));}
 for(const k of Object.keys(M.skills))if(M.canLearn(s,k))s.skill[k]=[1,3,5][tier];
 if(pet){const id=M.grantPet(s,pet),p=s.pets[id];p.lv=Math.max(1,Math.floor(lv*[.6,.8,1][tier]));p.stage=p.lv>115?3:p.lv>60?2:1;p.plus=tier;p.training={power:tier,skill:tier,unity:tier};p.gear={weapon:tier,armor:tier};assert(M.assignPet(s,id,'active'));}
 if(M.growthCatalog){for(const k of Object.keys(M.growthCatalog))for(let i=0;i<tier+1;i++)if(tier>0)M.growthTrain(s,k);}
 s.hp=M.maxHp(s);s.mp=M.maxMp(s);assert(M.load(json(s)),'valid profile '+[race,path,spec,lv,tier,pet]);return s;}
function enemy(lv,boss){return B.enemies.filter(e=>!e.dungeonOnly&&!!e.boss===boss&&B.zones[e.zone].lv<=lv).sort((a,b)=>Math.abs(a.lv-lv)-Math.abs(b.lv-lv))[0];}
function policy(M,s,r){const f=s.fight;if(s.hp/M.maxHp(s)<.35)M.potion(s);if(s.activePet&&s.petMode==='manual'&&f.petCd<=0&&(f.telegraph>0||s.hp/M.maxHp(s)<.65))M.petCast(s,r);if(s.fight!==f||f.casting)return;const keys=[...(f.telegraph>0?['stun']:[]),...(s.hp/M.maxHp(s)<.6?['drain','renewal','spiritward']:[]),...(s.hp/M.maxHp(s)<.8?['ward','bastion']:[]),...(s.race==='wild'||!f.effects.weak?['curse']:[]),...Object.keys(M.skills).filter(k=>!['bolt','drain','curse','ward','stun','renewal','spiritward','bastion'].includes(k)&&s.skill[k]),'bolt'];for(const k of keys)if(M.cast(s,k,r))break;}
function fight(M,race,path,spec,lv,tier,pet,e,seed){const s=make(M,race,path,spec,lv,tier,pet);const r=rng(seed),hp0=s.hp,mp0=s.mp;let time=0;assert(M.start(s,e.id));s.petMode='manual';for(;time<150&&s.fight;time+=.25){policy(M,s,r);M.tick(s,r,.25);}return {win:s.kills>0,timeout:!!s.fight,time,hp:s.hp/hp0,mp:s.mp/mp0,gold:s.gold-10000,jp:s.jp,potions:s.potions};}






const {buildDev3d}=require('./dev3d-prototype.cjs');const K=load(buildDev3d(source)),rows=[];
function early(M,race,path,lv,pet){const s=M.fresh('Early',race);s.lv=lv;s.jp=30000;s.gold=2000;s.bosses=M.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<lv).map(e=>e.id);
 if(path){while(s.jlv<M.pathJob(s))assert(M.trainJob(s));assert(M.changePath(s,path));for(let j=0;j<Math.min(20,lv-10);j++)if(!M.trainJob(s))break;}
 for(const slot of Object.keys(M.slots)){const choices=Object.entries(M.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly&&id!=='twig').sort((a,b)=>b[1].lv-a[1].lv||a[1].price-b[1].price);if(!choices.length||lv<5&&slot!=='weapon')continue;const id=M.grantGear(s,choices[0][0]);assert(id);s.items[id].plus=['weapon','armor','head','feet'].includes(slot)?(lv>=20?3:lv>=10?1:0):0;assert(M.equip(s,id));}
 for(const k of Object.keys(M.skills))if(M.canLearn(s,k))s.skill[k]=lv>=20?2:1;
 if(pet){const id=M.grantPet(s,'wolf');s.pets[id].lv=Math.floor(lv*.6);assert(M.assignPet(s,id,'active'));}
 if(M.growthCatalog)for(const k of Object.keys(M.growthCatalog))M.growthTrain(s,k);
 s.hp=M.maxHp(s);s.mp=M.maxMp(s);assert(M.load(json(s)));return s;}
function run(M,race,path,lv,pet,e,seed){const s=early(M,race,path,lv,pet),r=rng(seed);assert(M.start(s,e.id));s.petMode='manual';let t=0;for(;t<180&&s.fight;t+=.25){policy(M,s,r);M.tick(s,r,.25);}return {win:s.kills>0,time:t,timeout:!!s.fight,hp:s.hp/M.maxHp(s),mp:s.mp/M.maxMp(s)};}
let i=0;
for(const race of Object.keys(B.races))for(const lv of [1,5,10,20,35,49])for(const path of (lv<10?[null]:Object.keys(B.paths)))for(const pet of (lv<10?[false]:[false,true]))for(const boss of [false,true]){
 const probe=early(B,race,path,lv,pet),e=B.enemies.filter(e=>!e.dungeonOnly&&!!e.boss===boss&&B.openZone(probe,e.zone)&&e.lv<=lv+3).sort((a,b)=>Math.abs(a.lv-lv)-Math.abs(b.lv-lv))[0];if(!e)continue;
 for(let j=0;j<2;j++){const seed=100901+i++;rows.push({race,lv,path,pet,boss,enemy:e.id,base:run(B,race,path,lv,pet,e,seed),candidate:run(K,race,path,lv,pet,e,seed)});}
}
function stat(a,k){const v=a.map(x=>x[k]),w=v.filter(x=>x.win),t=w.map(x=>x.time).sort((a,b)=>a-b);return {wins:w.length,n:v.length,medianWin:t[Math.floor(t.length/2)]??null,timeouts:v.filter(x=>x.timeout).length};}
const summary={pairs:rows.length,levels:[1,5,10,20,35,49].flatMap(lv=>[false,true].map(boss=>{const a=rows.filter(x=>x.lv===lv&&x.boss===boss);return {lv,boss,base:stat(a,'base'),candidate:stat(a,'candidate')};}))};console.log(JSON.stringify(summary));fs.writeFileSync('dev3f-early.json',JSON.stringify({summary,rows}));
