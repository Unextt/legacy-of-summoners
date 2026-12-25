
const infoRoleNames={active:'Призван',belt:'В поясе',farm:'На ферме',reserve:'Резерв'};
const infoNum=n=>LosI18n.formatNumber(Number(n),{maximumFractionDigits:2});
const infoSigned=n=>(n>0?'+':'')+infoNum(n);
const percentPair=(a,b)=>infoNum(a)+'% → '+infoNum(b)+'%';
const percentExample=(n,base=10)=>LosI18n.t('stone.effect.percentExample',{example:percentPair(base,base+n)});
const percentBonus=n=>infoSigned(n)+'%';
function infoValues(x,mode=3){const t=G.stats(x,mode);return {atk:t.atk,def:t.def,hp:G.maxHp(x,mode),mp:G.maxMp(x),resist:t.resist};}
function infoUnity(x,id,role){if(!x.pets[id])return {stat:null,value:0};const stat=G.petMeta[G.petSpecies(x,id)].unity;const z={...x,activePet:role==='active'?id:null,petBelt:role==='belt'?[id]:[]};return {stat,value:G.petBonus(z,stat)};}
function infoBeltTotals(x){const z={...x,activePet:null};return Object.fromEntries(['atk','def','hp'].map(k=>[k,G.petBonus(z,k)]));}
function infoSources(x){const z={...x,cityStory:{...x.cityStory,active:null},professionMastery:{},race:'wild',path:null,spec:null,jlv:1,over:0,weapon:null,armor:null,extraGear:{},activePet:null,petBelt:[],bossCard:null,bossCards:[],bossCollection:G.BossCollection.blank()};let prev=infoValues(z,0);const rows=[{name:'База уровня',values:prev}];for(const [name,fields] of [['Раса',{race:x.race}],['Профессия, JLv и овербридинг',{path:x.path,spec:x.spec,jlv:x.jlv,over:x.over}],['Экипировка (качество, свойства, кузница, камни)',{weapon:x.weapon,armor:x.armor,extraGear:x.extraGear}],['Активный питомец (включая броню)',{activePet:x.activePet}],['Пояс питомцев',{petBelt:x.petBelt}],['Коллекция боссов',{bossCards:x.bossCards,bossCollection:x.bossCollection}],['Активная карта босса',{bossCard:x.bossCard}]]){Object.assign(z,fields);const next=infoValues(z,0);rows.push({name,values:Object.fromEntries(Object.keys(next).map(k=>[k,next[k]-prev[k]]))});prev=next;}for(const [name,mode] of [['Комплектные бонусы',1],['Именные свойства',3]]){const next=infoValues(z,mode);rows.push({name,values:Object.fromEntries(Object.keys(next).map(k=>[k,next[k]-prev[k]]))});prev=next;}z.professionMastery=x.professionMastery;const mastery=infoValues(z,3);rows.push({name:'Пассивные навыки',values:Object.fromEntries(Object.keys(mastery).map(k=>[k,mastery[k]-prev[k]]))});
 z.cityStory=x.cityStory;
 const final=infoValues(z,3),t=G.City.active(x);
 if(t)rows.push({name:'Титул · '+t.name,values:Object.fromEntries(Object.keys(final).map(k=>[k,final[k]-mastery[k]]))});
 return {rows,total:final};}
function infoPetSkill(x,id){const p=x.pets[id],species=G.petSpecies(x,id),rule=G.petRules[species],style=G.petMeta[species].style||species;const preview={...x,activePet:id,petBelt:x.petBelt.filter(k=>k!==id),fight:x.activePet===id?x.fight:null};const power=1+.12*(p.training?.skill||0)+.08*((p.stage||1)-1)+.06*(p.plus||0);const hp=G.maxHp(preview);const raw=G.petAttack(preview,id)*G.petPower(preview);if(G.petMeta[species].source)return {rule,raw,effect:LosI18n.t('petSkill.'+species+'.auto')+' '+displayPetInstinct(species)+'.'};let effect;if(style==='wolf')effect=petText('strike',{n:infoNum(G.petAttack(preview,id,3)*G.petPower(preview)*power),dot:Math.max(2,Math.floor(p.lv*1.5))});else if(style==='skel')effect=petText('shield',{n:infoNum(Math.ceil(hp*.18*power+3*(p.gear?.armor||0)))});else effect=petText('heal',{n:infoNum(Math.ceil(hp*(.18+(x.spec==='spirit'?.08:0))*power+p.lv))});return {rule,raw,effect:petIndividualText(species)+' '+uiLabel('Базовый эффект (авто): ')+effect};}
function infoReplacement(x,id,old=null){if(!x.pets[id]||x.petBelt.includes(id)||old!==null&&!x.petBelt.includes(old)||old===null&&x.petBelt.length>=G.beltSlots(x))return null;const z={...x,activePet:x.activePet===id?null:x.activePet,petBelt:x.petBelt.filter(k=>k!==old).concat(id)};const a=infoValues(x),b=infoValues(z),before=infoBeltTotals(x),after=infoBeltTotals(z);return {hero:Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]])),belt:Object.fromEntries(Object.keys(before).map(k=>[k,after[k]-before[k]]))};}
const INFO_HELP=G.WorldChat.help;
function infoHelpButton(key){return '<button type="button" class="info-help" data-act="infoOpen:help/'+key+'" aria-label="'+esc(LosI18n.t('guide.ui.aria',{name:displayName('guide',key)}))+'">?</button>';}
function infoRow(n,v,extra=''){return '<div class="info-row"><span>'+esc(uiLabel(n))+'</span><b>'+esc(String(v))+'</b>'+extra+'</div>';}
function infoDelta(v){return Object.entries(v).filter(([,n])=>n!==0).map(([k,n])=>infoStatNames[k]+' '+infoSigned(n)).join(' · ')||'Без изменений';}

