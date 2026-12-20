// Per-character view state. Never serialize navigation or write it into Game.
const eraViews=new WeakMap();
document.addEventListener('change',ev=>{
 const el=ev.target;
 if(!s||tab!=='shop'||!el.matches('select[data-stock]'))return;
 const view=era();
 view[el.dataset.stock]=el.value;
 const state=catalogState.get(s);
 if(state){state.marketBuy=0;state.equipment=0}
 render();
});
function eraSelect(field,label,items){
 return '<select aria-label="'+label+'" data-stock="'+field+'">'+Object.entries(items).map(([id,n])=>'<option value="'+esc(id)+'" '+((era()[field]||'all')===id?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select>';
}
function era(){
 if(!eraViews.has(s))eraViews.set(s,{growth:'active',goods:'gear',market:'buy',more:'home',positions:new Map()});
 return eraViews.get(s);
}
function eraTabs(group,rows){
 return '<div class="era-tabs" role="group" style="--cols:'+rows.length+'">'+rows.map(([k,label])=>btn(label,'era:'+group+':'+k,false,era()[group]===k?'selected':'')).join('')+'</div>';
}
function eraFold(id,title,content){
 return '<details class="era-fold" data-ui-detail="era-'+esc(id)+'"><summary>'+title+'</summary>'+content+'</details>';
}
function eraAction(key,value){
 if(infoStack.length)return;
 if(key==='gear'){
  document.querySelector('.inv-bag')?.scrollIntoView({block:'start'});return;
 }
 if(key==='bag'){
  inventoryPage='cards';act('tab:inventory');gameScroller.scrollTo(0,0);return;
 }
 if(key==='farm'){
  era().more='farm';act('tab:settings');gameScroller.scrollTo(0,0);return;
 }
 if(key==='field'){
  if(!s.run&&!s.fight)worldPage='field';
  act('tab:hunt');gameScroller.scrollTo(0,0);return;
 }
 if(key==='skillCardFilter'&&['all','own','foreign'].includes(value)){era().skillCardFilter=value;render();return;}
 if(key==='roster'){
  const q=petPanel();
  q.filter=q.filter===value?'all':value;q.page=0;q.tame=false;
 }else if(['more','market','goods','growth'].includes(key)){
  era()[key]=value;
 }else return;
 render();gameScroller.scrollTo(0,0);
}
function eraHero(){
 const huntTab=tab==='hunt',skillsTab=tab==='skills',petsTab=tab==='pets';
 const money=(id,value)=>resourceArt(id,'mini')+' '+value;
 const stat=(label,value)=>'<span>'+label+' <b>'+value+'</b></span>';
 const ru=LosI18n.language==='ru';
 const vitality=s.stabilizer?(ru?'Стабилизатор ':'Stabilizer ')+Math.ceil(s.stabilizer)+(ru?' с':' s'):s.stamina>=5?(ru?'+20% EXP и JP':'+20% EXP and JP'):(ru?'Обычный опыт':'Standard EXP');
 const context=huntTab?
  stat('HP',Math.ceil(s.hp)+'/'+G.maxHp(s))+stat('MP',Math.floor(s.mp)+'/'+G.maxMp(s))+stat(ru?'Выносл.':'Stamina',Math.floor(s.stamina)+'/100'):
  skillsTab?stat('JP',s.jp)+stat('JLv',s.jlv+'/'+G.jobCap(s))+stat(ru?'Кубы навыков':'Skill cubes',s.skillCubes):
  petsTab?'':
  tab==='shop'?'':stat(ru?'Золото':'Gold',money('gold',s.gold))+stat(ru?'Кристаллы':'Crystals',money('crystal',s.crystals))+stat(ru?'Души':'Souls',money('souls',s.souls));
 return '<header class="era-hero"><div class="era-id"><div class="era-face">'+heroArt('portrait')+'</div><div><h1>'+esc(s.name)+'</h1><small>'+esc(displayProfession(s))+'</small></div>'+heroLevelBadge(s.lv)+btn('Герой ›','infoOpen:hero')+'</div>'+
  (context?'<div class="era-metrics">'+context+'</div>':'')+
  (huntTab?'<div class="era-exp"><small>EXP '+(s.lv===G.MAX_LEVEL?'MAX':s.xp+' / '+G.need(s))+'</small>'+bar(s.lv===G.MAX_LEVEL?1:s.xp,s.lv===G.MAX_LEVEL?1:G.need(s),'xp')+'<small>'+vitality+'</small></div>':'')+
  (!storeOk?'<p class="danger">'+uiLabel("Сохранение недоступно. Экспортируй прогресс.")+'</p>':'')+'</header>';
}
function eraActivity(){
 const q=petPanel(),roster=Object.keys(s.pets);
 const link=(role,n)=>btn(n+' · '+roster.filter(id=>G.petRole(s,id)===role).length,'era:roster:'+role,false,q.filter===role?'selected':'');
 const member=(id,n)=>id&&s.pets[id]?btn(n+' · '+esc(displayName('pet',G.petSpecies(s,id))),'p24:pick:'+id,false,petSelected===id?'selected':''):'';
 return '<div class="era-team">'+member(s.activePet,'I')+member(s.echo.second,'II')+link('farm',LosI18n.t('pet.ui.farmLink'))+'</div>';
}
function eraNavAlerts(){
 return ['hunt','inventory','shop','skills'].filter(eraAlerts).join(' ');
}
function eraAlerts(tab){
 if(tab==='hunt')return cityReadyQuests().length>0;
 if(tab==='inventory')return Object.values(s.echo.chests).some(n=>n>0)||s.aura.chests>0;
 if(tab==='shop')return s.marketIncome>0;
 if(tab==='skills')return Object.keys(G.skills).some(k=>G.skillCanTrain(s,k));
 return false;
}
function eraMenuArt(key){
 const icons={'era:more:farm':'huntcall','era:more:save':'ward','era:more:history':'sig_ranger','infoOpen:meter':'frenzy','era:more:display':'arcane','infoOpen:eventlog':'bond','infoOpen:guide':'renewal','era:more:about':'bolt'};
 return skillArt(icons[key]);
}

// Skip only repeat paints of unchanged, non-modal screens. Keep the existing
// reconciliation for changed markup, inventory dialogs, combat and failed art.
let idlePaint=null;
function paintScreen(html){
 const eligible=!s.fight&&!s.run&&!infoStack.length&&!message&&!invSelected&&
  (tab==='inventory'&&inventoryPage==='gear'||tab==='hunt'&&worldPage==='field');
 if(eligible&&idlePaint?.state===s&&idlePaint.html===html&&idlePaint.failures===failedArt.size)return;
 idlePaint=null;
 updateMarkup(app,html);
 if(tab==='inventory')centerGearIcons();
 if(eligible)idlePaint={state:s,html,failures:failedArt.size};
}
