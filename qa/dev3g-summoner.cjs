'use strict';
const {buildAwaken3}=require('./awaken3-prototype.cjs');
function buildSummoner(html,variant='S1'){
 let h=buildAwaken3(html);const patch=(a,b)=>{if(h.split(a).length!==2)throw Error('anchor: '+a);h=h.replace(a,()=>b);};
 if(variant==='S0')return h;
 if(!['S1','S2'].includes(variant))throw Error('variant');
 // Offensive pet synergy limited to direct pet actions, not hero attacks or DoT.
 const code=String.raw`
function offensivePet(s){return !!s.pets[s.activePet]&&['wolf','mistlynx','starbat','griffin','cerberus','wyrm'].includes(petSpecies(s,s.activePet));}
function summonRaw(s,raw){const f=s.fight;if(!offensivePet(s))return raw;
 if(s.spec==='beast'&&f.effects.bond>0)return raw*BEAST;
 if(s.spec==='dragonmaster'&&f.identitySkill==='sig_dragonmaster')return raw*DRAGON;
 if(s.spec==='soulbinder'&&f.soulEcho>0){f.soulEcho=0;return raw*ECHO;}
 return raw;}
`.replace('BEAST',variant==='S1'?'1.12':'1.20').replace('DRAGON',variant==='S1'?'1.15':'1.25').replace('ECHO',variant==='S1'?'1.18':'1.30');
 patch("const race=s=>",code+"\nconst race=s=>");
 patch("own?growthHeroDamage(s,raw,magic,rng):rollEnemyDamage(s,raw,magic,rng)","own?growthHeroDamage(s,raw,magic,rng):rollEnemyDamage(s,summonRaw(s,raw),magic,rng)");
 patch("case 'sig_soulbinder':if(s.activePet)s.mp=Math.min(M,s.mp+Math.min(Math.floor(skillMp(s,k)*.5),Math.ceil(M*.025)));","case 'sig_soulbinder':if(s.activePet){s.mp=Math.min(M,s.mp+Math.min(Math.floor(skillMp(s,k)*.5),Math.ceil(M*.025)));if(offensivePet(s))f.soulEcho=4;}");
 patch("f.identitySlow=Math.max(0,(f.identitySlow||0)-dt);","f.identitySlow=Math.max(0,(f.identitySlow||0)-dt);f.soulEcho=Math.max(0,(f.soulEcho||0)-dt);");
 // Warden's new bonus becomes bounded ordinary-hit ward rather than duplicate Spirit healing.
 patch("case 'sig_wardenpet':if(s.activePet&&s.hp>f.identityBeforeHP)s.hp=Math.min(H,s.hp+Math.ceil((s.hp-f.identityBeforeHP)*.06));","case 'sig_wardenpet':if(s.activePet&&s.hp>f.identityBeforeHP){f.packWard=Math.ceil(H*.025);f.packWardLeft=4;}");
 patch("f.soulEcho=Math.max(0,(f.soulEcho||0)-dt);","f.soulEcho=Math.max(0,(f.soulEcho||0)-dt);f.packWardLeft=Math.max(0,(f.packWardLeft||0)-dt);");
 patch("const beforeHp=s.hp,originalDamage=dmg;","if(ordinary&&f.packWardLeft>0){const absorbed=Math.min(f.packWard||0,Math.floor(dmg*.12));f.packWard-=absorbed;dmg-=absorbed;}const beforeHp=s.hp,originalDamage=dmg;");
 return h;
}
module.exports={buildSummoner};
