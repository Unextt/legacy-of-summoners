'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {G,A,builds,make,stone,seed}=require('./v018-rifts-balance.cjs');
const {T,protectedState}=require('./merge-pwa-fixture.cjs');
const R=G.Rifts,F=G.Echo;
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
const riftArt=[...Array.from({length:6},(_,i)=>'assets/collection-frames/item-'+(i+1)+'.webp'),
  ...Object.values(R.themes).map(t=>'assets/battle-scene/backgrounds/world/region_'+t.zones[0]+'.webp'),
  ...Object.keys(G.bossCards).map(id=>'assets/boss-cards/'+id+'.webp')];
for(const path of riftArt)assert(available.has(path)&&fs.statSync(path).size>0,path);
for(const [i,build] of builds.entries()){
 const from=make(A,150,build,i%3,i),a=A.load(JSON.stringify(from)),b=load(from);
 assert(a&&b);
 assert.deepEqual(protectedState(a),protectedState(b),build.spec);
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
 for(const k of ['gold','jp','xp','kills','potions'])assert.equal(clone[k],remote[k],k+' online/offline');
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
console.log(JSON.stringify({result:'PASS',routes:512,mods:seen.size,types:Object.keys(R.themes).length,bosses:32,assets:new Set(riftArt).size,migrations:builds.length,sale:true,forge:true,save:true,offline:true}));
