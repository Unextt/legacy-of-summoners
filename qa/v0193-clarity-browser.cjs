'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{execFileSync}=require('node:child_process');
const {chromium,webkit,devices}=require('playwright'),{G,builds,make,stone}=require('./v018-rifts-balance.cjs'),{GAME,T}=require('./merge-pwa-fixture.cjs');
const engine=process.argv[2],type={chromium,webkit}[engine];assert(type);
const root=process.cwd(),out='qa-output/v018',prior=execFileSync('git',['show','1845603568817715595aa3726cf7c377cd268df1:'+GAME],{encoding:'utf8',maxBuffer:8*1024*1024});
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),file=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!file.startsWith(root+path.sep))return res.writeHead(404).end();try{res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
const setup=async(browser,width,old)=>{const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height:852},serviceWorkers:'block'});await ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));if(old)await p.route('**/'+GAME,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:prior}));await p.goto('http://127.0.0.1:'+server.address().port+'/'+GAME);return {ctx,p,errors};};
const inspect=async(p,raw,view)=>p.evaluate(({raw,view})=>{
 s=G.load(raw);if(!s)throw Error('profile load');smoothStop();infoStack=[];tab=view.tab||'hunt';worldPage=view.world||'field';shopPage=view.shop||'shop';inventoryPage=view.inv||'gear';cityViewed=null;invSelected=null;invForge=false;message='';
 if(view.info)infoStack=[view.info];
 render();window.scrollTo(0,0);
 const visible=el=>!!(el.getClientRects().length&&el.clientWidth&&el.clientHeight&&!el.closest('[hidden]'));
 const scope=document.querySelector('.info-sheet')||document.querySelector('#app');
 const controls=[...scope.querySelectorAll('button[data-act],select,input')].filter(visible);
 const counts={},rows={};
 for(const el of controls){const key=el.dataset.act||el.getAttribute('name')||el.tagName;const id=key+'#'+(counts[key]=(counts[key]||0)+1);const r=el.getBoundingClientRect();const value=el.textContent.trim();
 const overflow=Math.max(0,el.scrollWidth-el.clientWidth-2,el.scrollHeight-el.clientHeight-2);
 const range=document.createRange(),walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),ys=[];while(walker.nextNode()){const n=walker.currentNode;if(!n.textContent.trim())continue;range.selectNodeContents(n);for(const b of range.getClientRects())if(b.height>0)ys.push(Math.round(b.top));}
 rows[id]={w:r.width,h:r.height,text:value,lines:new Set(ys).size,overflow};}
 const fixed=[...document.querySelectorAll('#nav button,.inv-cell,.battle-skill')].filter(visible).map(el=>{const r=el.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height)];});
 return {width:innerWidth,scroll:document.documentElement.scrollWidth,height:scope.scrollHeight,rows,fixed,text:scope.innerText.slice(0,30000)};
},{raw,view});
async function run(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await type.launch();const report=[];
 try{for(const width of [320,393,430]){
 const A=await setup(browser,width,true),B=await setup(browser,width,false);
 try{
 const fixture=make(G,150,builds[4],2,4);fixture.rifts.highest=6;stone(G,fixture,5,4,108662,'ice');const raw=JSON.stringify(fixture);
 const helpKeys=['city','autoSkills','encounters','forgeExtra','sets','hero','belt','pets','taming','evolution','jobs','gear','forge','stones','cards','boss','hunt','farm','loot','dungeon','economy','market','save'];
 const views=[...['field','city','dungeon','boss','rifts'].map(world=>({tab:'hunt',world})),...['gear','cards','materials','echo','rifts'].map(inv=>({tab:'inventory',inv})),...['shop','market','warehouse','village'].map(shop=>({tab:'shop',shop})),...['pets','skills','settings'].map(tab=>({tab})),...helpKeys.map(k=>({tab:'settings',info:'help/'+k})),...['guide','hero','belt','sets','setCatalog','autoskills','worldmap','bestiary','petbook','bosssets'].map(info=>({info})),...Object.keys(G.pets).map(k=>({tab:'pets',info:'petkind/'+k})),...Object.keys(G.bossCards).map(k=>({info:'bosscard/'+k})),...Object.keys(G.quests).map(k=>({info:'quest/'+k})),...Object.keys(G.skills).filter(k=>G.canLearn(fixture,k)).map(k=>({tab:'skills',info:'skill/'+k}))];
 let checked=0,compact=0,expanded=0;const warnings=[];
 for(const view of views){
 const a=await inspect(A.p,raw,view),b=await inspect(B.p,raw,view);checked++;
 assert(b.scroll<=b.width+1||b.scroll<=a.scroll+1,'new horizontal page overflow '+JSON.stringify({view,width,a:a.scroll,b:b.scroll}));
 assert.deepEqual(b.fixed,a.fixed,'fixed controls resized '+JSON.stringify({view,width}));
 for(const [id,n] of Object.entries(b.rows)){const o=a.rows[id];if(!o)continue;if(n.overflow>o.overflow+2)throw Error('new clipped control '+JSON.stringify({view,width,id,old:o,new:n}));if(n.text!==o.text&&n.text.length<=o.text.length&&n.lines>o.lines+1)throw Error('new line wrap '+JSON.stringify({view,width,id,old:o,new:n}));if(n.h>o.h+2||n.lines>o.lines)warnings.push({view,id,oldHeight:o.h,newHeight:n.h,oldLines:o.lines,newLines:n.lines});}
 if(b.height<a.height-2)compact++;else if(b.height>a.height+2)expanded++;
 assert(!/undefined|NaN/.test(b.text),'invalid visible text '+JSON.stringify(view));
 if(width===393&&['help/gear','help/save','petkind/wyrm','skill/bolt'].includes(view.info)){await A.p.screenshot({path:out+'/'+engine+'-clarity-before-'+view.info.replace('/','-')+'.png'});await B.p.screenshot({path:out+'/'+engine+'-clarity-after-'+view.info.replace('/','-')+'.png'});}
 }
 if(width===393)for(const build of builds)for(let race=0;race<3;race++){
 const f=make(G,150,build,2,race),raw2=JSON.stringify(f),v={tab:'skills'};
 const a=await inspect(A.p,raw2,v),b=await inspect(B.p,raw2,v);assert(b.scroll<=Math.max(b.width,a.scroll)+1);assert.deepEqual(b.fixed,a.fixed);checked++;
 }
 assert.deepEqual(A.errors,[]);assert.deepEqual(B.errors,[]);
 report.push({width,checked,compact,expanded,warnings});
 }finally{await A.ctx.close();await B.ctx.close();}
 }}finally{await browser.close();}
 fs.writeFileSync(out+'/'+engine+'-clarity.json',JSON.stringify(report,null,2));console.log('CLARITY '+JSON.stringify(report.map(({warnings,...r})=>({...r,wrapReview:warnings.length}))));
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
