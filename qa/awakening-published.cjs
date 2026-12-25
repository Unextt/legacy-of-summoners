'use strict';
// Manual release acceptance on the public URL. Use a disposable context,
// compare the released shell, then block the network before entering.
const assert=require('node:assert/strict');
const fs=require('node:fs'),crypto=require('node:crypto');
const root='https://unextt.github.io/legacy-of-summoners/';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const entries=JSON.parse(fs.readFileSync('sw.js','utf8').match(/^const ENTRIES = (.*);/m)[1]);
async function check(e){
 const r=await fetch(root+e.path,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(30000)});
 const body=Buffer.from(await r.arrayBuffer());
 if(!r.ok||sha(body)!==e.sha256)throw Error([e.path,r.status,body.length,sha(body),e.sha256].join(' '));
}
async function run(){
 const browser=await require('playwright').chromium.launch();
 const c=await browser.newContext({locale:'ru',viewport:{width:393,height:844},isMobile:true,hasTouch:true});
 const errors=[];
 c.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
 c.on('requestfailed',q=>console.log('Failure',q.url(),q.failure()?.errorText));
 c.on('pageerror',e=>errors.push(String(e)));
 try{
  await check({path:'sw.js',sha256:sha(fs.readFileSync('sw.js'))});
  const p=await c.newPage();
  await p.goto(root);
  console.log('Online',await p.locator('main > p').first().innerText());
  await p.waitForFunction(()=>/готов:|не завершена|Ошибка|Не удалось/i.test(document.querySelector('[role=status]')?.innerText||document.querySelector('#pwa-status')?.innerText||''),null,{timeout:210000});
  const status=await p.locator('#pwa-status').innerText();console.log(status);
  assert(status.includes('1339/1339'));
  const r=await p.evaluate(async()=>{
    const reg=await navigator.serviceWorker.ready;
    return new Promise(resolve=>{const channel=new MessageChannel();channel.port1.onmessage=e=>resolve(e.data);reg.active.postMessage({type:'PWA_CACHE_VERIFY'},[channel.port2])});
  });
  console.log('Readback',r);assert(r.complete&&r.count===entries.length&&r.version==='V0.37');
  await p.close();await c.setOffline(true);
  const t=await c.newPage();await t.goto(root);
  await t.getByRole('link',{name:'Войти в игру'}).click();
  await t.getByRole('button',{name:'Начать путешествие'}).waitFor();
  console.log('Offline',await t.title());assert.match(await t.title(),/V0\.37/);assert.deepEqual(errors,[]);
 }catch(e){
  console.warn(String(e));let bad=0;
  for(let i=0;i<entries.length;i+=6){
   await Promise.all(entries.slice(i,i+6).map(x=>check(x).catch(err=>{bad++;console.warn(x.path,String(err))})));
  }
  console.log('Integrity errors',bad,'of',entries.length);throw e;
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
