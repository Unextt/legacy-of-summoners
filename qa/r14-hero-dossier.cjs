'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const {chromium,webkit,devices}=require('playwright');

const root=path.resolve(__dirname,'..'),game='summoners-v010c-demo.html';
const base='28da1a38362d455bf760019c18af8bddd4f7a230';
const clock=1766000000000;
function engine(html){
 const ctx=vm.createContext({Date:class extends Date{static now(){return clock;}}});
 const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
 vm.runInContext(script.replace('return {LivingWorld,Dominion,','globalThis.qa={growthLife,growthOwnHeal,growthHeroDamage,growthGuard};return {LivingWorld,Dominion,')+'\nqa.Game=Game;',ctx);
 return ctx.qa;
}
function seed(G){
 const s=G.fresh('Dossier test','shadow');
 Object.assign(s,{lv:100,path:'mage',spec:'bloodsage',jlv:50,jp:50000,gold:999999,
  growthMastery:{race_shadow_2:3,spec_bloodsage_0:2,race_shadow_1:3}});
 const w='art_a04_weapon_05';assert(G.grantGear(s,w));assert(G.equip(s,w));
 Object.assign(s.items[w],{plus:9,grade:4,rarity:3,mastery:{},affix:'plain',temper:0,
  lines:[{key:'leech',roll:94},{key:'heal',roll:91},{key:'accuracy',roll:81}]});
 assert(G.Loot32.valid(s.items[w],G.gearFor(w)));
 s.hp=Math.floor(G.maxHp(s)*.5);s.mp=Math.floor(G.maxMp(s)*.5);
 return s;
}
async function parity(after){
 const archived=process.env.QA_BASE_HTML?await fs.readFile(process.env.QA_BASE_HTML,'utf8'):execFileSync('git',['show',base+':'+game],{cwd:root,encoding:'utf8',maxBuffer:10e6});
 const old=engine(archived),checks=[];
 const fate=seed(old.Game),weapon='fate_hero_weapon_01';
 const k=old.Game.grantGear(fate,weapon,()=>.5,true,{lv:25,boss:true});assert(k);assert(old.Game.equip(fate,k));
 for(const raw of [old.Game.fresh('Empty','dawn'),seed(old.Game),fate]){
  for(const hp of [0,1,Math.max(1,old.Game.maxHp(raw)-1)]){
   const a=JSON.parse(JSON.stringify(raw)),b=JSON.parse(JSON.stringify(raw));
   for(const s of [a,b]){s.hp=hp;s.fight={elapsed:0,id:'wolf',effects:{},racial:{}};}
   for(const [elapsed,amount] of [[.25,1],[.5,35],[.75,2500],[1,100000],[1.05,100000],[2,0],[2.25,20]]){
    a.fight.elapsed=b.fight.elapsed=elapsed;
    old.growthLife(a,amount);after.growthLife(b,amount);
    assert.deepEqual([a.hp,a.fight.growthLifeUsed,a.fight.growthLifeSecond],[b.hp,b.fight.growthLifeUsed,b.fight.growthLifeSecond]);
    assert.equal(old.growthOwnHeal(a,amount),after.growthOwnHeal(b,amount));
    assert.equal(old.growthGuard(a,amount,2),after.growthGuard(b,amount,2));
    for(const magic of [false,true]){
      const x=old.growthHeroDamage(a,amount,magic,()=>.2),y=after.growthHeroDamage(b,amount,magic,()=>.2);
      assert.deepEqual([x.n,x.crit],[y.n,y.crit]);
    }
    checks.push(amount);
   }
  }
 }
 console.log('Growth leech and own healing parity:',checks.length,'point-by-point checks');
}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const serve=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname,file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file));
 }catch{return res.writeHead(404).end();}
});

