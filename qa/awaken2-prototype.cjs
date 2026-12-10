'use strict';
const fs=require('node:fs'),path=require('node:path');
const {buildDev3d}=require('./dev3d-prototype.cjs');
// Experimental runtime only: use exact AWAKEN.1 stat model inside a private closure.
function buildAwaken2(html,opts={}){
 let h=buildDev3d(html,opts);const patch=(a,b)=>{if(h.split(a).length!==2)throw Error('anchor: '+a.slice(0,100));h=h.replace(a,()=>b);};
 const model=fs.readFileSync(path.join(__dirname,'awaken1-model.cjs'),'utf8').replace(/module\.exports=\{[^\n]+\};/,'return {validState,effects,quote,transact,decide};');
 const code="const AW2=(()=>{"+model+"})();\nconst awAccess={gearFor,equipped};\nfunction aw(s){return AW2.effects(s,awAccess);}\n";
 // gearFor and equipped are already declared above race; avoid eager initialization of other functions.
 patch("const race=s=>",code+"const race=s=>");
 patch("rawAttack=out.attackSpeed*"+(opts.scale??3)+"+passive.attackSpeed+g.attackSpeed,rawCast=out.castSpeed*1+passive.castSpeed+g.castSpeed","rawAttack=out.attackSpeed*"+(opts.scale??3)+"+passive.attackSpeed+g.attackSpeed+aw(s).attackSpeed,rawCast=out.castSpeed*1+passive.castSpeed+g.castSpeed+aw(s).castSpeed");
 patch("out[t]+passive[t]);","out[t]+passive[t]+(['accuracy','evasion'].includes(t)?aw(s)[t]:0));");
 patch("*(1+PM.effects(s).hp/100)), maxMp","*(1+PM.effects(s).hp/100)*(1+aw(s).maxHp/100)), maxMp");
 patch("*(1+PM.effects(s).mp/100)), need","*(1+PM.effects(s).mp/100)*(1+aw(s).maxMp/100)), need");
 patch("critMult:1.65+stoneBonus(s,'critMult')/100","critMult:1.65+(stoneBonus(s,'critMult')+aw(s).critDamage)/100");
 patch("+(s.spec==='oracle'?4:0)};};","+(s.spec==='oracle'?4:0)+aw(s).resist};};");
 patch("c.baseHp+e.hpRegen+","c.baseHp+e.hpRegen+aw(s).hpRegen/100+");
 patch("c.baseMp+e.mpRegen","c.baseMp+e.mpRegen+aw(s).mpRegen/100");
 patch("!e.lifesteal)return;","!(e.lifesteal+aw(s).lifesteal/100))return;");
 patch("actual*Math.min(6,e.lifesteal)/100","actual*Math.min(6,e.lifesteal+aw(s).lifesteal/100)/100");
 patch("Math.min(6,growthEffects(s).ordinaryGuard)","Math.min(8,growthEffects(s).ordinaryGuard+aw(s).guard)");
 patch("Math.min(6,growthEffects(s).petPower)","Math.min(14,growthEffects(s).petPower+aw(s).petPower)");
 // Preserve old items and validate the optional field rather than silently deleting it.
 patch("masteryLoad(a,gearFor(k));}","masteryLoad(a,gearFor(k));if(!AW2.validState(gearFor(k).slot,a.awaken)||a.awaken&&!['weapon','armor','head','feet'].includes(gearFor(k).slot))return null;}");
 patch("return {burstEligible,growthCatalog","return {aw,awQuote:(s,id,a,l,c)=>AW2.quote(s,awAccess,id,a,l,c),awTransact:(s,id,a,l,r,c)=>AW2.transact(s,awAccess,id,a,l,r,c),awDecide:(s,id,a)=>AW2.decide(s,awAccess,id,a),burstEligible,growthCatalog");
 return h;
}
module.exports={buildAwaken2};
