'use strict';
// node dungeons-rollout-core.cjs BASELINE.html CANDIDATE.html [BASE_JOURNAL.mjs CANDIDATE_JOURNAL.mjs]
// No profile IO: all states, progress, wallets and rewards below are disposable fixtures.
const a = require('node:assert/strict'), fs = require('node:fs'), vm = require('node:vm');
const crypto = require('node:crypto'), {pathToFileURL} = require('node:url');
const plain = x => JSON.parse(JSON.stringify(x));
const stamp = 1797850000000;
const seeds = [7,29,43,61,97,181];
const rnd = seed => () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const fixed = () => .27;
const hash = x => crypto.createHash('sha256').update(x).digest('hex');
const ordinary = (k,g) => k!=='twig' && !g.fate && !g.dropOnly;
function load(path){
 const html=fs.readFileSync(path), c=vm.createContext({Date:class extends Date{static now(){return stamp}}});
 const script=html.toString().match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)?.[1];
 a(script,'compiled Game missing: '+path);
 vm.runInContext(script+'\nglobalThis.G=Game;globalThis.setRand=fn=>Math.random=fn;', c);
 const embedded=html.toString().match(/function createJournal\(game,key,storage\)\{[\s\S]*?return \{read,write,candidate,recover,backup,get backupOk\(\)\{return backupOk\}\};\n\}/)?.[0];
 if(embedded)vm.runInContext(embedded+'\nglobalThis.createJournal=createJournal;',c);
 return {path,G:c.G,createJournal:c.createJournal,setRand:c.setRand,sha:hash(html)};
}
function fixture(G,d,lv=d.lv,q='prepared',name='Regional QA',path='warrior'){
 const s=G.fresh(name,path==='mage'?'shadow':path==='summoner'?'wild':'dawn');
 Object.assign(s,{lv,xp:0,path:lv>=10?path:null,spec:lv>=50?({warrior:'guardian',mage:'bloodsage',summoner:'spirit'})[path]:null,
  jlv:lv<10?Math.min(lv,10):Math.min(50,lv+4),gold:200000,jp:30000,potions:q==='prepared'?12:6,
  zone:lv>=G.zones[d.zone].lv?d.zone:Math.max(0,d.zone-1)});
 s.bosses=G.zones.slice(0,d.zone+1).map(z=>z.requires).filter(Boolean);
 if(d.requires){s.clears[d.requires]=1;s.keys[d.requires]=1;}
 for(const slot of Object.keys(G.slots)){
  const pool=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&ordinary(id,g)&&g.lv<=lv&&
   (slot!=='weapon'||!g.form||g.form===(path==='mage'?'staff':'blade')));
  pool.sort(([i,x],[j,y])=>y.lv-x.lv||
    (slot==='weapon'?((j.includes(path==='mage'?'staff':'blade')?1:0)-(i.includes(path==='mage'?'staff':'blade')?1:0)):0)||
    (y.atk||0)-(x.atk||0)||(y.price||0)-(x.price||0));
  if(!pool.length)continue;
  const item=G.grantGear(s,pool[0][0]);
  a(item&&G.equip(s,item),pool[0][0]);
  Object.assign(s.items[item],{plus:q==='prepared'?(lv<16?4:6):(lv<16?1:3),grade:q==='prepared'?(lv<16?1:3):1,rarity:q==='prepared'?2:0});
 }
 const pet=q==='prepared'?(lv>=100?'seraph':lv>=40?'iceowl':lv>=15?'fairy':'wolf'):'wolf';
 const p=G.grantPet(s,pet);a(p&&G.assignPet(s,p,'active'));
 const petLevel=Math.max(1,lv-(q==='prepared'?1:4));
 Object.assign(s.pets[p],{lv:petLevel,stage:petLevel>=100?3:petLevel>=50?2:1,plus:q==='prepared'?(lv<16?1:3):0});
 for(const k of Object.keys(G.skills))if(G.canLearn(s,k)){
  const n=Math.min(G.skillRankCap(s,G.skills[k]),q==='prepared'?5:3);
  while(s.skill[k]<n)a(G.learn(s,k),k);
 }
 if(q==='prepared')for(const [k,d] of Object.entries(G.PM.catalog))if(d.path===s.path)
  while(G.PM.quote(s,k).can&&G.PM.quote(s,k).rank<3)a(G.PM.train(s,k));
 s.hp=G.maxHp(s); s.mp=G.maxMp(s);
 return s;
}
function journal(E){return E.createJournal(E.G,'qa-dungeons',()=>{throw Error('journal read must not touch disk')});}
function loaded(E,s,label='roundtrip'){const x=journal(E).read(JSON.stringify(s));a(x,label);return x;}
function enemy(G,id){const e=G.enemies.find(e=>e.id===id);a(e,id);return e;}
function last(G,s){return G.rewardReport(s)?.last;}
function rewards(s,id){return s.rewardMeta.history.flatMap(h=>h.items).filter(k=>k.type==='gear'&&k.roots?.dungeon===id);}
function fateItems(G,s,report){return (report?.items??s.rewardMeta.history.flatMap(h=>h.items))
 .filter(x=>x.type==='gear'&&G.gear[x.id]?.fate).map(x=>x.id);}
