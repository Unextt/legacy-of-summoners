
const echoUnit=k=>['evasion','accuracy','crit','attackSpeed','castSpeed','leech','pet'].includes(k)?'%':'';
function echoArt(id,type,tier=0){
  const glyph={relic:'◆',wing:'⋈',chest:'▣',talent:'✦',special:'✶',meeting:'◎'}[type];
  const file=R10eAssets.echo?.(Object.hasOwn(riftExclusiveArt,id)?riftExclusiveArt[id]:id,type);
  if(id==null&&(type==='relic'||type==='wing')){const representative=R10eAssets.echo?.(type==='relic'?'r0-0':'w0-0',type);return '<span class="echo-empty-slot" aria-hidden="true">'+pngArt(representative,art(type==='relic'?'gem':'star','#a5adb9','tile')).replace(' loading="lazy"','')+'</span>';}
  return file?pngArt(file,`<span class="echo-art echo-q${tier}" aria-hidden="true">${glyph}</span>`):`<span class="echo-art echo-q${tier}" aria-hidden="true">${glyph}</span>`;
}
function echoModel(x){return G.Echo.catalog[x?.model];}
function echoWingAction(model){
 const w=G.Echo.wingTechnique(s,model.id);if(!w)return '';
 const n=infoNum(w.value),ru=LosI18n.language==='ru',cd=infoNum(w.cooldown);
 const text={
  brace:ru?'Навык, усиливший ваш щит во время подготовки тяжёлого удара, добавляет щит ещё на '+n+'% макс. HP.':'A skill that strengthens your shield while a heavy attack is charging adds another '+n+'% max HP to the shield.',
  rush:ru?'Попадание навыком Воина или его специализации приближает следующую обычную атаку на '+n+' с.':'Landing a Warrior or Warrior specialization skill brings your next basic attack up by '+n+' sec.',
  storm:ru?'Прерывание тяжёлой атаки возвращает '+n+'% макс. MP.':'Interrupting a heavy attack refunds '+n+'% max MP.',
  dawn:ru?'Уклонение от обычного удара даёт щит на '+n+'% макс. HP на 3 с, если текущий щит слабее.':'Dodging a basic attack grants a '+n+'% max HP shield for 3 sec if your current shield is weaker.',
  hunt:ru?'Критический удар героя по горящей или кровоточащей цели добавляет '+n+'% нанесённого урона. Добавка не запускает новые эффекты.':'A hero critical hit on a burning or bleeding target adds '+n+'% of the damage dealt. The bonus cannot trigger other effects.',
  mend:ru?'Собственный исцеляющий навык при HP ниже половины восстанавливает дополнительно до '+n+'% макс. HP.':'Using your own healing skill below half health restores up to another '+n+'% max HP.',
  hex:ru?'Ваш навык, наложивший или обновивший ослабление, задерживает следующий обычный удар врага на '+n+' с. Тяжёлые атаки не задерживаются.':'A skill that applies or refreshes Weakness delays the enemy’s next basic attack by '+n+' sec. It does not delay heavy attacks.',
  bond:ru?'Когда навык начинает или продлевает усиление связи, следующий обычный удар главного питомца приближается на '+n+' с.':'When a skill starts or extends Bond, your main pet’s next basic attack comes up '+n+' sec sooner.'
 };
 return '<small>'+esc(text[w.kind]+' '+(ru?'Раз в '+cd+' с.':'Once every '+cd+' sec.'))+'</small>';
}
function echoWingStats(model){
  const stats=G.Echo.wingBonuses(s,model.id);
  if(!Object.keys(stats).length)return `<small>${LosI18n.t('ui.fragment.24')}${model.level}${LosI18n.t('ui.fragment.25')}</small>`;
  return `<small>${esc(model.role[LosI18n.language==='ru'?0:1])}</small>${echoWingAction(model)}<div class="echo-pairs">${Object.entries(stats).map(([k,n])=>infoRow(k==='hp'?LosI18n.t('battle.ui.health'):k==='crit'?displayName('lootStat','crit'):k==='leech'?uiLabel('Вампиризм'):uiLabel(echoStats[k]),echoUnit(k)?percentBonus(n):infoSigned(n))).join('')}</div>`;
}
const echoConditionKeys=Object.freeze({"в первые 12 с боя":"echo.ui.condition.0","против босса или редкого противника":"echo.ui.condition.1","с призванным питомцем":"echo.ui.condition.2","при мане героя от 50%":"echo.ui.condition.3","при здоровье героя от 70%":"echo.ui.condition.4","при здоровье героя до 25%":"echo.ui.condition.5","при здоровье героя до 15%":"echo.ui.condition.6","при здоровье героя до 60%":"echo.ui.condition.7"});
const echoRarity=tier=>displayName('rarity',tier);
function echoEffectLine(id){
  const a=G.Echo.effects[id];
  return `<div class="echo-effect">${echoArt('relic-'+a.group,'talent')}<div><b>${esc(LosI18n.t('echo.ui.effect.'+id+'.name'))} · ${a.value}%</b><small>${esc((a.group==='tempo'?(LosI18n.language==='ru'?'Сокращает восстановление навыка профессии или специализации раз в 12 с.':'Shortens a profession or specialization skill’s cooldown once every 12 sec.'):LosI18n.t('echo.ui.effect.'+a.group+'.desc',{minutes:infoNum(a.cooldown/60)})))}${a.group==='critical'?LosI18n.t('echo.ui.critInterval',{seconds:a.cooldown}):''}${a.conditionText?' · '+esc(LosI18n.t(echoConditionKeys[a.conditionText])):''}.</small></div></div>`;
}
function echoDescription(item){
  const m=echoModel(item);
  return m.slot==='wing'?echoWingStats(m):item.effects.map(echoEffectLine).join('');
}
const echoSourceName=source=>source==='eternalRifts'?LosI18n.t('echo.ui.eternalRifts'):G.Echo.meetings[source]?LosI18n.t('echo.ui.meeting.'+source):LosI18n.t('echo.ui.relicSources');
function echoItemSource(m){if(m.slot!=='relic')return '';const source=echoSourceName(m.source);return '<small class="echo-item-source">'+LosI18n.t('ui.fragment.26')+''+esc(source)+'.</small>';}
function echoItemView(id){
  const item=s.echo.items[id];if(!item)return '';
  const m=echoModel(item),worn=s.echo.worn[m.slot],q=G.Echo.disposeQuote(s,id),other=s.echo.items[worn],safe=!s.fight&&!s.run;
  return `<section class="echo-detail"><div class="echo-effect">${echoArt(m.id,m.slot,m.tier)}<div><h3>${esc(displayName('echo',m.id))}</h3><small>${echoRarity(m.tier)} · ${LosI18n.t('echo.ui.level',{level:m.level})}${item.locked?' · '+uiLabel('Защищено'):''}</small></div></div>${echoItemSource(m)}${echoDescription(item)}${m.slot==='relic'?'<details data-echo-details="limits-'+esc(id)+'"><summary>'+uiLabel("Общие ограничения эффектов")+'</summary><small>'+uiLabel("Суммарные пределы: до +12% урона героя до защиты, до +16% урона питомца до защиты, до −12% входящего урона после щита. Добавочные попадания учитываются отдельно и повторно навыки не запускают.")+'</small></details>':''}${other&&worn!==id?`<details class="echo-compare" data-echo-details="compare-${esc(id)}" open><summary>${uiLabel("Сравнение с надетым")}</summary><b>${esc(displayName('echo',echoModel(other).id))}</b>${echoDescription(other)}</details>`:''}<div class="echo-actions">${btn(worn===id?'Снять':LosI18n.t('pet.ui.equip'),'echoEquip:'+id,!G.Echo.mayWear(s,item))}${btn(item.locked?(LosI18n.language==='ru'?'Снять защиту':'Unprotect'):LosI18n.t('pet.ui.protect'),'echoLock:'+id,!safe)}${btn(item.stored?LosI18n.t('echo.ui.takeStored'):'На склад','echoStore:'+id,!safe||worn===id)}${q?btn(q.currency==='gold'?LosI18n.t('echo.ui.sell',{count:q.amount}):LosI18n.t('echo.ui.salvage',{count:q.amount}),'echoDispose:'+id):''}</div></section>`;
}
function echoItemList(slot){
  const all=Object.entries(s.echo.items).filter(([id,item])=>echoModel(item).slot===slot&&(echoFilter==='stored'?item.stored:!item.stored)&&(echoFilter!=='locked'||item.locked));
  const pages=Math.max(1,Math.ceil(all.length/12));echoPage=Math.min(Math.max(0,echoPage),pages-1);
  const visible=all.slice(echoPage*12,echoPage*12+12);
  return `<div class="echo-actions">${[['all','Сумка'],['locked',LosI18n.language==='ru'?'Защищённые':'Protected'],['stored','Склад']].map(([k,n])=>btn(n,'echoFilter:'+k,false,echoFilter===k?'selected':'')).join('')}</div><div class="echo-items">${visible.map(([id,item])=>{const m=echoModel(item);return btn(`${echoArt(m.id,m.slot,m.tier)}<span>${esc(displayName('echo',m.id))}</span>${item.locked?'<small>'+uiLabel("Защищено")+'</small>':''}${s.echo.worn[slot]===id?'<small>'+uiLabel("Надето")+'</small>':''}`,'echoPick:'+id,false,echoPick===id?'selected':'');}).join('')}</div>${all.length?'':'<p class="muted">'+uiLabel("Предметов нет.")+'</p>'}${pages>1?echoPager(pages):''}${echoPick&&s.echo.items[echoPick]&&echoModel(s.echo.items[echoPick]).slot===slot?echoItemView(echoPick):''}`;
}
function echoPager(pages){return `<div class="echo-pager">${btn('‹','echoPage:prev',echoPage===0)}<small>${echoPage+1} / ${pages}</small>${btn('›','echoPage:next',echoPage+1>=pages)}</div>`;}
let echoOpenedDust=0;
function echoChestView(){
  const used=G.Echo.count(s.echo,false),busy=!!s.fight||!!s.run||echoBusy;
  return `<div class="echo-detail"><small>${LosI18n.t('ui.fragment.27')}${s.echo.dust}${LosI18n.t('ui.fragment.28')}</small>${btn(LosI18n.t('echo.ui.recycle'),'echoRecycle',busy||s.echo.dust<24)}</div>`+cityParcelView()+(echoOpened.length?`<section class="echo-detail echo-reveal" role="status"><div class="row"><h3>${LosI18n.t('ui.fragment.31')}${echoOpened.length}</h3>${btn('Закрыть','echoRevealClose')}</div>${echoOpenedDust>0?`<small>${LosI18n.t('ui.fragment.29')}${echoOpenedDust}${LosI18n.t('ui.fragment.30')}</small>`:''}<div class="echo-reveal-grid">${echoOpened.map(k=>{const m=G.Echo.catalog[k];return `<div class="echo-q${m.tier}">${echoArt(k,'wing',m.tier)}<b>${esc(displayName('echo',m.id))}</b><small>${echoRarity(m.tier)}</small></div>`;}).join('')}</div></section>`:'')+echoChests.map(([id,label])=>{const c=G.Echo.chest[id],n=s.echo.chests[id],batch=Math.min(n,10,G.Echo.limit-used);return `<section class="echo-detail"><div class="echo-effect">${echoArt(id,'chest')}<h3>${esc(displayName('chest',id))} · ${n}</h3></div><details data-echo-details="chest-${id}"><summary>${uiLabel("Шансы крыльев")}</summary>${c.weights.map((val,i)=>infoRow(echoRarity(i),infoNum(val)+'%')).join('')}<small>${LosI18n.t('echo.ui.chestPity',{rarity:echoRarity(c.minimum),pity:s.echo.pity[id],max:c.pity})}</small></details><div class="echo-actions">${btn('Открыть','echoOpen:'+id+':1',busy||batch<1)}${btn(LosI18n.t('echo.ui.openBatch',{count:Math.max(2,batch)}),'echoOpen:'+id+':'+batch,busy||batch<2)}</div></section>`;}).join('')+`${s.echo.history.length?`<details class="echo-detail" data-echo-details="history"><summary>${uiLabel("История редкой добычи")}</summary>${s.echo.history.map(h=>{const m=G.Echo.catalog[h.model];return infoRow(displayName('echo',m.id),echoRarity(m.tier)+' · '+LosI18n.t('echo.ui.history.'+h.source));}).join('')}</details>`:''}`;
}
function echoCollection(){
  const kind=echoFilter==='wing'?'wing':'relic',all=Object.values(G.Echo.catalog).filter(m=>m.slot===kind),pages=Math.ceil(all.length/12);
  echoPage=Math.min(Math.max(0,echoPage),pages-1);
  const m=G.Echo.catalog[echoFound],worn=s.echo.found;
  return `<div class="echo-actions">${['relic','wing'].map(k=>btn(LosI18n.t('echo.ui.tab.'+k),'echoFilter:'+k,false,k===kind?'selected':'')).join('')}</div><small>${LosI18n.t('ui.fragment.33')}${all.filter(x=>worn.includes(x.id)).length} / ${all.length}</small><div class="echo-items">${all.slice(echoPage*12,echoPage*12+12).map(x=>btn(`${echoArt(x.id,x.slot,x.tier)}<span>${esc(displayName('echo',x.id))}</span><small>${worn.includes(x.id)?LosI18n.t('echo.ui.discovered'):echoRarity(x.tier)}</small>`,'echoFound:'+x.id,false,(x.id===echoFound?'selected ':'')+(worn.includes(x.id)?'echo-discovered':'echo-undiscovered'))).join('')}</div>${echoPager(pages)}${m&&m.slot===kind?`<section class="echo-detail"><h3>${esc(displayName('echo',m.id))}</h3><small>${m.slot==='wing'?LosI18n.t('echo.ui.wingSource'):m.source?LosI18n.t('echo.ui.specificSource',{source:echoSourceName(m.source),level:m.level}):LosI18n.t('echo.ui.generalSources')}</small>${m.slot==='wing'?echoWingStats(m):echoEffectLine(m.fixed)}</section>`:''}`;
}
function echoInventory(){
  const d=s.echo;
  return `<section class="panel echo-inventory"><div class="row"><h2>${uiLabel("Эхо древних")}</h2><small>${G.Echo.count(d,false)}/${G.Echo.limit} · ${uiLabel('Склад')} ${G.Echo.count(d,true)}/${G.Echo.limit}</small></div><div class="echo-actions echo-slots">${G.Echo.slots.map(k=>{const item=d.items[d.worn[k]],m=echoModel(item);return btn(`${echoArt(m?.id,k,m?.tier)}<span>${LosI18n.t('echo.ui.slot.'+k)}<small>${m?esc(displayName('echo',m.id)):LosI18n.t('echo.ui.empty')}</small></span>`,m?'echoEquipped:'+d.worn[k]:'echoMode:'+k);}).join('')}</div>${d.reserve?`<div class="echo-detail" role="status"><b>${LosI18n.t('ui.fragment.34')}${esc(displayName('echo',echoModel(d.reserve).id))}</b>${btn('Забрать','echoClaim',!!s.fight||G.Echo.count(d,false)>=G.Echo.limit)}</div>`:''}<div class="echo-actions echo-tabs">${Object.keys(echoLabels).map(k=>btn(LosI18n.t('echo.ui.tab.'+k),'echoMode:'+k,false,echoMode===k?'selected':'')).join('')}</div>${echoMode==='chests'?echoChestView():echoMode==='collection'?echoCollection():echoItemList(echoMode)}</section>`;
}
function echoPutInInventoryView(){const d=s.echo,w=d.items[d.worn.wing],r=d.items[d.worn.relic],n=Object.values(d.chests).reduce((a,b)=>a+b,0);const slot=(k,item)=>{const m=echoModel(item),label=LosI18n.t('echo.ui.slot.'+k)+" · "+(m?displayName('echo',m.id):LosI18n.t('echo.ui.empty')),action=item?"echoEquipped:"+d.worn[k]:"echoMode:"+k;return `<button type="button" class="echo-gear-icon" data-act="${esc(action)}" data-tier="${m?.tier??0}" aria-label="${esc(label)}" title="${esc(label)}">${echoArt(m?.id,k,m?.tier)}</button>`;};return `<section class="panel echo-entry" aria-label="${LosI18n.t('echo.ui.inventoryShortcuts')}">${slot("relic",r)}${slot("wing",w)}<button type="button" class="echo-gear-icon" data-act="echoMode:chests" aria-label="${LosI18n.t('echo.ui.tab.chests')} · ${n}" title="${LosI18n.t('echo.ui.tab.chests')} · ${n}">${echoArt(echoChests[0][0],"chest")}<span class="echo-icon-count">${n}</span></button>${auraInventoryTile()}</section>`;}
function echoPetInfo(id){
  const p=s.pets[id];if(!p)return '';
  const q=G.Echo.petQuality(s,id),next=[10,35,65][q.rank],price=G.Echo.upgradeCosts[q.rank],dual=G.Echo.dualAllowed(s),second=s.echo.second===id;
  return `<section class="panel echo-pet"><h3>${LosI18n.t('ui.fragment.36')}${uiLabel(G.Echo.quality[q.rank])}</h3>${second?'<small>'+uiLabel("Второй питомец")+'</small>':''}<small>${uiLabel("Качество определяет дополнительные навыки. Стадия эволюции и редкость вида учитываются отдельно.")}</small>${q.talents.map(k=>{const a=G.Echo.talents[k];return `<div class="echo-effect">${echoArt('pet-'+a.group,'talent')}<div><b>${esc(displayName('petTalent',k))}</b><small>${esc(LosI18n.t('petTalent.'+k+'.desc'))} · ${infoNum(a.value)}${a.group==='weaken'?LosI18n.t('pet.ui.secondsSuffix'):'%'}.</small></div></div>`;}).join('')}${q.rank===3?`<div class="echo-effect">${echoArt(G.Echo.petStyle(G.petSpecies(s,id)),'special')}<div><b>${echoSpecialText(id)}</b><small>${uiLabel("Особое умение · восстановление 18 с.")}</small></div></div>`:''}${price?`<small>${LosI18n.t('pet.ui.qualityRequirement',{level:next,essence:s.echo.essence,price})}</small>${btn('Повысить качество','echoPetImprove:'+id,!!s.fight||!!s.run||p.lv<next||s.echo.essence<price,'full')}`:''}${dual&&(second||G.petRole(s,id)==='reserve')?btn(second?LosI18n.t('pet.ui.recallSecond'):LosI18n.t('pet.ui.secondSummon'),'echoSecond:'+id,!!s.fight||!!s.run,'full'):''}</section>`;
}
function echoSpecialText(id){const type=G.Echo.petStyle(G.petSpecies(s,id));return {attack:battleText('specialAttack'),heal:battleText('specialHeal'),guard:battleText('specialGuard')}[type];}
function echoSupportedSkill(id){const type=G.Echo.petStyle(G.petSpecies(s,id));return {attack:battleText('supportAttack'),heal:battleText('supportHeal'),guard:battleText('supportGuard')}[type];}
function echoSummary(item){if(!item)return ''; const m=echoModel(item);return `<div class="info-block"><h3>${esc(displayName('echo',m.id))}</h3>${echoDescription(item)}</div>`;}
function echoHeroInfo(){return Object.values(s.echo.worn).map(id=>echoSummary(s.echo.items[id])).join('');}
function echoOfflineReport(r){if(!r)return '';const items=detailedEchoRows(r.loot),rows=echoSummaryRows(r.echo,r.loot);return rows.length||items.length?'<div class="echo-detail"><h3>'+uiLabel("Особая добыча")+'</h3>'+(items.length?'<div class="loot-items">'+items.map(lootItem).join('')+'</div>':'')+rows.map(([k,n])=>infoRow(echoRewards[k],n)).join('')+'</div>':'';}
function echoCarriedCardList(){const rows=Object.entries(s.echo.cards).filter(([,a])=>a.some(Boolean));return rows.length?`<section class="panel echo-detail"><h3>${uiLabel("Карты повышенного качества")}</h3>${rows.map(([id,a])=>infoRow(displayName('pet',id),a.map((n,i)=>n?uiLabel(G.Echo.quality[i+1])+' ×'+n:'').filter(Boolean).join(' · '))).join('')}<small>${uiLabel("Качество карты можно выбрать перед приручением.")}</small></section>`:'';}
function echoMeetingPreview(id){const m=G.Echo.meetings[id];if(!m)return '';let text=m.bonus==='relic'?LosI18n.t('echo.ui.slot.relic'):m.bonus==='card'?LosI18n.t('echo.ui.higherCard'):displayName('chest',m.bonus);if(m.escape)text+=LosI18n.t('echo.ui.escape',{seconds:m.escape});if(m.waves)text+=LosI18n.t('echo.ui.waves',{count:m.waves});if(m.heavy)text+=LosI18n.t('echo.ui.heavy');return `<small>${esc(text)}</small>`;}
function echoBattlePet(id,i){
  if(!id)return '';
  const p=s.pets[id],species=G.petSpecies(s,id),value=s.fight.echoDamage?.[id]||0;
  return `<div class="echo-battle-pet echo-pet-${i}" data-vfx="${i===1?'pet':'pet2'}" aria-label="${esc(battleText('petDamage',{name:displayName('pet',species),damage:Math.floor(value)}))}">${petArt(G.pets[species],'mini',species,p.stage)}<b aria-hidden="true">${i}</b><small>${value>=10000?Math.floor(value/1000)+LosI18n.t('battle.ui.thousand'):Math.floor(value)}</small></div>`;
}
function echoPetSkillButton(id,i,special=false){
  const f=s.fight,species=G.petSpecies(s,id),action=special?'echoSpecial:'+id:i===1?'petcast':'echoSupport',key=special?id+'special':'secondSkill';
  const cd=Math.max(0,special||i===2?(f.echoTimers?.[key]||0)-f.elapsed:f.petCd);
  const label=special?echoSpecialText(id):i===1?displayName('petSkill',species):echoSupportedSkill(id);
  return `<button type="button" class="battle-skill echo-pet-skill echo-pet-${i}" data-act="${action}" ${cd?`data-cd style="--cooldown:${Math.min(1,cd/Math.max(1,special?18:G.petRules[species].cd+(i===2?2:0)))}turn"`:''} aria-label="${esc(battleText('petAction',{slot:i,name:label})+(cd?' · '+G.ceilTime(cd)+LosI18n.t('ui.fragment.7'):''))}" title="${esc(label)}" ${cd||battlePaused()?'disabled':''}>${special?echoArt(G.Echo.petStyle(species),'special'):petArt(G.pets[species],'mini',species,s.pets[id].stage)}${cd?`<span class="battle-cd">${G.ceilTime(cd)}</span>`:''}<span class="battle-mp">${LosI18n.t('ui.fragment.37')}${i}</span></button>`;
}
var battleOptions=null;let battleLog=null;