'use strict';
// R122.5b.2: isolate factors; no game file edits. Uses exact C from 5b1.
function factors(core,source,target,seedList=[4397,271828,314159]){
const anchor='return out;}\nmodule.exports={acceptance};';
if(source.split(anchor).length!==2)throw Error('anchor');
const add=`
if(mode==='factors'){
out.factors=[];
const d=G.dungeons[${JSON.stringify(target)}],seeds=${JSON.stringify(seedList)};
const variants=['basic','rarity','grade','plus','gear','gear_skill','gear_pet_train','gear_pet_wyrm','gear_pet_titan','gear_pet_seraph','gear_pet_belt','gear_pet_manual','developed'];
for(const profile of profiles.filter(p=>p.path==='summoner'||p.spec==='chaos'||p.spec==='guardian'))for(const seed of seeds)for(const variant of variants){
const s=fixture(d.lv,profile,'basic'),r=rng(seed);
const gear=variant.startsWith('gear')||variant==='developed';
for(const id of G.equipped(s)){const a=s.items[id];if(gear||variant==='rarity')a.rarity=3;if(gear||variant==='grade')a.grade=4;if(gear||variant==='plus')a.plus=5;}
if(variant==='gear_skill'||variant==='developed')for(const k of Object.keys(G.skills))if(G.canLearn(s,k))s.skill[k]=5;
const species=variant==='gear_pet_titan'?'titan':variant==='gear_pet_seraph'?'seraph':variant==='gear_pet_wyrm'||variant==='developed'?'wyrm':null;
if(species){const id=G.grantPet(s,species);s.pets[id].lv=d.lv;s.pets[id].stage=3;G.assignPet(s,id,'active');}
if(variant==='gear_pet_train'){const p=s.pets[s.activePet];for(const k of Object.keys(p.training))p.training[k]=5;}
if(variant==='gear_pet_belt'){for(const species of ['titan','seraph']){const id=G.grantPet(s,species);s.pets[id].lv=d.lv;s.pets[id].stage=3;G.assignPet(s,id,'belt');}}
if(variant==='gear_pet_manual')s.petMode='auto';
s.hp=G.maxHp(s);s.mp=G.maxMp(s);
const stats={hp:s.hp,mp:s.mp,atk:G.attack(s),petAtk:G.petAttack(s,s.activePet),petPower:G.petPower(s),pet:s.activePet,petMode:s.petMode};
if(d.requires){s.clears[d.requires]=1;s.keys[d.requires]=1;}if(!G.enterDungeon(s,${JSON.stringify(target)}))throw Error('entry');
const rooms=[];for(const enemy of d.rooms){if(!G.nextRoom(s))throw Error('room');const b=battle(s,r);rooms.push({...b,enemy});if(!b.won)break;}
out.factors.push({target:${JSON.stringify(target)},spec:profile.spec,race:profile.race,seed,variant,stats,won:!!s.clears[${JSON.stringify(target)}],seconds:rooms.reduce((n,b)=>n+b.t,0),minHp:Math.min(...rooms.map(b=>b.minHp)),potions:rooms.reduce((n,b)=>n+b.potions,0),rooms});
}}
`;
return Function('module','require',source.replace(anchor,add+anchor)+';return module.exports')({},{}).acceptance(core,'factors').factors;
}
function summarize(rows){const groups={};for(const r of rows)(groups[r.spec+'|'+r.variant]??=[]).push(r);const med=a=>a.length?a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)]:null;return Object.entries(groups).map(([k,a])=>({spec:k.split('|')[0],variant:k.split('|')[1],n:a.length,w:a.filter(x=>x.won).length,t:med(a.filter(x=>x.won).map(x=>x.seconds)),minHp:med(a.map(x=>x.minHp)),potions:med(a.map(x=>x.potions)),stats:a[0].stats}));}
module.exports={factors,summarize};
if(require.main===module){const fs=require('node:fs'),{candidate}=require('./r122-5b1-matrix.cjs'),core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],qa=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8'),rows=factors(candidate(core,'C'),qa,process.argv[2]||'hiddenVoid');console.log(JSON.stringify({rows,summary:summarize(rows)}));}
