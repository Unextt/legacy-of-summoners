

function field(){return worldField();}let invSlot='all',invSort='new',invSelected=null,invForge=false,invBulk=false,invMarked=new Set(),invReturnAction=null;
const INV_PAGE=20;
const invName=k=>{const a=s.items[k],g=G.gearFor(k);return (a.broken?'⚠ ':'')+(a.plus?'+'+a.plus+' ':'')+displayGearName(k)+(k.includes('~')?' #'+k.split('~')[1]:'')+(a.affix!=='plain'?' · '+displayName('affix',a.affix):'');};
const invDesc=k=>['atk','def','hp'].map((st,i)=>G.itemBonus(s,k,st)?[LosI18n.t('forge.ui.atk'),LosI18n.t('forge.ui.def'),'HP'][i]+' +'+infoNum(G.itemBonus(s,k,st)):'').filter(Boolean).join(' · ')||LosI18n.t('forge.ui.noBonuses');
const invEquipped=slot=>slot==='weapon'?s.weapon:slot==='armor'?s.armor:s.extraGear[slot];
// Display tier only: never use this in socket, forge, drop, set, sale or combat rules.
function gearDisplayRank(g){const lv=g?.lv??1;return 1+[10,20,30,40,50,65,80,90,100,110,120,135,150].filter(n=>lv>=n).length;}
function gearRankDelta(g,current){return current?gearDisplayRank(g)-gearDisplayRank(current):0;}
function invRankDelta(k,g){const current=invEquipped(g.slot);return current&&current!==k?gearRankDelta(g,G.gearFor(current)):0;}
function invRankArrow(delta){return delta?'<span class="inv-rank-delta '+(delta>0?'inv-up':'inv-down')+'" aria-hidden="true">'+(delta>0?'▲':'▼')+'</span>':'';}
function invRankNote(g,current){if(!current)return '';const d=gearRankDelta(g,current);return LosI18n.t('inventory.ui.wornRank',{rank:gearDisplayRank(current)})+(d?' · '+(d>0?'▲ +':'▼ −')+Math.abs(d):LosI18n.t('inventory.ui.sameRank'));}
function invReset(){invQuality=invLine='all';invSlot='all';invSort='new';invSelected=null;invForge=false;invBulk=false;invMarked.clear();invReturnAction=null;gearFilter='all';gearPage=0;}
function invFiltered(){const worn=G.equipped(s);let ids=s.owned.filter(k=>bagMatches(k)&&(gearFilter==='all'||gearFilter==='sets'&&!!G.setFamily(k)||gearFilter==='unique'&&!!G.gearFor(k).fate||gearFilter==='equipped'&&worn.includes(k)||gearFilter==='spare'&&!worn.includes(k)||gearFilter==='favorite'&&s.items[k].favorite===true)&&(invSlot==='all'||G.gearFor(k).slot===invSlot));if(invSort==='new')ids.reverse();else if(invSort==='rarity')ids.sort((a,b)=>G.rarityOf(s.items[b],G.gearFor(b))-G.rarityOf(s.items[a],G.gearFor(a))||G.gearFor(b).lv-G.gearFor(a).lv);else if(invSort==='rank')ids.sort((a,b)=>gearDisplayRank(G.gearFor(b))-gearDisplayRank(G.gearFor(a))||G.gearFor(b).lv-G.gearFor(a).lv||s.items[b].plus-s.items[a].plus);else if(invSort==='level')ids.sort((a,b)=>G.gearFor(b).lv-G.gearFor(a).lv||s.items[b].plus-s.items[a].plus);else if(invSort==='name')ids.sort((a,b)=>G.gearFor(a).name.localeCompare(G.gearFor(b).name,'ru'));return ids;}
const invConfirmKind={sellGear:'sell',invSellMarked:'bulkSell',invSalvageMarked:'bulkSalvage'};
function inventoryQuote(action,ids){
 if(!ids.length||new Set(ids).size!==ids.length)return null;
 const kind=invConfirmKind[action],one=kind==='sell';
 if(one?ids.length!==1||!G.canSellGear(s,ids[0]):!invBulk||invMarked.size!==ids.length||!ids.every(id=>invMarked.has(id)&&G.manualBulkEligible(s,id)))return null;
 const count=ids.length;
 const values=kind==='bulkSalvage'?G.bulkSalvageQuote(s,ids):{gold:ids.reduce((sum,id)=>sum+G.salePrice(s,id),0)};
 if(!values||kind==='bulkSell'&&!Number.isSafeInteger(s.gold+values.gold))return null;
 const params=kind==='bulkSalvage'?{count,loot:Object.entries(values).map(([m,n])=>displayMaterial(m)+' ×'+n).join(', ')}:
  one?{item:invName(ids[0]),gold:values.gold}:{count,gold:values.gold};
 return {params,stamp:JSON.stringify([values,ids.map(id=>s.items[id])])};
}
function confirmInventory(action,trigger,id){
 if(!s||tab!=='inventory'||inventoryPage!=='gear'||infoStack.length||picking||!Object.hasOwn(invConfirmKind,action))return;
 const ids=id?[id]:[...invMarked],q=inventoryQuote(action,ids);
 if(q)showSafeConfirm({kind:'inventory',profile:s,trigger,action,ids,...q});
}
function applyInventoryConfirm(q){
 if(inventoryQuote(q.action,q.ids)?.stamp!==q.stamp){message=safeConfirmText('transaction.changed');return false;}
 const single=q.action==='sellGear',salvage=q.action==='invSalvageMarked';
 if(!rootsPersist(()=>single?G.sellGear(s,q.ids[0]):salvage?G.bulkSalvage(s,q.ids):G.bulkSellGear(s,q.ids),journal.read)){
  message=safeConfirmText('transaction.failed');return false;
 }
 if(single){
  message='Предмет продан';
  if(invSelected===q.ids[0]){invSelected=null;invForge=false;}
 }else{
  message=(salvage?'Разобрано предметов: ':'Продано предметов: ')+q.ids.length;
  invMarked.clear();invBulk=false;
 }
 return true;
}
function invPrune(){for(const id of invMarked)if(!G.manualBulkEligible(s,id))invMarked.delete(id);if(invSelected&&!s.owned.includes(invSelected)){invSelected=null;invForge=false;}}
function invCellLabel(k,g,a,worn,mark,delta){
 const t=(key,values)=>LosI18n.t('inventory.ui.'+key,values);
 return t('rank',{name:invName(k),rank:gearDisplayRank(g)})
   +(delta?t(delta>0?'higher':'lower',{delta:Math.abs(delta)}):'')
   +(g.fate?t('unique'):'')+(worn?t('worn'):'')+(a.favorite?t('favorite'):'')
   +(a.affix!=='plain'?t('affix',{name:displayName('affix',a.affix)}):'')+(mark?t('selected'):'');
}
function invCell(k,equippedSlot=null){if(!k)return `<div class="inv-cell inv-empty" aria-label="${esc(equippedSlot?LosI18n.t('inventory.ui.slotEmpty',{slot:displayName('slot',equippedSlot)}):LosI18n.t('inventory.ui.empty'))}">${equippedSlot?'<span class="inv-placeholder">—</span>':''}</div>`;const a=s.items[k],g=G.gearFor(k),worn=G.equipped(s).includes(k),mark=invMarked.has(k),bulk=invBulk&&!equippedSlot,off=bulk&&!G.manualBulkEligible(s,k),delta=equippedSlot||worn||bulk?0:invRankDelta(k,g);return `<button type="button" class="inv-cell inv-r${g.rank} inv-q${G.rarityOf(a,g)}${g.dropOnly?' inv-exclusive':''}${a.broken?' inv-broken':''}${mark?' inv-marked':''}" data-act="${bulk?'invMark:':'invOpen:'}${esc(k)}" aria-label="${esc(invCellLabel(k,g,a,worn,mark,delta))}" ${bulk?'aria-pressed="'+mark+'"':''} ${off?'disabled':''}>${gearArt(k)}<span class="inv-rank">${g.fate?uniqueMark()+' ':''}R${gearDisplayRank(g)}${invRankArrow(delta)}</span>${a.favorite?'<span class="inv-star" aria-hidden="true">★</span>':''}${a.plus?'<span class="inv-plus">+'+a.plus+'</span>':''}${a.broken?'<span class="inv-flag">!</span>':worn&&!equippedSlot?'<span class="inv-flag inv-worn">✓</span>':mark?'<span class="inv-flag inv-worn">✓</span>':(a.affix!=='plain'||Object.keys(a.mastery||{}).length)?'<span class="inv-flag inv-affix" aria-hidden="true">'+uiLabel("С")+'</span>':''}</button>`;}