/* R12.3: equipment collection overview and actual change in combat values. */
const equipmentEffectNames={atk:'Базовая атака',def:'Защита и сопротивление',hp:'Базовый HP',petPct:'Атакующая сила питомца',magic:'Магический урон до защиты',riftHeavy:'Снижение урона тяжёлых атак хранителей разломов'};
const effectLabel=(stat,n)=>equipmentEffectNames[stat]+' '+infoSigned(n)+(stat==='petPct'||stat==='riftHeavy'?'%':'');
function setTierRows(family,count){return family.tiers.map(t=>'<div class="info-row set-tier '+(count>=t.count?'set-active':'set-inactive')+'"><span>'+(count>=t.count?'✓ ':'○ ')+t.count+(LosI18n.language==='ru'?' шт. · ':' pieces · ')+esc(G.Loot32.stats[t.stat]?displayName('lootStat',t.stat):uiLabel(equipmentEffectNames[t.stat]))+'</span><b>'+(G.Loot32.stats[t.stat]?esc(percentBonus(t.value)):infoSigned(t.value))+'</b></div>').join('');}
function equipmentEffectView(){const counts=G.setCounts(s),named=G.equipped(s).filter(k=>G.namedCatalog[G.gearModel(k)]&&!s.items[k]?.broken);return '<small>'+uiLabel("Засчитываются разные надетые исправные слоты одного семейства. Бонусы 2/4/6 складываются. Атака и HP до общих множителей; защита учитывается и в сопротивлении.")+'</small>'+Object.entries(counts).map(([id,count])=>'<div class="info-block"><h3>'+esc(displayName('set',id))+' · '+count+''+LosI18n.t('ui.fragment.38')+'</h3>'+setTierRows(G.setCatalog[id],count)+'</div>').join('')+(Object.keys(counts).length?'':'<p class="muted">'+uiLabel("Нет надетых частей комплекта.")+'</p>')+named.map(k=>{const a=G.namedCatalog[G.gearModel(k)];return '<div class="info-block"><h3>'+esc(displayName('named',G.gearModel(k)))+'</h3><small>'+esc(displayGearName(k))+'</small>'+Object.entries(a.effects).map(([st,n])=>infoRow(equipmentEffectNames[st],'+'+infoNum(n)+(st==='petPct'?'%':''))).join('')+'</div>';}).join('')+btn('Все 12 комплектов','infoOpen:setCatalog',false,'full');}
function equipmentCatalogView(){const counts=G.setCounts(s);return Object.values(G.setCatalog).map(f=>'<div class="info-block"><h3>'+esc(displayName('set',f.id))+' · ур. '+f.lv+' · '+(counts[f.id]||0)+'/6</h3>'+setTierRows(f,counts[f.id]||0)+'</div>').join('');}
function equipmentItemInfo(k){const id=G.setFamily(k),unique=G.namedCatalog[G.gearModel(k)],counts=G.setCounts(s);let body='';if(id){const f=G.setCatalog[id];body+='<div class="info-block set-item"><h3>'+esc(displayName('set',f.id))+' · '+(counts[id]||0)+''+LosI18n.t('ui.fragment.38')+'</h3>'+setTierRows(f,counts[id]||0)+'</div>';}if(unique){body+='<div class="info-block set-item"><h3>'+esc(displayName('named',G.gearModel(k)))+'</h3>'+Object.entries(unique.effects).map(([st,n])=>infoRow(equipmentEffectNames[st],'+'+infoNum(n)+(st==='petPct'?'%':''))).join('')+'<small>'+uiLabel("Только пока вещь надета и исправна.")+'</small></div>';}const preview=G.equipPreview(s,k);if(preview&&!G.equipped(s).includes(k)){const a=infoValues(s),b=infoValues(preview),d=Object.fromEntries(Object.keys(a).map(st=>[st,b[st]-a[st]]));const es=['atk','def','hp','petPct','magic'].map(st=>[st,G.bonusEquip(preview,st)-G.bonusEquip(s,st)]).filter(([,n])=>n);if(es.length||id||unique){const changed=Object.keys({...counts,...G.setCounts(preview)}).filter(st=>(counts[st]||0)!==(G.setCounts(preview)[st]||0));body+='<div class="info-block set-item"><h3>'+uiLabel("Комплекты и особые эффекты")+'</h3>'+changed.map(st=>'<small>'+esc(displayName('set',st))+' '+(counts[st]||0)+' → '+(G.setCounts(preview)[st]||0)+''+LosI18n.t('ui.fragment.38')+'</small>').join('')+es.map(([st,n])=>'<small>'+esc('Изменение эффектов: '+effectLabel(st,n))+'</small>').join('')+'</div>';}}return body;}

