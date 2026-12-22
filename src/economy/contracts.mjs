import { petMeta } from '../data/companions.mjs';
import { dungeons } from '../data/regions.mjs';
import { City } from '../quests/city.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { MARKET_PERIOD, tradeGoods, traders, storageGoods, WAREHOUSE_LIMIT } from '../data/trade.mjs';
import { goodsCount, changeGoods, safeTrade, warehouseUsed } from '../economy/trade.mjs';
import { guildContracts, guildLegacyGold, guildDungeonId, guildHuntId } from '../data/contracts.mjs';
import { WorldEconomy } from '../economy/market.mjs';
import { openZone, note } from '../core/profile.mjs';
import { offlineRewardStates } from '../combat/battle.mjs';
// rules
function guildLoad(raw){
 const board={};
 for(const [id,q] of Object.entries(guildContracts)){
  const value=raw?.[id];
  if(value==='claimed')board[id]=value;
  if((value==='legacy-ready'||value==='ready')&&Object.hasOwn(guildLegacyGold,id))board[id]='legacy-ready';
  if(value==='active')board[id]=0;
  if(Number.isSafeInteger(value)&&value>=0&&value<=(q.type==='heroic'?6:q.goal)&&!(q.type==='heroic'&&value===3))board[id]=q.pet||q.supply?0:value;
 }
 return board;
}
function guildStatus(s,id){
 if(!Object.hasOwn(guildContracts,id))return null;
 const q=guildContracts[id],value=s.guildBoard[id],legacy=value==='legacy-ready';
 const claimed=value==='claimed';
 const supply=q.supply?goodsCount(s,q.supply):q.pet?s.cards[q.pet]-(s.echo.cards[q.pet]?.reduce((sum,n)=>sum+n,0)||0):0;
 const progress=claimed||legacy?q.goal:value===undefined?0:q.pet||q.supply?Math.min(q.goal,supply):q.type==='heroic'?(value&3)+(value>>2):value;
 const ready=progress===q.goal&&!claimed,gold=legacy?guildLegacyGold[id]:q.gold;
 const d=q.dungeon?dungeons[q.dungeon]:null;
 const available=openZone(s,q.zone)&&(!d||s.lv>=d.lv&&(!d.requires||!!s.clears[d.requires]));
 return {progress,accepted:value!==undefined,claimed,ready,available,gold,legacy};
}
function guildAccept(s,id){
 const status=guildStatus(s,id);
 if(!City.idle(s)||!status?.available||status.accepted&&!status.claimed)return false;
 s.guildBoard[id]=0;
 return true;
}
function guildRecord(s,last,enemy){
 const heroic='city-contract-heroic-'+enemy.zone,stage=s.guildBoard[heroic],q=guildContracts[heroic];
 if(Number.isSafeInteger(stage)){
  if(last.dungeon===q.dungeon&&last.cleared&&(stage&3)<2)s.guildBoard[heroic]++;
  if(!last.dungeon&&enemy.boss&&stage<4)s.guildBoard[heroic]+=4;
 }
 let id;
 if(last.dungeon){
  if(!last.cleared)return;
  id=guildDungeonId(last.dungeon);
 }else{
  if(enemy.boss||enemy.dungeonOnly||last.elite||last.tame)return;
  id=guildHuntId(enemy.zone);
 }
 const progress=s.guildBoard[id];
 if(Number.isSafeInteger(progress)&&progress<guildContracts[id].goal)s.guildBoard[id]++;
}
function guildClaim(s,id){
 const status=guildStatus(s,id);
 if(!City.idle(s)||!status?.ready||s.gold>Number.MAX_SAFE_INTEGER-status.gold)return false;
 const q=guildContracts[id];
 if(q.pet&&!status.legacy)s.cards[q.pet]-=q.goal;
 if(q.supply)changeGoods(s,q.supply,-q.goal);
 s.guildBoard[id]='claimed';
 s.gold+=status.gold;
 City.first(s,'guild',id,45);
 if(id==='city-contract-heroic-13')City.scan(s);
 return true;
}