let stoneQ=0,stoneFamily='ruby',stoneSource='ruby',stoneExchangeOpen=false;
const stoneEffectLabel=stat=>LosI18n.t('stone.effect.'+stat);
const stonePercent=st=>['potion','regen','crit','pet','critMult'].includes(st);
function stoneMagnitude(st,n){return infoNum(n)+(stonePercent(st)?'%':'');}
function stoneProbability(st,n){if(st==='potion')return percentPair(45,45+n);if(st==='critMult')return percentPair(165,165+n);if(st==='crit')return percentExample(n);return '';}
function stoneEffect(id,rank){
 const t=G.stoneTypes[id],n=G.stoneValue(id,rank),stat=stoneEffectLabel(t.stat);
 if(t.stat==='crit'||t.stat==='critMult')return LosI18n.t('stone.effect.'+t.stat+'Detail',{value:infoNum(n)});
 const example=stoneProbability(t.stat,n);
 return example?LosI18n.t('stone.effect.example',{stat,example}):'+'+stoneMagnitude(t.stat,n)+' '+stat;
}
function stoneTiles(q,action){return '<div class="stone-tiles">'+G.stoneFamilies.map(([f,n])=>{const id=G.stoneId(f,q);return '<button class="stone-tile '+(stoneFamily===f?'selected':'')+'" data-act="'+action+':'+f+'" aria-label="'+esc(displayName('stoneFamily',f)+' '+displayName('stoneQuality',q)+' '+s[id])+'" aria-pressed="'+(stoneFamily===f)+'">'+resourceArt(id,'tile')+'<small>'+esc(displayName('stoneFamily',f))+'</small><b>'+s[id]+'</b></button>';}).join('')+'</div>';}
function stoneQualityControl(action){return '<div class="stone-quality">'+G.stoneQualityNames.map((n,q)=>btn(displayName('stoneQuality',q),action+':'+q,false,(q===stoneQ?'selected ':'')+'stone-q'+q)).join('')+'</div>';}
function stoneBag(){return '<h3>'+uiLabel("Камни душ")+'</h3>'+stoneQualityControl('stoneQuality')+stoneTiles(stoneQ,'stoneFamily')+'<small>'+uiLabel("Шанс камня за победу — 12%. Все типы с ур. 10 врага; качества открываются по уровню врага.")+'</small><div class="info-block">'+esc(displayMaterial(G.stoneId(stoneFamily,stoneQ)))+' · '+stoneEffect(G.stoneId(stoneFamily,stoneQ),G.stoneRanks[stoneQ]) +LosI18n.t('inventory.ui.stoneLevel',{level:G.stoneLevels[stoneQ]})+'</div>';}
function stoneCapPreview(sel,id){
 const t=G.stoneTypes[id],trait=t.stat,critical=trait==='crit'||trait==='critMult',cap=critical?(trait==='crit'?75:280):G.stoneCaps[trait];
 if(cap===undefined)return '';
 const raw=G.stoneValue(id,G.gearFor(sel).rank),ready=G.equipped(s).includes(sel)&&G.stoneCanSocket(s,sel,id);
 const read=z=>critical?G.stats(z)[trait]*100:G.stoneBonus(z,trait)+(trait==='potion'?45:0);
 const current=read(s),a=s.items[sel],next=ready?read({...s,items:{...s.items,[sel]:{...a,stones:[...a.stones,id]}}}):current;
 return '<small>'+LosI18n.t(critical||trait==='potion'?'stone.ui.total':'stone.ui.bonus')+stoneMagnitude(trait,current)+(ready?' → '+stoneMagnitude(trait,next):'')+' · '+esc(stoneEffectLabel(trait))+LosI18n.t('stone.ui.cap')+stoneMagnitude(trait,cap+(trait==='potion'?45:0))+(ready&&Math.abs(next-current)<.00001?LosI18n.t('stone.ui.noBenefit'):ready&&next<current+raw-.00001?LosI18n.t('stone.ui.clamped'):'')+'</small>';
}
function stoneForge(sel){const g=G.gearFor(sel),a=s.items[sel],busy=!!s.fight||!!s.run,id=G.stoneId(stoneFamily,stoneQ),t=G.stoneTypes[id],q=G.stoneCraftQuote(s,id),other=G.stoneFamilies.filter(([f])=>f!==stoneFamily);if(stoneSource===stoneFamily)stoneSource=other[0][0];const from=G.stoneId(stoneSource,stoneQ);return '<h3>'+LosI18n.t('ui.fragment.58')+''+a.stones.length+'/'+G.socketCount(sel)+'</h3>'+(a.stones.length?'<div class="forge-stone-grid">'+a.stones.map((st,i)=>'<div>'+resourceArt(st,'mini')+'<small>'+esc(displayName('stoneFamily',G.stoneTypes[st].family))+' · '+esc(stoneEffect(st,g.rank))+'</small>'+btn('Извлечь','unsocket:'+sel+':'+i,busy||a.broken||s.gold<15)+'</div>').join('')+'</div>':'')+stoneQualityControl('stoneQuality')+stoneTiles(stoneQ,'stoneFamily')+'<div class="info-block stone-selected"><div class="info-slot">'+resourceArt(id,'tile')+'<div><b style="color:'+G.rarityColors[stoneQ]+'">'+esc(displayName('stoneFamily',t.family)+' · '+displayName('stoneQuality',stoneQ))+'</b><small>'+esc(stoneEffect(id,g.rank)) +LosI18n.t('stone.ui.requirements',{rank:t.minRank,level:t.minLv})+'</small></div>'+btn('Вставить','socket:'+sel+':'+id,!G.stoneCanSocket(s,sel,id))+'</div>'+stoneCapPreview(sel,id)+(q?'<div class="info-row"><span>'+LosI18n.t('ui.fragment.59')+''+esc(displayName('stoneQuality',stoneQ-1))+' · '+q.gold+' 🪙</span>'+btn('Создать','stoneCraft:'+id,s[q.from]<3||s.gold<q.gold)+'</div>':stoneQ?'<small>'+LosI18n.t('ui.fragment.60')+''+t.minLv+'</small>':'')+btn(LosI18n.t(stoneExchangeOpen?'stone.ui.closeExchange':'stone.ui.openExchange'),'stoneExchangeToggle',false,'full')+(stoneExchangeOpen?'<div class="stone-sources">'+other.map(([f,n])=>btn(esc(displayName('stoneFamily',f))+' '+s[G.stoneId(f,stoneQ)],'stoneSource:'+f,false,stoneSource===f?'selected':'')).join('')+'</div><small>2× '+esc(displayName('stoneFamily',G.stoneTypes[from].family))+' + '+40*(stoneQ+1)+''+LosI18n.t('ui.fragment.61')+'</small>'+btn('Обменять','stoneExchange:'+from+':'+id,busy||s.lv<t.minLv||s[from]<2||s.gold<40*(stoneQ+1),'full'):'')+'</div>';}

