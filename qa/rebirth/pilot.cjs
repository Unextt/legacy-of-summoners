const {BASE,GAME,profile,host,launch,context,stats,ready}=require('./lab.cjs');
const {build,out}=require('../../experiments/pixi/build.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const engine=process.argv[2]||'chromium',variants=process.argv[3]||'ABC';
const result={BASE,engine,settings:{dpr:2,width:393,height:852,quality:engine==='webkit'?'low':'medium',step:250,seed:42},variants:{}};
const folder='qa-output/rebirth/'+engine;fs.mkdirSync(folder,{recursive:true});
async function compare(b,v){
 const pilot=v==='C',l=await host(v==='A');
 const c=await context(b),p=await c.newPage(),errors=[];
 if(pilot){
  build();l.transform=(name,bytes)=>['sw.js',GAME,'index.html','world-fx.js'].includes(name)?fs.readFileSync(out+'/'+name):bytes;
  l.extra=out;
 }
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('console',m=>{if(/WebGL:|World FX|GL_INVALID|ERROR:/.test(m.text()))console.log(m.text().slice(0,200))});
 await p.addInitScript(quality=>{
  localStorage.setItem('summoners-world-fx-v023',quality);
  let n=42;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
  Date.now=()=>1796900000000;
  window.calls=[];window.lastGL=null;
  for(const api of [WebGLRenderingContext,WebGL2RenderingContext]){
   const draw=api.prototype.drawArrays;
   api.prototype.drawArrays=function(...args){
    if(this.canvas.isConnected&&this.canvas.classList.contains('world-gl')){
     calls.push(performance.now());window.lastGL=this;
    }
    return draw.apply(this,args);
   };
  }
 },result.settings.quality);
 try{
  await p.goto(l.url);await ready(p);await l.cut();
  await p.goto(l.url+GAME);
  const rows=[];
  for(const type of ['ordinary','pet','elite','boss','boss','boss']){
   await p.evaluate(({data,type})=>{
    s=data;tab='hunt';infoStack=[];s.combatAuto.enabled=false;
    if(type==='ordinary')s.activePet=null;
    if(type==='elite'){s.encounterMeta.pending={kind:'elite',enemy:'eternalshade'};G.encounterAccept(s)}
    else G.start(s,type==='boss'?'eternalking':'eternalshade');
    if(!s.fight)throw Error('fight');
    render();G.cast(s,'ward',()=>.5);if(s.activePet)G.petCast(s,()=>.5);render();
   },{data:profile(),type});
   await p.waitForSelector('.combat .world-gl[data-painted]',{timeout:10000});
   if(pilot)await p.waitForFunction(()=>window.PixiPilot?.stats.sprites>=2,null,{timeout:10000});
   const row=await p.evaluate(async type=>{
    await Promise.all([...app.querySelectorAll('.combat img')].map(i=>i.decode()));
    await new Promise(r=>setTimeout(r,350));
    G.cast(s,'bolt',()=>.5);render();
    const images=[...app.querySelectorAll('.combat img')].map(i=>i.getAttribute('src'));
    const canvas=app.querySelector('.world-gl'),resolution=[canvas.width,canvas.height];
    const start=performance.now(),raf=[];calls.length=0;
    await new Promise(r=>requestAnimationFrame(function f(t){raf.push(t);if(t-start<1600)requestAnimationFrame(f);else r()}));
    const delta=xs=>xs.slice(1).map((t,i)=>t-xs[i]);
    return {type,images,resolution,raf:delta(raf),draw:delta(calls),objects:document.querySelectorAll('.combat [data-vfx] img').length,
      contexts:document.querySelectorAll('.world-gl').length,heap:performance.memory?.usedJSHeapSize??null,
      pixi:window.PixiPilot?.stats,elapsed:s.fight?.elapsed};
   },type);
   assert(row.draw.length>0&&row.contexts===1&&row.objects===row.images.length-1,JSON.stringify(row));
   if(pilot){assert.equal(row.pixi.sprites,row.objects);assert.deepEqual(row.pixi.errors,[])}
   rows.push(row);
   console.log(engine,v,type,row.resolution,row.draw.length,row.pixi?.frames);
   if(rows.length===4)await p.screenshot({path:folder+'/pilot-'+v+'.png'});
   await p.evaluate(()=>{tab='inventory';render()});
   await p.waitForTimeout(70);
   await p.evaluate(()=>{tab='hunt';render();G.retreat(s);render()});
  }
  const boss=rows.filter(x=>x.type==='boss'),summarize=k=>stats(boss.flatMap(x=>x[k]));
  const gl=summarize('draw'),raf=summarize('raf');
  const lifecycle=await p.evaluate(async()=>{
    tab='inventory';render();await new Promise(r=>setTimeout(r,4800));
    return {canvases:document.querySelectorAll('.world-gl').length,pixi:window.PixiPilot?.stats};
  });
  assert.equal(lifecycle.canvases,0);if(pilot)assert(lifecycle.pixi.releases>0);
  assert.deepEqual(errors,[]);
  result.variants[v]={gl,raf,hz:stats(boss.map(r=>r.draw.length*1000/r.draw.reduce((a,b)=>a+b,0))),
    lifecycle,rows:rows.map(({draw,raf,...r})=>r)};
 }finally{await c.close();l.close()}
}
(async()=>{
 const b=await launch(engine);result.browser=b.version();
 try{
  for(const v of variants)await compare(b,v);
  const reference=result.variants[variants[0]];
  for(const v of Object.values(result.variants))for(const [i,row] of v.rows.entries()){
   assert.deepEqual(row.resolution,reference.rows[i].resolution);assert.deepEqual(row.images,reference.rows[i].images);assert.equal(row.objects,reference.rows[i].objects);
  }
  result.pixiBytes=fs.statSync('node_modules/pixi.js/dist/pixi.min.js').size;
  fs.writeFileSync(folder+'/pilot.json',JSON.stringify(result,null,2)+'\n');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
