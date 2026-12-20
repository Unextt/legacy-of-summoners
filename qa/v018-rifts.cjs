'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {A,builds,make,stone,seed}=require('./v018-rifts-balance.cjs');
const {T,protectedState,loadEngine,GAME,get}=require('./merge-pwa-fixture.cjs');
// Keep the old 512-route/54-modifier contract pinned to the live legacy
// build. The current build is exercised by the mandatory expedition suite
// below, including resume of an actual old mid-fight state.
const legacyRef='be9b8e115c54a694bfff7ca4624dbd065ec33d1c',legacySource=get(legacyRef);
const G=loadEngine(legacySource), R=G.Rifts,F=G.Echo;
const plain=x=>JSON.parse(JSON.stringify(x));
const load=s=>G.load(JSON.stringify(s));
const enter=(s,x)=>assert(R.enter(s,x.id));
const completeFight=s=>{assert(s.fight);s.fight.hp=1;s.fight.heroNext=0;G.tick(s,seed(11),1);assert(!s.fight);};
function initial(tier=0,rarity=0,code=3157,theme='forest'){
  const s=load(make(G,R.levels[tier],builds[2],2,tier));
  s.rifts.highest=tier-1;
  return {s,x:stone(G,s,tier,rarity,code,theme)};
}
assert.equal(Object.keys(R.themes).length,12);
assert(Object.keys(R.mods).length>=40);
assert.equal(new Set(Object.values(R.themes).flatMap(t=>t.bosses)).size,32);
const seen=new Map();
for(let i=1;i<=512;i++){
 const tier=i%8,rarity=Math.min(i%6,tier+2),allowed=Object.values(R.themes).filter(t=>t.tier<=tier);
 const {s,x}=initial(tier,rarity,i*8191,allowed[i%allowed.length].id);
 const mods=R.modifiers(x);
 assert(mods.length>=[0,1,2,3,5,6][rarity]&&mods.length<=[0,1,3,4,6,8][rarity]);
 const groups=mods.map(m=>m.group);
 assert.equal(new Set(groups).size,groups.length);
 for(const [a,b] of [['heal','potion'],['fire','frost'],['physical','crit']])assert(!(groups.includes(a)&&groups.includes(b)));
 enter(s,x);
 const rooms=R.rooms(s.run);
 assert.deepEqual(rooms,R.rooms(load(s).run));
 assert(rooms.length>=4&&rooms.length<=12);
 assert.equal(rooms.at(-1).kind,'boss');
 assert(R.themes[x.theme].bosses.includes(rooms.at(-1).enemy));
 assert(R.begin(s));const f=s.fight,q=R.rules(s);
 for(const m of mods){
  assert.equal(q.aff[m.group],m.value);
  seen.set(m.id,(seen.get(m.id)||0)+1);
 }
 for(const [k,v] of Object.entries(q))if(typeof v==='number')assert(v>0&&Number.isFinite(v),k);
 assert(f.maxHp>=f.hp&&q.interval>=.85&&q.resist>0);
}
assert.equal(seen.size,Object.keys(R.mods).length);
const cached=JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (\[[^\n]+\]);/)[1]);
const available=new Set(cached.map(x=>x.path));
const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
assert.equal(manifest.id,'./');
assert.equal(manifest.start_url,'./index.html');
assert.equal(manifest.scope,'./');
assert.equal(manifest.display,'standalone');
assert.equal(manifest.orientation,'portrait');
const releaseTitle=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<title>Наследие призывателей — (V[^<]+)<\/title>/);assert(releaseTitle,'release title');assert.equal(manifest.short_name,'Призыватели '+releaseTitle[1]);
for(const icon of manifest.icons)assert(available.has(icon.src));

const riftArt=[...Array.from({length:6},(_,i)=>'assets/collection-frames/item-'+(i+1)+'.webp'),
  ...Object.values(R.themes).map(t=>'assets/battle-scene/backgrounds/world/region_'+t.zones[0]+'.webp'),
  ...Object.keys(G.bossCards).map(id=>'assets/boss-cards/'+id+'.webp')];
