'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {host,launch,context,GAME}=require('./rebirth/lab.cjs');
const engine=process.argv[2],out='qa-output/v029/'+engine;
(async()=>{
 const l=await host(),b=await launch(engine),report=[];
 try{
 for(const width of [320,393,430]){
  const c=await context(b,width,1),p=await c.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));const timer=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);Date.now=()=>1796900000000;});
  await p.goto(l.url+GAME);
  const specs=await p.evaluate(()=>Object.entries(G.paths).flatMap(([path,p])=>p.specs.map(spec=>[path,spec])));
  for(const [path,spec] of specs.filter(([path,spec])=>width===393||['pyro','guardian','soulbinder'].includes(spec))){
   await p.evaluate(({path,spec})=>{
    s=G.fresh('Александр Призыватель','shadow');s.lv=150;s.path=path;s.spec=spec;s.jlv=50;s.jp=300000;s.gold=100000;
    const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'fairy');s.pets[a].lv=100;s.pets[a].stage=3;s.pets[b].lv=100;s.pets[b].stage=3;G.assignPet(s,a,'active');if(G.Echo.dualAllowed(s))G.Echo.setSecond(s,b);
    s.petMode='manual';for(const [k,d] of Object.entries(G.skills)){s.skillCards[k][0]=1;if(G.canLearn(s,k))s.skill[k]=G.skillRankCap(s,d);}
    while(G.PM.train(s,'legend_'+spec)){}for(const d of G.Talent.bySpec[spec].slice(0,4))while(G.Talent.train(s,d.id)){}
    s.hp=G.maxHp(s);s.mp=G.maxMp(s);infoStack=[];tab='skills';render();
   },{path,spec});
   for(const action of ['era:growth:job','era:growth:passive','era:growth:active','era:growth:cards','era:skillCardFilter:own','era:skillCardFilter:foreign','era:skillCardFilter:all','tab:pets','tab:inventory','invpage:cards','tab:hunt','world:dungeon','world:rifts','world:field','infoOpen:arena','infoClose','infoOpen:autoskills','infoClose','infoOpen:worldmap','infoClose']){
    const metrics=await p.evaluate(async action=>{
     act(action);if(action==='era:growth:job'){for(const d of app.querySelectorAll('#legendTalents details'))d.open=true;if(app.querySelectorAll('#legendTalents [data-act^="talentTrain:"]').length!==12)throw Error('Missing talents');}
     if(action==='era:growth:cards'||action.startsWith('era:skillCardFilter:')){
      const prefix=LosI18n.language==='ru'?'Моя специализация':'My specialization';
      const headings=[...app.querySelectorAll('.ui21-skill-group h3')];
      const own=headings.find(el=>el.textContent.startsWith(prefix));
      const foreignOnly=action==='era:skillCardFilter:foreign';
      if(foreignOnly?!!own:!own)throw Error('Cards not grouped correctly: '+LosI18n.language+' '+action+' '+headings.map(el=>el.textContent).join(' | '));
      if(action.startsWith('era:skillCardFilter:')&&!app.querySelector('[data-act="'+action+'"].selected'))throw Error('Card filter not selected: '+action);
     }
     const bad=[];for(const el of app.querySelectorAll('button:not(.inv-backdrop),select,.legend-sprite')){const r=el.getBoundingClientRect();if(!r.width||el.closest('.atlas-viewport'))continue;if(r.left<-1||r.right>innerWidth+1)bad.push([el.dataset.act||el.className,r.left,r.right]);}
     const sprites=[...new Set([...app.querySelectorAll('.legend-sprite')].map(x=>getComputedStyle(x).backgroundImage.match(/url\(["']?([^"')]+atlas-\d+\.webp)/)?.[1]).filter(Boolean))];
     for(const url of sprites){const img=new Image();img.src=url;await img.decode();if(img.naturalWidth!==960||img.naturalHeight!==480)throw Error('Invalid atlas '+url);}
     return {overflow:document.documentElement.scrollWidth-innerWidth,bad,sprites:sprites.length};
    },action);
    report.push({width,spec,action,...metrics});assert.equal(metrics.overflow,0,action+' '+spec+' '+width);assert.deepEqual(metrics.bad,[],action+' '+spec+' '+width);
    if(width===393&&['pyro','guardian','soulbinder'].includes(spec)&&['era:growth:job','era:growth:active','era:growth:cards','tab:pets','invpage:cards','infoOpen:arena'].includes(action)){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:out+'/'+spec+'-'+action.replaceAll(':','-')+'.png'});}
   }
   const battle=await p.evaluate(()=>{
    infoStack=[];tab='hunt';worldPage='field';if(!G.start(s,'rat'))throw Error('battle start');render();
    const skills=[...app.querySelectorAll('.legend-hero-skills .battle-skill')],expected=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k)).length;
    const bad=skills.filter(el=>{const r=el.getBoundingClientRect();return r.width<36||r.height<44||r.left<-1||r.right>innerWidth+1;}).length;
    return {count:skills.length,expected,bad,overflow:document.documentElement.scrollWidth-innerWidth};
   });
   assert.equal(battle.count,battle.expected,spec);assert.equal(battle.bad,0,spec+' battle touch');assert.equal(battle.overflow,0);report.push({width,spec,battle});
   if(width===393&&['pyro','guardian','soulbinder'].includes(spec)){fs.mkdirSync(out,{recursive:true});await p.screenshot({path:out+'/'+spec+'-battle.png'});}
  }
  assert.deepEqual(errors,[]);await c.close();
 }
 }finally{fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/legend-mobile.json',JSON.stringify(report,null,2));await b.close();l.close();}
 console.log('PASS LEGEND mobile',engine,report.length);
})().catch(e=>{console.error(e);process.exitCode=1});
