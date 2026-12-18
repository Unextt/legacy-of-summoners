import { FateCombat } from '../combat/fate.mjs';
import { enemies, gearFor } from '../data/catalog.mjs';
import { stoneBonus } from '../items/stones.mjs';
import { equipped } from '../data/equipment.mjs';
import { cardRank, rarityOf, cleanProperties, skillMp, Loot32 } from '../items/gear.mjs';
import { skills } from '../data/skills.mjs';
import { aw, offensivePet } from '../characters/jobs.mjs';
import { enemyRules } from '../data/regions.mjs';
import { normalInterval, combatTraits } from '../combat/traits.mjs';
import { maxHp, attack, maxMp } from '../characters/stats.mjs';
import { markBattleCue } from '../economy/contracts.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { Echo } from '../items/echo.mjs';
import { Talent } from '../skills/mastery.mjs';
import { note } from '../core/profile.mjs';
import { damageEnemy, win, vfxEvent, rollEnemyDamage } from '../combat/battle.mjs';
// rules

const RACE_CANDIDATE='B';
const raceSlots=['bolt','drain','curse','ward','stun'];
const racialNames={
 shadow:['Теневой импульс','Похищение жизни','Проклятие уязвимости','Плащ теней','Разрыв воли'],
 dawn:['Кара света','Исцеляющее сияние','Печать правосудия','Божественный барьер','Ослепляющая вспышка'],
 wild:['Удар дикого зверя','Дыхание природы','Ядовитые шипы','Звериные инстинкты','Оплетающие корни']
};
const racialDescriptions={
 shadow:['Магический урон','Урон и лечение','Снижает урон врага и усиливает следующий прямой удар','Поглощает урон','Оглушает и прерывает тяжёлую атаку'],
 dawn:['Урон и ослабление следующей обычной атаки','Магический удар и лечение героя','Снижает урон врага','Усиленный щит','Оглушает и ослабляет следующую обычную атаку'],
 wild:['Физический урон','Физический удар, мгновенное и постепенное лечение','Яд и снижение урона врага, пока действует яд','Щит и ускорение атак','Прерывание и замедление обычного врага']
};
function racialSkill(s,k){const a=skills[k],i=raceSlots.indexOf(k);return i<0||!a?a:{...a,name:racialNames[s.race][i],desc:racialDescriptions[s.race][i]};}
const secondary=()=>RACE_CANDIDATE==='A'?.5:RACE_CANDIDATE==='C'?1.25:1;
const passiveEnabled=()=>RACE_CANDIDATE!=='A';
function raceState(f){return f.racial||(f.racial={passiveCd:0,mark:0,markPct:0,expose:0,weakPct:0,haste:0,passiveHaste:0,slow:0,hot:0,hotNext:0,poison:0,poisonNext:0,poisonDmg:0});}
function racialDirect(s,raw,magic,rng){const f=s.fight,z=raceState(f),e=enemies.find(e=>e.id===f.id);
// @legacy-space
 if(passiveEnabled()&&s.race==='shadow'&&z.passiveCd<=0&&f.hp/(f.maxHp||e.hp)<.35){raw*=1+(RACE_CANDIDATE==='C'?.08:.06);z.passiveCd=12;}
 return damageEnemy(s,raw,magic,rng);}
