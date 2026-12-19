'use strict';
// Independent acceptance: deterministic old/new kernels, no production or save-file access.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const plain=x=>JSON.parse(JSON.stringify(x));
const BASE='7166c033a0578198cd7e71afe1cd42705cb7e17e';
const old=loadEngine(get(BASE));
const bundle=process.argv.includes('--baseline')?get(BASE):fs.readFileSync(process.env.EVO_BUNDLE||GAME);
const G=loadEngine(bundle);
// Expose the real internal boundary to arrange exact hits, not replace production logic.
const edgeKernel=()=>loadEngine(bundle.toString().replace('return {LivingWorld,Roots','return {damageEnemy,damageHero,LivingWorld,Roots'));
const targets=[[50,'starking'],[100,'celestialking'],[150,'eternalking'],[150,'lord5'],[150,'lord5-tier5']];
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/0x100000000};
const equal=(a,b,label)=>assert.deepEqual(plain(a),plain(b),label);
const allSpecies=Object.keys(G.pets);
function create(E,lv=150,stage=3,species='wolf',mode='auto',options={}) {
  const {path='summoner',spec='beast',quality=0,grade='none',secondary=null,secondaryStage=stage,legacy=false,gear=false}=options;
  const s=E.fresh('Pet evo QA','wild');
  Object.assign(s,{lv,jlv:legacy?Math.min(lv,10):lv>=50?50:Math.min(40,lv),path:lv>=10?path:null,spec:lv>=50?spec:null,
    gold:100000,jp:120000,potions:grade==='none'?0:8,legacyProgress:legacy,petMode:mode,
    bosses:E.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=lv).map(e=>e.id)});
  const id=E.grantPet(s,species),p=s.pets[id];
  p.stage=stage;p.lv=Math.min(lv,E.petStageCap(p));p.jp=14+p.lv;
  if(gear)Object.assign(p,{plus:3,favorite:true,training:{power:2,skill:3,unity:4},gear:{weapon:2,armor:4}});
  assert(E.assignPet(s,id,'active'));
  if(quality)E.Echo.changeQuality(s,id,quality);
  if(gear) {
    s.companions??=E.Companions.blank();
    for(const slot of Object.keys(E.Companions.slots)){
      const item=Object.values(E.Companions.models).find(x=>x.slot===slot&&x.level<=s.lv);
      if(!item)continue;
      s.companions.bag[item.id]=1;assert(E.Companions.change(s,id,slot,item.id));
    }
  }
  if(secondary){const id2=E.grantPet(s,secondary),p2=s.pets[id2];p2.stage=secondaryStage;
    p2.lv=Math.min(p.lv,E.petStageCap(p2));p2.jp=p2.lv;assert(E.Echo.setSecond(s,id2));if(quality)E.Echo.changeQuality(s,id2,quality);}
  if(grade!=='none'){
    const r=rng(64391);
    for(const slot of Object.keys(E.slots)){
      const options=Object.keys(E.gear).filter(k=>E.gear[k].slot===slot&&E.gear[k].lv<=lv&&!E.gear[k].dropOnly&&k!=='twig'&&
        (slot!=='weapon'||(path==='warrior'?k.includes('blade'):k.includes('staff'))));
      options.sort((a,b)=>E.gear[b].lv-E.gear[a].lv||E.gear[b].price-E.gear[a].price);
      if(!options.length)continue;
      const item=E.grantGear(s,options[0],r);
      assert(E.equip(s,item));Object.assign(s.items[item],{rarity:grade==='developed'?3:1,plus:grade==='developed'?Math.ceil(lv/10):4,grade:grade==='developed'?5:3});
    }
    for(const k of Object.keys(E.skills)){
      if(!E.canLearn(s,k))continue;
      s.skill[k]=Math.max(1,Math.min(E.skillRankCap(s,E.skills[k]),grade==='developed'?5:3));
    }
    if(grade==='developed'){
      for(const [k,d] of Object.entries(E.PM.catalog))if(d.path===s.path||d.spec&&d.spec===s.spec){
        const stop=d.legend?Math.min(E.PM.quote(s,k).cap,20):3;
        while(E.PM.quote(s,k).rank<stop&&E.PM.quote(s,k).can)assert(E.PM.train(s,k));
      }
      for(const d of E.Talent.bySpec[s.spec]??[])if(d.tier===0){
        for(let i=0;i<3&&E.Talent.quote(s,d.id).can;i++)assert(E.Talent.train(s,d.id));
      }
    }
  }
  s.hp=E.maxHp(s);s.mp=E.maxMp(s);
  return s;
}
function start(E,s,target) {
  if(target.startsWith('lord')){
    s.clears.eternalTrial=1;
    s.dominion=E.Dominion.get(s);
    s.dominion.lands.fill(target.includes('tier5')?5:1);
    s.dominion.lords.fill(target.includes('tier5')?4:1);
    assert(E.Dominion.enter(s,'lord',+target[4],target.includes('tier5')?5:1),target);
  } else assert(E.start(s,target),target);
}
function events(E,s){
 return Array.from(E.vfxDrain(s),({fight,...e})=>e);
}
function quiet(f){f.enemyNext=10;f.heroNext=100;f.petNext=100;f.bossNext=100;f.petCd=0;}
function castMatrix(E,species,stage,mode,{secondary,secondaryStage}={}) {
  const s=create(E,150,stage,species,mode,{secondary,secondaryStage}),r=rng(82671);
  start(E,s,'eternalking');E.vfxObserve(s);
  const f=s.fight;quiet(f);s.hp=Math.floor(E.maxHp(s)*.59);s.mp=Math.floor(E.maxMp(s)*.61);
  const output=[],collect=label=>output.push([label,f.hp,s.hp,s.mp,f.petCd,f.telegraph,plain(f.effects),events(E,s)]);
  let count=0;
  if(mode==='manual'){assert(E.petCast(s,r),species);++count;assert(!E.petCast(s,r),species+' same-time duplicate');collect('manual');}
  else {E.tick(s,r,.25);collect('auto');}
  for(let i=0;i<16*4&&s.fight===f;i++) {
    if(mode==='manual'&&f.petCd<=0){assert(E.petCast(s,r),species+' next ready');++count;assert(!E.petCast(s,r),species+' duplicate');}
    E.tick(s,r,.25);
    collect(i);
  }
  const mainCasts=output.flatMap(row=>row[7]).filter(e=>e.type==='skill'&&e.source==='pet'&&e.skillId==='petcast');
  if(mode==='manual')assert.equal(mainCasts.length,count,species+' one observed cast per purchase');
  assert(mainCasts.length>0,species+' must actually cast');
  const times=mainCasts.map(e=>e.elapsed);
  assert(new Set(times).size===times.length,species+' duplicate cast events at same instant');
  assert(output.every(row=>row[2]>=0&&row[2]<=E.maxHp(s)&&row[3]>=0&&row[3]<=E.maxMp(s)),species+' capped hero HP and MP');
  return output;
}
function parity(){
  assert.equal(allSpecies.length,28);
  assert.deepEqual(allSpecies,Object.keys(old.pets));
  let stageI=0,secondary=0,smoke=0;
  for(const species of allSpecies)for(const mode of ['manual','auto']){
    equal(castMatrix(G,species,1,mode),castMatrix(old,species,1,mode),species+' Stage I '+mode+' identical combat traces, HP, MP, CDs and effects');stageI++;
    equal(castMatrix(G,'wolf',1,mode,{secondary:species,secondaryStage:3}),castMatrix(old,'wolf',1,mode,{secondary:species,secondaryStage:3}),
      species+' Stage III in second slot is still support only '+mode);secondary++;
    for(const stage of [2,3]){castMatrix(G,species,stage,mode);smoke++;}
  }
  return {stageI,secondary,smoke};
}
function progression(){
  let records=0,cycles=0;
  for(const E of [old,G])for(const legacy of [false,true])for(const species of allSpecies){
    const bounds=legacy?[5,6,10,12]:[50,60,100,115];
    const s=create(E,150,1,species,'manual',{legacy,gear:true,quality:3});
    const p=s.pets[s.activePet],id=s.activePet;
    const invariants=()=>({quality:E.Echo.petQuality(s,id),companions:s.companions,activePet:s.activePet,p:{species:p.species,gear:p.gear,training:p.training,favorite:p.favorite,plus:p.plus,legacyProgress:!!p.legacyProgress}});
    const original=plain(invariants());
    for(const stage of [1,2]){
      const [threshold,cap]=bounds.slice((stage-1)*2,stage*2);
      assert.equal(E.petStageCap(p),cap);assert.equal(E.petEvolveLevel(p),threshold);
      p.lv=threshold-1;assert(!E.evolvePet(s,id),species+' below threshold');
      p.lv=threshold;const early=E.load(JSON.stringify(s));assert(early,'early save '+species+' legacy='+legacy+' stage='+stage);
      assert(E.evolvePet(early,id));assert.equal(early.pets[id].jp,p.jp,species+' exact level grants no overshoot JP');
      assert.equal(early.pets[id].over,p.over,species+' exact level grants no overshoot over');
      p.lv=cap;const prev={jp:p.jp,over:p.over};
      assert(E.evolvePet(s,id),species+' cap eligible');assert.equal(p.jp,prev.jp+cap-threshold);assert.equal(p.over,prev.over+cap-threshold);
      equal(invariants(),original,species+' stage mutation keeps equipment, ranks, quality and ID');
      const raw=JSON.stringify(s),a=E.load(raw),b=E.load(raw);assert(a&&b);
      equal(a.pets[id],p,species+' serialized pet');
      equal(b.pets[id],a.pets[id],species+' import is idempotent and grants no free JP');
      equal(a.echo.quality,s.echo.quality,species+' serialized quality');
      equal(a.companions,s.companions,species+' serialized pet equipment');
      cycles++;
    }
    assert.equal(p.stage,3);assert.equal(E.petStageCap(p),150);assert(!E.evolvePet(s,id));
    records++;
  }
  return {records,cycles};
}
function isolation(){
 const E=edgeKernel(),out={};
 function setup(species,stage,hi=.58){
  const s=create(E,150,stage,species,'manual',{path:'warrior',spec:'ranger'}),r=rng(48481);
  start(E,s,'eternalking');E.vfxObserve(s);quiet(s.fight);
  s.hp=Math.floor(E.maxHp(s)*hi);return {s,r,f:s.fight};
 }
 const evo=(s,k)=>events(E,s).filter(e=>e.type==='evolution'&&(!k||e.effect===k));
 const advance=(s,r,n)=>{if(s.fight){s.fight.heroNext=100;s.fight.petNext=100;s.fight.enemyNext=100;s.fight.bossNext=100;E.tick(s,r,n);}};
 const voluntaryHit=(s,x)=>E.damageHero(s,x,false,true);
 const reserveBite=times=>{
  const {s,r,f}=setup('wolf',3);
  assert(E.petCast(s,r));events(E,s);
  advance(s,r,6);assert(E.petCast(s,r));
  const second=events(E,s).find(e=>e.type==='hit'&&e.source==='pet'&&e.skillId==='petcast');
  assert(second&&second.amount>0);
  const output=[];
  for(const [delta,action] of times){
   advance(s,r,delta);
   if(action)assert(E.petCast(s,r));
   output.push(...evo(s).filter(e=>['wound','rend'].includes(e.effect)));
  }
  assert(output.length>0&&output.every(x=>x.speciesId==='wolf'&&x.stage===3));
  assert.equal(output.reduce((n,x)=>n+x.amount,0),Math.floor(second.amount*.30),'wolf reserve paid once at most; no original strike duplication');
  return output.map(x=>[x.effect,x.amount]);
 };
 out.wolfEarly=reserveBite([[6,true],[4,false]]);
 out.wolfLate=reserveBite([[9,true],[4,false]]);
 assert.equal(out.wolfEarly.filter(x=>x[0]==='rend').length,1);
 assert.equal(out.wolfLate.filter(x=>x[0]==='rend').length,0);
 {
  const {s,r,f}=setup('wolf',3);
  // A player's existing long-duration bleed cannot become a pet bleed when the pet strikes.
  s.skill.sig_ranger=1;
  assert(E.cast(s,'sig_ranger',r),'legal Ranger cast');
  advance(s,r,.25);
  assert(f.effects.bleed>4,'Ranger maintains a long bleed');
  const t=f.effects.bleed,period=f.bleedNext;
  assert(E.petCast(s,r));assert.equal(f.effects.bleed,t,'wolf must not shorten hero bleed');assert.equal(f.bleedNext,period,'wolf must not reset hero bleed cadence');
  events(E,s);const hero=E.battleReport(s).current.hero;advance(s,r,1);
  assert(events(E,s).some(e=>e.type==='bleed')&&E.battleReport(s).current.hero>hero,'hero retains original bleed attribution');
  out.foreignBleed=true;
 }
 {
  const {s,r,f}=setup('fairy',2,.42);
  assert(E.petCast(s,r));evo(s);
  voluntaryHit(s,350);const one=evo(s,'moon');assert.equal(one.length,1);
  voluntaryHit(s,350);assert.equal(evo(s,'moon').length,0);
  assert(one[0].amount>0,'fairy paid real HP');out.fairy=one[0].amount;
 }
 {
  const {s,r,f}=setup('skel',3,.63);
  assert(E.petCast(s,r));events(E,s);
  assert(f.shield>0);
  // Replace rather than consume the existing pool: it belongs to another skill now.
  f.shield*=2;f.effects.ward=7;voluntaryHit(s,1300);
  assert.equal(evo(s,'bone').length,0,'another shield did not manufacture a skeleton reserve');
  out.foreignShield=true;
 }
 {
  const {s,r,f}=setup('glyph',3,.55);
  s.mp=E.maxMp(s);assert(E.petCast(s,r));evo(s);
  const insufficient=E.skillMp(s,'bolt')-1;s.mp=insufficient;assert(E.cast(s,'bolt',r),'rune permits a first paid action when the stored mana covers it');
  assert.equal(evo(s,'mana').length,1);s.mp=insufficient;f.cd.bolt=0;f.casting=null;
  assert(!E.cast(s,'bolt',r),'same reserve cannot pay a second action');
  out.glyph=true;
 }
 {
  const {s,r,f}=setup('titan',3,.63);
  f.telegraph=1.5;
  assert(E.petCast(s,r));
  assert.equal(f.telegraph,1.5,'pet did not interrupt a heavy attack');
  const effective=f.shield;
  advance(s,r,1.5);
  const results=evo(s,'rune-ward');assert.equal(results.length,1);assert(results[0].amount>0);
  assert(effective>0&&f.telegraph===0,'heavy attack resolved in its original window');
  out.titan=results[0].amount;
 }
 {
  const {s,r,f}=setup('wolf',3);
  assert(E.petCast(s,r));advance(s,r,6);assert(E.petCast(s,r));
  const before=JSON.stringify(s),a=E.load(before);assert(a&&!a.fight,'cold load cancels transient encounters');
  equal(a.pets,s.pets,'cold load never modifies progress or pet ID');
  start(E,a,'eternalking');E.vfxObserve(a);quiet(a.fight);
  advance(a,r,16);assert.equal(evo(a).length,0,'old wound does not leak into a new encounter');
  out.coldStart=true;
  f.hp=1;f.effects.bleed=0;f.bleedNext=1;
  const wins=s.kills;advance(s,r,9);assert.equal(s.kills,wins+1,'delayed kill exactly once');
  assert.equal(s.rewardMeta.wins,1,'one payout for delayed kill');
  advance(s,r,9);assert.equal(s.rewardMeta.wins,1);
  out.uniqueReward=true;
 }
 return out;
}
function battle(E,lv,target,species,seed,policy,grade){
 const stage=lv>=100?3:2;
 const s=create(E,lv,stage,species,policy==='tactical'?'manual':'auto',{grade,quality:grade==='developed'?2:0,secondary:grade==='developed'?'fairy':null});
 start(E,s,target);E.vfxObserve(s);
 const f=s.fight,r=rng(seed),end=target.includes('lord')?s.dominion.lords.slice():null;
 let seconds=0,dark=0,heavy=0,warn=0,interrupt=0,hits=0,minHp=s.hp,heavyHp=0,castCount=0;
 let prevWarn=false;
 const keys=Object.keys(E.skills).filter(k=>s.skill[k]&&E.canLearn(s,k));
 const use=ids=>ids.some(k=>keys.includes(k)&&s.fight===f&&E.cast(s,k,r));
 while(s.fight===f&&seconds<220){
  if(policy==='tactical'){
   if(s.hp/E.maxHp(s)<=.44)E.potion(s);
   const hp=s.hp/E.maxHp(s),mana=s.mp/E.maxMp(s);
   if(!f.petCd&&(['wolf','wyrm'].includes(species)||(['titan','seraph'].includes(species)&&f.telegraph>0)||hp<.7))E.petCast(s,r);
   if(f.telegraph>0){use(['stun']);if(f.telegraph>0&&!f.shield)use(['ward']);}
   if(s.fight===f&&hp<.72)use(['drain','ward','spiritward']);
   if(s.fight===f&&hp<.85&&f.effects.weak<=0)use(['curse']);
   if(s.fight===f&&mana>.16)use(['huntcall','legend_beast_3','legend_beast_2','legend_beast_1','pack','bolt']);
  }
  const hp=s.hp;
  E.tick(s,r,.25);seconds+=.25;
  if(s.fight===f&&f.effects.stun>0)dark+=.25;
  if(s.fight===f)minHp=Math.min(minHp,s.hp);
  const es=events(E,s);
  const impact=es.filter(e=>e.type==='bossImpact'&&e.source==='enemy');
  heavy+=impact.length;if(impact.length)heavyHp+=Math.max(0,hp-s.hp);
  warn+=es.filter(e=>e.type==='bossWarn').length;
  interrupt+=es.filter(e=>e.type==='bossInterrupt').length;
  hits+=es.filter(e=>e.type==='hit'&&e.source==='enemy').length+impact.length;
  castCount+=es.filter(e=>e.type==='skill'&&e.source==='pet'&&e.skillId==='petcast').length;
 }
 return {seconds,won:target.startsWith('lord')?s.dominion.lords.some((n,i)=>n>end[i]):s.kills>0,hp:s.hp,minHp,maxHp:E.maxHp(s),enemyHp:f.hp,dark,heavy,warn,interrupt,hits,heavyHp,castCount,timeout:s.fight===f};
}
const median=ns=>ns.length?ns.sort((a,b)=>a-b)[Math.floor(ns.length/2)]:null;
function matrix(){
 const n=+(process.env.EVO_QA_SEEDS||8);
 const rows=[];
 for(const [lv,target] of targets)for(const species of ['wolf','skel','fairy','titan','iceowl','seraph','wyrm']){
  if(lv===50&&['wyrm','seraph'].includes(species))continue; // acquisition is later
  for(const [policy,grade] of [['ignore','none'],['tactical','developed']]){
   const pairs=[];
   for(let i=0;i<n;i++){
    const seed=82671+i*7919,a=battle(old,lv,target,species,seed,policy,grade),b=G===old?a:battle(G,lv,target,species,seed,policy,grade);
    pairs.push([a,b]);
    assert(a.won||a.warn||a.hits,'baseline must fight '+target);
    assert(b.won||b.warn||b.hits,'candidate must fight '+target);
    assert(b.dark<b.seconds*.8,'candidate held boss under hard control for most of fight '+species+' '+target);
   }
   rows.push({lv,target,species,policy,grade,n,
     won:[0,1].map(j=>pairs.filter(p=>p[j].won).length),
     timeout:[0,1].map(j=>pairs.filter(p=>p[j].timeout).length),
     medianWinSeconds:[0,1].map(j=>median(pairs.filter(p=>p[j].won).map(p=>p[j].seconds))),
     pairedWinRatio:median(pairs.filter(([a,b])=>a.won&&b.won).map(([a,b])=>b.seconds/a.seconds)),
     heavy:[0,1].map(j=>pairs.reduce((x,p)=>x+p[j].heavy,0)),
     heavyHp:[0,1].map(j=>pairs.reduce((x,p)=>x+p[j].heavyHp,0)),
     maxStunShare:[0,1].map(j=>Math.max(...pairs.map(p=>p[j].dark/p[j].seconds))),
     minHp:[0,1].map(j=>Math.min(...pairs.map(p=>p[j].minHp/p[j].maxHp))),
     survivingWithoutPressure:[0,1].map(j=>pairs.filter(p=>p[j].timeout&&p[j].minHp/p[j].maxHp>.9).length)
   });
  }
 }
 return rows;
}
if(require.main===module){
 console.log(JSON.stringify({base:BASE,species:allSpecies.length,parity:parity(),progression:progression(),
   ...(process.argv.includes('--isolation')?{isolation:isolation()}:{}),
   ...(process.argv.includes('--matrix')?{matrix:matrix()}:{} )},null,2));
}
module.exports={BASE,old,G,create,start,quiet,events,rng,battle,castMatrix,allSpecies};
