function scenario(G,lv,spec,kind,seed,build='standard'){
 const s=G.fresh('Искра'),path=Object.keys(G.paths).find(p=>G.paths[p].specs.includes(spec));
 s.lv=lv;s.jlv=Math.min(50,lv);if(lv>=G.pathLevel(s))s.path=path;if(lv>=G.specLevel(s))s.spec=spec;
 s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=lv).map(e=>e.id);
 s.gold=0;s.potions=build==='weak'?0:2;
 let n=seed,rng=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
 const mod=build==='weak'?0:build==='peak'?5:build==='good'?3:2;
 for(const slot of Object.keys(G.slots)){
  const all=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&id!=='twig'&&g.lv<=lv&&!g.dropOnly);
  const pool=all.filter(([,g])=>build==='new'&&G.Loot32?g.art32:!g.art32);
  const pick=(pool.length?pool:all).sort((a,b)=>b[1].lv-a[1].lv)[0];if(!pick)continue;
  const [k,g]=pick,id=G.grantGear(s,k,()=>.8);s.items[id].plus=Math.min(Math.floor(lv/8),[0,1,3,7,10,20][mod]);
  if(lv>=10){s.items[id].rarity=mod;if(G.Loot32){delete s.items[id].lines;G.Loot32.seedItem(s.items[id],g,seed+g.lv+slot.length)}}
  if(!G.equip(s,id))throw Error(k);
 }
 for(const species of lv>=5?['wolf',...(G.Echo.dualAllowed(s)?['fairy']:[])]:[]){
  let id=G.grantPet(s,species);Object.assign(s.pets[id],{lv,stage:lv>=100?3:lv>=50?2:1});
  if(species==='wolf')G.assignPet(s,id,'active');else G.Echo.setSecond(s,id);
 }
 for(const [k,a] of Object.entries(G.skills))if(G.canLearn(s,k))s.skill[k]=Math.min(mod+1,G.skillRankCap(s,a));
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 const targets=G.enemies.filter(e=>!e.dungeonOnly&&!!e.boss===(kind==='boss')&&G.openZone(s,e.zone)&&e.lv<=lv);
 const e=targets.sort((a,b)=>b.lv-a.lv)[0];if(!e)return null;
 const ini={lv,spec:s.spec,path:s.path,build,kind,seed,enemy:e.id,gear:G.equipped(s),pets:[s.activePet,s.echo.second],skills:Object.keys(s.skill).filter(k=>s.skill[k]),hp:s.hp,mp:s.mp};
 const save=JSON.stringify(s);
 if(kind==='elite'){s.encounterMeta.pending={kind:'elite',enemy:e.id};if(!G.encounterAccept(s))throw Error('elite '+lv)}
 else if(!G.start(s,e.id))throw Error('start '+lv);
 let t=0,dmg=0,cost=0,consumed=0;const pots=s.potions,bag=s.owned.length;
 while(s.fight&&t<180){
  let hp=s.hp,mp=s.mp;
  if(s.hp<.35*ini.hp&&s.potions){const p=s.potions;G.potion(s);consumed+=p-s.potions;}
  if(!s.fight.casting){for(const k of ini.skills.slice().reverse())if(G.cast(s,k,rng))break;}
  if(s.fight&&s.activePet)G.petCast(s,rng);
  if(s.fight)G.tick(s,rng,.25);t+=.25;
  dmg+=Math.max(0,hp-s.hp);cost+=Math.max(0,mp-s.mp);
  if(!Number.isFinite(s.hp+s.mp))throw Error('invalid resources');
 }
 const meter=G.battleReport(s).last;
 const row={...ini,incoming:meter?.received??null,healed:meter?.healed??null,win:s.kills>0,timeout:!!s.fight,t,netLoss:Math.round(dmg),mpUsed:Math.round(cost),potions:consumed,gold:s.gold,xp:G.rewardReport(s)?.last?.values?.xp??s.xp,items:s.owned.length-bag};
 return {row,save};
}
module.exports=scenario;
