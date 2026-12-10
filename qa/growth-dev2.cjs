'use strict';
const {buildGrowthPrototype}=require('./growth-prototype.cjs');
// DEV-2 extends the tested DEV-1 generator. Does not modify deployed HTML.
function buildGrowthDev2(html,candidate='B',stage='all',gearScale=1){
 if(![1,2,3].includes(gearScale))throw Error('gear scale');
 let source=buildGrowthPrototype(html,candidate,stage);
 const patch=(from,to)=>{if(source.split(from).length!==2)throw Error('anchor: '+from.slice(0,100));source=source.replace(from,()=>to);};
 patch("const growthStatLive=k=>['attackSpeed','castSpeed','hpRegen','mpRegen','linkedRegen'].includes(k);","const growthStatLive=k=>true;");
 patch("stat==='mpRegen'?rates[2]:rates[0]","stat==='mpRegen'?rates[2]:['attackSpeed','castSpeed'].includes(stat)?rates[0]:group==='race'?.6:group==='path'?.8:1");
 patch("mpRegen:0,linkedRegen:0};for(const [k,n]","mpRegen:0,linkedRegen:0,lifesteal:0,ordinaryGuard:0,healPower:0,petPower:0,magicPen:0,directPower:0};for(const [k,n]");
 const code=String.raw`
const growthPetAction=new WeakSet();
function growthAsPet(s,fn){const had=growthPetAction.has(s);growthPetAction.add(s);try{return fn();}finally{if(!had)growthPetAction.delete(s);}}
function growthHeroDamage(s,raw,magic,rng){const e=growthEffects(s),f=s.fight,armor=enemyRules[f.id][2];
 if(f.racial?.expose>0){raw*=1+f.racial.expose;f.racial.expose=0;}
 return rollEnemyDamage(s,raw*(1+Math.min(8,e.directPower)/100)+(magic?armor*Math.min(10,e.magicPen)/100:0),magic,rng);}
function growthLife(s,actual){const f=s.fight,e=growthEffects(s),H=maxHp(s);if(!f||s.hp<=0||actual<=0||!e.lifesteal)return;
 const t=Math.floor(f.elapsed+1e-8);if(f.growthLifeSecond!==t){f.growthLifeSecond=t;f.growthLifeUsed=0;}
 const heal=Math.max(0,Math.min(actual*Math.min(6,e.lifesteal)/100,H*.003-(f.growthLifeUsed||0),H-s.hp));
 s.hp+=heal;f.growthLifeUsed=(f.growthLifeUsed||0)+heal;
}
function growthOwnHeal(s,n){return n*(1+Math.min(10,growthEffects(s).healPower)/100);}
function growthGuard(s,dmg,minimum){return Math.max(minimum,Math.floor(dmg*(1-Math.min(6,growthEffects(s).ordinaryGuard)/100)));}
`;
 patch("const race=s=>",code+"\nconst race=s=>");
 // Expose applies to the next hero hit, not the next pet hit. Racial direct still has its own innate proc.
 patch("if(z.expose>0){raw*=1+z.expose;z.expose=0;}","");
 patch("const {n,crit}=rollEnemyDamage(s,raw,magic,rng);const before=f.hp;","const own=!source&&!growthPetAction.has(s);const {n,crit}=own?growthHeroDamage(s,raw,magic,rng):rollEnemyDamage(s,raw,magic,rng);const before=f.hp;");
 patch("f.hp=Math.max(0,f.hp-n);if(crit)","f.hp=Math.max(0,f.hp-n);if(own)growthLife(s,before-f.hp);if(crit)");
 patch("()=>resolveCore(s,k,rng),()=>true)","()=>pet?growthAsPet(s,()=>resolveCore(s,k,rng)):resolveCore(s,k,rng),()=>true)");
 patch("()=>petCastCore(s,rng),r=>r===true)","()=>growthAsPet(s,()=>petCastCore(s,rng)),r=>r===true)");
 patch("*(1+PM.effects(s).pet/100);","*(1+PM.effects(s).pet/100)*(1+Math.min(6,growthEffects(s).petPower)/100);");
 patch("if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+Math.ceil(n));","if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+Math.ceil(growthOwnHeal(s,n)));");
 patch("Math.ceil(maxHp(s)*(pow+.025*lv))","Math.ceil(growthOwnHeal(s,maxHp(s)*(pow+.025*lv)))");
 patch("Math.ceil(maxHp(s)*(.23+.04*lv))","Math.ceil(growthOwnHeal(s,maxHp(s)*(.23+.04*lv)))");
 patch("Math.ceil(maxHp(s)*(.16+.03*lv))","Math.ceil(growthOwnHeal(s,maxHp(s)*(.16+.03*lv)))");
 patch("const beforeHp=s.hp,originalDamage=dmg;","if(ordinary)dmg=growthGuard(s,dmg,late?Math.ceil(effective*.12):1);const beforeHp=s.hp,originalDamage=dmg;");
 // Preserve the original raw property values; research alternative conversion only, no mutation of items.
 patch("rawAttack=out.attackSpeed+passive.attackSpeed+g.attackSpeed,rawCast=out.castSpeed+passive.castSpeed+g.castSpeed","rawAttack=out.attackSpeed*"+gearScale+"+passive.attackSpeed+g.attackSpeed,rawCast=out.castSpeed*"+gearScale+"+passive.castSpeed+g.castSpeed");
 patch("return {growthCatalog,growthQuote,","return {growthCatalog,growthQuote,");
 return source;
}
module.exports={buildGrowthDev2};