function racialHeal(s,n){if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+Math.ceil(Rifts.heal(s,growthOwnHeal(s,n))));}
function racialShield(s,n){const f=s.fight,n2=Math.ceil(n);if(n2>f.shield){f.shield=n2;f.effects.ward=6;}}
function racialMark(z,p){z.mark=3;z.markPct=Math.max(z.markPct,p*secondary());}
// Conditional techniques on the original four rank tracks. Levels, costs,
// additive stats and saved ranks are unchanged; ranks 1/3/5 unlock each step.
const raceMilestones={
 shadow:[[3,5,7],[1,1.5,2],[6,9,12],[4,6,8]],
 dawn:[[6,9,12],[4,7,10],[4,6,8],[4,6,8]],
 wild:[[6,9,12],[3,4,5],[1,1.5,2],[1,2,3]]
};
function racialMilestone(race,rank,index=0){const tier=rank>=5?2:rank>=3?1:rank>=1?0:-1;return tier<0?0:raceMilestones[race]?.[index]?.[tier]||0;}
function racialGrowthEffect(s,index){const key='race_'+s.race+'_'+index;return growthEligible(s,growthCatalog[key])?racialMilestone(s.race,s.growthMastery?.[key]||0,index):0;}
function racialResolve(s,k,rng){const f=s.fight,z=raceState(f),r=s.skill[k]+cardRank(s,k)*.25,A=attack(s),H=maxHp(s),boss=enemies.find(e=>e.id===f.id).boss,kind=s.race,tactic=racialGrowthEffect(s,0),rank25=racialGrowthEffect(s,1),rank50=racialGrowthEffect(s,2),rank80=racialGrowthEffect(s,3);let dmg=0;
 switch(k){
 case 'bolt':dmg=racialDirect(s,A*(kind==='shadow'?1.5+.5*r:1.45+.45*r),kind!=='wild',rng);if(kind==='dawn')racialMark(z,.08+(f.shield>0?rank80/100:0));break;
 case 'drain':
 if(kind==='shadow'){const before=f.hp;dmg=racialDirect(s,A*(1+.3*r),true,rng);racialHeal(s,Math.min((before-f.hp)*(.65+(s.hp<=H*.4?rank50/100:0)),s.lv>=50?Math.ceil(H*.28):Infinity));if(tactic&&before>f.hp&&f.effects.weak>0)s.mp=Math.min(maxMp(s),s.mp+tactic);}
 else if(kind==='dawn'){dmg=racialDirect(s,A*(.55+.18*r),true,rng);racialHeal(s,H*Math.min(.22,(.09+.018*r)*(RACE_CANDIDATE==='C'?1.1:1)));if(rank25&&dmg>0&&z.mark>0)s.mp=Math.min(maxMp(s),s.mp+rank25);}
 else {dmg=racialDirect(s,A*(1.15+.30*r),false,rng);racialHeal(s,H*(.10+.012*r+(z.poison>0?rank25/100:0)));z.hot=3;z.hotNext=1;}
 break;
 case 'curse':
 if(kind==='wild'){z.poison=8+(z.haste>0?rank80:0);z.poisonNext=1;z.poisonDmg=Math.max(1,Math.ceil(A*(.16+.045*r)*(RACE_CANDIDATE==='C'?1.1:1)*4/8));}
 else {f.effects.weak=6+r*.5+(kind==='shadow'&&s.mp<=maxMp(s)*.5?rank25:0);z.weakPct=kind==='shadow'?.28:.26;if(kind==='shadow')z.expose=(.05+(f.hp>(f.maxHp||enemies.find(e=>e.id===f.id).hp)*.65?rank80/100:0))*secondary();}break;
 case 'ward':
 racialShield(s,H*((kind==='shadow'?.16+.04*r:kind==='dawn'?(.20+.04*r)*(RACE_CANDIDATE==='C'?1.1:1):.16+.04*r)+(kind==='dawn'&&s.hp<=H*.4?tactic/100:0)));if(kind==='wild')z.haste=5+(z.poison>0?rank50:0);break;
 case 'stun':
 f.effects.stun=Math.max(f.effects.stun,boss?1:(kind==='shadow'?1.5:kind==='dawn'?1.25:1)+r*.25);
 if(f.telegraph>0){if(kind==='dawn'&&rank50)racialShield(s,H*rank50/100);if(kind==='wild'&&tactic&&z.poison>0){racialHeal(s,H*tactic*Math.min(8,z.poison)/800);z.poison=0;z.poisonNext=0;}f.telegraph=0;f.bossNext=7;markBattleCue(s,'interrupt','Тяжёлая атака прервана');note(s,'Тяжёлая атака прервана!');}
 if(kind==='dawn')racialMark(z,.10);if(kind==='wild'&&!boss)z.slow=f.effects.stun+3;break;
 }
 note(s,racialSkill(s,k).name+(dmg?' : '+dmg+' урона':''));
 if(f.hp<=0)win(s,rng);
}
function racialTick(s,dt,rng){const f=s.fight,z=f.racial;if(!z)return;
 for(const k of ['passiveCd','mark','haste','passiveHaste','slow'])z[k]=Math.max(0,z[k]-dt);
 if(!z.mark)z.markPct=0;
 if(z.hot){z.hotNext-=dt;while(z.hot&&z.hotNext<=1e-8){z.hotNext+=1;z.hot--;const before=s.hp;racialHeal(s,maxHp(s)*.012);if(s.hp>before)vfxEvent(s,f,'heal',{source:'hero',skillId:'drain',target:'hero',amount:s.hp-before});}}
 if(z.poison){z.poisonNext-=dt;while(z.poison&&z.poisonNext<=1e-8){z.poisonNext+=1;z.poison--;const before=f.hp;f.hp=Math.max(0,f.hp-z.poisonDmg);vfxEvent(s,f,'bleed',{source:'status',skillId:'curse',target:'enemy',amount:before-f.hp});if(!f.hp){win(s,rng);return;}}}
}


