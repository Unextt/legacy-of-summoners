import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const worker=fs.readFileSync('sw.js','utf8');
const version=worker.match(/const VERSION = "([^"]+)";/)[1];
const entries=JSON.parse(worker.match(/const ENTRIES = (.*);/)[1]);
const files=[...entries.map(x=>x.path),'sw.js','.nojekyll'];
const target='dist';
fs.rmSync(target,{force:true,recursive:true});
for(const f of files){
 assert(!path.isAbsolute(f)&&!f.includes('..')&&!f.includes('node_modules'));
 fs.mkdirSync(path.join(target,path.dirname(f)),{recursive:true});fs.copyFileSync(f,path.join(target,f));
}
for(const f of ['index.html','summoners-v010c-demo.html','pwa.js','manifest.webmanifest','sw.js']){
 const code=fs.readFileSync(f,'utf8');
 assert(code.includes(version),f);
 assert(!/<(?:script|img|link)[^>]+(?:src|href)=["'](?:https?:)?\/\//i.test(code),f);
}
const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest'));
assert.deepEqual([manifest.id,manifest.start_url,manifest.scope],['./','./index.html','./']);
console.log('Offline package',files.length,'files');
