'use strict';
// Use from DEV, pass a worktree of pinned pre-integration source 71d8694.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const api=require('./r13-2d-consolidated.cjs');const core=p=>fs.readFileSync(p,'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const original=api.patch(core(path.join(process.argv[2],'summoners-v010c-demo.html'))),current=core('summoners-v010c-demo.html');const harness=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8');
function probe(G,fixture,battle,actions,rng,specs,races,label){
 const profiles=[{path:'warrior',spec:'guardian',race:'shadow'},{path:'mage',spec:'chaos',race:'dawn'},{path:'summoner',spec:'spirit',race:'wild'}],rows=[],saves=[];
 for(const species of Object.keys(G.pets)){
  const source=G.enemies.find(e=>e.pet===species&&!e.dungeonOnly);
  if(!source)throw Error('missing source '+species);
  const boss=G.enemies.find(e=>e.zone===source.zone&&e.boss&&!e.dungeonOnly);
  if(!boss)throw Error('missing boss '+species);
  for(const profile of profiles)for(const e of [source,boss])for(const mode of ['auto','manual']){
   const lv=source.lv,s=fixture(lv,profile,'basic');s.pets={};s.activePet=null;s.petBelt=[];s.petFarm=null;
   const id=G.grantPet(s,species);if(!id||!G.assignPet(s,id,'active'))throw Error('assign '+species);
   s.petMode=mode;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
   if(!G.start(s,e.id))throw Error('start '+species+' '+e.id+' '+lv);
   const r=rng(271828),c={casts:0,potions:0,interruptAttempts:0,skills:{},petCasts:0},initial=s.kills;let t=0,minHp=s.hp/G.maxHp(s);
   const keys=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k)).sort((a,b)=>(G.skills[b].power||0)-(G.skills[a].power||0)||G.skills[b].cd-G.skills[a].cd);
   while(s.fight&&t<300){if(mode==='manual'&&s.fight.petCd<=0&&(species!=='seraph'||s.hp/G.maxHp(s)<.85)&&G.petCast(s,r))c.petCasts++;if(s.fight)actions(s,r,keys,c);if(s.fight)G.tick(s,r,.25);t+=.25;minHp=Math.min(minHp,s.hp/G.maxHp(s));}
   const timeout=!!s.fight;if(timeout)G.retreat(s);const v=G.load(JSON.stringify(s));if(!v||v.gold!==s.gold||v.jp!==s.jp||v.kills!==s.kills||v.petMode!==s.petMode||v.activePet!==s.activePet)throw Error('save '+species+' '+mode);
   rows.push({species,lv,profile,target:e.id,mode,won:s.kills>initial,t,minHp,potions:c.potions,petCasts:c.petCasts,timeout,save:true});
  }
 }
 for(const version of [1,2,3,4,5,6,7,8,9]){const s=G.fresh('migration fixture');s.version=version;s.gold=12345;s.jp=5432;const id=G.grantPet(s,'wolf');G.assignPet(s,id,'active');s.petMode='manual';const v=G.load(JSON.stringify(s));if(!v||v.version!==9||v.gold!==s.gold||v.jp!==s.jp||v.activePet!==id||v.petMode!==s.petMode)throw Error('migration '+version);saves.push({version,synthetic:true,pass:true});}
 return {rows,saves};
}
const anchor="return out;}\nmodule.exports={acceptance};";if(harness.split(anchor).length!==2)throw Error('anchor');const modified=harness.replace(anchor,'out.result=probe(G,fixture,battle,actions,rng,specs,races,label);'+anchor);
const run=(c,label)=>Function('module','require','probe','label',modified+';return module.exports')({}, {},probe,label).acceptance(c,'r13-2e-fresh').result;
const U=run(original,'U'),DEV=run(current,'DEV');assert.deepEqual(DEV,U);console.log(JSON.stringify({U,DEV,identical:true},null,2));
