'use strict';
const {buildSummoner}=require('./dev3g-summoner.cjs');
function buildSummonSurvival(html,variant='S3'){
 if(variant==='S0')return buildSummoner(html,'S0');
 if(!['S3','S4'].includes(variant))throw Error('variant');
 let h=buildSummoner(html,variant==='S3'?'S1':'S2');const patch=(a,b)=>{if(h.split(a).length!==2)throw Error('anchor: '+a);h=h.replace(a,()=>b);};
 const beast=variant==='S3'?.05:.08,dragon=variant==='S3'?.06:.10,echo=variant==='S3'?.08:.12,cap=variant==='S3'?.03:.05;
 patch("case 'huntcall':if(s.activePet&&f.hp<f.identityBeforeEnemy)f.effects.bond=Math.max(f.effects.bond,10);break;","case 'huntcall':if(s.activePet&&f.hp<f.identityBeforeEnemy){f.effects.bond=Math.max(f.effects.bond,10);if(offensivePet(s)){f.huntWard=Math.ceil(H*"+beast+");f.huntWardLeft=6;}}break;");
 patch("case 'sig_dragonmaster':if(s.activePet&&f.hp<f.identityBeforeEnemy)f.effects.bond=Math.max(f.effects.bond,4);break;","case 'sig_dragonmaster':if(s.activePet&&f.hp<f.identityBeforeEnemy){f.effects.bond=Math.max(f.effects.bond,4);if(offensivePet(s)){const shield=Math.ceil(H*"+dragon+");if(shield>f.shield){f.shield=shield;f.effects.ward=4;}}}break;");
 patch("f.soulEcho=0;return raw*","f.soulEcho=0;f.soulHeal=true;return raw*");
 patch("if(own)growthLife(s,before-f.hp);if(crit)","if(own)growthLife(s,before-f.hp);else if(f.soulHeal){f.soulHeal=false;if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+Math.min((before-f.hp)*"+echo+",maxHp(s)*"+cap+"));}if(crit)");
 patch("f.packWardLeft=Math.max(0,(f.packWardLeft||0)-dt);","f.packWardLeft=Math.max(0,(f.packWardLeft||0)-dt);f.huntWardLeft=Math.max(0,(f.huntWardLeft||0)-dt);");
 patch("if(ordinary&&f.packWardLeft>0)","if(ordinary&&f.huntWardLeft>0){const absorbed=Math.min(f.huntWard||0,Math.floor(dmg*.25));f.huntWard-=absorbed;dmg-=absorbed;}if(ordinary&&f.packWardLeft>0)");
 return h;
}
module.exports={buildSummonSurvival};
