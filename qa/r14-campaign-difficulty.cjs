'use strict';

// Run after npm run build on the lab, or pass --candidate=98c9c78 for the first lab.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {get,loadEngine,GAME,hash}=require('./merge-pwa-fixture.cjs');
const BASE='71346bb39c6140b9abbe9306a372b004616edb9a';
const TIME=1796900000000;
const A=get(BASE);
const opts=Object.fromEntries(process.argv.slice(2).map(x=>{const [key,...v]=x.replace(/^--/,'').split('=');return [key,v.join('=')||true];}));
const C=opts.candidate&&opts.candidate!==true?get(opts.candidate):fs.readFileSync(GAME);
assert(!A.equals(C),'candidate must not be the published build');
const P=loadEngine(A),Q=loadEngine(C);
const bands=[
 {id:'early',lv:16,mob:'mistwolf',boss:'dragon'},
 {id:'middle',lv:40,mob:'frostmage',boss:'frostking',specs:['chaos','guardian','beast']},
 {id:'specialist',lv:80,mob:'glasswitch',boss:'glassking',specs:['pyro','assassin','dragonmaster']},
 {id:'late',lv:120,mob:'abysswitch',boss:'abyssking',specs:['bloodsage','templar','wardenpet']},
 {id:'final',lv:150,mob:'eternalshade',boss:'eternalking',specs:['oracle','ranger','soulbinder']},
];
const paths=['mage','warrior','summoner'];
const sigs={chaos:'calamity',oracle:'renewal',guardian:'bastion',ravager:'frenzy',beast:'huntcall',spirit:'spiritward'};
const pathSkills={mage:['arcane','astral'],warrior:['cleave','onslaught'],summoner:['bond','pack']};
const fmt=v=>Math.round(v*100)/100;
const draw=seed=>{let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);};
const norm=r=>r==='Победа'?'win':r==='Поражение'?'loss':r?'other':'timeout';
const order=['weapon','armor','head','feet','ring','belt'];
const code=(g,s)=>g.load(JSON.stringify(s));