for(const path of riftArt)assert(available.has(path)&&fs.statSync(path).size>0,path);
for(const [i,build] of builds.entries()){
 const from=make(A,150,build,i%3,i),a=A.load(JSON.stringify(from)),b=load(from);
 assert(a&&b);
 const expected=protectedState(require('./rebirth/legacy.cjs')(a));
 for(const [k,d] of Object.entries(G.skills))if(d.legend){expected.skill[k]=0;expected.skillCards[k]=[0,0,0,0,0];}
 assert.deepEqual(protectedState(b),expected,build.spec);
 assert.deepEqual(plain(b.rifts),plain(R.blank()));
 assert.deepEqual(plain(load(b)),plain(b));
}
assert(load(G.fresh('Новый герой')));
{
 const {s,x}=initial(4,2,944,'swamp');
 s.cubes=20;s.armorCubes=20;
 assert(R.move(s,x.id,true));assert(!R.enter(s,x.id));
 assert(R.move(s,x.id,false));assert(R.toggleQueue(s,x.id));assert(R.move(s,x.id,true));assert.equal(s.rifts.queue.length,0);
 assert(R.move(s,x.id,false));
 for(const action of ['reroll','rarity','down','up']){
  const quote=R.quote(s,x.id,action);assert(quote?.can,action);
  assert.deepEqual(quote,R.quote(load(s),x.id,action));
  const gold=s.gold,mat=s[quote.material];
  assert(R.forge(s,x.id,action));assert.deepEqual(x,plain(quote.out));
  assert.equal(s.gold,gold-quote.gold);assert.equal(s[quote.material],mat-quote.count);
 }
 const gold=s.gold;assert(R.sell(s,x.id));assert.equal(s.gold,gold+R.salePrice(x));assert(!R.sell(s,x.id));assert(load(s));
}
{
 const {s,x}=initial(2,1);
 s.rifts.auto=false;enter(s,x);assert(!R.enter(s,x.id));assert(R.begin(s));
 s.fight.hp-=10;s.hp-=50;assert(G.potion(s));assert(!G.potion(s));
 G.cast(s,'bolt');G.petCast(s);G.tick(s,seed(5),4);
 const b=load(s);
 assert(b?.fight);assert.deepEqual(plain(b.fight),plain(s.fight));assert.deepEqual(plain(b.run),plain(s.run));
 G.tick(b,seed(80),.75);G.tick(s,seed(173),.75);
 assert.deepEqual(plain(b),plain(s),'persisted combat RNG must not depend on external RNG');
 for(const [k,value] of Object.entries({maxHp:1,id:'rat',telegraph:9e9,riftPhase:4})){
  const invalid=plain(s);invalid.fight[k]=value;assert.equal(load(invalid),null,k);
 }
}
{
 const {s,x}=initial(0,0);
 const previous=s.gold;enter(s,x);
 while(s.run){
  if(R.current(s).kind==='boss'){
   assert(R.begin(s));s.fight.hp=s.fight.maxHp*.6;G.tick(s,seed(3),.25);assert.equal(s.fight.riftPhase,1);
   s.fight.hp=s.fight.maxHp*.3;G.tick(s,seed(4),.25);assert.equal(s.fight.riftPhase,2);
  }else R.advance(s);
  if(s.fight)completeFight(s);
 }
 assert.equal(s.rifts.last.status,'Победа');assert.equal(s.rifts.wins,1);assert.equal(s.rifts.highest,0);
 assert(s.gold>previous);assert(s.rifts.stones.some(y=>y.tier===1));assert(!R.enter(s,x.id));assert.equal(load(s).rifts.wins,1);
}
{
 const {s,x}=initial(6,4,924,'ice');enter(s,x);
 assert(R.begin(s));s.hp=1;s.bossCard=null;s.fight.shield=0;s.fight.effects.ward=0;s.fight.enemyNext=0;G.tick(s,seed(1),6);
 assert(!s.run&&!s.fight);assert.equal(s.rifts.last.status,'Поражение');assert.equal(s.rifts.wins,0);
 assert(!R.enter(s,x.id));
}
{
 const {s,x}=initial(5,3,385,'sky');enter(s,x);
 assert(R.begin(s));s.fight.elapsed=419.75;G.tick(s,seed(1),.25);
 assert.equal(s.rifts.last.status,'Истекло время боя');
}
{
 const {s,x}=initial(3,4,1111,'fire');enter(s,x);assert(G.retreat(s));assert(!s.run);assert(!R.enter(s,x.id));assert.equal(s.rifts.losses,1);
}
{
 const {s,x}=initial(0,0,387);
 const two=stone(G,s,0,0,328,'forest');
 s.rifts.auto=true;s.rifts.offline=true;s.rifts.offlineLeft=180;
 assert(R.toggleQueue(s,two.id));enter(s,x);assert(G.checkpoint(s,T));assert.equal(s.offlineTarget,':rift');
 const remote=load(s);assert(remote);
 const report=G.settleOffline(remote,T+36000000);assert(report.simulated>0&&report.simulated<=180);
 assert.equal(remote.rifts.offlineLeft,180-report.simulated);
 assert.equal(G.settleOffline(remote,T+36000000),null);
 assert.equal(G.settleOffline(remote,T-36000000),null);
 assert(load(remote));assert(remote.rifts.wins<=2);
 assert(remote.rifts.stones.length>=0);
 const clone=load(s);const onlineSeconds=report.simulated;
 for(let n=0;n<onlineSeconds;n+=.25)G.tick(clone,seed(1),.25);
 // R1.3 deliberately awards half XP offline. Keep parity checks for all other rewards.
 for(const k of ['gold','jp','kills','potions'])assert.equal(clone[k],remote[k],k+' online/offline');
 const totalXp=(engine,z)=>z.xp+Array.from({length:z.lv-1},(_,i)=>engine.need({lv:i+1})).reduce((a,b)=>a+b,0);
 assert.equal(report.xp,totalXp(G,remote)-totalXp(G,s),'reported offline XP');
 assert(report.xp>0,'fixture must earn offline XP');
 assert(totalXp(G,remote)<totalXp(G,clone),'R1.3 offline XP must be lower than online XP');
 // Independently replay the same saved fight in offline-reward mode to compare exact XP,
 // including per-award rounding and changes in level. Instrument only this test VM.
 const source=legacySource.toString('utf8');
 assert(source.includes('return {LivingWorld'),'offline QA instrumentation anchor');
 const QA=loadEngine(source.replace('return {LivingWorld','return {LivingWorld,offlineRewardStates'));
 const replay=QA.load(JSON.stringify(s));assert(replay);
 QA.offlineRewardStates.add(replay);
 try{for(let n=0;n<onlineSeconds;n+=.25)QA.tick(replay,seed(1),.25);}
 finally{QA.offlineRewardStates.delete(replay);}
 for(const k of ['lv','xp','gold','jp','kills','potions'])assert.equal(replay[k],remote[k],k+' offline replay');
 const activeXp=QA.fresh('XP QA'),offlineXp=QA.fresh('XP QA');
 QA.offlineRewardStates.add(offlineXp);
 try{assert.equal(QA.gain(activeXp,100),90);assert.equal(QA.gain(offlineXp,100),45);}
 finally{QA.offlineRewardStates.delete(offlineXp);}
}
for(const source of ['hunt','elite','dungeon','clear','boss','event']){
 const {s}=initial(5,2);assert(R.offer(s,source,s.lv,true));assert(!R.offer(s,source,1,true));
}
{
 const s=make(G,150,builds[2],2,0);
 for(const id of ['riftSeal','riftHeart','riftHourglass'])assert(F.grantRift(s,id,seed(1)));
 assert(load(s));assert.equal(s.echo.history[0].source,'riftRun');
 assert(F.equip(s,Object.keys(s.echo.items).at(-1)));
}
const singleModSeeds=new Map();
for(let seedCode=1;singleModSeeds.size<Object.keys(R.mods).length&&seedCode<4096;seedCode++){
 const [m]=R.modifiers({seed:seedCode,rarity:1});
 if(!singleModSeeds.has(m.id))singleModSeeds.set(m.id,seedCode);
}
assert.equal(singleModSeeds.size,Object.keys(R.mods).length);
const within=(a,b,delta=.001)=>assert(Math.abs(a-b)<=delta,a+' ≠ '+b);
for(const [id,seedCode] of singleModSeeds){
 const mod=R.mods[id],group=mod.group,ratio=1+mod.value/100;
 const setup=rarity=>{
  const {s,x}=initial(6,rarity,seedCode,'ice');
  enter(s,x);
  const sought={boss:'boss',cast:'boss',event:'trial',elite:'elite'}[group];
  if(sought)s.run.room=R.rooms(s.run).findIndex(row=>row.kind===sought);
  if(sought==='trial')assert(R.choose(s,true));
  else assert(R.begin(s));
  return s;
 };
 const s=setup(1),a=setup(0),q=R.rules(s),b=R.rules(a);
 const rareScale=1.04;
 assert.equal(s.fight.id,a.fight.id);
 switch(group){
  case 'hp':within(q.maxHp,b.maxHp*rareScale*ratio,2);break;
  case 'physical':case 'magic':within(R.hit(s,100,group==='magic',()=>1,false),100*ratio);break;
  case 'armor':within(q.armor,b.armor*ratio);break;
  case 'resist':within(q.resist,b.resist*ratio);break;
  case 'accuracy':{
   const evasion=G.combatTraits(s).evasion;
   assert(Math.max(0,evasion-q.aff.accuracy)<=evasion);break;
  }
  case 'evasion':{
   const e=G.enemies.find(e=>e.id===s.fight.id);
   assert(G.hitChance(s,e)<=G.hitChance(a,e));break;
  }
  case 'haste':within(q.interval,Math.max(.85,b.interval/ratio));break;
  case 'cast':{
   s.fight.bossNext=.25;
   G.tick(s,seed(1),.25);
   within(s.fight.telegraph,2/ratio);
   break;
  }
  case 'crit':
   within(R.hit(s,100,false,()=>0,true),145);
   within(R.hit(s,100,false,()=>1,true),100);
   break;
  case 'heal':s.hp=Math.floor(G.maxHp(s)/2);{
   const hp=s.hp;assert(G.potion(s));
   within(s.hp-hp,Math.ceil(G.maxHp(s)*.45*(2-ratio)));
   break;
  }
  case 'poison':{
   s.fight.riftPulse=.25;
   G.tick(s,seed(1),.25);
   assert(s.log.some(n=>n.startsWith('Порча разлома:')));
   break;
  }
  case 'elite':case 'event':within(q.atk,b.atk*rareScale*ratio);break;
  case 'boss':{
   s.fight.hp=s.fight.maxHp*.6;
   G.tick(s,seed(1),.25);
   assert.equal(s.fight.riftPhase,1);
   assert(s.fight.riftShield>s.fight.maxHp*.09);
   break;
  }
  case 'adds':assert.equal(R.rooms(s.run).length-R.rooms(a.run).length,mod.value);break;
  case 'mana':{
   s.mp=100;a.mp=100;G.tick(s,seed(1),.25);G.tick(a,seed(1),.25);
   within(s.mp-100,(a.mp-100)*(2-ratio));break;
  }
  case 'frost':case 'fire':
   s.fight.riftSkill=group==='frost'?'sig_frostseer':'sig_pyro';
   within(R.elementalRaw(s,100,true),100-mod.value);
   within(R.elementalRaw(s,100,false),100);
   break;
  case 'potion':s.hp--;assert(G.potion(s));assert.equal(s.fight.potionCd,5+mod.value);break;
  default:assert.fail(group);
 }
}
console.log(JSON.stringify({result:'PASS',routes:512,mods:seen.size,individualModifierChecks:singleModSeeds.size,types:Object.keys(R.themes).length,bosses:32,assets:new Set(riftArt).size,migrations:builds.length,sale:true,forge:true,save:true,offline:true}));

require('./rift-expedition-regression.cjs');
