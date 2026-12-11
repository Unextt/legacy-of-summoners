'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {loadEngine,get,GAME,T}=require('./merge-pwa-fixture.cjs');
const {hero,seed}=require('./r14-core.cjs');
const base='c28ff4396957d286f942b9f5f633ad8824405037';
const A=loadEngine(get(base)),G=loadEngine(fs.readFileSync(GAME));
const races=Object.keys(A.races);
const builds=Object.entries(A.paths).flatMap(([path,p])=>p.specs.map(spec=>[path,spec]));
const profiles=[];
const rnd=n=>Math.round(n*100)/100;
function fight(Game,s,e,role,random,manual){
 let consumed=0,dropped=0,ticks=0;
 const before={kills:s.kills,gold:s.gold,jp:s.jp,xp:s.xp,lv:s.lv};
 s.zone=e.zone;
 if(role==='elite'){
  s.encounterMeta.pending={kind:'elite',enemy:e.id};assert(Game.encounterAccept(s));
 }else if(role==='dungeon'){
  const [id,d]=Object.entries(Game.dungeons).find(([,x])=>x.rooms.includes(e.id));
  s.run={id,room:d.rooms.indexOf(e.id)};assert(Game.nextRoom(s));
 }else assert(Game.start(s,e.id));
 const skills=Object.keys(Game.skills).filter(k=>s.skill[k]&&Game.canLearn(s,k));
 if(!manual){s.combatAuto.enabled=true;s.combatAuto.skills=skills;}
 while(s.fight&&ticks<240){
  if(s.hp<Game.maxHp(s)*.42&&Game.potion(s))consumed++;
  if(manual&&ticks%2===0)for(const id of skills)if(Game.cast(s,id,random))break;
  const stock=s.potions;
  Game.tick(s,random,.5);
  dropped+=Math.max(0,s.potions-stock);
  ticks++;
 }
 return {win:s.kills-before.kills,sec:ticks/2,consumed,dropped,gold:s.gold-before.gold,jp:s.jp-before.jp,xp:s.lv===before.lv?s.xp-before.xp:null};
}
for(const [i,z] of A.zones.entries()){
 const field=A.enemies.filter(e=>e.zone===i&&!e.dungeonOnly);
 const normal=field.find(e=>!e.boss);
 const elite=field.filter(e=>!e.boss).at(-1);
 const dungeon=A.enemies.find(e=>e.zone===i&&e.dungeonOnly&&e.boss);
 const boss=field.find(e=>e.boss);
 for(const [j,build] of builds.entries()){
  const race=races[(i+j)%races.length],random=i*190003+j*5209+93;
  const roleEnemy={ordinary:normal,elite,boss,dungeon};
  for(const [role,e] of Object.entries(roleEnemy)){
   const lv=Math.min(150,Math.max(z.lv,e.lv));
   const manual=(i+j)%2===0;
   const a=hero(A,lv,build,race),b=hero(G,lv,build,race);
   if(role==='ordinary')for(const s of [a,b])s.farm.stopNoPotions=false;
   const legacy=fight(A,a,e,role,seed(random),manual);
   const candidate=fight(G,b,e,role,seed(random),manual);
   profiles.push({region:i,lv,build,race,role,mode:manual?'manual':'autoSkills',legacy,candidate});
  }
 }
}
const byRole={};
for(const role of ['ordinary','elite','boss','dungeon']){
 const rows=profiles.filter(x=>x.role===role),sum=(which,key)=>rows.reduce((n,x)=>n+(x[which][key]||0),0);
 const total=Object.fromEntries(['legacy','candidate'].map(k=>{
  const sec=sum(k,'sec'),win=sum(k,'win'),consumed=sum(k,'consumed'),drop=sum(k,'dropped');
  return [k,{battles:rows.length,wins:win,winPct:rnd(100*win/rows.length),meanSeconds:rnd(sec/rows.length),goldHour:rnd(3600*sum(k,'gold')/sec),jpHour:rnd(3600*sum(k,'jp')/sec),dropHour:rnd(3600*drop/sec),potionsHour:rnd(3600*consumed/sec),potionsNetHour:rnd(3600*(drop-consumed)/sec)}];
 }));
 const time=sum('legacy','sec'),wins=sum('legacy','win'),use=sum('legacy','consumed');
 total.estimatedDropsPerHour=[.24,.192,.156,.12,.084].map(rate=>({rate,drop:rnd(3600*wins*rate/time),net:rnd(3600*(wins*rate-use)/time)}));
 byRole[role]=total;
}
const offline=[];
for(const [j,build] of builds.entries())for(const i of [0,6,13]){
 const e=A.enemies.find(e=>e.zone===i&&!e.boss&&!e.dungeonOnly),lv=Math.min(150,Math.max(e.lv,A.zones[i].lv));
 const race=races[j%races.length];
 const result=(Game)=>{
  const s=hero(Game,lv,build,race);
  s.potions=12;s.farm.stopHp=10;s.farm.stopFull=false;s.farm.stopNoPotions=false;s.farm.stopRare=false;
  s.farm.skills=Object.keys(Game.skills).filter(k=>s.skill[k]&&Game.canLearn(s,k));
  assert(Game.startOfflineHunt(s,e.id).ok);assert(Game.checkpoint(s,T));
  const result=Game.settleOffline(s,T+240000,seed(j*89+i+2600));
  return {kills:result.kills,seconds:result.simulated,potionsNet:result.potions,gold:result.gold,jp:result.jp,xp:result.xp,reason:result.reason};
 };
 offline.push({build,i,lv,legacy:result(A),candidate:result(G)});
}
const report={base,mode:'Paired deterministic encounters with equal builds, initial 12 potions and skill rotation. No title equipped. Offline sessions of up to 240 seconds.',selectedPotionChance:G.CITY_POTION_DROP,pairs:profiles.length,byRole,offline,profiles};
fs.mkdirSync('qa-output/v016',{recursive:true});fs.writeFileSync('qa-output/v016/balance.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({pairs:profiles.length,offline:offline.length,selected:G.CITY_POTION_DROP,byRole},null,2));
