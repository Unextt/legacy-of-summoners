'use strict';
// Regression: a valid riftRun entry used to throw on every render of the chest tab.
// QA_SAVE may point to a private local export; it is never committed or printed.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root=path.resolve(process.env.QA_SITE||'dist'),engine=process.argv[2]||'webkit';
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404).end();return;}
res.setHeader('content-type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await ({chromium,webkit}[engine]).launch(process.env.QA_BROWSER?{executablePath:process.env.QA_BROWSER}:{});try{
for(const lang of process.env.QA_LANG?[process.env.QA_LANG]:['ru','en'])for(const width of [320,393,430]){
const c=await b.newContext({...devices['iPhone 13'],locale:lang,viewport:{width,height:844},serviceWorkers:'block'});try{
const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(30000);
await p.goto('http://127.0.0.1:'+server.address().port+'/summoners-v010c-demo.html');
const raw=process.env.QA_SAVE?JSON.parse(fs.readFileSync(process.env.QA_SAVE,'utf8')).payload:null;
const initial=await p.evaluate(({lang,raw})=>{const h=raw||G.fresh('Chest QA','dawn');if(!raw){h.lv=100;h.echo.chests.magic=6;h.echo.history=['chest','hunt','meeting','riftRun'].map(source=>({model:'r3-3',source}));}s=G.load(JSON.stringify(h));if(!s)throw Error('valid save rejected');storageBytes=JSON.stringify(s);localStorage.setItem(KEY,storageBytes);LosI18n.setLanguage(lang);render();return {chests:{...s.echo.chests},items:Object.keys(s.echo.items).length,history:s.echo.history.length,level:s.lv};},{raw,lang});
const act=k=>p.locator('[data-act="'+k+'"]').first();
await act('tab:inventory').tap();await act('echoMode:chests').tap();await p.locator('.echo-inventory [data-echo-details="history"]').waitFor();await p.locator('[data-echo-details="history"] summary').tap();
assert((await p.locator('[data-echo-details="history"]').innerText()).includes(lang==='ru'?'разлом':'rift'));
const before=await p.evaluate(()=>({chests:{...s.echo.chests},history:JSON.stringify(s.echo.history)}));assert.deepEqual(before.chests,initial.chests);
await p.waitForTimeout(1100);assert.equal(await p.locator('[data-echo-details="history"]').evaluate(d=>d.open),true);
assert.equal(await p.locator('html').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
await act('echoOpen:magic:1').tap();await p.waitForFunction(n=>s.echo.chests.magic===n-1,initial.chests.magic);await p.locator('.echo-reveal').waitFor();
const after=await p.evaluate(()=>({chests:{...s.echo.chests},level:s.lv,history:s.echo.history.length,saved:G.load(localStorage.getItem(KEY))?.echo.chests.magic}));assert.equal(after.level,initial.level);assert.equal(after.chests.magic,initial.chests.magic-1);assert.equal(after.chests.lost,initial.chests.lost);assert.equal(after.chests.ancient,initial.chests.ancient);assert.equal(after.saved,after.chests.magic);assert(after.history>=initial.history);
await act('echoRevealClose').tap();await act('echoMode:wing').tap();await act('echoMode:chests').tap();await p.locator('[data-echo-details="history"]').waitFor();assert.deepEqual(errors,[]);
console.log('PASS',engine,width,lang,raw?'private export':'synthetic all sources', 'history/chest/reopen/persist');
}finally{await c.close();}}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
