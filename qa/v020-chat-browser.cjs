'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,webkit,devices}=require('playwright'),engine=process.argv[2],type={chromium,webkit}[engine];assert(type);
const root=process.cwd(),T=1796900000000,GAME='summoners-v010c-demo.html';
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),file=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!file.startsWith(root+path.sep))return res.writeHead(404).end();try{res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch();const out='qa-output/v018';fs.mkdirSync(out,{recursive:true});
try{for(const width of [320,393,430]){
const ctx=await b.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width,height:852},serviceWorkers:'block'}),errors=[];
try{await ctx.addInitScript(t=>{Date.now=()=>Number(sessionStorage.getItem('qa-chat-clock')||t);window.setInterval=()=>0;},T);const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/'+GAME);
await p.evaluate(()=>{s=G.fresh('Тест чата');save();render();});
const click=a=>p.locator('button[data-act="'+a+'"]').first().click();
await click('infoOpen:worldchat');assert(await p.locator('#info-title').innerText()==='Мировой чат');assert(await p.locator('.world-chat-note').innerText().then(x=>x.includes('виртуальные')));
assert(await p.locator('.ui21-social-cover[data-tone="chat"]').innerText().then(x=>x.includes('включён')));assert(await p.locator('.world-chat-line').count()>0);const input=p.locator('[name=chatMessage]');await input.fill('Привет <img src=x onerror=alert(1)>');
await p.locator('#worldChatForm button').click();assert.equal(await p.locator('.world-chat-self img').count(),0);assert((await p.locator('.world-chat-self').innerText()).includes('<img src=x'));
assert.equal(await input.inputValue(),'');assert(await p.locator('.world-chat-line').count()>1);
const persisted=await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).worldChat);assert(persisted.rows.some(r=>r[1]===-1));
await input.fill('Черновик');await p.evaluate(()=>render());assert.equal(await input.inputValue(),'Черновик');
const dimensions=await p.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,sheet:document.querySelector('.info-sheet').scrollWidth,client:document.querySelector('.info-sheet').clientWidth}));assert(dimensions.scroll<=dimensions.w+1&&dimensions.sheet<=dimensions.client+1,JSON.stringify(dimensions));
if(width===393)await p.screenshot({path:out+'/'+engine+'-world-chat.png',animations:'disabled'});
await click('worldChatToggle');assert.equal(await p.locator('#worldChatForm').count(),0);assert(await p.locator('.ui21-social-cover[data-tone="chat"]').innerText().then(x=>x.includes('выключен')));const frozen=await p.evaluate(()=>{const c=s.worldChat;sessionStorage.setItem('qa-chat-clock',String(Date.now()+3600000));save();render();return JSON.stringify(c.rows)===JSON.stringify(s.worldChat.rows);});assert(frozen);
await click('worldChatToggle');assert.equal(await p.locator('#worldChatForm').count(),1);
await p.evaluate(()=>{let c=s.worldChat,now=Date.now();for(let i=1;i<=100&&!c.stories.length;i++){now+=G.WorldChat.STEP;c=G.WorldChat.advance(c,s.livingWorld,now);}if(!c.stories.length)throw Error('story missing');sessionStorage.setItem('qa-chat-clock',String(now));s.worldChat=c;save();render();});
await click('infoOpen:worldstories');assert.equal(await p.locator('#info-title').innerText(),'Истории игроков');assert((await p.locator('.info-sheet').innerText()).includes('Глава'));assert(await p.locator('.world-chat-line').count()>0);const archiveWidth=await p.evaluate(()=>({scroll:document.querySelector('.info-sheet').scrollWidth,client:document.querySelector('.info-sheet').clientWidth}));assert(archiveWidth.scroll<=archiveWidth.client+1);if(width===393)await p.screenshot({path:out+'/'+engine+'-world-stories.png',animations:'disabled'});await click('infoBack');assert.equal(await p.locator('#info-title').innerText(),'Мировой чат');await click('infoOpen:worldstories');assert.equal(await p.locator('#info-title').innerText(),'Истории игроков');await p.locator('.info-sheet .info-close[data-act="infoClose"]').click();assert.equal(await p.locator('#info-overlay').count(),0);await click('infoOpen:worldchat');assert.equal(await p.locator('#info-title').innerText(),'Мировой чат');
await p.locator('.info-sheet .info-close[data-act="infoClose"]').click();assert.equal(await p.locator('#info-overlay').count(),0);await p.evaluate(()=>{if(!G.start(s,'rat'))throw Error('battle');render();});assert.equal(await p.locator('.world-chat-entry').count(),0);
assert.deepEqual(errors,[]);console.log(JSON.stringify({result:'PASS',engine,width,chat:true,escape:true,save:true,toggle:true,battleLayout:true}));
}finally{await ctx.close();}
}}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