function ui21HeroStatGroup(title,group,rows,description=''){
 const tiles='<div class="info-stats ui21-stat-grid" data-group="'+group+'">'+rows.map(([id,n,value])=>'<div data-hero-stat="'+id+'"><small>'+esc(n)+'</small><b>'+esc(String(value))+'</b></div>').join('')+'</div>';
 if(group==='core')return '<section class="ui21-stat-group"><h3>'+esc(title)+'</h3>'+tiles+'</section>';
 return '<details class="ui21-stat-fold" data-ui-detail="hero/'+group+'"><summary>'+esc(title)+'</summary>'+tiles+(description?'<small class="ui21-stat-note">'+esc(description)+'</small>':'')+'</details>';
}
function infoHeroView(){
 const tr=(k,v)=>LosI18n.t('hero.stat.'+k,v),pct=v=>infoNum(v)+'%',plus=v=>infoSigned(v)+'%',build=s.fight?{...s,fight:null}:s;
 const t=G.stats(build),hp=G.maxHp(build),mp=G.maxMp(build),regen=G.growthRegenRates(build),life=G.growthLifeRates(build),damage=G.growthDamageRates(build),maxLevel=s.lv===G.MAX_LEVEL;
 const rows=arr=>arr.map(([k,v])=>[k,tr(k),v]),fold=(id,arr,note='')=>ui21HeroStatGroup(tr(id),id,rows(arr),note);
 const profile='<div class="ui21-hero-profile"><img src="'+sceneHeroPath()+'" alt="" decoding="async"><div><h3>'+esc(s.name)+'</h3><small>'+esc(displayProfession(s))+' · '+esc(displayName('race',s.race))+'</small><small>'+LosI18n.t('ui.fragment.39')+s.lv+' · JLv '+s.jlv+'</small><small>JP '+s.jp+tr('over')+s.over+'</small><small>'+LosI18n.t('ui.fragment.9')+(maxLevel?'MAX':s.xp+' / '+G.need(s))+'</small>'+bar(maxLevel?1:s.xp,maxLevel?1:G.need(s),'xp')+cityBonusLine()+'</div></div>';
 const echo=echoHeroInfo(),recoveryNote=life.percent?tr('leechCap',{value:infoNum(hp*life.hpRatio)}):'';
 return '<div class="ui21-hero-dossier">'+profile+
 ui21HeroStatGroup(tr('overview'),'core',rows([
  ['health',infoNum(Math.ceil(s.hp))+' / '+infoNum(hp)],['mana',infoNum(Math.floor(s.mp))+' / '+infoNum(mp)],
  ['atk',infoNum(t.atk)],['def',infoNum(t.def)]
 ]))+
 fold('combat',[
  ['resist',infoNum(t.resist)],['crit',pct(t.crit*100)],['critMult','×'+infoNum(t.critMult)],['leech',pct(life.percent)],
  ['interval',infoNum(t.interval)+LosI18n.t('ui.fragment.7')],
  ['accuracy',plus(t.accuracy)],['evasion',pct(t.evasion)],['attackSpeed',plus(t.attackSpeed)],['cast',plus(t.castSpeed)],
  ['flatMagic',infoSigned(G.stoneBonus(build,'magic')+G.namedBonus(build,'magic'))],
  ['magicPen',pct(damage.magicPen)],['direct',plus(damage.direct)],['ordinaryGuard',pct(G.growthGuardBonus(build))]
 ],tr('combatNote'))+
 fold('recovery',[
  ['regenHp',infoNum(regen.hp)+tr('hpRate')],['regenMp',infoNum(regen.mp)+tr('mpRate')],
  ['potion',pct(45+G.stoneBonus(build,'potion'))],['skillHeal',plus(G.growthHealBonus(build))]
 ],recoveryNote)+
 ui21HeroStatGroup(tr('companions'),'companions',[...rows([['petPower','×'+infoNum(G.petPower(build))]]),...[s.activePet,G.Echo.secondaryPet(s)].filter(Boolean).map(id=>[id,displayName('pet',G.petSpecies(s,id)),tr('atk')+' '+infoNum(G.petAttack(build,id))])],tr('petNote'))+
 '<div class="info-actions">'+btn('Источники бонусов','infoOpen:sources')+btn('Пояс питомцев','infoOpen:belt')+'</div>'+
 btn('Комплекты и именные свойства','infoOpen:sets',false,'full')+btn('Что значат параметры?','infoOpen:help/hero',false,'full')+
 (echo?'<details class="ui21-stat-fold" data-ui-detail="hero/echo"><summary>'+esc(tr('artifacts'))+'</summary>'+echo+'</details>':'')+'</div>';
}
function infoSourceView(){const r=infoSources(s);return masteryHeroView()+cityBonusLine()+'<small>'+uiLabel("Вклад каждого источника рассчитан последовательно через игровые формулы. Множители и округления уже учтены; порядок показан ниже.")+'</small>'+Object.keys(r.total).map(k=>'<div class="info-block"><h3>'+uiLabel(infoStatNames[k])+' · '+infoNum(r.total[k])+'</h3>'+r.rows.filter((a,i)=>i===0||a.values[k]!==0).map((a,i)=>infoRow(a.name,a===r.rows[0]?infoNum(a.values[k]):infoSigned(a.values[k]))).join('')+'</div>').join('');}
function infoBeltView(){const totals=infoBeltTotals(s),levels=[5,10,25,40,80,120];return '<div class="info-stats info-three growth-belt-totals">'+Object.entries(totals).map(([k,v])=>'<div><small>'+uiLabel(infoStatNames[k])+'</small><b class="inv-up">+'+infoNum(v)+'</b></div>').join('')+'</div><small>'+LosI18n.t('ui.fragment.40')+''+s.petBelt.length+'/'+G.beltSlots(s)+''+LosI18n.t('ui.fragment.41')+'</small><div class="growth-belt-grid">'+levels.map((lv,i)=>{const id=s.petBelt[i],p=s.pets[id],u=p?infoUnity(s,id,'belt'):null,inner='<span class="growth-belt-index">'+(i+1)+'</span>'+(p?petArt(G.petDef(s,id),'tile',G.petSpecies(s,id),p.stage):'<span class="info-empty">'+(s.lv<lv?'🔒':'—')+'</span>')+'<span class="growth-belt-text"><b>'+esc(p?displayName('pet',G.petSpecies(s,id)):LosI18n.t('hero.belt.slot',{number:i+1}))+'</b><small>'+esc(p?LosI18n.t('ui.fragment.11')+p.lv+' · '+uiLabel(infoStatNames[u.stat])+' +'+u.value:s.lv<lv?LosI18n.t('hero.belt.from',{level:lv}):LosI18n.t('hero.belt.empty'))+'</small></span>';return p?'<button type="button" class="growth-belt-slot occupied" data-act="infoOpen:pet/'+esc(id)+'" aria-label="'+esc(LosI18n.t('hero.belt.slot',{number:i+1})+' · '+displayName('pet',G.petSpecies(s,id)))+'">'+inner+'</button>':'<div class="growth-belt-slot '+(s.lv<lv?'locked':'free')+'">'+inner+'</div>';}).join('')+'</div>'+btn('Как работает пояс?','infoOpen:help/belt',false,'full');}
function infoPetView(id){const p=s.pets[id];if(!p)return '<p>'+uiLabel("Питомец больше недоступен.")+'</p>';const species=G.petSpecies(s,id),d=G.petDef(s,id),r=G.petRules[species],a=infoUnity(s,id,'active'),b=infoUnity(s,id,'belt'),sk=infoPetSkill(s,id),role=G.petRole(s,id);let compare='';if(!s.petBelt.includes(id)){const list=s.petBelt.map(k=>[k,LosI18n.t('pet.ui.replaceBelt',{pet:displayName('pet',G.petSpecies(s,k)),slot:s.petBelt.indexOf(k)+1})]);if(s.petBelt.length<G.beltSlots(s))list.unshift([null,LosI18n.t('pet.ui.emptyBelt')]);compare=list.length?'<div class="info-block"><h3>'+uiLabel("Если поместить в пояс")+'</h3><small>'+uiLabel("Предпросмотр, не меняет роль. Для замены сначала освободи слот.")+'</small>'+list.map(([k,n])=>{const delta=infoReplacement(s,id,k);return '<div class="info-replace"><b>'+esc(n)+'</b><small>'+LosI18n.t('ui.fragment.42')+''+esc(infoDelta(delta.belt))+'</small><small>'+LosI18n.t('ui.fragment.43')+''+esc(infoDelta(delta.hero))+'</small></div>';}).join('')+'</div>':'<small>'+uiLabel("Пояс пока закрыт.")+'</small>';}return '<div class="info-profile"><div class="info-art">'+petArt(d,'tile',G.petSpecies(s,id),p.stage,true)+'</div><div><h3>'+esc(displayName('pet',species))+' +'+p.plus+'</h3><small>'+esc(displayPetTier(species))+' · '+petLevelText(p.lv)+' · '+LosI18n.t('ui.fragment.108')+p.stage+'/3</small><small>'+esc(petRoleText(role))+' · JP '+p.jp+LosI18n.t('pet.ui.over')+p.over+'</small></div></div><div class="info-block"><h3>'+uiLabel("Развитие")+'</h3>'+infoRow('Опыт',p.xp+' / '+G.petNeed(p))+infoRow('Предел стадии / героя',G.petStageCap(p)+' / '+s.lv)+infoRow('Следующая эволюция',p.stage<3?LosI18n.t('pet.ui.fromLevel')+petLevelText(G.petEvolveLevel(p)):LosI18n.t('pet.ui.maxEvolution'))+infoRow('Сила / навык / единство',[p.training.power,p.training.skill,p.training.unity].join(' / ')+LosI18n.t('pet.ui.trainingCap',{cap:G.petTrainCap(p)}))+infoRow('Оружие / броня',p.gear.weapon+' / '+p.gear.armor+LosI18n.t('pet.ui.trainingCap',{cap:5}))+'</div><div class="info-block"><h3>'+uiLabel("Единство")+'</h3>'+infoRow('Призван (100%)',uiLabel(infoStatNames[a.stat])+' +'+a.value)+infoRow('В поясе (60%)',uiLabel(infoStatNames[b.stat])+' +'+b.value)+(p.lv<3?'<small>'+uiLabel("Откроется на 3-м уровне.")+'</small>':'')+infoRow('Броня при призыве',LosI18n.t('hero.stat.def')+' +'+p.gear.armor)+'</div><div class="info-block"><h3>'+uiLabel("Боевые параметры при призыве")+'</h3>'+infoRow('Базовая атака',infoNum(G.petAttack(s,id)))+infoRow('Атака с усилением героя',infoNum(sk.raw))+infoRow('Интервал',infoNum(r.interval)+LosI18n.t('pet.ui.secondsSuffix'))+infoRow('Навык',displayName('petSkill',G.petSpecies(s,id)))+infoRow('Перезарядка',petIndividualCdText(G.petSpecies(s,id)))+'<small>'+esc(sk.effect)+' '+uiLabel('Пояс и резерв не атакуют. Значения урона до защиты врага и крита.')+'</small></div>'+compare+'<div class="info-actions">'+btn('Пояс','infoOpen:belt')+btn('Эволюция / заточка','infoOpen:help/evolution')+'</div>';}