function finish(E,s){
 const G=E.G,prev=s.kills;
 Object.assign(s.fight,{hp:1,heroNext:.25,enemyNext:250,petCd:250,petNext:250,bossNext:250});
 G.tick(s,fixed,.25);
 a(!s.fight&&s.kills===prev+1,'real victory tick');
 return plain(last(G,s));
}
function pickSeed(G,id,boss,s,wanted){
 for(let n=100;n<100000;n++)if((G.fateSelect(s,'dungeon',boss.lv,id,n+G.dungeons[id].rooms.length,s.lv,1)?.id??null)===wanted){s.kills=n;return n;}
 throw Error('cannot find deterministic FATE witness: '+[id,wanted]);
}
function finishRun(E,s,id,opts={}){
 const G=E.G,d=G.dungeons[id],rooms=[];
 while(s.run){
  const i=s.run.room,final=i===d.rooms.length-1;
  if(!s.fight)a(G.nextRoom(s),id+' start room '+i);
  if(final&&opts.policy){
   a.equal(G.Roots.modifier(s),null,id+' final cannot get guard-only modifier');
   const boss=enemy(G,d.rooms.at(-1)),stats=G.Roots.roomStats(s,boss);
   a.equal(s.fight.hp,boss.hp,id+' final original HP');
   a.equal(stats.atk,boss.atk,id+' final original attack');
  }
  rooms.push(finish(E,s));
  if(!final)a.equal(rewards(s,id).length,0,id+' no premature selected reward');
 }
 return rooms;
}
function unchangedScenario(A,B,fn,tag){
 A.setRand(fixed);B.setRand(fixed);
 const r1=fn(A),r2=fn(B);
 a.deepEqual(plain(r2),plain(r1),tag);
 return tag;
}
function parity(A,B,all,newIds){
 const g=A.G,h=B.G;
 for(const k of ['dungeons','enemies','zones','FateCatalog','FateChances','gear','quests'])a.deepEqual(plain(h[k]),plain(g[k]),'unchanged authored data '+k);
 const nonContracts=all.filter(id=>!h.Roots.supports(id));
 const outside=[];
 for(const d of Object.values(g.dungeons)){
  const n=g.enemies.filter(e=>e.zone===d.zone&&!e.boss&&!e.dungeonOnly).at(-1);
  if(!n||outside.includes('field:'+n.id))continue;
  outside.push(unchangedScenario(A,B,E=>{
   const G=E.G,s=fixture(G,d,Math.max(d.lv,n.lv));
   a(G.start(s,n.id));a(!G.Roots.modifier(s));
   G.tick(s,rnd(31),2);
   if(s.fight)finish(E,s);
   return {s,report:last(G,s)};
  },'field:'+n.id));
 }
 for(const id of nonContracts){
  const d=g.dungeons[id];
  outside.push(unchangedScenario(A,B,E=>{
   const G=E.G,s=fixture(G,d);
   a(!G.Roots.select(s,'slot','ring',id));
   if(d.requires){
    const noKey=plain(s);noKey.keys[d.requires]=0;a(!G.enterDungeon(noKey,id));
    const noClear=plain(s);delete noClear.clears[d.requires];a(!G.enterDungeon(noClear,id));
   }
   a(G.enterDungeon(s,id));
   if(d.requires)a.equal(s.keys[d.requires],0);
   a(G.nextRoom(s));a(!G.Roots.modifier(s));
   const r=finishRun(E,loaded(E,s,'unmodified active '+id),id);
   return {r,clear:s.clears[id]};
  },'unmodified dungeon:'+id));
 }
 for(const id of all.filter(id=>g.Roots.supports(id))){
  const d=g.dungeons[id];
  outside.push(unchangedScenario(A,B,E=>{
   const G=E.G,s=fixture(G,d,Math.max(10,d.lv));
   a(G.Roots.select(s,'slot','ring',id)&&G.enterDungeon(s,id));
   if(id==='roots'){a(!G.Roots.select(s,'tier',2));}
   return finishRun(E,s,id,{policy:true});
  },'existing pilot:'+id));
 }
 return outside;
}
function newCases(A,B,id){
 const G=B.G,O=A.G,d=G.dungeons[id],z=G.zones[d.zone],boss=enemy(G,d.rooms.at(-1)),D=G.Roots;
 A.setRand(fixed);B.setRand(fixed);
 a(!O.Roots.supports(id)&&D.supports(id)&&!d.requires,'only skip-free normal dungeons in this rollout');
 const pools={};
 for(const slot of D.slots){
  const get=D.models(1,slot,id),levels=D.levels(1,slot,id);
  a(get.length&&levels.length,id+':'+slot+' empty pool');
  a.equal(new Set(get).size,get.length);
  for(const k of get)a(G.gear[k]?.slot===slot&&ordinary(k,G.gear[k]),id+' ineligible '+k);
  a.deepEqual(plain(levels),[...new Set(get.map(k=>G.gear[k].lv))].sort((a,b)=>a-b));
  a(levels.at(-1)<=boss.lv,id+' reward unexpectedly above boss');
  pools[slot]=plain(levels);
 }
 const gate=fixture(G,d,d.entryLv);
 a(G.dungeonOpen(gate,id)&&!G.dungeonOpen({...gate,lv:d.entryLv-1},id),id+' level gate');
 if(z.requires)a(!G.dungeonOpen({...gate,bosses:gate.bosses.filter(k=>k!==z.requires)},id),id+' previous field boss still required');
 a(!D.select(gate,'slot','invalid',id)&&!D.select({...gate,offlineTarget:'wolf'},'slot','ring',id));
 a(!G.enterDungeon({...gate,offlineTarget:'wolf'},id)&&!G.enterDungeon({...gate,pendingLoot:{model:'robe'}},id));
 a(G.Roots.select(gate,'slot','belt',id));
 const stored=loaded(B,gate,id+' plan reload');a.equal(G.Roots.plan(stored,id).slot,'belt');
 a(G.enterDungeon(stored,id));a.equal(D.contract(stored.run).slot,'belt');
 if(d.entryLv<z.lv){a.equal(stored.run.entryLevel,d.entryLv);a.notEqual(stored.zone,d.zone);}
 else a.equal(stored.zone,d.zone);
 const roomMedley=[];let current=stored;
 for(let i=0;i<d.rooms.length;i++){
  a(!D.select(current,'slot','weapon',id),id+' battle contract slot is mutable');
  const r=loaded(B,current,id+' room-level reload '+i);
  a.equal(D.contract(r.run).slot,'belt');
  a(G.nextRoom(r));roomMedley.push(D.modifier(r));
  G.tick(r,rnd(735),.5);
  a(r.fight,id+' no active fight after half second');
  const x=loaded(B,r,id+' in-fight reload room '+i);
  a.deepEqual(plain(x.fight),plain(r.fight),id+' loaded fight modified');
  if(i===0){
   const bad=plain(r);bad.run.dungeonPlan.slot='cheat';
   a.equal(journal(B).read(JSON.stringify(bad)),null,id+' accepts malformed active plan');
   if(roomMedley.at(-1)!==null){const bad2=plain(r);bad2.fight.id=d.rooms.at(-1);a.equal(journal(B).read(JSON.stringify(bad2)),null);}
   const leave=loaded(B,r);a(G.retreat(leave));
   a.equal(G.Roots.plan(loaded(B,leave),id).slot,'belt');
   a.equal(rewards(leave,id).length,0,id+' grants for flee');
   a.equal(leave.keys[d.key],gate.keys[d.key],id+' key granted for flee');
  }
  finish(B,x);current=x;
 }
 a.equal(current.clears[id],1);
 a.equal(rewards(current,id).length,1,id+' selected award exactly once');
 a.equal(rewards(loaded(B,current),id).length,1);
 a(!G.nextRoom(current)&&!D.claim(current));
 if(d.key)a.equal(current.keys[d.key],gate.keys[d.key]+1,id+' original key');
 a.equal(roomMedley.at(-1),null);
 // Save made in the prior release during actual entry/combat and after the first room.
 const old=fixture(O,d,d.entryLv,'prepared','Legacy instance');a(O.enterDungeon(old,id)&&O.nextRoom(old));
 O.tick(old,rnd(449),.75);
 const before=loaded(A,old), migrated=loaded(B,old,id+' old active save');
 a(!D.active(migrated));a.deepEqual(plain(migrated),plain(before),id+' migration mutated old run');
 const legacyFirst=finish(A,before),candidateFirst=finish(B,migrated);
 a.deepEqual(candidateFirst,legacyFirst,id+' old guard rewards drifted');
 const savedAfter=loaded(B,before,id+' old between-room save');
 a(!D.active(savedAfter));
 a.deepEqual(finishRun(B,savedAfter,id),finishRun(A,before,id),id+' old boss/reward path drifted');
 a.equal(rewards(savedAfter,id).length,0);
 a.deepEqual(plain(savedAfter.keys),plain(before.keys),id+' old key reward lost');
 // Complete real victory against deterministic boss-kill witness for every old FATE model.
 const expected=plain(O.fateCandidates(O.FateCatalog,'dungeon',boss.lv,'hero')).map(f=>f.id);
 if(expected.length)a(D.keepsRare(id),id+' existing FATE disabled');
 const fates={};
 for(const want of [null,...expected]){
  const old=fixture(O,d),fresh=fixture(G,d),slot=want&&G.gear[want].slot==='ring'?'feet':'ring';
  fresh.kills=pickSeed(O,id,boss,old,want);
  a(O.enterDungeon(old,id));a(D.select(fresh,'slot',slot,id)&&G.enterDungeon(fresh,id));
  const baseline=finishRun(A,old,id).at(-1),candidate=finishRun(B,fresh,id,{policy:true}).at(-1);
  const own=rewards(fresh,id);a.equal(own.length,1);a.equal(own[0].roots.slot,slot);
  a(D.models(1,slot,id).includes(own[0].id),id+' actual loot outside advertised slot pool');
  a.deepEqual(fateItems(G,fresh,candidate),fateItems(O,old,baseline),id+' FATE winner diverged');
  a.deepEqual(fateItems(O,old,baseline),want?[want]:[],id+' baseline witness mismatch');
  a.deepEqual(candidate.values,baseline.values,id+' bonus gold/JP/XP/currency changed');
  a.deepEqual(candidate.items.filter(x=>x.type!=='gear'),baseline.items.filter(x=>x.type!=='gear'),id+' non-gear payout drifted');
  fates[want??'none']=fresh.kills;
 }
 let full=fixture(G,d),model=expected[0],slot=model&&G.gear[model].slot==='ring'?'feet':'ring';
 if(model)pickSeed(O,id,boss,full,model);
 D.select(full,'slot',slot,id);a(G.enterDungeon(full,id));
 while(full.owned.length<G.ITEM_LIMIT)a(G.grantGear(full,'robe')); // after entry, before any fight
 const fullReward=finishRun(B,full,id).at(-1);
 a.equal(fullReward.items.find(x=>x.roots?.dungeon===id)?.status,'pending');
 a(full.rootsPrize?.dungeon===id);a.equal(full.pendingLoot?.model,model);
 full=loaded(B,full,id+' two reserves survive journal');
 const planned=full.rootsPrize.model;
 a(!D.claim(full)&&!G.enterDungeon(full,id));
 const sell=()=>a(G.sellGear(full,full.owned.find(k=>G.gearModel(k)==='robe')));
 sell();a.equal(G.gearModel(D.claim(full)),planned);a(!D.claim(full));
 a.equal(rewards(loaded(B,full),id)[0].status,'kept');
 if(model){
  a.equal(full.pendingLoot.model,model);sell();
  a.equal(G.gearModel(G.claimPendingLoot(full)),model);a(!G.claimPendingLoot(full));
 }
 a.equal(loaded(B,full).clears[id],1);
 return {id,entry:d.entryLv,boss:[boss.id,boss.lv,boss.hp,boss.atk],key:d.key??null,pools,modifiers:roomMedley,fates,legacy:true,fullBag:true};
}
function liveFight(G,s,r,budget){
 const f=s.fight,start=s.kills,learned=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k));
 const find=(names,k)=>names.includes(k);
 const heal=k=>find(['renewal','spiritward','sig_wardenpet','sig_bloodsage','drain'],k)||G.skills[k].effect==='heal';
 const shield=k=>find(['ward','bastion','sig_templar'],k)||G.skills[k].effect==='shield';
 const control=k=>k==='stun'||G.skills[k].effect==='control';
 const utility=k=>find(['curse','bond','sig_soulbinder'],k)||G.skills[k].effect==='bond';
 const hit=k=>!heal(k)&&!shield(k)&&!control(k)&&!utility(k);
 const skills=fn=>learned.filter(fn).sort((a,b)=>(G.skills[b].power||0)-(G.skills[a].power||0)||G.skills[b].cd-G.skills[a].cd).some(k=>G.cast(s,k,r));
 let t=0,used=0,alerts=0,attempt=0,min=1;
 while(s.fight&&t<budget){
  const p=s.hp/G.maxHp(s);min=Math.min(p,min);
  if(p<.46&&G.potion(s))used++;
  if(t%.5===0){
   if(s.fight.telegraph||s.fight.dungeonRecovery?.phase==='casting'){
    alerts++;
    if(s.fight.telegraph){if(skills(control)||skills(shield))attempt++;}
    else if(skills(hit))attempt++;
   } else if(!(p<.65&&skills(heal))&&!(p<.83&&!s.fight.shield&&skills(shield))&&
      !(p<.9&&!s.fight.effects.weak&&G.cast(s,'curse',r))&&!(s.activePet&&!s.fight.effects.bond&&G.cast(s,'bond',r)))skills(hit);
  }
  G.tick(s,r,.25);
  t+=.25;
 }
 return {win:s.kills>start,seconds:t,potions:used,alerts,attempt,minHp:min,left:f.hp/(f.maxHp||enemy(G,f.id).hp),timeout:!!s.fight};
}
function matchingHunt(G,d,start){
 const choices=G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.zone===d.zone&&G.openZone(start,e.zone)&&e.lv<=start.lv+1);
 if(choices.length)return choices.at(-1);
 return G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.zone===start.zone&&G.openZone(start,e.zone)&&e.lv<=start.lv+1).at(-1);
}
function series(E,id,lv,q,path,seed,mode,cap=300,levels=[]){
 const G=E.G,d=G.dungeons[id],s=fixture(G,d,lv,q,'Live QA '+seed,path),r=rnd(seed),loot=[],fights=[];
 E.setRand(r);
 let seconds=0,recovery=0;
 const before={gold:s.gold,jp:s.jp,crystals:s.crystals,xp:s.rewardMeta.values.xp};
 const field=mode==='hunt'?matchingHunt(G,d,s):null;if(mode==='hunt')a(field,id+' matching hunt');
 if(mode==='dungeon'){
  if(G.Roots.supports(id))a(G.Roots.select(s,'slot','ring',id));
  a(G.enterDungeon(s,id));
 }
 while(seconds<cap&&(field||s.run)){
  if(s.pendingLoot||s.echo.reserve)break;
  if(!(field?G.start(s,field.id):G.nextRoom(s)))break;
  const b=liveFight(G,s,r,Math.min(cap-seconds,180));seconds+=b.seconds;fights.push(b);
  if(!b.win)break;
  loot.push(...(last(G,s)?.items??[]));
  if(field)while(seconds<cap&&(s.hp<G.maxHp(s)*.8||s.mp<G.maxMp(s)*.55)&&!s.fight){G.tick(s,r,.25);seconds+=.25;recovery+=.25;}
 }
 const comparable=loot.filter(x=>x.type==='gear'&&x.status==='kept'&&G.gear[x.id]?.slot==='ring'&&ordinary(x.id,G.gear[x.id])&&levels.includes(G.gear[x.id].lv));
 return {seconds,recovery,fights:fights.length,wins:fights.filter(r=>r.win).length,boss:mode==='dungeon'?!!s.clears[id]:null,
  target:loot.filter(x=>x.roots?.dungeon===id).length,comparable:comparable.length,lastFight:fights.at(-1)??null,
  potions:fights.reduce((n,x)=>n+x.potions,0),xp:s.rewardMeta.values.xp-before.xp,gold:s.gold-before.gold,jp:s.jp-before.jp,crystals:s.crystals-before.crystals,
  enemy:field?.id??null};
}
const med=xs=>{if(!xs.length)return null;xs=[...xs].sort((a,b)=>a-b);return (xs[Math.floor((xs.length-1)/2)]+xs[Math.ceil((xs.length-1)/2)])/2;};
function combat(A,B,ids){
 if(process.env.SKIP_LIVE)return [];
 const representative=[...new Set([ids[0],ids[Math.floor(ids.length/2)],ids.at(-1)])];
 const output=[];
 for(const id of representative)for(const prep of ['entry','prepared']){
  const d=B.G.dungeons[id],lv=prep==='entry'?d.entryLv:d.lv,levels=plain(B.G.Roots.levels(1,'ring',id));
  const rows=[];
  for(const path of ['warrior','mage','summoner'])for(const seed of seeds){
   const old=series(A,id,lv,prep,path,seed,'dungeon',300,levels);
   const New=series(B,id,lv,prep,path,seed,'dungeon',300,levels);
   const hunt=series(B,id,lv,prep,path,seed,'hunt',Math.max(New.seconds,.25),levels);
   a.equal(New.target,New.boss?1:0,'live fight premature/duplicate reward');
   rows.push({path,seed,old,New,hunt});
  }
  const compact=r=>({count:r.length,seconds:med(r.map(x=>x.seconds)),xp:med(r.map(x=>x.xp)),gold:med(r.map(x=>x.gold)),jp:med(r.map(x=>x.jp)),crystals:med(r.map(x=>x.crystals)),potions:med(r.map(x=>x.potions)),ring:r.filter(x=>x.comparable).length});
  const finished=rows.filter(x=>x.New.boss);
  output.push({id,prep,lv,levels,clear:{old:rows.filter(x=>x.old.boss).length,new:finished.length,total:rows.length},
   byPath:Object.fromEntries(['warrior','mage','summoner'].map(path=>[path,rows.filter(x=>x.path===path&&x.New.boss).length])),
   landed:compact(finished.map(x=>x.New)),equalTimeHunt:compact(finished.map(x=>x.hunt)),
   allAttempts:compact(rows.map(x=>x.New)),allHunt:compact(rows.map(x=>x.hunt)),
   huntEnemy:rows[0].hunt.enemy,rows});
 }
 return output;
}
(async()=>{
 const A=load(process.argv[2]),B=load(process.argv[3]);
 for(const [n,E] of [A,B].entries()){
  if(process.argv[4+n])E.createJournal=(await import(pathToFileURL(fs.realpathSync(process.argv[4+n])))).createJournal;
  a(E.createJournal,'could not load embedded storage journal or supplied MJS in '+E.path);
 }
 const all=Object.keys(A.G.dungeons),expected=process.env.QA_EXPECTED_IDS?.split(',');
 const ids=all.filter(id=>B.G.Roots.supports(id)&&!A.G.Roots.supports(id));
 a(ids.length,'no rollout IDs detected');
 if(expected)a.deepEqual(ids,expected,'wrong scope of rollout');
 const outside=parity(A,B,all,ids);
 const cases=ids.map(id=>newCases(A,B,id));
 const live=combat(A,B,ids);
 console.log(JSON.stringify({pass:true,base:A.sha,candidate:B.sha,outside,ids,cases,live,
  limits:'All profiles synthetic. Deterministic rewards/migration lower enemy HP before a real victory tick; seeded combat matrix never does. No real-time pacing, physical-device, or all-spec balance claims.'},null,2));
})().catch(err=>{console.error(err);process.exitCode=1;});
