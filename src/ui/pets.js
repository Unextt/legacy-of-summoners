

/* R13.1 — PET BOOK UI ONLY (begin). No persistent fields. */
const petBookStates=new WeakMap(),petBookPageSize=6;
const petBookRoleNames={atk:'Атака',def:'Защита',hp:'HP'};
const petBookStyles={wolf:'Атака',skel:'Защита',fairy:'Лечение'};
const petLevelText=level=>LosI18n.t('pet.ui.level',{level});
const petRoleText=role=>LosI18n.t('pet.ui.role.'+role);
function petBookState(x=s){let q=petBookStates.get(x);if(!q){q={filter:'all',page:0,mode:'species',picks:[]};petBookStates.set(x,q);}return q;}
function petBookCount(x,k){return Object.keys(x.pets).filter(id=>G.petSpecies(x,id)===k).length;}
function petBookSource(x,k){const m=G.petMeta[k],d=G.pets[k],enemies=G.enemies.filter(e=>e.pet===k),market=Object.entries(G.tradeGoods).filter(([,v])=>v.pet===k);const offer=G.petShopQuote(x,k),source=G.enemies.find(e=>e.id===m.source);const requirement=offer.requirement&&source?LosI18n.t('pet.ui.shopRequirement',{level:source.lv,zone:displayName('zone',source.zone),boss:source.boss?LosI18n.t('pet.ui.shopBoss',{name:displayEnemy(source)}):''}):uiLabel(offer.requirement);return {enemies,shop:offer.price,offer,requirement,market,drop:d.drop??.22,tame:G.tamingChance(x,k),baseTame:d.chance,cards:x.cards[k]||0,owned:petBookCount(x,k)};}
function petBookPreview(x,mode,id){
 if(mode==='species'&&!Object.hasOwn(G.pets,id)||mode==='owned'&&!Object.hasOwn(x.pets,id)||!['species','owned'].includes(mode))return null;
 const owned=mode==='owned',species=owned?G.petSpecies(x,id):id,key=owned?id:'__r13_preview',level=Math.max(1,Math.min(G.MAX_LEVEL,x.lv)),p=owned?x.pets[id]:G.newPet(species,level);
 if(!owned)p.stage=level>=100?3:level>=50?2:1;
 const preview={...x,fight:null,activePet:key,petBelt:x.petBelt.filter(k=>k!==key),petFarm:x.petFarm===key?null:x.petFarm,pets:{...x.pets,[key]:p}};
 const r=G.petRules[species],m=G.petMeta[species],skill=infoPetSkill(preview,key),a=infoUnity(preview,key,'active'),b=infoUnity(preview,key,'belt');
 return {id,species,p,owned,base:G.pets[species].atk,rawBase:G.petAttack(preview,key),raw:skill.raw,dps:skill.raw/r.interval,interval:r.interval,skill:displayName('petSkill',species),cd:r.cd,cdText:petIndividualCdText(species),effect:skill.effect,unity:m.unity,active:a.value,belt:b.value,role:displayPetRole(species),heroHp:G.maxHp(preview),heroAtk:G.attack(preview),heroDef:G.def(preview),preview};
}
function petBookNormalize(x=s){const q=petBookState(x);q.picks=q.picks.filter(k=>q.mode==='species'?Object.hasOwn(G.pets,k):Object.hasOwn(x.pets,k)).slice(0,2);return q;}
function petBookList(x=s){const q=petBookNormalize(x),ids=petSpeciesOrder().filter(k=>q.filter==='all'||(q.filter==='owned'?petBookCount(x,k)>0:petBookCount(x,k)===0)),pages=Math.max(1,Math.ceil(ids.length/petBookPageSize));q.page=Math.max(0,Math.min(pages-1,q.page));return {ids:ids.slice(q.page*petBookPageSize,(q.page+1)*petBookPageSize),total:ids.length,pages,page:q.page};}
function petBookSelectLabel(mode,id){const q=petBookNormalize(),selected=q.mode===mode&&q.picks.includes(id);return btn(selected?LosI18n.t('pet.ui.inCompare'):LosI18n.t('pet.ui.addCompare'),'petBookPick:'+mode+':'+id,false,'petbook-pick '+(selected?'selected':''));}
function petBookView(){
 const q=petBookNormalize(),m=petBookList(),owned=Object.keys(G.pets).filter(k=>petBookCount(s,k)>0).length;
 return '<div class="petbook-summary"><b>'+owned+' / '+Object.keys(G.pets).length+''+LosI18n.t('ui.fragment.93')+'</b><small>'+uiLabel("Показаны только существа, которыми ты владеешь сейчас, а не история приручений.")+'</small></div><div class="petbook-filters">'+[['all','Все'],['owned',LosI18n.t('pet.ui.filterOwned')],['missing',LosI18n.t('pet.ui.missing')]].map(([k,n])=>btn(n,'petBookFilter:'+k,false,q.filter===k?'selected':'')).join('')+'</div><div class="petbook-grid">'+m.ids.map(k=>{const d=G.pets[k],meta=G.petMeta[k],a=petBookSource(s,k);return '<article class="petbook-card" data-rarity="'+petTierRank(k)+'"><button type="button" class="petbook-open" data-act="infoOpen:petkind/'+k+'" aria-label="'+esc(displayName('pet',k)+LosI18n.t('pet.ui.bookAria'))+'">'+petBookArt(k)+'<b>'+esc(displayName('pet',k))+'</b><small>'+esc(displayPetTier(k))+'</small><small>'+esc(displayPetRole(k))+' · '+(a.owned?LosI18n.t('pet.ui.ownedCount',{count:a.owned}):uiLabel(LosI18n.t('pet.ui.missing')))+'</small><small>'+LosI18n.t('ui.fragment.94')+''+a.cards+' · '+infoNum(a.tame*100)+'%</small></button>'+petBookSelectLabel('species',k)+'</article>';}).join('')+(m.ids.length?'':'<p class="muted petbook-empty">'+uiLabel("В этой категории пока нет существ.")+'</p>')+'</div>'+(m.pages>1?'<div class="petbook-pages">'+btn('‹','petBookPage:prev',m.page===0)+'<small>'+(m.page+1)+' / '+m.pages+' · '+m.total+''+LosI18n.t('ui.fragment.95')+'</small>'+btn('›','petBookPage:next',m.page+1>=m.pages)+'</div>':'')+btn(LosI18n.t('pet.ui.compareCount',{count:q.mode==='species'?q.picks.length:0}),'infoOpen:petcompare',false,'full primary')+'<small>'+uiLabel("Выбери два вида для равных условий. Для сравнения своих экземпляров открой характеристики питомца.")+'</small>';
}
function petBookDetail(k){
 if(!Object.hasOwn(G.pets,k))return '<p>'+uiLabel("Вид недоступен.")+'</p>';
 const a=petBookSource(s,k),d=G.pets[k],m=G.petMeta[k],v=petBookPreview(s,'species',k);
 return '<div class="info-profile petbook-detail"><div class="info-art">'+petBookArt(k)+'</div><div><h3>'+esc(displayName('pet',k))+'</h3><small>'+esc(displayPetTier(k))+' · '+esc(v.role)+'</small><small>'+LosI18n.t('ui.fragment.96')+''+a.owned+LosI18n.t('pet.ui.cardsCount')+a.cards+'</small></div></div><div class="info-block"><h3>'+uiLabel("Получение карты")+'</h3>'+a.enemies.map(e=>'<div class="petbook-source"><div><b>'+esc(displayEnemy(e))+'</b><small>'+esc(displayName('zone',e.zone))+' · '+petLevelText(e.lv)+' · '+(G.openZone(s,e.zone)?LosI18n.t('pet.ui.zoneOpen'):LosI18n.t('pet.ui.zoneClosed'))+'</small></div>'+btn('Сведения','infoOpen:monster/'+e.id,false)+'</div>').join('')+infoRow('Шанс карты за победу',infoNum(a.drop*100)+'%')+infoRow('Торговец',a.shop===null?LosI18n.t('pet.ui.notSold'):a.shop+LosI18n.t('pet.ui.gold')+(a.offer.unlocked?'':LosI18n.t('pet.ui.locked')))+(a.requirement?infoRow('Условия покупки',a.requirement):'')+(a.market.length?infoRow('Аукцион NPC',m.source?LosI18n.t('pet.ui.auctionCycle',{level:a.enemies[0].lv,boss:a.enemies[0].boss?LosI18n.t('pet.ui.auctionBoss'):''}):LosI18n.t('pet.ui.auctionCard')):'')+infoRow('Приручение · базовое',infoNum(a.baseTame*100)+'%')+infoRow(LosI18n.t('pet.ui.masteryChance',{rank:s.tamingRank}),infoNum(a.tame*100)+'%')+'<small>'+uiLabel("Приручение требует победы над источником и пустую карту. Зеркало защищает карту при неудаче после победы.")+'</small></div><div class="info-block"><h3>'+uiLabel("Характеристики · расчётный образец")+'</h3><small>'+LosI18n.t('ui.fragment.11')+''+v.p.lv+' · '+LosI18n.t('ui.fragment.108')+v.p.stage+''+LosI18n.t('ui.fragment.97')+'</small>'+infoRow('Атака вида',v.base)+infoRow('Атака питомца до защиты и крита',infoNum(v.raw))+infoRow('Интервал обычных атак',infoNum(v.interval)+LosI18n.t('pet.ui.secondsSuffix'))+infoRow('Навык',v.skill)+infoRow('Перезарядка',v.cdText)+'<small>'+esc(v.effect)+'</small>'+infoRow('Единство при призыве',uiLabel(petBookRoleNames[v.unity])+' +'+v.active)+infoRow('Единство в поясе',uiLabel(petBookRoleNames[v.unity])+' +'+v.belt)+'</div><div class="info-block"><h3>'+uiLabel("Развитие")+'</h3>'+'<details class="pet-evo-book"><summary>'+esc(petEvolutionText('title'))+'</summary>'+petEvolutionEffects(k,null,s.petMode,null)+'<p class="pet-evo-note">'+esc(petEvolutionText('primaryOnly'))+'</p></details>'+infoRow('Следующая эволюция',v.p.stage<3?LosI18n.t('pet.ui.fromLevel')+petLevelText(G.petEvolveLevel(v.p)):LosI18n.t('pet.ui.maxEvolution'))+infoRow('Предел стадии / героя',G.petStageCap(v.p)+' / '+s.lv)+infoRow('Опыт до следующего уровня',v.p.lv>=Math.min(s.lv,G.petStageCap(v.p))?LosI18n.t('pet.ui.levelCap'):G.petNeed(v.p))+'<small>'+uiLabel("Это образец, не создаёт питомца и не тратит ресурсы.")+'</small></div>'+petBookSelectLabel('species',k)+btn('Открыть сравнение','infoOpen:petcompare',false,'full');
}
function petBookCompare(){
 const q=petBookNormalize(),picks=q.picks.map(id=>petBookPreview(s,q.mode,id)).filter(Boolean);
 const pickList=q.mode==='species'?petSpeciesOrder():Object.keys(s.pets);
 const names=v=>displayName('pet',v.species)+(v.owned&&v.id.includes('_')?' #'+v.id.split('_').at(-1):'');
 const row=(n,fn)=>'<div class="petbook-compare-row"><small>'+esc(uiLabel(n))+'</small>'+picks.map(v=>'<b>'+esc(String(fn(v)))+'</b>').join('')+'</div>';
 return '<div class="petbook-filters">'+btn('Виды','petBookMode:species',false,q.mode==='species'?'selected':'')+btn('Мои питомцы','petBookMode:owned',false,q.mode==='owned'?'selected':'')+'</div><small>'+esc(q.mode==='species'?LosI18n.t('pet.ui.compareSpecies'):LosI18n.t('pet.ui.compareOwned'))+''+LosI18n.t('ui.fragment.98')+'</small><details data-ui-detail="pet-compare-'+q.mode+'" '+(picks.length<2?'open':'')+'><summary>'+uiLabel("Выбор участников")+'</summary><div class="petbook-options">'+pickList.map(id=>{const k=q.mode==='species'?id:G.petSpecies(s,id),p=s.pets[id],n=displayName('pet',k)+(q.mode==='owned'?' #'+(id.includes('_')?id.split('_').at(-1):'0')+' · '+petLevelText(p.lv):'');return btn((q.picks.includes(id)?'✓ ':'')+esc(n),'petBookPick:'+q.mode+':'+id,false,q.picks.includes(id)?'selected':'');}).join('')+(pickList.length?'':'<small>'+uiLabel("Нет приручённых питомцев.")+'</small>')+'</div></details><div class="row"><small>'+LosI18n.t('ui.fragment.99')+''+picks.length+''+LosI18n.t('ui.fragment.100')+'</small>'+btn('Сброс','petBookClear',!picks.length)+'</div>'+(picks.length===2?'<div class="petbook-compare"><div class="petbook-compare-row petbook-compare-head"><small>'+uiLabel("Параметр")+'</small>'+picks.map(v=>'<div>'+(v.owned?petArt(G.pets[v.species],'tile',v.species,v.p.stage,true):petBookArt(v.species,'tile'))+'<b>'+esc(names(v))+'</b></div>').join('')+'</div>'+row(LosI18n.t('pet.ui.compareStage'),v=>v.p.lv+' / '+v.p.stage+' / '+v.p.plus)+row(LosI18n.t('pet.ui.compareRole'),v=>v.role)+row('Атака вида',v=>v.base)+row(LosI18n.t('pet.ui.rawAttack'),v=>infoNum(v.raw))+row('Интервал',v=>infoNum(v.interval)+LosI18n.t('pet.ui.secondsSuffix'))+row(LosI18n.t('pet.ui.averageDps'),v=>infoNum(v.dps))+row(LosI18n.t('pet.ui.unityActive'),v=>uiLabel(petBookRoleNames[v.unity])+' +'+v.active)+row(LosI18n.t('pet.ui.unityBelt'),v=>uiLabel(petBookRoleNames[v.unity])+' +'+v.belt)+row(LosI18n.t('pet.ui.heroHp'),v=>infoNum(v.heroHp))+row(LosI18n.t('pet.ui.heroAtk'),v=>infoNum(v.heroAtk))+row(LosI18n.t('pet.ui.heroDef'),v=>infoNum(v.heroDef))+row('Навык',v=>v.skill)+row('Перезарядка',v=>v.cdText)+'</div>'+picks.map(v=>'<div class="info-block"><h3>'+esc(names(v))+' · '+esc(v.skill)+'</h3><small>'+esc(v.effect)+'</small></div>').join('')+'<small>'+uiLabel("*Расчётная обычная атака / интервал, без защиты, крита, навыка и времени боя. Фактический урон отличается.")+'</small>':'<p class="muted">'+(q.mode==='species'?LosI18n.t('pet.ui.chooseSpecies'):LosI18n.t('pet.ui.chooseOwned'))+'</p>')+btn('К книге','infoOpen:petbook',false,'full');
}
function petBookAction(k,v){
 if(!['petBookFilter','petBookPage','petBookPick','petBookMode','petBookClear'].includes(k))return false;
 if(!s||!['petbook','petcompare','petkind','pet'].includes(infoStack.at(-1)?.split('/')[0]))return true;
 const q=petBookNormalize(),inBook=infoStack.at(-1)==='petbook';
 const filter=inBook&&k==='petBookFilter'&&['all','owned','missing'].includes(v);
 const page=inBook&&k==='petBookPage'&&['prev','next'].includes(v);
 const pagerFocused=page&&document.activeElement?.dataset.act===k+':'+v;
 if(filter){q.filter=v;q.page=0;}
 if(page){q.page+=v==='next'?1:-1;petBookList();}
 if(k==='petBookMode'&&infoStack.at(-1)==='petcompare'&&['species','owned'].includes(v)&&q.mode!==v){q.mode=v;q.picks=[];}
 if(k==='petBookClear'&&infoStack.at(-1)==='petcompare')q.picks=[];
 if(k==='petBookPick'){const [mode,id]=v.split(':');if((mode==='species'&&Object.hasOwn(G.pets,id)||mode==='owned'&&Object.hasOwn(s.pets,id))){if(q.mode!==mode){q.mode=mode;q.picks=[];}if(q.picks.includes(id))q.picks=q.picks.filter(x=>x!==id);else q.picks=[...q.picks,id].slice(-2);}}
 render();
 if(filter||page){
  const body=document.querySelector('.info-body');
  body.scrollTop=0;
  if(pagerFocused)body.querySelector('.petbook-open')?.focus({preventScroll:true});
 }
 return true;
}
/* R13.1 — PET BOOK UI ONLY (end). */

