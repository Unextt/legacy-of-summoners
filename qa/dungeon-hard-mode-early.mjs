// Early enhanced dungeons, exact candidate bundle or in-memory knob injection only.
import fs from 'node:fs';
import {strict as assert} from 'node:assert';
const base='2d0246c0b79b0e9d878f8c7d3ede313e0565d8e2';
const ids=['crypt','ash','mistDungeon','ironDungeon','frostDungeon'];
const preset={
 crypt:{level:12,min:10,max:10,hp:1,attack:1},
 ash:{level:16,min:10,max:10,hp:1,attack:1},
 mistDungeon:{level:24,min:20,max:20,hp:1,attack:1},
 ironDungeon:{level:32,min:30,max:30,hp:1,attack:1},
 frostDungeon:{level:42,min:40,max:40,hp:1,attack:1},
};
const input=process.env.QA_HARD_KNOBS?JSON.parse(fs.readFileSync(process.env.QA_HARD_KNOBS,'utf8')):preset;
const slots=['weapon','armor','head','feet','ring','belt'];
const src=process.argv[2]||'summoners-v010c-demo.html';
const kernel=fs.readFileSync(src,'utf8').match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
const baseLocation="const policies=Object.freeze({...pilots,...regional});";
const mk=code=>new Function(code+'\nreturn Game')();
const expected=Object.fromEntries(ids.map(id=>[id,input[id]]));
const mode=process.env.QA_HARD_EXACT==='1'?'integrated exact':'provisional in-memory';
if(mode!=='integrated exact')assert(kernel.includes(baseLocation),'No in-memory injection anchor');
let code=mode==='integrated exact'?kernel:kernel.replace(baseLocation,
 'const EARLYQA='+JSON.stringify(expected)+';const policies=Object.freeze(Object.fromEntries(Object.entries({...pilots,...regional}).map(([id,p])=>[id,EARLYQA[id]?{...p,tiers:{...p.tiers,2:EARLYQA[id]}}:p])));');
