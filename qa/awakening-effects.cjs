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
 const b=await require('playwright')[engine].launch({executablePath:process.env.QA_BROWSER||undefined});
 try{
 const c=await b.newContext({viewport:{width:393,height:844},isMobile:true,hasTouch:true,locale:'ru',serviceWorkers:'block'});
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{Date.now=()=>1796900000000;window.setInterval=()=>0});
 await p.goto('http://127.0.0.1:'+server.address().port+'/summoners-v010c-demo.html');
 let baseline;
 for(const mode of ['high','medium','low','off']){
  const stats=await p.evaluate(mode=>{
   pulseMode=mode;const h=G.fresh('Александр');
   Object.assign(h,{lv:105,path:'mage',spec:'pyro',jlv:50,jp:3640});
   h.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
   for(const k of Object.keys(G.skills))if(G.canLearn(h,k))h.skill[k]=Math.min(8,G.skillRankCap(h,G.skills[k]));
   h.hp=G.maxHp(h);h.mp=G.maxMp(h);s=h;tab='hunt';
   if(!G.start(s,'celestialking'))throw Error('boss');
   s.fight.enemyNext=90;s.fight.bossNext=90;render();let peak=0,visible=0,casts=0,marks=0;
   for(let i=0;i<200;i++){
    const random=()=>.51;
    if(i%4===0)for(const k of ['sig_pyro','arcane','bolt','drain','ward'])if(G.cast(s,k,random)){casts++;break}
    G.tick(s,random,.25);render();
    peak=Math.max(peak,vfxNodes.size);marks=Math.max(marks,heroAbilityMarks.length);
    visible=Math.max(visible,document.querySelectorAll('.pulse-float').length);
    if(!s.fight)break;
   }
   const state=[G.battleReport(s).current?.total,s.hp,s.mp,s.fight?.hp,s.fight?.elapsed,casts];
   tab='skills';render();
   const left=[vfxNodes.size,vfxReactions.size,heroAbilityMarks.length,document.querySelectorAll('.pulse-float').length];
   return {state,peak,visible,marks,left};
  },mode);
  console.log(mode,stats);assert.equal(stats.state[4],50);baseline??=stats.state;assert.deepEqual(stats.state,baseline);
  assert(stats.peak<=8&&stats.marks<=2);assert.deepEqual(stats.left,[0,0,0,0]);
  if(mode==='off')assert.equal(stats.visible+stats.marks,0);else assert(stats.visible>0);
 }
 const finals=await p.evaluate(()=>{
  const rows=[];pulseMode='high';LosI18n.setLanguage('en');
  for(const [path,job] of Object.entries(G.paths))for(const spec of job.specs){
   const h=G.fresh('QA');Object.assign(h,{lv:150,path,spec,jlv:50,jp:50000});
   h.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
   G.assignPet(h,G.grantPet(h,'wolf'),'active');G.Echo.setSecond(h,G.grantPet(h,'fairy'));
   for(const k of Object.keys(G.skills))if(G.canLearn(h,k))h.skill[k]=G.skillRankCap(h,G.skills[k]);
   for(const d of G.Talent.bySpec[spec].slice(8))for(let i=0;i<2;i++)G.Talent.train(h,d.id);
   h.hp=Math.floor(G.maxHp(h)*.6);h.mp=G.maxMp(h);s=h;tab='hunt';
   const id='legend_'+spec+'_3';
   const el=document.createElement('div');
   el.innerHTML=[1,2,3].map(i=>skillInfoView('legend_'+spec+'_'+i)).join('')+talentTreeView();
   if(!el.querySelector('.technique-info .chain-perk'))throw Error('missing mastery');
   const untranslated=el.textContent.match(/[а-яё]{2,}/ig);
   if(untranslated)throw Error(spec+' text '+untranslated.join(' ').slice(0,200));
   if(!G.start(s,'eternalking'))throw Error('start '+spec);
   render();s.fight.enemyNext=50;s.fight.bossNext=50;
   if(!G.cast(s,id,()=>.5))throw Error('cast '+spec);
   while(s.fight?.casting&&s.fight.elapsed<3)G.tick(s,()=>.5,.25);
   render();
   const svg=document.querySelector('[data-skill-id="'+id+'"].hero-ability-fx');
   rows.push([spec,svg?.dataset.family,svg?.querySelector('[data-accent]')?.dataset.accent]);
   tab='skills';render();
   if(document.querySelector('[data-accent]'))throw Error('uncleared effect');
  }
  return rows;
 });
 assert.equal(finals.length,15);for(const [spec,family,accent] of finals)assert.equal(accent,spec);
 console.log('PASS 15 final effects, 45 EN techniques and 15 talent trees');
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
