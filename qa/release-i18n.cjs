'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {KEY,dictionaries,languages,normalize,placeholders,create}=require('../i18n.js');
const keys=Object.keys(dictionaries.ru).sort();assert.deepEqual(keys,Object.keys(dictionaries.en).sort());
for(const key of keys){
 for(const lang of languages)assert(dictionaries[lang][key].trim(),key+' '+lang);
 assert.deepEqual(placeholders(dictionaries.ru[key]),placeholders(dictionaries.en[key]),key);
 assert(!/[\u0400-\u04ff]/u.test(dictionaries.en[key]),'Cyrillic in EN '+key);
}
for(const race of ['shadow','dawn','wild'])for(const field of ['name','short','detail'])assert(keys.includes('race.'+race+'.'+field));
for(const id of ['hunt','inventory','pets','skills','shop','settings'])assert(keys.includes('nav.'+id));
for(const id of ['legacy','abyss','crimson','emerald','frost','obsidian','phoenix'])assert(keys.includes('theme.'+id));
for(const reason of ['invalid','active','unwrapped','exists','sourceChanged','clock','storage','failed'])assert(keys.includes('migration.'+reason));
const saveKey='legacy-summoners-v014',data=new Map([[saveKey,'unchanged save']]),writes=[];
const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>{writes.push(k);data.set(k,v)}};
const a=create({storage,systemLanguage:'en-US'});assert.equal(a.language,'en');assert.equal(a.t('app.title'),'Legacy of Summoners');
assert.equal(a.t('pwa.ready',{count:1339,total:1339}),'Offline cache ready: 1339/1339 files. You can play without internet.');
assert.throws(()=>a.t('pwa.ready',{count:1}),/Missing locale parameter/);
assert.throws(()=>a.t('unknown'),/Missing locale key/);
assert.equal(a.formatNumber(1234.5),'1,234.5');assert.equal(a.pluralCategory(2),'other');
let notice=0;const unsub=a.subscribe(()=>notice++);a.setLanguage('ru-RU');assert.equal(a.language,'ru');assert.equal(a.t('app.title'),'Наследие призывателей');
assert.equal(notice,1);a.setLanguage('ru');assert.equal(notice,1);a.setLanguage('bad');assert.equal(a.language,'ru');unsub();
assert.equal(a.pluralCategory(2),'few');assert.equal(data.get(saveKey),'unchanged save');assert(writes.every(k=>k===KEY));
assert.equal(create({storage,systemLanguage:'en'}).language,'ru');assert.equal(a.applyPlatformLanguage('en'),'ru');
const b=create({systemLanguage:'fr',platformLanguage:'en-GB'});assert.equal(b.language,'en');assert.equal(b.applyPlatformLanguage('ru'),'ru');
assert.equal(create({systemLanguage:'fr'}).language,'ru');assert.equal(normalize('EN_us'),'en');
const unavailable=create({storage:{getItem(){throw Error('denied')},setItem(){throw Error('quota')}},systemLanguage:'en'});assert.equal(unavailable.setLanguage('ru'),'ru');
const html=fs.readFileSync('summoners-v010c-demo.html','utf8'),kernel=html.match(/<script>([\s\S]*?)<\/script>/)[1];
assert(html.includes('<script>'+fs.readFileSync('i18n.js','utf8')+'\n'), 'Standalone game contains a stale locale dictionary');
assert.equal(crypto.createHash('sha256').update(kernel).digest('hex'),'56880d125805ba94a2c835a678fb59209c9c26d689cc23d17ec4808c5aed405c','Localization must not change the rules after the approved V1.0 loot correction');
// Stable-ID dictionaries must cover every named entity and every racial variant.
const G=new Function(kernel+'\nreturn Game')();
for(const [kind,catalog] of Object.entries({path:G.paths,spec:G.specs,skill:G.skills,pet:G.pets,zone:G.zones}))for(const [id,a] of Object.entries(catalog))assert.equal(dictionaries.ru[kind+'.'+id+'.name'],a.name,kind+'/'+id);
for(const race of Object.keys(G.races)){const s=G.fresh('QA',race);for(const id of G.raceSlots)assert.equal(dictionaries.ru['racial.'+race+'.'+id+'.name'],G.racialSkill(s,id).name);}
for(const e of G.enemies)assert.equal(dictionaries.ru['enemy.'+e.id+'.name'],e.name,e.id);
for(const [i,name] of G.Dominion.names.entries())assert.equal(dictionaries.ru['enemy.lord'+i+'.name'],name);
for(const [id,g] of Object.entries(G.gear))assert.equal(dictionaries.ru['gear.'+id+'.name'],g.name,id);
for(const [id,g] of Object.entries(G.Companions.models))assert.equal(dictionaries.ru['companion.'+id+'.name'],g.name,id);
for(const [kind,catalog] of Object.entries({echo:G.Echo.catalog,aura:G.Aura.catalog,set:G.setCatalog,named:G.namedCatalog,chest:G.Echo.chest,auraChest:{elemental:G.Aura.chest},goods:G.storageGoods}))for(const [id,a] of Object.entries(catalog))assert.equal(dictionaries.ru[kind+'.'+id+'.name'],a.name,kind+'/'+id);
for(const [id,name] of Object.entries(G.materials))assert.equal(dictionaries.ru['material.'+id+'.name'],name,id);
for(const [id,name] of G.stoneFamilies)assert.equal(dictionaries.ru['stoneFamily.'+id+'.name'],name,id);
G.stoneQualityNames.forEach((name,i)=>assert.equal(dictionaries.ru['stoneQuality.'+i+'.name'],name));
for(const [kind,catalog] of Object.entries({dungeon:G.dungeons,city:G.cities,rift:G.Rifts.themes,quest:G.quests}))for(const [id,a] of Object.entries(catalog))assert.equal(dictionaries.ru[kind+'.'+id+'.name'],a.name,kind+'/'+id);
for(const [kind,catalog] of Object.entries({skill:G.skills,path:G.paths,spec:G.specs,identity:G.Legend.catalog}))for(const [id,a] of Object.entries(catalog))assert.equal(dictionaries.ru[kind+'.'+id+'.desc'],a.desc,kind+'/'+id);
for(const [id,a] of Object.entries(G.Legend.catalog))assert.equal(dictionaries.ru['identity.'+id+'.name'],a.name,id);
const effectKeys=JSON.parse(fs.readFileSync('src/ui/session.js','utf8').match(/const skillEffectKeys=Object.freeze\(([^\n]+)\);/)[1]);
for(const [label,id] of Object.entries(effectKeys))assert.equal(dictionaries.ru['skill.effect.'+id],label,id);
for(const race of Object.keys(G.races)){
 const s=G.fresh('QA',race);for(const id of G.raceSlots)assert.equal(dictionaries.ru['racial.'+race+'.'+id+'.desc'],G.racialSkill(s,id).desc);
 for(const spec of Object.keys(G.specs)){
  const p=G.fresh('QA',race);Object.assign(p,{lv:150,spec,path:G.specs[spec].path});
  for(const withPet of [false,true]){
   if(withPet){const id=G.grantPet(p,'wolf');G.assignPet(p,id,'active');}
   for(const id of Object.keys(G.skills))for(const r of G.skillPreview(p,id,1,1)?.rows||[])assert(Object.hasOwn(effectKeys,r.label),id+' / '+r.label);
  }
 }
}
for(const [kind,catalog,fields] of [['quest',G.quests,['desc']],['petSkill',G.individualPetSkills,['name','auto','manual']],['petMeta',G.petMeta,['tier','role','instinct']],['petTalent',G.Echo.talents,['name','desc']],['talent',G.Talent.catalog,['name','label']],['pm',G.PM.catalog,['name']],['growth',G.growthCatalog,['name']]])for(const [id,a] of Object.entries(catalog))for(const f of fields)if(a[f])assert.equal(dictionaries.ru[kind+'.'+id+'.'+f],a[f],kind+'/'+id+'/'+f);
for(const [spec,nodes] of Object.entries(G.Talent.bySpec))for(const d of nodes.filter(x=>x.tier===0))assert.equal(dictionaries.ru['talentBranch.'+spec+'.'+d.branch+'.name'],d.branchName);
const generalKeys=JSON.parse(fs.readFileSync('src/ui/session.js','utf8').match(/const uiLabelKeys=Object.freeze\(([^\n]+)\);/)[1]);
for(const [label,key] of Object.entries(generalKeys))assert.equal(dictionaries.ru[key],label,key);
assert.equal(dictionaries.en['gear.twig.name'],"Apprentice's Staff");
assert.equal(dictionaries.en['enemy.rat.name'],'Cave Rat');
assert.equal(dictionaries.en['skill.legend_beast_1.name'],"Hunter's Cry");
for(const [id,a] of Object.entries(G.WorldChat.help)){assert.equal(dictionaries.ru['guide.'+id+'.name'],a[0]);assert.equal(dictionaries.ru['guide.'+id+'.desc'],a[1]);}
for(const [kind,catalog] of Object.entries({lootStat:Object.fromEntries(Object.entries(G.Loot32.stats).map(([k,v])=>[k,v.name])),fateEffect:G.FateEffects,encounter:G.encounterNames,slot:G.slots,affix:Object.fromEntries(Object.entries(G.affixes).map(([k,v])=>[k,v.name]))}))for(const [id,name] of Object.entries(catalog))assert.equal(dictionaries.ru[kind+'.'+id+'.name'],name);
G.rarityNames.forEach((name,id)=>assert.equal(dictionaries.ru['rarity.'+id+'.name'],name));
const messages=create({systemLanguage:'en'});for(const [ru,en] of Object.entries({"Победа: +123 EXP, +12 JP, +43 золота":"Victory: +123 EXP, +12 JP, +43 gold","Предмет повреждён: Посох ученика":"Item damaged: Apprentice's Staff","Поражение. Возвращение в лагерь. Потеря: 15 золота.":"Defeat. Returned to camp. Lost 15 gold.","Автоохота остановлена: Мало маны":"Auto-hunt stopped: Low mana","Продано предметов: 5":"Items sold: 5","Босс готовит тяжёлую атаку!":"Boss is preparing a heavy attack!","Получены кристаллы шопа":"Shop crystals received","Неизвестный текст":"Неизвестный текст"})){assert.equal(messages.message(ru),en);}messages.setLanguage('ru');for(const ru of Object.keys({"Победа: +123 EXP, +12 JP, +43 золота":"Victory: +123 EXP, +12 JP, +43 gold","Предмет повреждён: Посох ученика":"Item damaged: Apprentice's Staff","Поражение. Возвращение в лагерь. Потеря: 15 золота.":"Defeat. Returned to camp. Lost 15 gold.","Автоохота остановлена: Мало маны":"Auto-hunt stopped: Low mana","Продано предметов: 5":"Items sold: 5","Босс готовит тяжёлую атаку!":"Boss is preparing a heavy attack!","Получены кристаллы шопа":"Shop crystals received","Неизвестный текст":"Неизвестный текст"}))assert.equal(messages.message(ru),ru);

