'use strict';
// R122.5b.1 reproducible paired matrix. No application writes.
const variants={
  baseline:{},
  B:{earlyHp:4.2,earlyRoom:1.8,earlyAtk:1.75,earlyRareHp:4,lateRareHp:2.5,earlyRareAtk:1.5,lateRareAtk:1.25,lateBossHp:1,lateBossAtk:1,lateRoom:1},
  C:{earlyHp:4.8,earlyRoom:1.8,earlyAtk:2,earlyRareHp:5,lateRareHp:3.1,earlyRareAtk:1.65,lateRareAtk:1.35,lateBossHp:1.2,lateBossAtk:1.12,lateRoom:1.08}
};
function patch(s,a,b){if(s.split(a).length!==2)throw Error('anchor: '+a);return s.replace(a,b);}
function candidate(core,name){const v=variants[name];if(!v)throw Error(name);if(name==='baseline')return core;
  let c=patch(core,'e.lv<=15?(e.dungeonOnly?1.8:1.6)','e.lv<=15?'+v.earlyHp);
  c=patch(c,'e.lv<=15?1.3:1.45','e.lv<=15?'+v.earlyRoom+':(1.45*'+v.lateRoom+')');
  c=patch(c,'e.lv<=15?2:2.5','e.lv<=15?'+v.earlyRareHp+':'+v.lateRareHp);
  c=patch(c,'e.hp=Math.ceil(e.hp*m);}','e.hp=Math.ceil(e.hp*m*(e.boss&&e.lv>15?'+v.lateBossHp+':1));if(e.boss)e.atk=Math.ceil(e.atk*(e.lv<=15?'+v.earlyAtk+':'+v.lateBossAtk+'));}');
  c=patch(c,'s.fight.elite?1.15:1','s.fight.elite?(e.lv<=15?'+v.earlyRareAtk+':'+v.lateRareAtk+'):1');
  c=patch(c,'Math.ceil(maxHp(s)*.04)*dt','Math.ceil(maxHp(s)*.06)*dt');
  c=patch(c,"s.mp+4*dt*(1+stoneBonus(s,'regen')/100)","s.mp+Math.max(4,Math.ceil(maxMp(s)*.04))*dt*(1+stoneBonus(s,'regen')/100)");
  return c;
}
function matrix(core,source,name,ids,seeds=[4397,271828,314159]){
  let q=patch(source,'g.lv<=lv&&!g.dropOnly','g.lv<=(quality===\'outdated\'?Math.max(1,Math.floor(lv*.65)):lv)&&!g.dropOnly');
  // Same skills and pet in all gear-only comparisons. Fully developed changes both.
  q=patch(q,"a.rarity=quality==='developed'?3:0;a.grade=quality==='developed'?4:1;a.plus=quality==='developed'?5:0;","const upgraded=quality==='upgraded'||quality==='developed';a.rarity=upgraded?3:0;a.grade=upgraded?4:1;a.plus=upgraded?5:0;");
  const anchor='return out;}\nmodule.exports={acceptance};';
  const insert=`
if(mode==='matrix'){
out.matrix=[];
const ids=${JSON.stringify(ids)},seeds=${JSON.stringify(seeds)};
for(const target of ids){
 const [kind,id]=target.split(':');const e=G.enemies.find(x=>x.id===id),d=G.dungeons[id];const lv=kind==='dungeon'?d.lv:Math.max(5,e.lv);
 const ps=lv<10?[profiles[0]]:lv<50?[profiles[0],profiles[5],profiles[10]]:profiles;
 for(const profile of ps)for(const seed of seeds)for(const quality of ['outdated','basic','upgraded','developed']){
 const s=fixture(lv,profile,quality),r=rng(seed),hp0=G.maxHp(s),mp0=G.maxMp(s),gold0=s.gold,jp0=s.jp,potions0=s.potions;
 const stats={hp:hp0,mp:mp0,atk:G.attack(s),gear:G.equipped(s).map(x=>[G.gearFor(x).lv,s.items[x].plus]),pet:s.activePet};
 let rooms=[],won=false;
 if(kind==='dungeon'){
   if(d.requires){s.clears[d.requires]=1;s.keys[d.requires]=1;}
   if(!G.enterDungeon(s,id))throw Error('dungeon entry '+id);
   for(const enemy of d.rooms){if(!G.nextRoom(s))throw Error('next room '+id);const b=battle(s,r);rooms.push(b);if(!b.won)break;}won=!!s.clears[id];
 }else{
   if(kind==='rare'){s.encounterMeta.pending={kind:'elite',enemy:id};if(!G.encounterAccept(s))throw Error('rare '+id);}
   else if(!G.start(s,id))throw Error('start '+id);
   rooms.push(battle(s,r));won=rooms[0].won;
 }
 let recovery=0;
 if(!s.fight&&!s.run){while((s.hp<G.maxHp(s)||s.mp<G.maxMp(s))&&recovery<1200){G.tick(s,r,1);recovery++;}}
 const sum=k=>rooms.reduce((n,x)=>n+(x[k]||0),0);
 out.matrix.push({target,lv,spec:profile.spec,race:profile.race,seed,quality,stats,won,t:sum('t'),minHp:Math.min(...rooms.map(x=>x.minHp)),potions:sum('potions'),telegraphs:sum('telegraphs'),interruptAttempts:sum('interruptAttempts'),timeout:rooms.some(x=>x.timeout),recovery,goldDelta:s.gold-gold0,jpDelta:s.jp-jp0,potionDelta:s.potions-potions0});
 }
}
}
`;
  q=patch(q,anchor,insert+anchor);
  return Function('module','require',q+';return module.exports')({},{}).acceptance(candidate(core,name),'matrix').matrix;
}
function summarize(rows){const out={};const median=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:null;
for(const r of rows){const key=r.target+'|'+r.quality;(out[key]??=[]).push(r);}
return Object.entries(out).map(([key,a])=>{const [target,quality]=key.split('|'),w=a.filter(x=>x.won);return {target,quality,n:a.length,w:w.length,medianWinSeconds:median(w.map(x=>x.t)),medianMinHp:median(a.map(x=>x.minHp)),medianPotions:median(a.map(x=>x.potions)),medianRecovery:median(a.map(x=>x.recovery)),timeouts:a.filter(x=>x.timeout).length,losses:a.filter(x=>!x.won).map(x=>[x.spec,x.seed])};});}
module.exports={variants,candidate,matrix,summarize};
if(require.main===module){const fs=require('node:fs');const core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],qa=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8');const [variant,...ids]=process.argv.slice(2);if(!variant||!ids.length)throw Error('usage: node qa/r122-5b1-matrix.cjs C boss:guard rare:wolf');const rows=matrix(core,qa,variant,ids);console.log(JSON.stringify({variant,rows,summary:summarize(rows)},null,2));}
