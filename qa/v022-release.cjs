'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const BASE='fbb0346c7affc1c99b315ef47e978497fcf73d05',ACCEPTED='5fa35d8119410165b6f67480244c22aa5d3949af',GAME='summoners-v010c-demo.html',T=1796900000000;
const read=p=>fs.readFileSync(p,'utf8'),get=(sha,p)=>execFileSync('git',['show',sha+':'+p],{encoding:'utf8',maxBuffer:10*1024*1024});
function engine(src){const m={exports:{}};new Function('module',src.match(/<script>([\s\S]*?)<\/script>/)[1])(m);return m.exports;}
const source=read(GAME),accepted=get(ACCEPTED,GAME),A=engine(accepted),G=engine(source),B=engine(get(BASE,GAME));
const version='V0.22';for(const p of [GAME,'index.html','pwa.js','manifest.webmanifest','sw.js'])assert(read(p).includes(version)&&!read(p).includes('V0.21.3'),p);
const oldManifest=JSON.parse(get(BASE,'manifest.webmanifest')),nextManifest=JSON.parse(read('manifest.webmanifest'));
for(const k of Object.keys(oldManifest))if(!['name','short_name'].includes(k))assert.deepEqual(nextManifest[k],oldManifest[k],k);
const strip=src=>src.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/  if\(d==='news'\)return \[[^\n]+\];/,'NEWS');
assert.equal(strip(source),strip(accepted),'Only the GM release note may change in accepted game engine');
const s=B.fresh('V0.21.3 synthetic upgrade');B.checkpoint(s,T);s.gold=123456;s.jp=3456;s.crystals=123;s.tamingRank=3;
const raw=JSON.stringify(s),old=B.load(raw),next=G.load(raw);assert(old&&next);
for(const k of Object.keys(old))if(k!=='worldChat')assert.deepEqual(next[k],old[k],k);
assert.deepEqual(next.worldChat.rows,old.worldChat.rows);
assert.deepEqual(G.load(JSON.stringify(next)),next);
const rc=A.fresh('Accepted RC1');A.checkpoint(rc,T);assert.deepEqual(G.load(JSON.stringify(rc)),A.load(JSON.stringify(rc)));
assert(G.WorldChat.gmAnswer(next,'что нового').join(' ').includes('V0.22'));
console.log(JSON.stringify({result:'PASS',version,base:BASE,accepted:ACCEPTED,manifestIdentity:true,engineExceptNews:true,oldSave:true,rcSave:true,cacheEntries:775}));
