'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),assert=require('node:assert/strict');
const base='4b828aec04fa831baa72624ca24b933ca8dc3a5e';
const git=(...args)=>cp.execFileSync('git',args,{encoding:'utf8',maxBuffer:5000000});
const permitted=new Set(['src/shell.html','summoners-v010c-demo.html','index.html','pwa.js','sw.js','package.json','package-lock.json','qa/dominion-browser.cjs','qa/dominion-release-check.cjs','.github/workflows/dominion-v036.yml','docs/DEV_CHECKPOINT.md','ROADMAP_R12_R15.md','docs/V036-RELEASE.md']);
let same=false;
try{
 const changed=git('diff','--name-only',base,'HEAD').trim().split('\n').filter(Boolean);
 assert(changed.every(x=>permitted.has(x)), 'other files changed');
 for(const p of ['src/shell.html','summoners-v010c-demo.html','index.html','pwa.js'])
  assert.equal(fs.readFileSync(p,'utf8'),git('show',base+':'+p).replaceAll('V0.36 DEV','V0.36 RC1'),p);
 for(const p of ['package.json','package-lock.json'])
  assert.equal(fs.readFileSync(p,'utf8'),git('show',base+':'+p).replaceAll('0.35.0-rc.1','0.36.0-rc.1'),p);
 const sw=fs.readFileSync('sw.js','utf8'),old=git('show',base+':sw.js');
 const rows=x=>JSON.parse(x.match(/const ENTRIES = (.*);/)[1]);
 assert.deepEqual(rows(sw).map(x=>x.path),rows(old).map(x=>x.path));
 const affected=new Set(['index.html','pwa.js','summoners-v010c-demo.html']);
 assert.deepEqual(rows(sw).filter(x=>!affected.has(x.path)),rows(old).filter(x=>!affected.has(x.path)));
 const strip=x=>x.replace(/const ENTRIES = .*;/,'').replace(/const CACHE = .*;/,'').replace(/const VERSION = .*;/,'');
 assert.equal(strip(sw),strip(old));
 same=true;
}catch(e){console.log('Full relevant checks required:',e.message)}
console.log('Verified release-label-only equivalence:',same);
const rc='84658d2b9be777649ec73606dfe2fad7aed5d991';
const qaOnly=new Set(['qa/dominion-browser.cjs','qa/dominion-release-check.cjs','.github/workflows/dominion-v036.yml','docs/V036-RELEASE.md','docs/DEV_CHECKPOINT.md','ROADMAP_R12_R15.md']);
let rcSame=false;
try{rcSame=same&&git('diff','--name-only',rc,'HEAD').trim().split('\n').filter(Boolean).every(x=>qaOnly.has(x))}catch{}
console.log('Exact tested RC package unchanged:',rcSame);
const chrome='d3bf5afaebae2333b5af3778090362f8fe6d7d7a';
let chromiumSame=false;
try{
 chromiumSame=rcSame&&git('diff','--name-only',chrome,'HEAD').trim().split('\n').filter(Boolean).every(x=>qaOnly.has(x))&&fs.readFileSync('qa/dominion-browser.cjs','utf8')===git('show',chrome+':qa/dominion-browser.cjs').replace("  await p.goto('about:blank');await p.close();\n  assert.equal(c.pages().length,0);\n  await new Promise(r=>setTimeout(r,7000));","  if(engine==='chromium')await p.goto('about:blank');\n  await p.close();\n  assert.equal(c.pages().length,0);\n  await new Promise(r=>setTimeout(r,engine==='webkit'?1400:7000));");
}catch{}
console.log('Verified Chromium scenario and RC package unchanged:',chromiumSame);
if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'same='+same+'\nrc_same='+rcSame+'\nchromium_same='+chromiumSame+'\n');
