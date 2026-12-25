'use strict';
// Diagnostic, not live balance certification. Legal synthetic gear, no enemy
// mutation or forced RNG. Same hero template, matched seed and activity per row.
// Usage: node qa/fate-rework-challenge.cjs [candidate.html]
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,loadEngine,get,hash}=require('./merge-pwa-fixture.cjs');
const base='62d02df015bf50cba630d001ff91b0fad452e9ab';
const A=loadEngine(get(base));
const html=fs.readFileSync(process.argv[2]||GAME),B=loadEngine(html);
// Compare the shipping game against the first accepted phase rules and
// isolate the phase in a disposable VM for the pre-phase FATE regression.
const phases='ff528c1a8215e689c7c8a7350b3ff173d557f95f';
const P=loadEngine(get(phases));
const marker='function bossPhase(s,e){';
assert.equal(html.toString().split(marker).length,2);
const isolated=loadEngine(html.toString().replace(marker,marker+'return null;'));
const builds=[
 {spec:'pyro',path:'mage',lv:80,boss:'glassking',item:'fate_hero_head_06'},
 {spec:'assassin',path:'warrior',lv:65,boss:'sunking',item:'fate_hero_weapon_05'},
 {spec:'beast',path:'summoner',lv:120,boss:'abyssking',item:'fate_hero_ring_09'}
];
const ordinary=(id,g)=>id!=='twig'&&!g.fate&&!g.dropOnly;
const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
function build(G,row,band,unique){
 const {path,spec,lv,item}=row;
 const s=G.fresh('Fate challenge '+spec,'shadow');
 Object.assign(s,{lv,jlv:50,path,spec,potions:band===1?2:0,petMode:'auto'});
 s.bosses=G.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
 const chosen=G.gear[item],regular=chosen.fate.baseModel;
 for(const slot of Object.keys(G.slots)){
  const id=slot===chosen.slot?(unique?item:regular):Object.entries(G.gear).filter(([id,g])=>
   ordinary(id,g)&&g.slot===slot&&g.lv<=lv&&
   (slot!=='weapon'||id.includes(path==='warrior'?'blade':'staff'))
  ).sort((a,b)=>b[1].lv-a[1].lv||b[1].price-a[1].price)[0][0];
  const model=G.gear[id];
  const key=G.grantGear(s,id,()=>.75,true,{lv:model.lv,boss:true,kind:'boss'});
  assert(key&&G.equip(s,key),id);
  const x=s.items[key];x.rarity=slot===chosen.slot?chosen.fate.rarity:(band===1?2:1);
  x.plus=band===1?6:2;x.grade=band===1?4:2;
  delete x.lines;G.Loot32.seedItem(x,model,1257);
 }
 for(const k of Object.keys(G.skills))if(G.canLearn(s,k))
  s.skill[k]=Math.min(band===1?3:2,G.skillRankCap(s,G.skills[k]));
 if(path==='summoner'){
  const id=G.grantPet(s,'wolf');
  Object.assign(s.pets[id],{lv:Math.max(1,lv-(band===1?0:8)),stage:lv>=100?3:2,plus:band});
  assert(G.assignPet(s,id,'active'));
 }
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 const q=G.load(JSON.stringify(s));assert(q,'legal comparison fixture');
 return q;
}
function fight(G,s,row,code){
 assert(G.start(s,row.boss));G.vfxObserve(s);
 const f=s.fight,eligible=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k));
 const skills=['ward','drain','curse',...eligible.filter(k=>k.startsWith('sig_')),'huntcall','calamity','frenzy',...eligible.filter(k=>k.startsWith('legend_')),'cleave','bolt'];
 const random=seed(code),max=f.maxHp||f.hp;
 let t=0,procs=0,procDamage=0;
 for(;s.fight&&t<480;t++){
  if(s.hp/G.maxHp(s)<.35)G.potion(s);
  for(const k of (f.telegraph>0?['stun',...skills]:skills))
   if((k!=='ward'||s.hp/G.maxHp(s)<.8||f.telegraph>0)&&(k!=='drain'||s.hp/G.maxHp(s)<.8))G.cast(s,k,random);
  if(s.fight)G.tick(s,random,.25);
  for(const event of G.vfxDrain(s))if(event.target==='enemy'&&event.skillId?.startsWith('fate:')){procs++;procDamage+=event.amount||0;}
 }
 return {result:s.fight?'timeout':s.kills>0?'win':'loss',seconds:t/4,bossRemaining:+(f.hp/max*100).toFixed(2),playerRemaining:+(s.hp/G.maxHp(s)*100).toFixed(2),procDamage,procs};
}
const rows=[];
for(const row of builds)for(const band of [0,1])for(const code of [31,73,137]){
 const reference=fight(A,build(A,row,band,false),row,code);
 const control=fight(B,build(B,row,band,false),row,code);
 const withoutPhases=fight(isolated,build(isolated,row,band,false),row,code);
 assert.deepEqual(withoutPhases,reference,row.spec+' ordinary equipment parity before phases');
 assert.deepEqual(control,fight(P,build(P,row,band,false),row,code),row.spec+' ordinary equipment parity with phases');
 assert.equal(control.procs,0);assert.equal(control.procDamage,0);
 const olderUnique=fight(A,build(A,row,band,true),row,code);
 const updatedUnique=fight(B,build(B,row,band,true),row,code);
 rows.push({spec:row.spec,boss:row.boss,gear:band===1?'medium':'low',seed:code,withoutPhases,control,olderUnique,updatedUnique});
}
const modes=['control','olderUnique','updatedUnique'];
const summary=Object.fromEntries(modes.map(x=>[x,{
 wins:rows.filter(r=>r[x].result==='win').length,
 timeouts:rows.filter(r=>r[x].result==='timeout').length,
 minSeconds:Math.min(...rows.map(r=>r[x].seconds)),
 minWinSeconds:Math.min(...rows.filter(r=>r[x].result==='win').map(r=>r[x].seconds)),
 procDamage:rows.reduce((n,r)=>n+r[x].procDamage,0),
 medianBossRemaining:rows.map(r=>r[x].bossRemaining).sort((a,b)=>a-b)[Math.floor(rows.length/2)]
}]));
console.log(JSON.stringify({base,phases,gameSHA256:hash(html),comparisons:rows.length,summary,rows},null,2));
