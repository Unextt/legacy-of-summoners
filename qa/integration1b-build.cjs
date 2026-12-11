'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {buildRC1,VERSION,KEY}=require('./integration1b.cjs'),{install}=require('./art-skill1-install.cjs');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const dir=path.resolve(process.argv[2]||'qa-output/v0131-rc1');
assert(dir.startsWith(path.resolve('qa-output')+path.sep));assert(!fs.existsSync(dir),'refuse to overwrite existing candidate');
fs.mkdirSync(dir,{recursive:true});
const original=fs.readFileSync('summoners-v010c-demo.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
assert.equal(hash(original),'0bac879211406abd55a3478cb034c2af3e2900c2011a9848b092a3515c6d9e7b');
const entries=JSON.parse(sw.match(/const ENTRIES = (\[[^\n]+\]);/)[1]);assert.equal(entries.length,403);
for(const e of entries){const bytes=fs.readFileSync(e.path);assert.equal(hash(bytes),e.sha256,e.path);assert.equal(bytes.length,e.bytes);const dest=path.join(dir,e.path);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,bytes);}
assert.equal(install(dir),54);fs.writeFileSync(path.join(dir,'summoners-v010c-demo.html'),buildRC1(original));
function edit(p,fn){const q=path.join(dir,p);fs.writeFileSync(q,fn(fs.readFileSync(q,'utf8')));}
edit('index.html',x=>x.replace('V0.13-dev · Эпоха призывателей',VERSION+' · Отдельные сохранения').replace('Сохранения локальные. Экспортируйте их из игры перед обновлением или очисткой данных Safari.','Перед переносом остановите офлайн-охоту в V0.13. Новый профиль будет отдельным. Старое сохранение останется неизменным.'));
edit('manifest.webmanifest',x=>{const m=JSON.parse(x);m.name+=' — RC1';m.short_name='Призыватели RC1';return JSON.stringify(m,null,2);});
edit('pwa.js',x=>x.replace(/const BUILD = '[^']+';/,"const BUILD = '"+VERSION+"';").replace('около 33 МБ','около 35 МБ'));
const paths=[...entries.map(x=>x.path),...fs.readdirSync(path.join(dir,'assets/skill1')).map(x=>'assets/skill1/'+x)].sort();const next=paths.map(p=>{const b=fs.readFileSync(path.join(dir,p));return {path:p,sha256:hash(b),bytes:b.length};});
const suffix=hash(JSON.stringify(next)).slice(0,16);assert.equal(next.length,457);let newSW=sw.replace(/const VERSION = "[^"]+";/,'const VERSION = "'+VERSION+'";').replace(/const ENTRIES = \[[^\n]+\];/,'const ENTRIES = '+JSON.stringify(next)+';').replace(/const CACHE = PREFIX\+VERSION\+'-[0-9a-f]+';/,"const CACHE = PREFIX+VERSION+'-"+suffix+"';");
const navAnchor="const cache=await caches.open(CACHE);const cached=await cache.match(key);if(cached)return cached;";
assert.equal(newSW.split(navAnchor).length,2);
newSW=newSW.replace(navAnchor,"const cache=await caches.open(CACHE);const cached=await cache.match(key);if(cached){if(event.request.mode==='navigate'){const navHeaders=r=>{const h=new Headers(r.headers);h.delete('content-encoding');h.delete('content-length');return h;};return new Response(await cached.arrayBuffer(),{status:cached.status,statusText:cached.statusText,headers:navHeaders(cached)});}return cached;}");
assert(newSW.includes(VERSION)&&newSW.includes(suffix));fs.writeFileSync(path.join(dir,'sw.js'),newSW);
const report={version:VERSION,storageKey:KEY,entries:next.length,bytes:next.reduce((n,x)=>n+x.bytes,0),suffix,gameSha256:hash(fs.readFileSync(path.join(dir,'summoners-v010c-demo.html'))),mainRuntimeUnchanged:hash(fs.readFileSync('summoners-v010c-demo.html'))===hash(original)};
fs.writeFileSync(path.join(dir,'CANDIDATE.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