const GROWTH_CANDIDATE='B',GROWTH_STAGE='all';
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
const growthStatLive=k=>true;
function growthAdd(group,id,rows,levels,cost){rows.forEach(([name,stat],i)=>{const rates=group==='race'?[2,.02,.04]:group==='path'?[3,.03,.06]:[5,.04,.08];growthCatalog[group+'_'+id+'_'+i]={group,id,name,stat,lv:levels[i],cost,per:stat==='hpRegen'||stat==='linkedRegen'?rates[1]:stat==='mpRegen'?rates[2]:['attackSpeed','castSpeed'].includes(stat)?rates[0]:group==='race'?.6:group==='path'?.8:1,ready:growthStatLive(stat)};});}
for(const [id,rows] of Object.entries(raceGrowth))growthAdd('race',id,rows,[10,25,50,80],[40,80,160,320,640]);
for(const [id,rows] of Object.entries(pathGrowth))growthAdd('path',id,rows,[25,50,80],[120,240,480]);
for(const [id,row] of Object.entries(specGrowth))growthAdd('spec',id,[row],[90],[200,400,800]);
function growthEligible(s,d){return !!d&&s[d.group]===d.id&&s.lv>=d.lv;}
function growthValid(s,raw){return !!raw&&typeof raw==='object'&&!Array.isArray(raw)&&Object.entries(raw).every(([k,n])=>Object.hasOwn(growthCatalog,k)&&growthEligible(s,growthCatalog[k])&&Number.isInteger(n)&&n>=1&&n<=growthCatalog[k].cost.length);}
function growthQuote(s,k){const d=growthCatalog[k];if(!d)return null;const rank=s.growthMastery?.[k]||0,cost=d.cost[rank]??null;const racial=d.group==='race',index=racial?Number(k.at(-1)):0,nextRank=racial?[1,3,5].find(n=>n>rank):null;return {rank,cost,eligible:growthEligible(s,d),ready:d.ready,tactic:racial?racialMilestone(d.id,rank,index):0,nextRank,nextTactic:nextRank?racialMilestone(d.id,nextRank,index):0,can:d.ready&&growthEligible(s,d)&&!s.fight&&!s.run&&cost!==null&&Number.isSafeInteger(s.jp)&&s.jp>=cost};}
function growthTrain(s,k){const q=growthQuote(s,k);if(!q?.can)return false;s.growthMastery={...s.growthMastery,[k]:q.rank+1};s.jp-=q.cost;return true;}
function growthEffects(s){const out={attackSpeed:0,castSpeed:0,hpRegen:0,mpRegen:0,linkedRegen:0,lifesteal:0,ordinaryGuard:0,healPower:0,petPower:0,magicPen:0,directPower:0};for(const [k,n] of Object.entries(s.growthMastery||{})){const d=growthCatalog[k];if(d?.ready&&growthEligible(s,d))out[d.stat]+=d.per*n;}return out;}
const growthCaps={A:{attack:[75,125],cast:[40,60],hp:.5,mp:.6,baseHp:.08,baseMp:.12},B:{attack:[175,300],cast:[75,100],hp:1,mp:1,baseHp:.15,baseMp:.20},C:{attack:[175,300],cast:[100,150],hp:1.5,mp:1.5,baseHp:.25,baseMp:.30}};
function growthSpeedValue(raw,temp,type){const cap=growthCaps[GROWTH_CANDIDATE][type];const permanent=Math.min(cap[0],Math.min(75,Math.max(0,raw))+.5*Math.max(0,raw-75));return Math.min(cap[1],permanent+Math.max(0,temp));}
function growthInterval(s){return Math.max(.25,normalInterval(s)/(1+combatTraits(s).attackSpeed/100));}
function growthRegenRates(s){const c=growthCaps[GROWTH_CANDIDATE],e=growthEffects(s),H=maxHp(s),M=maxMp(s),stone=1+(stoneBonus(s,'regen')+Loot32.stat(s,'regen'))/100;
 return {hp:H*Math.min(c.hp,c.baseHp+e.hpRegen+aw(s).hpRegen/100+(s.pets[s.activePet]?e.linkedRegen:0))/100,mp:Math.max(1*stone,Math.min(M*c.mp/100,Math.max(1,M*(c.baseMp+e.mpRegen+aw(s).mpRegen/100)/100)*stone))};}


const growthPetAction=new WeakSet();
function growthAsPet(s,fn){const had=growthPetAction.has(s);growthPetAction.add(s);try{return fn();}finally{if(!had)growthPetAction.delete(s);}}
function growthDamageRates(s){const e=growthEffects(s);return {direct:Math.min(8,e.directPower),magicPen:Math.min(10,e.magicPen)};}
function growthHeroDamage(s,raw,magic,rng){const e=growthDamageRates(s),f=s.fight,armor=Rifts.rules(s)?.resist??enemyRules[f.id][2];
 if(f.racial?.expose>0){raw*=1+f.racial.expose;f.racial.expose=0;}
 return rollEnemyDamage(s,identityRaw(s,raw,magic)*(1+e.direct/100)+(magic?armor*e.magicPen/100:0),magic,rng);}