function petEnchantPreview(x,id){
 const p=x.pets[id],nextPlus=Math.min(5,p.plus+1),next={...p,plus:nextPlus},z={...x,pets:{...x.pets,[id]:next}};
 return {current:p.plus,next:nextPlus,attack:[G.petAttack(x,id),G.petAttack(z,id)],skill:[G.petSkillPower(p),G.petSkillPower(next)],unity:[infoUnity(x,id,'active'),infoUnity(z,id,'active')],belt:[infoUnity(x,id,'belt'),infoUnity(z,id,'belt')]};
}
function petEnchantView(x,id){
 const p=x.pets[id],q=petEnchantPreview(x,id),isMax=q.current===q.next;
 const fmt=(a,b,suffix='')=>infoNum(a)+suffix+(isMax?'':' → '+infoNum(b)+suffix+(b!==a?' ('+infoSigned(b-a)+suffix+')':''));
 const unityText=(a,b)=>fmt(a.value,b.value);
 return '<div class="info-block pet-enchant-preview"><b>'+(isMax?LosI18n.t('pet.ui.maxEnchant'):LosI18n.t('pet.ui.enchantPreview'))+'</b>'+
 '<small>'+uiLabel("Каждый уровень добавляет 8% к базовой силе атаки, 6% к базовой силе навыка и 1 единицу к основе единства (5 здоровья, если единство повышает здоровье). Бонусы складываются с эволюцией и обучением.")+'</small>'+
 infoRow('Базовая атака питомца',fmt(...q.attack))+
 infoRow('Множитель силы навыка',fmt(q.skill[0]*100,q.skill[1]*100,'%'))+
 infoRow(LosI18n.t('pet.ui.activeUnity',{stat:uiLabel(infoStatNames[q.unity[0].stat])}),unityText(...q.unity))+
 infoRow(LosI18n.t('pet.ui.beltUnity',{stat:uiLabel(infoStatNames[q.belt[0].stat])}),unityText(...q.belt))+
 (p.lv<3?'<small>'+uiLabel("Единство открывается на 3-м уровне питомца.")+'</small>':'')+
 '<small>'+uiLabel("Сила навыка — множитель его основной формулы; итог зависит от самого навыка. Зачарование не повышает здоровье или броню самого питомца напрямую.")+'</small></div>';
}
// Local view state follows the current save, never serialized into V9.
const petPanels=new WeakMap();
function petPanel(){
 if(!petPanels.has(s))petPanels.set(s,{pane:'skills',skill:'skill',filter:'all',order:'default',page:0,compare:null,tame:false});
 return petPanels.get(s);
}
function petPanelAction([key,val]){
 if(!s||tab!=='pets')return;
 const q=petPanel();
 if(key==='pick'&&Object.hasOwn(s.pets,val)){
  if(q.compare&&s.pets[q.compare]&&q.compare!==val){
   const b=petBookNormalize();b.mode='owned';b.picks=[q.compare,val];q.compare=null;infoAction('infoOpen','petcompare');return;
  }
  petSelected=val;q.skill='skill';q.compare=null;q.pane='skills';
 }
 if(key==='compare')q.compare=q.compare?null:petSelected;
 if(key==='page')q.page+=Number(val);
 if(key==='pane')q.pane=val;
 if(key==='skill')q.skill=q.skill===val?'':val;
 if(key==='tame')q.tame=!q.tame;
 render();
}
document.addEventListener('change',ev=>{
 const k=ev.target.dataset.p24;
 if(!s||tab!=='pets'||!['order','filter'].includes(k))return;
 const q=petPanel();q[k]=ev.target.value;q.page=0;render();
});
const p24Stats={atk:'Атака',def:'Защита',hp:'HP'};
const p24Icon=k=>pngArt('assets/'+({atk:'equipment/blade',def:'equipment/robe',hp:'equipment/ring',speed:'skill/frenzy',belt:'equipment/belt',power:'skill/cleave',unity:'skill/bond'}[k]||'skill/'+k)+'.png','','mini');
function petTraining24(id,q){
 const p=s.pets[id],k=G.petSpecies(s,id),m=G.petMeta[k],r=G.petRules[k];
 const art=m.art||({wolf:'huntcall',skel:'ward',fairy:'renewal',mistlynx:'sig_assassin',ironboar:'bastion',iceowl:'sig_frostseer',starbat:'astral',griffin:'onslaught',titan:'spiritward',seraph:'sig_templar',cerberus:'frenzy',wyrm:'sig_dragonmaster'})[k];
 const fields=[['skill',LosI18n.t('pet.ui.active'),art],['power',LosI18n.t('pet.ui.powerLabel'),'power'],['unity','Единство','unity']];
 if(m.instinct)fields.push(['instinct','Инстинкт','pack']);
 const cap=G.petTrainCap(p),cost=k=>G.petTrainCost(p,k),ok=k=>G.petCanTrain(s,id,k);
 const a=q.skill,b=infoUnity(s,id,'belt'),live=infoUnity(s,id,'active');
 const text={skill:[displayName('petSkill',k)+' · '+petIndividualCdText(k),petIndividualText(k)],power:[LosI18n.t('pet.training.power'),LosI18n.t('pet.training.powerDesc')],unity:[LosI18n.t('pet.training.unity',{stat:uiLabel(p24Stats[b.stat])}),p.lv<3?LosI18n.t('pet.training.unlock'):LosI18n.t('pet.training.unityDesc',{summoned:live.value,belt:b.value})],instinct:m.instinct?[LosI18n.t('pet.training.instinct'),displayPetInstinct(k)+'. '+uiLabel('Только в основном призыве.')]:null}[a];
 const active=a==='skill',canTrain=a&&a!=='instinct';
 return `<section class="p24-learn" id="ui21PetTrain"><div class="p24-talents ${m.instinct?'p24-four':''}">${fields.map(([key,label,icon])=>btn(p24Icon(icon)+'<span>'+uiLabel(label)+'<b>'+(key==='instinct'?LosI18n.t('pet.training.passive'):p.training[key]+'/'+cap+(ok(key)?' ↑':''))+'</b></span>','p24:skill:'+key,false,a===key?'selected':'')).join('')}</div>
 ${text?`<div class="p24-skill"><div><strong>${esc(uiLabel(text[0]))}</strong>${eraFold('talent-'+id+'-'+a,LosI18n.t('pet.ui.effect'), '<small>'+esc(uiLabel(text[1]))+'</small>')}</div>
 ${canTrain?btn(p.training[a]===cap?LosI18n.t('pet.ui.max'):a==='unity'&&p.lv<3?LosI18n.t('pet.ui.unityMin'):'↑ '+cost(a)+' JP','petTrain:'+id+':'+a,!ok(a),'primary'):''}</div>`:''}
 <div class="p24-mode"><b>${p.jp} JP · ${LosI18n.t('ui.fragment.108')}${p.stage}</b>${active?'<small>'+(m.source&&m.style!=='wolf'?esc(LosI18n.t('pet.training.autoHp')):LosI18n.t('pet.training.skillScale'))+'</small>':''}${btn(s.petMode==='auto'?LosI18n.t('pet.ui.skillAuto'):LosI18n.t('pet.ui.skillManual'),'petmode',false,s.petMode==='auto'?'selected':'')}</div></section>`;
}
const petEvolutionStages=Object.freeze(['','I','II','III']);
const petEvolutionText=(label,params)=>LosI18n.t('pet.evo.'+label,params);
function petEvolutionReady(state,id){
 const p=state?.pets[id];
 return !!p&&!state.fight&&p.stage<3&&p.lv>=G.petEvolveLevel(p);
}
function petEvolutionEffects(species,stage,mode,portrait){
 const skill=displayName('petSkill',species),cd=petIndividualCdText(species);
 return `<p class="pet-evo-skill"><b>${esc(skill)}</b><small>${esc(cd)}</small></p><ol class="pet-evo-effects">${[1,2,3].map(n=>{
  const active=n===stage, done=stage&&n<stage;
  const tag=active?petEvolutionText('current'):stage&&n===stage+1?petEvolutionText('next'):'';
  const effect=n===1?LosI18n.t('petSkill.'+species+'.'+(mode==='auto'?'auto':'manual')):petEvolutionText(species+'.'+n);
  return `<li data-evo-stage="${n}"${active?' aria-current="step"':done?' class="pet-evo-past"':''}>
   <span class="pet-evo-rank">${portrait?petArt(portrait,'mini',species,n):''}<b>${petEvolutionStages[n]}</b></span>
   <div>${tag?`<strong class="pet-evo-tag">${esc(tag)}</strong>`:''}<span>${esc(effect)}</span></div></li>`;
 }).join('')}</ol>`;
}
function petEvolutionView(id){
 const p=s.pets[id],species=G.petSpecies(s,id),stage=p.stage,cap=G.petStageCap(p);
 const level=G.petEvolveLevel(p),ready=petEvolutionReady(s,id);
 const nextCap=stage<3?G.petStageCap({...p,stage:stage+1}):cap;
 const extra=Math.max(0,p.lv-level),remaining=Math.max(0,cap-Math.max(p.lv,level));
 return `<section class="ui3-evolution ui21-pet-section" aria-labelledby="pet-evolution-title">
 <h3 id="pet-evolution-title" tabindex="-1" class="growth-section-title">${esc(petEvolutionText('title'))}${infoHelpButton('evolution')}</h3>
 ${petEvolutionEffects(species,stage,s.petMode,G.petDef(s,id))}
 <p class="pet-evo-note">${esc(petEvolutionText('primaryOnly'))}</p>
 ${stage<3?`<div class="ui3-evolution-action"><small>${esc(petEvolutionText('requirement',{current:p.lv,level}))}<br>${esc(petEvolutionText('caps',{cap,nextCap}))}${s.fight?'<br>'+esc(petEvolutionText('combat')):''}</small>
 ${btn(LosI18n.t('ui.label.136'),'petEvolve:'+id,!ready,ready?'primary':'')}</div>
 <p class="pet-evo-note">${esc(petEvolutionText('bonus',{extra}))}${remaining?' '+esc(petEvolutionText('waitBonus',{remaining})):''}</p>`:
 `<small class="ui3-evolution-max">${esc(petEvolutionText('max',{cap}))}</small>`}</section>`;
}

