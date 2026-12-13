import '../data/regions.mjs';
import { enemies, pets } from '../data/catalog.mjs';
import { companions } from '../data/companions.mjs';
// rules

// R07: finite NPC market, escrow, warehouse and active-game-time benefits.
const STAMINA_MAX=100, MARKET_PERIOD=120, WAREHOUSE_LIMIT=500;
const tradeGoods={potions:{name:'Зелье лечения',base:15},cubes:{name:'Куб атаки',base:45},armorCubes:{name:'Куб защиты',base:45},skillCubes:{name:'Куб навыков',base:65},ruby:{name:'Камень силы',base:80},sapphire:{name:'Камень защиты',base:80},amber:{name:'Камень жизни',base:80},cardWolf:{name:'Карта волка',base:80,pet:'wolf'},cardSkel:{name:'Карта скелета',base:160,pet:'skel'},cardFairy:{name:'Карта феи',base:260,pet:'fairy'}};
// NPC sale value caps expected extra gold per victory at 4% before fees. Purchase is priced separately. Keep V9 player inventories at their original width.
for(const id of Object.keys(companions)){
 const e=enemies.find(x=>x.pet===id);
 tradeGoods['summon_'+id]={name:'Карта · '+pets[id].name,base:Math.floor(e.gold*.04/pets[id].drop),pet:id,petZone:e.zone,level:e.lv,boss:e.boss?e.id:null};
}
const storageGoods={...tradeGoods,ancient:{name:'Древний куб'},powder:{name:'Защитный порошок'},restore:{name:'Порошок восстановления'},mirror:{name:'Зеркальная карта'},petPowder:{name:'Порошок существ'}};
const traders=['Арвен','Мира','Торн','Элинар','Кассий','Руна'];
export { storageGoods, WAREHOUSE_LIMIT, tradeGoods, MARKET_PERIOD, traders, STAMINA_MAX };
