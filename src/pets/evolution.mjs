import { petSpecies } from './companions.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { markBattleCue } from '../economy/contracts.mjs';
import { vfxEvent, win } from '../combat/battle.mjs';
// rules
// Encounter-only state. Never add anything to the save or treat pet2/quality as petcast.
const PetEvolution=(()=>{
 const supported=new Set('wolf skel fairy mistlynx ironboar iceowl starbat griffin titan seraph cerberus wyrm barkheart geode cinderwing mirehex glyph rimefang starweaver dawnblade mirage nightclaw lunaria skyward reaver foresight oathkeeper dusk'.split(' '));
 const states=new WeakMap(),floor=Math.floor,clamp=(n,cap)=>floor(Math.max(0,Math.min(n,cap)));
 const valid=(f,t)=>t>=f.elapsed&&t>0;
 // Journal can resume the same encounter after an iPhone reload. The only persisted
 // addition is this bounded snapshot inside fight; never migrate or change a pet.
 const timeKeys=new Set('castAt scent boneUntil ambush ambushBonus frost frostMin starlight tail starBonus height ember emberBurst ice iceCharge bastion mirageEcho trail prey reap'.split(' '));
 const numberKeys=new Set('hp mp foe skillHit healBase manaBase excessHP excessMP enemyHp bites bone seraphExcess rootHeal shadow lateHits lastFoe'.split(' '));
 const flagKeys=new Set('corrected frostAttacked snow didStar usedTail seraphBound seraphAfter foresightSeen emberUsed polish trailUsed'.split(' '));
 const nested={
  wound:{n:'n',next:'t',parts:'parts'},ward:{base:'hp',left:'hp',until:'t',broken:'b',used:'b',reserve:'hp',aimed:'b',bound:'b',emergency:'b'},
  heal:{n:'hp',until:'t'},iron:{n:'hp',until:'t'},coal:{n:'n',until:'t'},rune:{n:'mp',until:'t'},mirage:{n:'n',until:'t'},
  lastHurt:{n:'hp',until:'t'},shard:{n:'n',until:'t',expired:'b'},feather:{n:'hp',until:'t',extended:'b'},
  armorMark:{n:'n',until:'t',heat:'pct'},constellation:{until:'t',first:'skill',n:'hp'},
  bite:{next:'t',count:'parts',second:'n',last:'n',crit:'b',hero:'b'}
 };
 const isRecord=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
 function verified(s,f,q){
  if(!isRecord(q)||q.room!==f.id||q.id!==s.activePet||q.stage!==s.pets[q.id]?.stage||q.stage<2||q.stage>3||
     q.k!==petSpecies(s,q.id)||!supported.has(q.k))return false;
  const n=(v,cap)=>Number.isFinite(v)&&v>=0&&v<=cap;
  const ok=(v,type)=>type==='t'?n(v,f.elapsed+12):type==='b'?typeof v==='boolean':type==='hp'?n(v,maxHp(s)*2+100):
    type==='mp'?n(v,maxMp(s)):type==='parts'?Number.isInteger(v)&&n(v,2)&&v>0:
    type==='pct'?n(v,.25):type==='skill'?v===null||typeof v==='string'&&/^[a-zA-Z0-9_]{1,40}$/.test(v):n(v,1e9);
  return Object.entries(q).every(([k,v])=>{
   if(['id','k','stage','room'].includes(k))return true;
   if(timeKeys.has(k))return ok(v,'t');
   if(flagKeys.has(k))return ok(v,'b');
   if(numberKeys.has(k))return (k==='rootHeal'&&v===null)||ok(v,'n');
   if(!Object.hasOwn(nested,k))return false;
   if(v===null)return true;
   const map=nested[k];
   return isRecord(v)&&Object.entries(v).every(([field,value])=>Object.hasOwn(map,field)&&ok(value,map[field]))&&
    Object.entries(map).every(([field,type])=>Object.hasOwn(v,field)||['b','pct'].includes(type)||k==='constellation'&&field==='n')&&
    (k!=='ward'||v.left<=v.base*2&&v.reserve<=v.base);
  });
 }
 function read(s){
  const f=s.fight;if(!f||s.hp<=0)return null;
  let q=states.get(f);
  if(!q&&f.petEvolution){
   if(!verified(s,f,f.petEvolution)){delete f.petEvolution;return null;}
   q=f.petEvolution;states.set(f,q);
  }
  return q&&q.id===s.activePet&&s.pets?.[q.id]?.stage===q.stage?q:null;
 }
 function ensure(s){
  const f=s.fight,id=s.activePet,p=s.pets[id],k=petSpecies(s,id);
  if(!f||!p||p.stage<2||p.stage>3||!supported.has(k))return null;
  let q=read(s);
  if(!q){q={id,k,stage:p.stage,room:f.id};f.petEvolution=q;states.set(f,q);}
  return q;
 }
 function open(s){
  const q=ensure(s),f=s.fight;if(!q)return null;
  q.hp=s.hp;q.mp=s.mp;q.foe=f.hp;q.skillHit=0;q.healBase=0;q.manaBase=0;q.excessHP=0;q.excessMP=0;
  q.castAt=f.elapsed;q.lastFoe=f.hp;return q;
 }
 function cue(s,q,name,amount=0){
  markBattleCue(s,'evolution',q.k+':'+name);
  vfxEvent(s,s.fight,'evolution',{source:'pet',speciesId:q.k,skillId:'petcast',effect:name,stage:q.stage,amount});
 }
 function damage(s,q,n,effect,rng,detail={}){
  const f=s.fight;
  if(!f||f.hp<=0||s.hp<=0||n<1)return;
  n=clamp(n,f.hp);f.hp-=n;
  (f.echoDamage??={})[q.id]=(f.echoDamage[q.id]||0)+n;
  vfxEvent(s,f,'hit',{source:'pet',target:'enemy',speciesId:q.k,skillId:'petcast',amount:n,...detail});
  cue(s,q,effect,n);if(!f.hp)win(s,rng);
 }
 function restore(s,q,n,effect,raw=false){
  if(n<=0||s.hp<=0||!s.fight?.hp)return 0;
  const gain=Math.min(maxHp(s)-s.hp,raw?Rifts.heal(s,n):n);
  if(gain>0){s.hp+=gain;vfxEvent(s,s.fight,'heal',{source:'pet',target:'hero',speciesId:q.k,skillId:'petcast',amount:gain});cue(s,q,effect,gain);}
  return gain;
 }
 function mp(s,q,n,effect){
  const gain=clamp(n,maxMp(s)-s.mp);if(gain){s.mp+=gain;cue(s,q,effect,gain);}
 }
 function storeHeal(q,n,until){q.heal={n:floor(n),until};}
 function payHeal(s,q,effect,raw=false){
  const h=q.heal;q.heal=null;if(h&&valid(s.fight,h.until))restore(s,q,h.n,effect,raw);
 }
 function initialHeal(s,q,n){
  const f=s.fight;q.healBase=n;q.excessHP=Math.max(0,n-(maxHp(s)-s.hp));let hold=0,delay=0;
  switch(q.k){
   case 'fairy':if(q.stage===2||s.hp>maxHp(s)*.35){hold=.25;delay=5;}break;
   case 'mirehex':hold=.25;delay=q.stage===3?5:2;break;
   case 'foresight':hold=.35;delay=4;q.foresightSeen=false;break;
  }
  if(hold)storeHeal(q,n*hold,f.elapsed+delay);
  return n-(hold?q.heal.n:0);
 }
 function initialMana(s,q,n){q.manaBase=n;q.excessMP=Math.max(0,n-(maxMp(s)-s.mp));return n;}
 function noteShield(s,q,budget,seconds){
  const f=s.fight;
  // Exclusively own the real pool when this cast supersedes it. Never credit another shield.
  if(budget<=f.shield||budget<1)return budget;
  q.ward={base:budget,left:budget,until:f.elapsed+seconds,broken:false,used:false,reserve:0};
  const w=q.ward;
  if(q.k==='skel'){w.reserve=floor(budget*.2);w.left-=w.reserve;q.boneUntil=0;}
  if(q.k==='titan'&&f.telegraph>0){w.reserve=floor(budget*.3);w.left-=w.reserve;w.aimed=true;w.bound=true;}
  if(q.k==='oathkeeper')w.emergency=q.hp>=maxHp(s)*.4;
  return w.left;
 }
 function ward(s,q,expiry=false){
  const f=s.fight,w=q.ward;
  if(!w)return null;
  if(f.shield!==w.left){q.ward=null;if(q.k==='geode')q.shard=null;return null;}
  if(f.elapsed>w.until||(expiry&&f.elapsed>=w.until)){if(q.k==='skel'&&q.stage===3&&!w.used&&!w.broken)q.boneUntil=f.elapsed+3;q.ward=null;return null;}
  return w;
 }
 function telegraph(s,q){
  const f=s.fight;
  if(q.k==='titan'){
   const w=ward(s,q);
   if(w&&q.stage===3&&!w.aimed){w.aimed=true;w.bound=true;w.reserve=floor(w.left*.3);w.left-=w.reserve;f.shield=w.left;}
  }
  if(q.k==='skyward'&&q.feather&&!q.feather.extended&&valid(f,q.feather.until)){q.feather.until=f.elapsed+6;q.feather.extended=true;}
  if(q.k==='seraph'&&q.heal&&valid(f,q.heal.until)){q.seraphBound=true;q.heal.until=q.castAt+5;}
 }
 function onInterrupt(s,q){
  const f=s.fight;
  if(q.k==='griffin'&&q.stage===3)q.height=f.elapsed+8;
  if(q.k==='titan'){const w=ward(s,q);if(w?.bound){w.bound=false;w.left+=w.reserve;w.reserve=0;f.shield=w.left;}}
  if(q.k==='seraph'&&q.heal&&q.stage===3&&q.seraphBound){q.heal.until=Math.min(q.castAt+5,f.elapsed+2);q.seraphAfter=true;}
 }
 function finish(s,q,rng){
  const f=s.fight;if(!f||f.hp<=0||read(s)!==q)return;
  const until=n=>f.elapsed+n,ratio=q.foe/(f.maxHp||q.enemyHp);
  switch(q.k){
   case 'wolf':if(valid(f,q.scent)&&q.bites===1){
     const n=floor(q.skillHit*.3);
     if(!q.wound)q.wound={n,next:until(7),parts:2};
     q.bites=2;q.scent=until(8);
    }else if(valid(f,q.scent)&&q.bites===2&&q.stage===3&&q.wound){
     const n=q.wound.n;q.wound=null;q.bites=1;q.scent=until(8);
     damage(s,q,n,'rend',rng);
    }else{q.bites=1;q.scent=until(8);}break;
   case 'mistlynx':q.ambush=until(4);q.corrected=false;q.ambushBonus=0;break;
   case 'ironboar':if(q.ward?.until===until(5)){q.iron={n:floor(q.ward.base*.1),until:until(9)};f.r13IronBudget=0;}break;
   case 'iceowl':q.frost=until(5);q.frostMin=until(3);q.frostAttacked=false;q.snow=true;break;
   case 'starbat':q.starlight=until(6);q.tail=until(4);q.didStar=false;q.usedTail=false;break;
   case 'seraph':{
    const original=q.seraphExcess||q.excessHP;
    if(original){storeHeal(q,original,f.telegraph>0?until(5):until(2));q.seraphBound=f.telegraph>0;q.seraphAfter=false;}
    q.seraphExcess=0;break;
   }
   case 'barkheart':q.rootHeal=q.excessHP;break;
   case 'cinderwing':if(ratio>.70)q.ember=until(10);break;
   case 'glyph':if(q.excessMP){q.rune={n:q.excessMP,until:until(8)};}break;
   case 'rimefang':q.ice=until(3);break;
   case 'starweaver':q.constellation={until:until(5),first:null};break;
   case 'dawnblade':q.bastion=until(4);q.polish=false;break;
   case 'mirage':q.mirage={n:floor(q.skillHit*.2),until:until(5)};break;
   case 'nightclaw':if(ratio>=.35){q.trail=until(9);afterFoeChange(s,q,q.foe);}break;
   case 'lunaria':{
    const h=maxHp(s),m=maxMp(s);
    if(q.excessHP>0&&s.mp<m)mp(s,q,Math.ceil(m*.02*q.excessHP/Math.max(1,q.healBase)),'convert');
    else if(q.stage===3&&q.excessMP>0&&s.hp<h)restore(s,q,Math.ceil(h*.03*q.excessMP/Math.max(1,q.manaBase)),'convert',true);break;
   }
   case 'reaver':if(q.skillHit&&q.lastHurt&&valid(f,q.lastHurt.until)){
    restore(s,q,clamp(q.lastHurt.n*.15,Math.ceil(q.healBase*.2)),'reap');q.lastHurt=null;
    if(q.stage===3&&q.hp<maxHp(s)*.35)q.reap=until(4);
   }break;
   case 'dusk':if(f.elapsed<12)q.shadow=.25;break;
  }
 }
 function beforeBlow(s,q,raw,mode){
  const f=s.fight;let scale=1;
  if(mode==='cast'){
   switch(q.k){
    case 'griffin':if(valid(f,q.height)){q.height=0;scale=1.25;cue(s,q,'dive');}break;
    case 'cinderwing':if(q.stage===3&&valid(f,q.emberBurst)){q.emberBurst=0;scale=1.45/1.15;cue(s,q,'ember');}break;
    case 'rimefang':if(q.stage===3&&valid(f,q.iceCharge)){q.iceCharge=0;scale=1.2;cue(s,q,'ice');}break;
    case 'mirage':if(q.stage===3&&valid(f,q.mirageEcho)){q.mirageEcho=0;scale=1.15;cue(s,q,'mirage');}break;
    case 'nightclaw':if(valid(f,q.prey)&&f.hp<(f.maxHp||q.enemyHp)*.35){q.prey=0;scale=1+.225/1.55;cue(s,q,'prey');}break;
    case 'dusk':if(f.elapsed>=12&&q.shadow){scale=1+q.shadow/1.38;q.shadow=0;q.lateHits=0;cue(s,q,'shadow');}break;
    case 'wyrm':if(valid(f,q.armorMark?.until)&&(q.armorMark.n||q.armorMark.heat)){raw+=Math.min(q.armorMark.n+raw*(q.armorMark.heat||0),raw*.2);cue(s,q,'armor');}q.armorMark=null;break;
   }
  }else if(mode==='ordinary'){
   if(q.k==='mistlynx'&&valid(f,q.ambushBonus)){q.ambushBonus=0;scale=1.25;cue(s,q,'ambush');}
   if(q.k==='starbat'&&valid(f,q.starBonus)){q.starBonus=0;scale=1.25;cue(s,q,'starlight');}
   if(q.k==='nightclaw'&&q.stage===3&&valid(f,q.prey)&&f.petCd>0){q.prey=0;scale=1.25;cue(s,q,'prey');}
   if(q.k==='rimefang'&&valid(f,q.ice)&&f.effects.weak<=0){q.ice=0;q.iceCharge=f.elapsed+9;scale=1.3;cue(s,q,'ice');}
   if(q.k==='reaver'&&valid(f,q.reap)){q.reap=0;scale=1.3;cue(s,q,'reap');}
  }
  return raw*scale;
 }
 function splitCast(s,q,n,crit,armorLost){
  const f=s.fight;q.skillHit=Math.min(f.hp,n);
  if(q.k==='wyrm'){
   q.armorMark={n:clamp(armorLost,n*.2),until:f.elapsed+10};
  }
  if(q.k==='cinderwing'&&q.foe>(f.maxHp||q.enemyHp)*.70){
   const held=floor(n*.15);q.coal={n:floor(held*1.25),until:f.elapsed+10};return n-held;
  }
  if(q.k==='geode'&&q.ward&&f.elapsed<q.ward.until){
   q.shard={n:floor(n*.3),until:q.ward.until+3};return n-q.shard.n;
  }
  if(q.k==='cerberus'){
   const first=floor(n*.5),second=floor(n*.3);
   q.bite={next:f.elapsed+.25,count:2,second,last:n-first-second,crit,hero:false};
   return first;
  }
  return n;
 }
 function onHeroAction(s,q,{skill,paid,started,damage:amount,ordinary,hit,interrupt},rng){
  const f=s.fight;if(!f?.hp)return;
  if(interrupt)onInterrupt(s,q);
  if(hit&&amount>0&&q.bite)q.bite.hero=true;
  if(q.k==='mistlynx'&&ordinary&&valid(f,q.ambush)){
   if(!hit&&!q.corrected){q.corrected=true;q.ambush+=2;f.effects.r13Accuracy=Math.max(f.effects.r13Accuracy,q.ambush-f.elapsed);cue(s,q,'aim');}
   else if(hit&&q.corrected&&q.stage===3){q.ambushBonus=f.elapsed+4;q.ambush=0;}
  }
  if(q.k==='starbat'&&!q.didStar&&((s.path==='mage'&&paid&&started&&valid(f,q.starlight))||(s.path!=='mage'&&ordinary&&hit&&valid(f,q.starlight)))){
   q.didStar=true;if(q.stage===3)q.starBonus=f.elapsed+4;
  }
  if(q.k==='dawnblade'&&ordinary&&hit&&valid(f,q.bastion)){
   q.bastion=0;const w=ward(s,q);
   if(w&&w.left>0&&w.left<w.base)repair(s,q,w);else if(w&&q.stage===3)q.polish=true;
  }
  if(q.k==='mirage'&&skill&&paid&&hit&&valid(f,q.mirage?.until)){
   const n=q.mirage.n;q.mirage=null;if(n>0){damage(s,q,n,'mirage',rng);if(q.stage===3&&s.fight===f)q.mirageEcho=f.elapsed+10;}
  }
  if(q.k==='starweaver'&&skill&&paid&&valid(f,q.constellation?.until)){
   const z=q.constellation;
   if(!z.first){
    z.first=skill;z.n=floor(q.healBase*.25);
    if(s.hp<maxHp(s)||q.stage===2){restore(s,q,z.n,'constellation');q.constellation=null;}
   }else if(skill!==z.first){storeHeal(q,z.n,f.elapsed+4);q.constellation=null;}
  }
 }
 function repair(s,q,w){
  if(w.used)return;const n=clamp(w.base*.2,w.base-w.left);if(!n)return;
  w.used=true;q.polish=false;w.left+=n;s.fight.shield=w.left;cue(s,q,'bastion',n);
 }
 function afterOrdinary(s,q,hit,rng){
  const f=s.fight;if(!f?.hp||hit<=0)return;
  if(q.k==='cinderwing'&&valid(f,q.coal?.until)){
   const n=q.coal.n;q.coal=null;damage(s,q,n,'coal',rng);
  }
  // An untouched expired shield leaves a shard available for this attack.
  if(q.k==='geode'&&q.stage===3&&!q.ward&&valid(f,q.shard?.until)&&q.shard.expired){const n=q.shard.n;q.shard=null;damage(s,q,n,'shard',rng);}
  if(q.k==='dusk'&&q.stage===3&&f.elapsed>=12&&!q.shadow){q.lateHits=(q.lateHits||0)+1;if(q.lateHits>=4)q.shadow=.25;}
  if(q.k==='wyrm'&&q.stage===3&&valid(f,q.armorMark?.until)&&q.armorMark.n===0){q.armorMark.heat=Math.min(.1,(q.armorMark.heat||0)+.05);}
 }
 function afterFoeChange(s,q,before){
  const f=s.fight;if(!f?.hp)return;
  const max=f.maxHp||q.enemyHp;q.lastFoe=f.hp;
  if(q.k==='nightclaw'&&!q.trailUsed&&valid(f,q.trail)&&before/max>=.35&&f.hp/max<.35){q.prey=f.elapsed+7;q.trailUsed=true;}
  if(q.k==='cinderwing'&&q.stage===3&&!q.emberUsed&&!q.coal&&valid(f,q.ember)&&before/max>.70&&f.hp/max<=.70){q.emberBurst=f.elapsed+8;q.emberUsed=true;}
 }
 function extraGuard(s,q,dmg,{ordinary,heavy,boss,absorbed},w){
  const f=s.fight;let n=0,key;
  if(q.k==='titan'&&w?.bound&&heavy){n=clamp(w.reserve,dmg);w.bound=false;
   const left=w.reserve-n;w.reserve=0;w.left+=left;f.shield=w.left;key='rune-ward';
  }
  if(q.k==='skel'){
   const broken=w&&w.left===0&&!w.broken;
   if(broken){w.broken=true;q.boneUntil=f.elapsed+3;q.bone=w.reserve;w.reserve=0;}
   if(valid(f,q.boneUntil)&&(!broken||dmg>=s.hp)){n=clamp(q.bone,dmg);q.bone=0;q.boneUntil=0;key='bone';}
  }
  if(q.k==='ironboar'&&ordinary&&!boss&&f.effects.weak<=0&&q.iron&&valid(f,q.iron.until)){
   if(w&&w.left===0&&!w.broken&&absorbed){w.broken=true;q.iron.until=Math.min(q.iron.until,f.elapsed+4);if(q.stage===3)q.iron.n=Math.min(w.base*.2,q.iron.n+w.base*.1);}
   else if((!w||w.broken)&&dmg>0){n=clamp(dmg*.35,q.iron.n);if(n>0)q.iron=null;key='iron';}
  }
  if(q.k==='skyward'&&ordinary){
   if(q.feather&&valid(f,q.feather.until)&&dmg>0){n=clamp(dmg,q.feather.n);q.feather=null;key='feather';}
   if(w&&!w.used&&absorbed>0){q.feather={n:clamp(absorbed*.2,maxHp(s)*.02),until:f.elapsed+3};w.used=true;}
  }
  if(q.k==='oathkeeper'&&w?.emergency&&s.hp>=maxHp(s)*.4&&s.hp-dmg<maxHp(s)*.4&&q.stage===3){
   n=clamp(w.base*(2/3),dmg);w.emergency=false;key='oath';
  }
  if(n>0)cue(s,q,key,n);
  return n;
 }
 function afterHurt(s,q,{lost,absorbed,w,ordinary,heavy,boss},rng){
  const f=s.fight;if(!s.hp||!f?.hp)return;
  if(w&&q.k==='dawnblade'&&q.polish&&w.left>0&&absorbed)repair(s,q,w);
  if(w&&q.k==='geode'&&absorbed&&q.shard){const n=floor(q.shard.n*1.3);q.shard=null;damage(s,q,n,'shard',rng);}
  if(!f.hp||s.fight!==f)return;
  if(w&&q.k==='barkheart'&&absorbed>0&&lost>0&&q.rootHeal!==null&&q.rootHeal!==undefined){
   const bonus=q.stage===3&&w.left===0?clamp(absorbed*.2,Math.ceil(maxHp(s)*.02)):0;
   restore(s,q,q.rootHeal+bonus,'roots');q.rootHeal=null;
  }
  if(w&&q.k==='oathkeeper'&&w.emergency&&q.stage===2&&lost&&s.hp<maxHp(s)*.4&&s.hp+lost>=maxHp(s)*.4){
   w.emergency=false;const n=floor(w.base*(2/3));w.left+=n;f.shield=w.left;cue(s,q,'oath',n);
  }
  if(q.k==='fairy'&&lost)payHeal(s,q,'moon');
  if(q.k==='mirehex'&&lost&&((f.elapsed-q.castAt<=2&&f.effects.weak>0)||q.stage===3&&ordinary))payHeal(s,q,'mist');
  if(q.k==='starweaver'&&lost)payHeal(s,q,'constellation');
  if(q.k==='seraph'&&((heavy&&q.seraphBound)||(ordinary&&q.seraphAfter))){payHeal(s,q,'blessing',true);}
  if(q.k==='foresight'&&q.heal&&valid(f,q.heal.until)){
   if(lost)payHeal(s,q,'foresight');
   else if(absorbed&&!q.foresightSeen){q.foresightSeen=true;if(q.stage===3)q.heal.until=q.castAt+7;}
  }
  if(q.k==='iceowl'&&ordinary&&valid(f,q.frost)&&f.effects.weak<=0){
   q.frostAttacked=true;
   if(q.stage===3&&q.snow&&lost&&s.hp<maxHp(s)*.5){q.snow=false;restore(s,q,Math.ceil(q.healBase*.15),'frost');}
  }
  if(q.k==='reaver'&&lost)q.lastHurt={n:lost,until:f.elapsed+4};
 }
 function step(s,q,rng){
  const f=s.fight;if(!f?.hp)return;
  if(q.lastFoe!==undefined&&q.lastFoe!==f.hp)afterFoeChange(s,q,q.lastFoe);
  const w=q.ward;
  if(w&&f.elapsed>=w.until&&w.left===f.shield){
   if(q.k==='skel'&&q.stage===3&&!w.broken&&w.reserve){q.bone=w.reserve;q.boneUntil=f.elapsed+3;}
   if(q.k==='geode'&&q.shard)q.shard.expired=true;
  }
  ward(s,q,true);
  if(q.k==='iceowl'&&!q.frostAttacked&&valid(f,q.frost)&&f.elapsed>=q.frostMin&&f.effects.weak<=0)f.effects.r13Frost=Math.max(f.effects.r13Frost,.25);
  if(q.k==='fairy'&&q.stage===3&&s.hp<=maxHp(s)*.35)payHeal(s,q,'moon');
  if(q.heal&&f.elapsed>=q.heal.until){
   if(q.k==='mirehex'&&q.stage===3||q.k==='foresight'&&q.stage===3&&q.foresightSeen)restore(s,q,q.heal.n,'reserve');
   q.heal=null;
  }
  if(q.wound&&f.elapsed>=q.wound.next){
   const a=q.wound,n=Math.ceil(a.n/a.parts);a.parts--;a.n-=n;a.next+=1;if(!a.parts)q.wound=null;
   damage(s,q,n,'wound',rng);if(s.fight!==f)return;
  }
  if(q.bite&&f.elapsed>=q.bite.next){
   const a=q.bite,last=a.count===1,part=last?a.last:a.second;
   if(last)q.bite=null;else{a.count=1;a.next+=.25;}
   const n=last?Math.floor(part*(1.3+(q.stage===3&&a.hero?.25:0))):part;
   damage(s,q,n,'bite',rng,{crit:a.crit,hitIndex:last?3:2});
  }
 }
 function tail(s,q,kind,fn){
  const f=s.fight;
  if(q?.k!=='starbat'||q.usedTail||q.tail>f.elapsed||!valid(f,q.starlight)||
     (kind==='cast'?s.path!=='mage':s.path==='mage'))return fn();
  q.usedTail=true;
  const before=f.effects.r13Cast||0;
  try{f.effects.r13Cast=Math.max(before,.25);return fn();}
  finally{f.effects.r13Cast=before;}
 }
 function runeCan(s,q,cost){return q?.k==='glyph'&&q.stage===3&&valid(s.fight,q.rune?.until)&&s.mp+q.rune.n>=cost;}
 function spend(s,q,cost){
  if(q?.k!=='glyph'||!valid(s.fight,q.rune?.until)||cost<=0)return;
  const n=q.rune.n;q.rune=null;mp(s,q,n,'mana');
 }
 return {supported,open,ensure,read,tail,initialHeal,initialMana,noteShield,beforeBlow,splitCast,finish,ward,extraGuard,afterHurt,step,onHeroAction,afterOrdinary,afterFoeChange,telegraph,runeCan,spend,cue};
})();
export { PetEvolution };
