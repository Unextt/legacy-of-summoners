// V0.33 — collection UI and independent baked raster animation layer.
const auraReveals=new WeakMap(),auraPreviews=new WeakMap();
function auraIcon(id,cls=''){if(!Object.hasOwn(G.Aura.catalog,id))return '';return '<img class="aura-icon '+cls+'" src="assets/auras/'+id+'-icon.png" alt="" decoding="async" loading="lazy" draggable="false">';}
// Visual intensity is independent of the economic bonus and combat stats.
const auraTierStrength=Object.freeze([.63,.70,.78,.88,.95,1]);
function auraStrength(m){return m.source==='arena'?(.50+(m.rank-1)*.50/9):auraTierStrength[m.tier];}
function auraLayer(id){if(!Object.hasOwn(G.Aura.catalog,id))return '';const m=G.Aura.catalog[id];return '<span class="elemental-aura" data-elemental-aura="'+id+'" data-elemental-tier="'+m.tier+'" style="--elemental-sheet:url(assets/auras/'+id+'.png);--elemental-strength:'+auraStrength(m).toFixed(4)+'" aria-hidden="true"></span>';}
const auraRarity=tier=>LosI18n.language==='ru'?G.Aura.rarity[tier]:displayName('rarity',tier);
function auraPreview(m){if(!m)return '';return '<div class="aura-preview" aria-label="'+esc(LosI18n.t('aura.ui.preview')+displayName('aura',m.id))+'"><div class="aura-preview-portrait aura-render">'+auraLayer(m.id)+'<img src="'+sceneHeroPath()+'" alt="" decoding="async" draggable="false"></div><b>'+esc(displayName('aura',m.id))+'</b><small>'+auraRarity(m.tier)+'</small></div>';}

