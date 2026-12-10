'use strict';
// RACE.2 DEV-1: isolated candidate, not served by the PWA.
// Produces a modified copy of the exact published engine in memory. All edits are asserted.
function buildRacePrototype(source, candidate='B'){
 if(!['A','B','C'].includes(candidate))throw Error('candidate');
 const patch=(from,to)=>{if(source.split(from).length!==2)throw Error('patch anchor not unique: '+from.slice(0,100));source=source.replace(from,()=>to);};
 const code=String.raw`
const RACE_CANDIDATE='__CANDIDATE__';
const raceSlots=['bolt','drain','curse','ward','stun'];
const racialNames={
 shadow:['Теневой импульс','Похищение жизни','Проклятие уязвимости','Плащ теней','Разрыв воли'],
 dawn:['Кара света','Исцеляющее сияние','Печать правосудия','Божественный барьер','Ослепляющая вспышка'],
 wild:['Удар дикого зверя','Дыхание природы','Ядовитые шипы','Звериные инстинкты','Оплетающие корни']
};
const racialDescriptions={
 shadow:['Магический урон','Урон и лечение','Снижает урон врага и усиливает следующий прямой удар','Поглощает урон','Оглушает и прерывает тяжёлую атаку'],
 dawn:['Урон и ослабление следующей обычной атаки','Лечение героя','Снижает урон врага','Усиленный щит','Оглушает и ослабляет следующую обычную атаку'],
 wild:['Физический урон','Мгновенное и постепенное лечение','Периодический урон ядом','Щит и ускорение атак','Прерывание и замедление обычного врага']
};
function racialSkill(s,k){const a=skills[k],i=raceSlots.indexOf(k);return i<0||!a?a:{...a,name:racialNames[s.race][i],desc:racialDescriptions[s.race][i]};}
const secondary=()=>RACE_CANDIDATE==='A'?.5:RACE_CANDIDATE==='C'?1.25:1;
const passiveEnabled=()=>RACE_CANDIDATE!=='A';
function raceState(f){return f.racial||(f.racial={passiveCd:0,mark:0,markPct:0,expose:0,weakPct:0,haste:0,passiveHaste:0,slow:0,hot:0,hotNext:0,poison:0,poisonNext:0,poisonDmg:0});}
function racialDirect(s,raw,magic,rng){const f=s.fight,z=raceState(f),e=enemies.find(e=>e.id===f.id);
 if(z.expose>0){raw*=1+z.expose;z.expose=0;}
 if(passiveEnabled()&&s.race==='shadow'&&z.passiveCd<=0&&f.hp/(f.maxHp||e.hp)<.35){raw*=1+(RACE_CANDIDATE==='C'?.08:.06);z.passiveCd=12;}
 return damageEnemy(s,raw,magic,rng);}
function racialHeal(s,n){if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+Math.ceil(n));}
function racialShield(s,n){const f=s.fight,n2=Math.ceil(n);if(n2>f.shield){f.shield=n2;f.effects.ward=6;}}
function racialMark(z,p){z.mark=3;z.markPct=Math.max(z.markPct,p*secondary());}
function racialResolve(s,k,rng){const f=s.fight,z=raceState(f),r=s.skill[k]+cardRank(s,k)*.25,A=attack(s),H=maxHp(s),boss=enemies.find(e=>e.id===f.id).boss,kind=s.race;let dmg=0;
 switch(k){
 case 'bolt':dmg=racialDirect(s,A*(kind==='shadow'?1.5+.5*r:1.45+.45*r),kind!=='wild',rng);if(kind==='dawn')racialMark(z,.08);break;
 case 'drain':
 if(kind==='shadow'){const before=f.hp;dmg=racialDirect(s,A*(1+.3*r),true,rng);racialHeal(s,Math.min((before-f.hp)*.65,s.lv>=50?Math.ceil(H*.28):Infinity));}
 else if(kind==='dawn')racialHeal(s,H*Math.min(.22,(.09+.018*r)*(RACE_CANDIDATE==='C'?1.1:1)));
 else {racialHeal(s,H*(.07+.012*r));z.hot=3;z.hotNext=1;}
 break;
 case 'curse':
 if(kind==='wild'){z.poison=4;z.poisonNext=1;z.poisonDmg=Math.max(1,Math.ceil(A*(.16+.045*r)*(RACE_CANDIDATE==='C'?1.1:1)));}
 else {f.effects.weak=6+r*.5;z.weakPct=kind==='shadow'?.28:.22;if(kind==='shadow')z.expose=.05*secondary();}break;
 case 'ward':
 racialShield(s,H*(kind==='shadow'?.16+.04*r:kind==='dawn'?(.20+.04*r)*(RACE_CANDIDATE==='C'?1.1:1):.11+.025*r));if(kind==='wild')z.haste=5;break;
 case 'stun':
 f.effects.stun=Math.max(f.effects.stun,boss?1:(kind==='shadow'?1.5:kind==='dawn'?1.25:1)+r*.25);
 if(f.telegraph>0){f.telegraph=0;f.bossNext=7;markBattleCue(s,'interrupt','Тяжёлая атака прервана');note(s,'Тяжёлая атака прервана!');}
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
`;
 patch("const race=s=>",code.replace('__CANDIDATE__',candidate)+"\nconst race=s=>");
 patch("const a=skills[k];if(!a?.cast)","const a=racialSkill(s,k);if(!a?.cast)");
 patch("return damageEnemy(s,attack(s),s.path!=='warrior',rng);","const n=damageEnemy(s,attack(s),s.path!=='warrior',rng);if(n>0&&passiveEnabled()&&s.race==='wild'&&raceState(f).passiveCd<=0){raceState(f).passiveHaste=4;raceState(f).passiveCd=12;}return n;");
 patch("return out;}\nconst normalInterval","if(s.race==='wild'&&s.fight?.racial){const z=s.fight.racial;out.attackSpeed=Math.min(traitCaps.attackSpeed,out.attackSpeed+(z.haste>0?6*secondary():0)+(z.passiveHaste>0?(RACE_CANDIDATE==='C'?4:3):0));}return out;}\nconst normalInterval");
 patch("const effective=raw*(f.effects.weak>0?.72:1);","const z=f.racial;let factor=f.effects.weak>0?1-(z?.weakPct||.28):1;if(ordinary&&z?.mark>0){factor*=1-z.markPct;z.mark=0;z.markPct=0;}const effective=raw*factor;");
 patch("const beforeHp=s.hp,originalDamage=dmg;","if(ordinary&&passiveEnabled()&&s.race==='dawn'&&s.hp/maxHp(s)<=.40&&raceState(f).passiveCd<=0){dmg=Math.max(late?Math.ceil(effective*.12):1,Math.floor(dmg*(1-(RACE_CANDIDATE==='C'?.10:.08))));raceState(f).passiveCd=12;}const beforeHp=s.hp,originalDamage=dmg;");
 patch("function resolveCore(s,k,rng){const f=","function resolveCore(s,k,rng){if(raceSlots.includes(k))return racialResolve(s,k,rng);const f=");
 patch("if(f.effects.stun>0)return;","racialTick(s,dt,rng);if(s.fight!==f)return;if(f.effects.stun>0)return;");
 patch("f.enemyNext-=dt*(f.effects.r13Frost>0&&f.effects.weak<=0?.85:1);","f.enemyNext-=dt*Math.min(f.effects.r13Frost>0&&f.effects.weak<=0?.85:1,f.racial?.slow>0?1-.12*secondary():1);");
 patch("const f=s.fight,a=skills[k],lv=s.skill[k];","const f=s.fight,a=racialSkill(s,k),lv=s.skill[k];");
 patch("if(k==='curse'&&now.effects.weak>0)continue;","if(k==='curse'&&(s.race==='wild'?now.racial?.poison>0:now.effects.weak>0))continue;");
 patch("return {vfxObserve,vfxDrain,","return {racialSkill,raceSlots,vfxObserve,vfxDrain,");
 return source;
}
module.exports={buildRacePrototype};
