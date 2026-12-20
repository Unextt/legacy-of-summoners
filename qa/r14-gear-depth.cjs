'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {get,loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const base='2a07a6cc86b9f3c8d79df29e67afece465e21f83';
const A=loadEngine(get(base));
const plain=x=>JSON.parse(JSON.stringify(x));

async function run(){
 const G=process.argv.includes('--source')?(await import('../src/core/game.mjs')).Game:loadEngine(fs.readFileSync(GAME));
 const id='art_a04_weapon_05', keys=['accuracy','critMult','leech'];
 const profiles=[['mage','pyro'],['warrior','guardian'],['summoner','beast']];
 const fixture=(g,path='mage',spec='pyro')=>{
  const s=g.fresh('R1.4 gear fixture','shadow');
  s.lv=80;s.path=path;s.spec=spec;s.jlv=20;s.hp=g.maxHp(s);s.mp=g.maxMp(s);
  s.gold=100000;s.cubes=70;s.armorCubes=70;
  assert.equal(g.grantGear(s,id),id);
  const a=s.items[id];Object.assign(a,{rarity:3,plus:9,grade:2,temper:0,favorite:true,mastery:{},affix:'plain',lines:keys.map(key=>({key,roll:100}))});
  assert(g.Loot32.valid(a,g.gearFor(id)));
  assert(g.equip(s,id));return s;
 };
 const before=fixture(A),oldModel=A.gearFor(id);
 const after=G.load(JSON.stringify(before));assert(after,'pilot save loads in progression branch');
 const newModel=G.gearFor(id), a=after.items[id];
 assert.equal(newModel.lv,80);assert.equal(newModel.rank,4);
 assert.deepEqual(plain(a),plain(before.items[id]),'item IDs, rolls, plus, quality and grade unchanged');
 const sample=Object.fromEntries(keys.map(key=>[key,[A.Loot32.item(before.items[id],oldModel,key),G.Loot32.item(a,newModel,key)]]));
 for(const [key,[x,y]] of Object.entries(sample))assert(y>x*2,key+' substantial improvement');
 for(const g of Object.values(G.gear))for(const k of G.Loot32.pools[g.slot]){
  for(let q=1;q<=4;q++)assert(G.Loot32.amount(g,k,q,100)<G.Loot32.amount(g,k,q+1,100),g.name+' rarity ordering for '+k);
  assert(G.Loot32.amount(g,k,3,100,true)>G.Loot32.amount(g,k,3,100,false),g.name+' focus');
 }
 // The same item's real attack/defense formula applies milestones to legacy
 // items and the exact numerical result is visible in the equip breakdown.
 const s=fixture(G);
 const steps=(id,stat,values)=>values.map(i=>{s.items[id].plus=i;return G.itemBonus(s,id,stat);});
 const armor=G.grantGear(s,'robe');assert(armor);
 const weaponSteps=steps(id,'atk',[3,4,5,8,9,10,13,14,15,18,19,20]);
 assert(weaponSteps[2]-weaponSteps[1]>weaponSteps[1]-weaponSteps[0]);
 assert(weaponSteps[5]-weaponSteps[4]>weaponSteps[4]-weaponSteps[3]);
 assert(weaponSteps[8]-weaponSteps[7]>weaponSteps[7]-weaponSteps[6]);
 assert(weaponSteps[11]-weaponSteps[10]>weaponSteps[10]-weaponSteps[9]);
 const midArmor=Object.keys(G.gear).find(id=>G.gear[id].slot==='armor'&&G.gear[id].lv>=20&&!G.gear[id].dropOnly);
 assert(midArmor&&G.grantGear(s,midArmor));
 const armorSteps=steps(midArmor,'def',[3,4,5]);assert(armorSteps[2]-armorSteps[1]>armorSteps[1]-armorSteps[0]);

 const signature=['def','attackSpeed','castSpeed','evasion','crit','leech','accuracy','pet'];
 const wingRows=[];
 for(let i=0;i<8;i++){
  const first=G.Echo.wingBonuses({lv:8},'w0-'+i);
  const rare=G.Echo.wingBonuses({lv:35},'w2-'+i);
  const end=G.Echo.wingBonuses({lv:150},'w5-'+i);
  assert(Object.hasOwn(first,signature[i]));assert(first[signature[i]]>0);
  assert(first[signature[i]]<rare[signature[i]]&&rare[signature[i]]<end[signature[i]]);
  assert.deepEqual(plain(G.Echo.wingBonuses({lv:34},'w2-'+i)),{});
  assert.equal(G.Echo.catalog['w0-'+i].role.length,2);
  wingRows.push([signature[i],first[signature[i]],rare[signature[i]],end[signature[i]]]);
 }
 const buildRows=[];
 for(const [path,spec] of profiles){
  const t=fixture(G,path,spec),j={mage:2,warrior:0,summoner:7}[path],name='w3-'+j;
  const before=G.stats(t);const wing='x'+t.echo.seq++;
  t.echo.items[wing]={model:name,effects:[],locked:false,stored:false};
  assert(G.Echo.equip(t,wing),name+' equip');
  const armed=G.stats(t);
  if(path==='mage'){
   assert(armed.castSpeed>before.castSpeed);assert(G.castTime(t,'bolt')<G.castTime({...t,echo:{...t.echo,worn:{...t.echo.worn,wing:null}}},'bolt'));
  }
  if(path==='warrior')assert(armed.def>before.def);
  if(path==='summoner'){
   const pet=G.grantPet(t,'wolf');assert(G.assignPet(t,pet,'active'));assert(G.start(t,'wolf'));
   const e=G.enemies.find(e=>e.id===t.fight.id);
   assert(G.Echo.raw(t,100,false,pet,e)>100);t.fight=null;
  }
  const b=G.load(JSON.stringify(t));assert(b&&b.echo.worn.wing===wing&&b.echo.items[wing].model===name);
  buildRows.push([path,name,G.Echo.stat(t,signature[j])]);
 }
 // A six-piece mono-stat build must beat the old applied cap while still
 // diminishing: this covers the gap between a stronger tooltip and a faster cast.
 const mechanics=fixture(G);
 const wing='x'+mechanics.echo.seq++;
 const choose=j=>{
  if(mechanics.echo.worn.wing===wing)assert(G.Echo.equip(mechanics,wing));
  mechanics.echo.items[wing]={model:'w3-'+j,effects:[],locked:false,stored:false};
  assert(G.Echo.equip(mechanics,wing));
 };
 const bare=G.stats(mechanics);
 choose(1);assert(G.battleInterval(mechanics)<bare.interval,'tempo grows through auto interval');
 choose(3);assert(G.combatTraits(mechanics).evasion>bare.evasion,'dodge grows in live traits');
 choose(4);assert(G.stats(mechanics).crit>bare.crit,'crit grows through live crit chance');
 choose(6);assert(G.combatTraits(mechanics).accuracy>bare.accuracy,'accuracy grows in live traits');
 choose(5);assert(G.start(mechanics,'wolf'));mechanics.hp=G.maxHp(mechanics)/2;
 const hp=mechanics.hp;G.Echo.hit(mechanics,mechanics.fight,1000,false,null);assert(mechanics.hp>hp,'sustain acts on hero hits');
 const focusRows=[];
 for(const [key,path,spec] of [['castSpeed','mage','pyro'],['attackSpeed','warrior','guardian'],['petPct','summoner','beast']]){
  const t=G.fresh('R1.4 six slots focus','shadow');Object.assign(t,{lv:80,path,spec,jlv:20});t.hp=G.maxHp(t);t.mp=G.maxMp(t);
  const oldCap=A.Loot32.stats[key].cap, d=G.Loot32.stats[key];
  for(const slot of d.slots){
   const model=Object.keys(G.gear).filter(k=>{const x=G.gear[k];return x.art32&&x.slot===slot&&x.lv<=80&&x.profile!==key;}).sort((x,y)=>G.gear[y].lv-G.gear[x].lv)[0];
   assert(model&&G.grantGear(t,model)===model,slot+' test piece');
   const a=t.items[model],g=G.gear[model];
   Object.assign(a,{rarity:3,plus:5,temper:0,mastery:{},affix:'plain',lines:[key,...G.Loot32.pools[g.slot].filter(k=>k!==key&&k!==g.profile)].slice(0,3).map(k=>({key:k,roll:100}))});
   assert(G.Loot32.valid(a,g));assert(G.equip(t,model));
  }
  const old=A.load(JSON.stringify(t));assert(old);
  const raw=G.Loot32.totals(t)[key],applied=G.Loot32.stat(t,key),oldApplied=A.Loot32.stat(old,key);
  const val=(g,s)=>key==='petPct'?g.petPower(s):g.combatTraits(s)[key];
  assert(raw>oldCap);assert(applied>oldCap);
  if(d.cap===null)assert.equal(applied,raw);else assert(applied<raw&&applied<=d.cap);
  assert(val(G,t)>val(A,old),key+' affects combat engine');
  assert.equal(G.Loot32.stat(t,key,{[key]:1e3}),d.cap??1e3);
  focusRows.push({key,oldApplied,raw,applied,liveBefore:val(A,old),liveAfter:val(G,t)});
 }
 const q=fixture(G);const copy=structuredClone(q.items[id].lines);
 assert.equal(G.Loot32.offer(q,id,'all',0,[0],'magic'),false);
 assert(G.Loot32.offer(q,id,'roll',1));
 assert.equal(q.items[id].replaceLine,undefined);
 assert.deepEqual(plain(q.items[id].proposal.filter((_,i)=>i!==1)),plain(copy.filter((_,i)=>i!==1)));
 assert(G.Loot32.decide(q,id,false));assert.deepEqual(plain(q.items[id].lines),plain(copy));
 // Same models, item rarity, plus, grades, normalized rolls, set and build;
 // only which properties the player selected differs.
 const critRows=[], critRanges={};
 for(const k of ['crit','critMult']){
  const d=G.Loot32.stats[k];assert.equal(d.cap,null);
  critRanges[k]=[d.minRoll,d.maxRoll].map(roll=>G.Loot32.amount(newModel,k,3,roll,true));
 }
 const stage=(spec,favorsCrit)=>{
  const t=G.fresh('R1.4 crit arena fixture','shadow');
  Object.assign(t,{lv:80,path:'warrior',spec,jlv:30,jp:30000,potions:2});
  t.bosses=G.enemies.filter(e=>e.lv<=80&&e.boss&&!e.dungeonOnly).map(e=>e.id);
  for(const slot of Object.keys(G.slots)){
   const need=['crit','critMult'].filter(k=>G.Loot32.pools[slot].includes(k));
   const model=Object.keys(G.gear).filter(k=>{const x=G.gear[k];return x.art32&&x.slot===slot&&x.lv<=80&&!need.includes(x.profile);}).sort((x,y)=>G.gear[y].lv-G.gear[x].lv)[0];
   assert(model&&G.grantGear(t,model)===model);
   const item=t.items[model],g=G.gear[model];
   const pool=G.Loot32.pools[slot].filter(k=>k!==g.profile&&!need.includes(k));
   const wants=['hpPct','evasion','heal','leech','mpPct','regen','attackSpeed','castSpeed','accuracy','petPct'];
   const other=wants.filter(k=>pool.includes(k));
   const pick=(favorsCrit?[...need,...other]:other).slice(0,3);
   Object.assign(item,{rarity:3,plus:10,temper:0,mastery:{},affix:'plain',lines:pick.map((key,i)=>({key,roll:[88,81,75][i]}))});
   assert(G.Loot32.valid(item,g));assert(G.equip(t,model));
  }
  for(const k of ['ward','stun','curse','drain','cleave',spec==='assassin'?'sig_assassin':'bastion'])for(let i=0;i<3;i++)assert(G.learn(t,k));
  t.hp=G.maxHp(t);t.mp=G.maxMp(t);return t;
 };
 const runBattle=(seed,saved,enemy,g)=>{
  const hero=g.load(JSON.stringify(saved));
  let seedState=seed, hits=0, critical=0, gross=0;
  const rng=()=>((seedState=(Math.imul(seedState,1664525)+1013904223)>>>0)/4294967296);
  assert(hero&&g.start(hero,enemy));
  g.vfxObserve(hero);
  const maxHp=g.maxHp(hero);
  for(let n=0;hero.fight&&n<180*4;n++){
   if(hero.fight?.telegraph>0)g.cast(hero,'stun',rng);
   if(hero.fight?.telegraph>0)g.cast(hero,'ward',rng);
   if(hero.fight&&hero.hp<maxHp*.65){
    g.cast(hero,'drain',rng);
    if(hero.fight)g.cast(hero,saved.spec==='guardian'?'bastion':'ward',rng);
   }
   if(hero.fight&&hero.hp<maxHp*.3&&hero.potions)g.potion(hero);
   for(const k of ['curse','sig_assassin','cleave'])if(hero.fight&&hero.mp>g.maxMp(hero)*.25)g.cast(hero,k,rng);
   if(hero.fight)g.tick(hero,rng,.25);
   for(const event of g.vfxDrain(hero))if(event.type==='hit'&&event.source==='hero'&&event.target==='enemy'&&event.rolled>0){
    hits++;critical+=event.crit?1:0;gross+=event.rolled;
   }
  }
  const r=g.battleReport(hero).last??g.battleReport(hero).current;
  assert(r&&hits>0&&gross>0);
  return {hits,critical,gross,seconds:r.seconds,result:r.result||'timeout',total:r.total,remainingHp:hero.hp};
 };
 for(const spec of ['assassin','guardian']){
  const crit=stage(spec,true), guard=stage(spec,false), a=G.stats(crit), b=G.stats(guard);
  // Both six-piece fixtures can reach the gear-only HP cap; sustain must still buy real combat defences.
  assert(a.crit>b.crit+.15&&a.critMult>b.critMult+.20&&G.maxHp(guard)>=G.maxHp(crit));
  assert(G.combatTraits(guard).evasion>G.combatTraits(crit).evasion&&G.Loot32.stat(guard,'leech')>G.Loot32.stat(crit,'leech'),'defensive roll trade-off');
  for(const k of ['owned','weapon','armor','extraGear','skill','lv','jp'])assert.deepEqual(plain(crit[k]),plain(guard[k]));
  for(const id of crit.owned)assert.deepEqual(crit.items[id].lines?.map(x=>x.roll),guard.items[id].lines?.map(x=>x.roll));
  for(const enemy of ['frostking','glassking']){
   const fightRows=[];
   for(const [name,save,engine] of [['sustain',guard,G],['crit',crit,G],['oldCrit',crit,A]]){
    const rr=[420,15327,7727].map(seed=>runBattle(seed,save,enemy,engine)),sum=k=>rr.reduce((n,x)=>n+x[k],0);
    fightRows.push({name,critRate:sum('critical')/sum('hits'),damagePerHit:sum('gross')/sum('hits'),runs:rr.map(r=>[r.result,r.seconds,r.total])});
   }
   assert(fightRows[1].critRate>fightRows[0].critRate+.07&&fightRows[1].damagePerHit>fightRows[0].damagePerHit*1.1,spec+' combat crit payoff');
   critRows.push({spec,enemy,stats:[a.crit,a.critMult,b.crit,b.critMult],heroHp:[G.maxHp(crit),G.maxHp(guard)],fightRows});
  }
 }
 // Finite endgame saturation remains in combat, not on the artifacts.
 const end=G.fresh('crit cap','shadow');Object.assign(end,{lv:150,path:'warrior',spec:'assassin',jlv:50});
 for(const slot of G.Loot32.stats.crit.slots){
  const [id,g]=Object.entries(G.gear).filter(([id,g])=>g.art32&&g.slot===slot&&g.lv===150&&g.profile!=='crit').at(-1);
  assert.equal(G.grantGear(end,id),id);
  const a=end.items[id];
  Object.assign(a,{rarity:5,mastery:{},affix:'plain',temper:0,lines:['crit',...G.Loot32.pools[g.slot].filter(k=>k!=='crit'&&k!==g.profile)].slice(0,5).map(key=>({key,roll:100}))});
  assert(G.Loot32.valid(a,g));assert(G.equip(end,id));
 }
 const endCrit={rawFromGear:G.Loot32.stat(end,'crit'),effective:G.stats(end).crit};
 assert(endCrit.rawFromGear>40&&endCrit.effective===.75);
 console.log('PASS gear depth',JSON.stringify({sample,weaponSteps,armorSteps,wingRows,buildRows,focusRows,critRanges,critRows,endCrit}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
