'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { loadEngine, GAME } = require('./merge-pwa-fixture.cjs');
const G = loadEngine(fs.readFileSync(GAME));
const E = G.Echo;
const rows=[];
function add(type,id,name,purpose,composition,rarity,where,placeholder,size='192×192'){
  const key=type+'/'+id;
  rows.push([key,name,purpose,composition,rarity,size+' WebP lossless','Прозрачный вне силуэта',`assets/echoes/${type}/${id}.webp`,placeholder,where]);
}
for(const m of Object.values(E.catalog)){
  if(m.slot==='relic')add('relic',m.id,m.name,'Предмет','Один крупный силуэт по названию. Гравировка и цвет отражают пассивную способность.',E.rarity[m.tier],'Сумка, сравнение, коллекция, история','◆ и цвет редкости');
  else add('wing',m.id,m.name,'Предмет','Сомкнутая симметричная пара крыльев. Выраженный силуэт, различимая фактура.',E.rarity[m.tier],'Сумка, сравнение, коллекция, сундуки, история','⋈ и цвет редкости');
}
for(const [id,m] of Object.entries(E.chest))add('chest',id,m.name,'Открытие сундука','Закрытый сундук в три четверти. Различимый материал корпуса, фурнитура и замок.','Тип сундука','Сумка, окно сундуков','▣');
for(const m of Object.values(E.effects).filter(m=>m.id.endsWith('0')))add('talent','relic-'+m.group,m.name.slice(0,-2),'Пассивная способность',m.desc+'. Один чёткий знак семейства эффектов.','Все версии свойства','Сравнение реликвий, характеристики героя, коллекция','✦','96×96');
for(const [id,m] of Object.entries(E.talents).filter(([id])=>id.endsWith('0')))add('talent','pet-'+m.group,m.name.slice(0,-2),'Пассивный навык питомца',m.desc+'. Один чёткий знак семейства навыка.','Все уровни качества','Питомцы, характеристики питомца','✦','96×96');
for(const [id,name] of [['attack','Сокрушительный выпад'],['heal','Дыхание жизни'],['guard','Щит стаи']])add('special',id,name,'Особый навык питомца','Один читаемый знак способностей атаки, лечения или защиты.','Совершенный','Карточка питомца, бой','✶','96×96');
for(const [id,m] of Object.entries(E.meetings))add('meeting',id,m.name,'Предложение редкой встречи','Один силуэт существа или портала. Масштаб для карточки события.','Редкая встреча','Охота, предложение встречи','◎');
assert.equal(new Set(rows.map(r=>r[0])).size,rows.length);
const heading=`# ART_REQUIRED — V0.14 «Эхо древних»\n\nКаждая строка задаёт ключ маршрутизации, итоговый файл и работающую заглушку. Иконки семейств переиспользуются для всех вариантов одного эффекта. Полноразмерные портреты и иконки прежней игры берутся из утверждённых ресурсов. Боевые реакции используют существующие анимации, а вспышка сундука — CSS.\n\n## Пакетная замена\n\n1. Сверить ID и размеры по реестру. Экспортировать отдельные квадратные WebP Lossless с прозрачностью, без надписей и без рамки. Исходный атлас хранить отдельно от файлов PWA.\n2. Разместить спрайты по путям таблицы. В объекте \`echoPaths\` файла \`r10e-assets.js\` добавить сопоставления вида \`'relic/r0-0': 'assets/echoes/relic/r0-0.webp'\`. Несколько ключей могут ссылаться на один технически совместимый ресурс.\n3. Выполнить \`node qa/r14-cache.cjs --write\` и \`node qa/r14-cache.cjs\`. Проверить декодирование новых файлов, читаемость в маленьких ячейках и холодный офлайн-запуск. При релизе нового художественного комплекта зафиксировать новую версию кэша.\n\n## Реестр\n\n`;
const headers=['ID','Название','Назначение','Композиция','Редкость','Размер и формат','Прозрачность','Файл','Заглушка','Окна'];
const output=heading+'| '+headers.join(' | ')+' |\n| '+headers.map(()=> '---').join(' | ')+' |\n'+rows.map(row=>'| '+row.join(' | ')+' |\n').join('');
if(process.argv.includes('--write'))fs.writeFileSync('ART_REQUIRED.md',output);
else assert.equal(fs.readFileSync('ART_REQUIRED.md','utf8'),output);
console.log(`ART_REQUIRED: ${rows.length} identities`);
