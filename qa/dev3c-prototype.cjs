'use strict';
const {buildWild}=require('./dev3b-wild-prototype.cjs');
const {buildSpeedBurst}=require('./dev3b-speed.cjs');
// W7 base, independently switchable burst and class identity test candidate.
function buildDev3c(html,{burst=false,identity=false,scale=1}={}){
 let h=buildWild(html,'W5');const patch=(a,b)=>{if(h.split(a).length!==2)throw Error('anchor: '+a.slice(0,100));h=h.replace(a,()=>b);};
 patch("z.poison=4;z.poisonNext=1;","z.poison=6;z.poisonNext=1;");
 patch("Math.ceil(A*(.16+.045*r)*(RACE_CANDIDATE==='C'?1.1:1))","Math.ceil(A*(.16+.045*r)*(RACE_CANDIDATE==='C'?1.1:1)*4/6)");
 patch("racialHeal(s,H*(.07+.012*r));z.hot=3;","racialHeal(s,H*(.10+.012*r));z.hot=3;");
 if(scale!==1){
  patch("rawAttack=out.attackSpeed*1+passive.attackSpeed+g.attackSpeed","rawAttack=out.attackSpeed*"+scale+"+passive.attackSpeed+g.attackSpeed");
  // Cast unaffected: physical gear conversion is isolated from magical speed.
 }
 if(burst){
  const reference=buildSpeedBurst(html),code=reference.slice(reference.indexOf('function burstEligible('),reference.indexOf('const race=s=>'));
  if(!code.includes('function burstTick'))throw Error('burst source');
  patch("const race=s=>",code+"\nconst race=s=>");
  // C attack limits only, B regen and cast limits unchanged.
  patch("B:{attack:[125,200]","B:{attack:[175,300]");
  patch("const n=damageEnemy(s,attack(s),s.path!=='warrior',rng);","const n=damageEnemy(s,attack(s),s.path!=='warrior',rng);if(n>0&&f.hp>0)burstOnHit(s);");
  patch("+(z?.passiveHaste>0?(RACE_CANDIDATE==='C'?4:3):0),'attack')","+(z?.passiveHaste>0?(RACE_CANDIDATE==='C'?4:3):0)+(s.fight?.burstLeft>0?200:0),'attack')");
  patch("racialTick(s,dt,rng);if(s.fight!==f)return;","burstTick(f,dt);racialTick(s,dt,rng);if(s.fight!==f)return;");
  patch("return {growthCatalog,growthQuote,","return {burstEligible,growthCatalog,growthQuote,");
 }
 // Class identity is a separate, modest signature-skill candidate; no new saved fields.
 if(identity){
 const code=String.raw`
const identitySpecs={chaos:'calamity',oracle:'renewal',guardian:'bastion',ravager:'frenzy',beast:'huntcall',spirit:'spiritward',pyro:'sig_pyro',frostseer:'sig_frostseer',bloodsage:'sig_bloodsage',assassin:'sig_assassin',templar:'sig_templar',ranger:'sig_ranger',dragonmaster:'sig_dragonmaster',wardenpet:'sig_wardenpet',soulbinder:'sig_soulbinder'};
function identityBefore(s,k){const f=s.fight;if(k!==identitySpecs[s.spec])return;
 f.identitySkill=k;f.identityBeforeHP=s.hp;f.identityBeforeEnemy=f.hp;f.identityBeforeShield=f.shield;}
function identityRaw(s,raw,magic){const f=s.fight;if(!f?.identitySkill)return raw;
 const k=f.identitySkill;if(k==='calamity'&&magic)return raw+enemyRules[f.id][2]*.08;
 if(k==='sig_assassin'&&!magic&&f.hp<(enemies.find(e=>e.id===f.id).hp*.35))return raw*1.08;
 if(k==='frenzy'&&!magic)return raw*1.04;
 if(k==='sig_ranger'&&!magic&&f.effects.bleed>0)return raw*1.05;
 return raw;}
function identityAfter(s,f,k){if(f.identitySkill!==k)return;delete f.identitySkill;
 if(s.fight!==f||s.hp<=0)return;const H=maxHp(s),M=maxMp(s);
 switch(k){
 case 'renewal':s.mp=Math.min(M,s.mp+Math.ceil(M*.025));break;
 case 'bastion':if(f.shield>f.identityBeforeShield)f.shield=Math.ceil(f.shield*1.06);break;
 case 'huntcall':if(s.activePet&&f.hp<f.identityBeforeEnemy)f.effects.bond=Math.max(f.effects.bond,10);break;
 case 'spiritward':if(s.activePet&&s.hp>f.identityBeforeHP)s.hp=Math.min(H,s.hp+Math.ceil((s.hp-f.identityBeforeHP)*.06));break;
 case 'sig_pyro':if(f.hp<f.identityBeforeEnemy){f.identityBurn=3;f.identityBurnNext=1;f.identityBurnDmg=Math.ceil(attack(s)*.07);}break;
 case 'sig_frostseer':if(!enemies.find(e=>e.id===f.id).boss)f.identitySlow=3;break;
 case 'sig_bloodsage':s.hp=Math.min(H,s.hp+Math.min(H*.02,Math.max(0,f.identityBeforeEnemy-f.hp)*.05));break;
 case 'sig_templar':if(f.shield>f.identityBeforeShield)f.shield=Math.ceil(f.shield*1.05);break;
 case 'sig_dragonmaster':if(s.activePet&&f.hp<f.identityBeforeEnemy)f.effects.bond=Math.max(f.effects.bond,4);break;
 case 'sig_wardenpet':if(s.activePet&&s.hp>f.identityBeforeHP)s.hp=Math.min(H,s.hp+Math.ceil((s.hp-f.identityBeforeHP)*.06));break;
 case 'sig_soulbinder':if(s.activePet)s.mp=Math.min(M,s.mp+Math.ceil(M*.025));break;
 }
}
function identityTick(s,f,dt,rng){f.identitySlow=Math.max(0,(f.identitySlow||0)-dt);
 if(f.identityBurn>0){f.identityBurnNext-=dt;while(f.identityBurn>0&&f.identityBurnNext<=1e-8){f.identityBurn--;f.identityBurnNext+=1;const before=f.hp;f.hp=Math.max(0,f.hp-f.identityBurnDmg);vfxEvent(s,f,'bleed',{source:'status',target:'enemy',amount:before-f.hp});if(!f.hp){win(s,rng);return;}}}}
`;
 patch("const race=s=>",code+"\nconst race=s=>");
 patch("return rollEnemyDamage(s,raw*(1+Math.min(8,e.directPower)/100)","return rollEnemyDamage(s,identityRaw(s,raw,magic)*(1+Math.min(8,e.directPower)/100)");
 patch("()=>pet?growthAsPet(s,()=>resolveCore(s,k,rng)):resolveCore(s,k,rng),()=>true)","()=>{identityBefore(s,k);const result=pet?growthAsPet(s,()=>resolveCore(s,k,rng)):resolveCore(s,k,rng);identityAfter(s,f,k);return result;},()=>true)");
 patch("racialTick(s,dt,rng);if(s.fight!==f)return;","racialTick(s,dt,rng);if(s.fight!==f)return;identityTick(s,f,dt,rng);if(s.fight!==f)return;");
 patch("f.racial?.slow>0?1-.12*secondary():1);","f.racial?.slow>0?1-.12*secondary():1,f.identitySlow>0?.90:1);");
 }
 return h;
}
module.exports={buildDev3c};
