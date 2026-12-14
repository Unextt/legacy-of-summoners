const {profile,host,launch,context,GAME,stats}=require('./rebirth/lab.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const engine=process.argv[2],targeted=process.argv[3]==='targeted';
const base=process.env.QA_UPGRADE_BASE||'872a7e23c5dfb5ff17d52434a9c53e6470a16a52';
const screens=['entry','hunt','city','dungeon','boss','rifts','inventory','cards','materials','skills','pets','shop','market','warehouse','village','settings','worldchat','arena','worldrank','worldmarket'];
async function sample(b,l,width,old,level){
 l.old=old;
 const c=await context(b,width,1),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.addInitScript(()=>{
  navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));
  const timer=window.setInterval;
  window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);
  Date.now=()=>1796900000000;
 });
 await p.goto(l.url+GAME);
 const out='qa-output/v028/'+engine+'/'+(old?'before':'after')+'/'+width+'-'+level;
 fs.mkdirSync(out,{recursive:true});
 const data={},samples=[];
 for(const screen of (level===150?screens:['hunt','inventory','skills','pets','shop','settings'])){
  const result=await p.evaluate(async({x,screen})=>{
   if(!s&&screen!=='entry'){
    s=G.load(JSON.stringify(x));s.name='Александр Призыватель';
    if(s.lv===150){
     s.items[s.weapon].plus=16;
     const id=G.grantPet(s,'wolf');
     G.Echo.setSecond(s,id);s.pets[id].lv=100;s.pets[id].stage=3;
    }
   }
   if(s){
    infoStack=[];tab=screen;worldPage='field';inventoryPage='gear';shopPage='shop';
    if(['city','dungeon','boss','rifts'].includes(screen)){worldPage=screen;tab='hunt'}
    if(['cards','materials'].includes(screen)){inventoryPage=screen;tab='inventory'}
    if(['market','warehouse','village'].includes(screen)){shopPage=screen;tab='shop'}
    if(['worldchat','arena','worldrank','worldmarket'].includes(screen)){tab='settings';infoStack=[screen]}
    render();
   }
   scrollTo(0,0);
   await Promise.all([...app.querySelectorAll('img')].map(im=>{im.loading='eager';return im.decode().catch(()=>{})}));
   if(tab==='inventory')centerGearIcons();
   const box=el=>el.getBoundingClientRect();
   const visible=el=>box(el).width&&box(el).bottom>0&&box(el).top<(nav.hidden?innerHeight:box(nav).top);
   const scope=app.querySelector('[role=dialog]')||app;
   const actions=[...scope.querySelectorAll('button:not(.inv-backdrop)')].filter(visible);
   const walk=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT);let first=0;
   while(walk.nextNode()){
    const n=walk.currentNode;
    if(!n.textContent.trim())continue;
    const range=document.createRange();range.selectNodeContents(n);
    if(visible(range))first+=n.textContent.trim().length;
   }
   return {first,h:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth-innerWidth,buttons:actions.length,small:actions.filter(el=>box(el).height<36).length,chars:app.innerText.length,images:[...app.querySelectorAll('img')].filter(im=>!im.naturalWidth).length};
  },{x:profile(level,11),screen});
  data[screen]=result;
  if(level===150&&width===393&&['inventory','hunt','skills','pets','shop','market','settings'].includes(screen)){
   const ms=await p.evaluate(()=>{
    const ms=[];for(let i=0;i<32;i++){
     const t=performance.now();
     for(let r=0;r<4;r++){render();void app.offsetHeight}
     if(i>=4)ms.push((performance.now()-t)/4)
    }return ms;
   });
   samples.push(...ms);result.render=stats(ms);
  }
  if(width===393||result.overflow)await p.screenshot({path:out+'/'+screen+'.png'});
 }
 console.log(out,JSON.stringify(data));if(samples.length)console.log('BENCH',out,JSON.stringify(stats(samples)));
 fs.writeFileSync(out+'/metrics.json',JSON.stringify(data,null,2));
 await c.close();
 assert.deepEqual(errors,[]);
 if(!old)for(const [id,m] of Object.entries(data)){assert.equal(m.overflow,0,id);assert.equal(m.images,0,id+' missing art')}
}
(async()=>{
 const b=await launch(engine),l=await host(true,base);
 try{
 for(const old of (targeted?[false]:[true,false])){
  for(const width of (targeted?[393]:[393,320,430]))await sample(b,l,width,old,150);
  if(!targeted)for(const level of [1,75])await sample(b,l,393,old,level);
 }
 }finally{l.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
