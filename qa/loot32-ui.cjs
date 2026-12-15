const {host,launch,context,GAME}=require('./rebirth/lab.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const engine=process.argv[2],root='qa-output/loot32/'+engine;
const base='473723223081f0f52ad80058ca565d8a8d0b1c6d';
async function sample(l,b,width,old){
 const c=await context(b,width,1),p=await c.newPage(),errors=[];
 const out=root+'/'+width+'/'+(old?'before':'after');fs.mkdirSync(out,{recursive:true});
 l.old=old;
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url())});
 p.on('dialog',d=>d.accept());
 await p.addInitScript(()=>{
  navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));
  const timer=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);
  Date.now=()=>1796900000000;
 });
 await p.goto(l.url+GAME);
 const key=await p.evaluate(()=>{
  s=G.fresh('Искра');s.lv=150;s.jlv=50;s.path='summoner';s.spec='soulbinder';s.gold=900000;s.cubes=s.armorCubes=100;
  const one=G.grantPet(s,'wolf'),two=G.grantPet(s,'fairy');
  G.assignPet(s,one,'active');G.Echo.setSecond(s,two);
  for(const id of [one,two])Object.assign(s.pets[id],{stage:3,lv:150});
  if(G.Companions)for(const slot of ['armor','weapon','amulet']){
   const a=Object.values(G.Companions.models).filter(x=>x.slot===slot).at(-1);
   (s.companions??=G.Companions.blank()).bag[a.id]=2;
   for(const id of [one,two])G.Companions.change(s,id,slot,a.id);
  }
  for(const slot of Object.keys(G.slots))G.equip(s,G.grantGear(s,'celestial_'+(slot==='weapon'?'staff':slot)));
  const id=Object.keys(G.gear).filter(k=>G.gear[k].fate?.rarity===5&&G.gear[k].slot==='weapon').at(-1);
  G.grantGear(s,id,()=>.2345,true,{lv:150,boss:true});const a=s.items[id];a.plus=20;a.grade=10;
  a.stones=['ruby','aimstone'];a.awaken={lines:[{stat:'critDamage',value:8,quality:3},{stat:'lifesteal',value:80,quality:3}],spent:120000,pending:null};
  s.hp=G.maxHp(s);s.mp=G.maxMp(s);tab='inventory';inventoryPage='gear';invSort='new';render();save();return id;
 });
 const metrics={};
 const shot=async n=>{
  metrics[n]=await p.evaluate(async()=>{
   await Promise.all([...app.querySelectorAll('img')].map(im=>{im.loading='eager';return im.decode()}));await centerGearIcons(true);
   const sheet=app.querySelector('.inv-sheet-body'),btn=nav.querySelector('button');
   const style=el=>{const st=getComputedStyle(el);return [st.color,st.backgroundColor,st.borderWidth,st.fontFamily,st.borderRadius,el.offsetHeight]};
   return {page:document.documentElement.scrollWidth-innerWidth,dialog:sheet?sheet.scrollWidth-sheet.clientWidth:0,nav:btn&&style(btn),height:sheet?.scrollHeight};
  });
  if(!old){
   const copy=await p.locator('#app').innerText();
   assert(!copy.includes('п.п.'),n+' visible percentage unit');
   assert(!copy.includes('% потенциала'),n+' obsolete roll label');
   if(['card','offer'].includes(n))assert(copy.includes('Макс. для вещи:'),n+' item-specific max');
   if(n.startsWith('pets'))assert(copy.includes('Щит от навыка этого питомца: +12%')&&copy.includes('Сам предмет щит не создаёт.'),n+' shield description');
  }
  const image=await p.screenshot({path:out+'/'+n+'.png',animations:'disabled'});
  if(!old&&engine==='chromium'&&width===393&&['bag','offer','card','pets1','pets2'].includes(n)){
   const small=await p.screenshot({type:'jpeg',quality:62,animations:'disabled'});console.log('QAIMAGE '+n+' '+small.toString('base64'));
  }
  if(metrics[n].page||metrics[n].dialog>1)console.log('OVERFLOW',old?'base':'candidate',width,n,metrics[n],await p.evaluate(()=>{const box=document.querySelector('.inv-sheet-body');if(!box)return [];return [...box.querySelectorAll('*')].filter(el=>el.getBoundingClientRect().right>box.getBoundingClientRect().right+1).slice(0,10).map(x=>[x.className,x.offsetWidth])}));
  if(!old){assert.equal(metrics[n].page,0,n+' page');assert(metrics[n].dialog<=1,n+' sheet');}
 };
 await shot('bag');
 await p.evaluate(id=>act('invOpen:'+id),key);await shot('card');
 await p.evaluate(()=>document.querySelector('.inv-sheet-body').scrollTop=9999);await shot('bottom');
 await p.evaluate(id=>act('forge:'+id),key);await p.evaluate(()=>act('forgeMode:reforge'));await shot('forge');
 if(!old){
  const tap=act=>p.locator('[data-act="'+act+'"]').first().tap({timeout:8000});
  await tap('lootForge:line:0');await tap('lootForge:offer');
  await p.waitForSelector('[data-act="lootForge:take"]',{timeout:5000});
  await shot('offer');await tap('lootForge:keep');
  assert(await p.evaluate(id=>!s.items[id].proposal&&s.items[id].temper===1,key));
 }
 await p.evaluate(()=>act('invClose'));
 for(const n of ['pets1','pets2','shop','market','loot','map','battle']){
  await p.evaluate(n=>{
   infoStack=[];tab='hunt';worldPage='field';
   if(n.startsWith('pets')){tab='pets';petSelected=n==='pets1'?s.activePet:G.Echo.secondaryPet(s);petPanel().pane='gear';}
   if(['shop','market'].includes(n)){tab='shop';shopPage=n;}
   if(n==='map')infoStack=['worldmap'];
   if(n==='loot'){G.start(s,'rat');s.fight.hp=1;s.fight.heroNext=0;G.tick(s,()=>.05,1);}
   if(n==='battle'&&!G.start(s,'wolf'))throw Error('battle fixture');
   render();scrollTo(0,0);
   if(n.startsWith('pets'))document.getElementById('ui21PetGear')?.scrollIntoView();
  },n);await shot(n);
 }
 if(!old&&width===393)await grids(p,out);
 assert.deepEqual(errors,[]);await c.close();fs.writeFileSync(out+'/metrics.json',JSON.stringify(metrics,null,2));return metrics;
}
async function grids(p,out){
 const slots=await p.evaluate(()=>Object.keys(G.slots)),all=[];
 for(const slot of [...slots,'companion']){
  const rows=await p.evaluate(async slot=>{
   s=G.fresh('Атлас');s.lv=150;tab='inventory';inventoryPage='gear';invSelected=null;invForge=false;render();
   const pet=slot==='companion',keys=pet?Object.keys(G.Companions.models):Object.keys(G.gear).filter(k=>G.gear[k].slot===slot).sort((a,b)=>G.gear[a].lv-G.gear[b].lv);
   const panel=document.createElement('section');panel.id='catalog-test';panel.className='panel';app.innerHTML='';app.append(panel);
   document.getElementById('nav').hidden=true;
   const body=[];
   for(const k of keys){
    if(!pet){const g=G.gear[k];s.items[k]={...G.blankItem(),rarity:g.fate?.rarity??2};}
    const cell=pet?compIcon(k):invCell(k);
    const art=pet?compIcon(k):gearArt(k);
    const loot=lootItem({type:pet?'companion':'gear',id:k,count:1,rarity:3,status:'kept'});
    body.push('<div data-check="'+k+'"><small>'+k+'</small><div style="display:flex;align-items:center;gap:3px"><div style="width:48px">'+cell+'</div><div class="inv-equip-grid" style="display:block;width:52px">'+cell+'</div><div class="inv-detail-art" style="width:64px">'+art+'</div><div class="forge-profile"><div class="inv-detail-art" style="width:50px">'+art+'</div></div><div style="width:46px">'+loot.replace(/<span>.*<\/span>/,'')+'</div><div style="width:45px;background:#fff">'+art+'</div></div></div>');
   }
   panel.innerHTML=body.join('');
   // The synthetic catalogue lacks the normal bag and detail layout. Give each
   // real frame its production-size square, rather than a flex-collapsed strip.
   for(const im of panel.querySelectorAll(gearIconSelector)){
    const frame=im.parentElement;
    // In production both detail and forge frames carry inv-rN and inv-qN.
    // These are also the CSS selectors that establish the absolute image's
    // containing block. Without them the synthetic icon is relative to the app.
    if(frame.classList.contains('inv-detail-art')){
     const id=frame.closest('[data-check]').dataset.check,g=G.gearFor(id);
     frame.classList.add('inv-r'+g.rank,'inv-q'+G.rarityOf(s.items[id],g));
    }
    const size=frame.classList.contains('inv-cell')?(frame.closest('.inv-equip-grid')?52:44):(frame.closest('.forge-profile')?52:64);
    Object.assign(frame.style,{width:size+'px',height:size+'px',minWidth:size+'px',minHeight:size+'px',maxWidth:size+'px',maxHeight:size+'px',flexShrink:'0',boxSizing:'border-box'});
   }
   await Promise.all([...panel.querySelectorAll('img')].map(im=>{im.loading='eager';return im.decode()}));
   await centerGearIcons(true);
   return [...panel.children].map(node=>({key:node.dataset.check,geometry:[...node.querySelectorAll(gearIconSelector)].map(im=>{
    const a=gearIconCenters.get(im.getAttribute('src')),r=im.getBoundingClientRect(),p=im.parentElement.getBoundingClientRect();
    if(!a)return null;
    if(im.offsetParent!==im.parentElement)throw Error('wrong item containing block '+node.dataset.check);
    const fit=Math.min(r.width/a.w,r.height/a.h),extent=Math.max(a.visibleW,a.visibleH)*fit;
    return {frame:[p.width,p.height],coverage:extent/Math.min(p.width,p.height),dx:r.left+r.width/2+a.x*fit-p.left-p.width/2,dy:r.top+r.height/2+a.y*fit-p.top-p.height/2};
   }),images:[...node.querySelectorAll('img')].map(im=>{
    const rect=im.getBoundingClientRect();return [im.getAttribute('src'),im.naturalWidth,im.naturalHeight,rect.width,rect.height,getComputedStyle(im).objectFit];
   })}));
  },slot);
  assert(rows.every(r=>r.images.length>=6&&r.images.every(i=>i[1]&&i[2]&&i[3]&&i[4])),slot+' render');
  if(slot!=='companion'){
   const geo=rows.flatMap(r=>r.geometry.map(g=>({id:r.key,...g})));
   assert(geo.length>=rows.length*3,slot+' geometry sample');
   const valid=g=>g.frame?.every(n=>n>=44&&n<=64)&&Math.abs(g.frame[0]-g.frame[1])<=1&&Number.isFinite(g.coverage)&&Math.abs(g.dx)<=2&&Math.abs(g.dy)<=2&&g.coverage<=.96;
   assert(geo.every(valid),slot+' alpha bounds '+JSON.stringify(geo.filter(g=>!valid(g)).slice(0,10)));
   console.log('GEOMETRY '+slot+' '+JSON.stringify({count:geo.length,min:Math.min(...geo.map(g=>g.coverage)),max:Math.max(...geo.map(g=>g.coverage)),under60:geo.filter(g=>g.coverage<.6).map(g=>g.id)}));
  }
  await p.locator('#catalog-test').screenshot({path:out+'/grid-'+slot+'.png',timeout:30000});
  if(engine==='chromium'){
   await p.evaluate(async()=>{
    const table=document.querySelector('#catalog-test');
    const nodes=[...table.querySelectorAll('[data-check]')].map(row=>row.querySelector('button')||row.querySelector('img'));
    table.replaceChildren(...nodes);table.className='panel inv-bag-grid';
    table.style.cssText='display:grid;grid-template-columns:repeat(7,44px);gap:4px;width:350px;height:auto;max-height:none;overflow:visible;margin:auto;padding:7px';
    await centerGearIcons(true);
   });
   const pic=await p.locator('#catalog-test').screenshot({type:'jpeg',quality:84,path:out+'/cells-'+slot+'.jpg'});
   for(let i=0;i<pic.length;i+=12000)console.log('CELLS '+slot+' '+i+' '+pic.subarray(i,i+12000).toString('base64'));
  }
  all.push(...rows);
 }
 assert.equal(all.length,497);fs.writeFileSync(out+'/icons.json',JSON.stringify(all));
}
(async()=>{
 const l=await host(true,base),b=await launch(engine);
 try{
  for(const width of [320,393,430]){
   const before=await sample(l,b,width,true),after=await sample(l,b,width,false);
   for(const n of ['map','battle','bag'])assert.deepEqual(before[n].nav,after[n].nav,n+' navigation style');
   console.log('LOOT32 PASS',engine,width);
  }
 }finally{await b.close();l.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
