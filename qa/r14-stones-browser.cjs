'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {GAME,T}=require('./merge-pwa-fixture.cjs');
const root=process.cwd(),out=path.join(root,'qa-output/stones');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
  try{const p=path.resolve(root,'.'+new URL(req.url,'http://127.0.0.1').pathname);assert(p.startsWith(root+path.sep));res.setHeader('content-type',types[path.extname(p)]||'application/octet-stream');res.end(fs.readFileSync(p));}
  catch{res.writeHead(404).end();}
});
(async()=>{
  fs.mkdirSync(out,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/'+GAME;
  const rows=[];
  for(const [name,type] of Object.entries({chromium,webkit})){
    const browser=await type.launch();try{
      for(const width of [320,393,430]){
        const ctx=await browser.newContext({...name==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width,height:852},serviceWorkers:'block'});
        try{
          await ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
          const p=await ctx.newPage(),errors=[];p.on('pageerror',err=>errors.push(err.message));p.on('dialog',d=>d.accept());await p.goto(url);
          const id=await p.evaluate(()=>{
            s=G.fresh('QA Stones','wild');s.lv=150;s.gold=10000;
            const ids={};for(const slot of ['weapon','armor','head']){
              const model=Object.keys(G.gear).find(k=>G.gear[k].rank===7&&G.gear[k].slot===slot&&!G.gear[k].dropOnly);
              ids[slot]=G.grantGear(s,model);if(!G.equip(s,ids[slot]))throw Error('equip');
            }
            s.manastone_q5=4;if(!G.socket(s,ids.weapon,'manastone_q5')||!G.socket(s,ids.weapon,'manastone_q5'))throw Error('socket');
            if(G.stoneBonus(s,'mp')!==180)throw Error('cap fixture');
            s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('save');
            tab='inventory';inventoryPage='gear';invSelected=ids.armor;invForge=true;forgeMode='stones';stoneQ=5;stoneFamily='manastone';render();
            return ids.armor;
          });
          const box=p.locator('.stone-selected');await box.waitFor();
          assert.match(await box.innerText(),/180\s*→\s*180/);assert.match(await box.innerText(),/дополнительного эффекта не будет/);
          assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
          await p.screenshot({path:path.join(out,name+'-'+width+'-cap.png'),animations:'disabled'});
          await p.locator('button[data-act="socket:'+id+':manastone_q5"]').click();
          assert.equal(await p.evaluate(()=>G.stoneBonus(s,'mp')),180);
          assert.equal(await p.evaluate(()=>s.manastone_q5),1);
          await p.reload();assert.equal(await p.evaluate(()=>G.stoneBonus(s,'mp')),180);assert.equal(await p.evaluate(()=>s.manastone_q5),1);assert.deepEqual(errors,[]);
          rows.push({name,width,status:'PASS',cap:180,inventory:1,persisted:true});console.log(JSON.stringify(rows.at(-1)));
        }finally{await ctx.close();}
      }
    }finally{await browser.close();}
  }
  fs.writeFileSync(path.join(out,'browser.json'),JSON.stringify(rows,null,2));
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