let forgeMode='upgrade',forgeDonorPage=0;
function forgeTabs(){return '<div class="forge-tabs">'+[['upgrade',LosI18n.t('forge.ui.tabUpgrade')],['stones',LosI18n.t('forge.ui.tabStone')],['reforge',LosI18n.t('forge.ui.tabReforge')],['transfer',LosI18n.t('forge.ui.tabTransfer')],['salvage',LosI18n.t('forge.ui.tabSalvage')]].map(([k,n])=>btn(n,'forgeMode:'+k,false,forgeMode===k?'selected':'')).join('')+'</div>';}
function forgeExtras(sel){const g=G.gearFor(sel),a=s.items[sel],busy=!!s.fight||!!s.run;const stat={atk:'АТК',def:'ЗАЩ',hp:'HP'};
if(forgeMode==='stones')return stoneForge(sel);
if(forgeMode==='reforge')return lootForge(sel);
if(forgeMode==='transfer'){const ids=s.owned.filter(k=>G.transferQuote(s,k,sel));const pages=Math.max(1,Math.ceil(ids.length/5));forgeDonorPage=Math.min(Math.max(0,forgeDonorPage),pages-1);return '<h3>'+uiLabel("Перенос заточки на этот предмет")+'</h3><small>'+LosI18n.t('ui.fragment.62')+''+g.rank+''+LosI18n.t('ui.fragment.63')+'</small>'+(ids.length?ids.slice(forgeDonorPage*5,forgeDonorPage*5+5).map(k=>{const q=G.transferQuote(s,k,sel);return '<div class="info-slot">'+gearArt(k)+'<div><b>'+esc(invName(k))+'</b><small>R'+gearDisplayRank(G.gearFor(k))+LosI18n.t('forge.ui.transfer',{rank:q.plus,gold:q.gold})+'</small></div>'+btn('Перенести','transfer:'+k+':'+sel,s.gold<q.gold)+'</div>';}).join('')+'<div class="row forge-pager">'+btn('‹','forgeDonor:prev',forgeDonorPage===0)+'<small>'+(forgeDonorPage+1)+' / '+pages+'</small>'+btn('›','forgeDonor:next',forgeDonorPage+1>=pages)+'</div>':'<p class="muted">'+uiLabel("Нет подходящего донора. Нужен запасной исправный предмет той же группы кузницы и слота с заточкой.")+'</p>');}
if(forgeMode==='salvage'){const q=G.salvageQuote(s,sel);return '<h3>'+uiLabel("Разбор экипировки")+'</h3><small>'+uiLabel("Только обычные запасные предметы без заточки, камней, улучшений, свойств и защиты. Вещь уничтожается, золото не начисляется.")+'</small>'+(q?'<div class="info-slot">'+resourceArt(q.mat,'mini')+'<div><b>'+esc(displayMaterial(q.mat))+' ×'+q.count+'</b><small>'+LosI18n.t('ui.fragment.64')+''+s[q.mat]+'</small></div></div>'+btn('Разобрать','salvage:'+sel,false,'full'):'<p class="muted">'+uiLabel("Этот предмет защищён от разбора или не подходит.")+'</p>');}
return '';}