/* R12.5 compact optional event and skill sheets. */
let previewCardRank=1;
function encounterView(){const tr=(ru,en)=>LosI18n.language==='ru'?ru:en,m=s.encounterMeta,a=m.pending||m.last;if(!a||s.fight||s.run)return '';const e=G.enemies.find(e=>e.id===a.enemy);if(!e)return '';const q=G.encounterQuote(a),rewards=Object.entries(q).map(([k,n])=>'<span>'+resourceArt(k,'mini')+' '+n+' '+esc(k==='gold'?tr('золота','gold'):displayMaterial(k))+'</span>').join('');const echo=G.Echo.meetings[a.kind],art=echo?echoArt(a.kind,'meeting'):a.kind==='elite'?enemyArt(e,'mini'):a.kind==='chest'?resourceArt('gold','mini'):resourceArt('skillCubes','mini');return '<section class="panel encounter-panel '+(a.kind==='elite'?'encounter-rare':'')+'"><div class="row"><h3>'+art+' '+esc(displayName('encounter',a.kind))+'</h3>'+infoHelpButton('encounters')+'</div>'+(echo?echoMeetingPreview(a.kind):m.pending&&a.kind==='elite'?'<div class="encounter-rare-profile">'+enemyArt(e,'portrait')+'<div><b>'+esc(displayEnemy(e))+'</b><small>'+LosI18n.t('ui.fragment.11')+''+e.lv+' · HP '+infoNum(G.encounterEliteHp(e))+''+LosI18n.t('ui.fragment.44')+'</small><small>'+uiLabel("Добровольный бой, обычная добыча и бонус.")+'</small></div></div>':'<small>'+esc(m.pending?(a.kind==='chest'?tr('Открыть без боя.','Open without combat.'):tr('Получить дар без боя.','Collect this gift without combat.')):tr('Награда уже получена.','Reward already received.'))+'</small>')+'<div class="encounter-rewards">'+rewards+'</div><div class="info-actions">'+(m.pending?btn(a.kind==='elite'||echo?'Сразиться':a.kind==='chest'?'Открыть':'Получить','encounterAccept',!!s.pendingLoot||!!s.echo.reserve,'primary')+btn('Пропустить','encounterSkip'):btn('Закрыть','encounterDismiss',false,'full'))+'</div></section>';}
function skillPercentValue(r){if(r.label==='Прибавка к бонусу скорости атаки (до общего лимита)'){const before={...s,fight:null},after={...before,fight:{effects:{},racial:{haste:5}}};return percentPair(G.combatTraits(before).attackSpeed,G.combatTraits(after).attackSpeed);}return r.value===null?'✓':infoNum(r.value)+(r.unit===' с'?skillText('seconds'):r.unit);}
// Short labels and exact rank/card projections use the same read-only numbers as before.
function skillDisplayRows(a,skill){
 return a.rows.map((r,i)=>{
  if(r.label==='При полном классовом ресурсе: усиление масштабируемых эффектов')return {...r,title:(LosI18n.language==='ru'?'Все заряды «':'Full ')+LosI18n.t('identity.'+skill.spec+'.name')+(LosI18n.language==='ru'?'»: усиление навыка':' charges: skill boost')};
  if(skill.effect==='petstrike'||skill.needsPet||skill===G.skills.huntcall){
   if(r.label==='Физический урон до защиты и крита'&&(!skill.legend||skill.legend.some(o=>o[0]==='pet'||o[0]==='pair')))return {...r,title:LosI18n.language==='ru'?'Удар питомца (до защиты и крита)':'Pet damage (before armor and crit)'};
  }
  if(skill.legend&&r.label==='Ускоряет ближайшую автоатаку героя')return {...r,value:.25,unit:' с'};
  if(skill.legend&&skill.legend.some(o=>o[0]==='slow')&&a.rows[i-1]?.label==='Замедление обычной цели'&&r.label==='Длительность')return {...r,title:skillText('slowDuration'),word:infoNum(r.value)+' / '+infoNum(Math.min(2,r.value))+skillText('seconds')};
  if(skill.legend&&skill.legend.some(o=>o[0]==='interrupt')&&r.label==='Оглушение обычной цели')return {...r,title:skillText('stunDuration'),word:infoNum(r.value)+' / '+infoNum(1)+skillText('seconds')};
  return r;
 });
}
function skillCompareRows(a,b,skill,changesOnly=false){
 const left=skillDisplayRows(a,skill),right=b?skillDisplayRows(b,skill):[];
 const value=r=>r?r.word||skillPercentValue(r):'—';
 const rows=left.map((r,i)=>{
  const t=right[i],x=value(r),y=value(t);
  if(changesOnly&&x===y)return '';
  return '<div class="skill-effect-row"><span>'+esc(r.title||displaySkillEffect(r.label))+'</span><b>'+esc(x)+'</b>'+(b?'<b class="'+(x!==y?'inv-up':'')+'">'+esc(y)+'</b>':'')+'</div>';
 }).join('');
 return rows+(changesOnly?(rows?'<small>'+skillText('cardSame')+'</small>':'<small>'+skillText('noChange')+'</small>'):'');
}
// Same condition ID and rank thresholds the engine uses. List the choice before the JP purchase.
function practiceInfo(a,rank,now,next){
 if(a.legend||rank<5)return '';
 const ru=LosI18n.language==='ru',n=rank+1;
 const change=!next?'':now.mp!==next.mp?'MP: '+now.mp+' → '+next.mp:now.cd!==next.cd?(ru?'Перезарядка: ':'Cooldown: ')+now.cd+' → '+next.cd+(ru?' с':'s'):(ru?'Усиливает основной эффект (см. значения выше).':'Improves the base effect; compare the values above.');
 return '<div class="info-block"><b>'+(ru?'Высшие ранги':'Advanced ranks')+'</b><small>'+esc(ru?'6 и 8: расход −1 MP на каждом. 7 и 9: сильнее основной эффект. 10: быстрее перезарядка.':'6 and 8: −1 MP each. 7 and 9: stronger base effect. 10: shorter cooldown.')+'</small>'+(next?'<small>'+esc((ru?'Ранг ':'Rank ')+n+' · '+change)+'</small>':'')+'</div>';
}
function techniqueConditions(){return {
 weak:['цель уже ослаблена','target already weakened'],burn:['цель уже горит','target already burning'],
 slow:['цель уже замедлена','target already slowed'],bleed:['у цели уже кровотечение','target already bleeding'],
 guard:['щит героя ещё не разбит','hero shield still intact'],heavy:['враг готовит тяжёлую атаку','enemy winding up a heavy attack'],
 wound:['HP героя ≤70%','hero HP ≤70%'],criticalHp:['HP героя ≤40%','hero HP ≤40%'],lowMp:['MP героя после оплаты навыка ≤50%','hero MP after paying for the skill ≤50%'],
 charged:['есть ≥2 классовых заряда','at least 2 class charges'],bond:['связь с питомцем уже активна','pet bond already active'],
 pair:['призваны два питомца','two summoned companions'],packguard:['защита стаи уже активна','pack guard already active'],
 prey:['HP цели ≤70%','target HP ≤70%'],execute:['HP цели ≤40%','target HP ≤40%']};
}
function techniqueInfo(a,rank){
 if(!a.technique)return '';
 const en=LosI18n.language==='en',l=(ru,eng)=>en?eng:ru,[cond,pay,...values]=a.technique;
 const conditions=techniqueConditions(),mastery=G.legendMastery(s,a,rank);
 const describe=n=>({mana:l('Восстановит '+n+' MP','Restores '+n+' MP'),ward:l('Щит на '+n+'% макс. HP (4 с), если сильнее текущего','Shield for '+n+'% max HP (4s) if stronger than current'),
 slow:l('замедлить на '+n+' с (босс: до 2 с)','slow for '+n+'s (boss: up to 2s)'),signature:l('сократить ожидание особого навыка на '+n+' с','reduce remaining signature cooldown by '+n+'s'),
 hero:l('приблизить автоатаку героя на '+n+' с','advance next hero attack by '+n+'s'),pet:l('приблизить атаку основного питомца на '+n+' с','advance next primary pet attack by '+n+'s')})[pay];
 return '<div class="info-block technique-info"><h3>'+l('Приём навыка','Skill technique')+'</h3><small>'+l('Если до срабатывания навыка ','If before the skill resolves ')+esc(cond==='charged'?l('есть 2+ заряда «','2+ charges of ')+LosI18n.t('identity.'+a.spec+'.name')+l('»',''):l(...conditions[cond]))+l(' и бой продолжается:',' and combat continues:')+'</small>'+[3,6,10].map((r,i)=>'<div class="aw-line"><b>'+l('Ранг ','Rank ')+r+(rank>=r?' ✓':'')+'</b><small>'+esc(describe(values[i]))+'</small></div>').join('')+
 (mastery?'<small class="chain-perk">'+(mastery.active?'✓ ':'')+esc(displayName('talent',mastery.id))+l(' · 2/3 и ранг 10 · итоговый эффект · ',' · 2/3 and rank 10 · total effect · ')+esc(describe(mastery.preview))+'</small>':'')+'</div>';
}
function cardLinkCopy(k,n){
 const C=G.CardLink,g=C.family(k),v=C.value(k,n),l=(ru,en)=>LosI18n.language==='en'?en:ru,pc=Math.round(v*100);
 const family=l(...({strike:['атака','strike'],guard:['защита','guard'],control:['контроль','control'],command:['приказ','command']}[g]));
 const pay={
  strike:l('Первый прямой удар: +'+pc+'% урона до защиты.','First direct hit: +'+pc+'% raw damage.'),
  control:l('Откат этого навыка короче на '+infoNum(v)+' с.','This skill’s cooldown is '+infoNum(v)+'s shorter.'),
  command:l('Следующая автоатака основного питомца за 4 с: +'+pc+'% урона.','Primary pet’s next basic attack within 4s: +'+pc+'% damage.'),
  guard:l('При HP не выше 70% добавляет к щиту '+pc+'% от лечения или прироста щита (что больше). Предел: 8% макс. HP.','At 70% HP or less, adds '+pc+'% of healing or shield gained (whichever is higher). Cap: 8% max HP.')
 };
 return '<div class="info-block card-link-info"><b>'+esc(l('Связка +','Link +')+n+' · '+family)+'</b><small>'+esc(pay[g])+'</small><small>'+esc(skillText('linkTrigger')+' '+skillText('linkCooldown'))+'</small></div>';
}
function skillCardExchangeControl(k,r){
 const q=G.skillCardExchangeQuote(s,k,r),t=(id,p)=>LosI18n.t('cards.exchange.'+id,p);
 if(!q)return '';
 return '<div class="info-block card-exchange"><small>'+esc(t('hint',{count:s.souls}))+'</small>'+
  btn(t('buy',{cost:q.cost}),'cardExchange:'+k+':'+r,!q.ready||!storeOk,'full')+
  (!q.ready||!storeOk?'<small>'+esc(!storeOk?t('save'):s.fight||s.run||s.auto||s.offlineTarget?t('busy'):t('short',{cost:q.cost-s.souls}))+'</small>':'')+'</div>';
}
function skillInfoView(k){const a=G.racialSkill(s,k),rank=s.skill[k],max=G.skillMaxRank(a),cap=G.skillRankCap(s,a),card=G.cardRank(s,k),p=Math.max(1,rank),now=G.skillPreview(s,k,p,card),next=rank>0&&rank<max?G.skillPreview(s,k,rank+1,card):null,base=G.skillPreview(s,k,p,0),chosen=G.skillPreview(s,k,p,previewCardRank),n=s.skillCards[k][previewCardRank-1],needPet=a.needsPet||['bond','huntcall','spiritward'].includes(k)||['petstrike','bond'].includes(a.effect),cost=G.skillLearnCost(s,k);return '<div class="info-profile"><div class="info-art">'+skillArt(k)+'</div><div><h3>'+esc(displaySkillName(s,k))+'</h3><small>'+esc(displaySkillOwner(a))+' · '+skillText('rank',{rank,max})+'</small><small>'+G.skillMp(s,k)+' MP · '+skillText('cd',{n:now.cd})+' · '+(a.cast?skillText('cast',{n:infoNum(G.castTime(s,k))}):skillText('instant'))+'</small></div></div><p class="skill-summary">'+esc(displaySkillDesc(s,k))+'</p><small>'+esc(skillText('req',{lv:a.unlock})+(a.job?skillText('jobReq',{lv:G.skillJob(s,a)}):'')+(needPet?skillText('petReq'):''))+'</small><div class="info-block"><h3>'+skillText(!rank?'preview':'effect')+'</h3>'+(next?'<div class="skill-effect-row"><span>'+skillText('parameter')+'</span><small>'+skillText('current')+'</small><small>'+skillText('next')+'</small></div>':'')+skillCompareRows(now,next,a)+'<small>'+skillText('calc')+'</small></div>'+chainInfo(k,rank)+techniqueInfo(a,rank)+practiceInfo(a,rank,now,next)+btn(rank===max?skillText('max'):rank>=cap?skillText('nextLv',{lv:G.skillRankLevel(a,rank+1)}):(rank?skillText('upgrade',{rank:rank+1}):skillText('learn'))+' · '+cost+' JP','learn:'+k,!G.skillCanTrain(s,k),'primary full')+'<div class="info-block"><h3>'+skillText('cards')+' '+(card?skillText('equipped',{rank:card}):skillText('notEquipped'))+'</h3><small>'+skillText('cardBonus')+'</small>'+'<div class="skill-card-ranks">'+[1,2,3,4,5].map(i=>btn('+'+i+'<small>×'+s.skillCards[k][i-1]+(card===i?' ✓':'')+'</small>','previewCard:'+i,false,previewCardRank===i?'selected':'')).join('')+'</div><div class="skill-effect-row"><span>'+skillText('compare',{rank:previewCardRank})+'</span><small>'+skillText('without')+'</small><small>'+skillText('with')+'</small></div><div class="skill-effect-row"><span>'+skillText('mpCost')+'</span><b>'+base.mp+'</b><b class="inv-up">'+chosen.mp+'</b></div>'+skillCompareRows(base,chosen,a,true)+cardLinkCopy(k,previewCardRank)+'<div class="info-actions">'+btn(card===previewCardRank?skillText('remove'):skillText('equip',{rank:previewCardRank}),'cardEquip:'+k+':'+(card===previewCardRank?0:previewCardRank),!!s.fight||!rank||card!==previewCardRank&&!n)+btn(previewCardRank===5?'MAX':skillText('combine',{chance:[85,65,45,30][previewCardRank-1]}),'cardCombine:'+k+':'+previewCardRank,!!s.fight||previewCardRank===5||n<2||!s.skillCubes)+'</div><small>'+skillText('combineRule')+'</small></div>'+skillCardExchangeControl(k,previewCardRank);}
function growthRank(rank,max){return '<span class="growth-rank" aria-hidden="true">'+Array.from({length:max},(_,i)=>'<i class="'+(i<rank?'filled':'')+'"></i>').join('')+'</span>';}
function skillListRow(k,a,cardOnly=false){a=G.racialSkill(s,k);const rank=s.skill[k],max=G.skillMaxRank(a),cap=G.skillRankCap(s,a),card=G.cardRank(s,k),free=s.skillCards[k].reduce((n,x)=>n+x,0),cost=G.skillLearnCost(s,k),off=!G.skillCanTrain(s,k);return '<div class="skill-list-row mastery-skill-row">'+skillArt(k)+'<button type="button" class="skill-name-open" data-act="infoOpen:skill/'+k+'" aria-label="'+esc(LosI18n.t('cards.ui.details',{name:displaySkillName(s,k)}))+'"><b>'+esc(displaySkillName(s,k))+'</b><small>'+esc(cardOnly?displaySkillOwner(a)+' · '+skillText('free',{n:free})+(card?' '+skillText('equipped',{rank:card}):'')+(skillCardRelation(s,a)==='foreign'?skillText('foreign'):''):skillText('rank',{rank,max})+' · '+G.skillMp(s,k)+' MP · '+G.practiceCooldown(a,rank)+skillText('seconds')+(card?skillText('cardRank',{rank:card}):'')+(G.canLearn(s,k)?'':skillText('level',{lv:a.unlock})+(a.job?' / JLv '+G.skillJob(s,a):'')))+'</small>'+(cardOnly?'':'<small class="skill-summary">'+esc(displaySkillDesc(s,k))+'</small>'+growthRank(rank,max))+'</button>'+ (cardOnly?btn(skillText('details'),'infoOpen:skill/'+k,false,'skill-detail-btn'):'<button type="button" class="skill-quick-plus" data-act="learn:'+k+'" aria-label="'+esc(LosI18n.t(rank?'cards.ui.upgrade':'cards.ui.learn',{name:displaySkillName(s,k),cost}))+'" '+(off?'disabled':'')+'><span>'+ (rank>=max?'✓':'+')+'</span><small>'+(rank>=max?'MAX':rank>=cap?LosI18n.t('ui.fragment.11')+G.skillRankLevel(a,rank+1):cost+' JP')+'</small></button>')+'</div>';}

