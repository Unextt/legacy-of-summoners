
const echoUnit=k=>['evasion','accuracy','crit','attackSpeed','castSpeed','leech','pet'].includes(k)?'%':'';
function echoArt(id,type,tier=0){
  const glyph={relic:'◆',wing:'⋈',chest:'▣',talent:'✦',special:'✶',meeting:'◎'}[type];
  const file=R10eAssets.echo?.(Object.hasOwn(riftExclusiveArt,id)?riftExclusiveArt[id]:id,type);
  if(id==null&&(type==='relic'||type==='wing')){const representative=R10eAssets.echo?.(type==='relic'?'r0-0':'w0-0',type);return '<span class="echo-empty-slot" aria-hidden="true">'+pngArt(representative,art(type==='relic'?'gem':'star','#a5adb9','tile')).replace(' loading="lazy"','')+'</span>';}
  return file?pngArt(file,`<span class="echo-art echo-q${tier}" aria-hidden="true">${glyph}</span>`):`<span class="echo-art echo-q${tier}" aria-hidden="true">${glyph}</span>`;
}
function echoModel(x){return G.Echo.catalog[x?.model];}
function echoWingStats(model){
  const stats=G.Echo.wingBonuses(s,model.id);
  if(!Object.keys(stats).length)return `<small>Бонусы доступны с ${model.level}-го уровня.</small>`;
  return `<div class="echo-pairs">${Object.entries(stats).map(([k,n])=>infoRow(echoStats[k],['evasion','accuracy','crit'].includes(k)?percentExample(n,k==='accuracy'?85:k==='evasion'?0:10):`+${infoNum(n)}${echoUnit(k)}`)).join('')}</div>`;
}
function echoEffectLine(id){
  const a=G.Echo.effects[id];
  return `<div class="echo-effect">${echoArt('relic-'+a.group,'talent')}<div><b>${esc(a.name)} · ${a.value}%</b><small>${esc(a.group==='save'?a.desc.replace('раз в 10 мин боевого времени','раз в '+infoNum(a.cooldown/60)+' мин боевого времени'):a.desc)}${a.group==='critical'?' раз в '+a.cooldown+' с':''}${a.conditionText?' · '+esc(a.conditionText):''}.</small></div></div>`;
}
function echoDescription(item){
  const m=echoModel(item);
  return m.slot==='wing'?echoWingStats(m):item.effects.map(echoEffectLine).join('');
}
function echoItemSource(m){if(m.slot!=='relic')return '';const source=m.source==='eternalRifts'?'Разломы Вечности':m.source&&G.Echo.meetings[m.source]?G.Echo.meetings[m.source].name:'Охота, подземелья и редкие встречи; также награды разломов';return '<small class="echo-item-source">Возможные источники: '+esc(source)+'.</small>';}
function echoItemView(id){
  const item=s.echo.items[id];if(!item)return '';
  const m=echoModel(item),worn=s.echo.worn[m.slot],q=G.Echo.disposeQuote(s,id),other=s.echo.items[worn],safe=!s.fight&&!s.run;
  return `<section class="echo-detail"><div class="echo-effect">${echoArt(m.id,m.slot,m.tier)}<div><h3>${esc(displayName('echo',m.id))}</h3><small>${G.Echo.rarity[m.tier]} · Уровень ${m.level}${item.locked?' · Защищено':''}</small></div></div>${echoItemSource(m)}${echoDescription(item)}${m.slot==='relic'?'<details data-echo-details="limits-'+esc(id)+'"><summary>Общие ограничения эффектов</summary><small>Суммарные пределы: до +12% урона героя до защиты, до +16% урона питомца до защиты, до −12% входящего урона после щита. Добавочные попадания учитываются отдельно и повторно навыки не запускают.</small></details>':''}${other&&worn!==id?`<details class="echo-compare" data-echo-details="compare-${esc(id)}" open><summary>Сравнение с надетым</summary><b>${esc(displayName('echo',echoModel(other).id))}</b>${echoDescription(other)}</details>`:''}<div class="echo-actions">${btn(worn===id?'Снять':'Надеть','echoEquip:'+id,!G.Echo.mayWear(s,item))}${btn(item.locked?'Снять защиту':'Защитить','echoLock:'+id,!safe)}${btn(item.stored?'Забрать со склада':'На склад','echoStore:'+id,!safe||worn===id)}${q?btn(q.currency==='gold'?'Продать · '+q.amount+' золота':'Разобрать · '+q.amount+' пыли','echoDispose:'+id):''}</div></section>`;
}
function echoItemList(slot){
  const all=Object.entries(s.echo.items).filter(([id,item])=>echoModel(item).slot===slot&&(echoFilter==='stored'?item.stored:!item.stored)&&(echoFilter!=='locked'||item.locked));
  const pages=Math.max(1,Math.ceil(all.length/12));echoPage=Math.min(Math.max(0,echoPage),pages-1);
  const visible=all.slice(echoPage*12,echoPage*12+12);
  return `<div class="echo-actions">${[['all','Сумка'],['locked','Защищённые'],['stored','Склад']].map(([k,n])=>btn(n,'echoFilter:'+k,false,echoFilter===k?'selected':'')).join('')}</div><div class="echo-items">${visible.map(([id,item])=>{const m=echoModel(item);return btn(`${echoArt(m.id,m.slot,m.tier)}<span>${esc(displayName('echo',m.id))}</span>${item.locked?'<small>Защищено</small>':''}${s.echo.worn[slot]===id?'<small>Надето</small>':''}`,'echoPick:'+id,false,echoPick===id?'selected':'');}).join('')}</div>${all.length?'':'<p class="muted">Предметов нет.</p>'}${pages>1?echoPager(pages):''}${echoPick&&s.echo.items[echoPick]&&echoModel(s.echo.items[echoPick]).slot===slot?echoItemView(echoPick):''}`;
}
function echoPager(pages){return `<div class="echo-pager">${btn('‹','echoPage:prev',echoPage===0)}<small>${echoPage+1} / ${pages}</small>${btn('›','echoPage:next',echoPage+1>=pages)}</div>`;}
let echoOpenedDust=0;
function echoChestView(){
  const used=G.Echo.count(s.echo,false),busy=!!s.fight||!!s.run||echoBusy;
  return `<div class="echo-detail"><small>Пыль небес: ${s.echo.dust}/24 · повторные крылья разбираются автоматически</small>${btn('Обменять на зачарованный сундук · 24 пыли','echoRecycle',busy||s.echo.dust<24)}</div>`+cityParcelView()+(echoOpened.length?`<section class="echo-detail echo-reveal" role="status"><div class="row"><h3>Добыча из сундуков · ${echoOpened.length}</h3>${btn('Закрыть','echoRevealClose')}</div>${echoOpenedDust>0?`<small>Дубликаты разобраны · +${echoOpenedDust} пыли небес</small>`:''}<div class="echo-reveal-grid">${echoOpened.map(k=>{const m=G.Echo.catalog[k];return `<div class="echo-q${m.tier}">${echoArt(k,'wing',m.tier)}<b>${esc(displayName('echo',m.id))}</b><small>${G.Echo.rarity[m.tier]}</small></div>`;}).join('')}</div></section>`:'')+echoChests.map(([id,label])=>{const c=G.Echo.chest[id],n=s.echo.chests[id],batch=Math.min(n,10,G.Echo.limit-used);return `<section class="echo-detail"><div class="echo-effect">${echoArt(id,'chest')}<h3>${esc(displayName('chest',id))} · ${n}</h3></div><details data-echo-details="chest-${id}"><summary>Шансы крыльев</summary>${c.weights.map((val,i)=>infoRow(G.Echo.rarity[i],infoNum(val)+'%')).join('')}<small>Если не выпала редкость «${G.Echo.rarity[c.minimum]}» или выше, такая награда гарантирована к ${c.pity}-му открытию. Текущая серия ${s.echo.pity[id]}/${c.pity}.</small></details><div class="echo-actions">${btn('Открыть','echoOpen:'+id+':1',busy||batch<1)}${btn('Открыть ×'+Math.max(2,batch),'echoOpen:'+id+':'+batch,busy||batch<2)}</div></section>`;}).join('')+`${s.echo.history.length?`<details class="echo-detail" data-echo-details="history"><summary>История редкой добычи</summary>${s.echo.history.map(h=>{const m=G.Echo.catalog[h.model];return infoRow(displayName('echo',m.id),G.Echo.rarity[m.tier]+' · '+({chest:'сундук',hunt:'охота',meeting:'встреча'}[h.source]));}).join('')}</details>`:''}`;
}
function echoCollection(){
  const kind=echoFilter==='wing'?'wing':'relic',all=Object.values(G.Echo.catalog).filter(m=>m.slot===kind),pages=Math.ceil(all.length/12);
  echoPage=Math.min(Math.max(0,echoPage),pages-1);
  const m=G.Echo.catalog[echoFound],worn=s.echo.found;
  return `<div class="echo-actions">${['relic','wing'].map(k=>btn(echoLabels[k],'echoFilter:'+k,false,k===kind?'selected':'')).join('')}</div><small>Найдено ${all.filter(x=>worn.includes(x.id)).length} из ${all.length}</small><div class="echo-items">${all.slice(echoPage*12,echoPage*12+12).map(x=>btn(`${echoArt(x.id,x.slot,x.tier)}<span>${esc(displayName('echo',x.id))}</span><small>${worn.includes(x.id)?'Найдено':G.Echo.rarity[x.tier]}</small>`,'echoFound:'+x.id,false,(x.id===echoFound?'selected ':'')+(worn.includes(x.id)?'echo-discovered':'echo-undiscovered'))).join('')}</div>${echoPager(pages)}${m&&m.slot===kind?`<section class="echo-detail"><h3>${esc(displayName('echo',m.id))}</h3><small>${m.slot==='wing'?'Источник: сундуки с крыльями.':m.source?'Источник: '+G.Echo.meetings[m.source].name+'. Для выпадения нужен противник не ниже '+m.level+'-го уровня.':'Источники: охота, элиты, боссы, подземелья и редкие встречи ближе к уровню героя.'}</small>${m.slot==='wing'?echoWingStats(m):echoEffectLine(m.fixed)}</section>`:''}`;
}
function echoInventory(){
  const d=s.echo;
  return `<section class="panel echo-inventory"><div class="row"><h2>Эхо древних</h2><small>${G.Echo.count(d,false)}/${G.Echo.limit} · Склад ${G.Echo.count(d,true)}/${G.Echo.limit}</small></div><div class="echo-actions echo-slots">${G.Echo.slots.map(k=>{const item=d.items[d.worn[k]],m=echoModel(item);return btn(`${echoArt(m?.id,k,m?.tier)}<span>${G.Echo.kindNames[k]}<small>${m?esc(displayName('echo',m.id)):'Пусто'}</small></span>`,m?'echoEquipped:'+d.worn[k]:'echoMode:'+k);}).join('')}</div>${d.reserve?`<div class="echo-detail" role="status"><b>Добыча в резерве · ${esc(displayName('echo',echoModel(d.reserve).id))}</b>${btn('Забрать','echoClaim',!!s.fight||G.Echo.count(d,false)>=G.Echo.limit)}</div>`:''}<div class="echo-actions echo-tabs">${Object.entries(echoLabels).map(([k,label])=>btn(label,'echoMode:'+k,false,echoMode===k?'selected':'')).join('')}</div>${echoMode==='chests'?echoChestView():echoMode==='collection'?echoCollection():echoItemList(echoMode)}</section>`;
}
function echoPutInInventoryView(){const d=s.echo,w=d.items[d.worn.wing],r=d.items[d.worn.relic],n=Object.values(d.chests).reduce((a,b)=>a+b,0);const slot=(k,item)=>{const m=echoModel(item),label=G.Echo.kindNames[k]+" · "+(m?displayName('echo',m.id):"Пусто"),action=item?"echoEquipped:"+d.worn[k]:"echoMode:"+k;return `<button type="button" class="echo-gear-icon" data-act="${esc(action)}" data-tier="${m?.tier??0}" aria-label="${esc(label)}" title="${esc(label)}">${echoArt(m?.id,k,m?.tier)}</button>`;};return `<section class="panel echo-entry" aria-label="Реликвия, крылья, сундуки и ауры">${slot("relic",r)}${slot("wing",w)}<button type="button" class="echo-gear-icon" data-act="echoMode:chests" aria-label="Сундуки · ${n}" title="Сундуки · ${n}">${echoArt(echoChests[0][0],"chest")}<span class="echo-icon-count">${n}</span></button>${auraInventoryTile()}</section>`;}
function echoPetInfo(id){
  const p=s.pets[id];if(!p)return '';
  const q=G.Echo.petQuality(s,id),next=[10,35,65][q.rank],price=G.Echo.upgradeCosts[q.rank],dual=G.Echo.dualAllowed(s),second=s.echo.second===id;
  return `<section class="panel echo-pet"><h3>Качество · ${G.Echo.quality[q.rank]}</h3>${second?'<small>Второй питомец</small>':''}<small>Качество определяет дополнительные навыки. Стадия эволюции и редкость вида учитываются отдельно.</small>${q.talents.map(k=>{const a=G.Echo.talents[k];return `<div class="echo-effect">${echoArt('pet-'+a.group,'talent')}<div><b>${esc(displayName('petTalent',k))}</b><small>${esc(LosI18n.t('petTalent.'+k+'.desc'))} · ${infoNum(a.value)}${a.group==='weaken'?' с':'%'}.</small></div></div>`;}).join('')}${q.rank===3?`<div class="echo-effect">${echoArt(G.Echo.petStyle(G.petSpecies(s,id)),'special')}<div><b>${echoSpecialText(id)}</b><small>Особое умение · восстановление 18 с.</small></div></div>`:''}${price?`<small>Следующее качество с ${next}-го уровня питомца. Искры пробуждения: ${s.echo.essence}/${price}.</small>${btn('Повысить качество','echoPetImprove:'+id,!!s.fight||!!s.run||p.lv<next||s.echo.essence<price,'full')}`:''}${dual&&(second||G.petRole(s,id)==='reserve')?btn(second?'Отозвать второго питомца':'Призвать вторым','echoSecond:'+id,!!s.fight||!!s.run,'full'):''}</section>`;
}
function echoSpecialText(id){const type=G.Echo.petStyle(G.petSpecies(s,id));return {attack:'Сокрушительный выпад',heal:'Дыхание жизни',guard:'Щит стаи'}[type];}
function echoSupportedSkill(id){const type=G.Echo.petStyle(G.petSpecies(s,id));return {attack:'Удар поддержки',heal:'Лечение поддержки',guard:'Щит поддержки'}[type];}
function echoSummary(item){if(!item)return ''; const m=echoModel(item);return `<div class="info-block"><h3>${esc(displayName('echo',m.id))}</h3>${echoDescription(item)}</div>`;}
function echoHeroInfo(){return Object.values(s.echo.worn).map(id=>echoSummary(s.echo.items[id])).join('');}
function echoOfflineReport(r){if(!r)return '';const items=detailedEchoRows(r.loot),rows=echoSummaryRows(r.echo,r.loot);return rows.length||items.length?'<div class="echo-detail"><h3>Особая добыча</h3>'+(items.length?'<div class="loot-items">'+items.map(lootItem).join('')+'</div>':'')+rows.map(([k,n])=>infoRow(echoRewards[k],n)).join('')+'</div>':'';}
function echoCarriedCardList(){const rows=Object.entries(s.echo.cards).filter(([,a])=>a.some(Boolean));return rows.length?`<section class="panel echo-detail"><h3>Карты повышенного качества</h3>${rows.map(([id,a])=>infoRow(G.pets[id].name,a.map((n,i)=>n?G.Echo.quality[i+1]+' ×'+n:'').filter(Boolean).join(' · '))).join('')}<small>Качество карты можно выбрать перед приручением.</small></section>`:'';}
function echoMeetingPreview(id){const m=G.Echo.meetings[id];if(!m)return '';let text=m.bonus==='relic'?'Реликвия':m.bonus==='card'?'Карта повышенного качества':displayName('chest',m.bonus);if(m.escape)text+=` · противник скроется через ${m.escape} с`;if(m.waves)text+=` · ${m.waves} противника подряд`;if(m.heavy)text+=' · опасная тяжёлая атака';return `<small>${esc(text)}</small>`;}
function echoBattlePet(id,i){
  if(!id)return '';
  const p=s.pets[id],species=G.petSpecies(s,id),value=s.fight.echoDamage?.[id]||0;
  return `<div class="echo-battle-pet echo-pet-${i}" data-vfx="${i===1?'pet':'pet2'}" aria-label="${esc(G.pets[species].name)} · урон ${Math.floor(value)}">${petArt(G.pets[species],'mini',species,p.stage)}<b aria-hidden="true">${i}</b><small>${value>=10000?Math.floor(value/1000)+'к':Math.floor(value)}</small></div>`;
}
function echoPetSkillButton(id,i,special=false){
  const f=s.fight,species=G.petSpecies(s,id),action=special?'echoSpecial:'+id:i===1?'petcast':'echoSupport',key=special?id+'special':'secondSkill';
  const cd=Math.max(0,special||i===2?(f.echoTimers?.[key]||0)-f.elapsed:f.petCd);
  const label=special?echoSpecialText(id):i===1?G.petRules[species].skill:echoSupportedSkill(id);
  return `<button type="button" class="battle-skill echo-pet-skill echo-pet-${i}" data-act="${action}" ${cd?`data-cd style="--cooldown:${Math.min(1,cd/Math.max(1,special?18:G.petRules[species].cd+(i===2?2:0)))}turn"`:''} aria-label="${esc(`Питомец ${i} · ${label}${cd?' · '+G.ceilTime(cd)+' с':''}`)}" title="${esc(label)}" ${cd||battlePaused()?'disabled':''}>${special?echoArt(G.Echo.petStyle(species),'special'):petArt(G.pets[species],'mini',species,s.pets[id].stage)}${cd?`<span class="battle-cd">${G.ceilTime(cd)}</span>`:''}<span class="battle-mp">П${i}</span></button>`;
}
var battleOptions=null;let battleLog=null;