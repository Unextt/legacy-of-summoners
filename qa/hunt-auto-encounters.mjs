import fs from 'node:fs';import assert from 'node:assert/strict';
import {Game as source} from '../src/core/game.mjs';
import {createJournal} from '../src/save/journal.mjs';
const m={exports:{}};
if(process.argv.includes('--bundle'))new Function('module',fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1])(m);
const G=process.argv.includes('--bundle')?m.exports:source,T=1797900000000;
const journal=createJournal(G,'profile',()=>null),read=s=>journal.read(JSON.stringify(s)),copy=x=>JSON.parse(JSON.stringify(x));
const make=(lv=15,configured=false)=>{const s=G.fresh('Охота');s.lv=lv;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.farm.enabled=configured;s.farm.skills=[];s.farm.potionAt=0;return s;};
const target=lv=>lv===15?'golem':'moonmage';
const seeds={rift:6,golden:14,goblin:15,awakened:21,mimic:33,keeper:192};
function start(s,auto=true,r=.99,seed=1){s.auto=auto;s.encounterMeta.progress=9;s.echo.rng=seed*1000003;const id=target(s.lv);assert(G.start(s,id));s.fight.hp=1;G.tick(s,()=>r,1);return id;}
const finishWave=s=>{const f=s.fight;f.hp=1;f.heroNext=.25;G.tick(s,()=>.73,.25);};
let groups=0;function test(title,fn){fn();groups++;console.log('PASS',title);}
test('manual offers keep their accept/skip choice and full free-vault amount',()=>{
 for(const r of [.08,.17,.27]){const s=make(),id=start(s,false,r);assert(!s.fight&&!s.auto&&s.encounterMeta.pending);const {kind}=s.encounterMeta.pending,pre=s.gold;
 if(kind==='chest'){assert(G.encounterAccept(s));assert.equal(s.gold-pre,G.enemies.find(e=>e.id===id).gold);assert(!G.encounterAccept(s));}else assert(G.encounterSkip(s));}
 const s=make();start(s,false,.99,6);assert.equal(s.encounterMeta.pending.kind,'mimic');assert(G.encounterAccept(s));assert(!s.auto&&!s.fight.autoEncounter);finishWave(s);assert(!s.auto&&!s.fight);
});
test('simple repeat handles all six real Echo encounters and resumes original target once, including two waves',()=>{
 for(const [kind,seed] of Object.entries(seeds)){
  const s=make(85),id=start(s,true,.99,seed);assert.equal(s.fight.echoMeeting,kind,kind);assert(s.auto&&s.fight.autoEncounter);assert(!s.encounterMeta.pending);assert.equal(s.kills,1);
  const mid=read(s);assert(mid?.auto&&mid.fight.autoEncounter);const pre=mid.echo.received.meeting,fortune=mid.echo.chests.magic;
  if(kind==='rift'){finishWave(mid);assert.equal(mid.fight.echoWave,2);assert.equal(mid.kills,1);assert.equal(mid.echo.received.meeting,pre);}
  finishWave(mid);assert(mid.auto&&!mid.fight.elite&&!mid.fight.autoEncounter);assert.equal(mid.fight.id,id);assert.equal(mid.kills,2);assert.equal(mid.echo.received.meeting,pre+1);
  if(kind==='mimic')assert(mid.echo.chests.magic>=fortune+1);assert(!G.encounterAccept(mid));assert(!mid.encounterMeta.pending);
 }
});
test('configured auto re-enters normal target after elite; free chests and shrines credited once, tracked with correct actual coins',()=>{
 for(const [r,kind] of [[.08,'elite'],[.18,'chest'],[.27,'shrine']]){const s=make(15,true),initial=s.gold;const id=start(s,true,r);
 assert(s.auto&&s.fight.id===id&&!s.encounterMeta.pending);assert.equal(s.kills,1);if(kind==='elite'){assert(s.fight.autoEncounter&&G.farmActive(s));finishWave(s);assert(!s.fight.autoEncounter);assert.equal(s.kills,2);}
 const session=G.rewardReport(s).session;assert.equal(session.wins,s.kills);assert.equal(session.values.gold,s.gold-initial);assert.equal(s.rewardMeta.values.gold,session.values.gold);
 if(kind==='chest')assert(session.items.some(x=>x.id==='ruby'&&x.count>=1));if(kind==='shrine')assert(session.items.some(x=>x.id==='skillCubes'));
 const balance=s.gold;assert(!G.encounterAccept(s));assert.equal(s.gold,balance);assert(!s.encounterMeta.last);
 }
});
test('goblin escape grants nothing and never leaves active repeat without a target',()=>{
 const s=make(15,true),id=start(s,true,.99,15);assert.equal(s.fight.echoMeeting,'goblin');const pre=[s.gold,s.xp,s.jp,s.kills,s.echo.received.meeting];s.fight.elapsed=15.9;
 G.tick(s,()=>.99,.25);assert(s.auto&&s.fight.id===id&&!s.fight.elite);assert.deepEqual([s.gold,s.xp,s.jp,s.kills,s.echo.received.meeting],pre);
});
test('stopping repeat, retreating, configured resources/HP or defeat cannot start another fight',()=>{
 const manual=make();start(manual,true,.99,6);manual.auto=false;finishWave(manual);assert(!manual.auto&&!manual.fight);
 const leave=make();start(leave,true,.99,6);assert(G.retreat(leave));assert(!leave.auto&&!leave.fight);assert.equal(leave.echo.received.meeting,0);
 for(const safety of ['hp','mp','potions']){const s=make(15,true);start(s,true,.99,6);if(safety==='hp')s.hp=1;else if(safety==='mp'){s.farm.stopMp=25;s.mp=0;}else{s.farm.stopNoPotions=true;s.potions=0;}G.tick(s,()=>.99,.25);assert(!s.auto&&!s.fight&&s.farmReason);assert.equal(s.echo.received.meeting,0);}
 const hp=make();start(hp,true,.99,6);hp.hp=1;finishWave(hp);assert(!hp.auto&&!hp.fight);
 const dead=make();start(dead,true,.99,6);dead.hp=1;dead.fight.heroNext=10;dead.fight.enemyNext=0;G.tick(dead,()=>.99,.25);assert(!dead.auto&&!dead.fight);assert.equal(dead.kills,1);assert.equal(dead.echo.received.meeting,0);
});
test('offline armed mid-mimic: exact HP and time persist, no rerolled ordinary kill, no duplicate on same checkpoint',()=>{
 const s=make(15,true),id=start(s,true,.99,6);s.farm.offline=true;const f=s.fight;f.hp=100;f.elapsed=3;f.heroNext=4;
 G.checkpoint(s,T);assert.equal(s.offlineTarget,id);
 const loaded=read(s);assert(loaded.fight.autoEncounter&&loaded.fight.hp===100);const kills=loaded.kills,r=G.settleOffline(loaded,T+1000,()=>.99);
 assert.equal(r.simulated,1);assert.equal(r.kills,0);assert.equal(loaded.fight.echoMeeting,'mimic');assert.equal(loaded.fight.elapsed,4);assert(!loaded.auto,'regular offline hunts stop on return');assert(!G.settleOffline(loaded,T+1000));
 const second=read(loaded);assert(second&&second.fight);assert.equal(second.kills,kills);assert(G.startOfflineHunt(second,id).ok);second.fight.hp=1;second.fight.heroNext=.25;G.checkpoint(second,T+1000);
 const report=G.settleOffline(second,T+2000,()=>.73);assert.equal(report.kills,1);assert.equal(second.echo.received.meeting,1);assert.equal(second.kills,kills+1);assert(!G.settleOffline(second,T+2000));
});
test('full-health foes: ordinary kill → earned mimic → another ordinary kill, online and offline',()=>{
 const setup=()=>{const s=make(15,true);s.farm.skills=['bolt'];for(const id of ['art_a01_weapon_06','robe2']){
  const k=G.grantGear(s,id,()=>.5,true,{lv:15});assert(G.equip(s,k));s.items[k].plus=12;}
  s.up=s.items[s.weapon].plus;s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.echo.rng=6000018;assert(read(s));return s;};
 const s=setup();s.auto=true;s.encounterMeta.progress=9;assert(G.start(s,'golem'));let first=0,second=0,full=0;
 for(let i=1;i<=200&&s.kills<3&&s.auto;i++){G.tick(s,()=>.73,.25);if(!first&&s.fight?.echoMeeting==='mimic'){first=i/4;full=s.fight.hp;assert.equal(full,s.fight.maxHp);}
  if(!second&&s.echo.received.meeting===1)second=i/4;}
 assert(s.kills>=3&&s.auto&&!s.fight.elite&&!s.encounterMeta.pending);assert.equal(s.echo.received.meeting,1);assert(s.echo.chests.magic>=1&&full>G.enemies.find(e=>e.id==='golem').hp);assert(second-first>=2);
 const o=setup();o.kills=9;assert(G.startOfflineHunt(o,'golem').ok);G.checkpoint(o,T);const r=G.settleOffline(o,T+20000,()=>.73);
 assert.equal(r.simulated,20);assert(r.kills>=3);assert.equal(r.echo.meeting,1);assert(o.echo.chests.magic>=1&&!o.encounterMeta.pending&&!o.auto);
});
test('old manual elite untouched, marker cannot turn an ordinary field fight or tame target into a resumable special',()=>{
 const s=make();start(s,false,.99,6);assert(G.encounterAccept(s));assert(read(s));assert(!G.startOfflineHunt(s,'golem').ok);
 const n=make();assert(G.start(n,'golem'));n.fight.autoEncounter=true;assert.equal(read(n),null);n.fight.elite=true;n.fight.tame=true;assert.equal(read(n),null);
});
console.log(JSON.stringify({result:'PASS',groups,mode:process.argv.includes('--bundle')?'bundle':'ESM'}));