/* WORLD.2 compact local chat, outside combat layout. */
function worldChatButton(){return '<div class="panel world-chat-entry"><div><b>'+uiLabel("Мировой чат")+'</b><small>'+uiLabel("500 виртуальных игроков · офлайн")+'</small></div>'+btn('Открыть','infoOpen:worldchat',false,'world-chat-open')+'</div>';}
const chatMarkupCache=new WeakMap();
function guideChatCopy(value){
 // Old chat history keeps the original text. Present the same revised guide without migrating it.
 const legacy=value.startsWith('Атака — урон до защиты и критического удара.')?'hero':value.startsWith('10 типов, 6 качеств.')?'stones':null;
 const key=legacy||['hero','stones','cards','boss'].find(k=>value===INFO_HELP[k][1]);
 return key?LosI18n.t('guide.'+key+'.desc'):LosI18n.chatLine(value);
}
function worldChatView(){
 const c=s.worldChat,w=s.livingWorld;
 let data=chatMarkupCache.get(c);
 if(!data||data.world!==w||data.language!==LosI18n.language){data={world:w,language:LosI18n.language,rows:G.WorldChat.messages(c,w).slice().reverse().map(m=>'<div class="world-chat-line'+(m.gm?' world-chat-gm':m.virtual?'':' world-chat-self')+'"><div>'+(m.virtual&&!m.gm&&c.enabled?btn(esc(m.name),'worldChatMention:'+m.id,false,'world-chat-nick'):'<b>'+esc(m.name||s.name)+'</b>')+'<small>'+esc(new Date(m.time).toLocaleTimeString(LosI18n.language==='ru'?'ru-RU':'en-GB',{hour:'2-digit',minute:'2-digit'}))+'</small></div><p>'+esc(m.gm?guideChatCopy(m.text):m.virtual?LosI18n.chatLine(m.text):m.text)+'</p></div>').join('')};chatMarkupCache.set(c,data);}
 return '<div class="ui21-social-cover" data-tone="chat"><b>'+LosI18n.t('ui.fragment.45')+''+LosI18n.t(c.enabled?'chat.ui.enabled':'chat.ui.disabled')+'</b><small>'+uiLabel("500 виртуальных персонажей + GM · офлайн")+'</small></div><details class="era-fold" data-ui-detail="chat"><summary>'+uiLabel("Настройки чата и правила")+'</summary><small>'+uiLabel("Виртуальные собеседники. Сообщения остаются на устройстве. История до 144 сообщений. Для ответа нажми на ник или введи @ник. Диалог длится до 10 минут. ГМ иногда даёт советы.")+'</small>'+btn(c.enabled?'Выключить чат':'Включить чат','worldChatToggle',false,'full')+'</details><div class="era-tools">'+btn(LosI18n.t('chat.ui.stories',{count:c.stories.length}),'infoOpen:worldstories',false,'full')+btn(LosI18n.t('chat.ui.contacts',{count:c.memory.length}),'infoOpen:worldrelations',false,'full')+'</div>'+
 (c.enabled?'<form id="worldChatForm" class="world-chat-form"><input name="chatMessage" maxlength="160" placeholder="'+esc(LosI18n.t('chat.ui.placeholder'))+'" aria-label="'+esc(LosI18n.t('chat.ui.message'))+'" autocomplete="off" autocapitalize="sentences"><button type="submit" aria-label="'+esc(LosI18n.t('chat.ui.send'))+'"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M2 3l20 9-20 9 2-8 12-1-12-1z"/></svg></button></form><small>'+uiLabel("@ник · интервал 15 секунд")+'</small>':'<small>'+uiLabel("Чат выключен. Новые реплики не создаются.")+'</small>')+
 '<div class="world-chat-history" role="log" aria-label="'+esc(LosI18n.t('chat.ui.history'))+'">'+(data.rows||'<small>'+uiLabel("Пока нет сообщений.")+'</small>')+'</div>';
}

