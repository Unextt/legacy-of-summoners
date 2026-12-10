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



const {buildWild}=require('./dev3b-wild-prototype.cjs');
const base=buildWild(source,'W5');
function extend(duration,heal){let h=base;const patch=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,()=>b);};patch("z.poison=4;z.poisonNext=1;","z.poison="+duration+";z.poisonNext=1;");patch("Math.ceil(A*(.16+.045*r)*(RACE_CANDIDATE==='C'?1.1:1))","Math.ceil(A*(.16+.045*r)*(RACE_CANDIDATE==='C'?1.1:1)*4/"+duration+")");if(heal)patch("racialHeal(s,H*(.07+.012*r));z.hot=3;","racialHeal(s,H*(.07+.012*r+"+heal+"));z.hot=3;");return h;}
const options=[['W5',load(base)],['W6',load(extend(6,0))],['W7',load(extend(6,.03))],['W8',load(extend(8,0))]],rows=[];
let i=0;
// New seeds, all 45 combinations, two investment levels and all three legal progression bands.
// Ordinary enemies omitted here: focused boss acceptance, not redundant normal matrix.
for(const race of Object.keys(B.races))for(const [path,p] of Object.entries(B.paths))for(const spec of p.specs)for(const lv of [50,100,150])for(const tier of [1,2]){const pet=tier===1?'wolf':path==='summoner'?'mistlynx':'fairy';const e=enemy(lv,true),seed=29107+i++;const old=fight(B,race,path,spec,lv,tier,pet,e,seed);const result=(race==='wild'?options:options.slice(0,1)).map(([id,M])=>[id,fight(M,race,path,spec,lv,tier,pet,e,seed)]);rows.push({race,path,spec,lv,tier,baseline:old,result});}
function stats(a,k){const v=a.map(x=>k==='base'?x.baseline:x.result.find(([id])=>id===k)[1]);const wins=v.filter(x=>x.win),t=wins.map(x=>x.time).sort((a,b)=>a-b);return {wins:wins.length,n:v.length,medianWin:t.length?t[Math.floor(t.length/2)]:null,meanEndHP:v.reduce((s,x)=>s+x.hp,0)/v.length};}
const summary={n:rows.length,races:Object.keys(B.races).map(race=>({race,baseline:stats(rows.filter(x=>x.race===race),'base'),W5:stats(rows.filter(x=>x.race===race),'W5')})),wild:options.map(([id])=>({id,...stats(rows.filter(x=>x.race==='wild'),id)})),classes:Object.keys(B.specs).map(spec=>({spec,baseline:stats(rows.filter(x=>x.spec===spec),'base'),W5:stats(rows.filter(x=>x.spec===spec),'W5')}))};
console.log(JSON.stringify(summary));fs.writeFileSync('dev3b-identity.json',JSON.stringify({summary,rows}));
