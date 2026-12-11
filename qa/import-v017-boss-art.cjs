'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
function exact(s,old,next,n=1){if(s.split(old).length!==n+1)throw Error('Patch anchor mismatch: '+old.slice(0,100));return s.split(old).join(next);}
function patchHtml(s){
 const a=s.indexOf('function bossTile(id){'),b=s.indexOf('function runView(){',a);
 if(a<0||b<=a)throw Error('boss view not found');
 const helper="function bossCollectionArt(id,kind='portrait'){const e=G.enemies.find(x=>x.id===id);return pngArt('assets/boss-cards/'+id+'.webp',enemyArt(e,kind),kind);}\n";
 let v=s.slice(a,b);
 v=exact(v,"enemyArt(e,'portrait')","bossCollectionArt(id,'portrait')",2);
 v=exact(v,"enemyArt(G.enemies.find(e=>e.id===id),'mini')","bossCollectionArt(id,'mini')");
 let out=s.slice(0,a)+helper+v+s.slice(b);
 out=exact(out,'.boss-tile-art{position:relative;display:block;width:60px;height:60px}','.boss-tile-art{position:relative;display:block;width:64px;height:96px}');
 out=exact(out,'.boss-detail-hero{display:grid;grid-template-columns:84px minmax(0,1fr)','.boss-detail-hero{display:grid;grid-template-columns:100px minmax(0,1fr)');
 out=exact(out,'.boss-detail-hero .art{width:84px;height:84px;','.boss-detail-hero .art{width:100px;height:150px;');
 out=exact(out,'.boss-set-cards .art{width:20px;height:20px;','.boss-set-cards .art{width:20px;height:30px;object-fit:contain;');
 out=exact(out,'.boss-tile-art{width:54px;height:54px}','.boss-tile-art{width:54px;height:81px}');
 out=exact(out,'.boss-detail-hero{grid-template-columns:66px minmax(0,1fr)}','.boss-detail-hero{grid-template-columns:78px minmax(0,1fr)}');
 out=exact(out,'.boss-detail-hero .art{width:66px;height:66px}','.boss-detail-hero .art{width:78px;height:117px}');
 return out;
}
function patchCache(s){
 return exact(s,`const assets = 'assets/echoes/';
const files = old.map(a => a.path).filter(p => !p.startsWith(assets));
if (fs.existsSync(assets)) {
  for (const p of fs.readdirSync(assets, { recursive: true, withFileTypes: true })) {
    if(p.isFile() && p.name.endsWith('.webp')) files.push(path.join(p.parentPath || p.path, p.name));
  }
}`,`const assetDirs = ['assets/echoes/', 'assets/boss-cards/'];
const files = old.map(a => a.path).filter(p => !assetDirs.some(d => p.startsWith(d)));
for (const assets of assetDirs) if (fs.existsSync(assets)) {
  for (const p of fs.readdirSync(assets, { recursive: true, withFileTypes: true })) {
    if(p.isFile() && p.name.endsWith('.webp')) files.push(path.join(p.parentPath || p.path, p.name));
  }
}`);
}
function patchPwa(s){
 s=exact(s,'assert.equal(counts.candidate,isCity?693:678);','assert.equal(counts.candidate,isBossCollection?725:isCity?693:678);');
 s=exact(s,'    assert.equal(assets.length,isCity?15:70);',`    if(isBossCollection)assets.push(...Object.keys(C.bossCards).map(id=>'assets/boss-cards/'+id+'.webp'));
    assert.equal(assets.length,isBossCollection?47:isCity?15:70);`);
 s=exact(s,'    assert(decoded.every(x=>x[1]>0&&x[2]>0));',`    assert(decoded.every(x=>x[1]>0&&x[2]>0));
    if(isBossCollection){const cards=decoded.filter(x=>x[0].startsWith('assets/boss-cards/'));assert.equal(cards.length,32);assert(cards.every(x=>x[1]===256&&x[2]===384));}`);
 return s;
}
function patchBrowser(s){
 const anchor="if(width===393)await p.screenshot({path:path.join(out,'catalog.png')});";
 const check=String.raw`const allIds=[];
for(let pageIndex=0;pageIndex<4;pageIndex++){
 const tiles=p.locator('.boss-tile');assert.equal(await tiles.count(),8);await fit(p);
 const ids=await tiles.evaluateAll(async rows=>{await Promise.all(rows.map(t=>t.querySelector('img').decode()));return rows.map(t=>{const im=t.querySelector('img');return [t.dataset.bossId,im.getAttribute('src'),im.naturalWidth,im.naturalHeight]})});
 for(const [id,src,w,h] of ids){assert.equal(src,'assets/boss-cards/'+id+'.webp');assert.equal(w,256);assert.equal(h,384);allIds.push(id);
 if(width===393){await click(p,'infoOpen:bosscard/'+id);const im=p.locator('.boss-detail-hero img');assert.equal(await im.getAttribute('src'),src);assert(await im.evaluate(async x=>{await x.decode();return x.naturalWidth===256&&x.naturalHeight===384}));await fit(p);await click(p,'infoClose');}}
 if(pageIndex<3)await click(p,'bossPage:next');
}
assert.equal(new Set(allIds).size,32);assert.deepEqual(allIds.sort(),Object.keys(G.bossCards).sort());
await click(p,'bossFilter:all');
`;
 s=exact(s,anchor,anchor+'\n'+check);
 const sets="assert.equal(await p.locator('.boss-set').count(),7);";
 s=exact(s,sets,sets+`const setArt=await p.locator('.boss-set-cards button').evaluateAll(async rows=>{await Promise.all(rows.map(t=>t.querySelector('img').decode()));return rows.map(t=>[t.dataset.act.split('/')[1],t.querySelector('img').getAttribute('src'),t.querySelector('img').naturalWidth,t.querySelector('img').naturalHeight])});assert.equal(setArt.length,32);assert.equal(new Set(setArt.map(x=>x[0])).size,32);for(const [id,src,w,h] of setArt){assert.equal(src,'assets/boss-cards/'+id+'.webp');assert.equal(w,256);assert.equal(h,384);}`);
 return s;
}
const src='summoners-v010c-demo.html',old=fs.readFileSync(src,'utf8');
const engine=s=>s.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
const next=patchHtml(old);assert.equal(engine(old),engine(next),'game engine changed');
for(const m of next.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g))if(m[1].trim())new vm.Script(m[1]);
const manifestPath='design/boss-cards/manifest.json';
const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
const transfer=JSON.parse(fs.readFileSync('boss_art_import.json','utf8'));
assert.equal(transfer.schema,1);
const rows=manifest.atlases.flatMap(a=>a.cards.map(c=>({a,c})));
assert.equal(transfer.cards.length,32);assert.equal(rows.length,32);
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
for(const [i,{a,c}] of rows.entries()){
 const r=transfer.cards[i];assert.equal(c.status,'pending');assert.equal(r.atlas,a.atlas);assert.equal(r.cell,c.cell);assert.equal(r.id,c.id);assert.equal(r.path,c.path);assert.equal(r.status,'approved');assert.deepEqual(r.size,[256,384]);assert.equal(r.format,'WebP Lossless');assert.match(r.sourceSha256,/^[a-f0-9]{64}$/);assert.equal(digest(fs.readFileSync(c.path)),r.sha256);assert.equal(fs.statSync(c.path).size,r.bytes);
 Object.assign(c,{status:'approved',sourceAtlas:r.sourceAtlas,sourceSha256:r.sourceSha256,sourceSize:r.sourceSize,cropBox:r.cropBox,sha256:r.sha256,bytes:r.bytes});
}
manifest.state='approved artwork imported; browser acceptance required';
const patches={'qa/r14-cache.cjs':patchCache,'qa/v0151-release.cjs':patchPwa,'qa/v017-boss-browser.cjs':patchBrowser};
const patched=Object.entries(patches).map(([p,fn])=>[p,fn(fs.readFileSync(p,'utf8'))]);
for(const [,s] of patched)new vm.Script(s);
fs.writeFileSync(src,next);for(const [p,s] of patched)fs.writeFileSync(p,s);
fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
execFileSync(process.execPath,['qa/r14-cache.cjs','--write'],{stdio:'inherit'});
execFileSync(process.execPath,['qa/r14-cache.cjs'],{stdio:'inherit'});
execFileSync(process.execPath,['qa/v017-boss-art.cjs','--ready'],{stdio:'inherit'});
const sw=fs.readFileSync('sw.js','utf8');const entries=JSON.parse(sw.match(/const ENTRIES = (\[[^\n]+\]);/)[1]);assert.equal(entries.length,725);
console.log(JSON.stringify({imported:32,engineUnchanged:true,cacheEntries:entries.length}));