function pets(){
 const ids=Object.keys(s.pets),busy=!!s.fight,q=petPanel(),cost=30*(s.tamingRank+1),tot=infoBeltTotals(s);
 if(!ids.includes(petSelected)){
  petSelected=s.activePet||ids[0]||null;
  if(petSelected)q.page=Math.floor(ids.indexOf(petSelected)/5);
 }
 if(q.compare&&!s.pets[q.compare])q.compare=null;
 const id=petSelected,p=s.pets[id],d=G.petDef(s,id),role=p?G.petRole(s,id):null;
 const nav=`<div class="p24-nav">${btn('Книга · '+new Set(ids.map(i=>G.petSpecies(s,i))).size+'/'+Object.keys(G.pets).length,'infoOpen:petbook')}${btn('Пояс '+s.petBelt.length+'/'+G.beltSlots(s)+'<small>'+Object.keys(tot).map(st=>p24Icon(st)+tot[st]).join('')+'</small>','infoOpen:belt')}${btn(q.tame?LosI18n.t('pet.ui.backToPets'):'Приручение','p24:tame',false,q.tame?'selected':'')}</div>`;
 if(!p||q.tame)return `<div class="p24">${nav}${!p?'<div class="panel p24-start">'+petBookArt('wolf')+'<h2>'+uiLabel("Первый спутник")+'</h2><p>'+(s.starterWolfPending===true?(LosI18n.language==='ru'?'Победи Серого волка обычным боем в Лесу пробуждения. Он присоединится без карты.':'Defeat the Gray Wolf in the Awakening Forest in a normal battle. It will join without a card.'):LosI18n.t('ui.fragment.102')+s.cards.wolf)+'</p>'+btn('На охоту','era:field')+btn('Где искать','infoOpen:petkind/wolf')+'</div>':''}<div class="panel growth-taming" id="ui21Taming"><div class="row"><h2>${uiLabel("Приручение")}</h2>${infoHelpButton("taming")}</div><div class="row growth-taming-row"><div><b>${LosI18n.t('ui.fragment.103')}${s.tamingRank}/5</b>${growthRank(s.tamingRank,5)}<small>JP ${s.jp}</small></div>${btn('Улучшить · '+cost+' JP','tamingTrain',busy||s.tamingRank>=5||s.jp<cost)}</div><small class="ui3-taming-note">${LosI18n.t('ui.fragment.104')}${s.mirror}${LosI18n.t('ui.fragment.105')}</small><div class="grid">${btn('Мои карты','era:bag')}${btn('На охоту','era:field',false,'primary')}</div>${petCardBag()}<small class="ui3-taming-note">${uiLabel("На охоте выбери монстра и нажми «Приручить» или «Зеркало».")}</small></div></div>`;
 const k=G.petSpecies(s,id),m=G.petMeta[k],rank=petTierRank(k),stage=p.stage,quality=G.Echo.petQuality(s,id).rank;
 const species=i=>G.petSpecies(s,i),level=i=>s.pets[i].lv,byLevel=(a,b)=>level(b)-level(a);
 const list=ids.filter(i=>q.filter==='all'||G.petRole(s,i)===q.filter||(G.petMeta[species(i)].style||species(i))===q.filter);
 if(q.order!=='default')list.sort(({level:byLevel,rarity:(a,b)=>petTierRank(species(b))-petTierRank(species(a))||byLevel(a,b),name:(a,b)=>G.pets[species(a)].name.localeCompare(G.pets[species(b)].name,'ru')})[q.order]);
 const pages=Math.max(1,Math.ceil(list.length/5));q.page=Math.max(0,Math.min(pages-1,q.page));
 const select=(key,label,opts)=>`<select aria-label="${esc(uiLabel(label))}" data-p24="${key}">${Object.entries(opts).map(([v,n])=>`<option value="${v}" ${q[key]===v?'selected':''}>${esc(Object.hasOwn(infoRoleNames,v)?petRoleText(v):uiLabel(n))}</option>`).join('')}</select>`;
 const collection=`<div class="p24-tools">${select('filter',LosI18n.t('pet.ui.filter'),{all:LosI18n.t('pet.ui.all')+ids.length+'/'+G.PET_LIMIT,...infoRoleNames,wolf:'Атака',skel:'Защита',fairy:'Лечение'})}${select('order','Сортировка',{default:'По порядку',level:LosI18n.t('pet.ui.sortLevel'),rarity:'Редкость',name:LosI18n.t('pet.ui.byName')})}${btn(q.compare?'Отмена':LosI18n.t('pet.ui.compare'),'p24:compare',ids.length<2,q.compare?'selected':'')}${infoHelpButton("pets")}</div>
 ${q.compare?'<small class="p24-prompt">'+uiLabel("Выберите второго питомца для сравнения")+'</small>':''}
 <div class="p24-strip">${btn('‹','p24:page:-1',!q.page).replace('<button','<button aria-label="'+LosI18n.t('pet.ui.prev')+'"')}<div>${list.slice(q.page*5,q.page*5+5).map(i=>{
 const x=s.pets[i],r=G.petRole(s,i),tag=s.echo.second===i?'II':{active:'I',farm:LosI18n.t('pet.ui.farmShort'),belt:LosI18n.t('pet.ui.beltShort'),reserve:''}[r];
 return `<button type="button" class="p24-mini ${id===i?'selected':''}" data-act="p24:pick:${i}" aria-label="${esc(displayName('pet',species(i)))} · ${petLevelText(x.lv)} · ${petRoleText(r)} · ${uiLabel(G.Echo.quality[G.Echo.petQuality(s,i).rank])}">${petArt(G.petDef(s,i),'mini',species(i),x.stage)}${cardQualityBadge(G.Echo.petQuality(s,i).rank)}<b>${tag} ${x.lv}</b></button>`;
 }).join('')||'<small>'+uiLabel("Нет совпадений")+'</small>'}</div>${btn('›','p24:page:1',q.page+1>=pages).replace('<button','<button aria-label="'+LosI18n.t('pet.ui.next')+'"')}</div>`;
 const b=infoUnity(s,id,'belt'),u=infoUnity(s,id,'active'),r=G.petRules[k];
 const stageReady=p.stage<3&&p.lv>=G.petEvolveLevel(p),canQuality=quality<3&&p.lv>=[10,35,65][quality]&&s.echo.essence>=G.Echo.upgradeCosts[quality];
 const ready=!busy&&(stageReady||canQuality),gearReady=!busy&&['weapon','armor'].some(t=>p.gear[t]<5&&s.gold>=G.petGearCost(p,t));
 const card=`<div id="petDetail" class="p24-profile" data-tier="${rank}">
 <button class="p24-portrait" data-act="infoOpen:pet/${id}" aria-label="${LosI18n.t('pet.ui.allStats')}">${petArt(d,"portrait",k,stage,true)}<span>${G.Echo.secondaryPet(s)===id?uiLabel('Призыв II'):petRoleText(role)} · ${LosI18n.t('ui.fragment.108')}${stage}</span></button>
 <div><h2>${esc(displayName('pet',k))} ${p.plus?'+'+p.plus:''}</h2><small class="p24-tier">${LosI18n.t('ui.fragment.106')}${displayPetTier(k)} · ${petLevelText(p.lv)}</small>
 <small>${esc(displayPetRole(k))}${LosI18n.t('ui.fragment.107')}<b>${uiLabel(G.Echo.quality[quality])}</b></small>
 ${bar(p.xp,G.petNeed(p),'pet')}<small>${Math.floor(p.xp)} / ${G.petNeed(p)} EXP ${p.lv>=G.petStageCap(p)?LosI18n.t('pet.ui.stageCap'):p.lv>=s.lv?LosI18n.t('pet.ui.heroCap'):''}</small>
 <button class="p24-stats" data-act="infoOpen:pet/${id}">${[['atk','Атака',Math.round(G.petAttack(s,id))],['speed',LosI18n.t('pet.ui.speed'),infoNum(r.interval)+LosI18n.t('pet.ui.secondsSuffix')],[u.stat,LosI18n.t('pet.ui.summonStat'),'+'+u.value],['belt','Пояс','+'+b.value]].map(([i,n,v])=>`<span>${p24Icon(i)}${uiLabel(n)} <b>${v}</b></span>`).join('')}</button></div></div>`;
 let pane='';
 if(q.pane==='growth')pane=petEvolutionView(id)+echoPetInfo(id)+btn(LosI18n.t('pet.ui.farm'),'era:farm',false,'full');
 else if(q.pane==='gear')pane=`<section class="ui21-pet-section" id="ui21PetGear"><h3 class="growth-section-title">${uiLabel("Экипировка существа")}</h3>${compGearView(id)}${[['weapon',LosI18n.t('pet.ui.compWeapon'),LosI18n.t('pet.ui.gearWeaponDesc')],['armor',LosI18n.t('pet.ui.compArmor'),LosI18n.t('pet.ui.gearArmorDesc')]].map(([k,n,desc])=>item(uiLabel(n)+' '+p.gear[k]+'/5',desc,'petGear:'+id+':'+k,G.petGearCost(p,k)+' 🪙',busy||p.gear[k]>=5||s.gold<G.petGearCost(p,k))).join('')}</section>`;
 else if(q.pane==='enchant')pane=`<section class="ui21-pet-section" id="ui21PetEnchant"><h3 class="growth-section-title">${LosI18n.t('ui.fragment.113')}${p.plus}/5</h3>${petEnchantView(s,id)}<small>${LosI18n.t('ui.fragment.114')}${Math.round(G.petEnchantChance(p)*100)}%${LosI18n.t('pet.ui.enchantCost',{gold:100*(p.plus+1),dust:s.petPowder})}${LosI18n.t('ui.fragment.115')}</small>${ids.filter(k=>k!==id&&G.petSpecies(s,k)===G.petSpecies(s,id)&&G.petRole(s,k)==='reserve'&&!s.echo.quality[k]&&s.echo.second!==k&&!s.pets[k].favorite&&!s.pets[k].plus&&!s.pets[k].gear.weapon&&!s.pets[k].gear.armor).map(k=>`<div class="item"><h3>${LosI18n.t('ui.fragment.112')}${k} · ${petLevelText(s.pets[k].lv)}</h3><div class="grid">${btn('Объединить','petEnchant:'+id+':'+k+':normal',busy||p.plus>=5||s.gold<100*(p.plus+1))}${btn('С защитой','petEnchant:'+id+':'+k+':protect',busy||p.plus>=5||s.gold<100*(p.plus+1)||!s.petPowder)}</div></div>`).join('')||'<p><small>'+uiLabel("Нет подходящих доноров.")+'</small></p>'}</section>`;
 else pane=petTraining24(id,q);
 return `<div class="p24">${nav}<section class="panel p24-book">${eraActivity()}${petRelayView()}${G.Echo.dualAllowed(s)?`<div class="grid"><span><small>${uiLabel("Призыв I")}</small><br><b>${s.activePet?esc(displayName('pet',G.petSpecies(s,s.activePet))):uiLabel('Свободно')}</b></span><span><small>${uiLabel("Призыв II")}</small><br><b>${G.Echo.secondaryPet(s)?esc(displayName('pet',G.petSpecies(s,G.Echo.secondaryPet(s)))):uiLabel('Свободно')}</b></span></div>`:''}${card}${collection}
 <div class="p24-roles">${[['active',LosI18n.t('pet.ui.assign.active')],['belt',LosI18n.t('pet.ui.assign.belt')],['farm',LosI18n.t('pet.ui.assign.farm')],['reserve',LosI18n.t('pet.ui.assign.reserve')]].map(([r,n])=>btn(role===r?petRoleText(r):n,'petRole:'+id+':'+r,busy||role===r||r==='belt'&&s.petBelt.length>=G.beltSlots(s),role===r?'selected':'')).join('')}</div>${G.Echo.dualAllowed(s)&&(s.echo.second===id||role==='reserve')?btn(s.echo.second===id?LosI18n.t('pet.ui.secondRecall'):LosI18n.t('pet.ui.secondSummon'),'echoSecond:'+id,busy||!!s.run||(!s.activePet&&s.echo.second!==id),'full'):''}${petReleaseControls(id)}</section>
 <div class="panel p24-sub"><div class="p24-roles">${[['skills',LosI18n.t('nav.skills')],['growth','Развитие'+(ready?' ↑':'')],['gear','Вещи'+(gearReady?' ↑':'')],['enchant',LosI18n.t('pet.ui.enchantTab',{rank:p.plus})]].map(([a,n])=>btn(n,'p24:pane:'+a,false,q.pane===a?'selected':'')).join('')}</div>${pane}</div></div>`;
}

