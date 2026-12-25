const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path');
const engine=process.argv[2]||'chromium',stage=process.argv[3]||'after',dir='qa-output/awakening/'+stage;
fs.mkdirSync(dir,{recursive:true});
const server=http.createServer((req,res)=>{
 const file=path.resolve('.'+new URL(req.url,'http://localhost').pathname);
 if(!file.startsWith(process.cwd()+'/')||!fs.statSync(file,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();
 res.setHeader('content-type',({'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'})[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await require('playwright')[engine].launch({executablePath:process.env.QA_BROWSER||undefined});
try{
for(const width of [393,320,430])for(const lang of ['ru','en']){
 const c=await b.newContext({locale:lang,viewport:{width,height:width===320?658:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{Date.now=()=>1796900000000;window.setInterval=()=>0});
 await p.goto('http://127.0.0.1:'+server.address().port+'/summoners-v010c-demo.html');
 await p.evaluate(lang=>{
 const h=G.fresh('Александр');Object.assign(h,{lv:105,path:'mage',spec:'pyro',jlv:50,jp:3640});
 h.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 for(const k of Object.keys(G.skills))if(G.canLearn(h,k))h.skill[k]=Math.min(8,G.skillRankCap(h,G.skills[k]));
 G.assignPet(h,G.grantPet(h,'wolf'),'active');G.Echo.setSecond(h,G.grantPet(h,'starbat'));
 for(const [k,g] of Object.entries(G.gear).filter(([k,g])=>g.lv<=100&&!g.dropOnly).slice(-16)){const id=G.grantGear(h,k);if(id)G.equip(h,id)}
 h.hp=G.maxHp(h);h.mp=G.maxMp(h);s=G.load(JSON.stringify(h));if(!s)throw Error('load');LosI18n.setLanguage(lang);render();
 },lang);
 const pages=['field','hero','skills','talent','inventory','forge','pets','worldmap','dungeon','rifts','city','market','boss','worldboss','dominion','display','arena','petbook','skill','bag','lords','abyss','battle'];
 for(const page of pages){console.log(width,lang,page);
 await p.evaluate(page=>{
 infoStack=[];tab='hunt';worldPage='field';invSelected=null;invForge=false;
 if(page==='skill'){tab='skills';infoStack=['skill/sig_pyro']}
 else if(page==='bag'){tab='inventory';inventoryPage='gear'}
 else if(page==='lords'||page==='abyss'){
 s.lv=150;s.clears.eternalTrial=1;
 s.dominion={lands:Array(14).fill(1),lords:Array(6).fill(1),floor:5,marks:{}};
 worldPage='dominion';domPage=page==='lords'?1:2;
 }
 else if(['arena','petbook'].includes(page))infoStack=[page];
 else if(['hero','worldmap','worldboss'].includes(page))infoStack=[page];
 else if(page==='display'){tab='settings';era().more='display'}
 else if(page==='market'){tab='shop';shopPage=page}
 else if(page==='talent'||page==='skills'){tab='skills';era().growth=page==='talent'?'job':'active'}
 else if(page==='forge'){tab='inventory';inventoryPage='gear';invSelected=s.weapon;invForge=true}
 else if(['inventory','pets'].includes(page))tab=page;
 else if(page==='battle'){s.lv=105;if(!G.start(s,'celestialking'))throw Error('no fight');s.fight.telegraph=1.5;s.fight.identityBurn=3;s.fight.cd.bolt=2.5}
 else {if(page==='dominion')s.lv=150;else s.lv=105;worldPage=page}
 render();gameScroller.scrollTo(0,0);if(page==='bag')document.querySelector('.inv-bag').scrollIntoView();
 },page);
 await p.evaluate(()=>{for(const i of document.images)i.loading='eager'});await p.evaluate(()=>Promise.race([new Promise(r=>setTimeout(r,1500)),Promise.all(Array.from(document.images).filter(i=>i.offsetWidth).map(i=>i.decode().catch(()=>{})))]));
 const d=await p.evaluate(()=>[document.documentElement.scrollWidth,Array.from(document.images).filter(i=>!i.naturalWidth&&i.offsetWidth).map(i=>i.src),document.body.innerText.slice(0,24)]);
 if(page==='battle'){const layout=await p.evaluate(()=>{const buttons=[...document.querySelectorAll('.legend-hero-skills .battle-skill')];return [buttons.length,buttons[0].offsetWidth,new Set(buttons.map(b=>b.offsetTop)).size]});assert(layout[1]>=40&&layout[1]<85&&layout[2]<=3,JSON.stringify(layout))}
 if(lang==='en'){
  const untranslated=await p.evaluate(()=>[...document.querySelectorAll('button,select[data-stock="lotType"] option')]
   .filter(el=>el.matches('option')||el.offsetWidth)
   .map(el=>el.textContent.trim()).filter(t=>/^(?:☆ Избранное|★ Убрать|Открытые|Лавка|Аукцион|Деревня|Карты|Как выбрать карту|Активная карта|История|Соперники|Дуэль|Реванш)$/.test(t)));
  assert.deepEqual(untranslated,[],page+' / '+width+': '+untranslated);
 }
 if(d[0]>width+1||d[1].length)errors.push([page,d]);
 if(lang==='ru'||width===320)await p.screenshot({path:dir+'/'+engine+'-'+width+'-'+lang+'-'+page+'.png'});
 }
 console.log(width,lang,pages.length,errors);assert.deepEqual(errors,[]);await c.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
