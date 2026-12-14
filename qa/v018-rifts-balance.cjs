'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {loadEngine,GAME,get,T}=require('./merge-pwa-fixture.cjs');
const stable='b672652d5cd1406b01ebf578c1ff9a44146f32b3';
const G=loadEngine(fs.readFileSync(GAME)), A=loadEngine(get(stable));
const builds=Object.entries(G.paths).flatMap(([path,p])=>p.specs.map(spec=>({path,spec})));
const seed=n=>()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};
const rnd=n=>Math.round(n*100)/100;
function make(Game,lv,{path,spec},band,i) {
  const s=Game.fresh('Разлом QA',Object.keys(Game.races)[i%3]);
  s.lv=lv;s.jlv=lv>=50?50:20;s.path=path;s.spec=lv>=50?spec:null;
  s.bosses=Game.enemies.filter(e=>e.boss&&!e.dungeonOnly&&e.lv<=lv).map(e=>e.id);
  s.gold=100000;s.jp=50000;s.potions=band===0?8:band===1?14:20;
  const random=seed(i+1);
  for(const slot of Object.keys(Game.slots)){
    const model=Object.entries(Game.gear).filter(([id,g])=>g.slot===slot&&g.lv<=s.lv&&!g.dropOnly&&id!=='twig'&&(slot!=='weapon'||(path==='warrior'?id.includes('blade'):id.includes('staff'))))
      .sort((a,b)=>b[1].lv-a[1].lv||b[1].price-a[1].price)[0]?.[0];
    if(!model)continue;
    const id=Game.grantGear(s,model,random);
    assert(Game.equip(s,id));
    Object.assign(s.items[id],{rarity:[0,2,4][band],plus:[0,5,10][band],grade:[1,4,8][band]});
  }
  if(band){
    const kinds=band===2?lv>=110?['wyrm','seraph','titan','cerberus']:['starbat','mistlynx','iceowl','ironboar']:['wolf','fairy','skel'];
    const pet=Game.grantPet(s,kinds[i%kinds.length]);
    Object.assign(s.pets[pet],{lv,stage:lv>=100?3:lv>=50?2:1,plus:band,
      gear:{weapon:band+1,armor:band}});
    assert(Game.assignPet(s,pet,'active'));
    if(band===2&&lv>=50)Game.Echo.changeQuality(s,pet,2);
  }
  const cards=Object.keys(Game.bossCards).filter(k=>Game.enemies.find(e=>e.id===k).lv<=lv);
  s.bossCards=band===0?[]:band===1?cards.slice(0,4):cards;
  if(s.bossCards.length)assert(Game.equipBossCard(s,s.bossCards[i%s.bossCards.length]));
  for(const k of Object.keys(Game.skills))if(Game.canLearn(s,k))s.skill[k]=Math.min(Game.skills[k].legend?Game.skillRankCap(s,Game.skills[k]):5,2+band+(lv>=50?1:0));
  const skills=Object.keys(Game.skills).filter(k=>s.skill[k]&&Game.canLearn(s,k));
  const priority=['stun','ward','drain','spiritward','renewal',...skills.filter(k=>k.startsWith('sig_')),'bolt',...skills];
  s.farm.skills=[...new Set(priority)].filter(k=>skills.includes(k));
  s.combatAuto.enabled=false;s.petMode='auto';
  s.hp=Game.maxHp(s);s.mp=Game.maxMp(s);
  return s;
}
function stone(Game,s,tier,rarity,code,theme){
  const x={id:s.rifts.seq++,seed:code,rarity,tier,theme,stored:false};
  s.rifts.stones.push(x);return x;
}
function xp(Game,s){let n=s.xp;for(let lv=1;lv<s.lv;lv++)n+=Game.need({lv});return n;}
function rotate(Game,s,random){
  if(s.hp/Game.maxHp(s)<=.45)Game.potion(s);
  for(const k of s.farm.skills){
    if(k==='stun'&&!s.fight.telegraph)continue;
    if(['drain','renewal','spiritward'].includes(k)&&s.hp/Game.maxHp(s)>.7)continue;
    if(Game.cast(s,k,random))break;
  }
}
function scenario(Game,s,role,x,random,manual){
  const coins=s.gold,jp=s.jp,exp=xp(Game,s),potions=s.potions,kills=s.kills,owned=s.owned.length;
  const encounters=[];
  if(role==='rift'){assert(Game.Rifts.enter(s,x.id));s.rifts.auto=!manual;}
  else if(role==='dungeon'){assert(Game.enterDungeon(s,x.id));}
  else if(role==='hunt'){assert(Game.start(s,x.id));}
  let previous=null,elapsed=0,consumed=0;
  while(elapsed<2400){
    if(role==='rift'&&!s.run||role==='dungeon'&&!s.run||role==='hunt'&&!s.fight&&elapsed)break;
    if(!s.fight){
      if(role==='rift')Game.Rifts.advance(s);
      if(role==='dungeon'&&!Game.nextRoom(s))break;
      if(!s.fight){elapsed+=.25;Game.tick(s,random,.25);continue;}
    }
    if(previous!==s.fight){
      previous=s.fight;
      const type=role==='rift'?Game.Rifts.current(s).kind:Game.enemies.find(e=>e.id===previous.id).boss?'boss':'normal';
      encounters.push({kind:type,seconds:0,id:previous.id});
    }
    const oldPotions=s.potions;
    if((manual||role!=='rift')&&elapsed%1===0)rotate(Game,s,random);
    Game.tick(s,random,.25);
    consumed+=Math.max(0,oldPotions-s.potions);
    encounters.at(-1).seconds+=.25;
    elapsed+=.25;
  }
  const win=role==='rift'?s.rifts.last?.status==='Победа':role==='dungeon'?!!s.clears[x.id]:s.kills>kills;
  return {win,seconds:elapsed,gold:s.gold-coins,jp:s.jp-jp,xp:xp(Game,s)-exp,potions:consumed,
    netPotions:s.potions-potions,gear:s.owned.length-owned,loot:role==='rift'?s.rifts.last?.loot||{}:{},encounters};
}
function summary(rows){
  const total=k=>rows.reduce((n,x)=>n+(x[k]||0),0);
  const per=k=>rnd(3600*total(k)/Math.max(1,total('seconds')));
  const wins=rows.filter(x=>x.win);
  const combat=kind=>{const b=wins.flatMap(x=>x.encounters.filter(e=>e.kind===kind));return b.length?rnd(b.reduce((n,e)=>n+e.seconds,0)/b.length):null;};
  return {runs:rows.length,wins:wins.length,winPct:rnd(wins.length*100/rows.length),seconds:rnd(total('seconds')/rows.length),
    goldHour:per('gold'),jpHour:per('jp'),xpHour:per('xp'),gearHour:per('gear'),potionsHour:per('potions'),
    normalSeconds:combat('normal'),eliteSeconds:combat('elite'),bossSeconds:combat('boss'),
    loot:Object.fromEntries(['boss','echo','stone','pet','gear','stage'].map(k=>[k,rows.filter(x=>x.loot[k]).length]))};
}
function run(){
  const rows=[],references=[];
  for(const [i,build] of builds.entries()){
    for(const tier of [0,2,4,6,7]){
      const lv=G.Rifts.levels[tier],theme=Object.values(G.Rifts.themes).filter(t=>t.tier<=tier);
      for(const band of [0,1,2]){
        const rarities=tier===0?[0,1,2]:tier===2?[0,2,4]:[1,3,5];
        if(process.argv.includes('--quick')&&i%5!==0)continue;
        for(const [j,rarity] of rarities.entries()){
          const s=make(G,lv,build,band,i);s.rifts.highest=tier-1;
          const code=(i+1)*71917+tier*9737+band*697+j*317;
          const x=stone(G,s,tier,rarity,code,theme[(i+tier*3+j)%theme.length].id);
          const manual=(i+tier+band+j)%2===0;
          rows.push({build:build.spec,tier,lv,band,rarity,manual,theme:x.theme,mods:G.Rifts.modifiers(x).map(m=>m.id),...scenario(G,s,'rift',x,seed(code),manual)});
        }
      }
    }
    if(process.argv.includes('--quick')&&i%5!==0)continue;
    for(const lv of [18,50,110,150]){
      const e=A.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv<=lv).at(-1);
      const d=Object.entries(A.dungeons).filter(([,d])=>d.lv<=lv&&!d.requires).sort((a,b)=>b[1].lv-a[1].lv)[0];
      for(const role of ['hunt','dungeon']){
        const fixture=make(A,lv,build,1,i),x={id:role==='hunt'?e.id:d[0]};
        const before=scenario(A,fixture,role,x,seed(i+19),true);
        const after=scenario(G,make(G,lv,build,1,i),role,x,seed(i+19),true);
        assert.deepEqual({...after,loot:{}},{...before,loot:{}},`stable encounter changed ${role} ${lv} ${build.spec}`);
        references.push({role,lv,build:build.spec,...before});
      }
    }
  }
  const bands=Object.fromEntries(G.Rifts.levels.map((_,tier)=>[tier,Object.fromEntries([0,1,2].map(b=>[b,summary(rows.filter(x=>x.tier===tier&&x.band===b))]))]).filter(([tier])=>rows.some(x=>x.tier===Number(tier))));
  const rarities=Object.fromEntries([0,1,2,3,4,5].map(r=>[r,summary(rows.filter(x=>x.rarity===r))]));
  const paired=Object.fromEntries([18,50,110,150].map(lv=>[lv,Object.fromEntries(['hunt','dungeon'].map(role=>[role,summary(references.filter(x=>x.lv===lv&&x.role===role))]))]));
  const report={stable,cases:rows.length,baselinePairs:references.length,bands,rarities,paired,rows,generatedAt:T};
  fs.mkdirSync('qa-output/v018',{recursive:true});fs.writeFileSync('qa-output/v018/balance.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({cases:rows.length,baselinePairs:references.length,bands,rarities,paired}));
}
if(require.main===module)run();
module.exports={G,A,stable,builds,make,stone,rotate,seed,scenario};