const pmLabels={hp:'Макс. HP',mp:'Макс. MP',atk:'Атака',pet:'Урон питомца',accuracy:'Точность',castSpeed:'Скорость колдовства',attackSpeed:'Скорость атаки'};
function compGearView(id){
 const C=G.Companions,slotName={weapon:LosI18n.t('pet.ui.compWeapon'),armor:LosI18n.t('pet.ui.compArmor'),amulet:LosI18n.t('pet.ui.gearAmulet')},c=s.companions||C.blank(),busy=!!(s.fight||s.run),who=id===s.activePet?'Призыв I':id===G.Echo.secondaryPet(s)?'Призыв II':LosI18n.t('pet.ui.outOfCombat');
 return '<small>'+uiLabel(who)+''+LosI18n.t('ui.fragment.116')+'</small><small>'+esc(LosI18n.t('fate.ui.pveOnly')+' '+LosI18n.t('fate.ui.drop'))+'</small>'+Object.keys(C.slots).map(slot=>{
  const worn=c.worn[id]?.[slot],keys=Object.keys(c.bag).filter(k=>C.models[k].slot===slot).sort((a,b)=>Number(b===worn)-Number(a===worn)||C.models[b].level-C.models[a].level);
  return '<details'+(keys.length&&keys.length<3?' open':'')+'><summary>'+slotName[slot]+' · '+esc(worn?displayCompanionGearName(worn):uiLabel('Свободно'))+'</summary>'+(keys.map(k=>{
   const a=C.models[k],free=c.bag[k]-C.used(c,k),on=worn===k;
   const secondary=id===G.Echo.secondaryPet(s);
   return '<div class="info-slot">'+compIcon(k)+'<div><b style="color:'+G.rarityColors[a.rarity]+'">'+esc(displayCompanionGearName(k))+'</b><small>'+esc(petLevelText(a.level))+'</small><small class="fate-effect-desc">'+esc(fateEffectName(a.effect)+': '+fateEffectDescription(a,secondary))+'</small><small>'+esc(LosI18n.t('fate.ui.available',{n:free}))+'</small></div>'+btn(on?'Снять':LosI18n.t('pet.ui.equip'),'compGear:'+id+':'+slot+':'+(on?'off':k),busy||!on&&(!free||a.level>s.lv))+'</div>';
  }).join('')||'<small>'+uiLabel("Добыча с элит, боссов, в подземельях и разломах.")+'</small>')+'</details>';
 }).join('')+'<h3 class="growth-section-title">'+uiLabel("Улучшения")+'</h3>';
}
function compIcon(id){return '<img width="40" height="40" style="object-fit:contain" alt="" src="assets/fate/companions/'+id+'.webp">';}

function petRelayView(){
 const id=G.Echo.secondaryPet(s),q=G.Echo.relay(s,id);
 if(!q)return '';
 const n=infoNum(q.value);
 const effect=q.style==='attack'?pmText('Автоатака I раньше на ','Pet I attacks sooner by ')+n+pmText(' с','s'):
 q.style==='guard'?pmText('Откат навыка I −','Pet I cooldown −')+n+pmText(' с','s'):'+'+n+' MP';
 return '<small class="pet-relay">'+pmText('При навыке II · ','On pet II skill · ')+effect+pmText('. Усиливают эволюция II и разные роли.','. Scales with pet II evolution and different roles.')+'</small>';
}
