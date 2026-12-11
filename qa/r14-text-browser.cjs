'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {GAME,T,fixture,loadEngine}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME)),seed=JSON.stringify(fixture(G,'summoner','beast','wild',0));
const root=process.cwd(),out=path.join(root,'qa-output/text');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
  try{const p=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);assert(p.startsWith(root+path.sep));res.setHeader('content-type',types[path.extname(p)]||'application/octet-stream');res.end(fs.readFileSync(p));}
  catch{res.writeHead(404).end();}
});
(async()=>{
  fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/'+GAME,rows=[];
  for(const [name,type] of Object.entries({chromium,webkit})){
    const browser=await type.launch();try{
      for(const width of [320,393,430]){
        const ctx=await browser.newContext({...name==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width,height:852},serviceWorkers:'block'});
        try{
          await ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
          const p=await ctx.newPage(),errors=[];p.on('pageerror',err=>errors.push(err.message));p.on('dialog',d=>d.accept());await p.goto(url);
          const result=await p.evaluate(raw=>{
            s=G.load(raw);if(!s)throw Error('fixture');s.aimstone_q5=2;s.healstone_q5=2;s.luckstone_q5=2;
            const key=s.weapon;if(!G.stoneCanSocket(s,key,'aimstone_q5'))throw Error('socket fixture');
            const unpack=html=>{const el=document.createElement('div');el.innerHTML=html;return el.textContent;};
            const before=JSON.stringify(s),views=[infoHeroView(),masteryHeroView(),professionMasteryView(),skillInfoView('ward'),itemPropertyRows(key)];
            const transitions={};
            for(const family of ['aimstone','healstone','luckstone']){
              const id=G.stoneId(family,5),t=G.stoneTypes[id],n=G.stoneValue(id,G.gearFor(key).rank),current=G.stoneBonus(s,t.stat),next=Math.min(G.stoneCaps[t.stat],Math.round((current+n)*100)/100);
              const base=t.stat==='crit'?G.stats(s).crit*100-current:t.stat==='critMult'?G.stats(s).critMult*100-current:45;
              const expected=percentPair(base+current,base+next),actual=unpack(stoneCapPreview(key,id));
              if(!actual.includes(expected))throw Error(JSON.stringify({family,expected,actual}));
              transitions[family]={expected,actual};views.push(actual);
            }
            const speed=G.skillPreview(s,'ward',1,0).rows.find(r=>r.label.includes('Прибавка к бонусу скорости атаки'));
            if(!speed)throw Error('racial preview row');
            const actual=skillPercentValue(speed),a=G.combatTraits({...s,fight:null}).attackSpeed,b=G.combatTraits({...s,fight:{effects:{},racial:{haste:5}}}).attackSpeed;
            if(actual!==percentPair(a,b))throw Error('speed preview');
            for(const m of Object.values(G.Echo.catalog).filter(m=>m.slot==='wing'))views.push(echoWingStats(m));
            for(const id of Object.keys(G.pets))views.push(petIndividualText(id));
            if(JSON.stringify(s)!==before)throw Error('preview mutated save');
            const combined=views.map(unpack).join(' ');
            if(/п\s*\.\s*п\s*\.|процентн[а-яё]+ пункт|%\s*%/i.test(combined))throw Error('obsolete or duplicate percent unit');
            tab='inventory';inventoryPage='gear';invSelected=key;invForge=true;forgeMode='stones';stoneQ=5;stoneFamily='aimstone';render();
            return {transitions,speed:actual,views:views.length};
          },seed);
          await p.locator('.stone-selected').waitFor();
          assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
          await p.screenshot({path:path.join(out,name+'-'+width+'-crit.png'),animations:'disabled'});
          await p.evaluate(()=>{invSelected=null;invForge=false;tab='skills';infoStack=['skill/ward'];render();});
          assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
          await p.screenshot({path:path.join(out,name+'-'+width+'-skill.png'),animations:'disabled'});
          assert.deepEqual(errors,[]);
          rows.push({name,width,status:'PASS',...result});console.log(JSON.stringify(rows.at(-1)));
        }finally{await ctx.close();}
      }
    }finally{await browser.close();}
  }
  fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify(rows,null,2));
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
