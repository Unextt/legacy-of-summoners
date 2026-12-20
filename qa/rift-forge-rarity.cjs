'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {get,loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const {execFileSync}=require('node:child_process');
const base=process.env.RIFT_FORGE_BASE_HEAD||execFileSync('git',['log','-1','--format=%H','--grep=^Compact Rift setup around stone and tier selection$'],{encoding:'utf8'}).trim();
const A=loadEngine(process.env.RIFT_FORGE_BASE_HTML?fs.readFileSync(process.env.RIFT_FORGE_BASE_HTML):get(base)),B=loadEngine(fs.readFileSync(GAME));
const old=A.Rifts,R=B.Rifts;
const plain=x=>JSON.parse(JSON.stringify(x));
const restore=(G,s)=>{const a=G.load(JSON.stringify(s));assert(a,'save rejected');return a;};
const stone=(s,tier,rarity,props={})=>{const x={id:s.rifts.seq++,seed:1234+tier*813+rarity,tier,rarity,theme:'forest',stored:false,...props};s.rifts.stones.push(x);return x;};
const prepare=()=>{const s=A.fresh('Rift crafting QA','shadow',{starterWolf:true});s.gold=10000;s.armorCubes=100;s.cubes=100;return s;};
let cards=0,existingQuotes=0,addedUpgrades=0,resumed=0;
for(let tier=0;tier<8;tier++){
 for(let rare=0;rare<=Math.min(5,tier+2);rare++){
  const raw=prepare(),x=stone(raw,tier,rare),target=(tier+4)%8;
  assert(old.toggleQueue(raw,x.id,target));old.pauseQueue(raw);
  let s=restore(B,raw);
  assert.deepEqual(plain(s),plain(restore(A,raw)),'existing idle save reinterpreted');
  for(const mode of ['reroll','rarity']){
   const q=old.quote(raw,x.id,mode);
   if(q){assert.deepEqual(plain(R.quote(s,x.id,mode)),plain(q));existingQuotes++;}
  }
  for(const mode of ['up','down','weird',undefined]){const before=JSON.stringify(s);assert.equal(R.quote(s,x.id,mode),null);assert.equal(R.forge(s,x.id,mode),false);assert.equal(JSON.stringify(s),before);}
  for(let n=rare;n<5;n++){
   const q=R.quote(s,x.id,'rarity');
   assert(q?.can);assert.equal(q.out.rarity,n+1);
   assert.deepEqual([q.out.id,q.out.tier,q.out.theme,q.material,q.count,q.gold],[x.id,tier,x.theme,'armorCubes',n+2,50+45*tier+55*(n+1)]);
   if(n>=tier+2)addedUpgrades++;
   const gold=s.gold,cubes=s.armorCubes,attack=s.cubes;
   assert(R.forge(s,x.id,'rarity'));
   assert.deepEqual([s.gold,s.armorCubes,s.cubes],[gold-q.gold,cubes-q.count,attack]);
   s=restore(B,s);assert.deepEqual(plain(R.stone(s,x.id)),plain(q.out));
   assert(s.rifts.queuePaused&&s.rifts.queue[0]===x.id&&s.rifts.queueTiers[x.id]===target);
  }
  assert.equal(R.quote(s,x.id,'rarity'),null);
  for(let t=0;t<8;t++){
   const copy=restore(B,s);assert.equal(R.profile(R.stone(copy,x.id),t).rarity,Math.min(5,t+2));
   assert(R.enter(copy,x.id,t));assert.equal(copy.run.stone.rarity,Math.min(5,t+2));assert(restore(B,copy));
  }
  assert(R.resumeQueue(s));assert.deepEqual([s.run.stone.tier,s.run.stone.rarity],[target,Math.min(5,target+2)]);
  assert(restore(B,s));cards++;
  const inFlight=restore(A,raw);assert(old.resumeQueue(inFlight));assert(old.begin(inFlight));
  assert.deepEqual(plain(restore(B,inFlight)),plain(restore(A,inFlight)),'legacy active run reinterpreted');resumed++;
 }
}
{
 const s=prepare(),x=stone(s,0,2);s.gold=0;
 const before=JSON.stringify(s);assert(!R.quote(s,x.id,'rarity').can&&!R.forge(s,x.id,'rarity'));assert.equal(JSON.stringify(s),before);
 s.gold=10000;s.armorCubes=0;
 const empty=JSON.stringify(s);assert(!R.quote(s,x.id,'rarity').can&&!R.forge(s,x.id,'rarity'));assert.equal(JSON.stringify(s),empty);
 s.armorCubes=100;assert(R.move(s,x.id,true));assert.equal(R.quote(s,x.id,'rarity'),null);
 assert(R.move(s,x.id,false));assert(R.forge(s,x.id,'rarity'));assert(R.move(s,x.id,true));assert.equal(R.stone(restore(B,s),x.id).rarity,3);
 s.rifts.legendActs=['forest','ice','fire'];const named=R.claimLegend(s,'glass');assert(named);assert.equal(R.quote(s,named.id,'rarity'),null);
 const training=stone(s,0,0,{training:true});assert.equal(R.quote(s,training.id,'rarity'),null);
 const bad=plain(s);bad.rifts.stones[0].rarity=6;assert.equal(B.load(JSON.stringify(bad)),null);
 const a=prepare(),rock=stone(a,0,2);assert(R.enter(a,rock.id,0));a.run.stone.rarity=3;assert.equal(B.load(JSON.stringify(a)),null,'no uncapped active encounter accepts a forged snapshot');
}
if(process.argv[2]==='--fixture'){
 const s=prepare();stone(s,0,2);s.rifts.legendActs=['forest','crypt'];const raw=JSON.stringify(JSON.stringify(s));
 fs.writeFileSync(process.argv[3],'<!doctype html><meta charset=utf-8><title>Перековка · локальная проверка</title><style>body{background:#1a192a;color:white;font:16px sans-serif}iframe{display:block;border:0;height:820px}</style><script>localStorage.setItem("legacy-summoners-v014",'+raw+');</script><iframe width="393" title="393 px" src="summoners-v010c-demo.html"></iframe>');
}
assert.deepEqual([cards,resumed],[42,42]);
console.log(JSON.stringify({cards,resumed,existingQuotes,addedUpgrades,selectedTierChecks:cards*8,checks:'quotes, costs, funds, rarity cap, stored/active saves, old queues, training/named/stored protections'}));