function wear(s,key,plus=0){
 const model=P.gear[key];
 const id=model.fate?P.grantGear(s,key,()=>.2345,true,{lv:s.lv,boss:true}):P.grantGear(s,key);
 assert(id&&P.equip(s,id),key);
 s.items[id].plus=plus;
 return [id,model,s.items[id]];
}
function addPet(s,species,trained=false){
 const id=P.grantPet(s,species);assert(id);
 const pet=s.pets[id],lv=Math.max(1,s.lv-(trained?0:8));
 Object.assign(pet,{lv,stage:lv<=60?1:lv<=115?2:3,plus:trained?5:0});
 return id;
}
function stage(band,path,prepared,stack=null,specOverride=null,geared=false){
 const lv=band.lv,s=P.fresh('R1.4 Campaign','shadow');
 const spec=specOverride??(lv>=50?band.specs[paths.indexOf(path)]:null);
 Object.assign(s,{lv,path,spec,jlv:lv<50?(lv<20?12:34):lv===80?25:50,jp:300000,gold:1000000,potions:stack||geared?5:prepared?3:0});
 // Victory flags open the actual chosen region; accessing a replay uses normal admission.
 s.bosses=P.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
 if(stack){
  for(const [i,slot] of Object.keys(P.slots).entries()){
   const family=stack==='mix'?(i<2?'hunter':i<4?'bastion':null):'packlord';
   const [key]=Object.entries(P.gear).filter(([,g])=>g.slot===slot&&(stack==='fate'||!family?g.fate:g.family===family)).at(-1);
   const [id,g,item]=wear(s,key,20);item.grade=10;
   if(!g.fate){delete item.lines;item.rarity=5;P.Loot32.seedItem(item,g,5150+i);}
   for(const l of item.lines)l.roll=100;
   const stoneKeys=slot==='weapon'?['aimstone_q5','luckstone_q5']:slot==='armor'?['amber_q5','sapphire_q5']:['pawstone_q5'];
   item.stones=stoneKeys.map(k=>P.stoneId(P.stoneTypes[k].family,P.stoneRanks.findLastIndex(r=>r<=g.rank)));
   if(P.awPools[slot])item.awaken={lines:P.awPools[slot].slice(0,3).map(stat=>({stat,value:1,quality:0})),spent:70000,pending:null};
   assert(s.items[id]);
  }
 }else{
  const budget=prepared?lv:lv<=16?lv:lv-12;
  for(const slot of order){
   const stores=Object.entries(P.gear).filter(([id,m])=>m.slot===slot&&m.price>0&&(m.lv||0)<=budget&&!m.family&&!m.fate&&!m.art32&&(!opts['shop-only']||!m.dropOnly)&&(!['weapon'].includes(slot)||!/(staff|blade)$/.test(id)||id.endsWith(path==='mage'?'staff':'blade')));
   const pick=stores.reduce((top,x)=>(x[1].lv||0)>=(top?.[1].lv||0)?x:top,null);
   if(geared){
    const preferred=(slot==='weapon'||slot==='ring')?[{mage:'castSpeed',warrior:'crit',summoner:'petPct'}[path],'leech','atkPct']:['hpPct','regen','evade','guard','mpPct'];
    const models=Object.entries(P.gear).filter(([id,m])=>m.slot===slot&&m.art32&&m.lv<=lv);
    const top=Math.max(...models.map(([,m])=>m.lv));
    const score=m=>preferred.indexOf(m.profile)===-1?preferred.length:preferred.indexOf(m.profile);
    const pickArt=models.filter(([,m])=>m.lv>=top-10).sort((a,b)=>score(a[1])-score(b[1])||b[1].lv-a[1].lv)[0];
    if(pickArt){
     const [,m,a]=wear(s,pickArt[0],lv<30?5:lv<80?10:lv<130?12:15);
     a.rarity=3;a.grade=lv<40?3:5;
     delete a.lines;P.Loot32.seedItem(a,m,6727+order.indexOf(slot));
     const stoneKeys=slot==='weapon'?['aimstone_q3']:slot==='armor'?['amber_q3']:['pawstone_q3'];
     for(const key of stoneKeys){
      const f=P.stoneTypes[key].family;
      const i=P.stoneRanks.findLastIndex((r,i)=>r<=m.rank&&i<=3&&lv>=P.stoneLevels[i]);
      if(i>=0){const stone=P.stoneId(f,i);s[stone]=(s[stone]||0)+1;assert(P.socket(s,pickArt[0],stone),stone);}
     }
     continue;
    }
   }
   if(pick)wear(s,pick[0],prepared?(lv<=16?3:lv<100?5:10):0);
  }
  if(prepared&&lv>=16){
   const types=Object.entries(P.Echo.catalog).filter(([id,m])=>id.startsWith('w')&&m.level<=lv);
   const idx={mage:2,warrior:0,summoner:7}[path],form=types.filter(([id])=>id.endsWith('-'+idx)).at(-1);
   if(form){const id='x'+s.echo.seq++;s.echo.items[id]={model:form[0],effects:[],locked:false,stored:false};assert(P.Echo.equip(s,id),form[0]);}
  }
 }
 if(stack||prepared||path==='summoner'){
  const id=addPet(s,opts['support-pet']||'wolf',Boolean(stack));assert(P.assignPet(s,id,'active'));
  if(opts['support-pet'])s.petMode='manual';
  if(lv>=50&&P.Echo.dualAllowed(s))assert(P.Echo.setSecond(s,addPet(s,'fairy',Boolean(stack))));
 }
 if(stack){
  s.companions=P.Companions.blank();
  for(const k of Object.keys(P.Companions.models))s.companions.bag[k]=2;
  for(const id of Object.keys(s.pets))for(const slot of ['weapon','armor','amulet']){
   const pick=Object.values(P.Companions.models).filter(x=>x.slot===slot).at(id===s.activePet?-1:-2);
   assert(P.Companions.change(s,id,slot,pick.id));
  }
 }
 for(const [k,d] of Object.entries(P.skills))if(P.canLearn(s,k)){
  const cap=P.skillRankCap(s,d),n=stack||geared?cap:prepared?Math.min(cap,d.legend?(lv<100?3:6):4):1;
  while(s.skill[k]<n)assert(P.learn(s,k),k);
 }
 if(prepared&&(!stack||opts['stack-trained'])&&!opts['no-training']){
  for(const [k,d] of Object.entries(P.PM.catalog))if(d.path===s.path||d.spec&&d.spec===s.spec){
   const stop=d.legend?Math.min(P.PM.quote(s,k).cap,stack?100:20):3;
   while(P.PM.quote(s,k).rank<stop&&P.PM.quote(s,k).can)assert(P.PM.train(s,k));
  }
  for(const d of P.Talent.bySpec[s.spec]??[])if(d.tier===0){
   const cap=lv<100?1:3;
   for(let i=0;i<cap&&P.Talent.quote(s,d.id).can;i++)assert(P.Talent.train(s,d.id));
  }
 }
 s.hp=P.maxHp(s);s.mp=P.maxMp(s);
 assert(P.checkpoint(s,TIME));const save=JSON.stringify(s);
 assert(P.load(save),JSON.stringify({band:band.id,path,prepared,stack,spec}));
 return save;
}

