const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {get,loadEngine,T,GAME}=require('../merge-pwa-fixture.cjs');
const {make,builds,seed,stone}=require('../v018-rifts-balance.cjs');
const BASE='8683bfff184f7105c22e16154717fbbc9d203ea8',key='legacy-summoners-v014';
const stable=loadEngine(get(BASE));
function profile(level=150,i=2){
 const s=level===1?stable.fresh('Начало','wild'):make(stable,level,builds[i],2,i);
 stable.checkpoint(s,T);assert(stable.load(JSON.stringify(s)));return s;
}
async function host(old=false,oldBase=BASE){
 const files=new Map(['sw.js','index.html','manifest.webmanifest','pwa.js','world-fx.js','world-fx.css','r10e-assets.js',GAME].map(f=>[f,get(oldBase,f)]));
 const mime={'.html':'text/html;charset=utf-8','.mjs':'application/javascript','.js':'application/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
 const lab={old,blocked:false,fail:null,hits:0};
 const srv=http.createServer((req,res)=>{
  const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(name==='__qa_quota_proof'&&!lab.blocked){lab.quotaProof=(lab.quotaProof||0)+1;return res.writeHead(204).end()}
  if(lab.blocked||lab.fail===name){lab.hits++;return req.socket.destroy()}
  if(lab.extra&&['pixi.min.js','pilot.js','pixi-LICENSE.txt'].includes(name)){
   res.setHeader('content-type',name.endsWith('.js')?'application/javascript':'text/plain');return res.end(fs.readFileSync(path.join(lab.extra,name)));
  }
  if(!/^[a-zA-Z0-9._/-]+$/.test(name)||name.includes('..')||!fs.statSync(name,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
  let data=lab.old&&files.has(name)?files.get(name):fs.readFileSync(name);
  if(name==='sw.js')res.setHeader('cache-control','no-store, max-age=0');
  if(lab.transform)data=lab.transform(name,data);
  res.setHeader('content-type',mime[path.extname(name)]||'application/octet-stream');res.end(data);
 });
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 lab.url='http://127.0.0.1:'+srv.address().port+'/';
 lab.close=()=>{srv.close();srv.closeAllConnections()};
 lab.cut=async()=>{lab.blocked=true;srv.closeAllConnections();const n=lab.hits;await assert.rejects(fetch(lab.url+'probe'));assert(lab.hits>n)};
 return lab;
}
const launch=engine=>require('playwright')[engine].launch({args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]});
const context=(browser,width=393,dpr=2)=>browser.newContext({viewport:{width,height:852},deviceScaleFactor:dpr,isMobile:true,hasTouch:true,locale:'ru-RU'});
const ready=page=>page.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('кэш готов'),null,{timeout:180000});
const stats=values=>{const a=values.slice().sort((x,y)=>x-y),q=f=>+a[Math.ceil(f*a.length)-1]?.toFixed(3);return {n:a.length,median:q(.5),p95:q(.95)}};
module.exports={BASE,T,GAME,key,profile,host,launch,context,ready,stats,stable,make,builds,seed,stone};
