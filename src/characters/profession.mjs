import { specs, paths, jobCap, skills } from '../data/skills.mjs';
// rules
const profession=s=>specs[s.spec]?.name||paths[s.path]?.name||'Искатель';
const skillJob=(s,a)=>a.job?Math.min(a.job,jobCap(s)):0;
const canLearn=(s,k)=>{const a=skills[k];return !!a&&s.lv>=a.unlock&&(!a.path||a.path===s.path)&&(!a.spec||a.spec===s.spec)&&(!a.job||s.jlv>=skillJob(s,a)||!!s.spec&&a.path===s.path&&a.job<=3);};
export { canLearn, skillJob, profession };
