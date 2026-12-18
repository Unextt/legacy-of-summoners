'use strict';
// Isolated fights and legacy/current journal validation; no user save IO.
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const BASE='6234937686269af944317ce1df0a8ca7eb6b7c02';
const A=loadEngine(cp.execFileSync('git',['show',BASE+':'+GAME],{maxBuffer:10*1024*1024}));
const B=loadEngine(fs.readFileSync(GAME));
const copy=x=>JSON.parse(JSON.stringify(x)),rng=()=>.27;
function prepare(G,id,lv=G.dungeons[id]?.lv??10){
 const s=G.fresh('Retry QA','shadow');
 s.lv=lv;s.jp=300000;s.gold=400000;s.potions=12;
 if(id)s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 return s;
}
function forceWin(G,s){
 Object.assign(s.fight,{hp:1,heroNext:.25,enemyNext:250,petCd:250,petNext:250,bossNext:250});
 const k=s.kills;G.tick(s,rng,.25);assert.equal(s.kills,k+1);assert(!s.fight);
}
function room(G,s,id,step){
 const d=G.dungeons[id];assert(d);
 if(d.requires){s.keys[d.requires]=1;s.clears[d.requires]=1;}
 assert(!s.run&&G.enterDungeon(s,id));
 for(let i=0;i<step;i++){assert(G.nextRoom(s));forceWin(G,s);}
 assert(G.nextRoom(s));
 Object.assign(s.fight,{heroNext:250,enemyNext:250,petCd:250,petNext:250,bossNext:250});
}
function faint(G,s){
 s.hp=1;s.fight.enemyNext=.25;G.tick(s,rng,.25);
 assert(!s.fight&&!s.run&&s.hp===1,'actual defeat');
}
function scenario(G,id,index,reason){
 const s=prepare(G,id);room(G,s,id,index);
 if(reason==='heavy'){
  s.fight.hp=Math.floor(s.fight.maxHp*.52);
  G.tick(s,rng,.25);assert.equal(s.fight.telegraph,2.5);
  s.hp=1;G.tick(s,rng,2.5);
  assert(!s.fight&&!s.run&&s.hp===1,'actual heavy-attack defeat');
  assert(s.log[1]?.startsWith('Тяжёлая атака:'));
 }else{
  if(reason==='healed'){
   s.fight.hp=Math.floor(s.fight.maxHp*.52);const h=s.fight.hp;
   G.tick(s,rng,3.5);
   assert.equal(s.fight.dungeonRecovery.phase,'healed');
   assert(s.fight.hp>h);
  }else if(reason==='rage'){
   s.fight.hp=Math.floor(s.fight.maxHp*.32);assert(G.Roots.enraged(s));
  }else if(reason==='armor')assert.equal(s.fight.rootsLayers,3);
  faint(G,s);
 }
 return s;
}
async function check(){
 const {createJournal}=await import('../src/save/journal.mjs');
 const aJournal=createJournal(A,'test',()=>null),bJournal=createJournal(B,'test',()=>null);
 const cases=[
  ['frostDungeon',1,'heavy'],['eternalDungeon',0,'healed'],['ash',0,'rage'],
  ['glassDungeon',0,'armor'],['eternalDungeon',2,'boss'],['ash',0,'room']
 ];
 for(const [id,index,reason] of cases){
  const before=scenario(A,id,index,reason),after=scenario(B,id,index,reason);
  const p=B.DungeonRetry.pending(after);assert(p,reason);
  assert.equal(p.id,id);assert.equal(p.room,index);assert.equal(p.reason,reason);
  assert(p.hp>0&&p.hp<=100);
  if(reason==='healed')assert(p.hp>52);
  if(reason==='room')assert.equal(p.hp,100);
  const bytes=JSON.stringify(after),loaded=bJournal.read(bytes);
  const exported=A.load(bytes);
  assert(loaded&&exported);
  assert.deepEqual(copy(B.DungeonRetry.pending(loaded)),copy(p),'pending survives refresh');
  const comparable=copy(after);delete comparable.dungeonRetry;
  assert.deepEqual(comparable,copy(before),reason+' stats, loss and loot identical');
  assert.deepEqual(copy(B.battleReport(after)),copy(A.battleReport(before)),reason+' exact fight report');
  const malformed=copy(after);malformed.dungeonRetry.pending.hp=151;
  const safe=bJournal.read(JSON.stringify(malformed));assert(safe&&!B.DungeonRetry.pending(safe));
  const unknown=copy(after);unknown.dungeonRetry.pending.id='hiddenAsh';
  const preserved=bJournal.read(JSON.stringify(unknown));assert(preserved&&!B.DungeonRetry.pending(preserved));
 }
 let s=scenario(B,'ash',0,'room');
 assert(B.DungeonRetry.dismiss(s)&&!B.DungeonRetry.dismiss(s));
 assert.deepEqual(copy(s.dungeonRetry.seen),['ash']);
 s=bJournal.read(JSON.stringify(s));assert(s&&!B.DungeonRetry.pending(s));
 s.hp=B.maxHp(s);room(B,s,'ash',0);faint(B,s);
 assert(!B.DungeonRetry.pending(s),'same dungeon never nags again');
 assert.equal(s.dungeonRetry.seen.length,1);
 s.lv=40;s.hp=B.maxHp(s);room(B,s,'frostDungeon',0);faint(B,s);
 assert.deepEqual(copy(s.dungeonRetry.seen),['ash','frostDungeon']);
 assert(B.DungeonRetry.pending(s)?.id==='frostDungeon');
 s.hp=B.maxHp(s);room(B,s,'ash',0);assert(B.retreat(s));
 assert(!B.DungeonRetry.pending(s),'retry or retreat never resurrects the old note');
 assert.deepEqual(copy(s.dungeonRetry.seen),['ash','frostDungeon']);

 const retired=prepare(B,'eternalDungeon');room(B,retired,'eternalDungeon',0);
 assert(B.retreat(retired));assert(!retired.dungeonRetry);
 const hidden=prepare(B,'hiddenAsh');room(B,hidden,'hiddenAsh',0);
 faint(B,hidden);assert(!hidden.dungeonRetry);
 const clear=prepare(B,'ash');room(B,clear,'ash',2);forceWin(B,clear);assert(!clear.dungeonRetry);
 const forest=prepare(B,null);assert(B.start(forest,'guard'));
 Object.assign(forest.fight,{heroNext:250,petNext:250,bossNext:250,enemyNext:250});
 faint(B,forest);assert.equal(forest.guardRetryAdvice,'visible');assert(!forest.dungeonRetry);

 const old=prepare(A,'starDungeon');room(A,old,'starDungeon',0);
 const oldBytes=JSON.stringify(old);
 const a=aJournal.read(oldBytes),b=bJournal.read(oldBytes);
 assert(a&&b&&b.fight&&B.Roots.active(b)&&!b.dungeonRetry);
 assert.deepEqual(copy(a),copy(b),'older active V9 snapshot unchanged');
 const noContract=prepare(A,'hiddenVoid');room(A,noContract,'hiddenVoid',0);
 assert(!B.Roots.active(noContract));assert(bJournal.read(JSON.stringify(noContract)));
 console.log(JSON.stringify({pass:true,base:BASE,observed:cases.map(x=>x[2]),lossParity:cases.length,
  checked:['first only','different dungeon independent','dismiss and reload','older active V9','discard malformed advice','no note on victory or retreat','specials excluded','Forest Guardian unchanged']}));
}
check().catch(e=>{console.error(e);process.exitCode=1;});
