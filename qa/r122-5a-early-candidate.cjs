'use strict';
// Candidate ONLY: early encounters; does not write or patch the application.
function earlyCandidate(core,source){
const patch=(s,a,b)=>{if(s.split(a).length!==2)throw Error('anchor: '+a);return s.replace(a,b);};
const candidate=patch(patch(core,'e.lv<=15?(e.dungeonOnly?1.8:1.6)','e.lv<=15?(e.dungeonOnly?3.6:3.6)'), 'e.lv<=15?1.3:1.45','e.lv<=15?1.65:1.45');
const candidateRare=patch(candidate,'e.lv<=15?2:2.5','e.lv<=15?4:2.5');
const insert= "if(mode==='early'){out.rare=[];for(const e of G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv<=15))for(const p of [profiles[0],profiles[5],profiles[10]])for(const q of ['basic','developed']){const s=fixture(Math.max(5,e.lv),p,q);s.encounterMeta.pending={kind:'elite',enemy:e.id};if(!G.encounterAccept(s))throw Error('rare');out.rare.push({enemy:e.id,quality:q,spec:p.spec,...battle(s,rng(4397))});}}\n";
const qa=patch(source,'return out;}\nmodule.exports={acceptance};',insert+'return out;}\nmodule.exports={acceptance};');
const M=Function('module','require',qa+';return module.exports')({},{}),out={};
for(const [key,c] of [['baseline',core],['candidate',candidateRare]]){const p=M.acceptance(c,'pilot'),d=['roots','crypt','ash','hiddenCrypt','hiddenAsh'].flatMap(id=>M.acceptance(c,'dungeons',id).dungeons),rare=M.acceptance(c,'early').rare;out[key]={progression:p.progression.map(x=>({spec:x.profile.spec,level:x.final.lv,losses:x.losses,battles:x.battles,bosses:x.bosses.map(y=>({id:y.id,t:y.t,won:y.won,telegraphs:y.telegraphs,potions:y.potions}))})),dungeons:d.map(x=>({id:x.id,quality:x.quality,spec:x.profile.spec,t:x.t,won:x.won,telegraphs:x.rooms.reduce((n,r)=>n+r.telegraphs,0)})),rare:rare.map(x=>({enemy:x.enemy,quality:x.quality,spec:x.spec,t:x.t,won:x.won}))};}
return out;}
module.exports={earlyCandidate};
if(require.main===module){const fs=require('node:fs');const core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];const r=earlyCandidate(core,fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8'));console.log(JSON.stringify(r,null,2));}
