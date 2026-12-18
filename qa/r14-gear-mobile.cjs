'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const root=path.resolve(process.env.LOS_REPO||process.cwd());
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const serve=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file));
 }catch{return res.writeHead(404).end();}
});
const W='art_a04_weapon_05',pwaSave='legacy-summoners-v014';
const langs=(process.env.LANGS||'ru,en').split(','),widths=(process.env.WIDTHS||'320,393,430').split(',').map(Number);
const checks=[],issues=[];
let browser;

async function audit(){
 const {loadEngine}=require(path.join(root,'qa/merge-pwa-fixture.cjs'));
 const G=loadEngine(await fs.readFile(path.join(root,'summoners-v010c-demo.html')));
 const seed=G.fresh('R1.4 Equipment UX','shadow');
 Object.assign(seed,{lv:150,path:'warrior',spec:'assassin',jlv:50,jp:50000,gold:999999,cubes:100,armorCubes:100,aimstone_q3:5,healstone_q5:5,potions:10});
 assert.equal(G.grantGear(seed,W),W);assert(G.equip(seed,W));
 Object.assign(seed.items[W],{plus:9,grade:4,rarity:3,mastery:{},affix:'plain',temper:0,lines:[{key:'crit',roll:94},{key:'critMult',roll:91},{key:'accuracy',roll:81}]});
 assert(G.Loot32.valid(seed.items[W],G.gearFor(W)));
 for(const k of ['celestial_armor','celestial_head','celestial_feet','celestial_ring','celestial_belt']){assert(G.grantGear(seed,k));assert(G.equip(seed,k));}
 assert(G.grantGear(seed,'thornblade')||G.grantGear(seed,'blade'));
 const echo=(model,effects=[])=>{
   const id='x'+seed.echo.seq++;
   seed.echo.items[id]={model,effects,locked:false,stored:false};return id;
 };
 const relic=echo('r5-1',['tempo3','phys0','guard0','pack0']);assert(G.Echo.equip(seed,relic));
 const storm=echo('w5-2'),pack=echo('w5-7');assert(G.Echo.equip(seed,storm));
 seed.aura.chests=2;seed.aura.owned=['fire','light'];assert(G.Aura.equip(seed.aura,'light'));
 seed.hp=G.maxHp(seed);seed.mp=G.maxMp(seed);
 assert(G.load(JSON.stringify(seed)),'valid synthetic save');
 await new Promise(resolve=>serve.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+serve.address().port+'/';
 const wk=process.argv.includes('--webkit');
 browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_PATH||undefined}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const width of widths)for(const lang of langs){
  const c=await browser.newContext({...devices['iPhone 13'], viewport:{width,height:844},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'});
  await c.addInitScript(()=>{window.setInterval=()=>0;});
  const p=await c.newPage(),errors=[];
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  try{
   await p.goto(url);await p.evaluate(([k,raw])=>localStorage.setItem(k,raw),[pwaSave,JSON.stringify(seed)]);
   await p.locator('[data-los-text="launch.enter"]').click();
   await p.waitForFunction(()=>typeof s!=='undefined'&&s?.name==='R1.4 Equipment UX');
   await p.evaluate(lang=>{LosI18n.setLanguage(lang);render();},lang);
   const scope=(a,parent)=>parent.locator('[data-act="'+a+'"]').first();
   const click=async(a,parent=p)=>scope(a,parent).click();
   const shell=async(name,sel,contains,asset)=>{
    const loc=p.locator(sel).last();await loc.waitFor();
    const m=await loc.evaluate(el=>{
     const root=document.documentElement;
     const b=el.getBoundingClientRect();
     const n=el.querySelector('h2,h3');
     return {horizontal:el.scrollWidth-el.clientWidth,page:root.scrollWidth-root.clientWidth,rect:[Math.round(b.left),Math.round(b.right)],title:n?.textContent||'',text:el.innerText};
    });
    if(m.horizontal>1||m.page>1||m.rect[0]<-1||m.rect[1]>width+1)issues.push({wk,width,lang,name,kind:'overflow',m:{...m,text:undefined}});
    for(const needle of contains||[])assert(m.text.includes(needle),lang+' '+name+' lacks '+needle+': '+m.text.slice(0,350));
    if(asset){const image=loc.locator(asset).first();await image.waitFor({state:'attached'});assert(await image.evaluate(async img=>{try{await img.decode();return img.naturalWidth>0;}catch{return false;}}),name+' art decode');}
    if(lang==='en'){
     const hits=m.text.split('\n').map(l=>l.trim()).filter(l=>/[А-Яа-яЁё]{2}/.test(l));
     if(hits.length)issues.push({wk,width,lang,name,kind:'Russian UI in EN',hits:[...new Set(hits)].slice(0,14)});
    }
    checks.push({width,lang,name,horizontal:m.horizontal,page:m.page});if(process.env.QA_TRACE)console.error(width,lang,name);
   };
   await click('tab:inventory');
   await shell('inventory','.inv-equipped',[],'.ui21-hero-figure img');
   await click('invOpen:'+W,p.locator('.inv-equipped'));
   await shell('gear details','.inv-sheet',[lang==='en'?'Primary affix':'Главное свойство'],'.inv-detail-art img');
   assert(await p.evaluate(()=>document.activeElement?.closest('.inv-sheet')!==null),'focus enters item dialog');
   assert(await p.locator('.inv-sheet .sheet-close').evaluate(e=>e.offsetWidth===44&&e.offsetHeight===44&&getComputedStyle(e).fontSize==='20px'&&e.hasAttribute('aria-label')));
   await p.keyboard.press('Escape');
   await p.locator('.inv-sheet').waitFor({state:'detached'});
   assert.equal(await p.evaluate(()=>document.activeElement?.dataset.act),'invOpen:'+W);
   await click('invOpen:'+W,p.locator('.inv-equipped'));
   await click('forge:'+W,p.locator('.inv-sheet'));
   await shell('grade/sharpen','.inv-sheet',[lang==='en'?'Next grade':'Следующее улучшение',lang==='en'?'If sharpening succeeds':'Если заточка удастся'],'.inv-detail-art img');
   await click('forgeMode:reforge',p.locator('.inv-sheet'));
   await shell('reforge choices','.inv-sheet',[lang==='en'?'Primary affix':'Главное свойство']);
   await click('lootForge:offer',p.locator('.inv-sheet'));
   await shell('reforge proposal','.inv-sheet',[lang==='en'?'Range':'Диапазон',lang==='en'?'Primary affix':'Главное свойство']);
   await click('lootForge:keep',p.locator('.inv-sheet'));
   await click('forgeMode:stones',p.locator('.inv-sheet'));
   await click('stoneQuality:3',p.locator('.inv-sheet'));
   await click('stoneFamily:aimstone',p.locator('.inv-sheet'));
   await shell('socket preview','.inv-sheet',['→']);
   await click('socket:'+W+':aimstone_q3',p.locator('.inv-sheet'));
   assert(await p.evaluate(w=>s.items[w].stones.includes('aimstone_q3'),W));
   await click('invForgeBack',p.locator('.inv-sheet'));
   await click('invClose',p.locator('.inv-sheet'));

   await click('echoEquipped:'+storm,p.locator('.inv-equipped'));
   await shell('wings','.echo-inventory',[lang==='en'?'Interrupting a heavy attack refunds':'Прерывание тяжёлой атаки возвращает'],'.echo-detail img');
   await click('echoPick:'+pack);
   await shell('wing comparison','.echo-detail',[lang==='en'?'your main pet’s next basic attack':'следующий обычный удар главного питомца',lang==='en'?'Interrupting a heavy attack refunds':'Прерывание тяжёлой атаки возвращает']);
   await click('echoEquip:'+pack);
   await p.waitForFunction(pack=>s.echo.worn.wing===pack&&!echoBusy,pack);
   await click('echoEquipped:'+relic);
   await shell('relic details','.echo-detail',[lang==='en'?'Shortens a profession or specialization skill’s cooldown':'Сокращает восстановление навыка профессии или специализации'],'.echo-effect img');
   await click('invpage:gear');
   await click('infoOpen:aura/field');
   await shell('aura collection','.info-sheet',[],'.aura-preview img');
   await click('auraPreview:fire',p.locator('.info-sheet'));
   await click('auraEquip:fire',p.locator('.info-sheet'));
   assert.equal(await p.evaluate(()=>s.aura.worn),'fire');
   await click('auraMode:chests',p.locator('.info-sheet'));
   await shell('aura chests','.info-sheet',[]);
   await click('auraOpen',p.locator('.info-sheet'));
   assert.equal(await p.evaluate(()=>s.aura.chests),1);
   await p.locator('.info-sheet .info-close').click();
   await click('invBulk');
   await click('invMarkAll');
   assert(await p.evaluate(w=>!invMarked.has(w)&&invMarked.size>0,W));
   await shell('bag bulk selection','.inv-bag',[]);
   await click('invBulk');
   assert.deepEqual(errors,[]);
  }catch(e){issues.push({wk,width,lang,kind:'test issue',message:String(e).slice(0,3500),errors:[...errors],current:await p.locator('body').innerText({timeout:2000}).then(x=>x.slice(0,250)).catch(()=>undefined)});}
  finally{await c.close();}
 }
 console.log(JSON.stringify({checks,issues},null,2));
 if(issues.length)process.exitCode=1;
}
audit().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();serve.close();});