function branchPerk(i){
 return [pmText('Автоатака героя на 0,5 с раньше','Hero attack 0.5s sooner'),
 pmText('Щит на 3% HP на 4 с, если сильнее','3% HP shield for 4s if stronger'),
 pmText('Первый легендарный навык −1 с перезарядки','First legendary skill cooldown −1s')][i];
}
function chainInfo(k,rank){
 const first=G.practiceChain(s,k,6);
 if(!first)return '';
 const op=first.op,cond=pmText(...techniqueConditions()[first.condition]);
 const name=G.skills[op]?displaySkillName(s,op):null;
 const rows=[6,8,10].map(n=>{
  const step=G.practiceChain(s,k,n),v=infoNum(step.value),sec=v+pmText(' с','s');
  const label=name?name+' −'+sec:({
   hero:pmText('Автоатака раньше на ','Hero attack sooner by ')+sec,
   pet:pmText('Атака питомца раньше на ','Pet attack sooner by ')+sec,
   barrier:pmText('Щит на 4 с, если сильнее · ','Shield for 4s if stronger · ')+v+'% HP',
   mana:'+'+v+' MP',signature:pmText('Особый навык','Signature')+' −'+sec
  })[op];
  return '<small class="'+(rank>=n?'inv-up':'')+'">'+(rank>=n?'✓ ':'')+pmText('Ранг ','Rank ')+n+' · '+esc(label)+'</small>';
 });
 const extra=G.skills[k].spec?'<small>'+pmText('С 8-го ранга работают начальные таланты веток, изученные до 2/3.','From rank 8, branch starters trained to 2/3 add their effects.')+'</small>'+G.practiceChain(s,k,Math.max(8,rank)).bonus.map(i=>'<small>'+branchPerk(i)+'</small>').join(''):'';
 return '<div class="info-block chain-info"><h3>'+pmText('Связка','Combo')+'</h3><small>'+pmText('До применения · ','Before impact · ')+esc(cond)+'</small>'+rows.join('')+extra+'</div>';
}
