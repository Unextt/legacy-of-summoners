import { bossCards } from '../data/regions.mjs';
import { maxHp, maxMp, attack } from '../characters/stats.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { note } from '../core/profile.mjs';
import { vfxEvent } from '../combat/battle.mjs';
// rules


/* BOSS.1 — permanent collection, ranked duplicates and bounded bad-luck protection. */
const BossCollection=(()=>{
 const thresholds=Object.freeze([0,2,5,10,18]),scales=Object.freeze([1,1.25,1.5,1.75,2]);
 const labels=Object.freeze({hp:'максимальное HP',mp:'максимальное MP',atk:'атака',def:'защита',resist:'сопротивление'});
 const catalog=Object.freeze(Object.fromEntries([
 ['guard','hp',.8],['warden','def',.8],['dragon','atk',.8],['rootking','hp',.8],
 ['cryptlord','resist',.8],['ashlord','atk',.8],['nightlord','mp',1],['voidlord','resist',1],
 ['mistking','resist',.6],['mistDungeonBoss','mp',.8],['ironking','def',.6],['ironDungeonBoss','hp',.8],
 ['frostking','resist',.6],['frostDungeonBoss','def',.8],['starking','mp',.6],['starDungeonBoss','atk',.8],
 ['sunking','atk',.6],['sunlandDungeonBoss','def',.8],['glassking','def',.6],['glassDungeonBoss','resist',.8],
 ['moonking','hp',.6],['moonlandDungeonBoss','mp',.8],['celestialking','mp',.6],['celestialDungeonBoss','resist',.8],
 ['abyssking','atk',.6],['abysslandDungeonBoss','hp',.8],['voidking','resist',.6],['voidlandDungeonBoss','def',.8],
 ['eternalking','atk',.8],['eternalDungeonBoss','mp',.8],['hiddenVoidBoss','hp',1],['eternalTrialBoss','atk',1]
 ].map(([id,stat,pct])=>[id,Object.freeze({stat,pct})])));
 const blank=()=>({copies:{},misses:{}});
 const limit=id=>Math.ceil(2/bossCards[id].chance);
 const count=(s,id)=>s.bossCollection?.copies?.[id]||0;
 const misses=(s,id)=>s.bossCollection?.misses?.[id]||0;
 const rank=(s,id)=>s.bossCards.includes(id)?thresholds.reduce((n,t,i)=>count(s,id)>=t?i+1:n,1):0;
 const percent=(s,id)=>rank(s,id)?catalog[id].pct*scales[rank(s,id)-1]:0;
 const total=(s,stat)=>s.bossCards.reduce((sum,id)=>sum+(catalog[id]?.stat===stat?percent(s,id):0),0);
 const factor=(s,stat)=>1+(total(s,stat)+BossSignature.total(s,stat))/100;
 function restore(raw,owned){
  if(raw===undefined)return blank();
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const out=blank();
  for(const field of ['copies','misses']){
   const map=raw[field];if(!map||typeof map!=='object'||Array.isArray(map))return null;
   for(const [id,n] of Object.entries(map)){
    if(!Object.hasOwn(catalog,id)||!Number.isSafeInteger(n)||n<0)return null;
    if(field==='copies'?(!owned.includes(id)||n>18):n>=limit(id))return null;
    if(n)out[field][id]=n;
   }
  }
  for(const id of Object.keys(out.misses))if(out.copies[id]===18)return null;
  return out;
 }
 function onVictory(s,e,rng){
  const id=e.id,c=bossCards[id];if(!c)return;
  const roll=rng(),state=s.bossCollection,owned=s.bossCards.includes(id),max=owned&&count(s,id)>=18;
  if(roll>=c.chance&&(max||misses(s,id)+1<limit(id))){
   if(!max)state.misses[id]=misses(s,id)+1;
   return;
  }
  delete state.misses[id];
  if(!owned){s.bossCards.push(id);note(s,'Добыча: '+c.name);return;}
  if(max){s.gold+=Math.round(e.gold*.5);note(s,'Дубликат карты максимального ранга продан.');return;}
  const old=rank(s,id);state.copies[id]=count(s,id)+1;
  note(s,'Дубликат: '+c.name+(rank(s,id)>old?' · ранг '+rank(s,id):''));
 }
 return Object.freeze({catalog,labels,thresholds,scales,blank,restore,limit,count,misses,rank,percent,total,factor,onVictory});
})();


