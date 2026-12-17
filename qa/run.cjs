// npm run qa:fast | qa:targeted | qa:full. CI uses the same tasks in isolated jobs.
const {execFileSync}=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict');
const plan=require('./plan.cjs');
const historicalBase='872a7e23c5dfb5ff17d52434a9c53e6470a16a52';
const base='904c1110d9e531301195b8d48338506151e81a2a';
const [level='TARGETED',job='all',engine]=process.argv.slice(2);
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trimEnd();
const ref=process.env.QA_FROM||'b75b21eb2501d7f6207c5243ed2ea47e7506571d';
if(!/^[a-f0-9]{40}$/.test(ref))throw Error('QA_FROM must be a full commit');
const head=git('rev-parse','HEAD');
const files=[...new Set([...git('diff','--name-only','--no-renames','-z',ref).split('\0'),...git('ls-files','--others','--exclude-standard','-z').split('\0')].filter(Boolean))];
const t=plan(level,files);
if(level==='TARGETED'&&process.env.QA_BOTH_BROWSERS==='1'&&t.matrix.length)t.matrix=['chromium','webkit'];
if(level==='TARGETED'&&files.includes('src/order.json')){
 const prev=JSON.parse(git('show',ref+':src/order.json'));
 const next=JSON.parse(fs.readFileSync('src/order.json','utf8'));
 if(JSON.stringify(prev.rules)!==JSON.stringify(next.rules))t.heavy=true;
}
const times=[],start=performance.now();
const report={head,base,from:ref,job,engine,plan:t,times,success:false};
const dir='qa-output/v028';
function run(name,...args){
 const tick=performance.now();
 console.log('+',name,...args);
 try{execFileSync(name,args,{stdio:'inherit'});}
 catch(e){report.failed=[name,...args];throw e}
 finally{times.push({task:[name,...args].join(' '),ms:Math.round(performance.now()-tick)})}
}
const node=(...args)=>run(process.execPath,...args);
const npm=script=>process.env.npm_execpath?node(process.env.npm_execpath,'run',script):run('npm','run',script);
function fast(){
 const test=(...paths)=>plan('TARGETED',paths);
 assert.deepEqual(test('src/ui/trade.js','summoners-v010c-demo.html','sw.js').matrix,['chromium']);
 assert(test('qa/v018-rifts.cjs').rifts&&test('src/ui/inventory.js').gear);
 assert(!test('src/ui/trade.js').battle&&test('src/ui/era.js').battle);
 assert(test('src/ui/render.js').visual&&test('src/styles/era.css').touch);
 assert(!test('src/ui/trade.js','sw.js').upgrade&&test('index.html').upgrade);
 assert.deepEqual(plan('FULL',[]).matrix,['chromium','webkit']);
 assert(plan('FULL',[]).heavy&&plan('FULL',[]).upgrade);
 assert(!plan('FAST',['src/ui/social.js']).matrix.length);
 assert(!test('docs/report.md').heavy&&!test('docs/report.md').matrix.length);
 assert(test('src/ui/trade.js','sw.js','summoners-v010c-demo.html').touch&&!test('src/ui/trade.js','sw.js').heavy);
 assert(test('src/order.json').battle&&!test('src/order.json').heavy);
 assert(test('src/ui/battle.js').battle&&test('src/save/decode.mjs').heavy&&test('src/save/decode.mjs').upgrade);
 assert(test('sw.js').upgrade&&test('pwa.js').upgrade&&test('new-runtime').heavy);
 run('git','diff','--check',ref);
 run('git','diff','--exit-code',historicalBase,base,'--','src/core','src/save','src/data','src/items','src/characters','src/skills','src/arena','src/loot','src/pets','src/quests','src/crafting','src/rifts','src/chat','src/offline','src/economy','src/dungeons','src/combat','src/world','src/render');
 for(const f of files)if(/^(qa|tools)\/.*\.[cm]?js$/.test(f)&&fs.existsSync(f))node('--check',f);
 npm('check');
 node('qa/v028-integrity.cjs');
 node('qa/v029-legend.cjs');
 node('qa/release-gameplay.cjs');
 node('qa/release-r13.cjs');
 node('qa/v029-acceptance.cjs');
 npm('catalog');
 node('qa/rebirth/storage.mjs');
 node('qa/core-edges.cjs');
 if(t.rifts)node('qa/v018-rifts.cjs');
 if(t.gear)node('qa/v0271-inventory.mjs');
 if(process.env.GITHUB_OUTPUT)fs.appendFileSync(process.env.GITHUB_OUTPUT,'matrix='+JSON.stringify(t.matrix)+'\nheavy='+t.heavy+'\n');
}
function core(){
 npm('build');run('git','diff','--exit-code','--','summoners-v010c-demo.html','sw.js');
 node('qa/v0271-inventory.mjs');npm('test');
}
function browser(id){
 assert(t.matrix.includes(id));
 if(t.visual)node('qa/aura-v033-browser.cjs',id);
 if(t.visual)node('qa/v028-mobile.cjs',id,...(level==='TARGETED'?['targeted']:[]));
 if(t.touch)node('qa/v028-touch.cjs',id);
 if(t.battle)node('qa/v027-browser.cjs',id);
 if(t.visual)node('qa/v029-mobile.cjs',id);
 // Both engines can retain queued Service Worker updates across fault injections.
 // Exercise each failure on a fresh origin, keeping every strict cache assertion.
 if(t.upgrade)node('qa/v026-upgrade.cjs',id,'--core34','--isolated-faults');
}
try{
 console.log('QA plan',JSON.stringify(t));
 if(job==='fast'||job==='all')fast();
 if(job==='core'||job==='all'&&t.heavy)core();
 if(job==='browser')browser(engine);
 if(job==='all')for(const id of t.matrix)browser(id);
 assert(['all','fast','browser','core'].includes(job));report.success=true;
}finally{
 fs.mkdirSync(dir,{recursive:true});
 report.elapsedMs=Math.round(performance.now()-start);
 fs.writeFileSync(dir+'/run-'+(engine||job)+'.json',JSON.stringify(report,null,2));
 console.log('QA time',report.elapsedMs,JSON.stringify(times));
}
