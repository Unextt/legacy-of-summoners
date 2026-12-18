import { races, jobCap, paths, pathLevel, pathJob, specLevel, specJob, advancedSpecs, specs } from '../data/skills.mjs';
import { AW2, awAccess } from '../crafting/awakening.mjs';
import { petSpecies } from '../pets/companions.mjs';
import { note } from '../core/profile.mjs';
// rules
function aw(s){return AW2.effects(s,awAccess);}

function offensivePet(s){return !!s.pets[s.activePet]&&['wolf','mistlynx','starbat','griffin','cerberus','wyrm'].includes(petSpecies(s,s.activePet));}
function summonRaw(s,raw){const f=s.fight;if(!offensivePet(s))return raw;
 if(s.spec==='beast'&&f.effects.bond>0)return raw*1.20;
 if(s.spec==='dragonmaster'&&f.identitySkill==='sig_dragonmaster')return raw*1.25;
 if(s.spec==='soulbinder'&&f.soulEcho>0){f.soulEcho=0;f.soulHeal=true;return raw*1.30;}
 return raw;}

const race=s=>races[s.race]||races.shadow;
const jobCost=s=>s.jlv>=jobCap(s)?null:12+s.jlv*8;
function trainJob(s){const c=jobCost(s);if(s.fight||c===null||s.jp<c)return false;s.jp-=c;s.jlv++;note(s,`Уровень профессии: ${s.jlv}`);return true;}
// Bulk training is optional. Do not select a profession, break overbreeding
// choices, spend a partial quote, or unlock required hero levels on behalf of the player.
function jobMilestone(s){
 const cap=jobCap(s),steps=!s.path?[[pathJob(s),'path']]:!s.spec?[[Math.min(3,cap),'kit'],[specJob(s),'spec'],[cap,'max']]:[[Math.min(10,cap),'passive'],[Math.min(15,cap),'skill1'],[Math.min(25,cap),'skill2'],[Math.min(35,cap),'skill3'],[cap,'mastery']];
 const step=steps.find(([n])=>n>s.jlv);if(!step)return null;
 const [target,kind]=step;let cost=0;for(let i=s.jlv;i<target;i++)cost+=12+i*8;
 return {target,kind,cost,can:!s.fight&&!s.run&&!s.offlineTarget&&Number.isSafeInteger(s.jp)&&s.jp>=cost};
}
function trainToMilestone(s){const q=jobMilestone(s);if(!q?.can)return false;s.jp-=q.cost;s.jlv=q.target;note(s,'Уровень профессии: '+s.jlv);return true;}
function changePath(s,k){if(s.fight||s.path||!Object.hasOwn(paths,k)||s.lv<pathLevel(s)||s.jlv<pathJob(s))return false;s.over+=Math.max(0,s.jlv-pathJob(s));s.path=k;s.jlv=1;note(s,`Новая профессия: ${paths[k].name}`);return true;}
function specialize(s,k){if(s.fight||s.spec||!paths[s.path]?.specs.includes(k)||s.lv<specLevel(s)||s.jlv<specJob(s)||advancedSpecs.some(a=>a[1]===k)&&s.lv<50)return false;s.over+=Math.max(0,s.jlv-specJob(s));s.spec=k;s.jlv=1;note(s,`Специализация: ${specs[k].name}`);return true;}
export { aw, offensivePet, race, summonRaw, jobCost, jobMilestone, trainToMilestone, trainJob, changePath, specialize };
