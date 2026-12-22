import { MAX_LEVEL } from '../data/catalog.mjs';
import { need } from '../characters/stats.mjs';
import { tradeGoods } from '../data/trade.mjs';
import { LivingWorld } from '../world/population.mjs';
import { WorldChat } from '../chat/world.mjs';
// rules

/* WORLD.3 DEV-2: shared exchange, reserved virtual buyers, bounded prices. */
const WorldEconomy=(()=>{
 const SCHEMA=2, STEP=LivingWorld.SLOT, CATCHUP=96, HISTORY=24, DEALS=24, CAP=1000000000;
 const keys=Object.keys(tradeGoods).filter(k=>tradeGoods[k].petZone===undefined),base=keys.map(k=>tradeGoods[k].base),N=keys.length;
 const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
 const mix=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
 const roll=(seed,slot,i,salt)=>mix(seed^mix(slot>>>0)^mix(Math.floor(slot/4294967296))^Math.imul(i+1,0x9e3779b1)^salt);
 const blank=()=>({schema:SCHEMA,cursor:null,rows:null,prices:base.map(()=>100),volume:base.map(()=>0),history:[],reservations:[],pending:null,heroBuys:0,heroSales:0,noticeSlot:null});
 const initial=w=>LivingWorld.players(w).map((p,i)=>[100+p.level*25+roll(w.seed,0,i,37)%500,0,0,...keys.map((_,j)=>1+roll(w.seed,j,i,92)%6)]);
 function restore(raw,w,listings=[]){
  if(raw===undefined)return listings.some(l=>l.worldBuyer!==undefined)?null:blank();
  if(!raw||![1,SCHEMA].includes(raw.schema)||!Array.isArray(raw.prices)||raw.prices.length!==N||raw.prices.some(x=>!int(x,90,120))||!Array.isArray(raw.volume)||raw.volume.length!==N||raw.volume.some(x=>!int(x,0,CAP))||!Array.isArray(raw.history)||raw.history.length>HISTORY)return null;
  if(raw.cursor===null){if(listings.some(l=>l.worldBuyer!==undefined)||raw.rows!==null||raw.history.length||raw.volume.some(Boolean)||raw.prices.some(x=>x!==100)||raw.schema===SCHEMA&&(!Array.isArray(raw.reservations)||raw.reservations.length||raw.pending!==null||raw.heroBuys!==0||raw.heroSales!==0||raw.noticeSlot!==null))return null;return blank();}
  if(!int(raw.cursor,0,Math.floor(Number.MAX_SAFE_INTEGER/STEP))||w.cursor===null||raw.cursor>w.cursor||!Array.isArray(raw.rows)||raw.rows.length!==w.count||raw.rows.some(r=>!Array.isArray(r)||r.length!==N+3||r.some(x=>!int(x,0,CAP))))return null;
  let last=-1;for(const h of raw.history){if(!Array.isArray(h)||h.length!==6||!int(h[0],last<0?0:last,raw.cursor)||!int(h[1],0,N-1)||!int(h[2],raw.schema===1?0:-1,w.count-1)||!int(h[3],raw.schema===1?0:-1,w.count-1)||h[2]===h[3]||!int(h[4],h[2]===-1?Math.floor(base[h[1]]*.7):Math.ceil(base[h[1]]*.9),Math.ceil(base[h[1]]*1.2))||!int(h[5],1,h[2]===-1?CAP:1))return null;last=h[0];}
  const reservations=raw.schema===1?[]:raw.reservations,pending=raw.schema===1?null:raw.pending,heroBuys=raw.schema===1?0:raw.heroBuys,heroSales=raw.schema===1?0:raw.heroSales,noticeSlot=raw.schema===1?null:raw.noticeSlot;
  if(!Array.isArray(reservations)||reservations.length>30*w.count||!int(heroBuys,0,CAP)||!int(heroSales,0,CAP)||!(noticeSlot===null||int(noticeSlot,0,Math.floor(Number.MAX_SAFE_INTEGER/WorldChat.STEP))))return null;
  const lots=new Map(),holds=new Map(),pairs=new Set();
  for(const a of reservations){
   if(!Array.isArray(a)||![4,5].includes(a.length)||!int(a[0],1,1e12)||!int(a[1],0,w.count-1)||!int(a[2],0,N-1)||!int(a[3],1,CAP)||!int(a[4]??1,1,CAP))return null;
   const l=listings.find(x=>x.id===a[0]),qty=a[4]??1,pair=a[0]+':'+a[1];
   if(!l||l.key!==keys[a[2]]||l.worldBuyer===undefined||a[3]!==l.price/(l.qty??1)*qty||pairs.has(pair))return null;
   pairs.add(pair);
   const lot=lots.get(l.id)||[0,0,a[1]];lot[0]+=a[3];lot[1]+=qty;lots.set(l.id,lot);
   const hold=holds.get(a[1])||[0,...base.map(()=>0)];hold[0]+=a[3];hold[a[2]+1]+=qty;holds.set(a[1],hold);
  }
  for(const l of listings){const a=lots.get(l.id);if(l.worldBuyer!==undefined&&(!a||a[0]!==l.price||a[1]!== (l.qty??1)||a[2]!==l.worldBuyer))return null;}
  for(const [i,h] of holds){if(raw.rows[i][0]+h[0]>CAP||keys.some((_,j)=>raw.rows[i][j+3]+h[j+1]>CAP))return null;}
  if(pending!==null&&(!Array.isArray(pending)||pending.length!==4||!['buy','sale'].includes(pending[0])||!int(pending[1],0,N-1)||!int(pending[2],0,w.count-1)||!int(pending[3],Math.floor(base[pending[1]]*.7),Math.ceil(base[pending[1]]*1.2))))return null;
  return {schema:SCHEMA,cursor:raw.cursor,rows:raw.rows.map(r=>r.slice()),prices:raw.prices.slice(),volume:raw.volume.slice(),history:raw.history.map(h=>h.slice()),reservations:reservations.map(a=>a.slice()),pending:pending?.slice()||null,heroBuys,heroSales,noticeSlot};
 }
 function reserved(e,i,j=null){return e.reservations.reduce((n,a)=>n+(a[1]===i?(j===null?a[3]:a[2]===j?(a[4]??1):0):0),0);}
 const rosterCache=new WeakMap();
 function roster(w){let p=rosterCache.get(w);if(!p){p=LivingWorld.players(w);rosterCache.set(w,p);}return p;}
 const quoteCache=new WeakMap();
 function heroQuote(s,j,q,legacyIndex){
  const e=s.worldEconomy,w=s.livingWorld,key=[j,q.cycle,s.marketStock[keys[j]]||0].join(':');let c=quoteCache.get(e);if(!c){c=new Map();quoteCache.set(e,c);}if(c.has(key))return c.get(key);if(c.size>=40)c.clear();const price=Math.ceil(base[j]*(3*legacyIndex+e.prices[j])/400),players=roster(w);
  const pool=e.rows.map((r,i)=>i).filter(i=>e.rows[i][j+3]>0&&e.rows[i][0]+reserved(e,i)<=CAP-price);
  if(!pool.length){const out={...q,price,stock:0,seller:'Нет предложений',sellerId:null};c.set(key,out);return out;}
  const i=pool[roll(w.seed,q.cycle,j,103+(s.marketStock[keys[j]]||0))%pool.length],supply=pool.reduce((n,i)=>n+e.rows[i][j+3],0);
  const out={...q,price,stock:Math.min(q.stock,supply),seller:players[i].name,sellerId:players[i].id};c.set(key,out);return out;
 }
 function record(e,rows,j,seller,buyer,price,pending,qty=1){
  const volume=e.volume.slice();volume[j]=Math.min(CAP,volume[j]+qty);
  return {...e,rows,volume,history:[...e.history,[e.cursor,j,seller,buyer,price,qty]].slice(-HISTORY),pending,heroBuys:Math.min(CAP,e.heroBuys+(buyer===-1?1:0)),heroSales:Math.min(CAP,e.heroSales+(seller===-1?1:0))};
 }
 function heroBuy(s,q,k){
  const e=s.worldEconomy,j=keys.indexOf(k),i=roster(s.livingWorld).findIndex(p=>p.id===q.sellerId);
  if(i<0||j<0||!e.rows[i][j+3]||e.rows[i][0]+reserved(e,i)>CAP-q.price)return null;
  const rows=e.rows.slice(),r=rows[i]=rows[i].slice();r[0]+=q.price;r[j+3]--;r[2]=Math.min(CAP,r[2]+1);
  return record(e,rows,j,i,-1,q.price,['buy',j,i,q.price]);
 }
 function reserve(s,l){
  const e=s.worldEconomy,j=keys.indexOf(l.key),qty=l.qty??1,unit=l.price/qty;
  if(j<0||!int(qty,1,CAP)||!int(unit,1,base[j]))return null;
  const pool=e.rows.map((r,i)=>({i,cap:Math.min(Math.floor(r[0]/unit),CAP-r[j+3]-reserved(e,i,j))})).filter(x=>x.cap>0);
  const single=pool.filter(x=>x.cap>=qty),seed=roll(s.livingWorld.seed,e.cursor,l.id,0x71a1);
  const order=single.length?[single[seed%single.length]]:pool.map((_,n)=>pool[(n+seed%pool.length)%pool.length]);
  const rows=e.rows.slice(),reservations=e.reservations.slice();let left=qty;
  for(const {i,cap} of order){
   const take=Math.min(left,cap),r=rows[i]=rows[i].slice(),price=take*unit;
   r[0]-=price;reservations.push(take===1?[l.id,i,j,price]:[l.id,i,j,price,take]);left-=take;
   if(!left)break;
  }
  return left?null:{...e,rows,reservations};
 }
 function release(e,l,sold){
  if(!e?.rows)return e;
  const held=e.reservations.filter(x=>x[0]===l.id);if(!held.length)return e;
  const rows=e.rows.slice();let next={...e,rows,reservations:e.reservations.filter(x=>x[0]!==l.id)};
  for(const [,i,j,price,q] of held){
   const qty=q??1,r=rows[i]=rows[i].slice();if(!sold){r[0]+=price;continue;}
   r[j+3]+=qty;r[1]=Math.min(CAP,r[1]+1);next=record(next,rows,j,-1,i,price/qty,['sale',j,i,price/qty],qty);
  }
  return next;
 }
 function linkChat(e,previous,c,w,now){
  const slot=Math.floor(now/WorldChat.STEP),event=e.pending,changed=e.cursor!==previous.cursor&&e.history.length>0&&e.volume.some((v,i)=>v!==previous.volume[i]);
  if(!event&&!changed)return {economy:e,chat:c};
  let next={...e,pending:null};if(!c.enabled||c.cursor===null||slot<c.cursor||slot===e.noticeSlot||now<(c.rows.at(-1)?.[0]??0))return {economy:next,chat:c};
  const h=e.history.at(-1),j=event?event[1]:h[1],i=event?event[2]:h[2],price=event?event[3]:h[4];if(i<0)return {economy:next,chat:c};
  const name=tradeGoods[keys[j]].name;
  let msg=event?(event[0]==='buy'?'Продажа герою: ':'Покупка у героя: ')+name+' за '+price+' золота.':'На бирже сделка: '+name+' за '+price+' золота.';
  if(!event&&e.cursor%4===0){const leader=e.rows.reduce((best,r,k)=>r[2]>e.rows[best][2]?k:best,0);msg='Лидер продаж на бирже: '+roster(w)[leader].name+' ('+e.rows[leader][2]+' сделок).';}
  if(c.rows.some(r=>r[1]>=0&&r[2]===msg))return {economy:next,chat:c};
  next={...next,noticeSlot:slot};
  return {economy:next,chat:{...c,rows:[...c.rows,[now,i,msg,'market']].slice(-WorldChat.LIMIT)}};
 }
 function advance(e,w,now){
  if(!int(now,0,Number.MAX_SAFE_INTEGER)||!w||w.cursor===null)return e;
  const end=Math.min(w.cursor,Math.floor(now/STEP));if(e.cursor===null)return {...e,cursor:end,rows:initial(w)};
  if(end<=e.cursor)return e;
  const rows=e.rows.map(r=>r.slice()),prices=e.prices.slice(),volume=e.volume.slice(),history=e.history.slice(),start=Math.max(e.cursor+1,end-CATCHUP+1),players=LivingWorld.players(w);
  for(let t=start;t<=end;t++){
   const buyers=Array.from({length:N},()=>[]),sellers=Array.from({length:N},()=>[]);
   for(let i=0;i<rows.length;i++){
    const r=rows[i],p=players[i],v=roll(w.seed,t,i,0x4ab9),j=(v>>>12)%N;
    // Merchant profiles place more orders. Others participate intermittently.
    if(v%100>=(p.habit==='merchant'?50:p.habit==='collector'?34:18))continue;
    const price=Math.ceil(base[j]*prices[j]/100);
    if((v>>>8)%2===0){if(r[0]>=price&&r[j+3]+reserved(e,i,j)<CAP)buyers[j].push(i);}
    else if(r[j+3]>0&&r[0]+reserved(e,i)<=CAP-price)sellers[j].push(i);
   }
   for(let j=0;j<N;j++){
    const b=buyers[j],a=sellers[j],pressure=Math.max(-3,Math.min(3,b.length-a.length));
    prices[j]=Math.max(90,Math.min(120,prices[j]+pressure+(prices[j]>100?-1:prices[j]<100?1:0)));
    const price=Math.ceil(base[j]*prices[j]/100),count=Math.min(b.length,a.length,DEALS);
    for(let n=0;n<count;n++){
     const bi=b[(n+roll(w.seed,t,j,63)%b.length)%b.length],si=a[(n+roll(w.seed,t,j,71)%a.length)%a.length],br=rows[bi],sr=rows[si];
     if(bi===si||br[0]<price||sr[0]+reserved(e,si)>CAP-price||!sr[j+3]||br[j+3]+reserved(e,bi,j)>=CAP)continue;
     br[0]-=price;sr[0]+=price;br[j+3]++;sr[j+3]--;br[1]=Math.min(CAP,br[1]+1);sr[2]=Math.min(CAP,sr[2]+1);volume[j]=Math.min(CAP,volume[j]+1);
     history.push([t,j,si,bi,price,1]);if(history.length>HISTORY)history.shift();
    }
   }
  }
  return {...e,cursor:end,rows,prices,volume,history};
 }
 const cache=new WeakMap();
 function snapshot(e,w){
  let c=cache.get(e);if(c&&c.world===w)return c.data;
  const roster=LivingWorld.players(w),rows=e.rows||initial(w),quotes=keys.map((key,j)=>{
   const price=Math.ceil(base[j]*e.prices[j]/100),offers=roster.map((p,i)=>({id:p.id,name:p.name,quantity:rows[i][j+3],i})).filter(p=>p.quantity>0);
   const ordered=offers.sort((a,b)=>roll(w.seed,e.cursor||0,a.i,j+101)-roll(w.seed,e.cursor||0,b.i,j+101)||a.i-b.i).slice(0,4);
   return {key,name:tradeGoods[key].name,price,index:e.prices[j],volume:e.volume[j],offers:ordered.map(({id,name,quantity})=>({id,name,quantity}))};
  });
  const actors=roster.map((p,i)=>({...p,gold:rows[i][0],buys:rows[i][1],sales:rows[i][2],score:p.level*100+p.progress*4+Math.min(1000,p.training+p.dungeons)}));
  const history=e.history.map(([slot,j,si,bi,price,quantity])=>({time:slot*STEP,key:keys[j],name:tradeGoods[keys[j]].name,seller:si===-1?'Герой':roster[si].name,buyer:bi===-1?'Герой':roster[bi].name,price,quantity}));
  const data={quotes,actors,history,total: e.volume.reduce((a,b)=>a+b,0),online:roster.filter(p=>p.online).length};
  cache.set(e,{world:w,data});return data;
 }
 function rankings(e,w,hero,mode='level'){
  const actors=snapshot(e,w).actors.map(p=>({id:p.id,name:p.name,level:p.level,progress:p.progress,gold:p.gold,score:p.score,buys:p.buys,sales:p.sales,virtual:true}));
  // Progress score is a comparison index, not combat power. Hero uses actual level and XP fraction.
  const progress=hero.lv>=MAX_LEVEL?0:Math.min(11,Math.floor(12*hero.xp/Math.max(1,need(hero))));
  const entry={id:'hero',name:hero.name,level:hero.lv,progress,gold:hero.gold,score:hero.lv*100+progress*4,buys:e.heroBuys,sales:e.heroSales,virtual:false};
  const field=mode==='gold'?'gold':mode==='activity'?'score':'level';
  return [...actors,entry].sort((a,b)=>b[field]-a[field]||(field==='level'?b.progress-a.progress:0)||(a.id<b.id?-1:a.id>b.id?1:0)).map((a,i)=>({...a,rank:i+1}));
 }
 return Object.freeze({SCHEMA,STEP,CATCHUP,HISTORY,blank,restore,advance,snapshot,rankings,heroQuote,heroBuy,reserve,release,linkChat});
})();
export { WorldEconomy };
