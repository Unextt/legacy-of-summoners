'use strict';
const {buildRacePrototype}=require('./race2-prototype.cjs');
// Isolated growth/speed/regen research. No production files or cache changed.
function buildGrowthPrototype(html, candidate='B', stage='all'){
 if(!['A','B','C'].includes(candidate)||!['passive','speed','regen','all'].includes(stage))throw Error('candidate/stage');
 let source=buildRacePrototype(html,candidate);
 const patch=(from,to)=>{if(source.split(from).length!==2)throw Error('patch anchor not unique: '+from.slice(0,100));source=source.replace(from,()=>to);};
 const code=String.raw`
const GROWTH_CANDIDATE='__CANDIDATE__',GROWTH_STAGE='__STAGE__';
const growthSpeed=()=>GROWTH_STAGE==='speed'||GROWTH_STAGE==='all';
const growthRegen=()=>GROWTH_STAGE==='regen'||GROWTH_STAGE==='all';
const growthCatalog={};
const raceGrowth={
 shadow:[['Темная концентрация','castSpeed'],['Поток бездны','mpRegen'],['Кровавый обмен','lifesteal'],['Сумеречный рефлекс','attackSpeed']],
 dawn:[['Светлая кровь','hpRegen'],['Источник света','mpRegen'],['Священная стойкость','ordinaryGuard'],['Внутреннее сияние','healPower']],
 wild:[['Проворство','attackSpeed'],['Живительная роса','hpRegen'],['Дыхание леса','mpRegen'],['Единение','petPower']]
};
const pathGrowth={
 mage:[['Восстановление маны','mpRegen'],['Быстрое колдовство','castSpeed'],['Магическое проникновение','magicPen']],
 warrior:[['Боевой темп','attackSpeed'],['Выносливость','hpRegen'],['Мастерство оружия','directPower']],
 summoner:[['Общий ритм','attackSpeed'],['Связь жизни','linkedRegen'],['Поток единства','mpRegen']]
};
const specGrowth={chaos:['Разрушение защиты','magicPen'],oracle:['Вечный источник','mpRegen'],pyro:['Огненный ритм','castSpeed'],frostseer:['Ледяная концентрация','mpRegen'],bloodsage:['Кровавый круг','lifesteal'],guardian:['Каменная кровь','hpRegen'],ravager:['Бешеный темп','attackSpeed'],assassin:['Танец клинков','attackSpeed'],templar:['Светлая стойкость','hpRegen'],ranger:['Быстрая тетива','attackSpeed'],beast:['Ритм охоты','attackSpeed'],spirit:['Исцеляющая связь','hpRegen'],dragonmaster:['Дыхание дракона','petPower'],wardenpet:['Жизнь стаи','hpRegen'],soulbinder:['Поток душ','mpRegen']};
const growthStatLive=k=>['attackSpeed','castSpeed','hpRegen','mpRegen','linkedRegen'].includes(k);
function growthAdd(group,id,rows,levels,cost){rows.forEach(([name,stat],i)=>{const rates=group==='race'?[2,.02,.04]:group==='path'?[3,.03,.06]:[5,.04,.08];growthCatalog[group+'_'+id+'_'+i]={group,id,name,stat,lv:levels[i],cost,per:stat==='hpRegen'||stat==='linkedRegen'?rates[1]:stat==='mpRegen'?rates[2]:rates[0],ready:growthStatLive(stat)};});}
for(const [id,rows] of Object.entries(raceGrowth))growthAdd('race',id,rows,[10,25,50,80],[40,80,160,320,640]);
for(const [id,rows] of Object.entries(pathGrowth))growthAdd('path',id,rows,[25,50,80],[120,240,480]);
for(const [id,row] of Object.entries(specGrowth))growthAdd('spec',id,[row],[90],[200,400,800]);
function growthEligible(s,d){return !!d&&s[d.group]===d.id&&s.lv>=d.lv;}
function growthValid(s,raw){return !!raw&&typeof raw==='object'&&!Array.isArray(raw)&&Object.entries(raw).every(([k,n])=>Object.hasOwn(growthCatalog,k)&&growthEligible(s,growthCatalog[k])&&Number.isInteger(n)&&n>=1&&n<=growthCatalog[k].cost.length);}
function growthQuote(s,k){const d=growthCatalog[k];if(!d)return null;const rank=s.growthMastery?.[k]||0,cost=d.cost[rank]??null;return {rank,cost,eligible:growthEligible(s,d),ready:d.ready,can:d.ready&&growthEligible(s,d)&&!s.fight&&!s.run&&cost!==null&&Number.isSafeInteger(s.jp)&&s.jp>=cost};}
function growthTrain(s,k){const q=growthQuote(s,k);if(!q?.can)return false;s.growthMastery={...s.growthMastery,[k]:q.rank+1};s.jp-=q.cost;return true;}
function growthEffects(s){const out={attackSpeed:0,castSpeed:0,hpRegen:0,mpRegen:0,linkedRegen:0};for(const [k,n] of Object.entries(s.growthMastery||{})){const d=growthCatalog[k];if(d?.ready&&growthEligible(s,d))out[d.stat]+=d.per*n;}return out;}
const growthCaps={A:{attack:[75,125],cast:[40,60],hp:.5,mp:.6,baseHp:.08,baseMp:.12},B:{attack:[125,200],cast:[75,100],hp:1,mp:1,baseHp:.15,baseMp:.20},C:{attack:[175,300],cast:[100,150],hp:1.5,mp:1.5,baseHp:.25,baseMp:.30}};
function growthSpeedValue(raw,temp,type){const cap=growthCaps[GROWTH_CANDIDATE][type];const permanent=Math.min(cap[0],Math.min(75,Math.max(0,raw))+.5*Math.max(0,raw-75));return Math.min(cap[1],permanent+Math.max(0,temp));}
function growthInterval(s){return Math.max(.25,normalInterval(s)/(1+combatTraits(s).attackSpeed/100));}
function growthRegenRates(s){const c=growthCaps[GROWTH_CANDIDATE],e=growthEffects(s),H=maxHp(s),M=maxMp(s),stone=1+stoneBonus(s,'regen')/100;
 return {hp:H*Math.min(c.hp,c.baseHp+e.hpRegen+(s.pets[s.activePet]?e.linkedRegen:0))/100,mp:Math.max(1*stone,Math.min(M*c.mp/100,Math.max(1,M*(c.baseMp+e.mpRegen)/100)*stone))};}
`;
 patch("const race=s=>",code.replace('__CANDIDATE__',candidate).replace('__STAGE__',stage)+"\nconst race=s=>");
 patch("version:9,professionMastery:{},combatAuto:","version:9,professionMastery:{},growthMastery:{},combatAuto:");
 patch("base.professionMastery=PM.clean(base,x.professionMastery);","base.professionMastery=PM.clean(base,x.professionMastery);if(!growthValid(base,base.growthMastery))return null;");
 // The legacy trait pipeline remains intact for accuracy/evasion; speed mode uses uncapped raw totals.
 patch("const passive=PM.effects(s);for(const t of Object.keys(out))out[t]=Math.min(traitCaps[t],out[t]+passive[t]);","const passive=PM.effects(s),g=growthEffects(s),rawAttack=out.attackSpeed+passive.attackSpeed+g.attackSpeed,rawCast=out.castSpeed+passive.castSpeed+g.castSpeed;for(const t of Object.keys(out))out[t]=Math.min(traitCaps[t],out[t]+passive[t]);");
 patch("}return out;}\nconst normalInterval","}if(growthSpeed()){const z=s.fight?.racial;out.attackSpeed=growthSpeedValue(rawAttack,(z?.haste>0?6*secondary():0)+(z?.passiveHaste>0?(RACE_CANDIDATE==='C'?4:3):0),'attack');out.castSpeed=growthSpeedValue(rawCast,s.path==='mage'&&s.fight?.effects.r13Cast>0?8:0,'cast');}return out;}\nconst normalInterval");
 patch("interval:tickBase(normalInterval(s))/(1+t.attackSpeed/100)","interval:growthSpeed()?Math.max(.25,normalInterval(s)/(1+t.attackSpeed/100)):tickBase(normalInterval(s))/(1+t.attackSpeed/100)");
 patch("return tickBase(a.cast)/(1+combatTraits(s).castSpeed/100);","return growthSpeed()?Math.max(.25,tickBase(a.cast)/(1+combatTraits(s).castSpeed/100)):tickBase(a.cast)/(1+combatTraits(s).castSpeed/100);");
 patch("s.mp=Math.min(maxMp(s),s.mp+dt*(1+stoneBonus(s,'regen')/100));","if(growthRegen()){const rates=growthRegenRates(s);if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+rates.hp*dt);s.mp=Math.min(maxMp(s),s.mp+rates.mp*dt);}else s.mp=Math.min(maxMp(s),s.mp+dt*(1+stoneBonus(s,'regen')/100));");
 patch("f.heroNext-=dt;if(f.heroNext<=0&&!f.casting){const plan=speedPlan(normalInterval(s),combatTraits(s).attackSpeed,f.attackCredit||0);f.heroNext=plan.time;f.attackCredit=plan.credit;","f.heroNext-=dt;if(growthSpeed()&&f.casting)f.heroNext=Math.max(0,f.heroNext);if(f.heroNext<=0&&!f.casting){if(growthSpeed()){f.heroNext=Math.max(0,f.heroNext+growthInterval(s));}else{const plan=speedPlan(normalInterval(s),combatTraits(s).attackSpeed,f.attackCredit||0);f.heroNext=plan.time;f.attackCredit=plan.credit;}");
 patch("return {racialSkill,raceSlots,vfxObserve","return {growthCatalog,growthQuote,growthTrain,growthEffects,growthSpeedValue,growthInterval,growthRegenRates,racialSkill,raceSlots,vfxObserve");
 return source;
}
module.exports={buildGrowthPrototype};