function uniqueMark(){return '<span class="unique-emblem" aria-hidden="true">✥</span>';}
function auraInventoryTile(){
 const a=s.aura,m=G.Aura.catalog[a.worn],label=m?displayName('aura',m.id):LosI18n.t('aura.ui.empty');
 return '<button type="button" class="echo-gear-icon" data-act="infoOpen:aura/field" data-tier="'+(m?.tier??0)+'" aria-label="'+esc(LosI18n.t('aura.ui.collection')+label+LosI18n.t('aura.ui.chests')+a.chests)+'" title="'+esc(label)+'"><span class="aura-entry-label">'+auraIcon(m?.id||'light','aura-tile-art')+'<small>'+LosI18n.t('ui.fragment.0')+''+(m?' ✓':'')+'</small></span>'+(a.chests?'<span class="echo-icon-count">'+a.chests+'</span>':'')+'</button>';
}
function auraView(mode='field'){
 const A=G.Aura,a=s.aura,busy=!!(s.fight||s.run),arena=mode==='arena',list=Object.values(A.catalog).filter(m=>m.source===(arena?'arena':'chest')),slot=arena?'arenaWorn':'worn',current=A.catalog[a[slot]];
 const tabs='<div class="aura-tabs" role="group" aria-label="'+LosI18n.t('aura.ui.ariaCollection')+'">'+[['field',LosI18n.t('aura.ui.elements')],['arena',LosI18n.t('world.arena')],['chests',LosI18n.t('aura.ui.chestTab')+a.chests]].map(([k,n])=>btn(n,'auraMode:'+k,false,k===mode?'selected':'')).join('')+'</div>';
 if(mode==='chests'){
  const last=auraReveals.get(s),m=last&&A.catalog[last.id];
  return tabs+'<section class="echo-detail"><h3>'+esc(displayName('auraChest','elemental'))+' · '+a.chests+'</h3><small>'+LosI18n.t('ui.fragment.1')+''+a.dust+''+LosI18n.t('ui.fragment.2')+'</small>'+btn('Открыть сундук','auraOpen',busy||!a.chests,'full primary')+btn(LosI18n.t('aura.ui.exchange',{cost:A.chest.dustCost}),'auraExchange',busy||a.dust<A.chest.dustCost,'full')+(m?'<div role="status" class="aura-row" style="border-color:'+G.rarityColors[m.tier]+'"><div><b>'+esc(displayName('aura',m.id))+'</b><small>'+auraRarity(m.tier)+(last.duplicate?LosI18n.t('aura.ui.duplicate',{dust:last.dust}):LosI18n.t('aura.ui.new'))+'</small></div></div>'+auraPreview(m):'')+'<details><summary>'+uiLabel("Шансы и гарантия")+'</summary>'+A.chest.weights.map((n,i)=>infoRow(auraRarity(i),infoNum(n)+'%')).join('')+'<small>'+LosI18n.t('aura.ui.pity',{max:A.chest.pity,pity:a.pity})+'</small></details></section><small>'+uiLabel("Сундук выпадает за победы над подходящими по уровню врагами, элитой, боссами, в подземельях, редких событиях и разломах.")+'</small>';
 }
 const name=current?esc(displayName('aura',current.id)):LosI18n.t('aura.ui.none'),chosen=auraPreviews.get(s),preview=list.find(m=>m.id===chosen)||current||list[0];
 return tabs+'<section class="echo-detail"><b>'+LosI18n.t('ui.fragment.4')+''+name+'</b><small>'+(arena?LosI18n.t('aura.ui.arenaHint'):LosI18n.t('aura.ui.fieldHint'))+'</small>'+btn('Снять ауру','auraEquip:off',busy||!current,'full')+'</section>'+auraPreview(preview)+'<small>'+LosI18n.t('ui.fragment.5')+''+list.filter(m=>a.owned.includes(m.id)).length+'/'+list.length+'</small><div class="aura-list">'+list.map(m=>{
  const owned=a.owned.includes(m.id),active=a[slot]===m.id,rank=arena?G.WorldArena.tiers[m.rank-1]:null;
  return '<div class="aura-row" data-owned="'+owned+'" data-active="'+active+'" style="border-color:'+G.rarityColors[m.tier]+'"><button type="button" class="aura-preview-button" data-act="auraPreview:'+m.id+'" aria-label="'+esc(LosI18n.t('aura.ui.view')+displayName('aura',m.id))+'">'+auraIcon(m.id)+'</button><div><b>'+esc(displayName('aura',m.id))+'</b><small>'+auraRarity(m.tier)+' · '+(arena?esc(LosI18n.t('arena.ui.tier.'+m.rank))+' · '+rank.min+LosI18n.t('aura.ui.points'):'+'+m.pct+'% '+(m.stat==='xp'?'EXP':LosI18n.t('aura.ui.gold')))+'</small></div>'+btn(active?LosI18n.t('aura.ui.equipped'):owned?'Выбрать':LosI18n.t('aura.ui.locked'),'auraEquip:'+m.id,busy||!owned||active,active?'selected':'')+'</div>';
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
 return '<div class="pet-release-tools">'+btn(p.favorite?LosI18n.t('pet.ui.protected'):LosI18n.t('pet.ui.protect'),'petFavorite:'+id,busy,p.favorite?'selected':'')+btn('Отпустить','petRelease:'+id,busy||p.favorite,'danger')+'</div>';
}
function petReleaseAction(k,id){
 if(!['petRelease','petFavorite'].includes(k))return false;
 if(!s||s.fight||s.run||!Object.hasOwn(s.pets,id)||tab!=='pets'&&infoStack.at(-1)!=='pet/'+id)return true;
 const p=s.pets[id];
 if(k==='petFavorite')marketAtomic(()=>G.setPetFavorite(s,id,!p.favorite),'Защита питомца изменена');
 if(k==='petRelease'&&!p.favorite&&confirm(LosI18n.t('confirm.releasePet',{name:displayName('pet',G.petSpecies(s,id)),level:p.lv}))){
  if(marketAtomic(()=>G.releasePet(s,id),'Питомец отпущен')){if(infoStack.at(-1)==='pet/'+id)infoStack.pop();if(petSelected===id)petSelected=null;}
 }
 render();return true;
}
