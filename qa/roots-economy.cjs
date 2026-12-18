const fs=require('node:fs'),path=process.argv[2]||'summoners-v010c-demo.html',html=fs.readFileSync(path,'utf8');
const G=new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1]+'\nreturn Game')();
const seeds=[3,11,19,29,43,61,73,97,111,137,163,181];
Date.now=()=>Date.parse('2026-12-18T12:06:00Z');
const rngOf=n=>()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296};
function run(lv,tier,race,kind,seed){
 const rng=Math.random=rngOf(seed),s=G.fresh('Dungeon test',race);s.lv=lv;s.zone=0;s.gold=3500;s.jp=650;s.potions=5;s.clears.roots=tier===2?1:0;
 s.bosses=['guard'];const beforeGold=s.gold,beforeJP=s.jp,beforeXp=s.xp;
 const gear=kind==='unprepared'?['blade','robe']:lv<10?['blade','robe','hood','boots','ring','belt']:['blade2','robe2','helm2','boots2','ring2','belt2'];
 for(const model of gear){const k=G.grantGear(s,model);G.equip(s,k);if(kind==='prepared')s.items[k].plus=2;}
 for(const key of ['drain','curse','ward','stun'])if(G.skillCanTrain(s,key))G.learn(s,key);
 const wolf=G.grantPet(s,'wolf');G.assignPet(s,wolf,'active');s.pets[wolf].lv=Math.floor(lv*.8);
 if(lv>=10&&kind==='prepared'){if(!G.trainToMilestone(s)||!G.changePath(s,'warrior')||!G.trainToMilestone(s)||!G.learn(s,'cleave'))throw Error('class fixture');}
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 const hunt=tier===0;if(!hunt){G.Roots.select(s,'tier',tier);G.Roots.select(s,'slot','belt');
 if(!G.enterDungeon(s,'roots'))throw Error('locked');}
 let duration=0;
 for(let i=0;i<(hunt?1:3);i++){
   if(!(hunt?G.start(s,'shade'):G.nextRoom(s)))throw Error('room');
   let t;const kills=s.kills;
   for(t=0;s.fight&&t<180;t+=.25){
     const f=s.fight;
     if(s.hp<G.maxHp(s)*.54)G.potion(s);
     if(t%0.5===0){
       if(f.telegraph>0)G.cast(s,'stun',rng)||G.cast(s,'ward',rng)||G.cast(s,'curse',rng);
       else if(s.hp<G.maxHp(s)*.66)G.cast(s,'drain',rng)||G.cast(s,'ward',rng)||G.cast(s,'bolt',rng);
       else if(!(f.rootsLayers>0))G.cast(s,'cleave',rng)||G.cast(s,'bolt',rng);
     }
     if(s.fight)G.tick(s,rng,.25);
   }
   duration+=t;
   if(s.fight||s.kills===kills||s.hp<=0||!hunt&&(i<2&&!s.run||i===2&&!!s.run))return {win:0,room:i+1,duration};
 }
 const gearReward=G.rewardReport(s)?.last?.items.find(k=>k.roots);
 return {win:1,duration,pots:5-s.potions,reward:gearReward&&G.gear[gearReward.id].lv,gold:s.gold-beforeGold,jp:s.jp-beforeJP,xp:s.xp-beforeXp+(s.lv>lv?35+lv*25:0),gear:G.rewardReport(s)?.last?.items.some(x=>x.type==='gear')};
}

const med=xs=>{const x=[...xs].sort((a,b)=>a-b);return (x[Math.floor((x.length-1)/2)]+x[Math.ceil((x.length-1)/2)])/2};
for(const tier of [0,1,2]){
 const sample=seeds.flatMap(seed=>['shadow','dawn','wild'].map(r=>run(10,tier,r,'prepared',seed)));
 const wins=sample.filter(x=>x.win);
 console.log(JSON.stringify({tier,wins:wins.length,n:sample.length,seconds:med(wins.map(x=>x.duration)),gold:med(wins.map(x=>x.gold)),xp:med(wins.map(x=>x.xp)),goldPerMin:med(wins.map(x=>60*x.gold/x.duration)),xpPerMin:med(wins.map(x=>60*x.xp/x.duration)),gear:sample.filter(x=>x.gear).length,levels:[...new Set(wins.map(x=>x.reward))]}));
}
