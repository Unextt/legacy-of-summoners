import {Game as G} from '../src/core/game.mjs';
import {damageHero,damageEnemy} from '../src/combat/battle.mjs';
import {profile,seed,T} from './rebirth/lab.cjs';
import assert from 'node:assert/strict';
const snapshot=s=>G.battleReport(s);
const near=(a,b)=>assert(Math.abs(a-b)<.00001,a+' != '+b);
function team(){
 const s=G.load(JSON.stringify(profile(150,11)));
 const id=G.grantPet(s,'wolf');
 assert(G.Echo.setSecond(s,id));s.pets[id].lv=100;s.pets[id].stage=3;
 s.petMode='manual';return s;
}
function validate(d){
 near(d.total,d.hero+d.pet+d.pet2);
 near(d.total,d.ordinary+Object.values(d.skills).reduce((a,b)=>a+b,0));
 if(d.seconds)near(d.dps,d.total/d.seconds);
}
const old=team();old.combatAuto={enabled:true,skills:['drain','bolt']};
const s=G.load(JSON.stringify(old));
assert.deepEqual(s.combatAuto,old.combatAuto);
const auto=(k,x=s)=>assert(G.configureCombatAuto(x,k),k);
for(const id of ['boss','survival','pvp']){
 auto('profile:'+id);assert.deepEqual(s.combatAuto.skills,[]);
 auto('bolt');auto('ward');auto('up:ward');auto('toggle');
 assert(!G.configureCombatAuto(s,'up:ward'));
 assert(!G.configureCombatAuto(s,'sig_pyro'));
}
auto('down:ward');auto('ward');
const re=G.load(JSON.stringify(s));
assert.deepEqual(re.combatAuto,s.combatAuto);
assert.equal(re.combatAuto.active,'pvp');
const A=G.WorldArena,op=A.offers(re).choices[0];
const duel=A.play(re,op.id,'balanced',T,re.worldArena.seq);
assert(duel);
assert(duel.replay.frames.some(row=>!row[1]&&row[4]===G.racialSkill(re,'bolt').name));
assert(!duel.replay.frames.some(row=>!row[1]&&row[4]===G.racialSkill(re,'ward').name));
G.meterAcceptDuel(re,duel.replay.frames);
const pvp=snapshot(re).last;
validate(pvp);
const outgoing=duel.replay.frames.filter(row=>!row[1]&&['hit','skill','pet','crit','bleed'].includes(row[2])).reduce((sum,row)=>sum+row[3],0);
near(outgoing,pvp.total);
G.meterAcceptDuel(re,duel.replay.frames);assert.deepEqual(snapshot(re).last,pvp);
auto('profile:farm',re);assert.deepEqual(re.combatAuto.skills,['drain','bolt']);
auto('profile:boss',re);assert.deepEqual(re.combatAuto.skills,['ward','bolt']);
assert(G.start(re,'eternalking'));
const mp=re.mp;
assert(G.combatAutoCast(re,()=>.4));assert(re.fight.cd.ward>0);
assert(!G.cast(re,'ward'));near(mp-re.mp,G.skillMp(re,'ward'));
re.mp=0;assert(!G.combatAutoCast(re,()=>.4));
console.log('PASS migration, four profiles, priority, eligibility, cooldown, MP, arena replay');
function run(observer){
 const x=team(),r=seed(27);
 x.hp-=900;
 assert(G.start(x,'eternalking'));
 if(observer)G.vfxObserve(x);
 const f=x.fight,start=f.hp,hp=x.hp;
 assert(G.petCast(x,r));assert(G.Echo.support(x,x.echo.second,r));
 G.tick(x,r,1);assert(G.cast(x,'curse',r));G.tick(x,r,4);
 assert(G.potion(x));
 const limit=f.hp;
 for(let i=0;i<200;i++)damageEnemy(x,40,false,r,i%2?'pet':'pet2');
 assert(f.hp<limit);
 const d=snapshot(x).current;
 validate(d);
 assert(d.pet>0&&d.pet2>0&&d.dot>0&&d.healed>0&&d.received>0&&d.hits>=200&&d.peak>0);
 near(d.total,start-f.hp);near(d.healed,hp*-1+x.hp+d.received);
 assert.equal(G.vfxDrain(x).length,observer?32:0);
 assert.deepEqual(snapshot(x).current,d);
 f.shield=100000;f.effects.ward=6;
 const before=f.shield;
 damageHero(x,6000,true);
 assert(before>f.shield);near(snapshot(x).current.absorbed-d.absorbed,before-f.shield);
 for(let i=0;i<1440&&x.fight;i++){
  if(i%4===0)G.cast(x,'bolt',r);
  G.tick(x,r,.25);
 }
 assert(!x.fight);
 const last=snapshot(x).last;validate(last);
 assert.equal(last.result,'Поражение');near(last.total,start-f.hp);assert(!snapshot(x).current);
 assert(last.maxCrit>0);return last;
}
assert.deepEqual(run(false),run(true));
const fin=team();assert(G.start(fin,'rat'));const hp=fin.fight.hp;
G.tick(fin,()=>0,1);near(snapshot(fin).last.total,hp);near(snapshot(fin).last.maxCrit,hp);
assert(G.start(fin,'eternalking'));assert.equal(snapshot(fin).last.total,hp);
fin.fight.enemyNext=0;fin.hp=1;
G.tick(fin,()=>.8,14);
assert.equal(snapshot(fin).last.result,'Поражение');
assert(snapshot(fin).last.received>=1);
console.log('PASS observer off/on, overflow, both pets, DoT, regeneration, shields, critical lethal hit and defeat');
const a=team();a.auto=true;assert(G.start(a,'rat'));const rat=a.fight.hp;
G.tick(a,seed(109),6);
const series=snapshot(a).series;assert(series.battles>=2);near(series.total,rat*series.wins);
const saved=JSON.stringify(a);G.resetBattleSeries(a);assert(!snapshot(a).series);assert.equal(JSON.stringify(a),saved);
const offline=team();assert(G.startOfflineHunt(offline,'rat').ok);G.checkpoint(offline,T);
G.settleOffline(offline,T+60000,seed(37));assert(snapshot(offline).series.wins>0);
const snap=snapshot(offline);G.settleOffline(offline,T+60000,seed(37));assert.deepEqual(snap,snapshot(offline));
console.log('PASS series, reset, offline hunt, replay protection, no stats in saves');
const active=team();G.start(active,'eternalking');G.tick(active,seed(135),3);
const restored=JSON.parse(JSON.stringify(active));G.meterResume(active,restored);
assert.deepEqual(snapshot(restored),snapshot(active));
const baseline=snapshot(active);G.tick(restored,seed(88),2);
assert.deepEqual(snapshot(active),baseline);
const periodic=team();G.start(periodic,'eternalking');const dot=periodic.fight;
assert(G.cast(periodic,'curse',()=>.5));G.tick(periodic,()=>.5,.75);
dot.heroNext=dot.petNext=dot.enemyNext=10;dot.hp=1;G.tick(periodic,()=>.5,1);
assert.equal(snapshot(periodic).last.dot,1);
assert.equal(snapshot(periodic).last.skills.curse,1);
console.log('PASS independent resume snapshot and final poison tick');