// Effective rates for the current state; without a fight only permanent sources apply.
function growthLifeRates(s){
 const item=Loot32.stat(s,'leech'),fate=FateCombat.leech(s),raw=growthEffects(s).lifesteal+aw(s).lifesteal/100+fate+item;
 return {percent:Math.min(fate?10:6,raw),hpRatio:(fate?.004:.003)+.002*item/Loot32.stats.leech.cap};
}
function growthLife(s,actual){const f=s.fight;if(!f||s.hp<=0||actual<=0)return;const {percent,hpRatio}=growthLifeRates(s);if(!percent)return;const H=maxHp(s);
 const t=Math.floor(f.elapsed+1e-8);if(f.growthLifeSecond!==t){f.growthLifeSecond=t;f.growthLifeUsed=0;}
 // Artifact leech raises the tiny per-second budget as well as the nominal
 // percent. The artifact source remains capped; even Fate cannot exceed 0.6% HP/s.
 const budget=H*hpRatio;
 const heal=Math.max(0,Math.min(actual*percent/100,budget-(f.growthLifeUsed||0),H-s.hp));
 s.hp+=Rifts.heal(s,heal);f.growthLifeUsed=(f.growthLifeUsed||0)+heal;
}
function growthHealBonus(s){return Math.min(10,growthEffects(s).healPower+Loot32.stat(s,'heal'))+Talent.effect(s,'heal');}
function growthOwnHeal(s,n){return n*(1+growthHealBonus(s)/100);}
function growthGuardBonus(s){return Math.min(8,growthEffects(s).ordinaryGuard+aw(s).guard)+Talent.effect(s,'guard');}
function growthGuard(s,dmg,minimum){return Math.max(minimum,Math.floor(dmg*(1-growthGuardBonus(s)/100)));}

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