function simulate(g,save,id,mode,seed,policy='timed',seconds=180){
 const s=g.load(save);assert(s);
 const enabled=Object.keys(s.skill).filter(k=>s.skill[k]&&g.canLearn(s,k)).reverse();
 if(mode==='elite'){
  s.encounterMeta.pending={kind:'elite',enemy:id};
  assert(g.encounterAccept(s)&&s.fight.elite,id);
 }else assert(g.start(s,id),id);
 const f=s.fight,enemyHp=f.maxHp||f.hp;
 const H=g.maxHp(s),M=g.maxMp(s),stats=g.stats(s),hp=()=>s.hp/H,mp=()=>s.mp/M;
 let spent=0,potions=0,minHp=s.hp,minMp=s.mp,ticks=0,stuns=0;
 const rng=draw(seed),cast=k=>{
  if(!s.fight||!k||!s.skill[k])return false;
  const cost=g.skillMp(s,k);
  if(!g.cast(s,k,rng))return false;
  spent+=cost;if(k==='stun')stuns++;
  return true;
 };
 const signature=s.spec&&(sigs[s.spec]??'sig_'+s.spec);
 const classSkills=s.spec?[3,2,1].map(n=>'legend_'+s.spec+'_'+n).filter(k=>s.skill[k]):[];
 const pureSupport=new Set(['renewal','spiritward','sig_wardenpet','bastion','sig_templar']);
 for(;s.fight&&ticks<seconds*4;ticks++){
  if(s.fight.telegraph>0&&policy==='timed'){
   if(opts['support-pet']&&hp()<.88)g.petCast(s,rng);
   cast('stun');
   if(s.fight?.telegraph>0)cast('ward');
  }
  if((hp()<.32||(opts.forecast||opts.guarded)&&s.fight?.telegraph>0&&hp()<.56)&&s.potions&&g.potion(s))potions++;
  if(!s.fight?.casting){
   if(policy==='stress'){
    for(const k of enabled)if(cast(k))break;
   }else{
    if(hp()<.67){
     if(opts.guarded&&pureSupport.has(signature))cast(signature);
     cast('drain');cast('ward');if(!opts.guarded&&pureSupport.has(signature))cast(signature);
    }
    const guardWindow=opts.guarded&&mode==='boss'&&(s.fight?.telegraph>0||s.fight?.bossNext>0&&s.fight.bossNext<=.85&&!s.fight?.cd.stun);
    if(guardWindow){
     if(hp()<.82&&pureSupport.has(signature))cast(signature);
     const supportSkill=classSkills.find(k=>g.skills[k].legend.some(([op])=>['shield','packward'].includes(op)));
     if(s.fight?.telegraph>0&&!s.fight.shield&&mp()>.14)cast(supportSkill);
    }else{
    if(mode!=='mob'&&(!s.fight?.effects.weak||s.fight.effects.weak<.8)&&mp()>.14&&hp()<.87)cast('curse');
    if(!pureSupport.has(signature)&&mp()>.16&&!(signature==='sig_pyro'&&!s.fight?.identityBurn&&s.skill.legend_pyro_1&&!(s.fight.cd.legend_pyro_1>0)))cast(signature);
    for(const k of classSkills){
     const isSupport=g.skills[k].legend.every(([op])=>!['strike','magic','pet','pair'].includes(op));
     if(s.fight&&mp()>.22&&(isSupport?(hp()<.80||g.skills[k].legend.some(([op])=>op==='mana')&&mp()<.62):true))cast(k);
    }
    for(const k of pathSkills[s.path].slice().reverse())if(mp()>.22)cast(k);
    if(mp()>.34)cast('bolt');
    }
   }
  }
  if(s.fight)g.tick(s,rng,.25);
  minHp=Math.min(minHp,s.hp);minMp=Math.min(minMp,s.mp);
  assert(Number.isFinite(s.hp+s.mp)&&s.hp>=0&&s.mp>=0&&s.hp<=(s.fight?H:g.maxHp(s))+1e-8&&s.mp<=(s.fight?M:g.maxMp(s))+1e-8,'HP/MP bounds '+id+' '+s.spec);
 }
 const r=g.battleReport(s).last??g.battleReport(s).current;
 assert(r&&Number.isFinite(r.total+r.dot+r.hero+r.pet+r.pet2+enemyHp)&&enemyHp>0&&r.dot<=r.total+1&&r.total>=0,'fight meter');
 const result=norm(r.result);
 assert(stats.interval>=.25&&stats.crit<1&&stats.critMult<=2.8,'combat caps '+id+' '+s.spec);
 if(result!=='timeout')assert(g.load(JSON.stringify(s)),'post-fight save');
 return [result,fmt(r.seconds),fmt(s.hp/g.maxHp(s)*100),fmt(minHp/H*100),fmt(minMp/M*100),fmt(r.total/enemyHp*100),fmt(r.dot/Math.max(1,r.total)*100),fmt((r.pet+r.pet2)/Math.max(1,r.total)*100),fmt(r.absorbed/H*100),spent,potions,stuns,fmt(stats.interval),fmt(stats.crit*100),fmt(stats.critMult),enemyHp,H,M];
}

