'use strict';
const fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const root=path.resolve(process.env.QA_WEB_ROOT || 'dist');
const catalog=process.env.QA_CATALOG==='1';
const mime={html:'text/html; charset=utf-8',js:'application/javascript',css:'text/css',json:'application/json',png:'image/png',webp:'image/webp',svg:'image/svg+xml'};
const stub='window.YaGames={init:async()=>({features:{LoadingAPI:{ready:()=>{window.catalogReady=true}}}})}';
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    const pathname=url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname);
    if(catalog&&pathname==='/sdk.js'){
      res.writeHead(200,{'Content-Type':mime.js});
      return res.end(stub);
    }
    const file=path.resolve(root,'.'+pathname);
    if(!file.startsWith(root+path.sep))throw Error('outside test root');
    const data=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':mime[file.split('.').at(-1)]||'application/octet-stream'});
    res.end(data);
  }catch{res.writeHead(404);res.end();}
});
async function sample(browser,url,width,locale,expected){
  const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:820},
    locale:locale==='ru'?'ru-RU':'en-US',serviceWorkers:'block'});
  const p=await ctx.newPage(),errors=[];
  p.setDefaultTimeout(9000);
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.goto(url);
    if(catalog)await p.waitForFunction(()=>window.catalogReady);
    await p.locator('[data-los-language]').first().selectOption(locale);
    if(!catalog)await p.locator('[data-los-text="launch.enter"]').tap();
    const hero=p.locator('#create input[name=name]');
    await hero.fill('QA Credits');
    await hero.press('Enter');
    await p.waitForFunction(()=>s?.name==='QA Credits');
    await p.locator('button[data-act="tab:settings"]:visible').tap();
    await p.locator('button[data-act="era:more:about"]:visible').tap();
    const details=p.locator('.about-credits');
    const summary=details.locator('summary');
    assert.equal((await summary.innerText()).trim(),locale==='ru'?'Авторы и лицензии':'Credits and licenses');
    const read=p.locator('.about-credits pre');
    assert.equal(await read.isVisible(),false);
    // The background world legitimately advances periodic timestamps. Only a
    // synchronous write from opening/closing this disclosure would be a regression.
    await p.evaluate(()=>{
      const orig=Storage.prototype.setItem;
      const details=document.querySelector('.about-credits');
      let dispatch=false;
      window.creditsWrites=0;
      details.addEventListener('click',()=>{dispatch=true;queueMicrotask(()=>{dispatch=false;});},{capture:true});
      Storage.prototype.setItem=function(...args){
        if(dispatch&&args[0]==='legacy-summoners-v014')window.creditsWrites++;
        return orig.apply(this,args);
      };
    });
    const readProgress=()=>p.evaluate(()=>{
      const v=JSON.parse(localStorage.getItem('legacy-summoners-v014'));
      return [v.name,v.lv,v.xp,v.jp,v.gold,v.crystals,v.hp,v.mp,v.weapon,v.owned,v.items,v.pets];
    });
    const saveBefore=await readProgress();
    await ctx.setOffline(true);
    await summary.tap();
    assert.equal(await read.isVisible(),true);
    assert.equal(await read.textContent(),expected);
    assert.equal(await details.locator('a[href="https://creativecommons.org/licenses/by/4.0/"]').count(),1);
    assert.equal(await details.locator('a[href="https://creativecommons.org/publicdomain/zero/1.0/"]').count(),1);
    assert.deepEqual(await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]),[width,width]);
    assert(await read.evaluate(el=>el.scrollWidth<=el.clientWidth));
    assert.deepEqual(await readProgress(),saveBefore);
    await summary.tap();
    assert.equal(await read.isVisible(),false);
    assert.equal(await p.evaluate(()=>window.creditsWrites),0);
    assert.deepEqual(errors,[]);
  }finally{await ctx.close();}
}
(async()=>{
  const expected=(await fs.readFile('ASSET-CREDITS.md','utf8')).trim();
  assert.equal((await fs.readFile(path.join(root,'ASSET-CREDITS.md'),'utf8')).trim(),expected);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const engine=process.argv[2]||'chromium',type={chromium,webkit}[engine];
  const browser=await type.launch(engine==='chromium'&&process.env.CHROMIUM_PATH?
    {executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:undefined);
  try{
    for(const width of [320,393])for(const locale of ['ru','en'])
      await sample(browser,'http://127.0.0.1:'+server.address().port+'/',width,locale,expected);
    console.log(`PASS ${engine} ${catalog?'catalog SDK stub':'PWA launcher'}: in-game notices unchanged, available offline, no overflow or save writes (320/393 RU/EN)`);
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
