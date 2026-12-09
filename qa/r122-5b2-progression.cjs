'use strict';
// R122.5b.2: resumable progression across all specs, exact recovery measured; no application writes.
function progressionChunk(core,checkpoint=null,maxBattles=120,maxLevel=150,specId='chaos',seed=null){
const G=Function(core+'\nreturn Game')(),races=Object.keys(G.races),specs=Object.entries(G.paths).flatMap(([path,x])=>x.specs.map(spec=>({path,spec}))),out={progression:[],dungeons:[],bosses:[],economy:[],saves:[],farm:[]};
const index=specs.findIndex(p=>p.spec===specId);if(index<0)throw Error('unknown spec '+specId);const profile={...specs[index],race:races[index%3]};if(checkpoint&&checkpoint.profile.spec!==specId)throw Error('profile mismatch');let rngState=checkpoint?.rngState??seed??(3119+index*7919);const r=()=>{rngState=(Math.imul(rngState,1664525)+1013904223)>>>0;return rngState/4294967296};
const max=(s)=>G.maxHp(s);
function wait(s,r,seconds){for(let left=seconds;left>0;left-=60)G.tick(s,r,Math.min(60,left));return seconds;}
function rest(s,r){let t=0;while((s.hp<max(s)||s.mp<G.maxMp(s))&&t<1200){G.tick(s,r,1);t++;}if(s.hp<max(s)||s.mp<G.maxMp(s))throw Error('recovery cap');return t;}
function actions(s,r,keys,counters){const f=s.fight;if(!f)return;if(s.hp<max(s)*.43&&G.potion(s))counters.potions++;const heal=k=>['drain','renewal','spiritward','sig_wardenpet','sig_bloodsage'].includes(k)||G.skills[k].effect==='heal';const shield=k=>['ward','bastion','sig_templar'].includes(k)||G.skills[k].effect==='shield';const control=k=>k==='stun'||G.skills[k].effect==='control';const utility=k=>['curse','bond','sig_soulbinder'].includes(k)||G.skills[k].effect==='bond';const tryCast=k=>{if(!s.fight)return false;const was=s.fight.telegraph>0;if(!G.cast(s,k,r))return false;counters.casts++;counters.skills[k]=(counters.skills[k]||0)+1;if(was&&control(k))counters.interruptAttempts++;return true;};
if(f.telegraph>0)for(const k of keys.filter(control))if(tryCast(k))return;
if(s.hp<max(s)*.65)for(const k of keys.filter(heal))if(tryCast(k))return;
if(s.hp<max(s)*.82&&!f.shield)for(const k of keys.filter(shield))if(tryCast(k))return;
if(f.effects.weak<=0&&s.hp<max(s)*.9&&keys.includes('curse')&&tryCast('curse'))return;
if(!f.effects.bond&&s.activePet)for(const k of keys.filter(k=>utility(k)&&k!=='curse'))if(tryCast(k))return;
for(const k of keys.filter(k=>!heal(k)&&!shield(k)&&!control(k)&&!utility(k)))if(tryCast(k))return;
}
function battle(s,r,policy='tactical'){if(!s.fight)throw Error('missing fight');const start=s.kills,c={casts:0,potions:0,interruptAttempts:0,telegraphs:0,skills:{}};let t=0,minHp=s.hp/max(s),prev=0;const keys=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k)).sort((a,b)=>(G.skills[b].power||0)-(G.skills[a].power||0)||G.skills[b].cd-G.skills[a].cd);
while(s.fight&&t<300){if(s.fight.telegraph>0&&prev===0)c.telegraphs++;prev=s.fight.telegraph;if(policy==='tactical')actions(s,r,keys,c);else if(s.hp<max(s)*.43&&G.potion(s))c.potions++;if(s.fight)G.tick(s,r,.25);t+=.25;minHp=Math.min(minHp,s.hp/max(s));}
const timeout=!!s.fight;if(timeout)G.retreat(s);return {...c,t,won:s.kills>start,minHp,timeout};}
function snapshot(s){return {lv:s.lv,xp:s.xp,jp:s.jp,gold:s.gold,crystals:s.crystals,kills:s.kills,path:s.path,spec:s.spec,jlv:s.jlv,mastery:s.professionMastery,pet:s.activePet&&{lv:s.pets[s.activePet].lv,stage:s.pets[s.activePet].stage},bosses:s.bosses.length,owned:s.owned.length};}
function gearScore(s,id){const g=G.gearFor(id);return ['atk','def','hp'].reduce((n,k)=>n+G.itemBonus(s,id,k)*(k==='hp'?.1:k==='def'?2:1),0);}
function equipAndBuy(s,path){for(const slot of Object.keys(G.slots)){const current=G.equipped(s).find(id=>G.gearFor(id).slot===slot),owned=s.owned.filter(id=>G.gearFor(id).slot===slot&&G.gearFor(id).lv<=s.lv&&!s.items[id].broken).sort((a,b)=>gearScore(s,b)-gearScore(s,a));if(owned[0]&&owned[0]!==current)G.equip(s,owned[0]);const now=G.equipped(s).find(id=>G.gearFor(id).slot===slot),level=now?G.gearFor(now).lv:0;const choices=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&g.lv<=s.lv&&g.lv>=level&&!g.dropOnly&&id!=='twig'&&g.price<=s.gold-(s.lv<5?0:45)&&(slot!=='weapon'||(path==='warrior'?id.includes('blade'):id.includes('staff')))).sort((a,b)=>b[1].lv-a[1].lv||b[1].price-a[1].price);if(choices.length&&(!now||choices[0][1].lv>level||now==='twig'))G.buy(s,choices[0][0]);}
for(const id of s.owned.slice())if(!G.equipped(s).includes(id)&&!s.items[id]?.favorite)G.sellGear(s,id);if(s.pendingLoot)G.claimPendingLoot(s);}
function train(s,path,spec){const target=s.path?50:10;if(!s.spec&&s.path&&s.lv<50){while(s.jlv<40&&G.trainJob(s)){} }else while(s.jlv<target&&G.trainJob(s)){}if(!s.path&&G.changePath(s,path)){}if(s.path&&!s.spec&&s.lv>=50&&G.specialize(s,spec)){}for(const k of Object.keys(G.skills))if(G.canLearn(s,k))while(s.skill[k]<3&&G.learn(s,k)){}for(const k of Object.keys(G.PM.catalog))while(G.PM.train(s,k)){}if(s.activePet){const p=s.pets[s.activePet];if(p.stage<3)G.evolvePet(s,s.activePet);for(const k of Object.keys(p.training))while(G.trainPet(s,s.activePet,k)){} }}
function median(a){if(!a.length)return null;return a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];}
const s=checkpoint?checkpoint.state:G.fresh('R122 progression',profile.race),marks=checkpoint?.marks??[],bosses=checkpoint?.bosses??[],fails=checkpoint?.fails??{},times=checkpoint?.times??[],spend=checkpoint?.spend??{gold:0,jp:0},initial=1;let total=checkpoint?.combatSeconds??0,idle=checkpoint?.idleSeconds??0,battles=checkpoint?.battles??0,losses=checkpoint?.losses??0,lastMark=checkpoint?.lastMark??0,attempts=checkpoint?.attempts??0,lastLevel=checkpoint?.lastLevel??s.lv,lastChange=checkpoint?.lastChange??0;const startBattles=battles,startLevel=s.lv,goal=150;let stop='chunk';
while(s.lv<goal&&s.lv<maxLevel&&battles<16000&&battles-startBattles<maxBattles){if(s.lv!==lastLevel){lastLevel=s.lv;lastChange=battles;}if(battles-lastChange>600){stop='stalled';break;}
const gold=s.gold,jp=s.jp;train(s,profile.path,profile.spec);equipAndBuy(s,profile.path);while(s.potions<5&&s.gold>=45&&G.buy(s,'potion')){}spend.gold+=Math.max(0,gold-s.gold);spend.jp+=Math.max(0,jp-s.jp);
idle+=rest(s,r);if(s.lv>lastMark){lastMark=s.lv;marks.push({...snapshot(s),battles,seconds:total+idle});const copy=G.load(JSON.stringify(s));if(!copy||copy.lv!==s.lv||copy.gold!==s.gold||copy.jp!==s.jp||copy.spec!==s.spec)throw Error('save at '+s.lv);}
let e;const unlocked=G.zones.map((_,i)=>i).filter(i=>G.openZone(s,i)).at(-1);const next=G.zones[unlocked+1],gate=next&&G.enemies.find(x=>x.id===next.requires);
if(gate&&s.lv>=next.lv&&(fails[gate.id]??0)<3&&(!fails[gate.id]||s.lv>(fails[gate.id+'_lv']||0)))e=gate;
else e=G.enemies.filter(x=>!x.boss&&!x.dungeonOnly&&G.openZone(s,x.zone)&&x.lv<=s.lv+1).sort((a,b)=>b.lv-a.lv)[0];
if(!e)throw Error('no target');let tame=false;if(!s.activePet&&s.lv>=3&&attempts<12){const w=G.enemies.find(x=>x.id==='wolf');if(!s.cards.wolf&&s.gold>=100)G.buy(s,'card:wolf');if(s.cards.wolf){e=w;tame=true;attempts++;}}
if(s.pendingLoot){equipAndBuy(s,profile.path);if(s.pendingLoot){stop='pending loot';break;}}
if(!G.start(s,e.id,tame))throw Error('cannot start '+e.id);
const b=battle(s,r);battles++;total+=b.t;if(!b.won){losses++;fails[e.id]=(fails[e.id]||0)+1;fails[e.id+'_lv']=s.lv;}if(e.boss)bosses.push({id:e.id,lv:s.lv,...b});if(!e.boss&&b.won)times.push(b.t);
if(s.encounterMeta.pending){if(s.encounterMeta.pending.kind==='elite')G.encounterSkip(s);else G.encounterAccept(s);}
}
if(s.lv===goal){train(s,profile.path,profile.spec);equipAndBuy(s,profile.path);stop='level cap';}const copy=G.load(JSON.stringify(s));if(!copy||copy.lv!==s.lv||copy.gold!==s.gold||copy.jp!==s.jp||copy.spec!==s.spec)throw Error('checkpoint save');return {profile,goal,initial,final:snapshot(s),state:s,rngState,marks,bosses,fails,times,spend,battles,losses,combatSeconds:total,idleSeconds:idle,attempts,lastMark,lastLevel,lastChange,normalMedian:median(times),stop,chunk:{startLevel,endLevel:s.lv,battles:battles-startBattles}};}

module.exports={progressionChunk};

if(require.main===module){const fs=require('node:fs'),{candidate}=require('./r122-5b1-matrix.cjs'),core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];const [spec='chaos',variant='C',previous,max='120']=process.argv.slice(2);const checkpoint=previous&&previous!=='-'?JSON.parse(fs.readFileSync(previous,'utf8')):null;console.log(JSON.stringify(progressionChunk(candidate(core,variant),checkpoint,+max,150,spec)));}
