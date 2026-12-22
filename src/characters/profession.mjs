import { specs, paths, jobCap, skills, skillRankCap, skillMaxRank } from '../data/skills.mjs';
// rules
const profession=s=>specs[s.spec]?.name||paths[s.path]?.name||'Искатель';
const skillJob=(s,a)=>a.job?Math.min(a.job,jobCap(s)):0;
const canLearn=(s,k)=>{const a=skills[k];return !!a&&s.lv>=a.unlock&&(!a.path||a.path===s.path)&&(!a.spec||a.spec===s.spec)&&(!a.job||s.jlv>=skillJob(s,a)||!!s.spec&&a.path===s.path&&a.job<=3);};
const skillLearnCost=(s,k)=>{const a=skills[k],rank=s.skill[k]||0;return a?.legend?600+300*a.legendTier+130*rank:20*(rank+1);};
const skillCanTrain=(s,k)=>{const a=skills[k],rank=s.skill[k]||0;return !!a&&canLearn(s,k)&&!s.fight&&(!a.legend&&rank<5||!s.run&&!s.offlineTarget)&&rank<skillMaxRank(a)&&rank<skillRankCap(s,a)&&s.jp>=skillLearnCost(s,k);};
export { skillCanTrain, skillLearnCost, canLearn, skillJob, profession };
