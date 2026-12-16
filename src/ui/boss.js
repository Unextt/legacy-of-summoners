


const bossCatalogStates=new WeakMap(),bossCatalogSize=8;
function bossCatalogState(x=s){let q=bossCatalogStates.get(x);if(!q){q={filter:'all',page:0};bossCatalogStates.set(x,q);}return q;}
function bossCatalogList(x=s){
 const q=bossCatalogState(x),B=G.BossCollection;
 const ids=Object.keys(G.bossCards).filter(id=>q.filter==='all'||(q.filter==='owned'?B.rank(x,id)>0:B.rank(x,id)===0));
 ids.sort((a,b)=>Number(x.bossCard===b)-Number(x.bossCard===a)||Number(B.rank(x,b)>0)-Number(B.rank(x,a)>0)||G.enemies.find(e=>e.id===a).lv-G.enemies.find(e=>e.id===b).lv);
 const pages=Math.max(1,Math.ceil(ids.length/bossCatalogSize));q.page=Math.max(0,Math.min(pages-1,q.page));
 return {ids:ids.slice(q.page*bossCatalogSize,(q.page+1)*bossCatalogSize),total:ids.length,pages,page:q.page,filter:q.filter};
}
function bossFmt(n){return Number(n.toFixed(2)).toLocaleString('ru-RU');}
function bossRankText(r){return ['Не получена','I','II','III','IV','V'][r];}
function bossCatalogAction(k,v){if(!['bossFilter','bossPage'].includes(k))return false;if(!s||tab!=='hunt'||worldPage!=='boss'||s.fight||s.run||infoStack.length)return true;
 const q=bossCatalogState();if(k==='bossFilter'&&['all','owned','missing'].includes(v)){q.filter=v;q.page=0;}
 if(k==='bossPage'&&['prev','next'].includes(v)){q.page+=v==='next'?1:-1;bossCatalogList();}
 render();return true;
}
function bossCollectionArt(id,kind='portrait'){const e=G.enemies.find(x=>x.id===id);return pngArt('assets/boss-cards/'+id+'.webp',enemyArt(e,kind),kind);}
function bossTile(id){
 const B=G.BossCollection,c=G.bossCards[id],p=B.catalog[id],e=G.enemies.find(x=>x.id===id),r=B.rank(s,id),active=s.bossCard===id;
 return '<button type="button" class="boss-tile '+(r?'owned':'missing')+(active?' boss-active':'')+'" data-act="infoOpen:bosscard/'+id+'" data-boss-id="'+id+'" aria-label="'+esc(c.name+', '+(r?'ранг '+bossRankText(r):'не получена')+(active?', активная':'') )+'"><span class="boss-tile-art">'+bossCollectionArt(id,'portrait')+'<span class="boss-tile-level">'+LosI18n.t('ui.fragment.11')+''+e.lv+'</span></span><b>'+esc(c.name)+'</b><span class="boss-tile-rank">'+(r?'★'.repeat(r)+'☆'.repeat(5-r):'Не получена')+'</span><small>'+esc(B.labels[p.stat])+' +'+bossFmt(r?B.percent(s,id):p.pct)+'%</small>'+(active?'<span class="boss-tile-active">'+uiLabel("Активная")+'</span>':'')+'</button>';
}
function bossCardView(){
 const B=G.BossCollection,S=G.BossSignature,q=bossCatalogList(),active=s.bossCard,completed=S.sets.filter(x=>S.complete(s,x)).length;
 const stats=Object.keys(B.labels).map(k=>'<div><small>'+esc(B.labels[k])+'</small><b>+'+bossFmt(B.total(s,k)+S.total(s,k))+'%</b></div>').join('');
 return '<section class="panel boss-catalog"><h2>'+LosI18n.t('ui.fragment.12')+''+infoHelpButton("boss")+'</h2><div class="boss-collection-head"><b>'+LosI18n.t('ui.fragment.13')+''+s.bossCards.length+'/'+Object.keys(G.bossCards).length+'</b>'+bar(s.bossCards.length,Object.keys(G.bossCards).length,'xp')+'</div><div class="ui21-boss-feature"><div><small>'+uiLabel("Активный бонус")+'</small><b>'+esc(active?G.bossCards[active].name:'Карта не выбрана')+'</b><small>'+completed+'/'+S.sets.length+''+LosI18n.t('ui.fragment.14')+'</small></div>'+(active?bossCollectionArt(active,'portrait'):'')+'</div><details class="era-fold" data-ui-detail="boss-bonuses"><summary>'+uiLabel("Бонусы коллекции")+'</summary><div class="boss-totals">'+stats+'</div></details><div class="boss-summary-actions">'+btn(active?'Активная карта':'Как выбрать карту',active?'infoOpen:bosscard/'+active:'infoOpen:help/boss')+btn('Комплекты '+completed+'/'+S.sets.length,'infoOpen:bosssets')+'</div><div class="boss-filters">'+[['all','Все'],['owned','Получены'],['missing','Не найдены']].map(([k,n])=>btn(n,'bossFilter:'+k,false,q.filter===k?'selected':'')).join('')+'</div><div class="boss-grid">'+(q.ids.length?q.ids.map(bossTile).join(''):'<small class="boss-empty">'+uiLabel("Нет карт в этой категории.")+'</small>')+'</div><div class="boss-paging">'+btn('‹','bossPage:prev',q.page===0)+'<small>'+(q.page+1)+' / '+q.pages+' · '+q.total+''+LosI18n.t('ui.fragment.15')+'</small>'+btn('›','bossPage:next',q.page===q.pages-1)+'</div></section>';
}
function bossCardDetail(id){
 const B=G.BossCollection,S=G.BossSignature,c=G.bossCards[id],p=B.catalog[id],e=G.enemies.find(x=>x.id===id),r=B.rank(s,id),copies=B.count(s,id),miss=B.misses(s,id),cap=B.limit(id),set=S.sets.find(x=>x.ids.includes(id)),active=s.bossCard===id,names={hp:'HP',atk:'атака',def:'защита и сопротивление'};
 const next=r&&r<5?B.thresholds[r]:null,prev=r?B.thresholds[r-1]:0;
 return '<div class="boss-detail"><div class="boss-detail-hero">'+bossCollectionArt(id,'portrait')+'<div><h3>'+esc(c.name)+'</h3><small>'+LosI18n.t('ui.fragment.11')+''+e.lv+' · '+esc(G.zones[e.zone].name)+'</small><b>'+ (r?'Ранг '+bossRankText(r)+' · '+'★'.repeat(r)+'☆'.repeat(5-r):'Не получена')+'</b></div></div><div class="info-block"><h3>'+uiLabel("Постоянный бонус")+'</h3>'+infoRow(B.labels[p.stat],'+'+bossFmt(r?B.percent(s,id):p.pct)+'%')+'<small>'+(r?'Действует без активации.':'Будет действовать после получения.')+'</small></div><div class="info-block"><h3>'+uiLabel("Активный бонус")+'</h3>'+infoRow(names[c.stat],'+'+c.value)+'<b>'+esc(S.catalog[id].name)+'</b><small>'+esc(S.describe(id))+''+LosI18n.t('ui.fragment.16')+'</small>'+btn(active?'Снять карту':'Активировать',active?'bossUnequip':'bossEquip:'+id,!r||!!s.fight||!!s.run,'full '+(active?'':'primary'))+'</div><div class="info-block"><h3>'+uiLabel("Развитие карты")+'</h3>'+(next!==null?'<small>'+LosI18n.t('ui.fragment.17')+''+copies+' / '+next+' · до ранга '+bossRankText(r+1)+': '+(next-copies)+'</small>'+bar(copies-prev,next-prev,'xp')+infoRow('Следующий постоянный бонус','+'+bossFmt(p.pct*B.scales[r])+'%'):r===5?'<small>'+LosI18n.t('ui.fragment.18')+''+Math.round(e.gold*.5)+''+LosI18n.t('ui.fragment.19')+'</small>':'<small>'+uiLabel("Сначала получи карту. Для ранга V потребуется ещё 18 копий.")+'</small>')+'</div><div class="info-block"><h3>'+uiLabel("Получение")+'</h3>'+infoRow('Шанс выпадения',Math.round(c.chance*100)+'%')+(r<5?'<small>'+LosI18n.t('ui.fragment.20')+''+miss+' / '+cap+' побед без карты. Осталось не более '+(cap-miss)+'</small>'+bar(miss,cap,'xp'):'<small>'+uiLabel("Гарантия отключена на максимальном ранге.")+'</small>')+btn('Сведения о боссе','infoOpen:monster/'+id,false,'full')+'</div><div class="info-block"><h3>'+uiLabel("Комплект")+'</h3><b>'+esc(set.name)+'</b><small>'+set.ids.filter(k=>s.bossCards.includes(k)).length+'/'+set.ids.length+' · '+esc(B.labels[set.stat])+' +'+bossFmt(set.pct)+'%</small>'+btn('Все комплекты','infoOpen:bosssets',false,'full')+'</div></div>';
}
function bossSetsView(){
 const B=G.BossCollection,S=G.BossSignature;
 return '<div class="boss-set-list">'+S.sets.map(set=>{const n=set.ids.filter(id=>s.bossCards.includes(id)).length;return '<section class="info-block boss-set"><h3>'+esc(set.name)+'</h3><small>'+n+'/'+set.ids.length+' · '+esc(B.labels[set.stat])+' +'+bossFmt(set.pct)+'% · '+(n===set.ids.length?'Действует':'Не собран')+'</small>'+bar(n,set.ids.length,'xp')+'<div class="boss-set-cards">'+set.ids.map(id=>btn(bossCollectionArt(id,'mini')+esc(G.bossCards[id].name)+(s.bossCards.includes(id)?' ✓':''),'infoOpen:bosscard/'+id,false,s.bossCards.includes(id)?'selected':'')).join('')+'</div></section>';}).join('')+'</div>';
}
const rift = G.Rifts;