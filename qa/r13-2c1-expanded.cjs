'use strict';
const a=require('./r13-2a1-pet-expanded.cjs'),f=require('./r13-2a2-level-matrix.cjs'),j=require('./r13-2b-pilot.cjs'),s=require('./r13-2b1-expanded.cjs'),t=require('./r13-2b2-telemetry.cjs'),c=require('./r13-2c-pilot.cjs');
function patchT(core,a,f,j,s,t,c){let v=c.patch(core,a,f,j,s,t,'S');
// Calculate the original S damage exactly once, then apply three separately timed hits.
v=f.one(v,"const first=Math.floor(n*.5),second=Math.floor(n*.3);if(!f.effects.bleed)","const first=Math.floor(n*.5),second=Math.floor(n*.3);f.hp=Math.max(0,f.r13BiteHp-first);f.r13Bite=[second,n-first-second];f.r13BiteNext=.25;if(!f.effects.bleed)");
v=f.one(v,"const z=stats(s),comp=2*Math.max(2,Math.floor(p.lv*1.5))","f.r13BiteHp=f.hp;const z=stats(s),comp=2*Math.max(2,Math.floor(p.lv*1.5))");
v=f.one(v,"if(f.effects.bleed>0){f.bleedNext-=dt;","if(f.r13Bite?.length){f.r13BiteNext-=dt;if(f.r13BiteNext<=0){const bite=f.r13Bite.shift();f.hp=Math.max(0,f.hp-bite);f.r13BiteNext=.25;if(!f.hp){win(s,rng);return;}}}if(f.effects.bleed>0){f.bleedNext-=dt;");
return v;}
function makeProbe(c,f,mode){let p=c.probe.toString();
if(mode==='fresh'){p=f.one(p,"p.lv=lv;p.stage=lv>=100?3:2;p.jp=lv;","if(q!=='fresh'){p.lv=lv;p.stage=lv>=100?3:2;p.jp=lv;}");p=f.one(p,"const s=fixture(lv,profile,q);","const s=fixture(lv,profile,q==='fresh'?'basic':q);");p=f.one(p,"'basic',pet,target,4397,policy);","'fresh',pet,target,271828,policy);");}
if(mode==='end'){p=f.one(p,"for(const seed of [4397,161803])go(150,profile,'basic'","for(const seed of [271828,314159])go(150,profile,'developed'");}
if(mode==='audit'){p=f.one(p,"['mistlynx','ironboar','iceowl','starbat','griffin','titan']","['wolf','skel','fairy','mistlynx','ironboar','iceowl','starbat','griffin','titan','seraph','cerberus','wyrm']");p=f.one(p,"'eternalking',4397,'auto');}","'eternalking',271828,'auto');}");}
if(mode==='farmnew'||mode==='farmnew2'){p=f.one(p,"const r=rng(4397),old=",`const r=rng(${mode==='farmnew'?271828:314159}),old=`);}
return Function("return ("+p+")")();}
module.exports={patchT,makeProbe};
if(require.main===module){const fs=require('node:fs');const core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],base=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8'),mode=process.argv[2]||'fresh',id=process.argv[3]||'T',test=mode==='fresh'?'levels':mode==='end'?'manual':mode==='audit'?'isolation':mode==='farmnew2'?'farm2':'farm',p=makeProbe(c,f,mode);const b=j.run(mode==='audit'||mode.startsWith('farm')?core:c.patch(core,a,f,j,s,t,'base'),base,p,'base',test),x=j.run(id==='T'?patchT(core,a,f,j,s,t,c):c.patch(core,a,f,j,s,t,'S'),base,p,id,test);console.log(JSON.stringify({mode,id,summary:test.startsWith('farm')?null:j.summary(b,x),raw:{base:b,candidate:x}}));}
