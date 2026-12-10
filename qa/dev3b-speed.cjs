'use strict';
const {buildGrowthDev2}=require('./growth-dev2.cjs');
// Research-only candidate C, temporary burst based on actual equipped gear and JP ranks.
function buildSpeedBurst(html){
 let source=buildGrowthDev2(html,'C','all',3);
 const patch=(a,b)=>{if(source.split(a).length!==2)throw Error('anchor '+a);source=source.replace(a,()=>b);};
 const code=String.raw`
function burstEligible(s){if(s.lv<120||!['ravager','assassin','ranger'].includes(s.spec)||!s.fight)return false;
 const trained=Object.entries(s.growthMastery||{}).some(([k,n])=>n>=3&&growthCatalog[k]?.group==='spec'&&growthCatalog[k].id===s.spec&&growthCatalog[k].stat==='attackSpeed');
 const gearCount=equipped(s).filter(k=>{const a=s.items[k],g=gearFor(k);return a&&g&&!a.broken&&rarityOf(a,g)>=4&&(cleanProperties(a.mastery,rarityOf(a,g),g.slot).attackSpeed||0)>=4;}).length;
 return trained&&gearCount>=3;
}
function burstOnHit(s){const f=s.fight;if(!burstEligible(s)||f.burstCd>0||f.burstLeft>0)return;
 f.burstHits=(f.burstHits||0)+1;
 const cost=Math.ceil(maxMp(s)*.08);
 if(f.burstHits>=16&&s.mp>=cost){s.mp-=cost;f.burstHits=0;f.burstLeft=4;f.burstCd=28;note(s,'Боевой разгон');}}
function burstTick(f,dt){f.burstLeft=Math.max(0,(f.burstLeft||0)-dt);f.burstCd=Math.max(0,(f.burstCd||0)-dt);}
`;
 patch("const race=s=>",code+"\nconst race=s=>");
 patch("const n=damageEnemy(s,attack(s),s.path!=='warrior',rng);","const n=damageEnemy(s,attack(s),s.path!=='warrior',rng);if(n>0&&f.hp>0)burstOnHit(s);");
 patch("+(z?.passiveHaste>0?(RACE_CANDIDATE==='C'?4:3):0),'attack')","+(z?.passiveHaste>0?(RACE_CANDIDATE==='C'?4:3):0)+(s.fight?.burstLeft>0?200:0),'attack')");
 patch("racialTick(s,dt,rng);if(s.fight!==f)return;","burstTick(f,dt);racialTick(s,dt,rng);if(s.fight!==f)return;");
 patch("return {growthCatalog,growthQuote,","return {burstEligible,growthCatalog,growthQuote,");
 return source;
}
module.exports={buildSpeedBurst};
