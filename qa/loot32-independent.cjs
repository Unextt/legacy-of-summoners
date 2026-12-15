'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {get,GAME,T}=require('./merge-pwa-fixture.cjs');
const base='473723223081f0f52ad80058ca565d8a8d0b1c6d';
function engine(buf){
 const code=buf.toString().match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1].replace('return {LivingWorld','return {masteryRoll,LivingWorld');
 return new Function('Date',code+'\nreturn Game;')(class extends Date{static now(){return T}});
}
const A=engine(get(base)),B=engine(fs.readFileSync(GAME));
const m={exports:{}};
let scenario=fs.readFileSync('qa/loot32-scenario.cjs','utf8');
const needle="if(lv>=10){s.items[id].rarity=mod;if(G.Loot32){delete s.items[id].lines;G.Loot32.seedItem(s.items[id],g,seed+g.lv+slot.length)}}";
assert(scenario.includes(needle));
scenario=scenario.replace(needle,"if(lv>=10){const a=s.items[id];a.rarity=mod;const roll=((Math.imul(seed+g.lv,2654435761)^slot.length)>>>0)/4294967296;if(!G.Loot32||build==='legacy'){delete a.lines;delete a.temper;a.affix=roll<.15?'fierce':roll<.30?'sturdy':roll<.45?'vital':'plain';a.mastery=G.masteryRoll(mod,g,roll,seed,k);}else{delete a.lines;G.Loot32.seedItem(a,g,seed+g.lv+slot.length);}}");
new Function('module',scenario)(m);
const fight=m.exports,median=a=>a.length?a.sort((x,y)=>x-y)[Math.floor((a.length-1)/2)]:null,rows=[];
for(const lv of [65,80,90,100,120,140,150]){
 let n=0,wins=[0,0,0,0],t=[[],[],[],[]],pots=[0,0,0,0];
 for(const spec of Object.keys(A.specs))for(const seed of [17,103,251]){
  const rr=[fight(A,lv,spec,'boss',seed,'standard').row,fight(B,lv,spec,'boss',seed,'legacy').row,fight(B,lv,spec,'boss',seed,'standard').row,fight(B,lv,spec,'boss',seed,'new').row];
  assert(rr.every(r=>!r.timeout),'timeout '+lv+' '+spec);
  for(const key of ['win','t','potions','hp','mp'])assert.equal(rr[0][key],rr[1][key],'legacy '+lv+' '+spec+' '+seed+' '+key);
  n++;rr.forEach((r,i)=>{wins[i]+=r.win;if(r.win)t[i].push(r.t);pots[i]+=r.potions});
 }
 rows.push({lv,n,wins,ttk:t.map(median),pots});
}
const total=[0,1,2,3].map(i=>rows.reduce((n,r)=>n+r.wins[i],0));
const count=rows.reduce((n,r)=>n+r.n,0);
for(const i of [2,3])assert((total[i]-total[0])/count<=.10,'global boss win rate increase');
fs.mkdirSync('qa-output/loot32',{recursive:true});fs.writeFileSync('qa-output/loot32/independent-balance.json',JSON.stringify({base,columns:['old rolled mastery','preserved legacy','fresh old models','fresh new models'],rows,total,count},null,2));
console.log('INDEPENDENT LOOT32 '+JSON.stringify({rows,total,count}));