// LEGEND.2 — deterministic encounter resources, with no extra random rolls.
const Legend=(()=>{
 const catalog={
 chaos:{name:'Нестабильность',max:3,icon:'bolt',color:'#b798eb',desc:'Три магических попадания усиливают следующий магический удар на 12%.'},
 oracle:{name:'Предвидение',max:3,icon:'star',color:'#e4ce8c',desc:'Три применения навыков возвращают 3% максимальной маны.'},
 pyro:{name:'Жар',max:4,icon:'bolt',color:'#f18b65',desc:'Четыре магических попадания воспламеняют цель на три тика горения.'},
 frostseer:{name:'Иней',max:3,icon:'snowflake',color:'#a7d8f6',desc:'Три магических попадания замедляют врага на 3 с, босса — на 1 с.'},
 bloodsage:{name:'Кровавый долг',max:4,icon:'heart',color:'#e08191',desc:'Четыре попадания при HP ниже 75% восстанавливают до 3% максимального HP.'},
 guardian:{name:'Контратака',max:3,icon:'shield-alt',color:'#a9c5e0',desc:'Три заблокированных обычных удара усиливают следующую физическую атаку на 15%.'},
 ravager:{name:'Ярость',max:3,icon:'blade',color:'#f5ad75',desc:'Три обычных удара, нанёсших герою урон, усиливают следующую физическую атаку на 12%.'},
 assassin:{name:'Метка смерти',max:2,icon:'skull',color:'#c0aecc',desc:'Два физических крита создают метку. Следующий физический удар по цели с HP не выше 40% усилен на 18%.'},
 templar:{name:'Свет воздаяния',max:3,icon:'star',color:'#eddb94',desc:'Три обычных удара, поглощённых щитом, восстанавливают щит до 5% максимального HP на 4 с.'},
 ranger:{name:'След добычи',max:4,icon:'blade',color:'#a9ce7a',desc:'Четыре физических попадания вызывают кровотечение на 5 с, не сокращая уже действующее.'},
 beast:{name:'Инстинкт стаи',max:4,icon:'paw',color:'#b6d990',desc:'Четыре попадания питомцев ускоряют ближайшую автоатаку основного питомца.'},
 spirit:{name:'Свет духа',max:3,icon:'heart',color:'#a6e3bc',desc:'Три попадания питомцев исцеляют героя на 2% максимального HP и дают щит на 3% HP.'},
 dragonmaster:{name:'Драконье пламя',max:3,icon:'bolt',color:'#e6ab74',desc:'Три попадания питомцев под действием связи усиливают следующий удар питомца на 15%.'},
 wardenpet:{name:'Сплочённость',max:3,icon:'shield-alt',color:'#b9d1da',desc:'Три обычных удара по хозяину с активным питомцем создают дополнительную защиту стаи на 5% максимального HP.'},
 soulbinder:{name:'Резонанс душ',max:4,icon:'paw',color:'#d6b7ed',desc:'Чередование попаданий героя и питомцев накапливает резонанс. Четыре заряда возвращают 2% маны с одним или 4% с двумя призванными питомцами.'}
 };
 // Preserve elapsed time to the next tick and refuse weaker overwrites. An
 // expired effect cannot leak its old snapshot into another application.
 function burnPower(s,ratio,scale=1,source='sig_pyro'){
  const amp=s.spec==='pyro'&&skills[source]?.legend?3.2:1;
  return Math.max(1,Math.ceil(attack(s)*ratio*scale*amp*(1+Talent.effect(s,'dot')/100)));
 }
 function burn(s,ratio,ticks,scale=1,source='sig_pyro'){
  const f=s.fight,power=burnPower(s,ratio,scale,source);
  if(f.identityBurn>0&&power<f.identityBurnDmg)return;
  if(!f.identityBurn){f.identityBurnNext=1;f.identityBurnChain=0;}
  f.identityBurnDmg=power;f.identityBurn=Math.max(f.identityBurn||0,ticks);f.identityBurnSkill=source;
 }
  const burnRamp=s=>Talent.effect(s,'meteorEmber')?1.5+Talent.capstone(s,'chargedPower')/100:1;
 function detonate(s,ratio){
  const f=s.fight;if(!(f.identityBurn>0))return 0;
  let amount=f.identityBurnDmg*f.identityBurn;
  if(burnRamp(s)>1)amount+=(Math.ceil(f.identityBurnDmg*burnRamp(s))-f.identityBurnDmg)*Math.floor((f.identityBurn+(f.identityBurnChain||0))/3);
  f.identityBurn=0;f.identityBurnChain=0;f.identityBurnDmg=0;f.identityBurnNext=0;
  return amount*ratio;
 }
 const def=s=>s.lv>=50&&Object.hasOwn(catalog,s.spec)?catalog[s.spec]:null;
 const state=s=>{const d=def(s),f=s.fight;if(!d||!f)return null;let z=f.legend;if(!z||z.spec!==s.spec||!Number.isInteger(z.n)||z.n<0||z.n>d.max||!Number.isFinite(z.ready)||z.ready<0||z.ready>(f.elapsed||0)+8||![null,'hero','pet'].includes(z.last))z=f.legend={spec:s.spec,n:0,ready:0,last:null};return z;};
 const info=s=>{const d=def(s),z=s.fight?.legend;return d?{...d,n:z?.spec===s.spec&&Number.isInteger(z.n)?Math.min(d.max,Math.max(0,z.n)):0}:null;};
 const charge=(s,z)=>{if((s.fight.elapsed||0)<z.ready)return false;z.n=Math.min(catalog[s.spec].max,z.n+1);return z.n===catalog[s.spec].max;};
 const full=(s,z)=>z.n===catalog[s.spec].max&&(s.fight.elapsed||0)>=z.ready;
 const spend=(s,z)=>{z.n=0;z.ready=(s.fight.elapsed||0)+6-Talent.effect(s,'recovery');};
 const heal=(s,p)=>{if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+Rifts.heal(s,Math.ceil(maxHp(s)*p*(1+Talent.effect(s,'proc')/100))));};
 const mana=(s,p)=>{s.mp=Math.min(maxMp(s),s.mp+Math.ceil(maxMp(s)*p*(1+Talent.effect(s,'proc')/100)));};
 const shield=(s,p)=>{const f=s.fight,n=Math.ceil(maxHp(s)*p*(1+Talent.effect(s,'proc')/100));if(n>f.shield){f.shield=n;f.effects.ward=Math.max(f.effects.ward||0,4);}};
 function raw(s,value,own,magic,id,skillId){const z=state(s),f=s.fight;if(!z)return value;
  if(own&&!magic&&f.guardRiposteUntil>f.elapsed){const boost=f.guardRipostePower;f.guardRiposteUntil=0;value*=1+boost;}
  if(id&&id===s.activePet&&!skillId&&f.huntStrikeUntil>f.elapsed){f.huntStrikeUntil=0;value*=1+f.huntStrikePower;}
  if(id&&f.soulEcho>0&&f.soulEchoPower>.30&&offensivePet(s))value*=(1+f.soulEchoPower)/1.30;
  if(!full(s,z))return value;let scale=1;
  if(s.spec==='chaos'&&own&&magic)scale=1.12;
  if(s.spec==='guardian'&&own&&!magic)scale=1.15;
  if(s.spec==='ravager'&&own&&!magic)scale=1.12;
  if(s.spec==='assassin'&&own&&!magic){
   const slash=f.identitySkill==='sig_assassin'&&signatureBonus(s)*100;
   if(slash)scale=1+slash/100;
   else if(f.hp<=.4*(f.maxHp||enemies.find(e=>e.id===f.id).hp))scale=1.18;
  }
  if(s.spec==='dragonmaster'&&id)scale=1.15;
  if(scale!==1){scale=1+(scale-1)*(1+Talent.effect(s,'proc')/100);spend(s,z);}return value*scale;
 }
 function hit(s,own,magic,crit,actual,id){const z=state(s),f=s.fight;if(!z||actual<=0||f.hp<=0||s.hp<=0)return;switch(s.spec){
 case 'chaos':if(own&&magic)charge(s,z);break;
 case 'pyro':if(own&&magic&&charge(s,z)){burn(s,.43,3,1+Talent.effect(s,'proc')/100);spend(s,z);}break;
 case 'frostseer':if(own&&magic&&charge(s,z)){const boss=enemies.find(e=>e.id===f.id)?.boss||Rifts.rules(s)?.boss;f.identitySlow=Math.max(f.identitySlow||0,(boss?1:3)*(1+Talent.effect(s,'proc')/100));spend(s,z);}break;
 case 'bloodsage':if(own&&s.hp<maxHp(s)*.75&&charge(s,z)){heal(s,.03);spend(s,z);}break;
 case 'assassin':if(own&&!magic&&crit)charge(s,z);break;
 case 'ranger':if(own&&!magic&&charge(s,z)){if(!f.effects.bleed)f.bleedNext=1;f.effects.bleed=Math.max(f.effects.bleed||0,5);f.legendBleedUntil=(f.elapsed||0)+5;f.legendBleedPower=Math.max(f.legendBleedPower||0,Math.ceil(attack(s)*.12*(1+Talent.effect(s,'proc')/100)));spend(s,z);}break;
 case 'beast':if(id&&charge(s,z)){f.petNext=Math.min(f.petNext,.25);if(Talent.effect(s,'proc')>0)f.effects.bond=Math.max(f.effects.bond||0,Talent.effect(s,'proc')/5);spend(s,z);}break;
 case 'spirit':if(id&&charge(s,z)){heal(s,.02);shield(s,.03);spend(s,z);}break;
 case 'dragonmaster':if(id&&f.effects.bond>0)charge(s,z);break;
 case 'soulbinder':if((own||id)&&s.pets[s.activePet]){const source=own?'hero':'pet';if(z.last&&z.last!==source&&charge(s,z)){mana(s,Echo.secondaryPet(s) ? .04 : .02);spend(s,z);}z.last=source;}break;
 }}
 function guard(s,damage,ordinary,blocked){const z=state(s),f=s.fight;if(!z||!ordinary||s.hp<=0)return;
  const mend=Talent.effect(s,'shieldMend');
  if(mend&&blocked>0&&s.hp<maxHp(s)&&f.elapsed>=(f.classMendReady||0)){
   const H=maxHp(s),n=Math.min(H*.03,blocked*mend/100);
   const before=s.hp;s.hp=Math.min(H,s.hp+Rifts.heal(s,n));f.classMendReady=f.elapsed+7;if(s.hp>before)vfxEvent(s,f,'heal',{source:'hero',target:'hero',amount:s.hp-before});
  }
  const interval=Talent.effect(s,'guardCharge');
  if(blocked>0&&interval&&f.elapsed>=(f.classGuardReady||0)&&f.elapsed>=z.ready&&z.n<catalog[s.spec].max){
   charge(s,z);f.classGuardReady=f.elapsed+interval;
  }
  switch(s.spec){
 case 'guardian':if(blocked>0)charge(s,z);break;
 case 'ravager':if(damage>0)charge(s,z);break;
 case 'templar':if(blocked>0&&charge(s,z)){shield(s,.05);spend(s,z);}break;
 case 'wardenpet':if(s.pets[s.activePet]&&(damage>0||blocked>0)&&charge(s,z)){f.packWard=Math.max(f.packWard||0,Math.ceil(maxHp(s)*.05*(1+Talent.effect(s,'proc')/100)));f.packWardLeft=Math.max(f.packWardLeft||0,4);spend(s,z);}break;
 }}
 function skill(s,k,priorTelegraph=0,preMana=s.mp+skillMp(s,k)){const z=state(s),f=s.fight;if(!z||!skills[k])return;
  const mastery=skills[k],signature=k===identitySpecs[s.spec];
  const economy=Talent.effect(s,'economyChain');
  if(economy&&mastery.path===s.path)f.classEconomyUntil=f.elapsed+5;
  if(economy&&signature&&f.classEconomyUntil>f.elapsed){
   f.classEconomyUntil=0;
   const M=maxMp(s);
   if(preMana<M*.5&&f.elapsed>=(f.classEconomyReady||0)){
    s.mp=Math.min(M,s.mp+Math.floor(skillMp(s,k)*economy/100));f.classEconomyReady=f.elapsed+10;
   }
  }
  const cadence=Talent.effect(s,'recoveryChain');
  if(cadence&&signature)f.classRecoveryUntil=f.elapsed+5;
  if(cadence&&['drain','curse','ward','stun'].includes(k)&&f.classRecoveryUntil>f.elapsed){
   f.classRecoveryUntil=0;
   if(z.ready>f.elapsed&&f.elapsed>=(f.classRecoveryReady||0)){
    z.ready=Math.max(f.elapsed,z.ready-cadence);f.classRecoveryReady=f.elapsed+8;
   }
  }
  const weave=Talent.effect(s,'weave');if(signature&&weave)f.classWeaveUntil=f.elapsed+4;
  const interruption=Talent.effect(s,'interruptGuard'),wasInterrupted=priorTelegraph>0&&f.telegraph===0;
  if(wasInterrupted&&(Talent.effect(s,'counterRider')||Talent.effect(s,'emberCounter')))f.classTacticUntil=f.elapsed+5;
  if(interruption&&wasInterrupted&&f.elapsed>=(f.classInterruptReady||0)){
   f.classInterruptUntil=f.elapsed+4;f.classInterruptReady=f.elapsed+10;f.classInterruptPower=Math.ceil(maxHp(s)*interruption/100);
  }
  const bank=Talent.capstone(s,'proc'),guard=Talent.capstone(s,'barrier');
  if(signature&&bank&&z.ready>f.elapsed&&z.n===0&&f.elapsed>=(f.classBankReady||0)){z.n=1;f.classBankReady=f.elapsed+bank;}
  if(s.spec==='oracle'&&charge(s,z)){mana(s,.03);spend(s,z);}
  if(guard&&(signature||k==='ward')&&f.telegraph>0&&f.elapsed>=(f.classWardReady||0)){
   f.classHeavyWardUntil=f.elapsed+4;f.classWardReady=f.elapsed+12;f.classHeavyWardPower=Math.ceil(maxHp(s)*guard/100);
  }
  const cut=Talent.effect(s,'castTempo');if(cut>0&&z.ready>f.elapsed&&f.elapsed>=(f.classTempoReady||0)){z.ready=Math.max(f.elapsed,z.ready-cut);f.classTempoReady=f.elapsed+2;}
 }
 function weave(s){const f=s.fight;if(!(f.classWeaveUntil>f.elapsed))return 1;f.classWeaveUntil=0;return 1+Talent.effect(s,'weave')/100;}
 function deflect(s,damage,heavy,ordinary){
  const f=s.fight;
  if(ordinary&&f.classInterruptUntil>f.elapsed&&damage>0){
   f.classInterruptUntil=0;
   return Math.max(0,Math.min(damage,Number.isFinite(f.classInterruptPower)?f.classInterruptPower:0,Math.ceil(maxHp(s)*.12)));
  }
  if(!heavy||!(f.classHeavyWardUntil>f.elapsed))return 0;
  f.classHeavyWardUntil=0;
  return Math.max(0,Math.min(damage,Number.isFinite(f.classHeavyWardPower)?f.classHeavyWardPower:0,Math.ceil(maxHp(s)*.16)));
 }
 function riposte(s,p){const z=state(s),f=s.fight;if(!z||z.n<2||f.elapsed<z.ready)return;spend(s,z);f.guardRipostePower=p;f.guardRiposteUntil=f.elapsed+5;}
 return {catalog,info,raw,hit,guard,skill,burn,burnPower,burnRamp,detonate,deflect,riposte,weave};
})();

