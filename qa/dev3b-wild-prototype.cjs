'use strict';
const {buildGrowthDev2}=require('./growth-dev2.cjs');
// Research-only race variants, explicit one-variable controls.
function buildWild(html,variant='W0'){
 let source=buildGrowthDev2(html,'B');
 const patch=(a,b)=>{if(source.split(a).length!==2)throw Error('anchor '+a);source=source.replace(a,()=>b);};
 if(variant==='W0')return source;
 if(!['W1','W2','W3','W4','W5'].includes(variant))throw Error('variant');
 // Preserve separate racial poison, add mitigation during actual poison ticks.
 if(['W2','W3','W4','W5'].includes(variant)){
  const pct=variant==='W5'?.28:.20;
  patch("const effective=raw*factor;","if(s.race==='wild'&&z?.poison>0&&f.effects.weak<=0)factor*="+(1-pct)+";const effective=raw*factor;");
 }
 if(['W3','W4','W5'].includes(variant))patch(":.11+.025*r));if(kind==='wild')",":.16+.04*r));if(kind==='wild')");
 if(['W1','W3','W4','W5'].includes(variant)){
  const power=variant==='W4'?1.0:variant==='W5'?1.0:.65;
  patch("else {racialHeal(s,H*(.07+.012*r));z.hot=3;z.hotNext=1;}","else {dmg=racialDirect(s,A*("+power+"+.25*r),false,rng);racialHeal(s,H*(.07+.012*r));z.hot=3;z.hotNext=1;}");
 }
 return source;
}
module.exports={buildWild};
