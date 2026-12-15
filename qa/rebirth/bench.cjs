const {T,GAME,key,host,launch,context,ready,stats,seed,stone}=require('./lab.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict'),os=require('node:os');
const engine=process.argv[2]||'chromium',variant=process.argv[3]||'B',old=variant==='A';
const core=process.argv.includes('--core34'),labData=require('./lab.cjs'),suite=require('../core-profile.cjs');
const {get,loadEngine}=require('../merge-pwa-fixture.cjs');
const BASE=core?suite.BASE:labData.BASE,stable=loadEngine(get(BASE));
const profile=core?()=>suite.fixture(stable):labData.profile;
const rows={},log=(k,n)=>(rows[k]??=[]).push(n);
async function run(){
 const b=await launch(engine),lab=await host(old,BASE),meta={BASE,variant,engine,browser:b.version(),platform:os.platform(),cpu:os.cpus()[0].model,node:process.version,viewport:[393,852],dpr:2,T,seed:42};
 try{
 const state=profile(),rift=profile(),boss=stable.enemies.filter(e=>e.boss&&!e.dungeonOnly).at(-1).id;
 const x=stone(stable,rift,0,1,3157,'forest');assert(stable.Rifts.enter(rift,x.id));
 for(let rep=0;rep<(core?5:3);rep++){
  lab.blocked=false;const c=await context(b);
  await c.addInitScript(({key,state,T})=>{
   Date.now=()=>T;let x=42;Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
   if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));
   localStorage.setItem('summoners-world-fx-v023','medium');
   window.long=[];if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(l=>long.push(...l.getEntries().map(e=>e.duration))).observe({type:'longtask'});
   const original=HTMLCanvasElement.prototype.getContext,gl=new Set();window.glCount=()=>gl.size;
   HTMLCanvasElement.prototype.getContext=function(...args){const result=original.apply(this,args);if(result&&args[0].includes('webgl'))gl.add(result);return result};
   window.draws=[];for(const proto of [WebGLRenderingContext.prototype,WebGL2RenderingContext.prototype])for(const name of ['drawArrays','drawElements']){
    const fn=proto[name];proto[name]=function(...args){if(this.canvas.isConnected)draws.push(performance.now());return fn.apply(this,args)};
   }
  },{key,state,T});
  let p=await c.newPage();const errors=[];const track=()=>p.on('pageerror',e=>errors.push(e.message));track();
  async function nav(k){await p.goto(lab.url+GAME);log(k,await p.evaluate(()=>{if(!s?.lv)throw Error('profile');return performance.getEntriesByType('navigation')[0].loadEventEnd}))}
  await nav('first');
  const network=await p.evaluate(()=>{const a=performance.getEntriesByType('resource');return [a.length,a.reduce((n,x)=>n+x.transferSize,0)]});
  log('resources',network[0]);log('transfer',network[1]);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));await nav('repeat');await p.close();
  await lab.cut();p=await c.newPage();track();await nav('offline');
  const data=await p.evaluate(async({state,rift,boss,T})=>{
   const values={},measure=(k,f)=>{const a=performance.now();f();(values[k]??=[]).push(performance.now()-a)};
   const bytes=JSON.stringify(state);
   for(let i=0;i<6;i++){
    measure('load',()=>G.load(bytes));
    measure('journal',()=>{if(!journal.read(bytes))throw Error('journal read')});
    measure('save',()=>{if(!save())throw Error('save')});
    for(const k of ['inventory','pets','skills','hunt'])measure(k,()=>{tab=k;render();void app.offsetHeight});
    measure('map',()=>{infoStack=['worldmap'];render();void app.offsetHeight});infoStack=[];render();
    measure('world',()=>G.LivingWorld.advance(s.livingWorld,T+7200000));
    for(const kind of ['ordinary','dungeon','rift','farm']){
     const q=G.load(kind==='rift'?JSON.stringify(rift):bytes);
     if(kind==='dungeon'){if(!G.enterDungeon(q,'eternalDungeon')||!G.nextRoom(q))throw Error('dungeon')}
     else if(kind==='rift'){if(!G.Rifts.begin(q))throw Error('rift')}
     else if(kind==='farm'){if(!G.startOfflineHunt(q,'rat').ok)throw Error('farm');G.checkpoint(q,T)}
     else G.start(q,'rat');
     measure(kind,()=>{if(kind==='farm')G.settleOffline(q,T+60000);else for(let j=0;j<240&&q.fight;j++)G.tick(q,Math.random,.25)});
    }
   }
   const button=nav.querySelector('[data-act="tab:inventory"]'),a=performance.now();button.click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));values.input=[performance.now()-a];
   tab='hunt';measure('battle',()=>{if(!G.start(s,boss))throw Error('boss');render();void app.offsetHeight});
   await new Promise(r=>setTimeout(r,450));const start=performance.now(),frames=[];draws.length=0;
   await new Promise(resolve=>requestAnimationFrame(function f(t){frames.push(t);if(t-start<2000)requestAnimationFrame(f);else resolve()}));
   const dt=a=>a.slice(1).map((v,i)=>v-a[i]);
   values.rafInterval=dt(frames);values.slowPct=[100*values.rafInterval.filter(x=>x>25).length/values.rafInterval.length];values.rafHz=[1000*(frames.length-1)/(frames.at(-1)-frames[0])];
   const paints=draws.filter((v,i)=>!i||v-draws[i-1]>2);
   if(paints.length>1){values.glInterval=dt(paints);values.glSubmitHz=[1000*(paints.length-1)/(paints.at(-1)-paints[0])]}
   if(performance.memory)values.heap=[performance.memory.usedJSHeapSize];
   if(PerformanceObserver.supportedEntryTypes.includes('longtask')){values.longCount=[long.length];values.longTotal=[long.reduce((a,b)=>a+b,0)]}
   return {...values,contexts:[glCount()],dom:[document.querySelectorAll('*').length]};
  },{state,rift,boss,T});
  for(const [k,v] of Object.entries(data))for(const n of v)log(k,n);
  assert.deepEqual(errors,[]);await c.close();console.log(engine,variant,rep);
 }
 const read=f=>old?require('../merge-pwa-fixture.cjs').get(BASE,f):fs.readFileSync(f);
 const entries=JSON.parse(read('sw.js').toString().match(/const ENTRIES = (.*);/)[1]);
 const out={meta,html:read(GAME).length,cache:entries.reduce((n,x)=>n+x.bytes,0),files:entries.length,worker:read('sw.js').length,results:Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,stats(v)]))};
 console.log('BENCHMARK',JSON.stringify(out));
 fs.mkdirSync('qa-output/rebirth',{recursive:true});fs.writeFileSync('qa-output/rebirth/'+variant+'-'+engine+'.json',JSON.stringify(out,null,2)+'\n');
 }finally{lab.close();await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