function forgeStatAdvance(id,field){const a=s.items[id];if(a.broken||a[field]>=(field==='grade'?10:20))return '';const preview={...s,items:{...s.items,[id]:{...a,[field]:a[field]+1}}},rows=['atk','def','hp'].map((k,i)=>{const change=G.itemBonus(preview,id,k)-G.itemBonus(s,id,k);return change>0?infoSigned(change)+' '+[LosI18n.t('forge.ui.atk'),LosI18n.t('forge.ui.def'),'HP'][i]:'';}).filter(Boolean);if(!rows.length)return '';const title=field==='grade'?(LosI18n.language==='ru'?'Следующее улучшение':'Next grade'):(LosI18n.language==='ru'?'Если заточка удастся':'If sharpening succeeds');return '<small class="forge-next-stat">'+esc(title+': '+rows.join(' · '))+'</small>';}
function invForgeBase(sel){const busy=!!s.fight,g=G.gearFor(sel),a=s.items[sel],q=G.forgeQuote(s,sel),anc=G.forgeQuote(s,sel,true),enchantable=!!q,name=invName,desc=invDesc;return `<div class="inv-forge" id="forge"><div class="row forge-item-head"><div class="forge-profile"><div class="inv-detail-art inv-r${g.rank} inv-q${G.rarityOf(a,g)}">${gearArt(sel)}</div><div><h3>${name(sel)}</h3><small>R${gearDisplayRank(g)} · ${LosI18n.t('ui.fragment.11')}${g.lv} · ${desc(sel)}</small><small>${LosI18n.t('ui.fragment.66')}${g.rank}</small></div></div>${infoHelpButton(forgeMode==='upgrade'?'forge':forgeMode==='stones'?'stones':'forgeExtra')}</div><div class="forge-progress"><div><small>${LosI18n.t('ui.fragment.67')}${a.grade}/10</small>${bar(a.grade,10,'xp')}${forgeStatAdvance(sel,'grade')}</div><div><small>${LosI18n.t('ui.fragment.68')}${a.plus}/20</small>${bar(a.plus,20,'xp')}${enchantable?forgeStatAdvance(sel,'plus'):''}${enchantable&&g.lv>=20?`<small class="forge-next-stat">${LosI18n.language==='ru'?'Усиленная заточка на':'Extra gains at'} +5, +10, +15, +20</small>`:''}</div></div><div class="ui21-forge-stock" aria-label="${LosI18n.t('forge.ui.stock')}">${[['gold',uiLabel('Золото')],['cubes',LosI18n.t('forge.ui.atkCube')],['armorCubes',LosI18n.t('forge.ui.defCube')],['ancient',uiLabel('Древние кубы')],['powder',LosI18n.t('forge.ui.protect')],['restore',LosI18n.t('forge.ui.restore')]].map(([k,n])=>'<span>'+resourceArt(k,'mini')+' '+n+'<b>'+s[k]+'</b></span>').join('')}</div>${forgeTabs()}${forgeMode!=='upgrade'?forgeExtras(sel):a.broken?`<p class="danger">${uiLabel("Предмет повреждён, бонусы не действуют.")}</p>${btn(LosI18n.t('forge.ui.repair'),'repair:'+sel,busy||!s.restore,'full primary')}`:`<div class="stack forge-upgrade-actions">${btn(LosI18n.t('forge.ui.grade',{rank:Math.min(10,a.grade+1),gold:G.gradeCost(s,sel)}),'improve:'+sel,busy||a.grade>=10||s.gold<G.gradeCost(s,sel))}${enchantable?`<div class="ui21-forge-quote"><span><small>${uiLabel("Шанс заточки")}</small><b>${Math.round(q.chance*100)}%</b></span><span><small>${uiLabel("Стоимость")}</small><b>${q.cost} 🪙</b></span><span><small>${displayMaterial(q.mat)}</small><b>${s[q.mat]}${LosI18n.t('ui.fragment.65')}</b></span>${q.risk?'<small class="danger">'+uiLabel("Риск повреждения предмета")+'</small>':''}</div>${btn(LosI18n.t('forge.ui.enchant'),'enchant:'+sel+':normal',busy||a.plus>=20||!s[q.mat]||s.gold<q.cost,'primary')}${btn(LosI18n.t('forge.ui.protected'),'enchant:'+sel+':protect',busy||a.plus>=20||!s[q.mat]||!s.powder||s.gold<q.cost)}${btn(LosI18n.t('forge.ui.ancient',{chance:Math.round(anc.chance*100)}),'enchant:'+sel+':ancient',busy||a.plus>=20||!s.ancient||s.gold<anc.cost)}${btn(LosI18n.t('forge.ui.ancientProtected'),'enchant:'+sel+':both',busy||a.plus>=20||!s.ancient||!s.powder||s.gold<anc.cost)}`:''}</div>`}</div>`;}
const masteryTraitNames={accuracy:'Точность',evasion:'Уклонение',attackSpeed:'Скор. атаки',castSpeed:'Скор. колдовства'};const masteryTraitUnit=st=>'%';
function masteryItemView(k){const a=s.items[k],g=G.gearFor(k),names={atk:'АТК',def:'ЗАЩ',hp:'HP'},parts=['atk','def','hp'],legacy=G.affixes[a.affix],rows=[];for(const st of parts){const total=G.itemBonus(s,k,st),base=a.broken?0:g[st]||0,q=a.broken?0:G.rarityBonus(a,g,st),aff=a.broken?0:legacy[st]||0,stones=a.broken?0:a.stones.reduce((n,id)=>n+(G.stoneTypes[id]?.stat===st?G.stoneValue(id,g.rank):0),0),forge=total-base-q-aff-stones,extra=G.masteryItem(a,g,st);if(total||extra){rows.push('<div class="mastery-break-row"><b>'+uiLabel(names[st])+' '+infoNum(total)+'</b><small>'+[[LosI18n.t('inventory.ui.baseBreakdown'),base],[uiLabel('Качество'),q],[LosI18n.t('inventory.ui.property'),aff],[uiLabel('Кузница'),forge],[LosI18n.t('forge.ui.tabStone'),stones],[LosI18n.t('inventory.ui.extra'),extra]].filter(([,n])=>Math.abs(n)>1e-8).map(([n,v])=>esc(n+' '+infoSigned(v))).join(' · ')+'</small></div>');}}return '<details class="mastery-details" data-mastery-item="'+esc(k)+'"><summary>'+uiLabel("Подробный расчёт")+'</summary>'+rows.join('')+'<small>'+(LosI18n.language==='ru'?'Бонусы к критам и скорости складываются без предела экипировки. Боевые пределы остаются. Для ряда других свойств действует убывающий бонус.':'Critical and speed bonuses stack without a gear-only limit. Combat limits still apply. Some other stats have diminishing returns.')+'</small></details>';}
function masteryHeroView(){return professionMasterySources()+'<div class="info-block"><h3>'+uiLabel("Дополнительные свойства экипировки")+'</h3>'+['atk','def','hp'].map(st=>{const x=G.masterySources(s,st);return infoRow(infoStatNames[st],infoSigned(x.applied)+' / '+infoNum(x.cap))+(x.raw>x.cap?'<small>'+LosI18n.t('ui.fragment.69')+''+infoNum(x.raw)+'</small>':'');}).join('')+'<small>'+uiLabel("Показан вклад до расовых и классовых множителей и общего округления.")+'</small></div><div class="info-block"><h3>'+uiLabel("Боевые параметры")+'</h3>'+Object.keys(masteryTraitNames).map(st=>{const x=G.masterySources(s,st),unit=masteryTraitUnit(st);return infoRow('Бонус · '+masteryTraitNames[st],infoSigned(x.applied)+unit+' / '+infoNum(x.cap)+unit)+(x.raw>x.cap?'<small>'+LosI18n.t('ui.fragment.69')+''+infoNum(x.raw)+unit+'</small>':'');}).join('')+'<small>'+uiLabel("Точность не повышает попадание выше 100%. Скорости не влияют на питомца и откат навыков.")+'</small></div>';}

