// V0.33 AURA.1 — independent collection rules. No combat RNG or renderer dependency.
// rules
const Aura = (()=>{
 const rarity=Object.freeze(['Обычная','Необычная','Редкая','Эпическая','Легендарная','Мифическая']);
 const bonuses=Object.freeze([5,10,15,25,35,50]);
 const rows=[
  ['light','Божественный свет','xp',0],['nature','Древняя природа','gold',0],
  ['frost','Ледяное величие','xp',1],['blood','Кровавая луна','gold',1],
  ['storm','Сердце бури','xp',2],['souls','Парад душ','gold',2],
  ['fire','Пламя преисподней','gold',3],['abyss','Бездна','xp',3],
  ['death','Владыка смерти','xp',4],['dragon','Дыхание дракона','gold',4],
  ['astral','Астральная вечность','xp',5],['fracture','Разлом реальности','gold',5]
 ];
 const arenaNames=['Искра новобранца','Бронзовый страж','Серебряный клинок','Золотой триумф','Платиновый ореол','Алмазная буря','Клинки мастера','Венец грандмастера','Пламя чемпиона','Сияние легенды'];
 const catalog=Object.freeze(Object.fromEntries([
  ...rows.map(([id,name,stat,tier])=>[id,Object.freeze({id,name,source:'chest',stat,tier,pct:bonuses[tier]})]),
  ...arenaNames.map((name,i)=>{const id='arena'+(i+1);return [id,Object.freeze({id,name,source:'arena',rank:i+1,tier:Math.min(5,Math.floor(i*6/10)),pct:0})];})
 ]));
 const chest=Object.freeze({name:'Сундук стихий',dustCost:24,weights:Object.freeze([62,25,10,2.5,.45,.05]),pity:40,minimum:2,drop:Object.freeze({normal:.003,elite:.025,boss:.05,dungeon:.012,rare:.08,rift:.05})});
 const pools=bonuses.map((_,i)=>Object.freeze(rows.filter(r=>r[3]===i).map(r=>r[0])));
 const blank=()=>({version:1,owned:[],worn:null,arenaWorn:null,chests:0,pity:0,dust:0});
 const int=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const model=id=>Object.hasOwn(catalog,id)?catalog[id]:null;
 const rollOk=n=>Number.isFinite(n)&&n>=0&&n<1;
 function restore(raw){
  if(raw===undefined)return blank();
  if(!obj(raw)||raw.version!==1||!Array.isArray(raw.owned)||raw.owned.length>Object.keys(catalog).length||new Set(raw.owned).size!==raw.owned.length||raw.owned.some(id=>typeof id!=='string'||!model(id))||!int(raw.chests)||!int(raw.pity,chest.pity-1)||!int(raw.dust))return null;
  if(!['worn','arenaWorn'].every(k=>raw[k]===null||raw.owned.includes(raw[k])&&model(raw[k]).source===(k==='worn'?'chest':'arena')))return null;
  return {version:1,owned:[...raw.owned],worn:raw.worn,arenaWorn:raw.arenaWorn,chests:raw.chests,pity:raw.pity,dust:raw.dust};
 }
 function equip(a,id,arena=false){
  const k=arena?'arenaWorn':'worn',source=arena?'arena':'chest';
  if(!a||a[k]===id||id!==null&&(!a.owned.includes(id)||model(id)?.source!==source))return false;
  a[k]=id;return true;
 }
 function factor(a,stat){
  const m=model(a?.worn);return m?.source==='chest'&&m.stat===stat&&a.owned.includes(m.id)?1+m.pct/100:1;
 }
 function drop(a,source,heroLevel,enemyLevel,tame,roll){
  if(!a||tame||!int(heroLevel)||!int(enemyLevel)||enemyLevel<8||Math.abs(heroLevel-enemyLevel)>14||!Object.hasOwn(chest.drop,source)||!rollOk(roll)||roll>=chest.drop[source]||a.chests===Number.MAX_SAFE_INTEGER)return false;
  a.chests++;return true;
 }
 function open(a,tierRoll,modelRoll){
  if(!a||a.chests<1||!rollOk(tierRoll)||!rollOk(modelRoll))return null;
  const guaranteed=a.pity===chest.pity-1,min=guaranteed?chest.minimum:0;
  let n=tierRoll*chest.weights.slice(min).reduce((s,w)=>s+w,0),tier=chest.weights.length-1;
  for(let i=min;i<chest.weights.length;i++){n-=chest.weights[i];if(n<0){tier=i;break;}}
  const pool=pools[tier],id=pool[Math.floor(modelRoll*pool.length)],duplicate=a.owned.includes(id);
  a.chests--;a.pity=tier>=chest.minimum?0:a.pity+1;
  if(duplicate)a.dust=Math.min(Number.MAX_SAFE_INTEGER,a.dust+tier+1);else a.owned.push(id);
  return {id,tier,duplicate,dust:duplicate?tier+1:0};
 }
 function exchange(a){if(!a||!int(a.dust)||a.dust<chest.dustCost||!int(a.chests)||a.chests===Number.MAX_SAFE_INTEGER)return false;a.dust-=chest.dustCost;a.chests++;return true;}
 // Existing profiles receive ranks supported by actual retained duel history.
 // No free awards for a profile that has never played (initial rating is 1000).
 function syncArena(a,arena,tiers){
  if(!a||!arena||!Number.isSafeInteger(arena.seq)||arena.seq<=1||!Array.isArray(tiers)||!Array.isArray(arena.history))return [];
  const peak=Math.max(arena.rating,...arena.history.map(row=>row[6]));
  const unlocked=[];
  for(const t of tiers){const id='arena'+t.id;if(peak>=t.min&&model(id)?.source==='arena'&&!a.owned.includes(id)){a.owned.push(id);unlocked.push(id);}}
  return unlocked;
 }
 return Object.freeze({rarity,bonuses,catalog,chest,blank,restore,equip,factor,drop,open,exchange,syncArena});
})();
export { Aura };
