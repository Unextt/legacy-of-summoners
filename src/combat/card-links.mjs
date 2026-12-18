import { skills } from '../data/skills.mjs';
import { cardRank } from '../items/gear.mjs';
import { maxHp } from '../characters/stats.mjs';
// rules
// Skill cards keep their existing fractional rank and MP discount. One shared
// link per fight, no extra RNG, no extra cast and no unlocking a learned JP rank.
const CardLink=(()=>{
 const active=new WeakMap(),families=['strike','guard','control','command'];
 const nominal={strike:[.10,.13,.16,.19,.22],guard:[.18,.22,.26,.30,.34],control:[1,1.5,2,2.5,3],command:[.16,.22,.28,.34,.40]};
 function family(k){const a=skills[k];if(!a)return null;
  if(['curse','stun'].includes(k)||a.effect==='control')return 'control';
  if(['drain','ward','renewal','bastion','spiritward'].includes(k)||['drain','heal','shield'].includes(a.effect))return 'guard';
  if(['bond','huntcall'].includes(k)||['bond','petstrike'].includes(a.effect))return 'command';
  return 'strike';
 }
 function value(k,n){return nominal[family(k)]?.[n-1]||0;}
 // No changes to the saved schema. Only reachable timer ranges are recognized
 // after restoring a dungeon; the last resolved group is cleared on a new fight.
 function state(f){const t=f.elapsed||0,z=f.cardLink;
  if(z&&(z.group===null||families.includes(z.group))&&[z.until,z.ready,z.petUntil,z.petPower].every(Number.isFinite)&&z.until>=0&&z.until<=t+6.001&&z.ready>=0&&z.ready<=t+10.001&&z.petUntil>=0&&z.petUntil<=t+4.001&&z.petPower>=0&&z.petPower<=.4)return z;
  return f.cardLink={group:null,until:0,ready:0,petUntil:0,petPower:0};
 }
 // Pure UI predicate; only the execution path initializes encounter state.
 function ready(s,k){const f=s.fight,z=f?.cardLink,g=family(k),now=f?.elapsed||0;
  return !!(f&&cardRank(s,k)&&g&&families.includes(z?.group)&&g!==z.group&&z.until>now&&z.ready<=now&&(g!=='guard'||s.hp<=maxHp(s)*.7));
 }
 function run(s,k,act){
  const f=s.fight,g=family(k);if(!f||!g)return act();
  const z=state(f),power=ready(s,k)?value(k,cardRank(s,k)):0,oldHP=s.hp,oldShield=f.shield||0;
  const frame={power:g==='strike'?power:0,hit:false},parent=active.get(f);active.set(f,frame);
  let result;try{result=act();}finally{if(parent)active.set(f,parent);else active.delete(f);}
  if(s.fight!==f||s.hp<=0||f.hp<=0)return result;
  let spent=false;
  if(power){
   if(g==='strike')spent=frame.hit;
   if(g==='control'&&f.cd[k]>0){f.cd[k]=Math.max(0,f.cd[k]-power);spent=true;}
   if(g==='command'&&s.pets[s.activePet]){z.petPower=power;z.petUntil=f.elapsed+4;spent=true;}
   if(g==='guard'){
    const gain=Math.max(0,(f.shield||0)-oldShield,s.hp-oldHP);
    if(gain>0){const bonus=Math.min(Math.ceil(gain*power),Math.ceil(maxHp(s)*.08));f.shield=(f.shield||0)+bonus;if(!(f.effects.ward>0))f.effects.ward=4;spent=true;}
   }
  }
  if(spent){z.ready=f.elapsed+10;z.until=0;z.group=null;}
  else if(f.elapsed>=z.ready){z.group=g;z.until=f.elapsed+6;}
  return result;
 }
 function strike(f,raw,own){const c=active.get(f);if(own&&c?.power&&!c.hit){c.hit=true;return raw*(1+c.power);}return raw;}
 function pet(f,raw){const z=f.cardLink;if(z&&z.petUntil>f.elapsed&&z.petPower>0&&z.petPower<=.40){const p=z.petPower;z.petPower=0;z.petUntil=0;return raw*(1+p);}return raw;}
 return {family,value,ready,run,strike,pet};
})();
export { CardLink };
