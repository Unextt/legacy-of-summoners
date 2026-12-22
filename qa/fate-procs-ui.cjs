'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const GAME='summoners-v010c-demo.html',repo=path.resolve(__dirname,'..');
const engine=process.argv[2]||'chromium',binary=process.env.QA_BROWSER_EXECUTABLE;
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
const server=http.createServer(async(req,res)=>{
 try {
  const name=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
  const file=path.resolve(repo,name);
  if(!file.startsWith(repo+path.sep))return res.writeHead(404).end();
  const data=await fs.readFile(file);res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(data);
 }catch{return res.writeHead(404).end();}
});

async function scenario(browser,width,lang){
 const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.setDefaultTimeout(7500);p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(()=>{window.setInterval=()=>0;localStorage.setItem('summoners-world-fx-v023','off')});
 const button=act=>p.locator('button[data-act="'+act+'"]').first(),tap=act=>button(act).tap();
 const widthCheck=sel=>p.locator(sel).first().evaluate(e=>e.scrollWidth<=e.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1);
 try{
  await p.goto('http://127.0.0.1:'+server.address().port+'/');
  await p.locator('[data-los-language]').selectOption(lang);
  await p.locator('[data-los-text="launch.enter"]').tap();await p.waitForURL(new RegExp(GAME));
  await p.locator('#create input[name="name"]').fill('FATE QA');await p.locator('#create .primary').tap();
  await p.locator('.world-hunt').waitFor();
  const fixture=await p.evaluate(()=>{
   s.lv=150;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
   const id=G.grantGear(s,'fate_hero_weapon_02',()=>.75,true,{kind:'dungeon',lv:25});
   const pet=G.grantPet(s,'wolf');
   if(!id||!pet||!G.assignPet(s,pet,'active'))throw Error('fixture generation');
   const petGear=Object.values(G.Companions.models).find(x=>x.effect==='petBurnDamage'&&x.slot==='amulet').id;
   const bag=(s.companions??=G.Companions.blank()).bag;
   bag[petGear]=1;bag.fate_pet_weapon_01=1;bag.fate_pet_armor_01=1;
   render();
   return {id,pet,petGear,rows:G.FateCatalog.map(a=>[a.id,fateEffectName(a.effect),fateEffectDescription(a),fateEffectDescription(a,true)])};
  });
  assert.equal(fixture.rows.length,108);
  for(const [id,name,main,second] of fixture.rows){
   const text=name+' '+main+' '+second;
   assert(!/\{|undefined|NaN|fate\.(?:trigger|result)/u.test(text),id+': '+text);
   assert(lang==='ru'?/[А-Яа-яЁё]/u.test(text):!/[А-Яа-яЁё]/u.test(text),id+': '+text);
  }
  await tap('tab:inventory');await tap('invOpen:'+fixture.id);
  const detail=p.locator('.fate-item-panel .fate-effect-desc'),compare=p.locator('.fate-item-panel').filter({hasText:lang==='ru'?'Сравнение уникальных эффектов':'Compare unique effects'});
  assert.match(await detail.innerText(),lang==='ru'?/Крит героя.*24%/us:/critical hit.*24%/is);
  assert.match(await compare.innerText(),lang==='ru'?/Критическое пламя/u:/Critical Flame/i);
  assert(await widthCheck('.inv-sheet-body'),'item sheet width');
  await p.locator('.inv-sheet-head button[data-act=invClose]').tap();await tap('tab:pets');await tap('p24:pane:gear');
  const gearCard=(id)=>p.locator('#ui21PetGear .info-slot').filter({has:p.locator('button[data-act="compGear:'+fixture.pet+':'+(id.includes('weapon')?'weapon':id.includes('armor')?'armor':'amulet')+':'+id+'"]')}).locator('.fate-effect-desc');
  assert.match(await gearCard(fixture.petGear).innerText(),lang==='ru'?/Раздувание пламени.*20%/us:/Fan the Flame.*20%/is);
  assert.match(await gearCard('fate_pet_weapon_01').innerText(),lang==='ru'?/HP героя выше 80%: доп\. физический удар на 15% урона основного удара\. Не чаще раза в 5 с/iu:/hero HP is above 80%: extra physical hit for 15% of the triggering hit’s damage\. At most once every 5 s/i);
  assert.match(await gearCard('fate_pet_armor_01').innerText(),lang==='ru'?/щит: сразу восстанавливает герою 3% макс\. MP\. Не чаще раза в 7 с/u:/new shield: instantly restores 3% of hero max MP\. At most once every 7 s/i);
  assert(await widthCheck('#ui21PetGear'),'pet gear width');
  const put=button('compGear:'+fixture.pet+':amulet:'+fixture.petGear);
  const petSlot=await put.evaluate(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>=44});
  assert(petSlot,'pet equip touch target');
  await put.tap();
  assert.equal(await p.evaluate(({pet,petGear})=>s.companions.worn[pet].amulet,fixture),fixture.petGear);
  await p.evaluate(id=>{if(!G.equip(s,id))throw Error('equip hero fixture')},fixture.id);
  await tap('tab:hunt');await tap('enemyPick:guard');await tap('fight:guard');
  await p.evaluate(()=>{
   if(!s.fight)throw Error('no fight');
   Object.assign(s.fight,{hp:10_000_000,maxHp:10_000_000,heroNext:0,petNext:90,enemyNext:90});
   G.tick(s,()=>0,.25);render();
  });
  const cue=button('battleStatus:cue-fate');
  const label=await cue.getAttribute('aria-label');
  assert.match(label,lang==='ru'?/^Сработало: Критическое пламя/u:/^Triggered: Critical Flame/i);
  await cue.tap();
  assert.match(await p.locator('.battle-status-detail').innerText(),lang==='ru'?/Критическое пламя/u:/Critical Flame/i);
  assert(await widthCheck('#app'),'battle width');
  assert.deepEqual(errors,[]);
  console.log('PASS',engine,width,lang,'108 effects; hero and compare; actual pet equip; real proc cue');
 }finally{await ctx.close();}
}

(async()=>{
 let browser;
 try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  browser=await ({chromium,webkit}[engine]).launch(binary?{executablePath:binary}:{});
  for(const [width,lang] of [[320,'ru'],[393,'ru'],[430,'en']])await scenario(browser,width,lang);
 } finally {
  if(browser)await browser.close();
  server.close();server.closeAllConnections();
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