const identitySpecs={chaos:'calamity',oracle:'renewal',guardian:'bastion',ravager:'frenzy',beast:'huntcall',spirit:'spiritward',pyro:'sig_pyro',frostseer:'sig_frostseer',bloodsage:'sig_bloodsage',assassin:'sig_assassin',templar:'sig_templar',ranger:'sig_ranger',dragonmaster:'sig_dragonmaster',wardenpet:'sig_wardenpet',soulbinder:'sig_soulbinder'};
function identityBefore(s,k){const f=s.fight;if(k!==identitySpecs[s.spec])return;
 f.identitySkill=k;f.identityBeforeHP=s.hp;f.identityBeforeEnemy=f.hp;f.identityBeforeShield=f.shield;f.identityBeforeBond=f.effects.bond>0;
 f.identityBeforeCharges=Legend.info(s)?.n||0;f.identityBeforeTactic=f.classTacticUntil>f.elapsed;f.classTacticUntil=0;
 if(k==='sig_ranger')f.rangerBeforeBleed=f.effects.bleed>0?[f.effects.bleed,f.bleedNext]:null;
 if(k==='sig_pyro')f.identityBeforeBurn=f.identityBurn>0;}
function signatureBonus(s){const f=s.fight,prep=(f.identityBeforeCharges>=2?Talent.capstone(s,'chargedPower'):0)+(f.identityBeforeTactic?Talent.effect(s,'counterRider'):0);return Talent.effect(s,'signature')/100*(1+prep/100);}
function identityRaw(s,raw,magic){const f=s.fight;if(!f?.identitySkill)return raw;
 const k=f.identitySkill;const trait=signatureBonus(s);
 if(k==='calamity'&&magic)return raw+enemyRules[f.id][2]*.08+(f.identityBeforeCharges>=2?attack(s)*trait:0);
 if(k==='sig_frostseer'&&magic&&f.identitySlow>0)return raw+attack(s)*trait;
 if(k==='sig_assassin'&&!magic&&f.hp<((f.maxHp||enemies.find(e=>e.id===f.id).hp)*.35))return raw*1.08;
 if(k==='frenzy'&&!magic)return raw*1.04+(s.hp<maxHp(s)*.65?attack(s)*trait:0);
 if(k==='sig_ranger'&&!magic&&f.effects.bleed>0)return raw*1.05;
 return raw;}