/* BOSS.2 — one bounded signature per battle. No extra random rolls. */
const BossSignature=(()=>{
 const entries=[
 ['guard','Кора стража','startShield',6,0],['warden','Печать склепа','ordinaryGuard',18,0],['dragon','Пепельное пламя','hit',22,3],['rootking','Живые корни','regen',6,6],
 ['cryptlord','Покров гробницы','magicGuard',22,0],['ashlord','Пепельный разлом','magicHit',24,2],['nightlord','Кровь короля','lowHeal',7,35],['voidlord','Разрыв пустоты','heavyGuard',23,0],
 ['mistking','Туманный покров','ordinaryGuard',23,0],['mistDungeonBoss','Дыхание тумана','lowMana',10,40],['ironking','Железная броня','heavyGuard',28,0],['ironDungeonBoss','Рунная стена','lowShield',8,50],
 ['frostking','Ледяная хватка','slow',15,4],['frostDungeonBoss','Зимняя печать','magicGuard',28,0],['starking','Звёздный источник','lowMana',12,35],['starDungeonBoss','Падение звезды','magicHit',30,3],
 ['sunking','Клинок рассвета','physicalHit',28,2],['sunlandDungeonBoss','Золотой покров','startShield',7,0],['glassking','Хрустальный отблеск','critHit',20,1],['glassDungeonBoss','Зеркало пустыни','magicGuard',30,0],
 ['moonking','Лунное обновление','lowHeal',8,40],['moonlandDungeonBoss','Серебряный прилив','regenMana',12,8],['celestialking','Небесная молния','magicHit',35,4],['celestialDungeonBoss','Крылья хранителя','heavyGuard',32,0],
 ['abyssking','Гнев бездны','execute',35,25],['abysslandDungeonBoss','Кровавый обет','lowShield',9,35],['voidking','Пустотная рана','magicHit',38,5],['voidlandDungeonBoss','Печать небытия','ordinaryGuard',30,0],
 ['eternalking','Последний час','fatal',1,0],['eternalDungeonBoss','Пески вечности','regen',8,10],['hiddenVoidBoss','Скрытая завеса','lowHeal',10,30],['eternalTrialBoss','Воля титана','bossHit',40,4]
 ];
 const catalog=Object.freeze(Object.fromEntries(entries.map(([id,name,kind,pct,at])=>[id,Object.freeze({name,kind,pct,at})])));
 const sets=Object.freeze([
 {name:'Хранители древнего леса',ids:['guard','rootking','mistking','mistDungeonBoss'],stat:'hp',pct:2.5},
 {name:'Проклятые короли',ids:['warden','cryptlord','nightlord','voidlord'],stat:'resist',pct:2.5},
 {name:'Повелители стихий',ids:['dragon','ashlord','frostking','frostDungeonBoss'],stat:'atk',pct:2.5},
 {name:'Титаны мира',ids:['ironking','ironDungeonBoss','glassking','glassDungeonBoss'],stat:'def',pct:2.5},
 {name:'Владыки небес',ids:['starking','starDungeonBoss','sunking','sunlandDungeonBoss','celestialking','celestialDungeonBoss'],stat:'mp',pct:3.5},
 {name:'Легенды бездны',ids:['moonking','moonlandDungeonBoss','abyssking','abysslandDungeonBoss','voidking','voidlandDungeonBoss'],stat:'resist',pct:3.5},
 {name:'Наследие вечности',ids:['eternalking','eternalDungeonBoss','hiddenVoidBoss','eternalTrialBoss'],stat:'atk',pct:3.5}
 ].map(x=>Object.freeze({...x,ids:Object.freeze(x.ids)})));
 const complete=(s,set)=>set.ids.every(id=>s.bossCards.includes(id));
 const total=(s,stat)=>sets.reduce((n,set)=>n+(set.stat===stat&&complete(s,set)?set.pct:0),0);
 const current=s=>s.bossCards.includes(s.bossCard)?catalog[s.bossCard]:null;
 const fmt=n=>Number(n.toFixed(2)).toLocaleString('ru-RU');
 function describe(id){const a=catalog[id],p=fmt(a.pct),t=a.at;switch(a.kind){
 case 'startShield':return 'Щит '+p+'% от максимального HP в начале боя на 8 с.';
 case 'ordinaryGuard':return 'Первый обычный удар врага ослаблен на '+p+'%.';
 case 'magicGuard':return 'Первый магический входящий удар ослаблен на '+p+'%.';
 case 'heavyGuard':return 'Первая тяжёлая атака босса ослаблена на '+p+'%.';
 case 'hit':case 'magicHit':case 'physicalHit':case 'bossHit':return 'После '+t+' '+(a.kind==='magicHit'?'магических':a.kind==='physicalHit'?'физических':'')+' попаданий'+(a.kind==='bossHit'?' по боссу':'')+' наносит дополнительный урон: '+p+'% атаки, не более 2% начального HP врага (минимум 1 ед.).';
 case 'critHit':return 'Первый критический удар наносит дополнительный урон: '+p+'% атаки, не более 2% начального HP врага (минимум 1 ед.).';
 case 'execute':return 'При HP врага не выше '+t+'% попадание наносит дополнительный урон: '+p+'% атаки, не более 2% начального HP врага (минимум 1 ед.).';
 case 'regen':return 'После '+t+' с боя восстанавливает '+p+'% максимального HP при наличии недостающего HP.';
 case 'regenMana':return 'После '+t+' с боя восстанавливает '+p+'% максимального MP при наличии недостающего MP.';
 case 'lowHeal':return 'При HP не выше '+t+'% восстанавливает '+p+'% максимального HP.';
 case 'lowMana':return 'При MP не выше '+t+'% восстанавливает '+p+'% максимального MP.';
 case 'lowShield':return 'При HP не выше '+t+'% создаёт щит '+p+'% максимального HP на 6 с.';
 case 'slow':return 'Через '+t+' с боя замедляет обычные атаки небосса на '+p+'% на 4 с; тяжёлые атаки не прерывает.';
 case 'fatal':return 'Спасает от одного смертельного удара, если до удара было не менее 20% HP; оставляет 1 HP.';
 }}
 function take(s,a){const f=s.fight;if(!f||f.tame||f.bossSignature?.used||!a)return false;(f.bossSignature??={hits:0,used:false}).used=true;note(s,'Карта босса: '+a.name);return true;}
 function shield(s,pct,seconds){const f=s.fight,n=Math.ceil(maxHp(s)*pct/100),old=f.shield;f.shield=Math.max(old,n);f.effects.ward=Math.max(f.effects.ward,seconds);if(f.shield>old)vfxEvent(s,f,'shield',{source:'hero',target:'hero',amount:f.shield-old});}
 function heal(s,key,pct){const max=key==='hp'?maxHp(s):maxMp(s),old=s[key];s[key]=Math.min(max,s[key]+Math.ceil(key==='hp'?Rifts.heal(s,max*pct/100):max*pct/100));if(key==='hp'&&s.hp>old)vfxEvent(s,s.fight,'heal',{source:'hero',target:'hero',amount:s.hp-old});}
 function start(s){const a=current(s);if(!a||s.fight.tame)return;if(a.kind==='startShield'&&take(s,a))shield(s,a.pct,8);}
 function tick(s,e){const a=current(s),f=s.fight;if(!a||!f||f.tame||f.bossSignature?.used)return;const hp=s.hp/maxHp(s)*100,mp=s.mp/maxMp(s)*100;
  if((a.kind==='regen'&&f.elapsed>=a.at&&hp<95||a.kind==='lowHeal'&&hp<=a.at)&&s.hp>0&&take(s,a))heal(s,'hp',a.pct);
  else if((a.kind==='regenMana'&&f.elapsed>=a.at&&mp<95||a.kind==='lowMana'&&mp<=a.at)&&take(s,a))heal(s,'mp',a.pct);
  else if(a.kind==='lowShield'&&hp<=a.at&&s.hp>0&&take(s,a))shield(s,a.pct,6);
  else if(a.kind==='slow'&&!e.boss&&f.elapsed>=a.at&&take(s,a))f.bossSignature.slowUntil=f.elapsed+4;
 }
 function speed(s){const f=s.fight,a=current(s);return a?.kind==='slow'&&f?.bossSignature?.slowUntil>f.elapsed?1-a.pct/100:1;}
 function hit(s,e,magic,crit,amount){const f=s.fight,a=current(s);if(!a||!f||f.tame||f.bossSignature?.used||amount<=0||f.hp<=0)return 0;let eligible=false;
  if(a.kind==='critHit')eligible=crit;
  else if(a.kind==='execute')eligible=f.hp<=e.hp*a.at/100;
  else if(['hit','magicHit','physicalHit','bossHit'].includes(a.kind)&& (a.kind!=='magicHit'||magic)&&(a.kind!=='physicalHit'||!magic)&&(a.kind!=='bossHit'||e.boss)){
   const state=f.bossSignature??={hits:0,used:false};eligible=++state.hits>=a.at;
  }
  if(!eligible||!take(s,a))return 0;
  const n=Math.min(f.hp,Math.max(1,Math.floor(Math.min(attack(s)*a.pct/100,e.hp*.02))));f.hp-=n;vfxEvent(s,f,'hit',{source:'hero',skillId:'signature',target:'enemy',amount:n,magic,crit:false});return n;
 }
 function guard(s,dmg,magic,ordinary){const a=current(s),f=s.fight;if(!a||!f||f.tame||f.bossSignature?.used||dmg<=0)return dmg;
  const eligible=a.kind==='ordinaryGuard'&&ordinary||a.kind==='magicGuard'&&magic||a.kind==='heavyGuard'&&!ordinary&&magic;
  if(eligible&&take(s,a))return Math.max(0,dmg-Math.floor(dmg*a.pct/100));
  if(a.kind==='fatal'&&s.hp>=maxHp(s)*.2&&dmg>=s.hp&&take(s,a))return Math.max(0,s.hp-1);
  return dmg;
 }
 return Object.freeze({catalog,sets,complete,total,describe,start,tick,speed,hit,guard});
})();

const bossBonus=(s,stat)=>{const a=bossCards[s.bossCard];return a?.stat===stat?a.value:0;};
export { BossCollection, bossBonus, BossSignature };
