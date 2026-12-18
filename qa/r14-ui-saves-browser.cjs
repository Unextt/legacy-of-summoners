'use strict';
const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root=path.resolve(process.env.QA_WEB_ROOT||'dist');
const mime={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',json:'application/json',webmanifest:'application/manifest+json',png:'image/png',webp:'image/webp',svg:'image/svg+xml'};
const srv=http.createServer(async(req,res)=>{try {const u=new URL(req.url,'http://127.0.0.1');const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+'/'))throw Error();const b=await fs.readFile(f);res.setHeader('content-type',mime[f.split('.').at(-1)]||'application/octet-stream');res.end(req.method==='HEAD'?undefined:b);}catch{res.writeHead(404).end();}});
const status=(name,result)=>console.log(JSON.stringify({name,...result}));
const focus=page=>page.evaluate(()=>({tag:document.activeElement?.tagName,act:document.activeElement?.getAttribute('data-act'),text:document.activeElement?.innerText?.slice(0,55),sheet:!!document.activeElement?.closest('.info-sheet')}));
const state=page=>page.evaluate(()=>({name:s?.name,gold:s?.gold,lang:LosI18n.language}));
const appAct=(p,key)=>p.locator('button[data-act="'+key+'"]:visible').first();
const file=(content)=>({name:'synthetic-ui-save.json',mimeType:'application/json',buffer:Buffer.from(content)});
async function sample(browser,{engine,w,h,lang},url){
 const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width:w,height:h},locale:lang==='ru'?'ru-RU':'en-US',acceptDownloads:true});
 const p=await ctx.newPage(),error=[];p.setDefaultTimeout(9500);p.on('pageerror',e=>error.push(e.message));
 const tag=engine+':'+w+'x'+h+':'+lang;
 try{
 await p.goto(url);await p.locator('[data-los-language]').selectOption(lang);
 await p.locator('[data-los-text="launch.enter"]').tap();
 await p.locator('#create input[name=name]').fill('ШирокоеИмяСуммонераX');
 const selectGame=p.locator('#app select[data-los-language]');
 await selectGame.selectOption(lang==='ru'?'en':'ru');
 const draft=await p.locator('#create input[name=name]').inputValue();
 assert.equal(draft,'ШирокоеИмяСуммонераX');
 await selectGame.selectOption(lang);
 await p.locator('#create input[name=name]').fill('QA Origin');
 await p.locator('#create input[name=name]').press('Enter');
 await p.waitForFunction(()=>s?.name==='QA Origin');
 const actualLang=(await state(p)).lang;assert.equal(actualLang,lang);
 const scroll=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
 assert.deepEqual(scroll,[w,w]);
 await appAct(p,'tab:settings').tap();
 await appAct(p,'era:more:save').tap();
 const saveHead=(await p.locator('#savePanel h2').innerText()).trim();
 const saveButton=appAct(p,'import'),exp=appAct(p,'export');
 const labels=[await exp.innerText(),await saveButton.innerText(),saveHead];
 const got=p.waitForEvent('download');await exp.tap();
 const dl=await got;const body=JSON.parse(await fs.readFile(await dl.path(),'utf-8'));assert.equal(body.payload.name,'QA Origin');
 async function choose(data,answer){
  if(answer!==null){p.once('dialog',async d=>{status(tag,{confirm:d.message(),action:answer});await (answer?d.accept():d.dismiss());});}
  const choice=p.waitForEvent('filechooser');await saveButton.tap();await (await choice).setFiles(file(data));
 }
 const edited=JSON.stringify({...body,payload:{...body.payload,name:'QA Restored',gold:986}});
 await choose('<bad-json>',null);await p.locator('.toast').waitFor();
 const invalid=await p.locator('.toast').innerText();
 assert.equal((await state(p)).name,'QA Origin');
 await choose(edited,false);
 await p.locator('.toast').filter({hasText:lang==='ru'?'Импорт отменён.':'Import cancelled.'}).waitFor();assert.equal((await state(p)).name,'QA Origin');
 await choose(edited,true);await p.waitForFunction(()=>s?.name==='QA Restored'&&s.gold===986);
 await p.reload();await p.waitForFunction(()=>s?.name==='QA Restored'&&s.gold===986);
 status(tag,{save:'PASS',labels,invalid,filename:dl.suggestedFilename(),postReload:await state(p)});
 if((await p.locator('#savePanel').count())===0){await appAct(p,'tab:settings').tap();await appAct(p,'era:more:save').tap();}
 const button=appAct(p,'infoOpen:help/save');await button.focus();await p.keyboard.press('Enter');
 const sheet=p.locator('.info-sheet');
 await sheet.waitFor();
 const start=await focus(p);
 assert.match(await sheet.locator('.info-close').getAttribute('aria-label'),lang==='ru'?/^Закрыть/:/^Close/);
 await p.keyboard.press('Shift+Tab');const reverse=await focus(p);await p.keyboard.press('Tab');const forward=await focus(p);
 assert(start.sheet&&reverse.sheet&&forward.sheet);
 const guide=sheet.locator('button[data-act="infoOpen:guide"]');const guideText=await guide.innerText();await guide.tap();
 await p.locator('[data-ui-window="info/guide"]').waitFor();const nestedBack=appAct(p,'infoBack'),backText=await nestedBack.innerText();
 await nestedBack.tap();await p.locator('[data-ui-window="info/help/save"]').waitFor();
 await p.keyboard.press('Escape');await sheet.waitFor({state:'detached'});
 const after=await focus(p);assert.equal(after.act,'infoOpen:help/save');
 await button.focus();await p.keyboard.press('Enter');await sheet.waitFor();
 await p.waitForTimeout(1400);const timed=await focus(p);assert(timed.sheet);
 await guide.tap();await p.locator('[data-ui-window="info/guide"]').waitFor();
 await p.goBack();const afterBrowser={path:new URL(p.url()).pathname,sheet:await p.locator('.info-sheet').count()};
 assert.deepEqual(error,[]);
 status(tag,{modals:'PASS',start,reverse,forward,guideText,backText,after,timed,afterBrowser,error});
 }catch(e){process.exitCode=1;status(tag,{fail:String(e),url:p.url(),focus:await focus(p).catch(()=>null),toast:await p.locator('.toast').allTextContents().catch(()=>[]),error});}
 finally{await ctx.close();}
}
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/';
 const engine=process.argv[2]||'chromium',btype={chromium,webkit}[engine];assert(btype);
 const opts=engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']}:{};
 const browser=await btype.launch(opts);
 try{
  const widths=process.env.QA_WIDTH?[Number(process.env.QA_WIDTH)]:[320,393,430];
  for(const w of widths)for(const lang of process.env.QA_LANG?[process.env.QA_LANG]:['ru','en'])await sample(browser,{engine,w,h:({320:568,393:852,430:932})[w],lang},url);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>srv.close());
