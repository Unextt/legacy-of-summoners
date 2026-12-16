'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {G,make,builds,seed,rotate}=require('./v018-rifts-balance.cjs');
const {get,loadEngine}=require('./merge-pwa-fixture.cjs');
const A=loadEngine(get('29848cf1e75bd03646440421f81c1712420a9e09'));
let rows=[],ticks=0;
for(const [i,b] of builds.entries())for(const id of ['rat','eternalshade','eternalking']){
 const s=make(A,150,b,2,i),a=A.load(JSON.stringify(s)),z=G.load(JSON.stringify(s));
 assert(A.start(a,id)&&G.start(z,id));const r=seed(i+55),q=seed(i+55);
 for(let t=0;t<400&&a.fight;t++){
  if(t%4===0){rotate(A,a,r);rotate(G,z,q)}
  A.tick(a,r,.25);G.tick(z,q,.25);
  assert.equal(JSON.stringify([a.fight,a.hp,a.mp,a.kills]),JSON.stringify([z.fight,z.hp,z.mp,z.kills]),id+' '+b.spec);ticks++;
 }
 assert.equal(JSON.stringify(a),JSON.stringify(z));
}
for(const [m,i,t,band] of [['land',0,1,1],['land',0,1,2],['land',13,1,2],['land',13,5,2],['lord',5,5,2],['deep',100,1,2],['elite',0,1,2]])for(const [j,b] of builds.entries()){
 const s=make(G,150,b,band,j);s.clears.eternalTrial=1;
 const d=s.dominion=G.Dominion.get(s);d.lands.fill(t);d.lords.fill(t-1);d.floor=Math.max(0,i-1);s.jp=3000000;
 while(G.PM.train(s,'legend_'+b.spec)){}for(const v of G.Talent.bySpec[b.spec]||[])while(G.Talent.train(s,v.id)){}
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.potions=20;
 if(m==='land')d.lands[i]=t-1;if(m==='deep')d.lords.fill(1);
 assert(G.Dominion.enter(s,m,i,t));let n=0,rng=seed(512+j);
 for(;s.fight&&n<1680;n++){if(n%4===0)rotate(G,s,rng);if(s.fight)G.tick(s,rng,.25)}
 const win=m==='land'?d.lands[i]===t:m==='lord'?d.lords[i]===t:m==='deep'?d.floor===i:!s.fight&&s.gold>100000;
 rows.push({m,i,t,band,spec:b.spec,win,seconds:n/4,timeout:!!s.fight});
}
const report={legacyCases:45,ticks,rows};
fs.mkdirSync('qa-output/dominion',{recursive:true});fs.writeFileSync('qa-output/dominion/balance.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report));
assert(rows.some(x=>x.m==='lord'&&x.win)&&rows.some(x=>x.m==='lord'&&!x.win),'late challenge should remain beatable and demanding');
assert(rows.filter(x=>x.m==='land'&&x.i===0&&x.t===1&&x.band===2).every(x=>x.win),'prepared heroes should enter endgame');
