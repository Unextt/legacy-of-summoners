'use strict';
const {buildDev3c}=require('./dev3c-prototype.cjs');
// Consolidated R3 + signature + earned burst. Independent resource candidate.
function buildDev3d(html,{economy='F0',burst=true,identity=true,scale=3}={}){
 let h=buildDev3c(html,{burst,identity,scale});const patch=(a,b)=>{if(h.split(a).length!==2)throw Error('anchor: '+a.slice(0,100));h=h.replace(a,()=>b);};
 patch("z.poison=6;z.poisonNext=1;","z.poison=8;z.poisonNext=1;");
 patch("*4/6)","*4/8)");
 patch("A*(1+.25*r),false,rng);racialHeal(s,H*(.10+.012*r))","A*(1.15+.30*r),false,rng);racialHeal(s,H*(.10+.012*r))");
 patch("else if(kind==='dawn')racialHeal(s,H*Math.min(.22,(.09+.018*r)*(RACE_CANDIDATE==='C'?1.1:1)));","else if(kind==='dawn'){dmg=racialDirect(s,A*(.55+.18*r),true,rng);racialHeal(s,H*Math.min(.22,(.09+.018*r)*(RACE_CANDIDATE==='C'?1.1:1)));}");
 patch("z.weakPct=kind==='shadow'?.28:.22","z.weakPct=kind==='shadow'?.28:.26");
 if(identity){
 // Refund never exceeds half of actual mana cost. No net generation from a free signature.
 patch("case 'renewal':s.mp=Math.min(M,s.mp+Math.ceil(M*.025));","case 'renewal':s.mp=Math.min(M,s.mp+Math.min(Math.floor(skillMp(s,k)*.5),Math.ceil(M*.025)));");
 patch("case 'sig_soulbinder':if(s.activePet)s.mp=Math.min(M,s.mp+Math.ceil(M*.025));","case 'sig_soulbinder':if(s.activePet)s.mp=Math.min(M,s.mp+Math.min(Math.floor(skillMp(s,k)*.5),Math.ceil(M*.025)));");
 }
 if(economy==='F1'||economy==='F2'){
 // Only high-level, active repeated use; base regen retained, lower-level characters unaffected.
 // Quote and actual charge remain consistent; refund follows actual charged cost.
 patch("const race=s=>","const growthManaMultiplier=s=>s.lv>=100?"+(economy==='F1'?1.35:1.70)+":1;\nconst race=s=>");
 // skillMp declaration located via exact expression check at runtime.
 const m=h.match(/const skillMp=\(s,k\)=>[^;\n]+;/);
 if(!m)throw Error('skillMp anchor');patch(m[0],m[0].replace('=>','=>Math.ceil((').slice(0,-1)+')*growthManaMultiplier(s));');
 }else if(economy!=='F0')throw Error('economy');
 return h;
}
module.exports={buildDev3d};
