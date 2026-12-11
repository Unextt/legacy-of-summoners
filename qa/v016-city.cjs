'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {loadEngine,fixture,T,GAME,get}=require('./merge-pwa-fixture.cjs');
const {hero,seed}=require('./r14-core.cjs');
const base='c28ff4396957d286f942b9f5f633ad8824405037';
const A=loadEngine(get(base)),G=loadEngine(fs.readFileSync(GAME));
const copy=x=>JSON.parse(JSON.stringify(x));
const rows=[];
function test(name,fn){rows.push({name,detail:fn(),status:'PASS'});console.log('PASS '+name);}
function full(){const s=fixture(G,'summoner','beast','dawn');s.cityStory=G.City.blank();G.City.scan(s);return s;}
function finish(s,rng,limit=600){
 let n=0;
 while(s.fight&&n<limit){if(s.hp<G.maxHp(s)*.45)G.potion(s);G.tick(s,rng,.5);n++;}
 return n/2;
}
test('legacy V9 preservation and idempotence',()=>{
 let profiles=0;
 for(const [path,p] of Object.entries(A.paths))for(const spec of p.specs)for(const race of Object.keys(A.races)){
  const s=fixture(A,path,spec,race,profiles++);
  s.questState={q1:{status:'claimed',progress:A.quests.q1.need},q2:{status:'active',progress:2}};
  s.clears={crypt:2};
  const old=A.load(JSON.stringify(s)),candidate=G.load(JSON.stringify(s));
  assert(old&&candidate,spec);
  for(const [key,value] of Object.entries(old)){
   if(['questState','log'].includes(key))continue;
   assert.deepEqual(copy(candidate[key]),copy(value),key);
  }
  for(const [id,value] of Object.entries(old.questState))assert.deepEqual(copy(candidate.questState[id]),copy(value),id);
  assert(G.City.ready(candidate,'q6')===false);
  assert.deepEqual(copy(G.load(JSON.stringify(candidate))),copy(candidate));
 }
 for(let version=1;version<=9;version++){
  const s=A.fresh('Версия '+version);s.version=version;
  assert(G.load(JSON.stringify(s)));
 }
 const s=full(),bad=copy(s);bad.cityStory.parcels={'gear:99':1};
 assert.equal(G.load(JSON.stringify(bad)),null);
 return {profiles,versions:9};
});
test('automatic acceptance and chain, manual claim, inventory overflow',()=>{
 const s=G.fresh('Герой');
 assert.equal(s.questState.q1.status,'active');
 for(let i=0;i<3;i++){assert(G.start(s,'rat'));finish(s,()=>.9);}
 assert(G.City.ready(s,'q1'));assert.equal(s.questState.q2.status,'active');assert.equal(s.questState['city-route-0'].progress,3);
 s.auto=true;assert.equal(G.City.claimAll(s),0);assert(G.City.ready(s,'q1'));s.auto=false;
 const gold=s.gold;assert.equal(G.City.claimAll(s),1);assert.equal(s.gold,gold+G.quests.q1.gold);assert.equal(G.City.claimAll(s),0);
 const b=full(),task=Object.keys(G.quests).find(id=>G.quests[id].reward==='choice');
 b.questState[task]={status:'active',progress:G.quests[task].need};
 assert.equal(G.claimQuest(b,task),false);G.City.claimAll(b);assert(G.City.ready(b,task));
 assert(G.claimQuest(b,task,'gear'));assert.equal(G.claimQuest(b,task,'pets'),false);
 const key='gear:'+G.quests[task].city;
 while(b.owned.length<G.ITEM_LIMIT)G.grantGear(b,'twig');
 assert.equal(G.Echo.open(b,'city/'+key,1),null);assert.equal(b.cityStory.parcels[key],1);
 assert(G.sellGear(b,b.owned.at(-1)));assert(G.Echo.open(b,'city/'+key,1,seed(15)));
 assert.equal(G.Echo.open(b,'city/'+key,1),null);
 assert(b.items[b.owned.at(-1)].favorite);
 return {questCount:Object.keys(G.quests).length};
});
test('all cities, ranks, title categories and parcels',()=>{
 const s=full();
 for(let i=0;i<14;i++){
  s.cityStory.reputation[i]=G.City.thresholds.at(-1);
  for(let r=1;r<6;r++){
   assert(G.City.claimRank(s,i,r,'stones'),i+':'+r);
   assert.equal(G.City.claimRank(s,i,r,'stones'),false);
  }
  assert(s.cityStory.titles.includes('region-'+i));
  const offer=G.City.merchant(s,i);assert(offer);
  const gold=s.gold;assert(G.City.buy(s,i));assert.equal(s.gold,gold-offer.price);
 }
 const kinds=Object.keys(G.City.parcelKinds);
 for(const kind of kinds){
  const key=kind+':0';
  if(!s.cityStory.parcels[key])s.cityStory.parcels[key]=1;
  const count=s.cityStory.parcels[key];
  assert(G.Echo.open(s,'city/'+key,1,seed(283)),kind);
  assert.equal(s.cityStory.parcels[key]||0,count-1);
 }
 for(let i=1;i<14;i++)assert(G.Echo.open(s,'city/treasure:'+i,1,seed(i)));
 for(const [id,title] of Object.entries(G.City.titles)){
  if(!s.cityStory.titles.includes(id))s.cityStory.titles.push(id);
  assert(G.City.equipTitle(s,id),id);
  for(const [k,n] of Object.entries(title.bonus))assert.equal(G.City.factor(s,k),1+n/100);
 }
 const hp=s.hp=1,mp=s.mp=1;
 assert(G.City.equipTitle(s,'region-13'));assert.equal(s.hp,hp);assert.equal(s.mp,mp);
 s.auto=true;assert.equal(G.City.equipTitle(s,null),false);s.auto=false;
 assert(G.City.equipTitle(s,null));assert.equal(s.hp,hp);assert.equal(s.mp,mp);
 return {cities:14,rankClaims:70,titleModels:Object.keys(G.City.titles).length,parcelKinds:kinds.length};
});
test('repeat guild and one-time reputation',()=>{
 const s=full(),id='guardWatch',q=G.guildContracts[id];delete s.guildBoard[id];delete s.guildBoard.wolfTrail;
 for(let cycle=0;cycle<2;cycle++){
  assert(G.guildAccept(s,id));s.guildBoard[id]=q.goal;assert(G.guildStatus(s,id).ready);
  assert(G.guildClaim(s,id));assert.equal(s.cityStory.reputation[0],45);
  assert.equal(G.guildClaim(s,id),false);
 }
 const p='wolfTrail';s.cards.wolf=5;s.echo.cards.wolf=[1,0,0];assert(G.guildAccept(s,p));assert(!G.guildStatus(s,p).ready);
 s.cards.wolf++;assert(G.guildClaim(s,p));assert.equal(s.cards.wolf,1);assert.equal(s.echo.cards.wolf[0],1);
 const supply='city-contract-supply-0',order=G.guildContracts[supply];
 const stock=s[order.supply]=order.goal;
 assert(G.guildAccept(s,supply));assert(G.guildStatus(s,supply).ready);
 assert(G.guildClaim(s,supply));assert.equal(s[order.supply],stock-order.goal);
 assert(G.guildAccept(s,supply));assert.equal(G.guildStatus(s,supply).ready,false);
 const training='city-contract-petGrowth-0';assert(G.guildAccept(s,training));
 G.City.event(s,'petGrowth',0,3);assert(G.guildStatus(s,training).ready);
 const hero='city-contract-heroic-13',quest=G.guildContracts[hero];
 assert(G.guildAccept(s,hero));s.guildBoard[hero]=6;assert(G.guildClaim(s,hero));
 assert(s.cityStory.titles.includes('guild-legend'));
 const cardTrade=Object.entries(G.tradeGoods).filter(([,q])=>q.pet);
 for(const [,trade] of cardTrade){
  const q=Object.values(G.guildContracts).find(q=>q.pet===trade.pet);
  assert(q.gold<.9*trade.base*q.goal);
 }
 for(const q of Object.values(G.guildContracts).filter(q=>q.supply))assert(q.gold<.9*G.tradeGoods[q.supply].base*q.goal);
 return {contracts:Object.keys(G.guildContracts).length};
});
test('manual/auto/offline through actual combat',()=>{
 const situation=()=>{
  const s=hero(G,12,['mage','chaos'],'dawn');s.farm.stopHp=5;s.farm.stopFull=false;s.farm.stopRare=false;s.potions=4;return s;
 };
 const manual=situation();
 for(let n=0;n<3;n++){assert(G.start(manual,'rat'));finish(manual,seed(n+20));}
 assert(G.City.ready(manual,'q1'));
 const auto=situation();assert(G.startOfflineHunt(auto,'rat').ok);const random=seed(2);
 for(let i=0;i<400&&auto.kills<3&&auto.fight;i++)G.tick(auto,random,.25);
 assert(G.City.ready(auto,'q1'));assert.equal(auto.questState.q1.status,'active');
 const offline=situation();assert(G.startOfflineHunt(offline,'rat').ok);assert(G.checkpoint(offline,T));
 const report=G.settleOffline(offline,T+90000,seed(2));
 assert(report.kills>=3);assert(report.questsReady.includes('q1'));assert.equal(offline.questState.q1.status,'active');
 assert.equal(G.settleOffline(offline,T+90000,seed(2)),null);
 return {manual:manual.kills,auto:auto.kills,offline:report.kills,ready:report.questsReady};
});
test('every quest completion and claim obeys its own event and amount',()=>{
 let checked=0;
 for(const [id,q] of Object.entries(G.quests)){
  const s=full();s.questState[id]={status:'active',progress:0};
  G.City.event(s,q.type,'unrelated');
  assert.equal(s.questState[id].progress,0,id);
  G.City.event(s,q.type,q.target,q.need);
  assert(G.City.ready(s,id),id);
  G.City.event(s,q.type,q.target,q.need);
  assert.equal(s.questState[id].progress,q.need,id);
  s.zone=(q.city+1)%G.cities.length;
  assert(G.claimQuest(s,id,'stones'),id);
  assert.equal(G.claimQuest(s,id,'forge'),false,id);
  checked++;
 }
 return {checked};
});
test('equipped title changes actual hero statistics and battle rewards',()=>{
 const s=G.fresh('Бонусы');
 s.cityStory.titles.push('region-5','region-0','region-13');
 const baseHp=G.maxHp(s),baseMp=G.maxMp(s);
 assert(G.City.equipTitle(s,'region-5'));
 assert.equal(G.maxHp(s),Math.floor(baseHp*1.04));
 assert.equal(G.maxMp(s),baseMp);
 assert(G.City.equipTitle(s,'region-13'));
 assert.equal(G.maxHp(s),Math.floor(baseHp*1.03));
 assert.equal(G.maxMp(s),Math.floor(baseMp*1.03));
 const a=hero(G,12,['mage','chaos'],'dawn'),b=hero(G,12,['mage','chaos'],'dawn');
 b.cityStory.titles.push('region-0');assert(G.City.equipTitle(b,'region-0'));
 for(const hero of [a,b]){assert(G.start(hero,'rat'));finish(hero,seed(22));}
 assert(b.xp>=a.xp);assert.equal(a.jp,b.jp);assert.equal(a.gold,b.gold);
 return {baseHp,baseMp,activeOnly:true,rewardXp:[a.xp,b.xp]};
});
test('old source integrity and decoded runtime asset dimensions',()=>{
 const old=get(base,'sw.js').toString(),newer=fs.readFileSync('sw.js','utf8');
 const entries=s=>JSON.parse(s.match(/const ENTRIES = (\[[^\n]+\]);/)[1]);
 const before=entries(old),after=entries(newer),newPaths=after.filter(a=>a.path.startsWith('assets/city/'));
 assert.equal(before.length,678);assert.equal(after.length,693);assert.equal(newPaths.length,15);
 const changed=new Set(['index.html','manifest.webmanifest','pwa.js','r10e-assets.js',GAME]);
 const map=new Map(after.map(a=>[a.path,a]));
 for(const e of before)if(!changed.has(e.path))assert.deepEqual(map.get(e.path),e,e.path);
 return {original:678,added:newPaths.length,retainedChecksums:before.length-changed.size};
});
const out='qa-output/v016';
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(out+'/core.json',JSON.stringify({base,rows},null,2)+'\n');