const buyerOrderSpecs={potions:2,cubes:1,cardWolf:1};
function buyerOrdersLoad(raw,cycle){
 return Object.fromEntries(Object.keys(buyerOrderSpecs).filter(key=>raw?.[key]===cycle).map(key=>[key,cycle]));
}
function buyerOrder(s,key){
 if(!Object.hasOwn(buyerOrderSpecs,key))return null;
 const cycle=Math.floor(s.marketTime/MARKET_PERIOD),qty=buyerOrderSpecs[key];
 const listing=Math.floor(tradeGoods[key].base*.70),fee=Math.max(1,Math.ceil(listing*.05));
 const gold=(listing-fee*2)*qty;
 const buyer=traders[((cycle%traders.length)+Object.keys(buyerOrderSpecs).indexOf(key))%traders.length];
 const sold=s.buyerOrders[key]===cycle,owned=goodsCount(s,key);
 return {qty,gold,buyer,cycle,sold,owned,can:safeTrade(s)&&!sold&&owned>=qty&&s.gold<=Number.MAX_SAFE_INTEGER-gold};
}
function sellBuyerOrder(s,key,cycle){
 const order=buyerOrder(s,key);
 if(!order?.can||order.cycle!==cycle)return false;
 changeGoods(s,key,-order.qty);
 s.gold+=order.gold;
 s.buyerOrders[key]=cycle;
 return true;
}

const battleCues=new WeakMap();
function markBattleCue(s,kind,text){
 if(offlineRewardStates.has(s))return;
 const fight=s.fight, cues=battleCues.get(fight)||{};
 cues[kind]={text,until:fight.elapsed+1.75};
 battleCues.set(fight,cues);
}
function getBattleCues(s){
 const fight=s.fight;
 return Object.entries(battleCues.get(fight)||{}).filter(([,cue])=>cue.until>fight.elapsed);
}

