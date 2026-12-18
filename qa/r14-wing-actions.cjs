'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const K=['brace','rush','storm','dawn','hunt','mend','hex','bond'];
const same=(x,y)=>assert(Math.abs(x-y)<1e-7,x+' != '+y);

async function run(){
 const G=process.argv.includes('--source')?(await import('../src/core/game.mjs')).Game:loadEngine(fs.readFileSync(GAME));
 const ready=(form,tier)=>{
  const path=form===1||form===4?'warrior':form===7?'summoner':'mage';
  const lv=tier===2?35:150,enemy=tier===2?'ironking':'eternalking',s=G.fresh('Wing action fixture','shadow');
  Object.assign(s,{lv,path,jlv:15,jp:25000,petMode:'manual'});
  s.bosses=G.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
  for(const k of ['ward','bolt','stun','drain','curse',...(path==='warrior'?['cleave']:path==='summoner'?['bond']:[])])assert(G.learn(s,k),k);
  if(form===7){const id=G.grantPet(s,'wolf');assert(id&&G.assignPet(s,id,'active'));}
  const model='w'+tier+'-'+form,id='x'+s.echo.seq++;
  s.echo.items[id]={model,effects:[],locked:false,stored:false};
  assert(G.Echo.equip(s,id));s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  const loaded=G.load(JSON.stringify(s));assert(loaded&&loaded.echo.worn.wing===id&&loaded.echo.items[id].model===model);
  assert(G.start(loaded,enemy),enemy);G.vfxObserve(loaded);
  Object.assign(loaded.fight,{heroNext:20,enemyNext:20,bossNext:20,petNext:20});
  return loaded;
 };
 const cast=(s,k,rng=()=>.51)=>{
  assert(G.cast(s,k,rng),k);
  while(s.fight?.casting)G.tick(s,rng,.25);
 };
 const observe=(form,s,valid)=>{
  const f=s.fight;
  switch(form){
   case 0:
    if(valid)f.telegraph=5;
    cast(s,'ward');return f.shield;
   case 1:
    if(valid)cast(s,'cleave');else cast(s,'bolt');
    return f.heroNext;
   case 2:
    if(valid)f.telegraph=5;
    s.mp=G.maxMp(s)*.5;cast(s,'stun');return s.mp;
   case 3:
    f.enemyNext=.25;G.tick(s,valid?()=>0:()=>.99,.25);return f.shield;
   case 4:{
    if(valid){f.effects.bleed=8;f.bleedNext=1;}
    cast(s,'cleave',()=>0);
    const v=G.vfxDrain(s).find(x=>x.type==='hit'&&x.target==='enemy'&&x.skillId==='cleave');assert(v&&v.crit);
    return v.amount-v.rolled;
   }
   case 5:
    s.hp=G.maxHp(s)*(valid?.25:.75);
    cast(s,'drain');return s.hp;
   case 6:
    cast(s,valid?'curse':'bolt');return f.enemyNext;
   case 7:
    cast(s,valid?'bond':'bolt');return f.petNext;
  }
 };
 const report=[];
 for(const tier of [2,5])for(let i=0;i<8;i++){
  const live=ready(i,tier),held=ready(i,tier),blocked=ready(i,tier),a=G.Echo.wingTechnique(live);
  assert.equal(a.kind,K[i]);assert.equal(a.cooldown,18);
  assert.equal(G.Echo.wingTechnique({...live,lv:G.Echo.unlock[tier]-1}),null);
  held.fight.wingReady=100;
  const got=observe(i,live,true),prev=observe(i,held,true);
  observe(i,blocked,false);assert.equal(blocked.fight.wingReady,undefined,K[i]+' wrong condition did not pay');
  assert.equal(live.fight.wingReady,live.fight.elapsed+18,K[i]+' starts cooldown');
  assert.equal(held.fight.wingReady,100,K[i]+' locked out till timer');
  const actual=[1,7].includes(i)?prev-got:got-prev;
  if(i===4)assert(actual>0);
  else if([1,6,7].includes(i))same(actual,a.value);
  else same(actual,Math.ceil((i===2?G.maxMp(live):G.maxHp(live))*a.value/100));
  if(i===6)same(live.fight.bossNext,held.fight.bossNext);
  if(i===0)assert(live.fight.telegraph>0,'Guardian wing does not interrupt');
  if(i===2)assert.equal(live.fight.telegraph,0,'only real interrupts restore mana');
  // The per-fight timer suppresses direct retries even with the same trigger.
  assert.equal(G.Echo.wingAct(live,'dodge'),0);
  report.push({tier,kind:a.kind,value:a.value,actual:Number(actual.toFixed(2))});
 }
 for(const i of [0,2,3,5,6]){
  const t=ready(i,2);observe(i,t,true);
  t.fight.elapsed=19;Object.assign(t.fight,{heroNext:20,enemyNext:20,bossNext:20,telegraph:0,shield:0,cd:Object.fromEntries(Object.keys(t.fight.cd).map(k=>[k,0]))});
  Object.assign(t.fight.effects,{weak:0,stun:0,ward:0});t.hp=G.maxHp(t);
  observe(i,t,true);assert(t.fight.wingReady>=37,K[i]+' works after timer');
 }
 console.log('PASS 8 wing actions × 2 tiers including triggered, wrong condition, cooldown and reactivation',JSON.stringify(report));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
