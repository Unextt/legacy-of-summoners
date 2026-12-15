import {Game} from '../src/core/game.mjs';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import A from '../r10e-assets.js';
function check(G){
 let cases=0,proposals=0;
 const L=G.Loot32,ok=(x,m)=>{if(!x)throw Error(m)},copy=x=>JSON.parse(JSON.stringify(x));
 const models=Object.entries(G.gear).filter(([id,g])=>g.art32);
 ok(models.length===287&&new Set(models.map(([,g])=>g.art32)).size===287,'art count');
 for(const [id,g] of Object.entries(G.gear)){
  if(id==='twig')continue;
  if(g.art32)ok(G.enemies.some(e=>!e.dungeonOnly&&g.lv<=e.lv&&(e.lv<=15||g.lv>=Math.max(10,e.lv-13))),id+' unreachable');
  for(let q=0;q<6;q++){
   if(g.fate&&q!==g.fate.rarity)continue;
   const a={...G.blankItem(),rarity:q,mastery:{}};
   ok(L.seedItem(a,g,id+q)&&a.lines.length===q&&L.valid(a,g),id+' generation');
   ok(!L.seedItem(a,g,0),'second roll');
   for(const l of a.lines)ok(L.value(a,g,l)>0&&Number.isFinite(L.value(a,g,l)),id+' value');
   cases++;
  }
 }
 for(const slot of Object.keys(G.slots)){
  const s=G.fresh('Кузнец');s.lv=150;s.gold=1000000;s.cubes=s.armorCubes=1000;
  const [id,g]=models.filter(([,a])=>a.slot===slot).at(-1);G.grantGear(s,id);
  const a=s.items[id];delete a.lines;a.rarity=5;a.plus=11;a.grade=7;a.favorite=true;
  L.seedItem(a,g,12345);const before=JSON.stringify(s);
  for(let i=0;i<20;i++)L.quote(s,id,'all',0,[1,3]);
  ok(JSON.stringify(s)===before,'preview side effect');
  ok(!L.offer(s,id,'all',0,[0,0])&&!L.offer(s,id,'roll',5)&&JSON.stringify(s)===before,'invalid proposal');
  for(const [mode,index,locks] of [['all',0,[1,3]],['roll',2,[]],['swap',4,[]],['all',0,[]]]){
   const q=L.quote(s,id,mode,index,locks);
   const gold=s.gold,orig=copy(a.lines);
   ok(q&&L.offer(s,id,mode,index,locks)&&s.gold===gold-q.gold,'charge '+slot+mode);
   ok(!L.offer(s,id,mode,index,locks)&&!G.canSellGear(s,id),'pending');
   for(const i of locks)ok(JSON.stringify(a.proposal[i])===JSON.stringify(orig[i]),'locked');
   const restored=G.load(JSON.stringify(s));ok(restored&&JSON.stringify(restored.items[id].proposal)===JSON.stringify(a.proposal),'reload');
   ok(L.decide(restored,id,false)&&JSON.stringify(restored.items[id].lines)===JSON.stringify(orig),'decline');
   ok(L.decide(s,id,true)&&!L.decide(s,id,true)&&a.grade===7&&a.plus===11&&a.favorite,'accept');
   proposals++;
  }
  ok(G.equip(s,id)&&G.load(JSON.stringify(s)),'equip '+id);
  a.lines[0].roll=101;ok(!G.load(JSON.stringify(s)),'corrupt value');
 }
 const p=G.fresh('Архив');p.lv=150;p.gold=100000;p.cubes=100;
 const id=G.grantGear(p,'blade');Object.assign(p.items[id],{rarity:3,mastery:{atk:3},affix:'fierce'});
 const old=G.load(JSON.stringify(p));ok(old&&old.items[id].mastery.atk===3,'legacy');
 ok(L.offer(old,id,'all')&&G.load(JSON.stringify(old))&&L.decide(old,id,true),'convert');
 ok(old.items[id].lines.length===3&&old.items[id].affix==='plain'&&!Object.keys(old.items[id].mastery).length,'no double bonus');
 for(const family in L.catalog)ok(new Set(models.filter(([,g])=>g.family===family).map(([,g])=>g.slot)).size>=4,family);
 const full=G.fresh('Резерв');while(full.owned.length<G.ITEM_LIMIT)G.grantGear(full,'blade');
 G.grantGear(full,'fate_hero_ring_08',()=>.5,true,{lv:150,boss:true});
 const z=G.load(JSON.stringify(full));ok(z&&z.pendingLoot&&JSON.stringify(z.pendingLoot.item.lines)===JSON.stringify(full.pendingLoot.item.lines),'pending loot');
 const pending=z.pendingLoot.model;ok(G.sellGear(z,z.owned[1])&&G.claimPendingLoot(z)&&z.items[pending].lines.length===G.gear[pending].fate.rarity,'claim');
 return {cases,proposals};
}
const map=[];
for(const [id,g] of Object.entries(Game.gear).filter(([,g])=>g.art32)){
 const path=A.gear(Game,id+'~2'),r=JSON.parse(fs.readFileSync('qa/loot32-art.json')).art.find(x=>x.path===path);
 const data=fs.readFileSync(path);assert.equal(r.slot,g.slot);assert.equal(r.bytes,data.length);assert.equal(r.sha256,createHash('sha256').update(data).digest('hex'));
 map.push({id,...g});
}
fs.mkdirSync('qa-output/loot32',{recursive:true});
fs.writeFileSync('qa-output/loot32/models.json',JSON.stringify(map,null,2));
console.log('PASS LOOT32',check(Game));
