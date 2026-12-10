'use strict';
const fs=require('node:fs');
const a=require('./r13-2a1-pet-expanded.cjs'),f=require('./r13-2a2-level-matrix.cjs'),j=require('./r13-2b-pilot.cjs'),s=require('./r13-2b1-expanded.cjs'),t=require('./r13-2b2-telemetry.cjs'),c=require('./r13-2c-pilot.cjs'),d=require('./r13-2c1-expanded.cjs'),u=require('./r13-2d-consolidated.cjs');
const core=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],base=fs.readFileSync('qa/r122-5a-acceptance.cjs','utf8'),T=d.patchT(core,a,f,j,s,t,c),U=u.patch(core);
const ids=u.registry.map(x=>x.id),mode=process.argv[2]||'auto';
function probeFrom(src){return Function('return ('+src+')')();}
function pair(probe,test){const B=j.run(T,base,probe,'T',test),X=j.run(U,base,probe,'U',test);if(JSON.stringify(B.rows)!==JSON.stringify(X.rows))throw Error('regression '+mode);return {counts:[B.rows.length,X.rows.length],checks:[B.checks,X.checks],identical:true,raw:{T:B,U:X}};}
let result;
if(mode==='auto')result=pair(d.makeProbe(c,f,'audit'),'isolation');
else if(mode==='manual')result=pair(probeFrom(c.probe.toString().replace("const pets=['seraph','cerberus','wyrm']","const pets="+JSON.stringify(ids)).replace("for(const seed of [4397,161803])go(150,profile,'basic'","for(const seed of [314159])go(150,profile,'basic'")),'manual');
else if(mode==='fresh')result=pair(d.makeProbe(c,f,'fresh'),'levels');
else if(mode==='farm'){result=[];for(const group of [ids.slice(0,6),ids.slice(6)]){let p=c.probe.toString();p=f.one(p,"const pets=['seraph','cerberus','wyrm']","const pets="+JSON.stringify(group));p=f.one(p,"const r=rng(4397),old=","const r=rng(98765),old=");p=f.one(p,"(mode==='farm'?['spirit','chaos']:['guardian','ranger'])","['spirit']");result.push({group,...pair(probeFrom(p),'farm')});}}
else if(mode==='systems'){const {acceptance}=require('./r122-5a-acceptance.cjs');result={original:acceptance(core,'systems'),consolidated:acceptance(U,'systems')};}
else throw Error('mode auto|manual|fresh|farm|systems');
console.log(JSON.stringify({mode,result},null,2));
