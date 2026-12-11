'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {chromium,webkit,devices}=require('playwright');
const engine=process.argv[2]||'chromium',type={chromium,webkit}[engine];
const root=process.cwd(),phase=process.argv[3]||'all';let blocked=false,blockedCount=0;
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.md':'text/plain; charset=utf-8'};
const server=http.createServer((req,res)=>{
 if(blocked){blockedCount++;req.socket.destroy();return;}
 try{const u=new URL(req.url,'http://127.0.0.1'),file=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
 if(!file.startsWith(root+path.sep))return res.writeHead(403).end();
 const data=fs.readFileSync(file);res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');res.setHeader('cache-control','no-store');res.end(data);
 }catch{res.writeHead(404).end();}
});
(async()=>{let browser,ctx,profile;try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const options={...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width:393,height:852},serviceWorkers:'allow'};
 if(phase!=='offline'){
 browser=await type.launch();ctx=await browser.newContext(options);
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(origin+'/index.html');
 await page.locator('.launch-help > summary').click();await page.locator('#credits > summary').click();
 assert(await page.locator('#credits').evaluate(e=>e.open));
 assert(await page.locator('#credits pre').isVisible());
 await page.locator('.credits-back').click();assert(!(await page.locator('#credits').evaluate(e=>e.open)));
 assert.equal(new URL(page.url()).pathname,'/index.html');
 assert(await page.getByRole('link',{name:'Войти в игру'}).isVisible());
 console.log('PASS launcher credits return');
 await page.goto(origin+'/summoners-v010c-demo.html');
 await page.waitForFunction(()=>typeof G!=='undefined'&&typeof petEnchantPreview==='function');
 const result=await page.evaluate(()=>{
  const check=(v,m)=>{if(!v)throw Error(m)};
  const h=G.fresh('R14.FIX QA','wild');h.lv=50;h.gold=10000;
  const id=G.grantPet(h,'wolf'),donor=G.grantPet(h,'wolf');check(id&&donor,'pet fixture');
  const p=h.pets[id];p.lv=20;p.stage=2;p.plus=2;p.training.power=2;p.training.skill=1;
  const before=JSON.stringify(h),quote=petEnchantPreview(h,id);
  check(JSON.stringify(h)===before,'preview mutated save');
  check(quote.current===2&&quote.next===3&&quote.attack[1]>quote.attack[0],'attack preview');
  check(Math.abs(quote.skill[1]-quote.skill[0]-.06)<1e-8,'skill multiplier');
  check(G.enchantPet(h,id,donor,()=>0,false),'enchant success');
  check(Math.abs(G.petAttack(h,id)-quote.attack[1])<1e-8,'attack matches');
  check(G.petSkillPower(h.pets[id])===quote.skill[1],'skill matches');
  check(infoUnity(h,id,'active').value===quote.unity[1].value,'active unity matches');
  check(infoUnity(h,id,'belt').value===quote.belt[1].value,'belt unity matches');
  s=h;tab='pets';petSelected=id;render();
  check(document.querySelector('.pet-enchant-preview')?.textContent.includes('Базовая атака питомца'),'preview rendered');
  h.pets[id].plus=5;const max=petEnchantPreview(h,id);
  check(max.current===5&&max.next===5&&max.attack[0]===max.attack[1],'max preview');
  const k=G.grantGear(h,'robe');check(k,'gear fixture');const colors=[];
  for(let q=0;q<6;q++){
   h.items[k].rarity=q;
   const box=document.createElement('div');box.innerHTML=lootItem({type:'gear',id:k,rarity:q,count:1,status:'kept'})+invCell(k);document.body.append(box);
   const loot=box.querySelector('.loot-item'),inv=box.querySelector('.inv-cell'),label=loot.querySelector('span');
   const a=getComputedStyle(loot).borderTopColor,b=getComputedStyle(inv).borderTopColor,c=getComputedStyle(label).color;
   check(a===b&&c===b,'rarity '+q+': '+a+'/'+b+'/'+c);colors.push(a);box.remove();
  }
  check(!hasOfflineActivity({elapsed:100,simulated:0,reason:'Автоохота не была запущена'}),'idle report');
  check(!hasOfflineActivity({elapsed:120,farmMinutes:2,farmXpDelta:0}),'empty capped farm');
  check(hasOfflineActivity({simulated:1}),'active hunt');
  check(hasOfflineActivity({farmXpDelta:3}),'farm reward');
  check(hasOfflineActivity({sold:1}),'market sale');
  check(hasOfflineActivity({echo:{chest:1}}),'echo reward');
  const idle=G.fresh('Idle QA','wild');idle.offlineStamp=Date.now()-60000;idle.offlineTarget=null;
  localStorage.setItem(KEY,JSON.stringify(idle));offlineReport=null;restoreOffline();
  check(offlineReport===null,'idle restore produced report');
  const raw=localStorage.getItem(KEY);check(raw&&JSON.parse(raw).offlineStamp>idle.offlineStamp,'checkpoint consumed');
  restoreOffline();check(offlineReport===null,'repeated idle report');
  return {quote,colors,offline:'idle restore + repeated restore + activity predicates'};
 });
 console.log('PASS pet enchantment preview, six gear rarity colors, offline report',JSON.stringify(result));
 assert.deepEqual(errors,[]);
 await ctx.close();ctx=null;await browser.close();browser=null;
 }
 if(phase==='ui')return;
 // Real browser-process restart, not an offline reload (Chromium can bypass SW on reload).
 profile=fs.mkdtempSync(path.join(os.tmpdir(),'r14-fix-offline-'));
 const errors=[],open=async()=>{ctx=await type.launchPersistentContext(profile,options);const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(origin+'/');return p;};
 const ready=async p=>p.waitForFunction(async()=>{const reg=await navigator.serviceWorker.getRegistration();if(!reg?.active||navigator.serviceWorker.controller?.state!=='activated')return false;
 for(const n of await caches.keys())if(n.includes('83958565e486c2a5')){const c=await caches.open(n);if((await c.keys()).length===457)return true;}return false;
 },{},{timeout:180000});
 let p=await open();await ready(p);
 await p.getByRole('link',{name:'Войти в игру'}).click();await p.waitForFunction(()=>typeof G!=='undefined');
 await p.evaluate(()=>{s=G.fresh('Offline FIX QA','wild');if(!save())throw Error('save');});
 const bytes=await p.evaluate(()=>localStorage.getItem(KEY));assert(bytes);
 await ctx.close();ctx=null;blocked=true;
 const noNetwork=await new Promise(resolve=>{const req=http.get(origin+'/network-probe',()=>resolve(false));req.on('error',()=>resolve(true));});assert(noNetwork);
 p=await open();await ready(p);await p.getByRole('link',{name:'Войти в игру'}).click();
 await p.waitForFunction(()=>s?.name==='Offline FIX QA');
 const after=await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)));
 const before=JSON.parse(bytes);for(const field of ['name','lv','gold','jp','pets','items','echo'])assert.deepEqual(after[field],before[field],field);
 assert(blockedCount>0);assert.deepEqual(errors,[]);console.log('PASS cold offline process restart, blocked requests '+blockedCount+', protected save unchanged');
 }finally{blocked=false;if(ctx)await ctx.close();if(browser)await browser.close();if(profile)fs.rmSync(profile,{recursive:true,force:true});server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
