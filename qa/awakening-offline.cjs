const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path');
const engine=process.argv[2]||'chromium',stage=process.argv[3]||'after',dir='qa-output/awakening/'+stage;
fs.mkdirSync(dir,{recursive:true});
const server=http.createServer((req,res)=>{
 const file=path.resolve('.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(process.cwd()+'/')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
 res.setHeader('content-type',({'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await require('playwright')[engine].launch({executablePath:process.env.QA_BROWSER||undefined});
 const url='http://127.0.0.1:'+server.address().port+'/summoners-v010c-demo.html';
 try{
 const c=await browser.newContext({viewport:{width:393,height:844},isMobile:true,hasTouch:true,locale:'ru'});
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 p.on('dialog',d=>d.accept());
 await p.goto(url);
 await p.evaluate(()=>{
 const h=G.fresh('Offline');Object.assign(h,{lv:105,jlv:50,path:'mage',spec:'pyro',jp:22000});
 const w=G.grantGear(h,'robe');h.items[w].favorite=true;
 for(const [k,g] of Object.entries(G.gear).filter(([k,g])=>g.lv<=80&&!g.dropOnly).slice(-12))G.grantGear(h,k,()=>.85,true,{lv:g.lv,kind:'boss'});
 h.skill.sig_pyro=8;h.hp=G.maxHp(h);h.mp=G.maxMp(h);s=h;tab='inventory';inventoryPage='gear';render();
 if(!save())throw Error('save');
 });
 await p.locator('[data-act="kitSave:1"]').evaluate(b=>{b.closest('details').open=true;b.click()});
 const test=await p.evaluate(()=>{
 const kit=readKit('1');if(!kit)throw Error('missing kit');
 const start=s.jp;G.Talent.train(s,'tal_pyro_1');
 if(!save())throw Error('journal');
 const preview=previewKit(kit);
 if(!preview||preview.jp!==start||previewKit({...kit,gear:['missing']}))throw Error('kit validation');
 act('kitUse:1');
 if(s.jp!==start||G.Talent.spent(s))throw Error('refund');
 act('invBulk');act('invMarkAll');
 if(!invMarked.size||[...invMarked].some(k=>G.equipped(s).includes(k)||s.items[k].favorite))throw Error('protection');
 const key=Array.from(invMarked)[0],q=G.rarityOf(s.items[key],G.gearFor(key));
 const select=document.querySelector('[data-bag=quality]');select.value=String(q);select.dispatchEvent(new Event('change',{bubbles:true}));
 if(invMarked.size)throw Error('stale selection');
 act('invMarkAll');if(!invMarked.size||[...invMarked].some(k=>G.rarityOf(s.items[k],G.gearFor(k))!==q))throw Error('filter');
 act('invBulk');tab='skills';render();act('infoOpen:skill/sig_pyro');
 if(!document.querySelector('.chain-info')?.textContent.includes('горит'))throw Error('combo details');
 infoStack=[];tab='settings';era().more='display';render();
 for(const mode of ['high','off','low','medium']){
  const el=document.querySelector('#pulse-mode');el.value=mode;el.dispatchEvent(new Event('change',{bubbles:true}));
  if(document.body.dataset.pulse!==mode)throw Error('mode');
 }
 if(!save())throw Error('save');
 return [s.name,s.jp,s.owned.length,s.skill.sig_pyro];
 });
 console.log('actions',test,errors);assert.deepEqual(errors,[]);
 await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,null,{timeout:210000});
 const proof=await p.evaluate(async()=>{
  const reg=await navigator.serviceWorker.ready;
  return new Promise(resolve=>{const channel=new MessageChannel();channel.port1.onmessage=e=>resolve(e.data);reg.active.postMessage({type:'PWA_CACHE_VERIFY'},[channel.port2]);});
 });
 console.log(proof);assert(proof.complete&&proof.count===1339&&proof.version==='V0.37.0');
 await p.close();server.close();server.closeAllConnections();
 const probe=await c.newPage();
 assert.equal(await probe.goto(url.replace('summoners-v010c-demo.html','network-check')).then(()=>true,()=>false),false);
 await probe.close();const q=await c.newPage();q.on('pageerror',e=>errors.push(String(e)));
 await q.goto(url);await q.waitForFunction(()=>typeof s!=='undefined'&&s&&navigator.serviceWorker.controller);
 assert.deepEqual(await q.evaluate(()=>[s.name,s.jp,s.owned.length,s.skill.sig_pyro]),test);
 await q.reload();await q.waitForFunction(()=>typeof s!=='undefined'&&s);
 assert.deepEqual(await q.evaluate(()=>[s.name,s.jp,s.owned.length,s.skill.sig_pyro]),test);
 assert.deepEqual(errors,[]);console.log('PASS offline reopen + reload');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
