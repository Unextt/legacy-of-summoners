'use strict';

const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const {GAME,T,loadEngine}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME));
const root=process.cwd(), types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 try{
  const file=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);
  assert(file.startsWith(root+path.sep));
  res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
 }catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/'+GAME;
 const engines=process.env.QA_ENGINES?.split(',')||['chromium','webkit'],rows=[];
 for(const name of engines){
  const browser=await ({chromium,webkit}[name]).launch(name==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{});
  try{for(const width of process.env.QA_WIDTHS?.split(',').map(Number)||[320,393,430])for(const lang of process.env.QA_LANGS?.split(',')||['ru','en']){
   const context=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width,height:844},serviceWorkers:'block',locale:lang==='ru'?'ru-RU':'en-US'});
   try{
    await context.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
    const page=await context.newPage(),errors=[],results=[];
    page.on('pageerror',err=>errors.push(err.message));page.on('dialog',d=>{if(d.message().includes('permanent')||d.message().includes('необрат'))return d.accept();return d.dismiss();});
    await page.goto(url);
    const synth=G.fresh('R1.4 mobile QA','wild');
    Object.assign(synth,{path:'summoner',spec:'beast',lv:150,jlv:15,jp:200000,gold:300000});
    for(const k of ['huntcall','legend_beast_1'])assert(G.learn(synth,k));
    for(const kind of Object.keys(G.pets).slice(0,6)){const id=G.grantPet(synth,kind);assert(id);if(kind==='wolf')assert(G.assignPet(synth,id,'active'));}
    synth.hp=G.maxHp(synth);synth.mp=G.maxMp(synth);
    const activeId=synth.activePet,C=G.Companions,model=Object.keys(C.models).find(k=>C.models[k].slot==='weapon');
    synth.companions=C.blank();synth.companions.bag[model]=1;
    await page.evaluate(({raw,lang})=>{s=G.load(raw);if(!s)throw Error('fixture');LosI18n.setLanguage(lang);render();},{raw:JSON.stringify(synth),lang});
    const action=(id)=>page.locator('[data-act="'+id+'"]').first();
    const tap=async id=>{try{await action(id).tap({timeout:5000});}catch(e){console.error(id,await page.evaluate(()=>document.body.innerText.slice(0,600)),errors);throw e;}};
    const check=async(state,selector)=>{
     const l=page.locator(selector).first();await l.waitFor({timeout:3000});
     results.push(await l.evaluate((el,state)=>{
      const overflow=Array.from(el.querySelectorAll('button,fieldset,.info-row,.pm-description,summary,select')).filter(x=>x.offsetWidth>0&&x.scrollWidth>x.clientWidth+3).map(x=>[x.dataset.act||x.className,x.scrollWidth-x.clientWidth,(x.textContent||'').trim().slice(0,120)]).slice(0,15);
      return {state,viewport:document.documentElement.clientWidth,doc:document.documentElement.scrollWidth,element:el.clientWidth,scroll:el.scrollWidth,text:(el.innerText||'').trim().slice(0,280),overflow};
     },state));
    };
    await tap('tab:skills');await tap('era:growth:active');await check('skills','.skill-list-row');
    await tap('infoOpen:skill/huntcall');await check('signature sheet','.info-sheet');await page.locator('.info-close').tap();
    await tap('infoOpen:skill/legend_beast_1');await check('legend sheet','.info-sheet');await page.locator('.info-close').tap();
    await tap('era:growth:job');await check('job','#ui21Profession');await tap('infoOpen:help/jobs');await check('job coaching','.info-sheet');await page.locator('.info-close').tap();
    assert(await action('jobStep').isEnabled());await tap('jobStep');assert(await page.evaluate(()=>s.jlv)>11);
    await check('talents','#legendTalents');
    const t='tal_beast_1';await tap('talentTrain:'+t);assert.equal(await page.evaluate(t=>s.legendTalents[t],t),1);
    await tap('era:growth:passive');await check('race passives','.aw-growth');
    await tap('tab:pets');await check('pet panel','.p24');
    await tap('p24:tame');await check('pet taming','#ui21Taming');
    const taming=action('infoOpen:help/taming'),target=await taming.boundingBox();
    assert(target && await taming.getAttribute('aria-label'),'pet taming help has a name');
    results.push({state:'taming help target',target:[target.width,target.height]});
    await tap('infoOpen:help/taming');await check('taming help','.info-sheet');await page.locator('.info-close').tap();await tap('p24:tame');
    await tap('infoOpen:petbook');await check('pet codex','.info-sheet');
    await tap('petBookFilter:owned');const species=page.locator('[data-act^="infoOpen:petkind/"]').first();await species.tap({timeout:3000});await check('species detail','.info-sheet');
    await page.locator('.info-close').tap();
    await tap('p24:pane:gear');await check('pet equipment','#ui21PetGear');
    await tap('compGear:'+activeId+':weapon:'+model);assert.equal(await page.evaluate(id=>s.companions.worn[id]?.weapon,activeId),model);
    await tap('compGear:'+activeId+':weapon:off');assert(!await page.evaluate(id=>s.companions.worn[id]?.weapon,activeId));
    await page.evaluate(()=>{const u=G.fresh('Profession choice QA','shadow');Object.assign(u,{lv:50,jlv:10,jp:99999});s=u;render();});
    await tap('tab:skills');await tap('era:growth:job');await check('profession choice','.profession-choice-list');
    await tap('path:warrior');assert.equal(await page.evaluate(()=>s.path),'warrior');
    await page.evaluate(()=>{s.jlv=40;render();});
    await check('specialization choice','.profession-choice-list');
    await tap('spec:guardian');assert.equal(await page.evaluate(()=>s.spec),'guardian');
    if(lang==='en'){
     for(const r of results.filter(x=>['race passives','talents','profession choice','specialization choice','job'].includes(x.state)))assert(!/[А-Яа-яЁё]/.test(r.text),r.state+' EN: '+r.text);
    }
    assert.deepEqual(errors,[]);
    rows.push({name,width,lang,results});
    console.log(JSON.stringify(rows.at(-1)));
   }finally{await context.close();}
  }}finally{await browser.close();}
 }
 assert.equal(rows.length,engines.length*(process.env.QA_WIDTHS?.split(',').length||3)*(process.env.QA_LANGS?.split(',').length||2));
 if(process.env.STRICT==='1')for(const env of rows)for(const r of env.results){if(r.target){assert(r.target.every(n=>n>=44),JSON.stringify({name:env.name,width:env.width,lang:env.lang,r}));continue;}assert(r.doc<=env.width+1,JSON.stringify({env,r}));assert(r.scroll<=r.element+1,JSON.stringify({env,r}));}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
