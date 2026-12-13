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
function changePath(s,k){if(s.fight||s.path||!Object.hasOwn(paths,k)||s.lv<pathLevel(s)||s.jlv<pathJob(s))return false;s.over+=Math.max(0,s.jlv-pathJob(s));s.path=k;s.jlv=1;note(s,`Новая профессия: ${paths[k].name}`);return true;}
function specialize(s,k){if(s.fight||s.spec||!paths[s.path]?.specs.includes(k)||s.lv<specLevel(s)||s.jlv<specJob(s)||advancedSpecs.some(a=>a[1]===k)&&s.lv<50)return false;s.over+=Math.max(0,s.jlv-specJob(s));s.spec=k;s.jlv=1;note(s,`Специализация: ${specs[k].name}`);return true;}
export { aw, offensivePet, race, summonRaw, jobCost, trainJob, changePath, specialize };
