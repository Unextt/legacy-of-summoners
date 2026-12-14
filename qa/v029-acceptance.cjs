'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {get,loadEngine,GAME,T}=require('./merge-pwa-fixture.cjs');
const base='904c1110d9e531301195b8d48338506151e81a2a';
const A=loadEngine(get(base)),G=loadEngine(fs.readFileSync(GAME));
const createJournal=new Function(fs.readFileSync('src/save/journal.mjs','utf8').replace('export function ','function ')+'\nreturn createJournal;')();
const J=createJournal(G,'qa',()=>null),copy=x=>JSON.parse(JSON.stringify(x));
const seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
function hero(g,path,spec,lv=150){
 const s=g.fresh('LEGEND.8','shadow');s.lv=lv;s.path=path;s.spec=spec;s.jlv=50;s.jp=300000;s.gold=100000;
 s.bosses=g.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=lv).map(e=>e.id);
 for(const slot of ['weapon','armor','head','feet','ring','belt']){
  const list=Object.entries(g.gear).filter(([id,a])=>a.slot===slot&&a.lv<=lv&&!a.dropOnly).sort((a,b)=>b[1].lv-a[1].lv);
  if(list.length){const id=g.grantGear(s,list[0][0],()=>.75);assert(g.equip(s,id));s.items[id].plus=3;}
 }
 const id=g.grantPet(s,'wolf');s.pets[id].lv=lv;s.pets[id].stage=3;assert(g.assignPet(s,id,'active'));
 if(g.Echo.dualAllowed(s)){const b=g.grantPet(s,'fairy');s.pets[b].lv=lv;s.pets[b].stage=3;assert(g.Echo.setSecond(s,b));}
 for(const [k,a] of Object.entries(g.skills))if(g.canLearn(s,k))s.skill[k]=g.skillRankCap?g.skillRankCap(s,a):5;
 if(g.Talent){while(g.PM.train(s,'legend_'+spec)){}for(const d of g.Talent.bySpec[spec])while(g.Talent.train(s,d.id)){}}
 s.hp=g.maxHp(s);s.mp=g.maxMp(s);s.potions=30;g.checkpoint(s,T);return s;
}
const eq=(a,b,m)=>assert.deepEqual(copy(a),copy(b),m),rows={migration:[],arena:[],offline:[],dungeons:[],rifts:[]};
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const a=hero(A,path,spec),x=A.load(JSON.stringify(a)),b=J.read(JSON.stringify(a));assert(x&&b,spec);
 for(const k of ['lv','jp','gold','xp','owned','items','pets','activePet','skillEquipped','professionMastery','worldArena','worldEconomy'])eq(x[k],b[k],spec+' '+k);
 for(const k of Object.keys(A.skills)){eq(x.skill[k],b.skill[k],k);eq(x.skillCards[k],b.skillCards[k],k+' cards');}
 eq(b.legendTalents,{},'empty talents');
 assert(A.start(a,'rat'));const resumed=J.read(JSON.stringify(a));assert(resumed?.fight,spec+' legacy battle');
 assert(Object.keys(G.skills).every(k=>Number.isFinite(resumed.fight.cd[k])));
 G.tick(resumed,seed(1),.25);assert(J.read(JSON.stringify(resumed)));
 const h=hero(G,path,spec),l=J.read(JSON.stringify(h));assert(l);eq(h.legendTalents,l.legendTalents,'talents');eq(h.professionMastery,l.professionMastery,'mastery');eq(h.skill,l.skill,'skills');
 rows.migration.push(spec);
 const W=G.WorldArena,before=copy(h),duels=[];
 for(const [i,p] of W.offers(h).choices.entries()){
  const tactic=['balanced','aggressive','guard'][i],r=W.play(h,p.id,tactic,T,1);assert(r);eq(h,before,'PvE mutation');
  assert(W.restore(r.arena,h.livingWorld));assert(r.replay.frames.length>0&&r.replay.frames.every(e=>e.slice(5).every(n=>Number.isFinite(n)&&n>=0&&n<=100)));
  eq(r.replay.frames.at(-1).slice(5,7),r.record.slice(7,9),'replay end');
  const z=copy(h);z.worldArena=r.arena;z.worldChat=r.chat;assert(J.read(JSON.stringify(z)));duels.push(r.record[4]);
 }
 rows.arena.push({spec,duels});
 const e=G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv<=h.lv&&G.openZone(h,e.zone)).sort((a,b)=>b.lv-a.lv)[0];
 h.farm.skills=Object.keys(G.skills).filter(k=>h.skill[k]&&G.canLearn(h,k));assert(G.startOfflineHunt(h,e.id).ok);G.checkpoint(h,T);
 const f=J.read(JSON.stringify(h));assert(f);const r=G.settleOffline(f,T+180000,seed(13));assert(r&&r.simulated>0&&Number.isFinite(r.jp)&&Number.isFinite(f.hp)&&Number.isFinite(f.mp));
 assert(J.read(JSON.stringify(f)));assert.equal(G.settleOffline(f,T+180000,seed(13)),null);rows.offline.push({spec,kills:r.kills,jp:r.jp,simulated:r.simulated});
}
for(const [i,id] of Object.keys(G.dungeons).entries()){
 const d=A.dungeons[id],a=hero(A,'warrior','guardian');
 if(d.requires){a.clears[d.requires]=1;a.keys[d.requires]=1;}
 assert(A.enterDungeon(a,id)&&A.nextRoom(a),id);
 const s=J.read(JSON.stringify(a));assert(s?.run?.id===id&&s.fight?.id===a.fight.id,id+' legacy room');
 assert.equal(G.WorldArena.play(s,G.WorldArena.offers(s).choices[0].id,'balanced',T,1),null);
 G.tick(s,seed(i),.25);assert(J.read(JSON.stringify(s)),id+' roundtrip');
 rows.dungeons.push(id);
}
for(let i=0;i<8;i++){
 const a=hero(A,'summoner','soulbinder');a.rifts.highest=i-1;
 const x={id:a.rifts.seq++,seed:3157,rarity:1,tier:i,theme:'forest',stored:false};a.rifts.stones.push(x);
 assert(A.Rifts.enter(a,x.id)&&A.Rifts.begin(a));const s=J.read(JSON.stringify(a));assert(s?.fight&&s.run?.kind==='rift');
 G.tick(s,seed(i),.25);assert(J.read(JSON.stringify(s)));rows.rifts.push(i);
}
const a=hero(A,'mage','chaos');assert(A.start(a,'rat'));delete a.fight.cd.bolt;assert.equal(J.read(JSON.stringify(a)),null);
const n=hero(G,'mage','chaos');assert(G.start(n,'rat'));delete n.fight.cd.legend_chaos_1;assert.equal(J.read(JSON.stringify(n)),null);
fs.mkdirSync('qa-output/v029',{recursive:true});fs.writeFileSync('qa-output/v029/acceptance.json',JSON.stringify({base,...rows},null,2));
console.log('PASS LEGEND.8',JSON.stringify({migration:rows.migration.length,duels:rows.arena.length*3,offline:rows.offline.length,dungeons:rows.dungeons.length,rifts:rows.rifts.length,invalid:2}));
