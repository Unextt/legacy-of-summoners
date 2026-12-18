'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {get,loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const old=loadEngine(get('81860f8ac50f54ff02265f3736324025f20724c2')),rng=()=>.5;
async function main(){
 const G=process.argv.includes('--source')?(await import('../src/core/game.mjs')).Game:loadEngine(fs.readFileSync(GAME));
 const wait=(s,k)=>{assert(G.cast(s,k,rng),k);while(s.fight?.casting)G.tick(s,rng,.25);assert(s.fight);};
 function fixture(k,n){
  const s=old.fresh('Card training','shadow');Object.assign(s,{lv:80,path:'summoner',spec:'beast',jlv:40,jp:30000});
  const pet=old.grantPet(s,'wolf');s.pets[pet].lv=45;assert(old.assignPet(s,pet,'active'));s.petMode='manual';
  for(const key of ['ward','bolt','drain','curse','stun','bond','huntcall'])assert(old.learn(s,key));
  if(n){s.skillCards[k][n-1]=1;assert(old.equipCard(s,k,n));}
  s.hp=old.maxHp(s);s.mp=old.maxMp(s);
  const own=JSON.stringify(s.skillCards),u=G.load(JSON.stringify(s));
  assert.equal(JSON.stringify(u.skillCards),own);assert.equal(G.cardRank(u,k),n);
  assert(G.start(u,'rat'));Object.assign(u.fight,{hp:1e6,maxHp:1e6,heroNext:100,petNext:100,enemyNext:100,bossNext:100});return u;
 }
 for(const rank of [1,3,5])for(const finish of ['bolt','ward','stun','bond']){
  const run=prepared=>{
   const s=fixture(finish,rank),f=s.fight;
   wait(s,finish==='bolt'?'ward':'bolt');
   // Drop just the opener marker in the control. Same MP, CD, card, level and RNG.
   if(!prepared)f.cardLink.group=null;
   s.hp=G.maxHp(s)*.5;
   assert.equal(G.CardLink.ready(s,finish),prepared);
   const before=f.hp;wait(s,finish);
   assert.equal(f.cardLink.ready>f.elapsed,prepared);
   switch(finish){
    case 'bolt':return before-f.hp;
    case 'ward':return f.shield;
    case 'stun':return -f.cd.stun;
    case 'bond':{const h=f.hp;f.petNext=.25;G.tick(s,rng,.25);const amt=h-f.hp;
     assert(!f.cardLink.petPower);return amt;}
   }
  };
  const without=run(false),withLink=run(true);assert(withLink>without,finish+' '+rank);
 }
 const s=fixture('bolt',5),f=s.fight;wait(s,'curse');assert(G.CardLink.ready(s,'bolt'));
 for(let i=0;i<25;i++)G.tick(s,rng,.25);assert(!G.CardLink.ready(s,'bolt'),'expired opener');
 f.cd.ward=0;wait(s,'ward');wait(s,'bolt');const unlock=f.cardLink.ready;
 assert(unlock>f.elapsed);f.cd.ward=0;wait(s,'ward');assert(!G.CardLink.ready(s,'bolt'),'shared cooldown');
 const noCard=fixture('bolt',0);wait(noCard,'ward');assert(!G.CardLink.ready(noCard,'bolt'));
 const same=fixture('bolt',5);wait(same,'bolt');assert(!G.CardLink.ready(same,'bolt'),'same family');
 const high=fixture('ward',5);wait(high,'bolt');assert(!G.CardLink.ready(high,'ward'),'full HP not Emergency Ward');
 // Cards cannot grant rank 3/6/10, and changing their grade never changes owned JP ranks.
 for(const [k,a] of Object.entries(G.skills)){assert(G.CardLink.family(k));if(a.legend){
  const h=fixture('bolt',0),cap=G.skillRankCap(h,a);
  h.skillEquipped[k]=5;assert.equal(G.skillRankCap(h,a),cap);assert.equal(h.skill[k],0);
 }}
 console.log('PASS 71 cards classified, true conditional cast/pet-hit payoff for 4 roles × +1/+3/+5; cooldown/expiry/low-HP/same-role/no-card controls; old save, kept ranks and card inventory');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