const chatEn=create({systemLanguage:'en'});
const voiceLine=dictionaries.ru['chat.voice.hunt.0'];
assert.equal(chatEn.chatLine('Хм. '+voiceLine+'.'),'Hmm. '+dictionaries.en['chat.voice.hunt.0']+'.');
assert.equal(chatEn.chatLine('Александр, новый уровень — 30 уровень! Хороший рубеж.'),'Александр, you\'ve reached level 30! Well done.');
const originalPet=dictionaries.ru['pet.wolf.name'],englishPet=dictionaries.en['pet.wolf.name'];
assert.equal(chatEn.chatLine('Вот это новость: Александр теперь с питомцем '+originalPet+'!'),'Big news: Александр now has a pet, '+englishPet+'!');
assert.equal(chatEn.chatLabel('Друзья'),'Friends');
assert.equal(chatEn.chatLine('Произвольная строка'),'Произвольная строка');

for(const [id,a] of Object.entries(G.BossSignature.catalog)){
 assert.equal(dictionaries.ru['boss.signature.'+id+'.name'],a.name,id);
 assert.equal(dictionaries.ru['boss.signature.'+id+'.desc'],G.BossSignature.describe(id).replaceAll('  ',' '),id);
}
for(const [id,a] of Object.entries(G.City.titles))assert.equal(dictionaries.ru['city.title.'+id],a.name,id);
const worker=fs.readFileSync('sw.js','utf8'),rows=JSON.parse(worker.match(/const ENTRIES = (.*);/)[1]);
assert(rows.some(x=>x.path==='i18n.js'),'Offline dictionary not cached');
console.log(JSON.stringify({stage:'RELEASE.1.2',keys:keys.length,localeStorage:'isolated',kernel:'gameplay correction baseline',languages,complete:false}));
