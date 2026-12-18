// Exact parity outside the new targeted dungeon, plus both accepted Roots tiers. Run: node qa/dungeon-roots-parity.cjs
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const repo=process.argv[2]||process.cwd(), base='4b42abc7d4bf9bb5485070fa36d9c763650408bf',html='summoners-v010c-demo.html';
const engine=t=>new Function(t.match(/<script>([\s\S]*?)<\/script>/)[1]+'\nreturn Game')();
const accepted=engine(cp.execFileSync('git',['show','9479006a6e51fdc5bf68637616642ab04cd9527c:'+html],{cwd:repo,encoding:'utf8',maxBuffer:12*1024*1024}));
const old=engine(cp.execFileSync('git',['show',base+':'+html],{cwd:repo,encoding:'utf8',maxBuffer:12*1024*1024})),next=engine(fs.readFileSync(repo+'/'+html,'utf8'));
const random=n=>()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296};
Date.now=()=>Date.parse('2026-12-18T12:06:00Z');
const select=(s,keys)=>Object.fromEntries(keys.map(k=>[k,s[k]]));
const runReport=(G,id,run,seed,tier=1)=>{
 const rng=Math.random=random(seed),s=G.fresh('Compatibility test','shadow');s.lv=14;s.zone=1;s.bosses=['guard'];s.gold=15000;s.jp=300;s.potions=12;
 for(const model of ['blade2','robe2','helm2','boots2','ring2','belt2']){const k=G.grantGear(s,model);assert(G.equip(s,k),model);}
 for(const key of ['drain','curse','ward','stun'])if(G.skillCanTrain(s,key))G.learn(s,key);
 const wolf=G.grantPet(s,'wolf');assert(G.assignPet(s,wolf,'active'));s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 if(run==='hiddenCrypt'){s.clears.crypt=1;s.keys.crypt=1;}
 if(run==='roots'){
  s.clears.roots=1;
  assert(G.Roots.select(s,'tier',tier));
  assert(G.Roots.select(s,'slot','ring'));
 }
 if(run)assert(G.enterDungeon(s,run),'enter '+run);
 const rooms=run?G.dungeons[run].rooms.length:1,out=[];
 for(let i=0;i<rooms;i++){
   // Standard player actions; not a synthetic victory injection.
   assert(run?G.nextRoom(s):G.start(s,id),'start');
   const f0=select(s.fight,['id','hp','maxHp','telegraph']);
   for(let time=0;s.fight&&time<240;time+=.25){
     if(s.hp<G.maxHp(s)*.55)G.potion(s);
     if(time%0.5===0){
       if(s.fight.telegraph>0)G.cast(s,'stun',rng)||G.cast(s,'ward',rng)||G.cast(s,'curse',rng);
       else if(s.hp<G.maxHp(s)*.72)G.cast(s,'drain',rng)||G.cast(s,'bolt',rng);
       else G.cast(s,'bolt',rng);
     }
     if(s.fight)G.tick(s,rng,.25);
   }
   assert(!s.fight,'battle timed out');
   out.push({f0,after:select(s,['hp','mp','lv','xp','gold','jp','potions','crystals','kills','run','clears','keys','owned','items']),stats:G.battleReport(s),loot:G.rewardReport(s)});
   if(!s.run&&i<rooms-1)break;
 }
 return out;
};
const scenarios=[['ordinary hunt','wolf',null],['boss hunt','warden',null],['untouched dungeon reuses the ghost',null,'hiddenCrypt']];
for(const [label,id,run] of scenarios)for(const seed of [12,29,43]){
 assert.deepEqual(runReport(next,id,run,seed),runReport(old,id,run,seed),label+' '+seed);
 console.log('passed exact parity',label,seed);
}

for(const tier of [1,2])for(const seed of [12,29,43]){
 assert.deepEqual(runReport(next,null,'roots',seed,tier),runReport(accepted,null,'roots',seed,tier),'Roots tier '+tier+' seed '+seed);
 console.log('passed exact parity: Roots tier',tier,'seed',seed);
}
