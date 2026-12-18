'use strict';
// Local browser smoke of the max-level route, using synthetic profiles only.
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const root=path.resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.png':'image/png'};
const host=http.createServer(async(req,res)=>{
  const raw=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(root,'.'+(raw==='/'?'/index.html':decodeURIComponent(raw)));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  try{const b=await fs.readFile(file);res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(b);}
  catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(resolve=>host.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+host.address().port+'/';
 const engines={chromium,webkit};
 for(const engine of (process.env.ENGINES||'chromium,webkit').split(',')){
  const exe=process.env[engine==='chromium'?'CHROME':'WEBKIT'];
  const b=await engines[engine].launch(exe?{executablePath:exe}:{});
  try{for(const [width,lang] of [[320,'ru'],[393,'en']]){
   const c=await b.newContext({...devices['iPhone 13'],viewport:{width,height:852},serviceWorkers:'block'});
   try{
    const p=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{window.setInterval=()=>0;});
    await p.goto(url);
    await p.locator('[data-los-language]').selectOption(lang);
    await p.locator('[data-los-text="launch.enter"]').click();
    await p.locator('#create input[name=name]').fill('QA Eternity');
    await p.locator('#create .primary').click();
    const card=p.locator('[data-dom-guide]');
    const act=(name)=>p.locator(`[data-act="${name}"]`).first();
    const show=async step=>{
     assert.equal(await card.count(),1,step);
     assert.equal(await card.getAttribute('data-dom-guide'),step);
     assert(await card.evaluate(e=>{
      const b=e.querySelector('button').getBoundingClientRect();
      return b.left>=0&&b.right<=innerWidth+1&&b.height>=44&&document.documentElement.scrollWidth<=innerWidth+1;
     }),`layout ${step}`);
    };
    await p.evaluate(()=>{s.lv=149;s.xp=0;render();});
    assert.equal(await card.count(),0);
    await p.evaluate(()=>{G.gain(s,1e9);render();});
    assert.equal(await p.evaluate(()=>s.lv),150);
    await show('campaign');
    await card.locator('button').click();
    assert(await p.locator('.atlas-viewport').isVisible());
    await p.locator('.info-close').click();
    await p.evaluate(()=>{s.bosses=G.zones.map(z=>z.requires).filter(Boolean);render();});
    await show('key');
    assert.equal(await card.locator('button').getAttribute('data-act'),'infoOpen:dungeon/eternalDungeon');
    await card.locator('button').click();
    assert(await act('dungeon:eternalDungeon').isEnabled());
    assert.equal(await p.evaluate(()=>s.run),null);
    await p.locator('.info-close').click();
    await p.evaluate(()=>{s.clears.eternalDungeon=1;s.keys.eternalDungeon=1;render();});
    await show('trial');
    await card.locator('button').click();
    assert(await act('dungeon:eternalTrial').isEnabled());
    assert.equal(await p.evaluate(()=>s.keys.eternalDungeon),1);
    await p.locator('.info-close').click();
    await p.evaluate(()=>{s.clears.eternalTrial=1;if(!save())throw Error('save fixture');render();});
    await p.reload();
    await p.locator('nav [data-act="tab:hunt"]').waitFor();
    await show('land');
    await card.locator('button').click();
    assert(await act('domFight:land:0:1').isEnabled());
    assert(await p.evaluate(()=>!s.fight&&s.run===null));
    await p.evaluate(()=>{s.dominion=G.Dominion.get(s);s.dominion.lands[0]=1;render();});
    await act('domBack').click();
    await act('domHome').click();
    await show('land');
    await card.locator('button').click();
    assert(await act('domFight:land:1:1').isEnabled());
    await p.evaluate(()=>{s.dominion.lands[1]=1;render();});
    await act('domBack').click();
    await act('domHome').click();
    await show('lord');
    await card.locator('button').click();
    assert(await act('domFight:lord:0:1').isEnabled());
    assert(await p.evaluate(()=>!s.fight));
    await act('domFight:lord:0:1').click();
    assert(await p.evaluate(()=>s.fight?.dom?.mode==='lord'||!!s.fight?.dom));
    assert.equal(await card.count(),0);
    await p.evaluate(()=>{s.fight.hp=1;s.fight.enemyNext=50;G.tick(s,()=>.5,4);render();});
    assert(await p.evaluate(()=>!s.fight&&s.dominion.lords[0]===1));
    await show('land');
    const milestones=[1,3,5,7,10,13];
    for(let i=1;i<6;i++){
      await show('land');
      const required=milestones[i],previous=milestones[i-1];
      assert((await card.innerText()).includes(await p.evaluate(i=>displayName('enemy','lord'+i),i)));
      await card.locator('button').click();
      assert(await act('domFight:land:'+(previous+1)+':1').isEnabled());
      await p.evaluate(last=>{for(let k=0;k<=last;k++)s.dominion.lands[k]=1;render();},required);
      await show('lord');
      await card.locator('button').click();
      assert(await act('domFight:lord:'+i+':1').isEnabled());
      assert(await p.evaluate(()=>!s.fight));
      await p.evaluate(i=>{s.dominion.lords[i]=1;render();},i);
    }
    await show('abyss');
    await card.locator('button').click();
    assert(await act('domFight:deep:1:1').isEnabled());
    assert(await p.evaluate(()=>!s.fight&&s.dominion.floor===0));
    await p.evaluate(()=>{s.dominion.floor=1;if(!save())throw Error('save fixture');render();});
    await act('domHome').click();
    assert.equal(await card.count(),0);
    assert(await p.locator('[data-ui-window="dominion"] [data-act="domPage:1"]').isVisible());
    assert.deepEqual(errors,[]);
    console.log(`PASS ${engine} ${width} ${lang}: actual level gain, campaign, key, Trial, legacy reload, all six Tier I Lords, first Abyss floor, no auto combat`);
   }finally{await c.close();}
  }}finally{await b.close();}
 }
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>host.close());