function marketQuote(s,k){if(!Object.hasOwn(tradeGoods,k))return null;const idx=Object.keys(tradeGoods).indexOf(k),cycle=Math.floor(s.marketTime/MARKET_PERIOD),mix=((cycle%997)*37+idx*19)%31;const base=tradeGoods[k].base;const q={price:Math.ceil(base*(.90+mix/100)),stock:Math.max(0,2+(cycle+idx)%4-(s.marketStock[k]||0)),seller:traders[(cycle+idx)%traders.length],cycle};const a=tradeGoods[k];
 if(a.petZone!==undefined){
  const unlocked=s.lv>=a.level&&openZone(s,a.petZone)&&(!a.boss||s.bosses.includes(a.boss));
  return {...q,price:Math.ceil(petMeta[a.pet].price*(1.10+mix/100)),stock:unlocked&&!s.marketStock[k]?1:0,locked:!unlocked};
 }
return s.worldEconomy?.rows?WorldEconomy.heroQuote(s,idx,q,90+mix):q;}
function marketBuy(s,k){const q=marketQuote(s,k);if(!safeTrade(s)||!q||!q.stock||s.gold<q.price)return false;if(s.worldEconomy?.rows&&tradeGoods[k].petZone===undefined){const next=WorldEconomy.heroBuy(s,q,k);if(!next)return false;s.worldEconomy=next;}s.gold-=q.price;s.marketStock[k]=(s.marketStock[k]||0)+1;changeGoods(s,k,1);return true;}
const MARKET_LOT_LIMIT=30, MARKET_SALE_SECONDS=180;
function marketPost(s,k,rate=100,qty=1){
 if(!safeTrade(s)||!Object.hasOwn(tradeGoods,k)||![70,85,100].includes(rate)||!Number.isSafeInteger(qty)||qty<1||goodsCount(s,k)<qty||s.listings.length>=MARKET_LOT_LIMIT)return false;
 const price=Math.floor(tradeGoods[k].base*rate/100)*qty,fee=Math.max(1,Math.ceil(price*.05));
 if(!Number.isSafeInteger(price)||price>1e12||s.marketIncome+s.listings.reduce((n,a)=>n+a.price,0)+price>1e12||s.gold<fee)return false;
 const l={id:s.listingSeq,key:k,price,rate,qty,due:s.marketTime+MARKET_SALE_SECONDS};
 if(s.worldEconomy?.rows&&tradeGoods[k].petZone===undefined){const next=WorldEconomy.reserve(s,l);if(!next)return false;l.worldBuyer=next.reservations.find(a=>a[0]===l.id)[1];s.worldEconomy=next;}
 s.gold-=fee;changeGoods(s,k,-qty);s.listingSeq++;s.listings.push(l);return true;
}
function marketCancel(s,id){if(!safeTrade(s)||!Number.isSafeInteger(id))return false;const i=s.listings.findIndex(a=>a.id===id);if(i<0)return false;const [a]=s.listings.splice(i,1);s.worldEconomy=WorldEconomy.release(s.worldEconomy,a,false);changeGoods(s,a.key,a.qty??1);return true;}
function marketCollect(s){if(!safeTrade(s)||!s.marketIncome)return false;s.gold+=s.marketIncome;s.marketIncome=0;return true;}
function soulExchange(s){if(!safeTrade(s)||s.souls<20)return false;s.souls-=20;s.gold+=40;return true;}
function villageRest(s){if(!safeTrade(s)||s.village<=0||s.souls<10||(s.hp>=maxHp(s)&&s.mp>=maxMp(s)&&s.stamina>=100))return false;s.souls-=10;s.hp=maxHp(s);s.mp=maxMp(s);s.stamina=Math.min(100,s.stamina+25);return true;}
const premium={stabilizer:{name:'Стабилизатор выносливости',price:3,duration:180},village:{name:'Пропуск в Скрытую деревню',price:6,duration:1800},lootBoost:{name:'Усилитель добычи',price:4,duration:180}};
function marketTick(s,dt){const old=Math.floor(s.marketTime/MARKET_PERIOD);s.marketTime+=dt;if(Math.floor(s.marketTime/MARKET_PERIOD)!==old)s.marketStock={};if(s.listings.length){s.listings=s.listings.filter(a=>{if(a.due>s.marketTime)return true;const tax=Math.ceil(a.price*.05);s.worldEconomy=WorldEconomy.release(s.worldEconomy,a,true);s.marketIncome+=a.price-tax;note(s,'Аукцион: продано '+tradeGoods[a.key].name+' ×'+(a.qty??1)+' за '+(a.price-tax)+' золота после налога.');return false;});}}
function economyTick(s,dt){marketTick(s,dt);for(const k of Object.keys(premium))s[k]=Math.max(0,s[k]-dt);if(!s.fight&&!s.run)s.stamina=Math.min(100,s.stamina+dt*(s.village>0?.4:.1));}
function economyReward(s,e){const rested=s.stamina>=5;if(rested&&!s.stabilizer)s.stamina-=5;const mult=rested?1.2:1;s.souls+=Math.max(1,Math.ceil(e.lv/3))*(e.boss?3:1);return mult;}
function validEconomy(s){const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),int=(v,m=1e12)=>Number.isSafeInteger(v)&&v>=0&&v<=m,num=(v,m)=>Number.isFinite(v)&&v>=0&&v<=m;if(!num(s.stamina,100)||!num(s.marketTime,1e12)||!int(s.souls)||!int(s.marketIncome)||!int(s.listingSeq)||s.listingSeq<1||!obj(s.marketStock)||!obj(s.warehouse)||!Array.isArray(s.listings)||s.listings.length>MARKET_LOT_LIMIT)return false;for(const [k,a] of Object.entries(premium))if(!num(s[k],a.duration))return false;for(const [k,v] of Object.entries(s.marketStock)){if(!Object.hasOwn(tradeGoods,k)||!int(v,5)||v>2+(Math.floor(s.marketTime/MARKET_PERIOD)+Object.keys(tradeGoods).indexOf(k))%4)return false;}for(const [k,v] of Object.entries(s.warehouse))if(!Object.hasOwn(storageGoods,k)||!int(v,WAREHOUSE_LIMIT)||v<1)return false;if(warehouseUsed(s)>WAREHOUSE_LIMIT)return false;const ids=new Set();for(const a of s.listings){if(!obj(a)||!Object.hasOwn(tradeGoods,a.key)||!int(a.id)||a.id<1||a.id>=s.listingSeq||ids.has(a.id)||![70,85,100].includes(a.rate)||!int(a.qty??1)||!(a.qty??1)||!int(a.price)||a.price!==Math.floor(tradeGoods[a.key].base*a.rate/100)*(a.qty??1)||!num(a.due,1e12)||a.due<=s.marketTime||a.due>s.marketTime+180)return false;ids.add(a.id);}return true;}


// R09 — optional automation; a saved checkpoint is consumed once per local save timeline.
const OFFLINE_LIMIT=7200,TRADE_OFFLINE_LIMIT=86400;
export { markBattleCue, OFFLINE_LIMIT, TRADE_OFFLINE_LIMIT, marketTick, guildStatus, marketQuote, guildRecord, economyReward, economyTick, premium, guildLoad, buyerOrdersLoad, validEconomy, guildAccept, guildClaim, buyerOrderSpecs, buyerOrder, sellBuyerOrder, getBattleCues, marketBuy, marketPost, marketCancel, marketCollect, soulExchange, villageRest };
