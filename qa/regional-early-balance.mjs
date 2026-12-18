// Paired seeded encounters on actual baseline and candidate packed Game engines.
import fs from 'node:fs';
import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
const BASE='491eae1a77915e81e94e703a1d840d4e68e9be84';
const data=p=>{const bytes=fs.readFileSync(p);const source=bytes.toString().match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];return {engine:new Function(source+'\nreturn Game')(),sha:createHash('sha256').update(bytes).digest('hex')};};
const before=data(process.argv[2]),after=data(process.argv[3]||'summoners-v010c-demo.html'),W=before.engine,C=after.engine;
const ids=['ash','mistDungeon','ironDungeon','starDungeon','sunlandDungeon'];
assert(ids.every(id=>!W.Roots.supports(id)&&C.Roots.supports(id)));
const S=['weapon','armor','head','feet','ring','belt'];
const seeds=[3,11,19,29,43,61];
const prepared=process.env.QA_PREPARED==='1';
Date.now=()=>Date.parse('2026-12-18T12:06:00Z');
const rngOf=n=>()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
function build(G,id,lv){
 const s=G.fresh('Regional paired trial','shadow',{starterWolf:true});
 const z=G.dungeons[id].zone;
 s.lv=lv;s.jp=30000;s.gold=40000;s.potions=prepared?12:6;
 s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=lv).map(e=>e.id);
 if(G.zones[z].requires&&!s.bosses.includes(G.zones[z].requires))s.bosses.push(G.zones[z].requires);
 assert(G.dungeonOpen(s,id), id);
 s.zone=G.openZone(s,z)?z:Math.max(0,z-1);
 let budget=lv;
 const equips=[];
 for(const slot of S){
  const pool=Object.entries(G.gear).filter(([k,g])=>k!=='twig'&&g.slot===slot&&g.lv<=budget&&!g.fate&&!g.dropOnly&&(prepared||!g.art32));
  pool.sort(([,a],[,b])=>b.lv-a.lv||((b.atk||0)*2+(b.def||0)+(b.hp||0)*.05)-((a.atk||0)*2+(a.def||0)+(a.hp||0)*.05));
  const k=G.grantGear(s,pool[0][0]);assert(k&&G.equip(s,k),slot);
  s.items[k].plus=prepared?(lv<16?4:lv<40?5:7):2;
  if(prepared){s.items[k].rarity=2;G.Loot32.seedItem(s.items[k],pool[0][1],4864+equips.length);}
  equips.push(pool[0][0]);
 }
 if(lv>=G.pathLevel(s)){
  s.jlv=G.pathJob(s);assert(G.changePath(s,'warrior'));
  s.jlv=Math.max(1,Math.min(G.specJob(s),Math.floor(lv*.8)));
  if(lv>=G.specLevel(s)&&s.jlv>=G.specJob(s)){assert(G.specialize(s,'guardian'));s.jlv=Math.max(1,Math.floor(lv*.4));}
 }
 for(const k of ['bolt','drain','curse','ward','stun','cleave','bastion','onslaught'])for(let i=0;i<(prepared?5:3);i++){if(G.skillCanTrain(s,k))G.learn(s,k);}
 const pet=G.grantPet(s,'wolf');
 assert(pet&&G.assignPet(s,pet,'active'));
 Object.assign(s.pets[pet],{lv:Math.max(1,lv-(prepared?0:5)),stage:lv>=61&&prepared?2:1,plus:prepared?3:0});
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 return {s,equips};
}
function active(G,s,rng){
 const f=s.fight;if(!f)return;
 if(s.hp<G.maxHp(s)*.58)G.potion(s);
 if(f.telegraph>0)G.cast(s,'stun',rng)||G.cast(s,'ward',rng)||G.cast(s,'curse',rng);
 else if(f.dungeonRecovery?.phase==='casting')G.cast(s,'cleave',rng)||G.cast(s,'bolt',rng)||G.cast(s,'drain',rng);
 else if(f.rootsLayers>0)G.cast(s,'curse',rng);
 else if(s.hp<G.maxHp(s)*.64)G.cast(s,'drain',rng)||G.cast(s,'ward',rng)||G.cast(s,'curse',rng)||G.cast(s,'cleave',rng)||G.cast(s,'bolt',rng);
 else G.cast(s,'cleave',rng)||G.cast(s,'onslaught',rng)||G.cast(s,'bolt',rng);
}
function trial(G,id,lv,seed,kind='run'){
 const {s,equips}=build(G,id,lv); const rng=Math.random=rngOf(seed),n=s.zone,old=s.gold;
 const enemy=G.enemies.filter(e=>e.zone===n&&!e.boss&&!e.dungeonOnly).sort((a,b)=>Math.abs(a.lv-lv)-Math.abs(b.lv-lv)).at(0);
 if(kind==='run'){if(G.Roots.supports(id))assert(G.Roots.select(s,'slot','ring',id));assert(G.enterDungeon(s,id));}
 const res={seconds:0,rooms:0,kills:0,equips};
 for(let i=0;i<(kind==='run'?3:1);i++){
  assert(kind==='run'?G.nextRoom(s):G.start(s,enemy.id),id+' start');
  const before=s.kills;
  for(let t=0;s.fight&&t<300;t+=.25){
   if(t%.5===0)active(G,s,rng);
   if(s.fight)G.tick(s,rng,.25);
   res.seconds+=.25;
  }
  if(s.kills===before||s.fight){res.terminal=s.fight?'timeout':'defeat';break;}
  res.rooms++;res.kills++;
  const last=G.rewardReport(s)?.last;
  if(i===2&&kind==='run')res.item=last?.items?.find(i=>i.roots)?.id??null;
 }
 res.gold=s.gold-old;res.xp=s.rewardMeta.values.xp;
 res.potions=Math.max(0,(prepared?12:6)-s.potions);res.enemy=kind==='hunt'?enemy.id:null;
 if(kind==='run'&&res.rooms===3&&G.Roots.supports(id))assert(res.item&&G.Roots.models(1,'ring',id).includes(res.item),id+' valid ring in each winning trial');
 return res;
}
const keep=xs=>xs.toSorted((a,b)=>a-b)[Math.floor(xs.length/2)]??null;
const sum=(cases,n)=>{const wins=cases.filter(x=>x.rooms===n);return {
 n:cases.length,wins:wins.length,failRooms:cases.filter(x=>x.rooms!==n).map(x=>[x.rooms+1,x.terminal]),
 medianFightSeconds:keep(wins.map(x=>x.seconds)),medianPotionUse:keep(wins.map(x=>x.potions)),
 medianBattleGoldPerMinute:keep(wins.map(x=>Math.round(x.gold*60/x.seconds))),
 medianBattleXpPerMinute:keep(wins.map(x=>Math.round(x.xp*60/x.seconds))),anyTargeted:wins.some(x=>x.item),
 hunt:wins[0]?.enemy??null
}};
const result={base:BASE,oldSha:before.sha,newSha:after.sha,purpose:prepared?'prepared probe: ordinary level-limited hunting/vendor gear, rare, +4/+5/+7 at level, wolf at hero level +3, twelve potions; not automatically available at the entry gate':'ordinary best vendor stuff available at current level, +2, wolf level hero−5, six potions, basic skills and normal class gates, pre-existing required world-boss clear; virtual clock, no optimized endgame build; loops exclude menus, travel, lobby, between fight downtime',scenarios:[]};
for(const id of ids)for(const lv of [...new Set([W.dungeons[id].entryLv,W.dungeons[id].lv])]){
 const baseline=sum(seeds.map(seed=>trial(W,id,lv,seed)),3);
 const planned=sum(seeds.map(seed=>trial(C,id,lv,seed)),3);
 const hunt=sum(seeds.map(seed=>trial(W,id,lv,seed,'hunt')),1);
 assert(planned.wins===0||planned.anyTargeted);
 const r={id,lv,baseline,planned,hunt};result.scenarios.push(r);
}
console.log(JSON.stringify(result,null,2));
