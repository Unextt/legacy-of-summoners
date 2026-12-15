import { stoneBonus } from '../items/stones.mjs';
import { gearBonus, bonusEquip, Loot32 } from '../items/gear.mjs';
import { PM } from '../skills/mastery.mjs';
import { specs } from '../data/skills.mjs';
import { growthSpeed } from '../skills/racial.mjs';
import { aw, race } from '../characters/jobs.mjs';
import { petBonus } from '../pets/companions.mjs';
import { City } from '../quests/city.mjs';
import { bossBonus, BossCollection } from '../loot/boss.mjs';
import { combatTraits, normalInterval, tickBase } from '../combat/traits.mjs';
import { Echo } from '../items/echo.mjs';
// rules
// Snapshots live only within one calculation. Never reuse across ticks or mutations.
function criticalStats(s,lines=Loot32.totals(s)){
 return {crit:Math.min(.75,Math.min(.35,.05+(s.lv-1)*.006+(s.spec==='ravager'?.08:0))+(stoneBonus(s,'crit')+Echo.stat(s,'crit')+Loot32.stat(s,'crit',lines))/100),critMult:Math.min(2.8,1.65+(stoneBonus(s,'critMult')+aw(s).critDamage+Loot32.stat(s,'critMult',lines))/100)};
}
const magicResistance=(s,mode=3)=>(Math.floor(s.lv/3)+gearBonus(s,'def')+bonusEquip(s,'def',mode)+bossBonus(s,'def')+(s.spec==='oracle'?4:0)+aw(s).resist)*City.factor(s,'resist')*BossCollection.factor(s,'resist');
const attackInterval=(s,t=combatTraits(s))=>growthSpeed()?Math.max(.25,normalInterval(s)/(1+t.attackSpeed/100)):tickBase(normalInterval(s))/(1+t.attackSpeed/100);
const stats=(s,mode=3)=>{
 const lines=Loot32.totals(s),t=combatTraits(s,lines);
 return {...t,atk:attack(s,mode),def:def(s,mode),...criticalStats(s,lines),interval:attackInterval(s,t),resist:magicResistance(s,mode)};
};
const battleInterval=s=>attackInterval(s);
const ceilTime=n=>Math.ceil(n*10)/10;
const ready=(f,k)=>!(f.cd[k]>0)&&!f.casting;

const maxHp=(s,mode=3)=>Math.floor((100+(s.lv-1)*23+s.over*3+Echo.stat(s,'hp')+gearBonus(s,'hp')+bonusEquip(s,'hp',mode)+petBonus(s,'hp')+bossBonus(s,'hp'))*race(s).hp*(s.spec==='guardian'?1.15:s.spec==='spirit'?1.10:1)*(specs[s.spec]?.hp||1)*(1+PM.effects(s).hp/100)*(1+(aw(s).maxHp+Loot32.stat(s,'hpPct'))/100)*City.factor(s,'hp')*BossCollection.factor(s,'hp')), maxMp=s=>Math.floor((65+(s.lv-1)*9+s.over*2+stoneBonus(s,'mp'))*race(s).mp*(s.path==='mage'?1.1:1)*(s.spec==='oracle'?1.2:1)*(specs[s.spec]?.mp||1)*(1+PM.effects(s).mp/100)*(1+(aw(s).maxMp+Loot32.stat(s,'mpPct'))/100)*City.factor(s,'mp')*BossCollection.factor(s,'mp')), need=s=>35+s.lv*25+Math.max(0,s.lv-15)**2*10+Math.max(0,s.lv-15)*65;
const def=(s,mode=3)=>(Echo.stat(s,'def')+bossBonus(s,'def')+petBonus(s,'def')+(s.pets[s.activePet]?.gear?.armor||0)+gearBonus(s,'def')+bonusEquip(s,'def',mode)+(s.lv-1)+(s.race==='dawn'?1:0)+(s.path==='warrior'?2:0)+(s.spec==='guardian'?4:0))*City.factor(s,'def')*BossCollection.factor(s,'def'), attack=(s,mode=3)=>Math.floor((10+(s.lv-1)*4+Echo.stat(s,'atk')+gearBonus(s,'atk')+bonusEquip(s,'atk',mode)+petBonus(s,'atk')+bossBonus(s,'atk')+Math.floor((s.jlv-1)/2)+s.over)*race(s).atk*(s.path==='mage'||s.path==='warrior'?1.08:1)*(s.spec==='chaos'?1.10:1)*(specs[s.spec]?.atk||1)*(1+PM.effects(s).atk/100)*BossCollection.factor(s,'atk'));
export { battleInterval, criticalStats, magicResistance, attackInterval, maxHp, maxMp, attack, need, stats, def, ready, ceilTime };
