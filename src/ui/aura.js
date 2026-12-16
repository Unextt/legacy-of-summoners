// V0.33 — collection UI and independent baked raster animation layer.
const auraReveals=new WeakMap(),auraPreviews=new WeakMap();
function auraIcon(id,cls=''){if(!Object.hasOwn(G.Aura.catalog,id))return '';return '<img class="aura-icon '+cls+'" src="assets/auras/'+id+'-icon.png" alt="" decoding="async" loading="lazy" draggable="false">';}
// Visual intensity is independent of the economic bonus and combat stats.
const auraTierStrength=Object.freeze([.63,.70,.78,.88,.95,1]);
function auraStrength(m){return m.source==='arena'?(.50+(m.rank-1)*.50/9):auraTierStrength[m.tier];}
function auraLayer(id){if(!Object.hasOwn(G.Aura.catalog,id))return '';const m=G.Aura.catalog[id];return '<span class="elemental-aura" data-elemental-aura="'+id+'" data-elemental-tier="'+m.tier+'" style="--elemental-sheet:url(assets/auras/'+id+'.png);--elemental-strength:'+auraStrength(m).toFixed(4)+'" aria-hidden="true"></span>';}
function auraPreview(m){if(!m)return '';return '<div class="aura-preview" aria-label="Предпросмотр: '+esc(displayName('aura',m.id))+'"><div class="aura-preview-portrait aura-render">'+auraLayer(m.id)+'<img src="'+sceneHeroPath()+'" alt="" decoding="async" draggable="false"></div><b>'+esc(displayName('aura',m.id))+'</b><small>'+G.Aura.rarity[m.tier]+'</small></div>';}

