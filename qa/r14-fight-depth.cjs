'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {get,loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const pilot='2a07a6cc86b9f3c8d79df29e67afece465e21f83';
const before=get(pilot), after=fs.readFileSync(GAME);
const opts=process.argv.slice(2), baselineOnly=opts.includes('--baseline');
if(!baselineOnly)assert(!before.equals(after),'Build the candidate before comparing it to the pilot');
const old=loadEngine(before);
const current=baselineOnly?null:loadEngine(after);
const mainSkills={chaos:'calamity',oracle:'renewal',pyro:'sig_pyro',frostseer:'sig_frostseer',bloodsage:'sig_bloodsage',guardian:'bastion',ravager:'frenzy',assassin:'sig_assassin',templar:'sig_templar',ranger:'sig_ranger',beast:'huntcall',spirit:'spiritward',dragonmaster:'sig_dragonmaster',wardenpet:'sig_wardenpet',soulbinder:'sig_soulbinder'};
const pathSkills={mage:'arcane',warrior:'cleave',summoner:'bond'};
const read=(g,s)=>g.load(JSON.stringify(s));
const round=n=>Number(n.toFixed(2));
const roll=seed=>{let state=seed>>>0;return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);};

function setup(path,spec,lv=65,prepared=true){
 const s=old.fresh('R1.4 synthetic','shadow');
 Object.assign(s,{path,spec,lv,jlv:lv<80?15:50,jp:50000,potions:prepared?2:0});
 s.bosses=old.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
 // Same store equipment, investment, cards and trained ranks in both engines.
 const set=lv<80?(prepared?'obsidian':'ember'):'ancient';
 for(const slot of [path==='mage'?'staff':'blade','armor','head','feet','ring','belt']){
  const id=old.grantGear(s,set+'_'+slot);
  assert(id, set+'_'+slot);assert(old.equip(s,id), id);
  s.items[id].plus=prepared?(lv<80?5:10):0;
 }
 if(path==='summoner'){
  const id=old.grantPet(s,'wolf');
  Object.assign(s.pets[id],{stage:2,lv:lv-5});
  assert(old.assignPet(s,id,'active'));
 }
 for(const k of ['ward','stun','curse','drain','bolt',pathSkills[path],mainSkills[spec]]){
  assert(old.canLearn(s,k),k);
  // Racial and early path skills are not assumed maxed on every build.
  while(s.skill[k]<(k===mainSkills[spec]?3:2))assert(old.learn(s,k),k);
 }
 for(let i=1;i<=3;i++){
  const k='legend_'+spec+'_'+i;
  if(old.canLearn(s,k)){
   while(old.skillCanTrain(s,k))assert(old.learn(s,k));
   assert(s.skill[k]>0,k);
  }
 }
 if(prepared)assert(old.Talent.train(s,'tal_'+spec+'_1'),spec);
 s.hp=old.maxHp(s);s.mp=old.maxMp(s);
 const saved=read(old,s);assert(saved,spec+' legacy load');return saved;
}
function combat(g,save,encounter,seed,style='full'){
 const s=read(g,save);assert(s,save.spec+' candidate load');
 for(const field of ['skill','skillCards','items','pets','legendTalents','bosses'])assert.equal(JSON.stringify(s[field]),JSON.stringify(save[field]),save.spec+' changed '+field);
 const enemy=g.enemies.find(e=>e.id===encounter.id);
 if(encounter.elite){s.encounterMeta.pending={kind:'elite',enemy:encounter.id};assert(g.encounterAccept(s));assert(s.fight.elite);}
 else assert(g.start(s,encounter.id),encounter.id);
 const rng=seed===0?()=>.5:roll(seed);
 const H=g.maxHp(s),M=g.maxMp(s),targetHp=s.fight.maxHp,counters={},minimum=[s.hp,s.mp],opening=[s.hp,s.mp];
 const cast=k=>{if(!g.cast(s,k,rng))return false;counters[k]=(counters[k]||0)+1;return true;};
 const h=()=>s.hp/H;
 for(let ticks=0;s.fight&&ticks<240*4;ticks++){
  if(s.fight.telegraph>0)cast('stun');
  if(h()<.3&&s.potions)g.potion(s);
  if(h()<.66){cast(save.spec==='oracle'?'renewal':'drain');cast('ward');}
  if(s.fight&&enemy.boss&&s.fight.telegraph>0)cast('ward');
  if(s.fight)cast('curse');
  const spec=s.spec,sig=mainSkills[spec],legend=i=>'legend_'+spec+'_'+i;
  if(s.fight&&spec==='pyro'){
   // Deliberately keep burn over detonating it. Test the identical rotation minus Meteor.
   cast(legend(3));
   if(s.fight)cast(legend(1));
   if(s.fight&&style!=='noMeteor')cast(sig);
  }else if(s.fight){
   for(const k of [sig,legend(3),legend(2),legend(1)])if(s.fight){
    if(['renewal','spiritward','sig_wardenpet'].includes(k)&&h()>.80)continue;
    cast(k);
   }
  }
  if(s.fight&&(s.mp/M>.30||!enemy.boss))cast(pathSkills[s.path]);
  if(s.fight&&s.mp/M>.44)cast('bolt');
  if(s.fight)g.tick(s,rng,.25);
  minimum[0]=Math.min(minimum[0],s.hp);minimum[1]=Math.min(minimum[1],s.mp);
 }
 const report=g.battleReport(s);
 const r=report.last??report.current;
 assert(r&&Number.isFinite(r.total)&&r.total>0&&r.seconds>0&&r.dot>=0&&r.dot<=r.total,JSON.stringify({seed,encounter,spec:save.spec,r}));
 return {mode:encounter.elite?'elite':enemy.boss?'boss':'mob',enemy:enemy.id,seed,level:save.lv,job:save.jlv,spec:save.spec,style,targetHp,heroHp:H,heroMp:M,opening:opening.map(round),result:r.result||'timeout',seconds:r.seconds,damage:r.total,dps:round(r.dps),dot:r.dot,dotPct:round(r.dot/r.total*100),pet:r.pet+r.pet2,healed:round(r.healed),absorbed:round(r.absorbed),lastMp:round(s.mp),minHp:round(minimum[0]),minMp:round(minimum[1]),potionsUsed:save.potions-s.potions,casts:counters};
}
const pairs=[];
const games=baselineOnly?{pilot:old}:{pilot:old,candidate:current};
const compare=(s,e,seed,style='full')=>{pairs.push(Object.fromEntries(Object.entries(games).map(([v,g])=>[v,combat(g,s,e,seed,style)])));};
let coverage=0;
for(const [path,p] of Object.entries(old.paths))for(const spec of p.specs){
 const late=setup(path,spec,120,true);
 for(const g of Object.values(games)){
  const s=read(g,late);assert(s);
  const known=Object.keys(g.skills).filter(k=>g.skills[k].legend&&g.canLearn(s,k));
  assert.deepEqual(known,[1,2,3].map(i=>'legend_'+spec+'_'+i));
  assert(known.every(k=>s.skill[k]===late.skill[k]&&g.skillPreview(s,k)?.rows.length));
 }
 coverage++;
 for(const e of [{id:'sunknight'},{id:'sunknight',elite:true},{id:'frostking'},{id:'sunking'}])compare(setup(path,spec),e,420);
 for(const e of [{id:'celestialguard',elite:true},{id:'celestialking'}])compare(late,e,5737);
}
for(const seed of [0,521,5697])for(const style of ['full','noMeteor'])for(const e of [{id:'sunknight'},{id:'sunknight',elite:true},{id:'frostking'},{id:'sunking'}])compare(setup('mage','pyro'),e,seed,style);
for(const seed of [0,521,5697])compare(setup('mage','pyro',65,false),{id:'sunking'},seed);
const noPrepMob=pairs.length;
for(const [path,p] of Object.entries(old.paths))for(const spec of p.specs)compare(setup(path,spec,66,false),{id:'glassguard'},921);
assert.equal(coverage,15);
if(opts.includes('--json'))console.log(JSON.stringify({base:pilot,specs:coverage,pairs}));
else{
 const resultCount=(engine,arr)=>arr.reduce((o,p)=>(o[p[engine].result]=(o[p[engine].result]||0)+1,o),{});
 for(const v of Object.keys(games)){
  for(const kind of ['mob','elite','boss'])console.log(v,kind,resultCount(v,pairs.slice(0,90).filter(x=>x[v].mode===kind)));
  console.log(v,'unprepared at-level mobs',resultCount(v,pairs.slice(noPrepMob)));
  console.table(pairs.slice(90,noPrepMob).filter(x=>x[v].seed===0||x[v].enemy==='frostking').map(p=>{const {enemy,mode,seed,style,result,seconds,damage,dot,dotPct,minMp,healed,potionsUsed}=p[v];return {enemy,mode,seed,style,result,seconds,damage,dot,dotPct,minMp,healed,potionsUsed};}));
 }
 console.log('PASS '+coverage+' spec menus and '+pairs.length+' comparable setups');
}
