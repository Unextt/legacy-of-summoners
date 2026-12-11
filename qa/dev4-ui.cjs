'use strict';
const fs=require('node:fs'),path=require('node:path');
const {buildSummoner}=require('./dev3g-summoner.cjs');
const {buildSummonSurvival}=require('./dev3g-survival.cjs');
const map=require('./art-skill1-map.json');
const DEV_KEY='legacy-summoners-v0131-dev4';
function buildDev4(html,{summoner='S0',art=false}={}){
 let h=['S3','S4'].includes(summoner)?buildSummonSurvival(html,summoner):buildSummoner(html,summoner);const patch=(a,b)=>{if(h.split(a).length!==2)throw Error('anchor: '+a.slice(0,100));h=h.replace(a,()=>b);};
 // Explicit separate storage and no service worker registration in the experimental page.
 patch("const G=Game,KEY='legacy-summoners-v1';","const G=Game,KEY='"+DEV_KEY+"';");
 patch('<script src="pwa.js" defer></script>','');
 patch("const WORLD_FAV_KEY='summoners-world-favorites-v1';","const WORLD_FAV_KEY='summoners-world-favorites-dev4';");
 h=h.replaceAll("'summoners-art-sound'","'summoners-art-sound-dev4'").replaceAll("'summoners-vfx-enabled'","'summoners-vfx-enabled-dev4'");
 // Bulk disposal of any previously awakened item is forbidden, including a +0 donor.
 patch("&&!a.broken&&!a.plus&&a.grade===1&&!a.stones.length);","&&!a.broken&&!a.plus&&a.grade===1&&!a.stones.length&&!a.awaken?.lines.length);");
 // Directed transaction uses the exact tested standalone implementation.
 const directed=fs.readFileSync(path.join(__dirname,'awaken2-directed.cjs'),'utf8').replace("const A=require('./awaken1-model.cjs');","const A={pools,ranges,capacity,quote,validState};").replace("module.exports={tiers,directedQuote,directed};","return {directedQuote,directed};");
 patch("return {validState,effects,quote,transact,decide};","const D=(()=>{"+directed+"})();return {validState,effects,quote,transact,decide,pools,capacity,directedQuote:D.directedQuote,directed:D.directed};");
 patch("return {aw,awQuote:","return {awPools:AW2.pools,awCapacity:AW2.capacity,awDirectedQuote:(s,id,i,k)=>AW2.directedQuote(s,awAccess,id,i,k,'D1'),awDirected:(s,id,i,k)=>AW2.directed(s,awAccess,id,i,k,'D1'),aw,awQuote:");
 const ui=String.raw`
let awOpenId=null,awLocks=new Set(),awPickIndex=-1;
const awLabels={attackSpeed:'Скорость атаки',castSpeed:'Скорость колдовства',critDamage:'Крит. урон',lifesteal:'Вампиризм',petPower:'Сила питомца',hpRegen:'Регенерация HP',mpRegen:'Регенерация MP',guard:'Защита от обычных атак',maxHp:'Макс. HP',maxMp:'Макс. MP',accuracy:'Точность',resist:'Сопротивление',evasion:'Уклонение'};
const awNum=n=>Number(n).toLocaleString('ru-RU');
const awText=x=>x?awLabels[x.stat]+' +'+( ['hpRegen','mpRegen','lifesteal'].includes(x.stat)?(x.value/100).toLocaleString('ru-RU')+'%'+(x.stat==='lifesteal'?'':'/с'):x.value+(['accuracy','evasion','resist'].includes(x.stat)?'':'%')):'Не открыто';
const awQual=['Обычное','Улучшенное','Высокое','Высшее'];
function awLine(x,i,n,pending){const active=i<n;return '<div class="aw-line'+(active?'':' aw-off')+'"><div><b>'+esc(x?awText(x):active?'Свободная строка':'Требуется +'+[10,15,20][i])+'</b><small>'+esc(x?awQual[x.quality]+(active?'':' · неактивно'):'')+'</small>'+(pending?'<small class="aw-new">Новый: '+esc(awText(pending))+'</small>':'')+'</div>'+(!pending&&x&&active?btn(awLocks.has(i)?'🔒':'🔓','awLock:'+i,!!s.fight||!!s.run,awLocks.has(i)?'aw-lock selected':'aw-lock'):'')+'</div>';}
function awView(id){const a=s.items[id],g=G.gearFor(id),n=G.awCapacity(a.plus),lines=a.awaken?.lines||[],pending=a.awaken?.pending,locks=[...awLocks].filter(i=>i<lines.length),q=G.awQuote(s,id,lines.length<n?'unlock':'reroll',lines.length<n?[]:locks,'M');
 let h='<section class="aw-panel" data-aw-panel><div class="row"><h3>Пробуждение</h3>'+btn('Назад','awBack')+'</div><div class="aw-head">'+gearArt(id)+'<div><b>'+esc(invName(id))+'</b><small>Заточка +'+a.plus+' · '+Math.min(n,lines.length)+'/'+n+' свойств</small><small>Золото: '+awNum(s.gold)+'</small></div></div>';
 for(let i=0;i<3;i++)h+=awLine(lines[i],i,n,pending?.lines[i]);
 if(pending)return h+'<small>Оплачено '+awNum(pending.cost)+' золота. Выбор сохраняется после перезагрузки.</small><div class="aw-actions">'+btn('Оставить прежнее','awDecide:no',!!s.fight||!!s.run)+btn('Принять','awDecide:yes',!!s.fight||!!s.run,'primary')+'</div></section>';
 if(n===0)return h+'<small>Пробуждение открывается с заточки +10.</small></section>';
 if(a.broken)return h+'<small>Восстанови предмет.</small></section>';
 h+='<small>Закреплено: '+locks.length+' · '+(q?'Стоимость '+awNum(q.cost)+' золота':'Переброс недоступен')+'</small>'+btn((lines.length<n?'Открыть':'Перебросить')+(q?' · '+awNum(q.cost):''),'awPay:'+String(q?.cost??0),!q?.can,'full primary');
 if(lines.length===n){h+='<details class="aw-directed"><summary>Выбрать нужное свойство</summary><small>Высокое качество, минимальное значение диапазона.</small><div class="aw-actions">'+lines.map((x,i)=>btn('Строка '+(i+1),'awPick:'+i,false,awPickIndex===i?'selected':'')).join('')+'</div>';
 if(awPickIndex>=0&&awPickIndex<n)h+=G.awPools[g.slot].map(k=>{const d=G.awDirectedQuote(s,id,awPickIndex,k);return d?btn(esc(awLabels[k])+' · '+awNum(d.cost),'awDirect:'+awPickIndex+':'+k+':'+d.cost,!d.can,'full'):'';}).join('');h+='</details>';}
 return h+'</section>';}
function awCommit(fn){if(!s||s.fight||s.run)return false;const before=JSON.parse(JSON.stringify(s));if(!fn())return false;if(!save()){s=before;message='Не удалось сохранить. Золото и свойства не изменены.';return false;}return true;}
function awAction(k,rest){if(!s)return;const id=invSelected;
 if(k==='awOpen'){if(invForge&&id===rest[0]&&s.items[id]&&G.awPools[G.gearFor(id).slot]){awOpenId=id;awLocks.clear();awPickIndex=-1;}render();return;}
 if(k==='awBack'){awOpenId=null;render();return;}
 if(k==='awTrain'){const key=rest[0];awCommit(()=>G.growthTrain(s,key));render();return;}
 if(!invForge||awOpenId!==id||!s.items[id]||s.fight||s.run)return;
 const a=s.items[id],n=G.awCapacity(a.plus),lines=a.awaken?.lines||[];
 if(k==='awLock'){const i=Number(rest[0]);if(Number.isInteger(i)&&i>=0&&i<Math.min(n,lines.length)&&!a.awaken.pending){if(awLocks.has(i))awLocks.delete(i);else awLocks.add(i);}}
 if(k==='awPick'){awPickIndex=Number(rest[0]);}
 if(k==='awPay'){const action=lines.length<n?'unlock':'reroll',locks=action==='unlock'?[]:[...awLocks],q=G.awQuote(s,id,action,locks,'M');if(q?.can&&Number(rest[0])===q.cost){awCommit(()=>G.awTransact(s,id,action,locks,Math.random,'M'));}}
 if(k==='awDirect'){const i=Number(rest[0]),stat=rest[1],q=G.awDirectedQuote(s,id,i,stat);if(q?.can&&q.cost===Number(rest[2]))awCommit(()=>G.awDirected(s,id,i,stat));}
 if(k==='awDecide'&&['yes','no'].includes(rest[0])){if(awCommit(()=>G.awDecide(s,id,rest[0]==='yes'))){awLocks.clear();awPickIndex=-1;}}
 render();}
const innateLabels={shadow:['Печать ночи','Раз в 12 с: усиление следующего прямого расового удара по раненой цели.'],dawn:['Несгибаемая воля','При HP до 40%: снижение обычного входящего урона раз в 12 с.'],wild:['Зов чащи','Раз в 12 с успешная автоатака даёт +3 п.п. скорости на 4 с.']};
function awGrowthView(){const rows=Object.entries(G.growthCatalog).filter(([k,d])=>s[d.group]===d.id);return '<section class="panel aw-growth"><h3>Новые пассивы</h3><div class="aw-line">'+devSkillIcon('innate:'+s.race)+'<div><b>'+esc(innateLabels[s.race][0])+'</b><small>'+esc(innateLabels[s.race][1])+'</small></div></div>'+rows.map(([k,d])=>{const q=G.growthQuote(s,k);return '<div class="aw-line">'+devSkillIcon(k)+'<div><b>'+esc(d.name)+'</b><small>Ранг '+q.rank+'/'+d.cost.length+' · ур. '+d.lv+'</small></div>'+btn(q.cost===null?'MAX':'+ '+q.cost+' JP','awTrain:'+k,!q.can,'aw-lock')+'</div>';}).join('')+'</section>';}
function devSkillIcon(k){const id=DEV_ART[k];return id&&DEV_ART_ENABLED?'<img class="dev-skill-art" src="assets/skill1/'+id+'.webp" width="36" height="36" alt="">':art('magic','#b4a1db','tile');}
`;
 patch("function invForgeView(sel){","function invForgeBase(sel){");
 patch("function invDetails(){","const DEV_ART="+JSON.stringify(map)+";const DEV_ART_ENABLED="+Boolean(art)+";\n"+ui+"\nfunction invForgeView(sel){if(awOpenId===sel)return awView(sel);const g=G.gearFor(sel);return (G.awPools[g.slot]?btn('Пробуждение','awOpen:'+sel,false,'full'):'')+invForgeBase(sel);}\nfunction invDetails(){");
 patch("function act(a){let [k,...rest]=a.split(':'),v=rest.join(':');","function act(a){let [k,...rest]=a.split(':'),v=rest.join(':');if(k.startsWith('aw')){awAction(k,rest);return;}if(['invClose','invForgeBack','forge','invOpen','tab'].includes(k)){awOpenId=null;awLocks.clear();awPickIndex=-1;}");
 patch("function skillArt(k){const p=skillSpritePositions[k];","function skillArt(k){const id=typeof s!=='undefined'&&s?DEV_ART[s.race+':'+k]:null;if(id&&DEV_ART_ENABLED)return '<img class=\"dev-skill-art\" src=\"assets/skill1/'+id+'.webp\" width=\"36\" height=\"36\" alt=\"\">';const p=skillSpritePositions[k];");
 patch("\${professionMasteryView()}<div class=\"panel growth-active\">","\${professionMasteryView()}\${awGrowthView()}<div class=\"panel growth-active\">");
 patch("function skillInfoView(k){const a=G.skills[k]","function skillInfoView(k){const a=G.racialSkill(s,k)");
 patch("function skillListRow(k,a,cardOnly=false){","function skillListRow(k,a,cardOnly=false){a=G.racialSkill(s,k);");
 patch("function battleSkillButton(k,a){","function battleSkillButton(k,a){a=G.racialSkill(s,k);");
 h=h.replaceAll("G.skills[k].name","G.racialSkill(s,k).name").replaceAll("G.skills[x.id].name","G.racialSkill(s,x.id).name").replaceAll("G.skills[f.casting.key].name","G.racialSkill(s,f.casting.key).name");
 // Test exports must not be mistaken for production V9 exports.
 patch("case 'export':{let u=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)]","case 'export':{if(s.fight||s.run||s.offlineTarget){message='Сначала заверши бой или останови офлайн-охоту.';break;}let u=URL.createObjectURL(new Blob([JSON.stringify({format:'summoners-v0131-dev4',payload:s},null,2)]");
 patch("a.download='summoners-save.json'","a.download='summoners-v0131-DEV-save.json'");
 patch("let n=G.load(await e.target.files[0].text());","let n=devImport(await e.target.files[0].text());");
 patch("function save(){","function devImport(raw){try{const x=JSON.parse(raw),p=x?.format==='summoners-v0131-dev4'?x.payload:x;if(!p||p.fight||p.run||p.offlineTarget)return null;return G.load(JSON.stringify(p));}catch{return null;}}\nfunction save(){");
 patch("Донор станет +0.","Донор станет +0. Его пробуждение останется на исходной вещи и станет неактивным.");
 patch("Улучшения и камни будут потеряны.","Улучшения, камни и пробуждение будут потеряны.");
 patch("</head>",'<style>.aw-panel{display:grid;gap:8px;min-width:0}.aw-head{display:flex;gap:8px;align-items:center}.aw-head>div{min-width:0;overflow-wrap:anywhere}.aw-line{display:flex;align-items:center;gap:8px;min-width:0;padding:5px 0;border-bottom:1px solid #ffffff20}.aw-line>div{flex:1;min-width:0;overflow-wrap:anywhere}.aw-line small,.aw-head small{display:block}.aw-line.aw-off{opacity:.55}.aw-new{color:#a7d6b4}.aw-lock{min-width:44px;min-height:44px;flex-shrink:0}.aw-panel button,.aw-growth button{min-height:44px;white-space:normal;overflow-wrap:anywhere}.aw-actions{display:flex;flex-wrap:wrap;gap:6px}.aw-actions>button{flex:1;min-width:0}.aw-panel summary{min-height:44px;display:flex;align-items:center;cursor:pointer}.aw-directed{min-width:0}.dev-skill-art{object-fit:contain;flex-shrink:0;border-radius:4px;width:36px;height:36px}.aw-growth .aw-line img{width:36px;height:36px}</style></head>');
 return h;
}
module.exports={buildDev4,DEV_KEY};