function uniqueMark(){return '<span class="unique-emblem" aria-hidden="true">✥</span>';}
function auraInventoryTile(){
 const a=s.aura,m=G.Aura.catalog[a.worn],label=m?displayName('aura',m.id):'Аура не выбрана';
 return '<button type="button" class="echo-gear-icon" data-act="infoOpen:aura/field" data-tier="'+(m?.tier??0)+'" aria-label="'+esc('Ауры · '+label+' · сундуков '+a.chests)+'" title="'+esc(label)+'"><span class="aura-entry-label">'+auraIcon(m?.id||'light','aura-tile-art')+'<small>'+LosI18n.t('ui.fragment.0')+''+(m?' ✓':'')+'</small></span>'+(a.chests?'<span class="echo-icon-count">'+a.chests+'</span>':'')+'</button>';
}
function auraView(mode='field'){
 const A=G.Aura,a=s.aura,busy=!!(s.fight||s.run),arena=mode==='arena',list=Object.values(A.catalog).filter(m=>m.source===(arena?'arena':'chest')),slot=arena?'arenaWorn':'worn',current=A.catalog[a[slot]];
 const tabs='<div class="aura-tabs" role="group" aria-label="Коллекция аур">'+[['field','Стихии'],['arena','Арена'],['chests','Сундук · '+a.chests]].map(([k,n])=>btn(n,'auraMode:'+k,false,k===mode?'selected':'')).join('')+'</div>';
 if(mode==='chests'){
  const last=auraReveals.get(s),m=last&&A.catalog[last.id];
  return tabs+'<section class="echo-detail"><h3>'+esc(displayName('auraChest','elemental'))+' · '+a.chests+'</h3><small>'+LosI18n.t('ui.fragment.1')+''+a.dust+''+LosI18n.t('ui.fragment.2')+'</small>'+btn('Открыть сундук','auraOpen',busy||!a.chests,'full primary')+btn('Обменять '+A.chest.dustCost+' пыли на сундук','auraExchange',busy||a.dust<A.chest.dustCost,'full')+(m?'<div role="status" class="aura-row" style="border-color:'+G.rarityColors[m.tier]+'"><div><b>'+esc(displayName('aura',m.id))+'</b><small>'+A.rarity[m.tier]+(last.duplicate?' · дубликат, +'+last.dust+' пыли':' · новая аура')+'</small></div></div>'+auraPreview(m):'')+'<details><summary>'+uiLabel("Шансы и гарантия")+'</summary>'+A.chest.weights.map((n,i)=>infoRow(A.rarity[i],infoNum(n)+'%')).join('')+'<small>'+LosI18n.t('ui.fragment.3')+''+A.chest.pity+'-му открытию. Серия '+a.pity+'/'+A.chest.pity+'.</small></details></section><small>'+uiLabel("Сундук выпадает за победы над подходящими по уровню врагами, элитой, боссами, в подземельях, редких событиях и разломах.")+'</small>';
 }
 const name=current?esc(displayName('aura',current.id)):'Не выбрана',chosen=auraPreviews.get(s),preview=list.find(m=>m.id===chosen)||current||list[0];
 return tabs+'<section class="echo-detail"><b>'+LosI18n.t('ui.fragment.4')+''+name+'</b><small>'+(arena?'Награды за ранги. Не влияют на силу и добычу.':'Одна активная аура: бонус EXP или золота, без боевых характеристик.')+'</small>'+btn('Снять ауру','auraEquip:off',busy||!current,'full')+'</section>'+auraPreview(preview)+'<small>'+LosI18n.t('ui.fragment.5')+''+list.filter(m=>a.owned.includes(m.id)).length+'/'+list.length+'</small><div class="aura-list">'+list.map(m=>{
  const owned=a.owned.includes(m.id),active=a[slot]===m.id,rank=arena?G.WorldArena.tiers[m.rank-1]:null;
  return '<div class="aura-row" data-owned="'+owned+'" data-active="'+active+'" style="border-color:'+G.rarityColors[m.tier]+'"><button type="button" class="aura-preview-button" data-act="auraPreview:'+m.id+'" aria-label="Посмотреть '+esc(displayName('aura',m.id))+'">'+auraIcon(m.id)+'</button><div><b>'+esc(displayName('aura',m.id))+'</b><small>'+A.rarity[m.tier]+' · '+(arena?esc(rank.name)+' · '+rank.min+' оч.':'+'+m.pct+'% '+(m.stat==='xp'?'EXP':'золота'))+'</small></div>'+btn(active?'Выбрана':owned?'Выбрать':'Закрыта','auraEquip:'+m.id,busy||!owned||active,active?'selected':'')+'</div>';
 }).join('')+'</div>';
}
function auraAction(k,v){
 if(!k.startsWith('aura'))return false;
 if(!s||!infoStack.at(-1)?.startsWith('aura/'))return true;
 const mode=infoStack.at(-1).split('/')[1];
 if(k==='auraMode'&&['field','arena','chests'].includes(v)){
  infoStack[infoStack.length-1]='aura/'+v;render();const body=document.querySelector('.info-body');if(body)body.scrollTop=0;return true;
 }
 if(k==='auraPreview'&&['field','arena'].includes(mode)&&G.Aura.catalog[v]?.source===(mode==='arena'?'arena':'chest')){auraPreviews.set(s,v);render();document.querySelector('.aura-preview')?.scrollIntoView({block:'nearest'});return true;}
 if(s.fight||s.run)return true;
 if(k==='auraEquip'&&['field','arena'].includes(mode)&&marketAtomic(()=>G.Aura.equip(s.aura,v==='off'?null:v,mode==='arena'),'Аура изменена')){if(v==='off')auraPreviews.delete(s);else auraPreviews.set(s,v);}
 if(k==='auraOpen'&&mode==='chests'){
  let result;
  if(marketAtomic(()=>{result=G.Aura.open(s.aura,Math.random(),Math.random());if(!result)return false;G.note(s,'Сундук стихий: '+G.Aura.catalog[result.id].name+(result.duplicate?' · дубликат':''));return true;},'Сундук открыт'))auraReveals.set(s,result);
 }
 if(k==='auraExchange'&&mode==='chests')marketAtomic(()=>G.Aura.exchange(s.aura),'Получен сундук стихий');
 render();return true;
}
function petReleaseControls(id){
 const p=s.pets[id],busy=!!(s.fight||s.run);
 if(!p)return '';
 return '<div class="pet-release-tools">'+btn(p.favorite?'★ Защищён':'☆ Защитить','petFavorite:'+id,busy,p.favorite?'selected':'')+btn('Отпустить','petRelease:'+id,busy||p.favorite,'danger')+'</div>';
}
function petReleaseAction(k,id){
 if(!['petRelease','petFavorite'].includes(k))return false;
 if(!s||s.fight||s.run||!Object.hasOwn(s.pets,id)||tab!=='pets'&&infoStack.at(-1)!=='pet/'+id)return true;
 const p=s.pets[id];
 if(k==='petFavorite')marketAtomic(()=>G.setPetFavorite(s,id,!p.favorite),'Защита питомца изменена');
 if(k==='petRelease'&&!p.favorite&&confirm('Отпустить '+G.petDef(s,id).name+' (ур. '+p.lv+') навсегда? Уровень, развитие и зачарование будут потеряны. Предметы спутника вернутся в сумку спутников.')){
  if(marketAtomic(()=>G.releasePet(s,id),'Питомец отпущен')){if(infoStack.at(-1)==='pet/'+id)infoStack.pop();if(petSelected===id)petSelected=null;}
 }
 render();return true;
}
