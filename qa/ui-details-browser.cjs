'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const type={chromium,webkit}[process.argv[2]];assert(type);
const {G,builds,make,stone}=require('./v018-rifts-balance.cjs');
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const f=path.resolve('.','.'+u.pathname);if(!f.startsWith(process.cwd()+path.sep))return res.writeHead(404).end();try{res.setHeader('content-type',({'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png'})[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch();try{for(const width of [320,393,430]){const ctx=await b.newContext({...devices['iPhone 15'],viewport:{width,height:852},serviceWorkers:'block'});try{const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/summoners-v010c-demo.html');await p.evaluate(()=>{s=G.fresh('Тест реликвий');s.lv=25;for(const model of ['r0-6','r0-8','w1-2','w1-3']){const m=G.Echo.catalog[model];G.Echo.put(s,{model,stored:false,locked:false,effects:m.fixed?[m.fixed]:[]},'hunt');}G.Echo.equip(s,'x1');G.Echo.equip(s,'x3');tab='inventory';inventoryPage='echo';echoMode='relic';echoFilter='all';echoPick='x2';render();});
const limits=p.locator('[data-echo-details="limits-x2"]'),compare=p.locator('[data-echo-details="compare-x2"]');const state=async(q,v)=>assert.equal(await q.evaluate(el=>el.open),v);
await state(limits,false);await state(compare,true);await limits.locator('summary').click();await compare.locator('summary').click();await p.waitForTimeout(1400);await p.evaluate(()=>{for(let i=0;i<5;i++)render();});await state(limits,true);await state(compare,false);await limits.locator('summary').click();await compare.locator('summary').click();await p.waitForTimeout(1200);await state(limits,false);await state(compare,true);
assert(await p.locator('.echo-item-source').isVisible());await p.evaluate(()=>{echoMode='wing';echoPick='x4';render();});const wing=p.locator('[data-echo-details="compare-x4"]');await state(wing,true);await wing.locator('summary').click();await p.waitForTimeout(1100);await state(wing,false);

// Verify every disclosure identity through actual shared reconciler, including node replacement/reordering.
const coverage=await p.evaluate(()=>{
 const fixtures=[['data-city-detail','arena-replay-log'],['data-echo-details','limits-x2'],['data-echo-details','compare-x2'],['data-echo-details','chest-lost'],['data-echo-details','history'],['data-mastery-item','item1'],['data-ui-detail','awakening-item1'],['data-city-detail','quests-done'],['data-city-detail','reward-history'],['data-ui-detail','rift-mods-1'],['data-ui-detail','rift-forge-1'],['data-ui-detail','rift-progress'],['data-ui-detail','rift-help'],['data-ui-detail','rift-run-mods-1'],['data-mastery-item','profession-passives'],['data-mastery-item','ui3-job-note'],['data-mastery-item','farm-sale-help']];
 const host=document.createElement('div');const view=(rows,change=false)=>rows.map(([attr,id],i)=>'<details '+attr+'="'+id+'"'+(i%2?' open':'')+'><summary>'+id+(change?' updated':'')+'</summary><p>body</p></details>').join('');
 updateMarkup(host,view(fixtures));const expected=new Map();for(const d of host.querySelectorAll('details')){d.open=!d.open;expected.set(detailIdentity(d),d.open);}
 for(let i=0;i<5;i++)updateMarkup(host,view(fixtures,true));
 updateMarkup(host,'<section>'+view([...fixtures].reverse(),true)+'</section>');
 const ok=[...host.querySelectorAll('details')].every(d=>d.open===expected.get(detailIdentity(d)));
 updateMarkup(host,'<details data-ui-detail="new-stone"><summary>new</summary></details>');
 return {count:expected.size,ok,newClosed:!host.firstElementChild.open};
});assert.deepEqual(coverage,{count:17,ok:true,newClosed:true});
const profile=make(G,150,builds[4],2,4);profile.rifts.highest=6;profile.cubes=200;profile.armorCubes=200;stone(G,profile,5,2,108662,'ice');stone(G,profile,5,3,109645,'sky');
await p.evaluate(raw=>{s=G.load(raw);if(!s||!save())throw Error('fixture');tab='hunt';worldPage='rifts';riftSelection=1;riftForge=null;render();},JSON.stringify(profile));
const stable=async(q)=>{const before=await q.evaluate(el=>el.open);await q.locator('summary').click();await p.waitForTimeout(1150);await p.evaluate(()=>{for(let i=0;i<5;i++)render();});await state(q,!before);await q.locator('summary').click();await p.waitForTimeout(1150);await state(q,before);};
for(const key of ['rift-progress','rift-help','rift-mods-1','rift-forge-1'])await stable(p.locator('[data-ui-detail="'+key+'"]'));
const forge=p.locator('[data-ui-detail="rift-forge-1"]');await forge.locator('summary').click();await p.locator('button[data-act="riftQuote:1:reroll"]').click();await state(forge,true);assert(await p.locator('button[data-act="riftForge:1:reroll"]').isVisible());await forge.locator('summary').click();await p.waitForTimeout(1150);await state(forge,false);
await p.locator('button[data-act="riftPick:2"]').click();await state(p.locator('[data-ui-detail="rift-mods-2"]'),false);
await p.locator('button[data-act="riftEnter:2"]').click();const run=p.locator('[data-ui-detail="rift-run-mods-2"]');await stable(run);
await p.evaluate(()=>{if(!G.Rifts.begin(s))throw Error('rift fight');render();});assert(await p.locator('.combat-panel').isVisible());await stable(run);
const notice=await p.evaluate(()=>echoVictoryNotice({echo:{relic:1,chest:2,card:0,essence:0,meeting:0}}));assert(notice.includes('Реликвии')&&notice.includes('Сундуки'));assert.equal(await p.evaluate(()=>echoVictoryNotice({echo:{relic:0}})),'');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);console.log('PASS '+process.argv[2]+' '+width+'px');}finally{await ctx.close();}}}finally{await b.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
