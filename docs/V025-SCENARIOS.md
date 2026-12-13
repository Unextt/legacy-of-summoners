# Дополнительные сценарии V0.25 RC1

[Сводный отчёт](V025-REPORT.md) · [Инструкции и окружение](V025-OPERATIONS.md) · [Реестр](../qa/rebirth/evidence/rc1.json)

Выполнены локально в дополнение к трём заданиям CI. Ниже приведены исходные сценарии для воспроизведения при необходимости. При формировании отчёта повторно не запускались.

## Автоохота и границы экрана

В двухминутной серии с тестовым профилем на 393 × 852 CSS px, DPR 3, low и имитацией отступов 47/34 px оба браузера зарегистрировали 123 победы. Проверялись сохранение, нижняя навигация, отсутствие горизонтальной прокрутки, число холстов и ошибки страницы. Отдельно проверено развитие каждого из трёх происхождений до 150-го уровня на эталонном ядре. Здесь отключена регистрация Service Worker для изоляции нагрузки. Установку и офлайн-режим проверяет обязательная браузерная серия CI.

[Chromium, 12 замеров](../qa/rebirth/evidence/chromium/soak.json) · [WebKit, 12 замеров](../qa/rebirth/evidence/webkit/soak.json). Ограничения этой серии — искусственные отступы, короткая сессия и отсутствие данных о GPU-памяти.

## Экипировка, особые встречи и награды

На исходном и собранном ядре с seed 22 совпали сериализованные результаты. Проверены шесть надетых вещей комплекта, установка и снятие рубина, заточка, улучшение, склад, крылья, реликвия, три сундука, шесть встреч и повторный запрос награды q1. Для положительного сценария заточки случайное значение задано равным нулю. Вероятность успеха по этому сценарию не оценивалась.

## Воспроизведение

Для отдельного исследовательского запуска на копии b30bddc сохранить два блока в указанные файлы рядом с lab.cjs. Из корня после установки зависимостей создать каталоги qa-output/rebirth/chromium и qa-output/rebirth/webkit. Команды для каждого сценария находятся перед его исходным кодом.

### `qa/rebirth/soak-local.cjs`

```sh
node qa/rebirth/soak-local.cjs chromium
node qa/rebirth/soak-local.cjs webkit
```

```js
const fs=require('node:fs'),assert=require('node:assert/strict');
const {BASE,profile,GAME,launch,host,context,stable,seed,T}=require('./lab.cjs');
const release='b30bddca52be917faff0ee3f92a54e603c8f61ea';
const engine=process.argv[2],data={BASE,release,engine,progression:[],safeInsets:[47,34],samples:[]};
for(const race of Object.keys(stable.races)){
 const s=stable.fresh('ДлинноеИмяПризывателя',race);
 for(let i=1;i<150;i++){assert.equal(s.lv,i);stable.gain(s,stable.need(s))}
 assert.equal(stable.load(JSON.stringify(s)).lv,150);data.progression.push([race,s.lv]);
}
(async()=>{
 const b=await launch(engine),l=await host(),c=await context(b,393,3);
 const p=await c.newPage(),errors=[];p.on('pageerror',err=>errors.push(err.message));
 try{
  await p.addInitScript(()=>{navigator.serviceWorker.register=()=>Promise.reject(Error('isolated stress'));localStorage.setItem('summoners-world-fx-v023','low')});
  await p.goto(l.url+GAME);
  await p.evaluate(hero=>{
   for(const style of document.querySelectorAll('style'))if(style.textContent.includes('env(safe-area-'))style.textContent=style.textContent.replace(/env\(safe-area-inset-top[^)]*\)/g,'47px').replace(/env\(safe-area-inset-bottom[^)]*\)/g,'34px');
   s=hero;s.name='ДлинноеИмяПризывателя';let n=42;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
   if(!G.startOfflineHunt(s,'rat').ok||!save())throw Error('start');
   render();window.start=performance.now();
  },profile());
  for(let i=0;i<12;i++){
   await p.waitForTimeout(10000);
   const v=await p.evaluate(()=>{
    const rect=nav.getBoundingClientRect();
    if(!storeOk||document.documentElement.scrollWidth>innerWidth||rect.bottom>innerHeight+1||!journal.read(storageBytes))throw Error('geometry or profile');
    return {elapsed:Math.round((performance.now()-window.start)/1000),kills:s.kills,items:s.owned.length,gl:document.querySelectorAll('.world-gl').length,
      nodes:document.querySelectorAll('*').length,heap:performance.memory?.usedJSHeapSize??null,contexts:WorldFX.inspect().renderer,navBottom:rect.bottom};
   });data.samples.push(v);console.log(v.elapsed,v.kills,v.gl);
  }
  assert(data.samples.every(v=>v.gl<=1));assert(data.samples.at(-1).kills>data.samples[0].kills);
  assert.deepEqual(errors,[]);
  fs.writeFileSync('qa-output/rebirth/'+engine+'/soak.json',JSON.stringify(data,null,2)+'\n');
 }finally{await b.close();l.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
```

### `qa/rebirth/supplement-local.cjs`

```sh
node qa/rebirth/supplement-local.cjs
```

```js
const assert=require('node:assert/strict'),fs=require('node:fs');
const {profile,stable,seed,T,GAME,BASE}=require('./lab.cjs');
const {loadEngine}=require('../merge-pwa-fixture.cjs');
const json=JSON.stringify,compiled=loadEngine(fs.readFileSync(GAME));
function compare(g){
 const s=profile(),r=seed(22);s.ruby=8;s.cubes=99;
 assert.equal(g.setCounts(s).celestial,6);
 assert(g.socket(s,s.weapon,'ruby')&&g.unsocket(s,s.weapon,0));
 assert(g.enchant(s,s.weapon,()=>0)&&g.improve(s,s.weapon));
 assert(g.warehouseMove(s,'potions',2)&&g.warehouseMove(s,'potions',2,false));
 for(const slot of ['relic','wing']){
  const id='x'+s.echo.seq;
  assert(g.Echo.put(s,g.Echo.createItem(s,slot,1,r),'QA'));
  assert(g.Echo.store(s,id)&&g.Echo.store(s,id)&&g.Echo.equip(s,id));
 }
 for(const k of Object.keys(s.echo.chests)){g.Echo.dropChest(s,k);assert(g.Echo.open(s,k,1,r))}
 const saved=g.load(json(s));assert(saved);
 const outcomes=[];
 for(const kind of Object.keys(g.Echo.meetings)){
  const q=profile();q.encounterMeta.pending={kind,enemy:'rat'};
  assert(g.encounterAccept(q));assert.equal(q.fight.echoMeeting,kind);
  for(let i=0;i<120&&q.fight;i++)g.tick(q,r,.25);
  assert(!q.fight);outcomes.push(q);
 }
 const quest=profile();
 for(let i=0;i<3;i++){assert(g.start(quest,'rat'));for(let j=0;j<40&&quest.fight;j++)g.tick(quest,r,.25)}
 assert(g.claimQuest(quest,'q1'));assert(!g.claimQuest(quest,'q1'));
 g.checkpoint(quest,T+5000);assert(g.load(json(quest)));
 return json([saved,outcomes,quest]);
}
assert(compare(compiled)===compare(stable));
console.log(JSON.stringify({BASE,sets:6,stone:true,forge:true,warehouse:true,wing:true,relic:true,chests:3,encounters:6,questNoReplay:true,fullStateEqual:true}));
```