function identityAfter(s,f,k){if(f.identitySkill!==k)return;delete f.identitySkill;
 const wasBurning=f.identityBeforeBurn;delete f.identityBeforeBurn;
 if(s.fight!==f||s.hp<=0)return;const H=maxHp(s),M=maxMp(s),p=signatureBonus(s);
 switch(k){
 case 'renewal':s.mp=Math.min(M,s.mp+Math.min(Math.floor(skillMp(s,k)*.5),Math.ceil(M*.025))+(s.fight.identityBeforeHP<H*.5?Math.ceil(M*p):0));break;
 case 'bastion':if(f.shield>f.identityBeforeShield)f.shield=Math.ceil(f.shield*1.06);if(p)Legend.riposte(s,p);break;
 case 'huntcall':if(s.activePet&&f.hp<f.identityBeforeEnemy){f.effects.bond=Math.max(f.effects.bond,10);if(offensivePet(s)){f.huntWard=Math.ceil(H*0.08);f.huntWardLeft=6;if(p&&f.identityBeforeBond){f.huntStrikePower=p;f.huntStrikeUntil=f.elapsed+3;f.petNext=Math.min(f.petNext,.25);}}}break;
 case 'spiritward':if(s.activePet){if(s.hp>f.identityBeforeHP)s.hp=Math.min(H,s.hp+Math.ceil(Rifts.heal(s,(s.hp-f.identityBeforeHP)*.06)));if(p&&f.identityBeforeHP<H*.60)f.shield=Math.max(f.shield,Math.ceil(H*p));}break;
 case 'sig_pyro':if(f.hp<f.identityBeforeEnemy){
  const wasActive=f.identityBurn>0;
  Legend.burn(s,.4,3,1+(f.identityBeforeTactic?Talent.effect(s,'emberCounter')/100:0));
  const mana=Talent.effect(s,'meteorEmber');
  if(wasBurning&&wasActive&&mana>0){if(f.identityBurn<5)f.identityBurn++;s.mp=Math.min(M,s.mp+mana);}
 }break;
 case 'sig_frostseer':if(!enemies.find(e=>e.id===f.id).boss)f.identitySlow=3;break;
 case 'sig_bloodsage':s.hp=Math.min(H,s.hp+Rifts.heal(s,Math.min(H*.02,Math.max(0,f.identityBeforeEnemy-f.hp)*.05)+(f.identityBeforeHP<H*.65&&f.hp<f.identityBeforeEnemy?Math.ceil(H*p):0)));break;
 case 'sig_templar':if(f.shield>f.identityBeforeShield)f.shield=Math.ceil(f.shield*1.05);
  if(p&&f.identityBeforeShield>0)f.shield=Math.max(f.shield,Math.ceil(maxHp(s)*(skills[k].power+.03*(s.skill[k]+cardRank(s,k)*.25)+p)));break;
 case 'sig_ranger':if(p&&f.rangerBeforeBleed&&f.hp<f.identityBeforeEnemy){
  const [duration,next]=f.rangerBeforeBleed;f.effects.bleed=Math.max(f.effects.bleed,Math.min(6,duration+1));f.bleedNext=next;
  // Extra damage applies to one tick, not to the existing bleed for its whole duration.
  f.rangerBonus=Math.max(f.rangerBonus||0,Math.ceil(attack(s)*p));
 }delete f.rangerBeforeBleed;break;
 case 'sig_dragonmaster':if(s.activePet&&f.hp<f.identityBeforeEnemy){f.effects.bond=Math.max(f.effects.bond,4);if(offensivePet(s)){const shield=Math.ceil(H*0.1);if(shield>f.shield){f.shield=shield;f.effects.ward=4;}if(p&&f.identityBeforeBond)Legend.burn(s,p,4,1,k);}}break;
 case 'sig_wardenpet':if(s.activePet&&s.hp>f.identityBeforeHP){const trained=p&&f.identityBeforeHP<H*.70;
  f.packWard=Math.max(f.packWard||0,Math.ceil(H*(trained?p:.025)));f.packWardLeft=Math.max(f.packWardLeft||0,trained?6:4);}break;
 case 'sig_soulbinder':if(s.activePet){s.mp=Math.min(M,s.mp+Math.min(Math.floor(skillMp(s,k)*.5),Math.ceil(M*.025)));if(offensivePet(s)){f.soulEcho=4;f.soulEchoPower=p&&Echo.secondaryPet(s)?p:.30;}}break;
 }
}
function identityTick(s,f,dt,rng){f.identitySlow=Math.max(0,(f.identitySlow||0)-dt);f.soulEcho=Math.max(0,(f.soulEcho||0)-dt);f.packWardLeft=Math.max(0,(f.packWardLeft||0)-dt);f.huntWardLeft=Math.max(0,(f.huntWardLeft||0)-dt);
 if(f.identityBurn>0){
  f.identityBurnNext-=dt;while(f.identityBurn>0&&f.identityBurnNext<=1e-8){
   f.identityBurn--;f.identityBurnNext+=1;f.identityBurnChain=((f.identityBurnChain||0)+1)%3;
   const boost=f.identityBurnChain===0?Legend.burnRamp(s):1,before=f.hp;
   f.hp=Math.max(0,f.hp-Math.ceil(f.identityBurnDmg*boost));
   vfxEvent(s,f,'bleed',{source:'status',skillId:f.identityBurnSkill||'sig_pyro',target:'enemy',amount:before-f.hp});
   if(!f.identityBurn){f.identityBurnDmg=0;f.identityBurnNext=0;f.identityBurnChain=0;}
   if(!f.hp){win(s,rng);return;}
  }
 }}

export { Legend, racialSkill, growthEffects, secondary, RACE_CANDIDATE, growthSpeed, growthSpeedValue, burstOnHit, passiveEnabled, raceState, growthRegenRates, growthLifeRates, growthHealBonus, growthDamageRates, growthGuardBonus, growthOwnHeal, raceSlots, growthPetAction, growthHeroDamage, growthLife, growthGuard, identityBefore, growthAsPet, identityAfter, racialResolve, growthRegen, growthInterval, burstTick, racialTick, identityTick, growthValid, burstEligible, growthCatalog, growthQuote, growthTrain };