async function run(){
 const m=engine(await fs.readFile(path.join(root,game),'utf8')),raw=seed(m.Game);
 await parity(m);
 assert.equal(m.Game.growthLifeRates(m.Game.fresh('Zero','shadow')).percent,0);
 assert(m.Game.growthLifeRates(raw).percent>4 && m.Game.growthLifeRates(raw).percent<=6);
 assert(m.Game.growthHealBonus(raw)>0);
 const wk=process.argv.includes('--webkit');
 await new Promise(resolve=>serve.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+serve.address().port+'/';
 const browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_PATH||undefined}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
 for(const width of [320,393,430])for(const lang of ['ru','en']){
  const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'});
  try{
   await ctx.addInitScript(()=>{window.setInterval=()=>0;});
   const p=await ctx.newPage(),errs=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));
   await p.goto(url);await p.evaluate(raw=>localStorage.setItem('legacy-summoners-v014',JSON.stringify(raw)),raw);
   await p.locator('[data-los-text="launch.enter"]').click();
   await p.waitForFunction(()=>typeof s!=='undefined'&&s?.name==='Dossier test');
   await p.evaluate(lang=>{LosI18n.setLanguage(lang);render();},lang);
   const button=p.locator('[data-act="infoOpen:hero"]').first();
   await button.click();
   const dossier=p.locator('.ui21-hero-dossier');
   await dossier.waitFor();
   assert(await dossier.locator('.ui21-hero-profile img').evaluate(async img=>{await img.decode();return img.naturalWidth>0;}));
   assert.equal(await dossier.locator('details[open]').count(),0);
   assert.deepEqual(await dossier.locator('[data-group="core"] [data-hero-stat]').evaluateAll(tiles=>tiles.map(e=>e.dataset.heroStat)),['health','mana','atk','def']);
   const group=dossier.locator('[data-ui-detail="hero/combat"]'),combat=group.locator('summary');
   for(const id of ['crit','leech']){
    assert.equal(await dossier.locator('[data-hero-stat="'+id+'"]').count(),1);
    assert(await group.locator('[data-hero-stat="'+id+'"]').isHidden());
   }
   await combat.focus();await p.keyboard.press('Enter');
   assert(await combat.evaluate(e=>e.parentElement.open));
   for(const [id,ru,en] of [['crit','Крит','Crit. chance'],['leech','Вампиризм','Lifesteal']]){
    const tile=group.locator('[data-hero-stat="'+id+'"]');
    assert(await tile.isVisible());
    assert.equal(await tile.locator('small').innerText(),lang==='ru'?ru:en);
   }
   if(!wk){await p.keyboard.press('Space');assert(!(await combat.evaluate(e=>e.parentElement.open)));await p.keyboard.press('Enter');}
   for(const section of ['recovery','companions'])await dossier.locator('[data-ui-detail="hero/'+section+'"] summary').click();
   assert.equal(await dossier.locator('details[open]').count(),3);
   await p.evaluate(()=>render());
   assert.equal(await dossier.locator('details[open]').count(),3);
   const measurements=await dossier.evaluate(el=>{
    const f=n=>LosI18n.formatNumber(Number(n),{maximumFractionDigits:2}), signed=n=>(n>0?'+':'')+f(n);
    const t=G.stats(s),regen=G.growthRegenRates(s),life=G.growthLifeRates(s),hp=G.maxHp(s),mp=G.maxMp(s);
    const expected={health:f(Math.ceil(s.hp))+' / '+f(hp),mana:f(Math.floor(s.mp))+' / '+f(mp),atk:f(t.atk),def:f(t.def),crit:f(t.crit*100)+'%',leech:f(life.percent)+'%',
     resist:f(t.resist),critMult:'×'+f(t.critMult),interval:f(t.interval)+LosI18n.t('ui.fragment.7'),accuracy:signed(t.accuracy)+'%',evasion:f(t.evasion)+'%',attackSpeed:signed(t.attackSpeed)+'%',cast:signed(t.castSpeed)+'%',
     flatMagic:signed(G.stoneBonus(s,'magic')+G.namedBonus(s,'magic')),magicPen:f(G.growthDamageRates(s).magicPen)+'%',direct:signed(G.growthDamageRates(s).direct)+'%',ordinaryGuard:f(G.growthGuardBonus(s))+'%',regenHp:f(regen.hp)+LosI18n.t('hero.stat.hpRate'),regenMp:f(regen.mp)+LosI18n.t('hero.stat.mpRate'),potion:f(45+G.stoneBonus(s,'potion'))+'%',skillHeal:signed(G.growthHealBonus(s))+'%',petPower:'×'+f(G.petPower(s))};
    const actual=Object.fromEntries([...el.querySelectorAll('[data-hero-stat]')].map(e=>[e.dataset.heroStat,e.querySelector('b').textContent]));
    return {expected,actual,leech:life.percent,cap:f(life.hpRatio*hp),wide:[document.documentElement,el,...el.querySelectorAll('details, summary, .ui21-stat-grid')].map(e=>e.scrollWidth-e.clientWidth),targets:[...el.querySelectorAll('summary')].map(e=>e.getBoundingClientRect().height)};
   });
   assert.deepEqual(measurements.actual,measurements.expected);
   assert(measurements.leech>4);
   assert((await dossier.locator('[data-ui-detail="hero/recovery"] small.ui21-stat-note').innerText()).includes(measurements.cap));
   assert(measurements.wide.every(v=>v<=1),JSON.stringify(measurements.wide));
   assert(measurements.targets.every(v=>v>=44));
   if(lang==='en')assert(!/[А-Яа-яЁё]{2}/.test(await dossier.innerText()),await dossier.innerText());
   await p.keyboard.press('Escape');
   await dossier.waitFor({state:'detached'});
   assert.equal(await p.evaluate(()=>document.activeElement?.dataset.act),'infoOpen:hero');
   assert.deepEqual(errs,[]);
   console.log('PASS',wk?'WebKit':'Chromium',width,lang,'22 values, leech',measurements.leech,'focus & fits');
  }finally{await ctx.close();}
 }
 }finally{await browser.close();serve.close();}
}
run().catch(e=>{console.error(e);serve.close();process.exitCode=1;});
