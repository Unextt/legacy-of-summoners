'use strict';const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
let sw=fs.readFileSync('sw.js','utf8'),entries=JSON.parse(sw.match(/const ENTRIES = (\[.*?\]);/s)[1]);assert.equal(entries.length,343);
const changed=['summoners-v010c-demo.html','r10e-assets.js','pwa.js'],newFiles=fs.readdirSync('assets/petcard').filter(p=>p.endsWith('.webp')).sort().map(p=>'assets/petcard/'+p);assert.equal(newFiles.length,24);
const entry=path=>{const b=fs.readFileSync(path);return {path,sha256:hash(b),bytes:b.length}};
entries=entries.map(e=>{if(changed.includes(e.path))return entry(e.path);assert.deepEqual(entry(e.path),e);return e;}).concat(newFiles.map(entry));assert.equal(new Set(entries.map(e=>e.path)).size,367);
sw=sw.replace('R13-V0.13-dev-2e1','R13-V0.13-dev-3c1').replace(/const ENTRIES = \[.*?\];/s,'const ENTRIES = '+JSON.stringify(entries)+';').replace(/(const CACHE = PREFIX\+VERSION\+'-)[0-9a-f]{16}(';)/,'$1'+hash(JSON.stringify(entries)).slice(0,16)+'$2');
fs.writeFileSync('sw.js',sw);const report={entries:entries.length,newAssets:newFiles.map(entry),newBytes:newFiles.reduce((n,p)=>n+fs.statSync(p).size,0),unchanged:340,updated:changed.map(entry)};fs.writeFileSync('qa/r13-3c-export.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));