const keys=['outcome','seconds','hpLeftPct','minHpPct','minMpPct','damageOfOpeningEnemyHpPct','dotSharePct','petSharePct','absorbedHeroHpPct','mpSpent','potions','interruptAttempts','attackInterval','critPct','critMultiplier','openingEnemyHp','heroHp','heroMp'];
const seeds=opts.quick?[420]:[420,7727];
const engineList=opts.side==='published'?[P]:opts.side==='candidate'?[Q]:[P,Q];
const saveHash=save=>hash(Buffer.from(save)).slice(0,12);
const rows=[];
const add=(id,save,encounter,mode,seed,policy='timed',cutoff=180)=>rows.push([id,encounter,mode,seed,saveHash(save),...engineList.map(g=>simulate(g,save,encounter,mode,seed,policy,cutoff))]);
if((!opts.stack||opts.stack==='both')&&!opts['geared-only'])for(const band of bands){
 if(opts.band&&opts.band!==band.id)continue;
 for(const path of paths)for(const prep of [false,true]){
  if(opts.prep&&opts.prep!==(prep?'prepared':'unprepared'))continue;
  const save=stage(band,path,prep);
  for(const seed of seeds){
   for(const mode of opts.mode?[opts.mode]:['mob','elite','boss'])add([band.id,path,JSON.parse(save).spec,prep?'prepared':'unprepared'],save,mode==='boss'?band.boss:band.mob,mode,seed,'timed',mode==='boss'?180:100);
  }
 }
}
if(opts.geared||opts['geared-only'])for(const band of bands){
 if(opts.band&&opts.band!==band.id)continue;
 for(const path of paths){
  const save=stage(band,path,true,null,null,true);
  for(const seed of seeds)add([band.id,path,JSON.parse(save).spec,'geared'],save,band.boss,'boss',seed);
 }
}
if(opts.stack){
 for(const path of paths)for(const spec of P.paths[path].specs){
  if(opts.focus&&opts.focus!==spec)continue;
  for(const loadout of ['pack','mix','fate'].includes(opts.stack)?[opts.stack]:opts.quick?['pack']:['pack','mix','fate']){
   const save=stage(bands.at(-1),path,true,loadout,spec);
   add(['stack',path,spec,loadout],save,'eternalking','boss',13,'stress');
   if(!opts.quick&&['oracle','spirit','soulbinder'].includes(spec)&&loadout==='pack'){
    add(['stack-timed',path,spec,loadout],save,'eternalking','boss',13,'timed',opts.long?300:240);
    add(['stack-stress-repeat',path,spec,loadout],save,'eternalking','boss',7727,'stress');
   }
  }
 }
}
const meta={base:BASE,candidate:opts.candidate||'bundle',sha256:[hash(A),hash(C)],engines:opts.side?[opts.side]:['published','candidate'],supportPet:opts['support-pet']||null,strategy:opts.guarded?'pre-heal below 56% on heavy; prepare block/interrupt and prioritize class support':opts.forecast?'pre-heal below 56% on visible heavy telegraph':'heal below 32%',rows:rows.length,resultFields:keys,rowFields:['[band,path,spec,prep/loadout]','encounter','mode','seed','publishedSaveSHA256Prefix','published','candidate'],limits:{tickSeconds:.25,normalAndEliteCutoff:100,bossCutoff:180,timeoutReplayCutoff:opts.long?300:240,rounding:'two decimals; ratios use opening enemy HP, so boss healing can exceed 100%',fixtures:'Same published V9 save bytes verified on loading both engines. Boss flags allow legal rematches; no creature stats edited. Hero loads valid conventional or artifact gear and progression, player controls via APIs. Conventional profile allows drop-only items available to a repeat clear unless --shop-only is set. Synthetic encounters and limited seeds, not campaign timings or 100% runs.'}};
const median=arr=>{const a=arr.slice().sort((x,y)=>x-y),i=Math.floor(a.length/2);return !a.length?null:a.length%2?a[i]:fmt((a[i-1]+a[i])/2);};
const groups={};for(const r of rows)(groups[[r[0][0],r[0][3],r[2]].join('/')]??=[]).push(r.slice(5));
const summaryFields=['runs','wins','losses','timeouts','medianWinSeconds','medianLostOrTimedOutTargetDamagePct','medianMinHpPct','medianMinMpPct','medianDotSharePct','medianPetSharePct'];
const summary=Object.fromEntries(Object.entries(groups).map(([group,rr])=>[group,engineList.map((_,i)=>{
 const xs=rr.map(r=>r[i]),win=xs.filter(x=>x[0]==='win'),fail=xs.filter(x=>x[0]!=='win');
 return [xs.length,win.length,fail.filter(x=>x[0]==='loss').length,fail.filter(x=>x[0]==='timeout').length,median(win.map(r=>r[1])),median(fail.map(r=>r[5])),...([3,4,6,7].map(j=>median(xs.map(r=>r[j]))))];
})]));
const pairedFields=['commonWins','medianCandidateMinusPublishedSeconds','medianCandidateDividedByPublishedWinTime'];
const paired=Object.fromEntries(Object.entries(groups).map(([group,rr])=>{
 const both=rr.filter(r=>r.length===2&&r.every(x=>x[0]==='win'));
 return [group,[both.length,median(both.map(r=>fmt(r[1][1]-r[0][1]))),median(both.map(r=>fmt(r[1][1]/r[0][1]))) ]];
}));
const noteworthy=()=>rows.filter(r=>r[0][0].startsWith('stack-')||r[0][0]==='stack'&&r.slice(5).some(x=>x[0]==='timeout')||r[2]==='boss'&&r[0][3]==='geared');
if(opts.json)console.log(JSON.stringify({meta,rows}));
else if(opts.summary)console.log(JSON.stringify({meta,summaryFields,summary,pairedFields,paired,selectedBossReplays:noteworthy()},null,2));
else{
 for(const [group,rr] of Object.entries(summary))console.log(group,rr.map(([n,w,l,t,winSec,failPct])=>({n,w,l,t,medianWinSeconds:winSec,medianLostOrTimedOutDamagePct:failPct})));
 console.log('PASS',meta.rows,'scenario pairs; compiled engine digests:',meta.sha256.join(' '));
}
