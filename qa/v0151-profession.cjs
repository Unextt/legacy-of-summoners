'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const GAME='summoners-v010c-demo.html',engine=process.argv[2]||'chromium',type={chromium,webkit}[engine];
const out=path.join('qa-output','v0151-profession',engine);fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://127.0.0.1'),f=path.resolve('.',u.pathname==='/'?'index.html':'.'+u.pathname);if(!f.startsWith(process.cwd()+path.sep))return res.writeHead(403).end();res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}});
const rows=[];
async function setup(p,state){return p.evaluate(({path,lv,jlv,legacy,fight})=>{s=G.fresh('QA профессия','dawn');s.legacyProgress=legacy;s.lv=lv;s.path=path;s.jlv=jlv;s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(fight){s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);const e=G.enemies.find(e=>e.zone===0&&!e.dungeonOnly&&!e.boss);if(!G.start(s,e.id))throw Error('fight fixture');}tab='skills';render();return {keys:path?G.paths[path].specs:Object.keys(G.paths),expected:Object.fromEntries((path?G.paths[path].specs:Object.keys(G.paths)).map(k=>[k,!(s.fight||s.lv<(path?G.specLevel(s):G.pathLevel(s))||s.jlv<(path?G.specJob(s):G.pathJob(s))||path&&G.skills['sig_'+k]&&s.lv<50)]))};},state);}
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 browser=await type.launch();
 for(const width of [320,393,430]){
 const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height:852}});
 await ctx.addInitScript(()=>{window.setInterval=()=>0;});
 const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/'+GAME);
 const states=[{path:null,lv:1,jlv:1},{path:null,lv:10,jlv:10},{path:null,lv:10,jlv:10,fight:true},...['warrior','mage','summoner'].flatMap(path=>[{path,lv:49,jlv:39},{path,lv:50,jlv:40},{path,lv:10,jlv:8,legacy:true}])].map(x=>({legacy:false,fight:false,...x}));
 for(const state of states){
 const model=await setup(p,state);
 const cards=p.locator('.profession-choice-card');assert.equal(await cards.count(),model.keys.length);
 await p.waitForFunction(()=>Array.from(document.querySelectorAll('.profession-choice-card img')).every(i=>i.complete&&i.naturalWidth>0));
 const actual=await cards.evaluateAll(xs=>xs.map(x=>({id:x.dataset.profession,enabled:!x.querySelector('button').disabled,art:x.querySelector('.profession-choice-figure img').getAttribute('src'),emblem:x.querySelector('.profession-choice-emblem img').getAttribute('src'),requirement:x.querySelector('.profession-choice-requirement').textContent,w:x.querySelector('button').getBoundingClientRect().width,h:x.querySelector('button').getBoundingClientRect().height,overflow:x.scrollWidth-x.clientWidth})));
 assert.deepEqual(actual.map(a=>a.id).sort(),model.keys.slice().sort());
 for(const a of actual){assert.equal(a.enabled,model.expected[a.id]);assert.equal(a.art,'assets/battle-scene/heroes/'+a.id+'.webp');assert.equal(a.emblem,'assets/r11art/emblem/'+a.id+'.webp');assert(a.requirement.includes('JLv'));assert(a.w>=44&&a.h>=44&&a.overflow<=1);}
 assert(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1);
 if(width===393&&!state.legacy&&!state.fight&&state.jlv===(state.path?40:10))await p.locator('.profession-choice-list').screenshot({path:path.join(out,(state.path||'paths')+'.png'),animations:'disabled'});
 rows.push({width,state,options:actual.length});
 }
 await setup(p,{path:null,lv:10,jlv:10,legacy:false,fight:false});
 p.once('dialog',d=>d.dismiss());await p.locator('button[data-act="path:warrior"]').click();assert.equal(await p.evaluate(()=>s.path),null);
 p.once('dialog',d=>d.accept());await p.locator('button[data-act="path:warrior"]').click();assert.equal(await p.evaluate(()=>s.path),'warrior');
 await setup(p,{path:'warrior',lv:50,jlv:40,legacy:false,fight:false});
 p.once('dialog',d=>d.accept());await p.locator('button[data-act="spec:guardian"]').click();assert.equal(await p.evaluate(()=>s.spec),'guardian');assert.equal(await p.locator('.profession-choice-card').count(),0);
 assert.deepEqual(errors,[]);await ctx.close();
 }
 assert.equal(rows.length,36);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status:'PASS',engine,rows},null,2));console.log('PASS '+engine+' '+rows.length+' profession states');
 }finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
