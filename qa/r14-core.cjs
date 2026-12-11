'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { loadEngine, fixture, T, GAME } = require('./merge-pwa-fixture.cjs');
const BASE = '3934a2a1b758a8f8262398d84d1d34719ad2fb11';
const A = loadEngine(execFileSync('git',['show',BASE+':'+GAME]));
const G = loadEngine(fs.readFileSync(GAME));
const E = G.Echo;
const plain = a => JSON.parse(JSON.stringify(a));
const normalized = s => { const a=plain(s);delete a.echo;return a; };
const profiles = Object.entries(A.paths).flatMap(([path,p])=>p.specs.map(spec=>[path,spec]));
const races = Object.keys(A.races);
function seed(value){let x=value>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function rich(offset=0){return fixture(G,'summoner','beast',races[offset%races.length],offset);}
function add(s,model,effects=[]){const id='x'+s.echo.seq++;s.echo.items[id]={model,effects,locked:false,stored:false};return id;}
function enemyNear(G,lv,kind){return G.enemies.filter(e=>kind==='dungeon'?e.dungeonOnly&&!e.boss:kind==='boss'?e.boss&&!e.dungeonOnly:!e.boss&&!e.dungeonOnly).sort((a,b)=>Math.abs(a.lv-lv)-Math.abs(b.lv-lv)||a.lv-b.lv)[0];}
function hero(Game,lv,kind,race,stage='legacy'){
  const s=Game.fresh('QA R14',race);
  s.lv=lv;s.bosses=Game.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
  if(lv>=10){s.path=kind[0];s.jlv=lv>=50?50:Math.min(35,lv+4);}
  if(lv>=50)s.spec=kind[1];
  for(const k of Object.keys(Game.skills))if(Game.canLearn(s,k))s.skill[k]=lv>=80?4:lv>=35?3:lv>=10?2:1;
  for(const slot of ['weapon','armor','head','feet','ring','belt']){
    const model=Object.keys(Game.gear).filter(k=>{const x=Game.gear[k];return x.slot===slot&&x.lv<=lv&&!x.dropOnly;}).sort((a,b)=>Game.gear[b].lv-Game.gear[a].lv)[0];
    if(model){const id=Game.grantGear(s,model);Game.equip(s,id);s.items[id].plus=Math.min(8,Math.floor(lv/15));}
  }
  s.gold=25000;s.potions=12;
  if(lv>=12){const pet=Game.grantPet(s,'wolf');s.pets[pet].lv=lv;s.pets[pet].stage=lv>115?3:lv>60?2:1;Game.assignPet(s,pet,'active');}
  if(Game.Echo&&stage!=='legacy'&&lv>=8){
    const tier=stage==='major'?E.unlock.findLastIndex(n=>lv>=n):stage==='rare'&&lv>=35?2:0;
    const rng=seed(3), relic=E.createItem(s,'relic',tier,rng),wing=E.createItem(s,'wing',tier,rng);
    E.put(s,relic,'hunt');E.put(s,wing,'chest');E.equip(s,'x1');E.equip(s,'x2');
    if(stage==='major'&&lv>=50&&s.activePet){E.changeQuality(s,s.activePet,3);if(E.dualAllowed(s)){
      const p=Game.grantPet(s,'skel');s.pets[p].lv=lv;s.pets[p].stage=s.pets[s.activePet].stage;
      E.changeQuality(s,p,3);E.setSecond(s,p);
    }}
  }
  s.hp=Game.maxHp(s);s.mp=Game.maxMp(s);return s;
}
function combat(Game,s,e,rng,mode='normal',limit=130,automated=true){
  const previous={kills:s.kills,gold:s.gold,jp:s.jp};
  if(mode==='dungeon'){
    const [id,d]=Object.entries(Game.dungeons).find(([,x])=>x.rooms.includes(e.id));s.zone=d.zone;s.run={id,room:d.rooms.indexOf(e.id)};assert(Game.nextRoom(s));
  }else if(mode==='elite') {s.encounterMeta.pending={kind:'elite',enemy:e.id};assert(Game.encounterAccept(s));}
  else assert(Game.start(s,e.id));
  if(automated){s.combatAuto.enabled=true;s.combatAuto.skills=Object.keys(Game.skills).filter(k=>s.skill[k]&&Game.canLearn(s,k));}
  let time=0;
  while(s.fight&&time<limit){if(automated&&s.hp<Game.maxHp(s)*.4)Game.potion(s);Game.tick(s,rng,.5);time+=.5;}
  return {win:s.kills>previous.kills,seconds:time,gold:s.gold-previous.gold,jp:s.jp-previous.jp,hp:s.hp,mp:s.mp,failed:!s.fight&&s.kills===previous.kills};
}
function checks(){
  const rows=[];const test=(name,fn)=>{const detail=fn();rows.push({name,status:'pass',detail});console.log('PASS '+name);};
  test('catalog and weighted tables',()=>{
    assert.equal(Object.values(E.catalog).filter(m=>m.slot==='wing').length,48);
    assert.equal(Object.values(E.catalog).filter(m=>m.slot==='relic').length,60);
    assert.equal(Object.keys(E.effects).length,80);assert.equal(Object.keys(E.talents).length,40);
    for(const weights of [...Object.values(E.chest).map(c=>c.weights),...Object.values(E.relicWeights)])assert(Math.abs(weights.reduce((a,b)=>a+b,0)-100)<1e-8);
    const rng=seed(9),s=rich();
    for(let i=0;i<60;i++)for(let q=0;q<6;q++){const x=E.createItem(s,'relic',q,rng);assert.equal(new Set(x.effects.map(k=>E.effects[k].group)).size,x.effects.length);assert.equal(x.effects[0],E.catalog[x.model].fixed);}
    return {relics:60,wings:48,relicEffectFamilies:new Set(Object.values(E.effects).map(e=>e.group)).size,relicEffectVariants:80,petTalentFamilies:new Set(Object.values(E.talents).map(e=>e.group)).size,petTalentVariants:40};
  });
  test('legacy and repeated save migration',()=>{
    let n=0;
    for(const [path,spec] of profiles)for(const race of races){
      const a=A.load(JSON.stringify(fixture(A,path,spec,race,n++)));
      const b=G.load(JSON.stringify(a));assert(b);assert.deepEqual(normalized(b),plain(a));
      assert.deepEqual(plain(G.load(JSON.stringify(b))),plain(b));
    }
    let oldCount=0;
    for(let version=1;version<=8;version++){
      const old=A.fresh('старый профиль');old.version=version;
      const a=A.load(JSON.stringify(old)),b=G.load(JSON.stringify(old));
      assert(a&&b,`V${version}`);assert.deepEqual(normalized(b),plain(a));oldCount++;
    }
    return {rich:n,versions:oldCount+1};
  });
  test('existing combat formulas for a build without Echoes',()=>{
    let n=0;
    for(const c of profiles)for(const race of races){
      const legacy=hero(A,50,c,race),candidate=hero(G,50,c,race),e=enemyNear(G,50,'normal');
      assert.deepEqual(combat(A,legacy,e,seed(7)),combat(G,candidate,e,seed(7)));n++;
    }
    return {pairs:n,exclusions:'legacy RNG, rewards and battle exact for these fixtures; rare additions tracked separately'};
  });
  test('equipment and reserve transaction',()=>{
    const s=rich(),gear=JSON.stringify(s.items),id=add(s,'r2-0',[E.catalog['r2-0'].fixed,'mana0']);
    const wing=add(s,'w5-0');assert(E.equip(s,id));assert(E.equip(s,wing));assert.equal(JSON.stringify(s.items),gear);
    assert.equal(E.disposeQuote(s,id),null);assert(E.equip(s,id));assert(E.lock(s,id));assert.equal(E.disposeQuote(s,id),null);
    assert(E.store(s,id));assert.equal(E.count(s.echo,true),1);assert(E.store(s,id));
    while(E.count(s.echo,false)<E.limit)add(s,'w0-0');
    const prize=E.createItem(s,'relic',4,seed(9));assert(E.put(s,prize,'hunt'));assert.equal(s.echo.reserve.model,prize.model);assert(!G.start(s,'rat'));
    assert(!E.put(s,prize,'hunt'));assert(E.store(s,'x3'));assert(E.claim(s));assert(G.load(JSON.stringify(s)));
    return {inventoryLimit:E.limit,retainsReserve:true};
  });
  test('chest batches, protected duplicates, dust and reloading',()=>{
    const s=rich();s.echo.chests.ancient=5;
    assert.equal(E.open(s,'ancient',6),null);assert.equal(s.echo.chests.ancient,5);
    assert.equal(E.open(s,'ancient',5).length,5);const bytes=JSON.stringify(s),a=G.load(bytes);assert(a);
    assert.equal(E.open(a,'ancient',1),null);assert.deepEqual(plain(a),plain(s));
    const w=add(s,'w0-0');add(s,'w0-0');assert(E.lock(s,w));assert(!E.dispose(s,w));assert(E.lock(s,w));assert(E.dispose(s,w));
    s.echo.dust=24;assert(E.recycle(s));assert.equal(s.echo.chests.magic,1);assert.equal(s.echo.dust,0);
    return {batch:5,repeatDenied:true,protectedDuplicate:true};
  });
  test('chest guarantees advance once per committed opening',()=>{
    const s=rich();
    for(const [id,c] of Object.entries(E.chest)){
      s.echo.chests[id]=1;s.echo.pity[id]=c.pity-1;
      const [model]=E.open(s,id,1);assert(E.catalog[model].tier>=c.minimum);
      assert.equal(s.echo.pity[id],0);assert.equal(E.open(G.load(JSON.stringify(s)),id,1),null);
    }
    return Object.fromEntries(Object.entries(E.chest).map(([k,c])=>[k,c.pity]));
  });
  test('localized skill projections across all specialization and race combinations',()=>{
    let rows=0;
    for(const [path,spec] of profiles)for(const race of races){
      const s=fixture(G,path,spec,race,0);
      for(const k of Object.keys(G.skills))if(G.canLearn(s,k)){
        const def=G.racialSkill(s,k);assert(def.name&&def.cd>=0);
        for(const rank of [1,3,5]){
          const q=G.skillPreview(s,k,rank,0);assert(q&&Array.isArray(q.rows));
          for(const row of q.rows)assert(row.label&&(row.value===null||Number.isFinite(row.value)));
          rows++;
        }
      }
    }
    return {specializations:profiles.length,races:races.length,projections:rows};
  });
  test('quality, second pet and special cooldown remain separate',()=>{
    const s=rich(),p=Object.keys(s.pets).find(id=>G.petRole(s,id)==='reserve');
    assert(E.setSecond(s,p));assert.equal(E.secondaryPet(s),p);assert.equal(G.petRole(s,p),'reserve');
    E.changeQuality(s,s.activePet,3);E.changeQuality(s,p,3);
    assert.equal(E.petQuality(s,p).talents.length,3);assert.equal(E.petQuality(s,s.activePet).talents.length,3);
    const e=G.enemies.find(e=>e.id==='eternalking');assert(G.start(s,e.id));
    assert(E.support(s,p,seed(4)));assert(!E.support(s,p,seed(4)));assert(E.special(s,p,seed(5)));assert(!E.special(s,p,seed(5)));assert(E.special(s,s.activePet,seed(5)));
    G.tick(s,seed(6),3);assert((s.fight?.echoDamage?.[p]||0)>0||s.kills);
    assert(G.load(JSON.stringify(s)));assert(G.retreat(s)||!s.fight);
    assert(G.assignPet(s,p,'active'));assert.equal(s.echo.second,null);
    return {talentsPerPerfect:3,secondRole:true};
  });
  test('legacy trade and card refund protect marked cards',()=>{
    const s=rich();s.cards.wolf=1;s.echo.cards.wolf=[0,0,1];s.zone=0;s.mirror=1;
    assert.equal(G.goodsCount(s,'card:wolf'),0);
    assert(G.start(s,'wolf',true,true));assert.equal(s.echo.cards.wolf[2],0);
    const rpt=G.load(JSON.stringify(s));assert(rpt);
    let i=0;while(s.fight&&i++<1000)G.tick(s,()=>.999,.25);
    assert(!s.fight);assert.equal(s.cards.wolf,1);assert.equal(s.echo.cards.wolf[2],1);
    assert(!G.marketPost(s,'card:wolf'));assert(!G.warehouseMove(s,'card:wolf',1));
    return {oneRank3Refund:true};
  });
  test('fatal protection persists and cannot trigger twice',()=>{
    const s=rich();const id=add(s,'r5-9',[E.catalog['r5-9'].fixed,'ward0','mana0','kill0']);assert(E.equip(s,id));
    s.hp=10;s.echo.time=2;assert.equal(E.fatal(s,500),0);assert.equal(s.echo.fatalAt,602);assert.equal(E.fatal(s,500),500);
    const after=G.load(JSON.stringify(s));assert(after);assert.equal(E.fatal(after,500),500);
    after.echo.time=602;assert.equal(E.fatal(after,500),0);
    return {persistentCombatSeconds:600};
  });
  test('all six encounters can be accepted without disturbing another encounter',()=>{
    const s=rich(),enemy=enemyNear(G,143,'normal');
    for(const id of Object.keys(E.meetings)){
      s.encounterMeta.pending={kind:id,enemy:enemy.id};assert(G.encounterAccept(s));assert.equal(s.fight.echoMeeting,id);assert(!G.encounterAccept(s));assert(G.retreat(s));
    }
    return {encounters:6};
  });
  test('offline rewards, report and checkpoint consumption',()=>{
    const s=hero(G,90,['warrior','guardian'],'dawn','major'),e=enemyNear(G,90,'normal');s.hp=G.maxHp(s);s.potions=100;
    s.echo.rng=1;s.farm.stopHp=10;s.farm.skills=['cleave'];assert(G.startOfflineHunt(s,e.id).ok);G.checkpoint(s,T);
    const report=G.settleOffline(s,T+7200000,seed(5));assert(report.kills>10);const trail=plain(report.echo);
    assert(Object.values(trail).reduce((a,b)=>a+b,0)>0);assert.equal(G.settleOffline(s,T+7200000,seed(5)),null);
    assert(G.load(JSON.stringify(s)));return {simulated:report.simulated,kills:report.kills,echo:trail};
  });
  return {base:BASE,status:'pass',checks:rows};
}
function matrix(){
  const rows=[];
  const append=(lv,c,race,kind,stage,index)=>{
    const game=stage==='base'?A:G,s=hero(game,lv,c,race,stage==='base'?'legacy':stage);
    const e=kind==='dungeon'?enemyNear(game,lv,kind):game.enemies.filter(e=>!!e.boss===(kind==='boss')&&!e.dungeonOnly&&game.openZone(s,e.zone)).sort((a,b)=>Math.abs(a.lv-lv)-Math.abs(b.lv-lv))[0];
    const r=combat(game,s,e,seed(index),kind,120);rows.push({lv,path:c[0],spec:c[1],race,kind,stage,enemy:e.id,...r});
  };
  for(let lv=1;lv<=150;lv++){
    const c=profiles[lv%profiles.length],race=races[lv%races.length];
    for(const stage of ['base','rare','major'])append(lv,c,race,'normal',stage,lv+700);
  }
  for(const [i,c] of profiles.entries())for(const [j,race] of races.entries())for(const lv of [50,100,150])for(const kind of ['elite','boss','dungeon']){
    for(const stage of ['base','major'])append(lv,c,race,kind,stage,911+i*3+j);
  }
  // Every dungeon route and existing boss, with and without new items. A separate pressure
  // pass runs without potions or the extra defensive safety net of an active pet.
  for(const [id,dungeon] of Object.entries(G.dungeons))for(const stage of ['base','major']){
    const game=stage==='base'?A:G,e=game.enemies.find(a=>a.id===dungeon.rooms.at(-1)),c=profiles[rows.length%profiles.length];
    const s=hero(game,Math.max(e.lv,dungeon.lv||1),c,'dawn',stage==='base'?'legacy':stage);
    s.zone=dungeon.zone;s.keys[dungeon.requires]=100;s.run={id,room:dungeon.rooms.length-1};
    assert(game.nextRoom(s));const before=s.kills;let elapsed=0;
    s.combatAuto.enabled=true;s.combatAuto.skills=Object.keys(game.skills).filter(k=>s.skill[k]&&game.canLearn(s,k));
    const rng=seed(96);while(s.fight&&elapsed<180){game.tick(s,rng,.5);elapsed+=.5;}
    rows.push({lv:s.lv,path:c[0],spec:c[1],race:'dawn',kind:'dungeonFinal',stage,enemy:e.id,route:id,win:s.kills>before,seconds:elapsed,gold:s.gold-25000,jp:s.jp});
  }
  for(const e of G.enemies.filter(e=>e.boss&&!e.dungeonOnly)){
    for(const stage of ['base','major','pressure']){
      const game=stage==='base'?A:G,lv=Math.max(e.lv,game.zones[e.zone].lv),c=profiles[e.lv%profiles.length],s=hero(game,lv,c,'shadow',stage==='major'?'major':'legacy');
      if(stage==='pressure'){s.activePet=null;s.potions=0;for(const item of Object.values(s.items))item.plus=0;s.hp=game.maxHp(s)*.7;}
      const result=combat(game,s,e,seed(517),'boss',180,stage!=='pressure');
      rows.push({lv,path:c[0],spec:c[1],race:'shadow',kind:'allWorldBosses',stage,enemy:e.id,...result});
    }
  }
  const groups={};for(const r of rows){const g=groups[r.kind+':'+r.stage]??={n:0,wins:0,wonSeconds:0,gold:0,jp:0,seconds:0};g.n++;g.wins+=Number(r.win);g.wonSeconds+=r.win?r.seconds:0;g.seconds+=r.seconds;g.gold+=r.gold;g.jp+=r.jp;}
  const summary=Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{samples:v.n,wins:v.wins,meanWinSeconds:v.wins?+(v.wonSeconds/v.wins).toFixed(2):null,goldPerHour:Math.round(v.gold/v.seconds*3600),jpPerHour:Math.round(v.jp/v.seconds*3600)}]));
  const lootRows={};
  for(const [kind,c] of Object.entries(E.chest))lootRows[kind]={perRarityPercent:plain(c.weights),averageOpensForMythic:Math.round(100/c.weights[5]),unprotectedMedianOpensForMythic:Math.ceil(Math.log(.5)/Math.log(1-c.weights[5]/100)),pityAfter:c.pity,minimumGuaranteedTier:c.minimum};
  return {base:BASE,assumptions:'Synthetic loadouts independently initialized per encounter; per-hour extrapolation excludes loading, movement and downtime. Baseline uses the published V0.13.1 engine.',samples:rows.length,profiles:profiles.length,races,levelCoverage:[1,150],summary,lootRows,rows};
}
if(require.main===module){const matrixRun=process.argv.includes('--matrix'),report=matrixRun?matrix():checks();const out=process.env.QA_OUT||'qa-output';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/'+(matrixRun?'r14-balance.json':'r14-core.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(matrixRun?report.summary:report));}
module.exports={BASE,hero,rich,add,seed,enemyNear};
