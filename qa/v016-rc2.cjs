'use strict';
const fs=require('node:fs');
const {loadEngine,get,GAME}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME)),A=loadEngine(get('be369732f63519897e714b38c832f1031ef40504'));
const result=(()=>{
const assert=(ok,msg)=>{if(!ok)throw Error(msg);};
const stats={cities:0,regularDiscounts:0,supplyContracts:0,gearChests:0,rankClaims:0,repeatedClaims:0,rankPotential:[]};
const fresh=()=>{const s=G.fresh('RC2 audit','dawn');s.lv=150;s.gold=100000;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);G.City.scan(s);return s;};
assert(G.CITY_POTION_DROP===.12,'Potion chance changed');
assert(Object.keys(G.quests).length===88&&Object.keys(G.guildContracts).length===139&&Object.keys(G.City.titles).length===35,'Catalog changed');
for(let i=0;i<G.cities.length;i++){
 const s=fresh();s.cityStory.reputation[i]=G.City.thresholds[5];const offer=G.City.merchant(s,i);
 assert(offer,'Missing merchant '+i);const prior=A.City.merchant(s,i);
 if(Object.hasOwn(G.tradeGoods,offer.key)){
  const base=G.tradeGoods[offer.key].base,net=base-2*Math.max(1,Math.ceil(base*.05));
  assert(offer.price<base&&offer.price>=net,'Merchant discount/arbitrage '+i);
  assert(offer.price<prior.price,'Merchant not improved '+i);stats.regularDiscounts++;
  for(const q of Object.values(G.guildContracts).filter(q=>q.supply===offer.key))assert(offer.price*q.goal>=q.gold,'Supply arbitrage '+i);
 }
 const money=s.gold,n=s[offer.key];assert(G.City.buy(s,i)&&s.gold===money-offer.price&&s[offer.key]===n+1,'Merchant purchase '+i);
 for(let rank=1;rank<=5;rank++){
  const option=G.City.rankReward(i,rank)==='choice'?'gear':undefined;
  assert(G.City.claimRank(s,i,rank,option),'Rank claim '+i+':'+rank);
  assert(!G.City.claimRank(s,i,rank,option),'Rank duplication '+i+':'+rank);stats.rankClaims++;
 }
 const before=[...s.owned];s.cityStory.parcels['gear:'+i]=1;
 const loot=G.City.openParcel(s,'gear:'+i,()=>0);
 assert(loot&&s.owned.length===before.length+1,'Gear opening '+i);
 const id=s.owned.find(id=>!before.includes(id));
 assert(id!=='twig'&&G.gearFor(id).name!==G.gear.twig.name,'Starter twig in reward '+i);stats.gearChests++;
 const q=Object.values(G.quests).filter(q=>q.city===i),contracts=Object.values(G.guildContracts).filter(q=>q.zone===i),dungeons=Object.values(G.dungeons).filter(d=>d.zone===i);
 const potential=q.reduce((n,q)=>n+(['boss','clear'].includes(q.type)?65:45),0)+contracts.length*45+dungeons.length*75+85;
 assert(potential>=G.City.thresholds[5],'Insufficient rep '+i);stats.rankPotential.push(potential);stats.cities++;
}
for(const [id,q] of Object.entries(G.guildContracts).filter(([,q])=>q.supply)){
 const s=fresh();s[q.supply]=q.goal*2;
 assert(G.guildAccept(s,id),'Accept '+id);
 const gold=s.gold;assert(G.guildClaim(s,id)&&s[q.supply]===q.goal&&s.gold===gold+q.gold,'Claim '+id);
 const rep=s.cityStory.reputation[q.zone];assert(!G.guildClaim(s,id),'Double claim '+id);
 assert(G.guildAccept(s,id)&&G.guildClaim(s,id)&&s[q.supply]===0&&s.cityStory.reputation[q.zone]===rep,'Repeat rep '+id);
 assert(G.guildAccept(s,id)&&!G.guildClaim(s,id),'Supply without items '+id);stats.supplyContracts++;stats.repeatedClaims++;
}
return stats;
})();
fs.mkdirSync('qa-output/v016',{recursive:true});fs.writeFileSync('qa-output/v016/rc2-economy.json',JSON.stringify(result,null,2)+'\n');console.log('PASS RC2 economy '+JSON.stringify(result));
