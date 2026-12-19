'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const {create,start,quiet,events,old}=require('./pet-evolution-qa.cjs');
const source=fs.readFileSync(process.env.EVO_BUNDLE||GAME,'utf8');
const E=loadEngine(source.replace('return {LivingWorld,Roots','return {damageHero,PetEvolution,LivingWorld,Roots'));
const r=()=>.37;
function cast(G,species,stage,foe='starking'){
 const s=create(G,150,stage,species,'manual');start(G,s,foe);quiet(s.fight);
 G.vfxObserve(s);assert(G.petCast(s,r));return s;
}
{
 const s=cast(E,'barkheart',2);events(E,s);
 E.damageHero(s,1000,false,true);const roots=events(E,s).filter(e=>e.type==='evolution'&&e.effect==='roots');
 assert.equal(roots.length,1,'nonlethal hit that broke the owned shield spends Stage II reserve');assert(roots[0].amount>0);
 E.damageHero(s,1000,false,true);assert(!events(E,s).some(e=>e.effect==='roots'),'one reserve cannot pay twice');
 const stranger=cast(E,'barkheart',2);events(E,stranger);stranger.fight.shield*=2;E.damageHero(stranger,1000,false,true);
 assert(!events(E,stranger).some(e=>e.effect==='roots'),'foreign stronger ward does not activate roots');
}
{
 const s=cast(E,'mistlynx',2);E.tick(s,r,.25);
 const q=E.PetEvolution.read(s),before=s.fight.effects.r13Accuracy,action={ordinary:true,hit:false};
 E.PetEvolution.onHeroAction(s,q,action,r);assert.equal(s.fight.effects.r13Accuracy,before+2,'early miss adds a fixed two seconds to its own accuracy period');
 E.PetEvolution.onHeroAction(s,q,action,r);assert.equal(s.fight.effects.r13Accuracy,before+2,'no second extension');
}
{
 const a=cast(old,'cinderwing',2,'eternalking'),b=cast(E,'cinderwing',2,'eternalking');
 const direct=(G,s)=>events(G,s).find(e=>e.type==='hit'&&e.skillId==='petcast').amount;
 const oldDirect=direct(old,a),newDirect=direct(E,b);
 const split=Math.floor(oldDirect*.15);
 assert.equal(newDirect,oldDirect-split,'exactly 15% of first hit moves to ember, not a second full bonus');
 b.fight.petNext=0;E.tick(b,r,.25);const accrued=events(E,b).filter(e=>e.type==='evolution'&&e.effect==='coal');
 assert.equal(accrued.length,1);assert.equal(accrued[0].amount,Math.floor(split*1.25));
 b.fight.petNext=0;E.tick(b,r,.25);assert(!events(E,b).some(e=>e.effect==='coal'),'same ember may pay out only once');
}
console.log('PASS three Stage II edge cases: roots under own shield, one accuracy extension, capped consumed ember');