if(mode!=='integrated exact'){
 code=code.replace("function roomStats(s,e){", "const qaHard = s => contract(s.run)?.tier === 2 && Object.hasOwn(EARLYQA,s.run.id);\n function roomStats(s,e){")
  .replace("s.fight.rootsLayers=barkLayers;", "s.fight.rootsLayers=qaHard(s)?5:barkLayers;")
  .replace("s.fight.maxHp*rageAt", "s.fight.maxHp*(qaHard(s)?50:rageAt)")
  .replace("end:f.elapsed+recoverTime", "end:f.elapsed+(qaHard(s)?2.25:recoverTime)")
  .replace("n*(1-barkCut/100)", "n*(1-(qaHard(s)?65:barkCut)/100)")
  .replace("1+rageBonus/100", "1+(qaHard(s)?60:rageBonus)/100")
  .replace("f.maxHp*recoverHp/100", "f.maxHp*(qaHard(s)?30:recoverHp)/100")
  .replace("f.telegraph=heavyTime", "f.telegraph=qaHard(s)?2:heavyTime")
  .replace("!bounded(f.rootsLayers,barkLayers)", "!bounded(f.rootsLayers,qaHard(s)?5:barkLayers)");
}
const G=mk(code), policyNotes={};
Date.now=()=>Date.parse('2026-12-18T12:06:00Z');
const rngOf=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
for(const id of ids){
 const d=G.dungeons[id],cfg=input[id],boss=G.enemies.find(e=>e.id===d.rooms.at(-1)),probe=G.fresh('tier gates');
 probe.lv=cfg.level;assert.equal(G.Roots.allowed(probe,2,id),false,id+' first-clear gate');
 probe.clears[id]=1;probe.lv--;assert.equal(G.Roots.allowed(probe,2,id),false,id+' level gate');
 probe.lv++;assert.equal(G.Roots.allowed(probe,2,id),true,id+' valid gate');
 assert(cfg.level===Math.min(boss.lv+2,150)&&cfg.min===cfg.max&&cfg.max<=boss.lv);
 assert(cfg.hp===1&&cfg.attack===1);
 if(mode==='integrated exact'){
  assert.equal(G.Roots.tierInfo(id,2).level,cfg.level);
  const a=G.Roots.mechanic(id,2);
  for(const [k,v] of Object.entries({barkLayers:5,barkCut:65,rageAt:50,rageBonus:60,recoverAt:55,recoverHp:30,recoverTime:2.25,heavyAt:55,heavyTime:2,heavyPower:2.05}))
    assert.equal(a[k],v,id+' '+k);
 }
 const detail=Object.fromEntries(slots.map(slot=>{
  const a=G.Roots.models(1,slot,id),b=G.Roots.models(2,slot,id);
  assert(a.length&&b.length&&b.every(model=>a.includes(model)&&!G.gear[model].fate&&!G.gear[model].dropOnly));
  assert.deepEqual(G.Roots.levels(2,slot,id),[Math.max(...G.Roots.levels(1,slot,id))]);
  return [slot,{normal:G.Roots.levels(1,slot,id),hard:G.Roots.levels(2,slot,id),nNormal:a.length,nHard:b.length}];
 }));
 policyNotes[id]={requirements:{clear:true,level:cfg.level,worldFlag:G.zones[d.zone].requires},
    bossLevel:boss.lv,band:[cfg.min,cfg.max],hp:cfg.hp,attack:cfg.attack,slots:detail,
    rare:G.fateCandidates(G.FateCatalog,'dungeon',boss.lv,'hero').map(x=>x.id),key:d.key??null};
}
function build(id,lv,path,kind,seed){
 const s=G.fresh('Early hard QA '+path+' '+seed,path==='mage'?'dawn':'shadow');
 s.lv=lv;s.jp=30000;s.gold=40000;s.potions=kind==='ready'?10:6;
 const z=G.dungeons[id].zone;
 s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=lv).map(e=>e.id);
 if(G.zones[z].requires&&!s.bosses.includes(G.zones[z].requires))s.bosses.push(G.zones[z].requires);
 s.clears[id]=1;s.zone=G.openZone(s,z)?z:Math.max(0,z-1);
 const maxGearLevel=lv, chosen=[];
 for(const slot of slots){
  const pool=Object.entries(G.gear).filter(([k,g])=>k!=='twig'&&g.slot===slot&&g.lv<=maxGearLevel&&!g.fate&&!g.dropOnly&&(kind==='ready'||!g.art32));
  const priceScore=g=>(g.atk||0)*2+(g.def||0)+(g.hp||0)*.05;
  pool.sort(([,a],[,b])=>b.lv-a.lv||priceScore(b)-priceScore(a));
  const [model,item]=pool[0], k=G.grantGear(s,model);
  assert(k&&G.equip(s,k),slot);
  s.items[k].plus=kind==='ready'?(lv<=16?3:lv<28?4:5):2;
  if(kind==='ready'){s.items[k].rarity=2;G.Loot32.seedItem(s.items[k],item,6543+chosen.length);}
  chosen.push({model,lv:item.lv,plus:s.items[k].plus});
 }
 if(lv>=G.pathLevel(s)){s.jlv=G.pathJob(s);assert(G.changePath(s,path));s.jlv=Math.max(1,Math.floor(lv*.72));}
 for(const k of ['bolt','drain','curse','ward','stun',path==='mage'?'arcane':'cleave'])for(let i=0;i<4;i++){if(G.skillCanTrain(s,k))G.learn(s,k);}
 const pet=G.grantPet(s,'wolf');
 assert(pet&&G.assignPet(s,pet,'active'));
 Object.assign(s.pets[pet],{lv:Math.max(1,lv-(kind==='ready'?2:5)),stage:1,plus:kind==='ready'?2:0});
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 return {s,chosen};
}
function rotation(s,rng,path){
 const f=s.fight;if(!f)return;
 if(s.hp<G.maxHp(s)*.58)G.potion(s);
 const hit=path==='mage'?'arcane':'cleave';
 if(f.telegraph>0)G.cast(s,'stun',rng)||G.cast(s,'ward',rng)||G.cast(s,'curse',rng);
 else if(f.dungeonRecovery?.phase==='casting')G.cast(s,hit,rng)||G.cast(s,'bolt',rng)||G.cast(s,'drain',rng);
 else if(f.rootsLayers>0)G.cast(s,'curse',rng);
 else if(s.hp<G.maxHp(s)*.64)G.cast(s,'drain',rng)||G.cast(s,'ward',rng)||G.cast(s,'curse',rng)||G.cast(s,hit,rng)||G.cast(s,'bolt',rng);
 else G.cast(s,hit,rng)||G.cast(s,'bolt',rng);
}
function trial(id,lv,tier,seed,path,kind){
 const {s,chosen}=build(id,lv,path,kind,seed);
 const old=s.gold, rng=Math.random=rngOf(seed);
 assert(G.Roots.select(s,'tier',tier,id)&&G.Roots.select(s,'slot','ring',id)&&G.enterDungeon(s,id));
 const out={id,lv,tier,seed,path,kind,chosen,rooms:0,seconds:0,roomStats:[],roomSeconds:[]};
 for(let i=0;i<3;i++){
  assert(G.nextRoom(s),id+' start');
  const initial=s.kills;
  const e=G.enemies.find(e=>e.id===s.fight.id);
  assert.equal(s.fight.maxHp,e.hp,id+' normal HP and boss unchanged');
  assert.equal(G.Roots.attackFactor(s,false),1,id+' base ATK unchanged');
  if(i===2)assert.equal(G.Roots.modifier(s),null,id+' no boss modifier');
  out.roomStats.push({id:e.id,hp:s.fight.maxHp,attackFactor:G.Roots.attackFactor(s,false)});
  if(i===2){const loaded=G.load(JSON.stringify(s));assert(loaded?.fight?.maxHp===s.fight.maxHp&&G.Roots.contract(loaded.run)?.tier===tier,id+' in-fight round-trip');}
  const before=out.seconds;
  for(let t=0;s.fight&&t<300;t+=.25){
   if(t%.5===0)rotation(s,rng,path);
   if(s.fight)G.tick(s,rng,.25);
   out.seconds+=.25;
  }
  out.roomSeconds.push(out.seconds-before);
  if(s.kills===initial||s.fight){out.stop=s.fight?'timeout':'defeat';break;}
  out.rooms++;
 }
 const item=G.rewardReport(s)?.last?.items?.find(i=>i.roots)?.id;
 if(out.rooms===3)assert(item&&G.Roots.models(tier,'ring',id).includes(item),id+' legal ring');
 return {...out,ring:item??null,gold:s.gold-old,xp:s.rewardMeta.values.xp,
   pots:Math.max(0,(kind==='ready'?10:6)-s.potions)};
}
const med=xs=>xs.toSorted((a,b)=>a-b)[Math.floor(xs.length/2)]??null;
const summarize=(rows)=>{const wins=rows.filter(x=>x.rooms===3);return {wins:wins.length,n:rows.length,
 seconds:med(wins.map(x=>x.seconds)),ordinaryRoomSeconds:med(rows.map(x=>x.roomSeconds[0]+(x.roomSeconds[1]||0))),pots:med(wins.map(x=>x.pots)),goldPerMinute:med(wins.map(x=>Math.round(x.gold*60/x.seconds))),
 xpPerMinute:med(wins.map(x=>Math.round(x.xp*60/x.seconds))),failures:rows.filter(x=>x.rooms!==3).map(x=>[x.path,x.rooms+1,x.stop])};};
const evidence={base,mode,source:src,provisionalModKnobs:mode==='integrated exact'?null:{barkLayers:5,barkCut:65,rageAt:50,rageBonus:60,recoverTime:2.25,recoverHp:30,heavyTime:2},notes:'Synthetics after first clear; 2 roles × 3 seeds, ordinary shop/hunt items +2 or rare +3/4/5, plain gray wolf, no FATE or min-max, six or ten potions. Measured fight time excludes pauses. No game source edits.',policyNotes,scenarios:[]};
for(const id of ids)for(const kind of ['ordinary','ready']){
 const lv=input[id].level, trials=[];
 for(const path of ['warrior','mage'])for(const seed of [3,11,19]){
  const normal=trial(id,lv,1,seed,path,kind),hard=trial(id,lv,2,seed,path,kind);
  trials.push({normal,hard});
 }
 const n=summarize(trials.map(x=>x.normal)),h=summarize(trials.map(x=>x.hard));
 evidence.scenarios.push({id,lv,kind,normal:n,hard:h,trials});
 console.log(id,lv,kind,JSON.stringify({normal:n,hard:h}));
}
fs.writeFileSync(process.env.QA_EARLY_REPORT||'hard-early-report.json',JSON.stringify(evidence,null,2)+'\n');
