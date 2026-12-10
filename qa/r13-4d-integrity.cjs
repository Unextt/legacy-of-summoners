'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const BASE='8f481d6ac063fd564cdd3a7fea815c83bafc6015',game='summoners-v010c-demo.html';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex'),old=p=>execFileSync('git',['show',BASE+':'+p],{maxBuffer:10*1024*1024});
const entries=s=>JSON.parse(s.match(/const ENTRIES = (\[[^\n]+\]);/)[1]);
module.exports=function integrity(){
 const manifest=JSON.parse(fs.readFileSync('design/r13-4/R13_4D_ASSET_MANIFEST.json','utf8')),sw=fs.readFileSync('sw.js','utf8'),now=entries(sw),prev=entries(old('sw.js').toString('utf8')),assets=manifest.assets,ids=new Set(assets.map(x=>x.path.split('/')[2]));
 assert.equal(ids.size,12);assert.equal(assets.length,96);assert.equal(new Set(assets.map(x=>x.sha256)).size,96);
 const core=x=>x.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
 assert.equal(core(fs.readFileSync(game,'utf8')),core(old(game).toString('utf8')));
 assert.equal(hash(core(fs.readFileSync(game,'utf8'))),manifest.coreSha256);
 assert.equal(prev.length,367);assert.equal(now.length,403);assert.equal(new Set(now.map(x=>x.path)).size,403);
 const previous=new Map(prev.map(x=>[x.path,x])),current=new Map(now.map(x=>[x.path,x])),newAssets=new Map(assets.map(x=>[x.path,x]));
 const changed=new Set([game,'r10e-assets.js','pwa.js']);let retained=0,retired=0;
 for(const e of prev){if(changed.has(e.path))continue;const b=fs.readFileSync(e.path);assert.equal(hash(b),e.sha256,e.path);assert.equal(b.length,e.bytes,e.path);
 if(/^assets\/(?:pet|petcard)\//.test(e.path)){assert(!current.has(e.path));retired++;}else{assert.deepEqual(current.get(e.path),e);retained++;}}
 assert.equal(retired,60);assert.equal(retained,304);
 for(const e of now){const b=fs.readFileSync(e.path);assert.equal(hash(b),e.sha256,e.path);assert.equal(b.length,e.bytes,e.path);if(!previous.has(e.path)){const a=newAssets.get(e.path);assert(a,e.path);assert.equal(a.sha256,e.sha256);assert.equal(a.bytes,e.bytes);assert.equal(crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),a.gitBlobSha,e.path);}}
 for(const a of assets)assert(current.has(a.path),a.path);
 const A=require('../r10e-assets.js');const routes=[];for(const k of ids){const p='assets/pet-r134/'+k+'/'+k+'_';for(let i=1;i<=3;i++){assert.equal(A.pet(k,i),p+'s'+i+'.webp');assert.equal(A.petIcon(k,i),p+'icon_s'+i+'.webp');assert.equal(A.lookup('pet',k+'_s'+i),A.pet(k,i));routes.push(A.pet(k,i),A.petIcon(k,i));}assert.equal(A.petCard(k),p+'item.webp');assert.equal(A.petBookCard(k),p+'book.webp');routes.push(A.petCard(k),A.petBookCard(k));}
 assert.deepEqual(routes.sort(),assets.map(x=>x.path).sort());assert.equal(A.pet('invalid',1),null);assert.equal(A.petIcon('wolf',4),null);
 assert(sw.includes("const CACHE = PREFIX+VERSION+'-"+hash(JSON.stringify(now)).slice(0,16)+"';"));assert(sw.includes(manifest.cacheSuffix));assert(fs.readFileSync('pwa.js','utf8').includes('R13-V0.13-dev-3c1-r134d1'));
 return {coreUnchanged:true,cacheEntries:403,retained,retiredOriginalFilesPreserved:retired,verifiedAssets:96,cacheBytes:now.reduce((n,x)=>n+x.bytes,0)};
};
if(require.main===module)console.log(JSON.stringify(module.exports()));
