const assert=require('node:assert/strict'),fs=require('node:fs');
const {get,loadEngine,GAME,T}=require('./merge-pwa-fixture.cjs');
const {make,builds,seed,scenario,stone}=require('./v018-rifts-balance.cjs');
const fight=require('./loot32-scenario.cjs');
const sources={legend:'05a47d4d8a39832704d69c544965c8285ad1b094',fate:'473723223081f0f52ad80058ca565d8a8d0b1c6d',comp:'e71b112fcf3acfab47edabb1b50404f37c725646',candidate:null};
const levels=[1,5,10,15,20,22,30,40,50,60,65,75,80,90,100,110,120,135,140,150];
const out='qa-output/loot32/matrix';fs.mkdirSync(out,{recursive:true});
const write=(k,x)=>fs.writeFileSync(out+'/'+k+'.json',JSON.stringify(x));
const batch=process.argv[2]||'candidate';
assert(Object.hasOwn(sources,batch));
const G=loadEngine(sources[batch]?get(sources[batch]):fs.readFileSync(GAME));
const main=[],extras=[],economy=[],runs=[],saves={};
function validate(s){
 assert(s&&Number.isFinite(s.hp+s.mp)&&s.hp>=0&&s.mp>=0);
 const loaded=G.load(JSON.stringify(s));assert(loaded,'invalid roundtrip '+s.lv+' '+s.spec);
 for(const k of ['items','owned','gold','jp','pets','companions'])assert.equal(JSON.stringify(loaded[k]),JSON.stringify(s[k]),k);
}
if(!process.argv.includes('--economy-only'))for(const lv of levels){
 const specs=lv<10?['chaos']:lv<50?['chaos','guardian','beast']:Object.keys(G.specs);
 for(const spec of specs){
  for(const kind of ['normal','boss',...(lv>=10&&['chaos','guardian','beast'].includes(spec)?['elite']:[])]){
   for(const build of (G.Loot32?['standard','new']:['standard'])){
    const v=fight(G,lv,spec,kind,41,build);if(!v)continue;
    assert(!v.row.timeout);main.push(v.row);
    if(kind==='normal'&&spec==='chaos'&&build==='standard'){saves[lv]=JSON.parse(v.save);assert(G.load(v.save));}
   }
  }
  if([50,80,120,150].includes(lv))for(const build of ['weak','good','peak'])for(const n of [17,103]){
   const {row}=fight(G,lv,spec,'boss',n,build);assert(!row.timeout);extras.push(row);
  }
 }
}
if(main.length){write(batch+'-combat',main);write(batch+'-controls',saves);write(batch+'-stress',extras);}
function kit(lv,i,band){
 const s=make(G,lv,builds[i%builds.length],band,i);
 if(G.Loot32){
  for(const id of G.equipped(s)){
   const a=s.items[id];if(a.lines)continue;
   G.Loot32.seedItem(a,G.gearFor(id),[lv,i,id].join(':'));
  }
  s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 }
 return s;
}
if(!process.argv.includes('--economy-only'))for(const [i,d] of Object.entries(G.dungeons).entries()){
 const [id,zone]=d,s=kit(150,i,2);
 if(zone.requires){s.clears[zone.requires]=1;s.keys[zone.requires]=1;}
 const r=scenario(G,s,'dungeon',{id},seed(392+i),true);
 assert(r.seconds<2400&&r.encounters.length>0);runs.push({role:'dungeon',id,...r});
}
if(!process.argv.includes('--economy-only'))for(const [i,lv] of G.Rifts.levels.entries()){
 const s=kit(lv,i,2);s.rifts.highest=i-1;
 const r=scenario(G,s,'rift',stone(G,s,i,0,3157,'forest'),seed(79+i),true);
 assert(r.seconds<2400&&r.encounters.length>0);runs.push({role:'rift',id:i,...r});
}
if(runs.length)write(batch+'-runs',runs);
for(let i=0;i<builds.length;i++)for(const lv of [50,80,120,150]){
 const s=kit(lv,i,1),e=G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv<=lv&&G.openZone(s,e.zone)).at(-1);
 const id=e.id,random=seed(297+i);
 G.checkpoint(s,T);const opponents=G.WorldArena.offers(s).choices,duel=G.WorldArena.play(s,opponents[0].id,'balanced',T,1);
 assert(duel&&duel.replay.frames.length);
 s.farm.skills=s.farm.skills.filter(k=>G.canLearn(s,k)&&s.skill[k]);
 assert(G.startOfflineHunt(s,id).ok);G.checkpoint(s,T);
 const p=G.load(JSON.stringify(s));assert(p);
 const r=G.settleOffline(p,T+180000,random);assert(r&&Number.isFinite(r.gold+r.xp+r.gear));
 assert.equal(G.settleOffline(p,T+180000,random),null);validate(p);
 const scale=3600/180;
 economy.push({i,lv,id,spec:s.spec,arena:duel.record[4],kills:r.kills,simulated:r.simulated,reason:r.reason,
  xpHour:r.xp*scale,goldHour:r.gold*scale,gearHour:r.gear*scale,bag:p.owned.length,netPotions:r.potions,
  valuable:p.owned.slice(s.owned.length).filter(k=>G.rarityOf(p.items[k],G.gearFor(k))>=2).length});
}
write(batch+'-economy',economy);
const sum=(list,k)=>list.reduce((n,x)=>n+x[k],0);
const summary={economyOnly:process.argv.includes('--economy-only'),matrix:main.length,extra:extras.length,runs:runs.length,dungeons:runs.filter(x=>x.role==='dungeon'&&x.win).length,
 rifts:runs.filter(x=>x.role==='rift'&&x.win).length,offline:economy.length,kills:sum(economy,'kills'),gold:sum(economy,'goldHour')/economy.length,
 xp:sum(economy,'xpHour')/economy.length,gear:sum(economy,'gearHour')/economy.length,valuable:sum(economy,'valuable')};
console.log('BALANCE',batch,JSON.stringify(summary));write(batch+'-summary',summary);
