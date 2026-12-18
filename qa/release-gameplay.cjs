'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('summoners-v010c-demo.html','utf8');
const G=new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1]+'\nreturn Game')();
const rng=()=>.5;
function profile(path='summoner',spec='beast',lv=150){
 const s=G.fresh('Release QA');Object.assign(s,{lv,path,spec});s.jlv=Math.min(50,G.jobCap(s));
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);return s;
}
function pair(s){const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'wolf');assert(G.assignPet(s,a,'active'));assert(G.Echo.setSecond(s,b));return [a,b];}
{
 const s=profile(),[id,other]=pair(s),p=s.pets[id];
 p.lv=60;p.jp=60;
 assert.equal(G.petTrainCap(p),6);
 while(G.trainPet(s,id,'power')){}
 assert.equal(p.training.power,6);assert(!G.petCanTrain(s,id,'power'));
 const jp=p.jp;assert(G.evolvePet(s,id));assert.equal(p.jp,jp+10);assert.equal(p.over,10);
 assert.equal(G.petTrainCap(p),8);while(G.trainPet(s,id,'power')){}
 assert.equal(p.training.power,8);
 p.lv=115;p.jp+=55;const before=p.jp;assert(G.evolvePet(s,id));assert.equal(p.jp,before+15);assert.equal(p.over,25);
 assert.equal(G.petTrainCap(p),11);while(G.trainPet(s,id,'power')){}assert.equal(p.training.power,11);
 assert(G.load(JSON.stringify(s)));p.training.power=12;assert.equal(G.load(JSON.stringify(s)),null);p.training.power=11;
 assert.equal(G.Echo.secondaryPet(s),other);assert(G.start(s,'rat'));s.fight.hp=1;G.tick(s,rng,2);
 assert.equal(s.kills,1);assert.equal(s.pets[id].xp,s.pets[other].xp);assert(s.pets[other].xp>0);
}
{
 const s=profile('summoner','beast',65),[a,b]=pair(s);
 assert(G.startOfflineHunt(s,'rat').ok);const stamp=Date.now();assert(G.checkpoint(s,stamp));
 const report=G.settleOffline(s,stamp+10000,rng);
 assert(report.kills>0);assert(s.pets[a].lv>1);assert.deepEqual(s.pets[a],s.pets[b]);assert(G.load(JSON.stringify(s)));
}
{
 const all=new Set();
 for(let i=0;i<100000;i++)all.add(G.stoneDropPick(150,(i+.5)/100000));
 assert.deepEqual([...all].sort(),Object.keys(G.stoneTypes).sort());
 for(const lv of [1,9,10,19,20,29,30,79,80,99,100,149,150]){
  for(let i=0;i<1000;i++){const id=G.stoneDropPick(lv,(i+.5)/1000),t=G.stoneTypes[id];assert(t.minLv<=lv);if(lv<10)assert(['ruby','sapphire','amber'].includes(id));}
 }
}
{
 const k='legend_beast_1',second=G.skillRankLevel(G.skills[k],2),s=profile('summoner','beast',second-1);s.skill[k]=1;s.jp=10000;
 assert(!G.skillCanTrain(s,k));s.lv=second;assert(G.skillCanTrain(s,k));s.lv=150;s.jp=20;assert(!G.skillCanTrain(s,k));s.jp=10000;assert(G.skillCanTrain(s,k));
 for(const id of Object.keys(G.skills))if(id!==k)s.skill[id]=G.skillMaxRank(G.skills[id]);
 const alert=html.match(/if\(tab==='skills'\)return ([^;]+);/)[1];
 const hasAlert=new Function('G','s','return '+alert);assert(hasAlert(G,s));s.lv=second-1;assert(!hasAlert(G,s));s.lv=150;s.jp=20;assert(!hasAlert(G,s));
}
const sig={chaos:'calamity',oracle:'renewal',guardian:'bastion',ravager:'frenzy',beast:'huntcall',spirit:'spiritward'};
function cast(path,spec,k,rank,card,race='shadow'){
 const s=profile(path,spec);s.race=race;const pet=G.grantPet(s,'wolf');G.assignPet(s,pet,'active');s.pets[pet].lv=50;
 s.hp=Math.floor(G.maxHp(s)*.3);s.mp=Math.floor(G.maxMp(s)*.6);s.skill[k]=rank;s.skillEquipped[k]=card;
 assert(G.start(s,'rat'));const f=s.fight;Object.assign(f,{hp:10000000,maxHp:10000000,heroNext:100,petNext:100,enemyNext:100});
 const hp=s.hp,mp=s.mp;assert(G.cast(s,k,rng),k);
 if(f.casting)G.tick(s,rng,f.casting.left);
 const preview=G.skillPreview(s,k,rank,card);
 assert(preview&&preview.rows.every(r=>r.value===null||Number.isFinite(r.value)),k);
 return {actual:{damage:10000000-f.hp,heal:s.hp-hp,mana:s.mp-mp+G.skillMp(s,k),shield:f.shield,ward:f.packWard||0,bond:f.effects.bond,weak:f.effects.weak,stun:f.effects.stun,poison:f.racial?.poisonDmg||0,burn:f.identityBurnDmg||0,bleed:f.legendBleedPower||0},preview:preview.rows};
}
const cases=[];
for(const [path,{specs}] of Object.entries(G.paths)){
 for(const spec of specs)for(const k of [sig[spec]||'sig_'+spec,...[1,2,3].map(n=>'legend_'+spec+'_'+n)])cases.push([path,spec,k,'shadow']);
 for(const [k,a] of Object.entries(G.skills).filter(([k,a])=>a.path===path&&!a.spec))cases.push([path,specs[0],k,'shadow']);
}
for(const race of Object.keys(G.races))for(const k of G.raceSlots)cases.push(['mage','chaos',k,race]);
for(const [path,spec,k,race] of cases){
 const first=cast(path,spec,k,1,0,race),last=cast(path,spec,k,G.skillMaxRank(G.skills[k]),0,race),card=cast(path,spec,k,1,5,race);
 for(const [label,next] of [['rank',last],['card',card]]){
  assert.notDeepEqual(first.actual,next.actual,k+' '+race+' '+label+' battle effect');
  assert.notDeepEqual(first.preview,next.preview,k+' '+race+' '+label+' preview');
 }
}
assert.equal(cases.length,81);
for(const [rank,card] of [[1,0],[2,0],[1,1],[10,5]]){
 const q=cast('summoner','beast','legend_beast_1',rank,card);
 const row=q.preview.find(r=>r.label==='Длительность связи');
 assert(Math.abs(q.actual.bond-row.value)<1e-8);
 assert(Math.abs(row.value-6*(1+.045*(rank+card*.25-1)))<1e-8);
}
console.log('PASS release gameplay: staged JP, save validation, two pets online/offline, 60 stones, skill alert, 81 skill variants; rank and card compared separately in battle and preview');
