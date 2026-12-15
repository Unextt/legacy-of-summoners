'use strict';
// A separate pass over current cross-catalog relationships. Never write game data.
function validate(G,base,paths){
 const errors=[],has=(o,k)=>Object.hasOwn(o,k);
 function check(ok,id,reason){if(!ok)errors.push(id+' — '+reason)}
 const range=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const unique=(ids,path)=>{
  const seen=new Set();
  for(const id of ids){check(!seen.has(id),path+'/'+id,'duplicate ID');seen.add(id)}
 };
 for(const [path,get] of Object.entries({
  gear:g=>g.gear,skills:g=>g.skills,talents:g=>g.Talent.catalog,pets:g=>g.pets,
  companion:g=>g.Companions.models,echo:g=>g.Echo.catalog,aura:g=>g.Aura.catalog,
  stones:g=>g.stoneTypes,sets:g=>g.Loot32.catalog,quests:g=>g.quests
 })){
  const current=get(G);
  for(const id of Object.keys(get(base)))check(has(current,id),path+'/'+id,'missing stable ID');
 }
 unique(G.FateCatalog.map(x=>x.id),'FateCatalog');
 for(const m of G.FateCatalog){
  const p='FateCatalog/'+m.id,entry=m.owner==='pet'?G.Companions.models[m.id]:G.gear[m.id]?.fate;
  check(entry&&entry.effect===m.effect&&entry.source===m.source&&entry.pct===m.pct,p,'model binding');
  check(has(G.FateEffects,m.effect)&&m.pct>0&&Number.isFinite(m.pct),p,'invalid effect '+m.effect);
  check(has(G.FateChances,m.source)&&range(m.level,1,G.MAX_LEVEL),p,'level or source');
 }
 for(const [id,g] of Object.entries(G.gear)){
  check(g.name&&has(G.slots,g.slot)&&range(g.lv,1,G.MAX_LEVEL),'gear/'+id,'name, slot or level');
  if(g.family)check(has(G.Loot32.catalog,g.family),'gear/'+id,'set '+g.family);
  if(g.profile)check(has(G.Loot32.stats,g.profile),'gear/'+id,'stat '+g.profile);
  const model=g.fate?.baseModel||g.baseModel;
  if(model)check(G.gear[model]?.slot===g.slot,'gear/'+id,'base '+model);
 }
 for(const [id,set] of Object.entries(G.Loot32.catalog)){
  unique(set.tiers.map(t=>t.count),'set/'+id);
  for(const t of set.tiers)check(range(t.count,1,6)&&has(G.Loot32.stats,t.stat)&&Number.isFinite(t.value),'set/'+id,'tier '+t.count);
 }
 for(const [id,x] of Object.entries(G.Talent.catalog)){
  const parent=G.Talent.catalog[x.requires];
  check(x.id===id&&has(G.specs,x.spec)&&range(x.lv,1,150)&&x.cost.every(n=>n>0),'talent/'+id,'spec, level or cost');
  if(x.requires)check(parent?.spec===x.spec&&parent.tier<x.tier,'talent/'+id,'prerequisite '+x.requires);
 }
 for(const [id,x] of Object.entries(G.skills))check(Number.isFinite(x.cd)&&x.cd>=0&&(!x.spec||has(G.specs,x.spec)),'skill/'+id,'cooldown or spec');
 for(const [id,x] of Object.entries(G.Echo.catalog))check(x.id===id&&['relic','wing'].includes(x.slot)&&range(x.tier,0,5)&&(!x.fixed||has(G.Echo.effects,x.fixed)),'echo/'+id,'slot, tier or effect');
 for(const [id,x] of Object.entries(G.stoneTypes))check(range(x.quality,0,5)&&Number.isFinite(x.value)&&x.value>0,'stone/'+id,'quality or value');
 for(const id of Object.keys(G.pets))check(has(G.petMeta,id)&&has(G.petRules,id),'pet/'+id,'metadata or combat rules');
 const catalog=G.Aura.catalog,chest=G.Aura.chest;
 check(chest.weights.length===6&&chest.weights.every(x=>Number.isFinite(x)&&x>0)&&Math.abs(chest.weights.reduce((a,b)=>a+b,0)-100)<1e-8,'Aura/chest','weights');
 for(const [id,x] of Object.entries(catalog)){
  check(x.id===id&&range(x.tier,0,5)&&x.name,'Aura/'+id,'id, name or tier');
  check(x.source==='arena'?x.pct===0&&G.WorldArena.tiers.some(t=>t.id===x.rank):x.source==='chest'&&['xp','gold'].includes(x.stat)&&x.pct===G.Aura.bonuses[x.tier],'Aura/'+id,'source or bonus');
  for(const suffix of ['.png','-icon.png'])check(paths.has('assets/auras/'+id+suffix),'Aura/'+id+suffix,'offline path or case');
 }
 for(const tier of chest.weights.keys())check(Object.values(catalog).some(x=>x.tier===tier&&x.source==='chest'),'Aura/chest/'+tier,'empty pool');
 return errors;
}
module.exports=validate;