function itemPropertyRow(label,meta,value,broken){
 const example=value.includes('→');
 return '<div class="item-property-row'+(example?' item-property-example':'')+'"><span>'+esc(label)+'<small>'+esc(meta)+'</small></span><b class="'+(broken?'':'inv-up')+'">'+esc(value)+'</b></div>';
}
function itemPropertyRows(k){
 const a=s.items[k],g=G.gearFor(k),core=lootProfile(g),lines=lootLines(a,g,a.lines||[]);
 const aw=(a.awaken?.lines||[]).map((l,i)=>'<small>'+esc(awText(l))+(i>=G.awCapacity(a.plus)?LosI18n.t('forge.ui.inactive'):'')+'</small>').join('');return (core||lines?'<section class="item-stat-section"><h3>'+uiLabel("Свойства")+'</h3>'+core+lines+'</section>':'')+(!a.lines&&(Object.keys(a.mastery||{}).length||a.affix!=='plain')?itemPropertyRowsBase(k):'')+(aw?'<details class="mastery-details"><summary>'+LosI18n.t('ui.fragment.70')+''+a.awaken.lines.length+'</summary>'+aw+'</details>':'');
}
function itemPropertyRowsBase(k){const a=s.items[k],g=G.gearFor(k),rows=[],labels={atk:'Атака',def:'Защита',hp:LosI18n.t('battle.ui.health'),...masteryTraitNames};for(const st of Object.keys(labels)){const aff=['atk','def','hp'].includes(st)?(G.affixes[a.affix]?.[st]||0):0,extra=G.masteryItem(a,g,st),q=['atk','def','hp'].includes(st)?G.rarityBonus(a,g,st):0;if(aff)rows.push([labels[st],aff,'Свойство',st]);if(extra)rows.push([labels[st],extra,'Доп. свойство',st]);if(q)rows.push([labels[st],q,'Редкость',st]);}for(const stone of a.stones){const st=G.stoneTypes[stone]?.stat;if(st)rows.push([displayMaterial(stone),G.stoneValue(stone,g.rank),'Камень',st]);}return '<section class="item-stat-section"><h3>'+uiLabel("Дополнительные свойства")+'</h3>'+(rows.length?'<div class="item-property-grid">'+rows.map(([name,v,source,st])=>itemPropertyRow(uiLabel(name),LosI18n.t('inventory.ui.'+({Свойство:'property','Доп. свойство':'extra',Редкость:'rarity',Камень:'socket'})[source]),Object.hasOwn(masteryTraitNames,st)||source==='Камень'&&stonePercent(st)?percentBonus(v):infoSigned(v),a.broken)).join('')+'</div>':'<small>'+uiLabel("Нет дополнительных свойств")+'</small>')+(a.broken&&rows.length?'<small>'+uiLabel("Предмет повреждён: бонусы отключены.")+'</small>':'')+'</section>';}
function itemHeroComparison(k){return itemHeroComparisonBase(k)+fateCompare(k);}
function itemHeroComparisonBase(k){const preview=G.equipPreview(s,k),worn=G.equipped(s).includes(k);if(worn)return '<section class="item-stat-section"><h3>'+uiLabel("Влияние на героя")+'</h3><small>'+uiLabel("Этот предмет уже надет.")+'</small></section>';if(!preview)return '<section class="item-stat-section"><h3>'+uiLabel("Влияние на героя")+'</h3><small>'+uiLabel("Сравнение полного эффекта недоступно: предмет повреждён или не подходит по уровню.")+'</small></section>';const values=x=>{const z=G.stats(x),v=infoValues(x);return {...v,leech:G.growthLifeRates(x).percent,regen:G.growthRegenRates(x).mp,heal:G.growthHealBonus(x),petPct:100*(G.petPower(x)-1),accuracy:z.accuracy,evasion:z.evasion,attackSpeed:z.attackSpeed,castSpeed:z.castSpeed,crit:z.crit*100,critMult:z.critMult*100};},before=values(s),after=values(preview),names={petPct:LosI18n.t('inventory.ui.petPower'),leech:'Вампиризм',regen:LosI18n.t('inventory.ui.manaRegen'),heal:LosI18n.t('inventory.ui.skillHealing'),...infoStatNames,hp:LosI18n.t('battle.ui.health'),mp:LosI18n.t('battle.ui.mana'),...masteryTraitNames,crit:LosI18n.t('inventory.ui.criticalChance'),critMult:LosI18n.t('inventory.ui.criticalPower')},rows=Object.keys(before).filter(st=>Math.abs(after[st]-before[st])>1e-8),percent=st=>Object.hasOwn(masteryTraitNames,st)||['petPct','leech','heal','crit','critMult'].includes(st);return '<section class="item-stat-section"><h3>'+uiLabel("Если надеть · итог героя")+'</h3>'+(rows.length?'<div class="item-hero-grid">'+rows.map(st=>{const d=after[st]-before[st],u=percent(st)?'%':st==='regen'?(LosI18n.language==='ru'?' MP/с':' MP/s'):'';return '<div class="item-hero-row"><span>'+esc(uiLabel(names[st]))+'<small>'+esc(infoNum(before[st])+u+' → '+infoNum(after[st])+u)+'</small></span><b class="'+(d>0?'inv-up':'inv-down')+'">'+esc(percent(st)?(d>0?'▲':'▼'):(d>0?'▲ ':'▼ ')+infoSigned(d)+(st==='regen'?u:''))+'</b></div>';}).join('')+'</div>':'<small>'+uiLabel("Характеристики героя не изменятся.")+'</small>')+'<small>'+uiLabel("Итог с лимитами. Условные эффекты показаны отдельно.")+'</small></section>';}
const DEV_ART={"shadow:bolt":"SA03-35","shadow:drain":"SA03-41","shadow:curse":"SA03-16","shadow:ward":"SA03-15","shadow:stun":"SA03-40","dawn:bolt":"SA03-36","dawn:drain":"SA03-33","dawn:curse":"SA03-09","dawn:ward":"SA03-11","dawn:stun":"SA03-47","wild:bolt":"SA03-22","wild:drain":"SA03-17","wild:curse":"SA03-08","wild:ward":"SA03-25","wild:stun":"SA03-18","innate:shadow":"SA03-10","innate:dawn":"SA03-29","innate:wild":"SA03-31","race_shadow_0":"SA02-20","race_shadow_1":"SA03-34","race_shadow_2":"SA02-41","race_shadow_3":"SA03-43","race_dawn_0":"SA03-48","race_dawn_1":"SA02-09","race_dawn_2":"SA02-11","race_dawn_3":"SA02-33","race_wild_0":"SA03-14","race_wild_1":"SA02-17","race_wild_2":"SA03-07","race_wild_3":"SA02-22","path_mage_0":"SA03-38","path_mage_1":"SA03-20","path_mage_2":"SA03-19","path_warrior_0":"SA03-13","path_warrior_1":"SA03-24","path_warrior_2":"SA03-12","path_summoner_0":"SA02-14","path_summoner_1":"SA02-31","path_summoner_2":"SA03-32","spec_chaos_0":"SA03-50","spec_oracle_0":"SA02-38","spec_pyro_0":"SA03-03","spec_frostseer_0":"SA03-02","spec_bloodsage_0":"SA03-45","spec_guardian_0":"SA03-39","spec_ravager_0":"SA03-42","spec_assassin_0":"SA02-43","spec_templar_0":"SA02-48","spec_ranger_0":"SA03-37","spec_beast_0":"SA03-21","spec_spirit_0":"SA02-29","spec_dragonmaster_0":"SA03-30","spec_wardenpet_0":"SA02-24","spec_soulbinder_0":"SA02-35"};const DEV_ART_ENABLED=true;

