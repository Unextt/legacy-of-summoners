'use strict';
// R13.2d: standalone deterministic QA patch of the pinned game core, never loaded by game.
const registry=[
  {
    "id": "wolf",
    "name": "Серый волк",
    "reference": "Контроль",
    "skill": "Кровавый укус",
    "autoCd": 6,
    "manualCd": 6,
    "auto": "Удар, кровотечение 4 с.",
    "manual": "Как в авто."
  },
  {
    "id": "skel",
    "name": "Скелет",
    "reference": "Контроль",
    "skill": "Костяной заслон",
    "autoCd": 8,
    "manualCd": 8,
    "auto": "Щит на 5 с. Авто: HP ниже 70%.",
    "manual": "Щит на 5 с."
  },
  {
    "id": "fairy",
    "name": "Теневая фея",
    "reference": "Контроль",
    "skill": "Лунное исцеление",
    "autoCd": 8,
    "manualCd": 8,
    "auto": "Лечение. Авто: HP ниже 70%.",
    "manual": "Лечение."
  },
  {
    "id": "mistlynx",
    "name": "Туманная рысь",
    "reference": "F",
    "skill": "Засада",
    "autoCd": 6,
    "manualCd": 6,
    "auto": "Удар, кровотечение 4 с, +8 п.п. точности на 4 с.",
    "manual": "Как в авто. Кровотечение не сокращается и не сбрасывает тик."
  },
  {
    "id": "ironboar",
    "name": "Железный вепрь",
    "reference": "F",
    "skill": "Железный покров",
    "autoCd": 8,
    "manualCd": 8,
    "auto": "Щит 5 с; резерв 10% щита от обычных врагов. Авто: HP ниже 70%.",
    "manual": "Как в авто: до 35% остаточного урона; не складывается с ослаблением."
  },
  {
    "id": "iceowl",
    "name": "Ледяная сова",
    "reference": "F",
    "skill": "Морозный покров",
    "autoCd": 8,
    "manualCd": 8,
    "auto": "Лечение, обычные атаки врага медленнее на 15% (3 с). Авто: HP ниже 70%.",
    "manual": "Как в авто. Не влияет на тяжёлый удар и не складывается с ослаблением."
  },
  {
    "id": "starbat",
    "name": "Звёздный нетопырь",
    "reference": "M",
    "skill": "Звёздный импульс",
    "autoCd": 6,
    "manualCd": 6,
    "auto": "Удар, кровотечение 4 с; магам +8 п.п. скорости колдовства, остальным +4 п.п. точности (4 с).",
    "manual": "Как в авто. В пределах лимитов характеристик."
  },
  {
    "id": "griffin",
    "name": "Грифон рассвета",
    "reference": "O",
    "skill": "Пикирование",
    "autoCd": 6,
    "manualCd": 6,
    "auto": "Удар, кровотечение 4 с.",
    "manual": "Мощный удар вместо своего кровотечения. Не сбрасывает кровотечение героя."
  },
  {
    "id": "titan",
    "name": "Рунный титан",
    "reference": "M",
    "skill": "Рунный барьер",
    "autoCd": 8,
    "manualCd": 8,
    "auto": "Щит 5 с. Авто: HP ниже 70%.",
    "manual": "Щит +10% при подготовке тяжёлой атаки босса. Не прерывает её."
  },
  {
    "id": "seraph",
    "name": "Серафим",
    "reference": "S",
    "skill": "Благословение",
    "autoCd": 8,
    "manualCd": 8,
    "auto": "Лечение. Авто: HP ниже 70%.",
    "manual": "При подготовке тяжёлой атаки сохраняет остаток лечения на 3,25 с."
  },
  {
    "id": "cerberus",
    "name": "Цербер бездны",
    "reference": "T",
    "skill": "Тройной укус",
    "autoCd": 6,
    "manualCd": 6,
    "auto": "Удар, кровотечение 4 с.",
    "manual": "3 попадания (50/30/20%) за 0,5 с; один крит, кровотечение 2 с."
  },
  {
    "id": "wyrm",
    "name": "Древний вирм",
    "reference": "S",
    "skill": "Дыхание древних",
    "autoCd": 6,
    "manualCd": 9,
    "auto": "Удар, кровотечение 4 с.",
    "manual": "Мощный одиночный удар без своего кровотечения. Откат 9 с."
  }
];
function patch(core){
const one=(a,b)=>{if(core.split(a).length!==2)throw Error('anchor: '+a.slice(0,120));core=core.replace(a,b)};
one("out[t]+passive[t]);return out;}","out[t]+passive[t]);out.accuracy=Math.min(traitCaps.accuracy,out.accuracy+(s.fight?.effects.r13Accuracy>0?8:0));out.castSpeed=Math.min(traitCaps.castSpeed,out.castSpeed+(s.path==='mage'&&s.fight?.effects.r13Cast>0?8:0));out.accuracy=Math.min(traitCaps.accuracy,out.accuracy+(s.path!=='mage'&&s.fight?.effects.r13Cast>0?4:0));return out;}");
one("function damageHero(s,raw,magic=false)","function damageHero(s,raw,magic=false,ordinary=false)");
one("s.hp=Math.max(0,s.hp-dmg);return dmg;}","if(ordinary&&f.effects.r13Iron>0&&f.effects.weak<=0&&!enemies.find(e=>e.id===f.id).boss){const n=Math.min(f.r13IronBudget||0,Math.floor(dmg*.35));f.r13IronBudget-=n;dmg-=n;}s.hp=Math.max(0,s.hp-dmg);return dmg;}");
one("e.id==='shade');}","e.id==='shade',true);}");
one("f.enemyNext-=dt;if(f.enemyNext<=0)","f.enemyNext-=dt*(f.effects.r13Frost>0&&f.effects.weak<=0?.85:1);if(f.enemyNext<=0)");
one("if(a.effect==='bleed'){f.effects.bleed=5;f.bleedNext=1;}","if(a.effect==='bleed'){if(petSpecies(s,s.activePet)==='mistlynx'){if(!f.effects.bleed)f.bleedNext=1;f.effects.bleed=Math.max(f.effects.bleed,5);}else{f.effects.bleed=5;f.bleedNext=1;}}");
one("function damageEnemy(s,raw,magic,rng){const f=s.fight;if(!f)return 0;const r=enemyRules[f.id],crit=rng()<stats(s).crit;let n=Math.max(1,Math.floor((raw+(magic?namedBonus(s,'magic')+stoneBonus(s,'magic'):0)-(magic?r[2]:r[1]))*(crit?stats(s).critMult:1)));f.hp=Math.max(0,f.hp-n);if(crit)note(s,`Критический удар: ${n}`);return n;}",
"function rollEnemyDamage(s,raw,magic,rng){const f=s.fight;if(!f)return {n:0,crit:false};const r=enemyRules[f.id],crit=rng()<stats(s).crit;const n=Math.max(1,Math.floor((raw+(magic?namedBonus(s,'magic')+stoneBonus(s,'magic'):0)-(magic?r[2]:r[1]))*(crit?stats(s).critMult:1)));return {n,crit};}\nfunction damageEnemy(s,raw,magic,rng){const f=s.fight;if(!f)return 0;const {n,crit}=rollEnemyDamage(s,raw,magic,rng);f.hp=Math.max(0,f.hp-n);if(crit)note(s,`Критический удар: ${n}`);return n;}");
const special=`f.petCd=r.cd;const species=petSpecies(s,s.activePet);
if(species==='mistlynx'){damageEnemy(s,petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p),false,rng);if(!f.effects.bleed)f.bleedNext=1;f.effects.bleed=Math.max(f.effects.bleed,4);f.effects.r13Accuracy=4;note(s,'Засада [QA]');if(f.hp<=0)win(s,rng);return true;}
if(species==='ironboar'){const budget=Math.ceil(maxHp(s)*.18*petSkillPower(p)+3*(p.gear?.armor||0));f.shield=Math.max(f.shield,budget);f.effects.ward=Math.max(f.effects.ward,5);f.effects.r13Iron=5;f.r13IronBudget=Math.floor(budget*.1);note(s,'Железный покров [QA]');return true;}
if(species==='iceowl'){s.hp=Math.min(maxHp(s),s.hp+Math.ceil((maxHp(s)*(.18+(s.spec==='spirit'?.08:0))*petSkillPower(p)+p.lv)*1));f.effects.r13Frost=3;note(s,'Морозный покров [QA]');return true;}
if(species==='starbat'){damageEnemy(s,petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p)*1,false,rng);f.effects.bleed=4;f.bleedNext=1;f.effects.r13Cast=4;note(s,'Звёздный импульс [QA]');if(f.hp<=0)win(s,rng);return true;}
if(species==='griffin'&&s.petMode!=='auto'){const z=stats(s),comp=4*Math.max(2,Math.floor(p.lv*1.5))/(1+z.crit*(z.critMult-1));damageEnemy(s,petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p)+comp,false,rng);note(s,'Пикирование [QA]');if(f.hp<=0)win(s,rng);return true;}
if(species==='titan'){const budget=Math.ceil(maxHp(s)*.18*petSkillPower(p)+3*(p.gear?.armor||0));const timed=f.telegraph>0&&s.petMode!=='auto';f.shield=Math.max(f.shield,timed?Math.ceil(budget*1.1):budget);f.effects.ward=Math.max(f.effects.ward,5);note(s,'Рунный барьер [QA]');return true;}
if(species==='seraph'&&s.petMode!=='auto'&&f.telegraph>0){const budget=Math.ceil(maxHp(s)*(.18+(s.spec==='spirit'?.08:0))*petSkillPower(p)+p.lv),heal=Math.min(budget,maxHp(s)-s.hp);s.hp+=heal;f.r13BlessBudget=budget-heal;f.r13BlessNext=1;f.effects.r13Bless=3.25;note(s,'Благословение [QA]');return true;}
if(species==='cerberus'&&s.petMode!=='auto'){const z=stats(s),comp=2*Math.max(2,Math.floor(p.lv*1.5))/(1+z.crit*(z.critMult-1)),{n,crit}=rollEnemyDamage(s,petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p)+comp,false,rng);const first=Math.floor(n*.5),second=Math.floor(n*.3);f.hp=Math.max(0,f.hp-first);f.r13Bite=[second,n-first-second];f.r13BiteNext=.25;if(!f.effects.bleed)f.bleedNext=1;f.effects.bleed=Math.max(f.effects.bleed,2);note(s,'Тройной укус 1/3: '+first+(crit?' (критическая серия)':''));if(f.hp<=0)win(s,rng);return true;}
if(species==='wyrm'&&s.petMode!=='auto'){const z=stats(s),raw=petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p),armor=enemyRules[f.id][1],comp=6*Math.max(2,Math.floor(p.lv*1.5))/(1+z.crit*(z.critMult-1));f.petCd=9;damageEnemy(s,armor+1.5*Math.max(1,raw-armor)+comp,false,rng);note(s,'Дыхание древних [QA]');if(f.hp<=0)win(s,rng);return true;}
switch(petMeta`;
one("f.petCd=r.cd;switch(petMeta",special);
one("if(f.effects.bleed>0){f.bleedNext-=dt;","if(f.r13Bite?.length){f.r13BiteNext-=dt;while(f.r13Bite.length&&f.r13BiteNext<=1e-8){const index=4-f.r13Bite.length,bite=f.r13Bite.shift();f.hp=Math.max(0,f.hp-bite);f.r13BiteNext+=.25;note(s,'Тройной укус '+index+'/3: '+bite);if(!f.hp){win(s,rng);return;}}}if(f.effects.bleed>0){f.bleedNext-=dt;");
one("if(f.effects.stun>0)return;\nif(e.boss)","if(f.effects.r13Bless>0&&f.r13BlessBudget>0){f.r13BlessNext-=dt;if(f.r13BlessNext<=0){f.r13BlessNext=1;const heal=Math.min(f.r13BlessBudget,maxHp(s)-s.hp);s.hp+=heal;f.r13BlessBudget-=heal;}}\nif(f.effects.stun>0)return;\nif(e.boss)");
return core;}
module.exports={registry,patch};
