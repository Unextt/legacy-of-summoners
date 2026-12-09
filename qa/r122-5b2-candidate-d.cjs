'use strict';
// Candidate D: old-school pacing, fixed enemy stats, no changes to reward or saved state.
// This module is QA only. C is unchanged in the earlier harness.
function candidateD(core,C){
 const replace=(s,a,b)=>{if(s.split(a).length!==2)throw Error('anchor: '+a);return s.replace(a,b);};
 let c=C(core,'C');
 // Ordinary world enemies: moderate durability and incoming pressure, excluding the first rat.
 // Bosses: a stronger check at world gates; preserve the C hidden/ordinary dungeon boss challenge.
 c=replace(c,'if(e.boss)e.atk=Math.ceil(e.atk*(e.lv<=15?2:1.12));}', 'if(e.boss)e.atk=Math.ceil(e.atk*(e.lv<=15?2:1.12));if(!e.dungeonOnly){if(e.boss){e.hp=Math.ceil(e.hp*(e.lv<=15?1.12:1.08));e.atk=Math.ceil(e.atk*(e.lv<=15?1.15:1.10));}else if(e.lv>1){e.hp=Math.ceil(e.hp*(e.lv<=15?1.20:1.15));e.atk=Math.ceil(e.atk*(e.lv<=15?1.12:1.15));}}}');
 return c;
}
function compare(core,qa,matrix,ids,seeds=[4397,271828,314159]){
 const c=matrix.candidate(core,'C'),d=candidateD(core,matrix.candidate);
 const a=matrix.matrix(c,qa,'baseline',ids,seeds),b=matrix.matrix(d,qa,'baseline',ids,seeds);
 return {C:{rows:a,summary:matrix.summarize(a)},D:{rows:b,summary:matrix.summarize(b)}};
}
module.exports={candidateD,compare};
if(require.main===module){const fs=require('node:fs'),m=require('./r122-5b1-matrix.cjs'),core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],qa=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8');console.log(JSON.stringify(compare(core,qa,m,process.argv.slice(2)),null,2));}
