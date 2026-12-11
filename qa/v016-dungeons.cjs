'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {loadEngine,get,GAME}=require('./merge-pwa-fixture.cjs');
const {hero,seed}=require('./r14-core.cjs');
const base='c28ff4396957d286f942b9f5f633ad8824405037';
const A=loadEngine(get(base)),G=loadEngine(fs.readFileSync(GAME));
function dungeon(Game,id,build,race,tag){
 const d=Game.dungeons[id],level=Math.min(150,Math.max(d.lv,Game.enemies.find(e=>e.id===d.rooms.at(-1)).lv));
 const s=hero(Game,level,build,race,'major'),rng=seed(704+level);
 if(tag){s.cityStory.titles.push(tag);assert(Game.City.equipTitle(s,tag));s.hp=Game.maxHp(s);s.mp=Game.maxMp(s);}
 if(d.requires){s.clears[d.requires]=1;s.keys[d.requires]=1;}
 s.potions=12;
 assert(Game.enterDungeon(s,id),id);
 s.combatAuto.enabled=true;
 s.combatAuto.skills=Object.keys(Game.skills).filter(k=>s.skill[k]&&Game.canLearn(s,k));
 let time=0,consumed=0,started=0;
 while(s.run&&started<d.rooms.length){
  assert(Game.nextRoom(s),id);
  started++;
  let spent=0;
  while(s.fight&&spent<180){
   if(s.hp<Game.maxHp(s)*.42&&Game.potion(s))consumed++;
   Game.tick(s,rng,.5);time+=.5;spent+=.5;
  }
  if(s.fight)break;
 }
 return {level,cleared:!!s.clears[id],time,consumed,potions:s.potions,rooms:started,petCount:+!!s.activePet+(+!!Game.Echo.secondaryPet(s))};
}
const roles=[['warrior','guardian'],['mage','chaos'],['summoner','beast']],races=['dawn','shadow','wild'];
const rows=[];
for(const [i,id] of Object.keys(G.dungeons).entries()){
 const build=roles[i%roles.length],race=races[i%races.length],title=['region-5','explorer','keeper'][i%roles.length];
 rows.push({id,build,race,title,legacy:dungeon(A,id,build,race,null),candidate:dungeon(G,id,build,race,null),withTitle:dungeon(G,id,build,race,title)});
}
const out='qa-output/v016';
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(out+'/dungeons.json',JSON.stringify({base,rows},null,2)+'\n');
for(const k of ['legacy','candidate','withTitle'])console.log(k,rows.filter(x=>x[k].cleared).length,'/',rows.length,'clear;',rows.filter(x=>x[k].petCount===2).length,'dual pet');
