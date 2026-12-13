'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {GAME,hash,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const base='ae919f96c3780a82d70a62cca35df69a431bb9b9',read=p=>fs.readFileSync(p,'utf8');
const src=read(GAME),prior=get(base).toString();
const core=x=>x.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
assert.equal(hash(core(src)),hash(core(prior)));
for(const token of ['let last=performance.now(),saveElapsed=0,carry=0;','/* Read-only visual clock']){
 const slice=s=>s.slice(s.indexOf(token),token.startsWith('/*')?s.indexOf('function render(){',s.indexOf(token)):undefined);
 assert.ok(src.includes(token));assert.equal(hash(slice(src)),hash(slice(prior)));
}
for(const m of src.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
const script=read('world-fx.js');new vm.Script(script);
const profiles=vm.runInNewContext(script.split('// A seamless')[0]+'return book;})();');
const entries=s=>JSON.parse(s.match(/const ENTRIES = (\[.*\]);/)[1]);
const old=entries(get(base,'sw.js').toString()),rows=entries(read('sw.js'));
const art=rows.filter(x=>/^assets\/(battle-scene\/backgrounds\/|city\/panorama-|region\/|dungeon\/|r11art\/menu\.webp)/.test(x.path));
assert.equal(art.length,79);assert.equal(profiles.size,art.length);
for(const {path} of art){
 const p=profiles.get(path);assert(p,path);
 assert(p.layers.length>=2&&p.layers.length<=4&&p.speed);
 p.layers.forEach((v,i)=>assert(p.colors[4*i+3]>0&&v[4]>0&&v[5]>0,path));
}
assert.equal(new Set([...profiles.values()].map(p=>JSON.stringify(p.layers))).size,79);
assert(!script.includes('Math.random')&&!script.includes('Game.'));
for(const p of ['pwa.js','sw.js',GAME,'manifest.webmanifest','index.html'])assert(read(p).includes('V0.23')&&!read(p).includes('V0.23 RC1'),p);
for(const o of old)if(![GAME,'pwa.js','manifest.webmanifest','index.html'].includes(o.path))assert.deepEqual(rows.find(r=>r.path===o.path),o);
assert.equal(rows.length,old.length+2);
const prev=JSON.parse(get(base,'manifest.webmanifest')),next=JSON.parse(read('manifest.webmanifest'));
for(const k in prev)if(!['name','short_name'].includes(k))assert.deepEqual(next[k],prev[k]);
const A=loadEngine(prior),B=loadEngine(src);
for(const race in A.races){
 const s=A.fresh('Призыватель',race);A.checkpoint(s,1796900000000);
 const raw=JSON.stringify(s),n=B.load(raw);assert(n);assert.equal(JSON.stringify(n),JSON.stringify(A.load(raw)));
}
console.log({art:art.length,profiles:profiles.size,core:hash(core(src)),delta:rows.reduce((n,x)=>n+x.bytes,0)-old.reduce((n,x)=>n+x.bytes,0)});
