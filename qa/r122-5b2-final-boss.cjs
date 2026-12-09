'use strict';
// Finish actual progression saves against final world boss; no inventory/resource injections.
function finalBoss(core,source,checkpoints){
 const anchor='return out;}\nmodule.exports={acceptance};';
 if(source.split(anchor).length!==2)throw Error('anchor');
 const add=`
if(mode==='finalBoss'){
 out.finalBoss=[];
 for(const checkpoint of checkpoints){
 const s=G.load(JSON.stringify(checkpoint.state));if(!s||s.lv!==150||s.bosses.length!==13||s.fight||s.run)throw Error('not a complete progression checkpoint');
 let n=checkpoint.rngState>>>0;const r=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
 let recovery=0;while((s.hp<G.maxHp(s)||s.mp<G.maxMp(s))&&recovery<1200){G.tick(s,r,1);recovery++;}
 if(s.hp<G.maxHp(s)||s.mp<G.maxMp(s))throw Error('recovery cap');
 const before={gold:s.gold,jp:s.jp,potions:s.potions,hp:s.hp,mp:s.mp,pet:s.activePet,skills:{...s.skill},gear:G.equipped(s).map(id=>({id,model:G.gearFor(id).name,...s.items[id]}))};
 if(!G.start(s,'eternalking'))throw Error('start '+s.spec);
 const b=battle(s,r),copy=G.load(JSON.stringify(s));
 if(!copy||copy.gold!==s.gold||copy.jp!==s.jp||copy.bosses.length!==s.bosses.length)throw Error('post fight save');
 out.finalBoss.push({spec:s.spec,profile:checkpoint.profile,before,...b,recovery,after:{gold:s.gold,jp:s.jp,potions:s.potions,bosses:s.bosses.length,kills:s.kills,hp:s.hp},state:s,rngState:n});
 }}
`;
 return Function('module','require','checkpoints',source.replace(anchor,add+anchor)+';return module.exports')({},{},checkpoints).acceptance(core,'finalBoss').finalBoss;
}
module.exports={finalBoss};
if(require.main===module){const fs=require('node:fs'),m=require('./r122-5b1-matrix.cjs'),d=require('./r122-5b2-candidate-d.cjs'),base=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],qa=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8');const [variant,...files]=process.argv.slice(2),core=variant==='D'?d.candidateD(base,m.candidate):m.candidate(base,variant);console.log(JSON.stringify({variant,results:finalBoss(core,qa,files.map(p=>JSON.parse(fs.readFileSync(p,'utf8'))))}));}
