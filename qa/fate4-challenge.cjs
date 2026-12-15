const assert=require('node:assert/strict'),fs=require('node:fs');
const {G,make,builds,seed,rotate}=require('./v018-rifts-balance.cjs');
const {get,loadEngine}=require('./merge-pwa-fixture.cjs');
const old=loadEngine(get('05a47d4d8a39832704d69c544965c8285ad1b094'));
const rows=[],legacy=[];
function fight(g,s,e,code){
  const r=seed(code),kills=s.kills,potions=s.potions,trace=[];
  s.hp=g.maxHp(s);s.mp=g.maxMp(s);s.auto=false;s.pendingLoot=null;
  assert(g.start(s,e.id),'start '+e.id);
  let ticks=0,damage=0;
  while(s.fight&&ticks<1440){
    if(ticks%4===0)rotate(g,s,r);
    if(!s.fight)break;
    g.tick(s,r,.25);ticks++;
    trace.push([s.hp,s.mp,s.fight?.hp??null,s.fight?.shield??null,s.fight?.elapsed??null]);
  }
  return {win:s.kills>kills,timeout:!!s.fight,seconds:ticks/4,potionsUsed:Math.max(0,potions-s.potions),hp:s.hp,mp:s.mp,enemyHp:s.fight?.hp??null,trace};
}
function light(x){const {trace,...v}=x;return v;}
function load(g,s){const q=g.load(JSON.stringify(s));assert(q,'profile load');return q;}
function enemy(lv,boss){return G.enemies.filter(e=>!!e.boss===boss&&!e.dungeonOnly&&e.lv<=lv).sort((a,b)=>b.lv-a.lv)[0];}
function wear(s,id,model,rarity,band){
  const k=G.grantGear(s,model,()=>.75,true,{lv:G.gear[model].lv,boss:true});
  assert(k&&G.equip(s,k),id+' equip '+model);
  Object.assign(s.items[k],{rarity,mastery:{},affix:'plain',plus:[0,5,10][band],grade:[1,4,8][band]});
}
for(const [i,b] of builds.entries())for(const lv of [50,150]){
  const a=make(old,lv,b,1,i),e=enemy(lv,true);
  const x=fight(old,load(old,a),e,100+i),y=fight(G,load(G,a),e,100+i);
  assert.deepEqual(JSON.parse(JSON.stringify(x.trace)),JSON.parse(JSON.stringify(y.trace)),b.spec+' '+lv+' legacy trace');
  assert.equal(x.win,y.win);legacy.push({spec:b.spec,lv,...light(y)});
}
const bySpec=n=>builds.findIndex(b=>b.spec===n);
for(const [i,a] of G.FateCatalog.filter(x=>x.owner==='hero').entries()){
  const m=G.gear[a.id],effect=a.effect;
  let index=i%builds.length;
  if(a.form==='blade')index=bySpec(effect==='bleedDamage'||effect==='seriesEcho'?'assassin':'ravager');
  if(a.form==='staff')index=bySpec(effect==='petSkillDamage'?'beast':effect==='burnDamage'?'pyro':effect==='frostDamage'?'frostseer':'chaos');
  if(effect==='seriesEcho'||effect==='evadeDamage')index=bySpec('assassin');
  if(effect==='dualPetDamage'||effect==='petSkillDamage')index=bySpec('beast');
  if(effect==='burnDamage')index=bySpec('pyro');
  if(effect==='frostDamage')index=bySpec('frostseer');
  if(effect==='bleedDamage')index=bySpec('assassin');
  const build=builds[index]||builds[i%builds.length];
  for(const band of [0,1])for(const seedIndex of [0,1]){
      const boss=true;
    const p=make(G,a.level,build,band,index);
      // Less developed equipment and limited consumables; no modification of enemies.
      p.potions=band?2:0;
      for(const k of G.equipped(p)){p.items[k].plus=0;p.items[k].grade=1;}
      const e=G.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=a.level+14&&G.openZone(p,e.zone)).sort((a,b)=>b.lv-a.lv)[0]||enemy(a.level,true);
      const ordinary=load(G,p),unique=load(G,p);
    wear(ordinary,a.id,m.fate.baseModel,a.rarity,band);
    wear(unique,a.id,a.id,a.rarity,band);
    assert(G.FateCombat.bonuses(unique)[effect]>0);
    const code=10000+i*19+band*2+seedIndex;
    const x=fight(G,ordinary,e,code),y=fight(G,unique,e,code);
    rows.push({id:a.id,effect,spec:build.spec,band,seedIndex,level:a.level,enemy:e.id,enemyLevel:e.lv,ordinary:light(x),unique:light(y)});
  }
}
assert.equal(rows.length,288);assert.equal(legacy.length,30);
const summary={pairs:rows.length,legacy:legacy.length,ordinaryWins:rows.filter(r=>r.ordinary.win).length,uniqueWins:rows.filter(r=>r.unique.win).length,improvedWins:rows.filter(r=>!r.ordinary.win&&r.unique.win).length,lostWins:rows.filter(r=>r.ordinary.win&&!r.unique.win).length,timeouts:rows.filter(r=>r.ordinary.timeout||r.unique.timeout).length,scope:'paired challenge bosses, restricted consumables and lower budget, equal comparison-slot rarity/forge, two seeds; not final live balance'};
fs.mkdirSync('qa-output/fate4',{recursive:true});fs.writeFileSync('qa-output/fate4/balance.json',JSON.stringify({summary,legacy,rows},null,2));
const perItem=G.FateCatalog.filter(x=>x.owner==='hero').map(x=>{const r=rows.filter(v=>v.id===x.id);return {id:x.id,wonMore:r.filter(v=>!v.ordinary.win&&v.unique.win).length,lostMore:r.filter(v=>v.ordinary.win&&!v.unique.win).length,fasterBothWin:r.filter(v=>v.ordinary.win&&v.unique.win&&v.unique.seconds<v.ordinary.seconds).length,slowerBothWin:r.filter(v=>v.ordinary.win&&v.unique.win&&v.unique.seconds>v.ordinary.seconds).length};});
fs.writeFileSync('qa-output/fate4/balance.json',JSON.stringify({summary,legacy,rows,perItem},null,2));
assert.equal(summary.ordinaryWins,69,'ordinary baseline must remain identical');
assert(summary.uniqueWins>=70,'candidate must not regress total unique wins');
assert(summary.uniqueWins<=90,'review if challenge wins increase by more than 20 over prior candidate');
console.log(JSON.stringify(summary));console.log('PER ITEM',JSON.stringify(perItem));console.log('RING',JSON.stringify(rows.filter(r=>r.id==='fate_hero_ring_08')));
