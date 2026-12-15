import assert from 'node:assert/strict';
import {Game as G} from '../src/core/game.mjs';
import {createJournal} from '../src/save/journal.mjs';
const ctx={"own":false,"pet":false,"skill":false,"ordinary":false,"hp":0.5,"mp":0.5,"targetHp":0.5,"elapsed":0},cases=[["burnDamage",{"own":true,"burn":true}],["frostDamage",{"own":true,"slow":true}],["bleedDamage",{"own":true,"bleed":true}],["lowHpDamage",{"own":true,"hp":0.34}],["highHpDamage",{"own":true,"hp":0.81}],["executeDamage",{"own":true,"targetHp":0.29}],["longFightDamage",{"own":true,"elapsed":20}],["lowMpDamage",{"own":true,"skill":true,"mp":0.34}],["highMpDamage",{"own":true,"skill":true,"mp":0.81}],["bossSkillDamage",{"own":true,"skill":true,"boss":true}],["petSkillDamage",{"pet":true,"skill":true}],["dualPetDamage",{"pet":true,"pet2":true,"dual":true}]],guardCases=[["lowHpGuard",{"hp":0.34}],["magicGuard",{"magic":true}],["telegraphGuard",{"heavy":true}],["longFightGuard",{"elapsed":20}],["bossGuard",{"boss":true}]];
function effectTests(G,J,ok){
 const F=G.FateCombat;
 for(const [k,c] of cases){ok(F.damagePct({[k]:10},{...ctx,...c},F.blank())===10,k);ok(F.damagePct({[k]:10},ctx,F.blank())===0,"inactive "+k)}
 let f=F.blank();f.evade=true;ok(F.damagePct({evadeDamage:10},{...ctx,own:true},f)===10&&!f.evade,"evade consume");f.interrupt=true;ok(F.damagePct({interruptDamage:10},{...ctx,own:true,skill:true},f)===10&&!f.interrupt,"interrupt consume");for(let i=1;i<=12;i++){ok(F.damagePct({seriesEcho:12},{...ctx,own:true,skill:true},f)===0,"skill does not count");ok(F.damagePct({seriesEcho:12},{...ctx,pet:true,ordinary:true},f)===0,"pet does not count");ok(F.damagePct({seriesEcho:12},{...ctx,own:true,ordinary:true},f)===(i%3===0?12:0),"series "+i);}
 ok(F.damagePct({burnDamage:12,frostDamage:12,bleedDamage:12},{...ctx,own:true,burn:true,slow:true,bleed:true},F.blank())===18,"damage cap");
 for(const [k,c] of guardCases){ok(F.guardPct({[k]:10},{...ctx,...c})===10,k);ok(F.guardPct({[k]:10},ctx)===0,"inactive "+k)}
 ok(F.guardPct({lowHpGuard:12,magicGuard:12,bossGuard:12},{hp:.2,magic:true,boss:true})===12,"guard cap");
 function fixture(name,lv=150){let s=G.fresh(name);s.lv=lv;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);s=G.load(JSON.stringify(s));s.hp=G.maxHp(s);s.mp=G.maxMp(s);return s}
 function wear(s,id){const g=G.gear[id];ok(!!G.grantGear(s,id,()=>.9,true,{lv:g.lv,boss:true}),"grant "+id);ok(G.equip(s,id),"equip "+id);}
 let s=fixture("Fate Support");wear(s,"fate_hero_armor_05");ok(F.bonuses(s).emergencyWard===8,"worn emergency");s.items[s.armor].broken=true;ok(!F.bonuses(s).emergencyWard,"broken ignored");s.items[s.armor].broken=false;ok(G.start(s,"mistwolf"),"ward battle");let H=G.maxHp(s);s.hp=H*.24;ok(F.ward(s,s.fight,H*.26)>0,"ward trigger");ok(F.ward(s,s.fight,H*.26)===0,"ward once");ok(F.valid(s.fight),"ward state");
 ok(!!J.read(JSON.stringify(s)),"journal roundtrip");let bad=JSON.parse(JSON.stringify(s));bad.fight.fate.ordinary=5;ok(J.read(JSON.stringify(bad))===null,"bad state rejected");
 let heal=fixture("Fate Heal");wear(heal,"fate_hero_armor_02");ok(G.start(heal,"mistwolf"),"heal start");heal.hp=G.maxHp(heal)*.5;let before=heal.hp;heal.hp+=100;F.support(heal,heal.fight,before,0);ok(Math.abs(heal.hp-before-106)<1e-8,"heal scale");
 let ward=fixture("Fate Shield");wear(ward,"fate_hero_armor_03");ok(G.start(ward,"mistwolf"),"shield start");ward.fight.shield=100;F.support(ward,ward.fight,ward.hp,50);ok(ward.fight.shield===104,"shield delta");F.support(ward,ward.fight,ward.hp,104);ok(ward.fight.shield===104,"shield not compounded");
 let mana=fixture("Fate Mana");wear(mana,"fate_hero_armor_04");ok(G.start(mana,"mistwolf"),"mana start");mana.mp=100;F.mana(mana,90);ok(Math.abs(mana.mp-100.7)<1e-8,"mana scale");
 let life=fixture("Fate Leech");wear(life,"fate_hero_weapon_01");ok(G.start(life,"mistwolf"),"leech start");life.hp=G.maxHp(life)*.3;ok(F.leech(life)===6,"leech condition");life.hp=G.maxHp(life)*.5;ok(F.leech(life)===0,"leech inactive");
 return {fixture,wear};
}
const J=createJournal(G,'qa',()=>({}));effectTests(G,J,(v,m)=>assert.ok(v,m));console.log('FATE.2 effect families, caps and journal PASS');
