'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const src=fs.readFileSync('summoners-v010c-demo.html','utf8'),mod={exports:{}};
new Function('module',src.match(/<script>([\s\S]*?)<\/script>/)[1])(mod);
const G=mod.exports,W=G.LivingWorld,t=1796900000000,measure=(fn,n=12)=>{const a=[];for(let i=0;i<n;i++){const start=performance.now();fn();a.push(performance.now()-start);}a.sort((x,y)=>x-y);return {medianMs:+a[Math.floor(n/2)].toFixed(3),p95Ms:+a[Math.ceil(n*.95)-1].toFixed(3)};};
const report=[];
for(const n of [150,300,500,1000,2000]){
 const w=W.advance(W.blank('Нагрузка','shadow',n),t),end=t+W.SLOT*96,full=W.advance(w,end),raw=JSON.stringify(full),s=G.fresh('Нагрузка');s.livingWorld=full;
 const catchup=measure(()=>W.advance(w,end)),slot=measure(()=>W.advance(full,end+W.SLOT),50),steady=measure(()=>{for(let i=0;i<1000;i++)assert.equal(W.advance(full,end),full);},12),serialize=measure(()=>JSON.stringify(s),100),restore=measure(()=>W.restore(JSON.parse(raw),'Нагрузка','shadow',n),50),roster=measure(()=>W.players(full),20);
 const p=W.players(full);assert.equal(p.length,n);assert.equal(new Set(p.map(x=>x.name)).size,n);assert(catchup.p95Ms<2000);assert(slot.p95Ms<100);assert(serialize.p95Ms<50);assert(restore.p95Ms<100);
 report.push({population:n,worldBytes:Buffer.byteLength(raw),profileBytes:Buffer.byteLength(JSON.stringify(s)),active:p.filter(x=>x.online).length,catchup,slot,steady1000:steady,serialize,restore,roster});
}
fs.mkdirSync('qa-output',{recursive:true});fs.writeFileSync('qa-output/world-load.json',JSON.stringify(report,null,2));console.log('WORLD_LOAD '+JSON.stringify(report));