let awOpenId=null,awLocks=new Set(),awPickIndex=-1;
const awLabel=stat=>LosI18n.t('forge.aw.'+stat);
const awNum=n=>LosI18n.formatNumber(Number(n));
const awText=x=>x?awLabel(x.stat)+' +'+( ['hpRegen','mpRegen','lifesteal'].includes(x.stat)?LosI18n.formatNumber(x.value/100)+'%'+(x.stat==='lifesteal'?'':LosI18n.t('forge.ui.rate')):x.value+(['accuracy','evasion','resist'].includes(x.stat)?'':'%')):LosI18n.t('forge.ui.noLine');
function awLine(x,i,n,pending){const active=i<n;return '<div class="aw-line'+(active?'':' aw-off')+'"><div><b>'+esc(x?awText(x):active?LosI18n.t('forge.ui.openLine'):LosI18n.t('forge.ui.lineReq',{rank:[10,15,20][i]}))+'</b><small>'+esc(x?LosI18n.t('forge.awQuality.'+x.quality)+(active?'':LosI18n.t('forge.ui.inactive')):'')+'</small>'+(pending?'<small class="aw-new">'+LosI18n.t('ui.fragment.71')+''+esc(awText(pending))+'</small>':'')+'</div>'+(!pending&&x&&active?btn(awLocks.has(i)?'🔒':'🔓','awLock:'+i,!!s.fight||!!s.run,awLocks.has(i)?'aw-lock selected':'aw-lock'):'')+'</div>';}
function awView(id){const a=s.items[id],g=G.gearFor(id),n=G.awCapacity(a.plus),lines=a.awaken?.lines||[],pending=a.awaken?.pending,locks=[...awLocks].filter(i=>i<lines.length),q=G.awQuote(s,id,lines.length<n?'unlock':'reroll',lines.length<n?[]:locks,'M');
 let h='<section class="aw-panel" data-aw-panel><div class="row"><h3>'+uiLabel("Пробуждение")+'</h3>'+btn('Назад','awBack')+'</div><div class="aw-head">'+gearArt(id)+'<div><b>'+esc(invName(id))+'</b><small>'+LosI18n.t('ui.fragment.68')+''+a.plus+' · '+Math.min(n,lines.length)+'/'+n+''+LosI18n.t('ui.fragment.73')+'</small><small>'+LosI18n.t('ui.fragment.72')+''+awNum(s.gold)+'</small></div></div>';
 for(let i=0;i<3;i++)h+=awLine(lines[i],i,n,pending?.lines[i]);
 if(pending)return h+'<small>'+LosI18n.t('ui.fragment.74')+''+awNum(pending.cost)+''+LosI18n.t('ui.fragment.75')+'</small><div class="aw-actions">'+btn('Оставить прежнее','awDecide:no',!!s.fight||!!s.run)+btn('Принять','awDecide:yes',!!s.fight||!!s.run,'primary')+'</div></section>';
 if(n===0)return h+'<small>'+uiLabel("Пробуждение открывается с заточки +10.")+'</small></section>';
 if(a.broken)return h+'<small>'+uiLabel("Восстанови предмет.")+'</small></section>';
 h+='<small>'+LosI18n.t('ui.fragment.76')+''+locks.length+' · '+(q?LosI18n.t('forge.ui.cost',{gold:awNum(q.cost)}):LosI18n.t('forge.ui.noRoll'))+'</small>'+btn((lines.length<n?LosI18n.t('forge.ui.unlock'):LosI18n.t('forge.ui.reroll'))+(q?' · '+awNum(q.cost):''),'awPay:'+String(q?.cost??0),!q?.can,'full primary');
 if(lines.length===n){h+='<details class="aw-directed" data-ui-detail="awakening-'+esc(id)+'"><summary>'+uiLabel("Выбрать нужное свойство")+'</summary><small>'+uiLabel("Высокое качество, минимальное значение диапазона.")+'</small><div class="aw-actions">'+lines.map((x,i)=>btn(LosI18n.t('forge.ui.line',{n:i+1}),'awPick:'+i,false,awPickIndex===i?'selected':'')).join('')+'</div>';
 if(awPickIndex>=0&&awPickIndex<n)h+=G.awPools[g.slot].map(k=>{const d=G.awDirectedQuote(s,id,awPickIndex,k);return d?btn(esc(awLabel(k))+' · '+awNum(d.cost),'awDirect:'+awPickIndex+':'+k+':'+d.cost,!d.can,'full'):'';}).join('');h+='</details>';}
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
const growthLabels={"attackSpeed":"Скорость атаки","castSpeed":"Скорость колдовства","hpRegen":"HP от максимума в секунду","mpRegen":"MP от максимума в секунду","linkedRegen":"HP от максимума в секунду с питомцем","lifesteal":"Возврат здоровья за прямые попадания героя","ordinaryGuard":"Защита от обычных ударов","healPower":"Сила собственного лечения","petPower":"Сила питомца","magicPen":"Игнорирование сопротивления","directPower":"Сила прямых атак героя"};
function fateEffectName(key){return LosI18n.t('fate.procName.'+key);}
function fateEffectDescription(a,secondary=false){
 const rule=G.FateCombat.describe(a,secondary);
 const values=Object.fromEntries(Object.entries(rule).map(([k,v])=>[k,typeof v==='number'?infoNum(v):v]));
 const trigger=LosI18n.t('fate.trigger.'+rule.event+'.'+rule.condition);
 const key=rule.kind==='spark'&&rule.chancePct<100?'sparkChance':rule.kind;
 const result=LosI18n.t('fate.result.'+key,values);
 const pace=rule.cooldown?LosI18n.t('fate.ui.cooldown',values):LosI18n.t('fate.ui.onceFight');
 return trigger+': '+result+' '+pace;
}
function fateEffectLabel(g){return fateEffectName(g.fate.effect)+': '+fateEffectDescription(g.fate);}
function fateItemPanel(k){
 const g=G.gearFor(k),a=s.items[k];if(!g?.fate||!a)return '';
 const f=g.fate;
 return '<section class="item-stat-section fate-item-panel"><h3>'+art('star','#e5c486')+' '+esc(LosI18n.t('ui.label.380')+' · '+fateEffectName(f.effect))+'</h3><b class="fate-effect-desc">'+esc(fateEffectDescription(f))+'</b><small>'+esc(LosI18n.t('fate.ui.itemBudget'))+'</small><small>'+esc(petLevelText(g.lv)+'. '+LosI18n.t('fate.ui.drop'))+'</small><small>'+esc(a.broken?LosI18n.t('inventory.ui.effectBroken'):s.lv<g.lv?LosI18n.t('inventory.ui.effectLevel'):LosI18n.t('fate.ui.equippedPve'))+'</small></section>';
}
function fateCompare(k){
 const g=G.gearFor(k);if(!g||G.equipped(s).includes(k))return '';
 const current=G.gearFor(invEquipped(g.slot));if(!g.fate&&!current?.fate)return '';
 const label=x=>x?.fate?esc(fateEffectLabel(x)):LosI18n.t('inventory.ui.noUniqueEffect');
 return '<section class="item-stat-section fate-item-panel"><h3>'+esc(LosI18n.t('fate.ui.compare'))+'</h3><small>'+LosI18n.t('ui.fragment.78')+''+label(current)+'</small><small>'+LosI18n.t('ui.fragment.79')+''+label(g)+'</small><small>'+esc(LosI18n.t('fate.ui.pveOnly'))+'</small></section>';
}

let lootForgeState=null;
function lootState(id){
 if(lootForgeState?.id!==id)lootForgeState={id,mode:'roll',index:null,family:'any',exactKey:''};
 return lootForgeState;
}
function lootProfile(g){
 if(!g.profile)return '';
 const L=G.Loot32;
 return '<small>'+esc(displayName('lootStat',g.profile))+' '+esc(percentBonus(L.signature(g)))+' · '+LosI18n.t('gear.ui.signature')+'</small>';
}
const lootFocusLabel=()=>LosI18n.language==='ru'?'Главное свойство':'Primary affix';
function lootText(a,g,l,i){
 return (i===0?lootFocusLabel()+': ':'')+displayName('lootStat',l.key)+' '+percentBonus(G.Loot32.value(a,g,l,i));
}
function lootLines(a,g,lines){
 if(!lines.length)return '';
 const L=G.Loot32;
 return '<div class="item-property-grid">'+lines.map((l,i)=>{
  const d=L.stats[l.key],n=L.value(a,g,l,i),min=L.value(a,g,{...l,roll:d.minRoll},i),max=L.value(a,g,{...l,roll:d.maxRoll},i),range=(LosI18n.language==='ru'?'Диапазон':'Range')+' '+infoNum(min)+'–'+infoNum(max)+'%';
  return itemPropertyRow(displayName('lootStat',l.key),(i===0?lootFocusLabel()+' · ':'')+range,percentBonus(n),a.broken);
 }).join('')+'</div>';
}
function lootForge(id){
 const a=s.items[id],g=G.gearFor(id),q=G.rarityOf(a,g),L=G.Loot32,state=lootState(id),lines=a.lines||[];
 const button=(label,action,off=false,on=false)=>btn(label,'lootForge:'+action,off,on?'selected':'');
 if(a.proposal)return '<h3>'+uiLabel("Предложение кузнеца")+'</h3>'+lootLines(a,g,a.proposal)+'<small>'+uiLabel("Цена уже уплачена. Отказ сохранит старые свойства.")+'</small><div class="inv-actions">'+button('Принять','take')+button(LosI18n.t('forge.ui.keep'),'keep')+'</div><h3>'+uiLabel("Сейчас")+'</h3>'+(a.lines?lootLines(a,g,lines):itemPropertyRowsBase(id));
 if(a.awaken?.pending)return '<small>'+uiLabel("Сначала заверши пробуждение в кузнице.")+'</small>';if(!q||G.gearModel(id)==='twig')return '<small>'+uiLabel("У предмета нет случайных свойств. Заточка и улучшение доступны отдельно.")+'</small>';
 if(!a.lines)return '<small>'+esc(LosI18n.t('forge.ui.singleLegacy'))+'</small>'+itemPropertyRowsBase(id);
 const {mode,family,exactKey}=state,fixed=a.replaceLine,restricted=mode!=='roll'&&fixed!==undefined,index=restricted?fixed:state.index,exact=mode==='exact';
 const selected=Number.isInteger(index)&&!!lines[index];
 const oneRule='<small class="forge-one-rule">'+esc(mode==='roll'?LosI18n.t('forge.ui.freeValues'):fixed===undefined?LosI18n.t('forge.ui.singleChoose'):LosI18n.t('forge.ui.singleFixed',{property:displayName('lootStat',lines[fixed].key)}))+'</small>';
 const exactKeys=exact?L.exactKeys(s,id,index):[];
 const marks=s.rifts?.legendMarks??0;
 const price=!selected?null:exact?L.exactQuote(s,id,index,exactKey):L.quote(s,id,mode,index,[],family);
 const modeTabs=[['roll',LosI18n.t('forge.ui.value')],['swap',LosI18n.t('forge.ui.swap')]];
 const exactFields=exact?'<small>'+esc(LosI18n.t('forge.legend.note',{level:L.exactLevel}))+'</small>'+
  '<label><small>'+esc(LosI18n.t('forge.legend.property'))+'</small><select class="full" data-loot-exact aria-label="'+
  esc(LosI18n.t('forge.legend.property'))+'"><option value="">'+esc(LosI18n.t('forge.legend.placeholder'))+'</option>'+
  exactKeys.map(key=>'<option value="'+esc(key)+'"'+(exactKey===key?' selected':'')+'>'+esc(displayName('lootStat',key))+'</option>').join('')+
  '</select></label><small>'+esc(LosI18n.t('forge.legend.balance',{owned:marks,cost:L.exactMarks}))+'</small>':'';
 const controls=lines.map((l,i)=>button((i===index?'✓ ':'')+esc(lootText(a,g,l,i)),'line:'+i,restricted&&i!==fixed,i===index)).join('');
 return '<h3>'+LosI18n.t('ui.fragment.80')+''+q+''+LosI18n.t('ui.fragment.47')+'</h3>'+oneRule+
 '<div class="info-list">'+controls+'</div>'+
 '<div class="forge-tabs">'+modeTabs.map(([m,t])=>button(t,'mode:'+m,false,mode===m)).join('')+'</div>'+
 (lines.some((_,i)=>L.exactKeys(s,id,i).length)?button(LosI18n.t('forge.legend.mode'),'mode:exact',false,exact):'')+
 (!selected?'':exact?exactFields:mode==='roll'?'':'<h3>'+uiLabel("Направление")+'</h3><div class="inv-actions">'+['any',...Object.keys(L.families)].map(k=>button(LosI18n.t('forge.ui.'+k),'family:'+k,false,family===k)).join('')+'</div><small>'+uiLabel("72% попыток направлены в выбранную группу, пока есть подходящие свойства.")+'</small>')+
 '<small>'+uiLabel("Оплата за попытку. Результат можно отклонить. Камни, заточка, пробуждение и особые эффекты сохраняются.")+'</small>'+
 (price?button(LosI18n.t(exact?'forge.legend.offer':'forge.ui.offer',{gold:price.gold,material:displayMaterial(price.mat),count:price.count,marks:price.marks}),'offer',s.gold<price.gold||s[price.mat]<price.count||exact&&marks<price.marks):!selected||exact?'':'<small>'+esc(LosI18n.t('forge.ui.singleUnavailable'))+'</small>');
}
function lootAct([op,arg]){
 const id=invSelected;
 if(!id||!s.items[id]||!invForge||forgeMode!=='reforge'||s.fight||s.run)return;
 const t=lootState(id),L=G.Loot32,item=s.items[id],fixed=item.replaceLine,restricted=t.mode!=='roll'&&fixed!==undefined,index=restricted?fixed:t.index;
 if(op==='mode'){
  if(!['roll','swap','exact'].includes(arg)||!item.lines?.length||arg==='exact'&&!item.lines.some((_,i)=>L.exactKeys(s,id,i).length))return;
  Object.assign(t,{mode:arg,family:'any',exactKey:''});
 }
 if(op==='exactKey'&&t.mode==='exact')t.exactKey=L.exactKeys(s,id,index).includes(arg)?arg:'';
 if(op==='family')t.family=arg;
 if(op==='line'){
  const i=Number(arg);
  if(!Number.isInteger(i)||!item.lines?.[i]||restricted&&i!==fixed)return;
  t.index=i;t.exactKey='';
 }
 if(op==='offer'){
  if(!item.lines?.[index])return;
  if(t.mode==='exact'){
   const cost=L.exactQuote(s,id,index,t.exactKey);
   if(cost)showSafeConfirm({kind:'riftExact',profile:s,trigger:'lootForge:offer',id,item,index,key:t.exactKey,cost});
   return;
  }
  const cost=L.quote(s,id,t.mode,index,[],t.family);
  if(cost)showSafeConfirm({kind:'lootLine',profile:s,trigger:'lootForge:offer',id,item,index,mode:t.mode,family:t.family,cost});
  return;
 }
 if(op==='take'||op==='keep'){marketAtomic(()=>L.decide(s,id,op==='take'),op==='take'?LosI18n.t('forge.ui.applied'):LosI18n.t('forge.ui.unchanged'));lootForgeState=null;}
 render();
}

document.addEventListener('change',event=>{
 if(event.target.matches?.('select[data-loot-exact]'))act('lootForge:exactKey:'+event.target.value);
});


// Filters are local to the current bag and never stored in the save.
let invQuality='all',invLine='all';
function bagMatches(k){
 const a=s.items[k];
 return (invQuality==='all'||G.rarityOf(a,G.gearFor(k))===Number(invQuality))&&
  (invLine==='all'||a.lines?.some(l=>l.key===invLine));
}
function bagFilters(){
 const keys=[...new Set(s.owned.flatMap(k=>(s.items[k].lines||[]).map(l=>l.key)))];
 if(invLine!=='all'&&!keys.includes(invLine))keys.push(invLine);
 const choices=(key,label,value,rows)=>'<label><select data-bag="'+key+'" aria-label="'+esc(label)+'"><option value="all">'+esc(label)+'</option>'+rows.map(([id,text])=>'<option value="'+esc(String(id))+'" '+(String(id)===value?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select></label>';
 return '<div class="inv-selects bag-qualities">'+choices('quality',pmText('Все редкости','All rarities'),invQuality,G.rarityNames.map((_,i)=>[i,displayName('rarity',i)]))+choices('line',pmText('Все свойства','All modifiers'),invLine,keys.map(k=>[k,displayName('lootStat',k)]))+'</div>';
}
document.addEventListener('change',ev=>{
 const el=ev.target;
 if(!s||tab!=='inventory'||!el.matches('select[data-bag]'))return;
 if(el.dataset.bag==='quality')invQuality=el.value;else invLine=el.value;
 gearPage=0;invMarked.clear();render();
});

// Device-local references only. Revalidate every item and buy ranks through
// the normal training path on a disposable copy before touching the hero.
function loadoutKey(slot){
 return 'summoners-loadout-037:'+JSON.stringify([s.name,s.race,s.path,s.spec,slot]);
}
function readKit(slot){
 try{return JSON.parse(localStorage.getItem(loadoutKey(slot)))}catch{return null}
}
function kitIdle(){
 return storeOk&&!s.fight&&!s.run&&!s.auto&&!s.offlineTarget&&!s.pendingLoot&&!invBulk&&!safeConfirmState;
}
function previewKit(kit){
 if(!kitIdle()||!kit||!Array.isArray(kit.gear)||!kit.gear.length||kit.gear.length>Object.keys(G.slots).length)return null;
 const T=G.Talent,target=T.valid(s,kit.talents);
 if(!target||!kit.talents)return null;
 const copy=structuredClone(s),slots=new Set();
 for(const k of kit.gear){
  if(typeof k!=='string'||!copy.owned.includes(k)||!copy.items[k])return null;
  const item=copy.items[k],slot=G.gearFor(k)?.slot;
  if(!slot||slots.has(slot)||item.proposal||item.awaken?.pending||!G.equip(copy,k))return null;
  slots.add(slot);
 }
 if(T.spent(copy)&&!T.reset(copy))return null;
 for(const d of T.bySpec[s.spec]||[]){
  for(let i=0;i<(target[d.id]||0);i++)if(!T.train(copy,d.id))return null;
 }
 copy.hp=Math.min(s.hp,G.maxHp(copy));copy.mp=Math.min(s.mp,G.maxMp(copy));
 return copy;
}
function loadoutView(){
 if(!s.spec)return '';
 const off=!kitIdle();
 const body=[1,2,3].map(i=>{
  const kit=readKit(i),name=pmText('Набор ','Set ')+i;
  const description=kit&&Array.isArray(kit.gear)?kit.gear.length+pmText(' вещей',' items'):pmText('Пусто','Empty');
  return '<div class="kit-row"><span>'+name+'<small>'+description+'</small></span>'+btn(pmText('Записать','Store'),'kitSave:'+i,off)+btn(pmText('Применить','Apply'),'kitUse:'+i,off||!kit)+'</div>';
 }).join('');
 return eraFold('kits',pmText('Наборы экипировки и талантов','Equipment and talent sets'),'<small>'+pmText('На этом устройстве. Пустые слоты не меняются. Записанные вещи можно продать, ставь ★ для защиты.','On this device. Empty slots stay unchanged. Mark items ★ to protect them from sale.')+'</small>'+body);
}
function kitAction(action,slot){
 if(!kitIdle()||!s.spec||!['1','2','3'].includes(slot))return;
 const kit=readKit(slot);
 if(action==='kitSave'){
  if(kit&&!confirm(pmText('Перезаписать набор ','Replace set ')+slot+'?'))return;
  try{localStorage.setItem(loadoutKey(slot),JSON.stringify({gear:G.equipped(s).filter(Boolean),talents:s.legendTalents||{}}))}
  catch{alert(pmText('Нет места для набора.','Cannot store this set.'))}
 }else{
  const next=previewKit(kit);
  if(!next){alert(pmText('Проверь вещи, уровень, JP и незавершённые улучшения.','Check items, level, JP and pending upgrades.'));return;}
  if(!confirm(pmText('Применить набор ','Apply set ')+slot+'?\nJP '+s.jp+' → '+next.jp+'\n'+pmText('Атака ','Attack ')+G.attack(s)+' → '+G.attack(next)+'\nHP '+G.maxHp(s)+' → '+G.maxHp(next)))return;
  const previous=s;
  s=next;
  if(!save()){s=previous;alert(pmText('Набор не применён.','The set could not be applied.'))}
  else invReset();
 }
 render();
}
