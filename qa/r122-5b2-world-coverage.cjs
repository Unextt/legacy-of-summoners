'use strict';
// Coverage shard: every ordinary world enemy and its rare encounter, paired RNG.
function worldCoverage(core,source,minLv,maxLv,seeds=[4397,271828,314159]){
 const anchor='return out;}\nmodule.exports={acceptance};';
 if(source.split(anchor).length!==2)throw Error('anchor');
 const add=`
if(mode==='worldCoverage'){
 out.coverage=[];
 for(const e of G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv>=${minLv}&&e.lv<=${maxLv}))
 for(const p of [profiles[0],profiles[5],profiles[10]])
 for(const seed of ${JSON.stringify(seeds)})
 for(const quality of ['basic','developed']){
  const lv=Math.max(5,e.lv),normal=fixture(lv,p,quality),rare=fixture(lv,p,quality);
  if(!G.start(normal,e.id))throw Error('normal start '+e.id);
  rare.encounterMeta.pending={kind:'elite',enemy:e.id};
  if(!G.encounterAccept(rare))throw Error('rare start '+e.id);
  const rareHp=rare.fight.maxHp;
  if(rareHp!==Math.ceil(e.hp*(e.lv<=15?5:3.1)))throw Error('rare hp '+e.id);
  const a=battle(normal,rng(seed)),b=battle(rare,rng(seed));
  const recovery=s=>{let t=0;while((s.hp<G.maxHp(s)||s.mp<G.maxMp(s))&&t<1200){G.tick(s,rng(seed),1);t++;}return t;};
  out.coverage.push({id:e.id,lv:e.lv,profile:p,seed,quality,normal:{...a,recovery:recovery(normal)},rare:{...b,recovery:recovery(rare)}});
 }
}
`;
 return Function('module','require',source.replace(anchor,add+anchor)+';return module.exports')({},{}).acceptance(core,'worldCoverage').coverage;
}
function summarize(rows){const out={};const med=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:null;for(const x of rows){const key=x.id+'|'+x.quality;(out[key]??=[]).push(x);}return Object.entries(out).map(([k,a])=>({id:a[0].id,lv:a[0].lv,quality:a[0].quality,n:a.length,normal:a.filter(x=>x.normal.won).length,rare:a.filter(x=>x.rare.won).length,normalSeconds:med(a.filter(x=>x.normal.won).map(x=>x.normal.t)),rareSeconds:med(a.filter(x=>x.rare.won).map(x=>x.rare.t)),normalMinHp:med(a.map(x=>x.normal.minHp)),rareMinHp:med(a.map(x=>x.rare.minHp)),rarePotions:med(a.map(x=>x.rare.potions)),timeouts:a.filter(x=>x.normal.timeout||x.rare.timeout).length,failures:a.filter(x=>!x.normal.won||!x.rare.won).map(x=>({profile:x.profile,seed:x.seed,normal:x.normal.won,rare:x.rare.won}))}));}
module.exports={worldCoverage,summarize};
if(require.main===module){const fs=require('node:fs'),m=require('./r122-5b1-matrix.cjs'),d=require('./r122-5b2-candidate-d.cjs'),base=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],qa=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8'),rows=worldCoverage(d.candidateD(base,m.candidate),qa,+(process.argv[2]||1),+(process.argv[3]||150));console.log(JSON.stringify({rows,summary:summarize(rows)}));}
