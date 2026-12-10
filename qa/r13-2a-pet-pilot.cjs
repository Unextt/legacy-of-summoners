'use strict';
// R13.2a isolated prototype. Never loaded by game/PWA.
const candidates={
  "A": {
    "lynx": 1.04,
    "accuracy": 6,
    "lynxTime": 3,
    "boar": 0.4,
    "boarTime": 5,
    "owlHeal": 0.8,
    "owlSlow": 0.2,
    "owlTime": 4
  },
  "B": {
    "lynx": 1.12,
    "accuracy": 8,
    "lynxTime": 4,
    "boar": 0.55,
    "boarTime": 6,
    "owlHeal": 0.9,
    "owlSlow": 0.25,
    "owlTime": 4
  }
};
function patch(core,c){
 const one=(a,b)=>{if(core.split(a).length!==2)throw Error('anchor: '+a.slice(0,100));core=core.replace(a,b)};
 one("out[t]+passive[t]);return out;}","out[t]+passive[t]);out.accuracy=Math.min(traitCaps.accuracy,out.accuracy+(s.fight?.effects.r13Accuracy>0?"+c.accuracy+":0));return out;}");
 one("function damageHero(s,raw,magic=false)","function damageHero(s,raw,magic=false,ordinary=false)");
 one("s.hp=Math.max(0,s.hp-dmg);return dmg;}","if(ordinary&&f.effects.r13Iron>0&&f.effects.weak<=0){const n=Math.min(f.r13IronBudget||0,Math.floor(dmg*"+c.boar+"));f.r13IronBudget-=n;dmg-=n;}s.hp=Math.max(0,s.hp-dmg);return dmg;}");
 one("e.id==='shade');}","e.id==='shade',true);}");
 one("f.enemyNext-=dt;if(f.enemyNext<=0)","f.enemyNext-=dt*(f.effects.r13Frost>0&&f.effects.weak<=0?"+(1-c.owlSlow)+":1);if(f.enemyNext<=0)");
 one("f.petCd=r.cd;switch(petMeta",`f.petCd=r.cd;const species=petSpecies(s,s.activePet);if(species==='mistlynx'){damageEnemy(s,petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p)*${c.lynx},false,rng);f.effects.r13Accuracy=${c.lynxTime};note(s,'Засада [QA]');if(f.hp<=0)win(s,rng);return true;}if(species==='ironboar'){f.effects.r13Iron=${c.boarTime};f.r13IronBudget=Math.ceil(maxHp(s)*.18*petSkillPower(p)+3*(p.gear?.armor||0));note(s,'Железный покров [QA]');return true;}if(species==='iceowl'){s.hp=Math.min(maxHp(s),s.hp+Math.ceil((maxHp(s)*(.18+(s.spec==='spirit'?.08:0))*petSkillPower(p)+p.lv)*${c.owlHeal}));f.effects.r13Frost=${c.owlTime};note(s,'Морозный покров [QA]');return true;}switch(petMeta`);
 return core;
}
function probe(G,fixture,battle,rng,specs,races,label){
 const rows=[],farm=[],checks=[];const pets=['mistlynx','ironboar','iceowl'];
 function make(lv,profile,quality,pet){const s=fixture(lv,profile,quality);for(const id of Object.keys(s.pets))delete s.pets[id];s.activePet=null;s.petBelt=[];s.petFarm=null;const id=G.grantPet(s,pet),p=s.pets[id];p.lv=lv;p.stage=lv>=100?3:lv>=50?2:1;p.jp=lv;if(quality==='developed'){p.plus=5;for(const k of Object.keys(p.training))p.training[k]=5;for(const k of Object.keys(p.gear))p.gear[k]=5;}if(!G.assignPet(s,id,'active'))throw Error('assign');s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.petMode='auto';return s;}
 function assert(ok,tag){if(!ok)throw Error(label+': '+tag);checks.push(tag);}
 for(const lv of [40,80,150]){
 const profiles=lv===40?Object.keys(G.paths).map((path,i)=>({path,spec:G.paths[path].specs[0],race:races[i%races.length]})):specs.map((p,i)=>({...p,race:races[i%races.length]}));
 const targets=lv===40?['frostmage','frostking']:lv===80?['glasswitch','glassking']:['eternalshade','eternalking'];
 const quality=lv===150?'developed':'basic';
 for(const profile of profiles)for(const pet of pets)for(const target of targets)for(const seed of lv===80?[4397,271828,314159]:[4397]){
 const s=make(lv,profile,quality,pet);if(!G.start(s,target))throw Error('start '+target);const b=battle(s,rng(seed));rows.push({lv,profile,quality,pet,target,seed,won:b.won,t:b.t,potions:b.potions,minHp:b.minHp,timeout:b.timeout});
 }}
 for(const profile of specs)for(const pet of pets){
 const p={...profile,race:'wild'};const outcomes={};
 for(const mode of ['online','offline']){
 const s=make(80,p,'basic',pet);s.farm.enabled=true;s.farm.offline=true;s.farm.stopHp=10;s.farm.stopMp=0;s.farm.stopNoPotions=false;s.farm.stopFull=false;s.farm.skills=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k));s.auto=true;if(!G.start(s,'glasswitch'))throw Error('farm start');const r=rng(4397),old=s.kills;let report;
 if(mode==='offline'){s.offlineStamp=1000000;s.offlineTarget='glasswitch';report=G.settleOffline(s,1120000,r);assert(G.settleOffline(s,1120000,r)===null,'offline idempotent');}
 else for(let t=0;t<120;t+=.25)G.tick(s,r,.25);
 const snapshot=G.load(JSON.stringify(s));assert(!!snapshot&&snapshot.kills===s.kills&&snapshot.gold===s.gold&&snapshot.jp===s.jp,'save roundtrip');
 outcomes[mode]={kills:s.kills-old,gold:s.gold,jp:s.jp,xp:s.xp,lv:s.lv,petXp:s.pets[s.activePet].xp,report:report?.simulated};
 }
 const {report:a,...on}=outcomes.online,{report:b,...off}=outcomes.offline;assert(JSON.stringify(on)===JSON.stringify(off),'farm parity '+profile.spec+' '+pet);farm.push({spec:profile.spec,pet,...outcomes});
 }
 for(const pet of pets){const s=make(80,{path:'summoner',spec:'spirit',race:'wild'},'basic',pet);s.petMode='manual';assert(G.start(s,'glassking'),'manual start');s.hp=Math.floor(G.maxHp(s)*.6);const f=s.fight;f.telegraph=1.5;const r=rng(2);assert(G.petCast(s,r),'manual cast');assert(!G.petCast(s,r),'cooldown');assert(f.telegraph===1.5,'no instant telegraph interrupt');if(label!=='base'){assert(f.effects.r13Accuracy>0||f.effects.r13Iron>0||f.effects.r13Frost>0,'unique effect');if(pet==='mistlynx')assert(f.effects.bleed===0,'no overwrite bleed');if(pet==='ironboar'&&label!=='C')assert(f.shield===0,'no shield stack');}G.retreat(s);assert(!s.fight,'retreat');assert(G.start(s,'glassking'),'restart');assert(!s.fight.effects.r13Accuracy&&!s.fight.effects.r13Iron&&!s.fight.effects.r13Frost,'no effect leakage');}
 return {rows,farm,checks:checks.length};
}
function run(core,base,label){const anchor="return out;}\nmodule.exports={acceptance};";if(base.split(anchor).length!==2)throw Error('harness anchor');const modified=base.replace(anchor,"out.pilot=probe(G,fixture,battle,rng,specs,races,label);"+anchor);return Function('module','require','probe','label',modified+';return module.exports')({}, {},probe,label).acceptance(core,'r13-2a').pilot;}
function summary(b,x){const med=a=>{const z=a.slice().sort((a,b)=>a-b);return z.length?z[Math.floor(z.length/2)]:null};let out=[];for(const pet of ['mistlynx','ironboar','iceowl'])for(const lv of [40,80,150])for(const boss of [false,true]){const targets=boss?['frostking','glassking','eternalking']:['frostmage','glasswitch','eternalshade'];const pairs=b.rows.map((v,i)=>[v,x.rows[i]]).filter(([v])=>v.pet===pet&&v.lv===lv&&targets.includes(v.target));const wins=pairs.filter(([v,w])=>v.won&&w.won);out.push({pet,lv,boss,n:pairs.length,baseWins:pairs.filter(([v])=>v.won).length,wins:pairs.filter(([,w])=>w.won).length,lossOfWin:pairs.filter(([v,w])=>v.won&&!w.won).length,medianPairedPct:med(wins.map(([v,w])=>100*(w.t/v.t-1))),basePotions:pairs.reduce((s,[v])=>s+v.potions,0),potions:pairs.reduce((s,[,w])=>s+w.potions,0),timeouts:pairs.filter(([,w])=>w.timeout).length});}return out;}
module.exports={patch,probe,run,summary,candidates};
if(require.main===module){const fs=require('node:fs');const core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],base=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8');const b=run(core,base,'base'),a=run(patch(core,candidates.A),base,'A'),d=run(patch(core,candidates.B),base,'B');console.log(JSON.stringify({summary:{A:summary(b,a),B:summary(b,d)},raw:{base:b,A:a,B:d}},null,2));}

// Candidate C: split old shield budget into 80% legacy shield / 20% ordinary-hit protection.
const candidateC={"lynx":1.32,"accuracy":8,"lynxTime":4,"boar":0.8,"boarTime":5,"owlHeal":0.8,"owlSlow":0.2,"owlTime":4};
function hybrid(core,patch,C){let s=patch(core,C);const from="f.r13IronBudget=Math.ceil(maxHp(s)*.18*petSkillPower(p)+3*(p.gear?.armor||0));";if(s.split(from).length!==2)throw Error('hybrid anchor');return s.replace(from,"const budget=Math.ceil(maxHp(s)*.18*petSkillPower(p)+3*(p.gear?.armor||0));const guard=Math.floor(budget*.8);f.shield=Math.max(f.shield,guard);f.effects.ward=Math.max(f.effects.ward,5);f.r13IronBudget=budget-guard;");}
module.exports.candidateC=candidateC;module.exports.hybrid=hybrid;
if(require.main===module&&process.argv.includes('--C')){const fs=require('node:fs');const core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],base=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8');const b=run(core,base,'base'),c=run(hybrid(core,patch,candidateC),base,'C');console.log(JSON.stringify({summary:summary(b,c),raw:c}));}
