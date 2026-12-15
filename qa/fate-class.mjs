import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {Game as G} from '../src/core/game.mjs';
import {createJournal} from '../src/save/journal.mjs';
const engine=c=>new Function(c.slice(c.indexOf("/* Legacy of Summoners"),c.indexOf("if(typeof module!=='undefined')module.exports=Game;"))+"\nreturn Game")();
const A=engine(execFileSync('git',['show','c50032335e976a5f53d00c46591b4504b264be9a:summoners-v010c-demo.html'],{encoding:'utf8',maxBuffer:10*1024*1024}));
const J=createJournal(G,'qa',()=>({}));const T=1797270000000,copy=x=>JSON.parse(JSON.stringify(x)),seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
function classTests(G,A,J,ok){
 function hero(g,path,spec,lv=150,fate=false){
  const s=g.fresh('Fate class QA','shadow');s.lv=lv;s.path=path;s.spec=spec;s.jlv=50;s.jp=300000;s.gold=100000;
  s.bosses=g.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=lv).map(e=>e.id);
  for(const slot of ['weapon','armor','head','feet','ring','belt']){
   const list=Object.entries(g.gear).filter(([id,a])=>a.slot===slot&&a.lv<=lv&&!a.dropOnly).sort((a,b)=>b[1].lv-a[1].lv);
   if(list.length){const id=g.grantGear(s,list[0][0],()=>.75);ok(g.equip(s,id),'equip');s.items[id].plus=3}
  }
  const id=g.grantPet(s,'wolf');s.pets[id].lv=lv;s.pets[id].stage=3;ok(g.assignPet(s,id,'active'),'pet');
  if(g.Echo.dualAllowed(s)){const b=g.grantPet(s,'fairy');s.pets[b].lv=lv;s.pets[b].stage=3;ok(g.Echo.setSecond(s,b),'dual');}
  for(const [k,a] of Object.entries(g.skills))if(g.canLearn(s,k))s.skill[k]=g.skillRankCap(s,a);
  while(g.PM.train(s,'legend_'+spec)){}for(const d of g.Talent.bySpec[spec])while(g.Talent.train(s,d.id)){}
  if(fate){const ids=[path==='summoner'?'fate_hero_weapon_08':spec==='pyro'?'fate_hero_weapon_02':spec==='frostseer'?'fate_hero_weapon_03':'fate_hero_weapon_07','fate_hero_armor_05','fate_hero_ring_08','fate_hero_belt_12'];for(const id of ids){const g0=g.gear[id],k=g.grantGear(s,id,()=>.75,true,{lv:g0.lv,boss:true});ok(k&&g.equip(s,k),'unique '+id);s.items[k].plus=3}}
  s.hp=g.maxHp(s);s.mp=g.maxMp(s);s.potions=30;g.checkpoint(s,T);return g.load(JSON.stringify(s));
 }
 const rows=[];
 for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
  const old=hero(A,path,spec),legacy=G.load(JSON.stringify(old)),unique=hero(G,path,spec,150,true);ok(!!legacy&&!!unique,spec+' load');
  const a=A.WorldArena.offers(old),b=G.WorldArena.offers(legacy);ok(JSON.stringify(a)===JSON.stringify(b),spec+' legacy offers');
  let arena=[];
  for(let i=0;i<3;i++){const tactic=['balanced','aggressive','guard'][i],id=a.choices[i].id,x=A.WorldArena.play(old,id,tactic,T,1),y=G.WorldArena.play(legacy,id,tactic,T,1);ok(!!x&&!!y,spec+' legacy duel');ok(JSON.stringify(x)===JSON.stringify(y),spec+' legacy arena replay');
   const op=G.WorldArena.offers(unique).choices[i],before=JSON.stringify(unique),z=G.WorldArena.play(unique,op.id,tactic,T,1);ok(!!z,spec+' unique duel');ok(JSON.stringify(unique)===before,spec+' mutation');ok(!!G.WorldArena.restore(z.arena,unique.livingWorld),spec+' arena restore');ok(z.replay.frames.every(e=>e.slice(5).every(n=>Number.isFinite(n)&&n>=0&&n<=100)),spec+' frames');let snap=copy(unique);snap.worldArena=z.arena;snap.worldChat=z.chat;ok(!!J.read(JSON.stringify(snap)),spec+' arena save');arena.push(z.record[4]);}
  const e=G.enemies.find(e=>e.id==='eternalknight');unique.farm.skills=Object.keys(G.skills).filter(k=>unique.skill[k]&&G.canLearn(unique,k));ok(G.startOfflineHunt(unique,e.id).ok,spec+' offline start');G.checkpoint(unique,T);const q=J.read(JSON.stringify(unique));ok(!!q,spec+' offline load');const res=G.settleOffline(q,T+180000,seed(13));ok(!!res&&res.simulated>0&&Number.isFinite(q.hp)&&Number.isFinite(q.mp),spec+' offline settlement');ok(!!J.read(JSON.stringify(q)),spec+' offline save');ok(G.settleOffline(q,T+180000,seed(13))===null,spec+' offline replay');rows.push({spec,legacyDuels:3,arena,offlineKills:res.kills,simulated:res.simulated});
 }
 return rows;
}
const rows=classTests(G,A,J,(v,m)=>assert.ok(v,m));assert.equal(rows.length,15);console.log('FATE.2 class smoke PASS',JSON.stringify(rows));

// FATE.4: final candidate challenge is part of the existing targeted suite.
await import('./fate4-challenge.cjs');
