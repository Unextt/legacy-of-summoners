'use strict';
// QA_SITE can point to the combined candidate; synthetic save, no external publishing/service workers.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright'),{GAME,T}=require('./merge-pwa-fixture.cjs');
const root=path.resolve(process.env.QA_SITE||'.'),engine=process.argv[2]||'chromium',type={chromium,webkit}[engine];
const server=http.createServer((req,res)=>{const f=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404).end();return;}
 res.setHeader('content-type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch(process.env.QA_BROWSER?{executablePath:process.env.QA_BROWSER}:{});try{
for(const width of [320,393,430])for(const lang of ['ru','en']){
 const c=await b.newContext({locale:lang,viewport:{width,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});try{
 await c.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0},T);const p=await c.newPage(),errors=[];p.setDefaultTimeout(4500);p.on('pageerror',err=>errors.push(err.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/'+GAME);
 await p.evaluate(lang=>{const h=G.fresh('Clarity','dawn');Object.assign(h,{lv:150,path:'warrior',spec:'ravager',jlv:40,jp:30000});h.growthMastery.race_dawn_1=2;h.skill.frenzy=5;h.skill.legend_ravager_1=3;h.hp=G.maxHp(h);h.mp=G.maxMp(h);s=G.load(JSON.stringify(h));if(!s)throw Error('fixture');LosI18n.setLanguage(lang);render();},lang);
 const act=id=>p.locator('[data-act="'+id+'"]').first(),tap=async(id)=>act(id).tap();
 const check=async(selector)=>{const block=p.locator(selector).first();await block.waitFor({state:'visible'});const d=await block.evaluate(el=>({doc:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,scroll:el.scrollWidth,box:el.clientWidth}));assert(d.doc<=d.client+1&&d.scroll<=d.box+1,JSON.stringify({d,width,lang,selector}));};
 await tap('tab:skills');await tap('era:growth:passive');await check('.aw-growth');let t=await p.locator('.aw-growth').innerText();
 const rate=await p.evaluate(()=>{const k='race_dawn_1';return [G.growthRegenRates(s).mp,G.growthRegenRates({...s,growthMastery:{...s.growthMastery,[k]:3}}).mp].map(infoNum).join(' → ')});
 assert(t.includes(rate+' MP/'+(lang==='ru'?'с':'s')),t);assert(t.includes(lang==='ru'?'% макс. MP/с':'% max MP/s'),t);
 const charges=await p.evaluate(()=>LosI18n.t('identity.ravager.desc'));assert(charges.includes(lang==='ru'?'пауза 6 с':'6s before charging again'),charges);
 const talent=await p.evaluate(()=>{let d=G.Talent.bySpec.ravager.map(k=>typeof k==='string'?G.Talent.catalog[k]:k).find(x=>x.effect==='guardCharge');return d?talentDescription(d,1):null});
 assert(talent&&talent.includes(lang==='ru'?'Ресурс: Ярость':'Resource: Rage'),String(talent));
 await tap('era:growth:active');await tap('infoOpen:skill/legend_ravager_1');await check('.info-sheet');t=await p.locator('.info-sheet').innerText();assert(t.includes(lang==='ru'?'Все заряды «Ярость»':'Full Rage charges'),t);
 assert.equal(errors.length,0,errors.join('\n'));console.log('PASS',engine,width,lang,rate);
 }finally{await c.close();}
}
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
