import { Companions } from '../pets/equipment.mjs';
import { pets, MAX_LEVEL } from '../data/catalog.mjs';
import { PET_LIMIT, petMeta } from '../data/companions.mjs';
import { City } from '../quests/city.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { note } from '../core/profile.mjs';
// rules
const petSpecies=(s,id)=>s.pets[id]?.species|| (Object.hasOwn(pets,id||'')?id:null);
const petDef=(s,id)=>pets[petSpecies(s,id)];
const newPet=(species,lv=1,xp=0)=>({species,lv,xp,jp:lv,stage:1,over:0,plus:0,training:{power:0,skill:0,unity:0},gear:{weapon:0,armor:0}});
const petStageCap=p=>(p.legacyProgress?[0,6,12,MAX_LEVEL]:[0,60,115,MAX_LEVEL])[p.stage||1];
const petEvolveLevel=p=>(p.legacyProgress?[0,5,10]:[0,50,100])[p.stage];
const petNeed=p=>p.lv*30;
function petGain(s,id,xp){const p=s.pets[id];if(!p||!Number.isFinite(xp)||xp<0)return;const cap=Math.min(s.lv,petStageCap(p));if(p.lv>=cap){p.xp=0;return;}const before=p.lv;p.xp+=Math.floor(xp*City.factor(s,'petXp'));while(p.lv<cap&&p.xp>=petNeed(p)){p.xp-=petNeed(p);p.lv++;p.jp=(p.jp||0)+1;note(s,`${petDef(s,id).name}: уровень ${p.lv}`);}if(p.lv>=cap)p.xp=0;if(p.lv>before)City.event(s,'petGrowth',s.zone,p.lv-before);}
function grantPet(s,species){if(!Object.hasOwn(pets,species)||Object.keys(s.pets).length>=PET_LIMIT)return null;let id=species;while(Object.hasOwn(s.pets,id))id=species+'_'+s.petSeq++;s.pets[id]=newPet(species);if(s.legacyProgress)s.pets[id].legacyProgress=true;return id;}
function petRole(s,id){return s.activePet===id?'active':s.petBelt.includes(id)?'belt':s.petFarm===id?'farm':'reserve';}
const beltSlots=s=>s.lv>=120?6:s.lv>=80?5:s.lv>=40?4:s.lv>=25?3:s.lv>=10?2:s.lv>=5?1:0;
function assignPet(s,id,role){if(s.fight||!Object.hasOwn(s.pets,id)||!['active','belt','farm','reserve'].includes(role))return false;if(petRole(s,id)===role)return false;if(role==='belt'&&s.petBelt.length>=beltSlots(s))return false;if(s.activePet===id)s.activePet=null;if(s.petFarm===id)s.petFarm=null;s.petBelt=s.petBelt.filter(k=>k!==id);if(role==='active')s.activePet=id;if(role==='farm')s.petFarm=id;if(role==='belt')s.petBelt.push(id);if(role!=='reserve'&&s.echo?.second===id)s.echo.second=null;s.hp=Math.min(s.hp,maxHp(s));return true;}
function setPetFavorite(s,id,value){const p=s.pets[id];if(s.fight||s.run||!p||typeof value!=='boolean'||!!p.favorite===value)return false;if(value)p.favorite=true;else delete p.favorite;return true;}
function releasePet(s,id){
 const p=s.pets[id];if(s.fight||s.run||!p||p.favorite===true)return false;
 const name=petDef(s,id).name;
 if(s.activePet===id){s.activePet=null;if(s.echo)s.echo.second=null;}
 if(s.petFarm===id)s.petFarm=null;
 s.petBelt=s.petBelt.filter(k=>k!==id);
 if(s.echo){if(s.echo.second===id)s.echo.second=null;delete s.echo.quality[id];}
 if(s.companions?.worn)delete s.companions.worn[id];
 delete s.pets[id];s.hp=Math.min(s.hp,maxHp(s));s.mp=Math.min(s.mp,maxMp(s));
 note(s,'Питомец отпущен: '+name);return true;
}
function evolvePet(s,id){const p=s.pets[id];if(s.fight||!p||p.stage>=3||p.lv<petEvolveLevel(p))return false;let extra=Math.max(0,p.lv-petEvolveLevel(p));p.over+=extra;p.jp+=extra;p.stage++;City.event(s,'evolve',s.zone);City.scan(s);note(s,`${petDef(s,id).name}: эволюция ${p.stage}, бонус JP +${extra}`);return true;}
const petTrainCap=p=>[0,6,8,11][p.stage||1];
const petTrainCost=(p,k)=>1+(p.training[k]||0);
const petCanTrain=(s,id,k)=>{const p=s.pets[id];return !!(!s.fight&&p&&Object.hasOwn(p.training,k)&&p.training[k]<petTrainCap(p)&&(k!=='unity'||p.lv>=3)&&p.jp>=petTrainCost(p,k));};
function trainPet(s,id,k){const p=s.pets[id];if(!petCanTrain(s,id,k))return false;p.jp-=petTrainCost(p,k);p.training[k]++;return true;}
const petEnchantChance=p=>[.9,.75,.55,.4,.25][p.plus]||0;
function enchantPet(s,id,other,rng=Math.random,protect=false){const p=s.pets[id],q=s.pets[other];if(s.fight||!p||!q||id===other||petSpecies(s,id)!==petSpecies(s,other)||p.plus>=5||q.plus!==0||q.favorite===true||s.companions?.worn[other]||q.gear.weapon||q.gear.armor||s.echo?.quality[other]||s.echo?.second===other||petRole(s,other)!=='reserve'||s.gold<100*(p.plus+1)||protect&&s.petPowder<1)return false;s.gold-=100*(p.plus+1);if(protect)s.petPowder--;if(rng()<petEnchantChance(p)){delete s.pets[other];p.plus++;note(s,`Зачарование питомца: +${p.plus}`);}else{if(!protect)delete s.pets[other];note(s,protect?'Неудача. Донор сохранён.':'Неудача. Донор израсходован.');}return true;}
const petGearCost=(p,k)=>120*(p.gear[k]+1);
function improvePetGear(s,id,k){const p=s.pets[id];if(s.fight||!p||!Object.hasOwn(p.gear,k)||p.gear[k]>=5||s.gold<petGearCost(p,k))return false;s.gold-=petGearCost(p,k);p.gear[k]++;return true;}
// Advanced ranks have half the per-rank damage gain; retain the old rank 1–5 curve.
const petTrainingPower=r=>Math.min(5,r)+Math.max(0,r-5)*.5;
const petStrength=p=>(1+.12*((p.stage||1)-1)+.08*(p.plus||0)+.06*petTrainingPower(p.training?.power||0));
const petSkillPower=p=>1+.12*petTrainingPower(p.training?.skill||0)+.08*((p.stage||1)-1)+.06*(p.plus||0);
const petAttack=(s,id,lvFactor=2)=>{const p=s.pets[id];return p?(petDef(s,id).atk*(p.lv>=50?1.3:1)+p.lv*lvFactor+3*(p.gear?.weapon||0))*petStrength(p):0;};
// Unity applies to active pet, belt adds a smaller bonus; roles are exclusive.
function petBonus(s,stat){let sum=0;for(const [id,mult] of [[s.activePet,1],...(s.petBelt||[]).map(id=>[id,.6])]){const p=s.pets[id],m=petMeta[petSpecies(s,id)];if(p&&m?.unity===stat&&p.lv>=3){const v=(1+Math.floor(p.lv/3)+(p.training?.unity||0)+(p.plus||0));sum+=Math.floor(v*mult*(stat==='hp'?5:1));}}return sum;}
function tamingChance(s,k){return Math.min(1,pets[k].chance*(1+.04*s.tamingRank));}
function trainTaming(s){const c=30*(s.tamingRank+1);if(s.fight||s.tamingRank>=5||s.jp<c)return false;s.jp-=c;s.tamingRank++;return true;}
export { petSpecies, petBonus, petNeed, petGain, petRole, petAttack, tamingChance, petDef, petSkillPower, newPet, grantPet, assignPet, setPetFavorite, releasePet, petStageCap, beltSlots, petEvolveLevel, evolvePet, petTrainCap, petCanTrain, petTrainCost, trainPet, petEnchantChance, enchantPet, petGearCost, improvePetGear, trainTaming };
