'use strict';
// Reproducible Tier V diagnostic; synthetic gear is not proof of obtainable progression.
const seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
function run(G,{extended=false}={}){
 const rows=[],builds=Object.entries(G.paths).flatMap(([path,p])=>p.specs.map(spec=>({path,spec})));
 for(const [i,{path,spec}] of builds.entries()){
  const rng=seed(1000+i),s=G.fresh('Tier V QA',Object.keys(G.races)[i%3]);
  Object.assign(s,{lv:150,jlv:50,path,spec,jp:10000000,gold:10000000,potions:100});
  s.companions??=G.Companions.blank();
  for(const slot of Object.keys(G.slots)){
   const model=slot==='weapon'?'celestial_'+(path==='warrior'?'blade':'staff'):'celestial_'+slot;
   const id=G.grantGear(s,model,rng);if(!G.equip(s,id))throw Error(model);
   const item=s.items[id];Object.assign(item,{rarity:5,grade:10,plus:['weapon','armor','head','feet'].includes(slot)?20:0});
   G.Loot32.seedItem(item,G.gear[model],model+'-qa');
   if(item.lines){
    const priority=['leech','hpPct','heal',path==='warrior'?'attackSpeed':'castSpeed',path==='summoner'?'petPct':'critMult','crit','accuracy','regen','evasion','mpPct'];
    const keys=priority.filter(x=>G.Loot32.pools[slot].includes(x));
    if(item.lines.length>keys.length)throw Error('affix count');
    item.lines=item.lines.map((l,j)=>({key:keys[j],roll:100}));
    if(!G.Loot32.valid(item,G.gear[model]))throw Error('invalid affix fixture '+model);
   }
   for(let j=0;j<G.socketCount(id);j++){
    const st=j===0?(slot==='weapon'||slot==='ring'?(path==='warrior'?'ruby_q5':'flamestone_q5'):'amber_q5'):'aimstone_q5';s[st]=10;
    if(!G.socket(s,id,st))throw Error('socket '+model);
   }
  }
  for(const species of ['wyrm','seraph']){
   const id=G.grantPet(s,species);
   Object.assign(s.pets[id],{lv:150,stage:3,plus:5,jp:10000,gear:{weapon:5,armor:5},training:{power:11,skill:11,unity:11}});
   G.Echo.changeQuality(s,id,3);
   if(species==='wyrm')G.assignPet(s,id,'active');else if(G.Echo.dualAllowed(s))G.Echo.setSecond(s,id);
   for(const slot of Object.keys(G.Companions.slots)){
    const model=Object.values(G.Companions.models).filter(x=>x.slot===slot&&x.level<=150).sort((a,b)=>b.level-a.level)[0];
    if(model){s.companions.bag[model.id]=(s.companions.bag[model.id]||0)+1;G.Companions.change(s,id,slot,model.id);}
   }
  }
  s.bossCards=Object.keys(G.bossCards);G.equipBossCard(s,s.bossCards.at(-1));
  for(const id of Object.keys(G.BossCollection.catalog))s.bossCollection.copies[id]=18;
  for(const key of Object.keys(G.skills))if(G.canLearn(s,key)){
   s.skill[key]=G.skillRankCap(s,G.skills[key]);s.skillCards[key][4]=1;G.equipCard(s,key,5);
  }
  for(const key of Object.keys(G.growthCatalog))while(G.growthTrain(s,key)){}
  for(let pass=0;pass<4;pass++)for(const key of Object.keys(G.Talent.catalog))while(G.Talent.train(s,key)){}
  const skills=Object.keys(G.skills).filter(key=>s.skill[key]&&G.canLearn(s,key));
  const classSkills=skills.filter(key=>G.skills[key].spec===spec).sort((a,b)=>(G.skills[b].legendTier??-1)-(G.skills[a].legendTier??-1));
  s.farm.skills=[...new Set(['stun','ward','drain','spiritward','renewal',...classSkills,...skills.filter(k=>k.startsWith('sig_')),'bolt',...skills])].filter(k=>skills.includes(k));
  s.combatAuto.enabled=false;s.petMode='auto';s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  s.clears.eternalTrial=1;s.dominion=G.Dominion.get(s);s.dominion.lands.fill(5);s.dominion.lords.fill(4);
  const raw=JSON.stringify(s);
  for(let lord=0;lord<6;lord++){
   const baseline=z=>z.farm.skills;
   const strategies=[
    {name:'baseline',order:baseline,potion:.45,heal:.7},
    {name:'class-first',order:z=>[...new Set(['stun',...classSkills,...z.farm.skills])],potion:.55,heal:.8},
    {name:'survival',order:z=>[...new Set(['stun','ward','spiritward','renewal','drain',...classSkills,...z.farm.skills])],potion:.65,heal:.9},
    {name:'damage-first',order:z=>[...new Set(['stun',...classSkills,...skills.filter(k=>k.startsWith('sig_')),'bolt',...z.farm.skills])],potion:.4,heal:.6},
    {name:'manual-wyrm-class',order:z=>[...new Set(['stun',...classSkills,...z.farm.skills])],potion:.55,heal:.8,manualPet:true},
    {name:'manual-wyrm-survival',order:z=>[...new Set(['stun','ward','spiritward','renewal','drain',...classSkills,...z.farm.skills])],potion:.65,heal:.9,manualPet:true},
    {name:'relic-wing-masteries',order:z=>[...new Set(['stun','ward','drain','spiritward','renewal',...classSkills,...z.farm.skills])],potion:.65,heal:.9,manualPet:true,optimized:'collections'},
    {name:'unique-defensive-build',order:z=>[...new Set(['stun','ward','drain','spiritward','renewal',...classSkills,...z.farm.skills])],potion:.65,heal:.9,manualPet:true,optimized:'unique'}
   ];
   function prepare(z,mode){
    // Diagnostic only: a legal synthetic optimized build, not a claim that
    // these exact rare items have been obtained in a persistent campaign.
    for(const key of Object.keys(G.PM.catalog))while(G.PM.train(z,key)){}
    const relic=G.Echo.catalog[path==='warrior'?'r5-7':path==='summoner'?'r5-3':'r5-8'];
    const wing=G.Echo.catalog['w5-5'];
    for(const item of [{model:relic.id,stored:false,locked:true,effects:[relic.fixed,'boss3','guard3','leech3','brace3']},{model:wing.id,stored:false,locked:true,effects:[]}]){
     const key='x'+z.echo.seq;
     if(!G.Echo.put(z,item,G.Echo.catalog[item.model].slot==='wing'?'chest':'hunt')||!G.Echo.equip(z,key))throw Error('collection fixture '+item.model);
    }
    if(mode==='unique'){
     const modelIds=['fate_hero_armor_12','fate_hero_head_12','fate_hero_ring_12','fate_hero_belt_11'];
     const itemRng=seed(73000+i);
     for(const model of modelIds){
      const def=G.FateCatalog.find(x=>x.id===model);
      const id=G.grantGear(z,model,itemRng,true,def.source);
      if(!id||!G.equip(z,id))throw Error('unique fixture '+model);
      const item=z.items[id],g=G.gearFor(id);
      item.grade=10;item.plus=['armor','head'].includes(g.slot)?20:0;
      if(item.lines){
       const priority=['leech','hpPct','heal',path==='warrior'?'attackSpeed':'castSpeed',path==='summoner'?'petPct':'critMult','crit','accuracy','regen','evasion','mpPct'];
       const keys=priority.filter(x=>G.Loot32.pools[g.slot].includes(x));
       if(item.lines.length>keys.length)throw Error('unique affix count '+model);
       item.lines=item.lines.map((l,j)=>({key:keys[j],roll:100}));
       if(!G.Loot32.valid(item,g))throw Error('unique affix fixture '+model);
      }
      for(let j=0;j<G.socketCount(id);j++){
       const st=j===0?(g.slot==='ring'?(path==='warrior'?'ruby_q5':'flamestone_q5'):'amber_q5'):'aimstone_q5';z[st]=10;
       if(!G.socket(z,id,st))throw Error('unique socket '+model);
      }
     }
    }
    z.hp=G.maxHp(z);z.mp=G.maxMp(z);
    const loaded=G.load(JSON.stringify(z));if(!loaded)throw Error('optimized fixture save rejected '+spec+' '+mode);
    return loaded;
   }
   function trial(strategy,seedOffset){
    let z=G.load(raw);if(!z)throw Error('invalid fixture '+spec);if(strategy.optimized)z=prepare(z,strategy.optimized);if(strategy.manualPet)z.petMode='manual';if(!G.Dominion.enter(z,'lord',lord,5))throw Error('entry '+spec);
    const random=seed(52000+i*100+lord+seedOffset);let ticks=0;
    const order=strategy.order(z).filter(k=>skills.includes(k));
    while(z.fight&&ticks<2400){
     if(ticks%4===0){
      const ratio=z.hp/G.maxHp(z);
      if(ratio<=strategy.potion)G.potion(z);
      if(strategy.manualPet&&z.fight)G.petCast(z,random);
      if(!z.fight){ticks++;break;}
      for(const key of order){
       if(key==='stun'&&!z.fight.telegraph)continue;
       if(['drain','renewal','spiritward'].includes(key)&&ratio>strategy.heal)continue;
       if(G.cast(z,key,random))break;
      }
     }
     G.tick(z,random,.25);ticks++;
    }
    return {strategy:strategy.name,seedOffset,result:z.dominion.lords[lord]>=5?'win':z.fight?'timeout':'defeat',seconds:ticks/4,heroHp:z.hp,bossHp:z.fight?.hp??null};
   }
   const first=trial(strategies[0],0);
   const attempts=[first];
   if(extended){
    // Validate baseline wins on an independent seed; try alternatives for every pair
    // without two wins. Same fixture, same two seeds, no stat or boss modifications.
    attempts.push(trial(strategies[0],100000));
    if(!attempts.every(a=>a.result==='win'))for(const strategy of strategies.slice(1)){
     const a=trial(strategy,0),b=trial(strategy,100000);attempts.push(a,b);
     if(a.result==='win'&&b.result==='win')break;
    }
   }
   const repeatable=strategies.map(s=>s.name).find(name=>attempts.filter(a=>a.strategy===name&&a.result==='win').length===2)||null;
   rows.push({spec,lord,result:first.result,seconds:first.seconds,...(extended?{repeatable,attempts}: {})});
  }
 }
 if(rows.length!==90)throw Error('expected 90 trials');
 return rows;
}
if(require.main===module){
 const fs=require('node:fs'),{loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
 const extended=process.argv.includes('--extended');
 const rows=run(loadEngine(fs.readFileSync(GAME)),{extended});
 const summary={pairs:rows.length,baselineWins:rows.filter(r=>r.result==='win').length,...(extended?{repeatablePairs:rows.filter(r=>r.repeatable).length,unresolved:rows.filter(r=>!r.repeatable).map(r=>({spec:r.spec,lord:r.lord})),trials:rows.reduce((n,r)=>n+r.attempts.length,0)}:{})};
 fs.mkdirSync('qa-output/release-i18n',{recursive:true});
 fs.writeFileSync('qa-output/release-i18n/r13-tier5'+(extended?'-extended':'')+'.json',JSON.stringify({summary,rows,limitations:extended?'Two deterministic seeds per attempted rotation, including manual active-pet skills and legal synthetic relic/wing/mastery and unique-gear alternatives. These are diagnostic builds, not earned campaign gear. Unresolved pairs are not proof of impossibility.':'One seed and generic rotation per specialization and lord. Synthetic upgrades and affixes, no unique hero equipment or relic/wing optimization. Not a full campaign or a mathematical proof of impossibility.'},null,2));
 console.log('R1.3 TIER V SUMMARY '+JSON.stringify(summary));
 if(!extended)console.log('R1.3 TIER V '+JSON.stringify(rows));
 if(process.argv.includes('--gate')&&rows.some(r=>extended?!r.repeatable:r.result!=='win'))process.exitCode=1;
}
module.exports={run};
