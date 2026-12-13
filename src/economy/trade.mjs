import { storageGoods, WAREHOUSE_LIMIT } from '../data/trade.mjs';
// rules
const economyDefaults=()=>({stamina:100,stabilizer:0,village:0,lootBoost:0,souls:0,marketTime:0,marketStock:{},listings:[],listingSeq:1,marketIncome:0,warehouse:{}});
const safeTrade=s=>!s.fight&&!s.run;
function goodsCount(s,k){const a=storageGoods[k];return !Object.hasOwn(storageGoods,k)?0:a.pet?s.cards[a.pet]-(s.echo?.cards[a.pet]?.reduce((sum,n)=>sum+n,0)||0):s[k];}
function changeGoods(s,k,n){const a=storageGoods[k];if(a.pet)s.cards[a.pet]+=n;else s[k]+=n;}
const warehouseUsed=s=>Object.values(s.warehouse).reduce((a,b)=>a+b,0);
function warehouseMove(s,k,n,deposit=true){if(!safeTrade(s)||!Object.hasOwn(storageGoods,k)||!Number.isSafeInteger(n)||n<1||n>WAREHOUSE_LIMIT)return false;const v=s.warehouse[k]||0;if(deposit?(goodsCount(s,k)<n||warehouseUsed(s)+n>WAREHOUSE_LIMIT):v<n)return false;changeGoods(s,k,deposit?-n:n);s.warehouse[k]=v+(deposit?n:-n);if(!s.warehouse[k])delete s.warehouse[k];return true;}
export { goodsCount, changeGoods, safeTrade, warehouseUsed, economyDefaults, warehouseMove };
