'use strict';
const {G,builds,make,stone,seed,scenario}=require('./v018-rifts-balance.cjs');
const assert=require('node:assert/strict');
const cases=[];
for(const [i,build] of builds.entries()){
  const scenarios={
    equipped:()=>{},
    noPet:s=>{assert(G.assignPet(s,s.activePet,'reserve'));},
    noCards:s=>{s.bossCards=[];s.bossCard=null;},
    lowerEnhancement:s=>{for(const id of G.equipped(s))s.items[id].plus=5;}
  };
  const results={};
  for(const [variant,change] of Object.entries(scenarios)){
    const s=make(G,150,build,2,i);change(s);
    s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.rifts.highest=6;
    const code=11227*119+i*775,x=stone(G,s,7,5,code,'eternity');
    const combat=scenario(G,s,'rift',x,seed(code),i%2===0);
    results[variant]={win:combat.win,seconds:combat.seconds,potions:combat.potions,
      bossSeconds:combat.encounters.find(e=>e.kind==='boss')?.seconds??null};
  }
  cases.push({spec:build.spec,...results});
}
const stats={};
for(const variant of Object.keys(cases[0]).filter(k=>k!=='spec')){
  const rows=cases.map(x=>x[variant]),done=rows.filter(x=>x.win);
  stats[variant]={wins:done.length,runs:rows.length,
    winSeconds:done.length?Math.round(100*done.reduce((n,x)=>n+x.seconds,0)/done.length)/100:null,
    potions:rows.reduce((n,x)=>n+x.potions,0)};
}
console.log(JSON.stringify({stats,cases}));
