import { PetEvolution } from '../pets/evolution.mjs';
import { FateCombat } from '../combat/fate.mjs';
import { gearFor } from '../data/catalog.mjs';
import { equipped } from '../data/equipment.mjs';
import { cleanProperties, rarityOf, traitRates, traitCaps, Loot32 } from '../items/gear.mjs';
import { PM } from '../skills/mastery.mjs';
import { growthEffects, secondary, RACE_CANDIDATE, growthSpeed, growthSpeedValue, racialSkill, burstOnHit, passiveEnabled, raceState } from '../skills/racial.mjs';
import { aw } from '../characters/jobs.mjs';
import { attack } from '../characters/stats.mjs';
import { Echo } from '../items/echo.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { note } from '../core/profile.mjs';
import { vfxEvent, damageEnemy, damageHero } from '../combat/battle.mjs';
// rules
function combatTraits(s,lines=Loot32.totals(s)){const out={accuracy:0,evasion:0,attackSpeed:0,castSpeed:0};for(const k of equipped(s)){const a=s.items[k],g=gearFor(k);if(!a||!g||a.broken)continue;const p=cleanProperties(a.mastery,rarityOf(a,g),g.slot);for(const t of Object.keys(out))out[t]+=(p[t]||0)*g.rank*traitRates[t];}
 for(const t of Object.keys(out))out[t]+=Loot32.stat(s,t,lines)/(t==='attackSpeed'&&growthSpeed()?3:1);
 const passive=PM.effects(s),g=growthEffects(s),rawAttack=out.attackSpeed*3+passive.attackSpeed+g.attackSpeed+aw(s).attackSpeed+Echo.stat(s,'attackSpeed'),rawCast=out.castSpeed*1+passive.castSpeed+g.castSpeed+aw(s).castSpeed+Echo.stat(s,'castSpeed');for(const t of Object.keys(out))out[t]=Math.min(traitCaps[t],out[t]+passive[t]+(['accuracy','evasion'].includes(t)?aw(s)[t]:0));out.accuracy=Math.min(traitCaps.accuracy,out.accuracy+(s.fight?.effects.r13Accuracy>0?8:0));out.castSpeed=Math.min(traitCaps.castSpeed,out.castSpeed+(s.path==='mage'&&s.fight?.effects.r13Cast>0?8:0));out.accuracy=Math.min(traitCaps.accuracy,out.accuracy+(s.path!=='mage'&&s.fight?.effects.r13Cast>0?4:0));if(s.race==='wild'&&s.fight?.racial){const z=s.fight.racial;out.attackSpeed=Math.min(traitCaps.attackSpeed,out.attackSpeed+(z.haste>0?6*secondary():0)+(z.passiveHaste>0?(RACE_CANDIDATE==='C'?4:3):0));}if(growthSpeed()){const z=s.fight?.racial;out.attackSpeed=growthSpeedValue(rawAttack,(z?.haste>0?6*secondary():0)+(z?.passiveHaste>0?(RACE_CANDIDATE==='C'?4:3):0)+(s.fight?.burstLeft>0?200:0),'attack');out.castSpeed=growthSpeedValue(rawCast,s.path==='mage'&&s.fight?.effects.r13Cast>0?8:0,'cast');}for(const k of ['accuracy','evasion'])out[k]=Math.min(traitCaps[k],out[k]+Echo.stat(s,k));if(!growthSpeed())for(const k of ['attackSpeed','castSpeed'])out[k]=Math.min(traitCaps[k],out[k]+Echo.stat(s,k));return out;}
const normalInterval=s=>s.spec==='ravager'?1:s.race==='wild'?1.125:1.25;
const tickBase=n=>Math.ceil(n*4-1e-8)/4;
function hitChance(s,e,elite=false){if(!e)return 100;const q=Rifts.rules(s);
const penalty=Math.min(15,Math.max(0,(q?.lv??e.lv)-s.lv-3)*2+(elite?5:0));
return Math.min(100,100-penalty+combatTraits(s).accuracy-(q?.aff.evasion||0));}
function speedPlan(base,pct,credit=0){if(!pct)return {time:base,credit:0};const grid=tickBase(base),save=grid-grid/(1+pct/100),sum=Math.max(0,Math.min(.25,credit))+save,steps=Math.min(Math.round(grid*4)-1,Math.floor((sum+1e-9)*4));return {time:grid-steps*.25,credit:Math.max(0,sum-steps*.25)};}
function castTime(s,k){const a=racialSkill(s,k);if(!a?.cast)return 0;return growthSpeed()?Math.max(.25,tickBase(a.cast)/(1+combatTraits(s).castSpeed/100)):tickBase(a.cast)/(1+combatTraits(s).castSpeed/100);}
function autoHit(s,e,rng){const f=s.fight,chance=hitChance(s,e,!!f.elite);if(chance<100&&rng()*100>=chance){note(s,'Промах героя');vfxEvent(s,f,'miss',{target:'enemy'});return 0;}const n=damageEnemy(s,attack(s),s.path!=='warrior',rng,undefined,undefined,true);if(n>0&&f.hp>0)burstOnHit(s);if(n>0&&passiveEnabled()&&s.race==='wild'&&raceState(f).passiveCd<=0){raceState(f).passiveHaste=4;raceState(f).passiveCd=12;}return n;}
function ordinaryEnemyHit(s,e,rng){const q=Rifts.rules(s),dodge=combatTraits(s).evasion-(q?.aff.accuracy||0);
if(dodge>0&&rng()*100<dodge){note(s,'Уклонение от атаки');FateCombat.dodge(s,s.fight);const shield=s.fight.shield;Echo.wingAct(s,'dodge');if(s.fight.shield>shield)vfxEvent(s,s.fight,'shield',{target:'hero',amount:s.fight.shield-shield});vfxEvent(s,s.fight,'dodge',{source:'enemy',target:'hero'});const q=PetEvolution.ensure(s);if(q?.k==='griffin')q.height=s.fight.elapsed+8;return 0;}
if(q)return damageHero(s,Rifts.hit(s,q.atk,q.magic,rng,true),q.magic,true,null,false,rng);
return damageHero(s,e.atk*(Echo.meetings[s.fight.echoMeeting]?.atk??(s.fight.elite?(e.lv<=15?1.65:1.35):1)),e.id==='shade',true,null,false,rng);}
export { normalInterval, combatTraits, tickBase, castTime, speedPlan, autoHit, ordinaryEnemyHit, hitChance };
