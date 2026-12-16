

/* R13.1 — PET BOOK UI ONLY (begin). No persistent fields. */
const petBookStates=new WeakMap(),petBookPageSize=6;
const petBookRoleNames={atk:'Атака',def:'Защита',hp:'HP'};
const petBookStyles={wolf:'Атака',skel:'Защита',fairy:'Лечение'};
function petBookState(x=s){let q=petBookStates.get(x);if(!q){q={filter:'all',page:0,mode:'species',picks:[]};petBookStates.set(x,q);}return q;}
function petBookCount(x,k){return Object.keys(x.pets).filter(id=>G.petSpecies(x,id)===k).length;}
function petBookSource(x,k){const m=G.petMeta[k],d=G.pets[k],enemies=G.enemies.filter(e=>e.pet===k),market=Object.entries(G.tradeGoods).filter(([,v])=>v.pet===k);const offer=G.petShopQuote(x,k);return {enemies,shop:offer.price,offer,market,drop:d.drop??.22,tame:G.tamingChance(x,k),baseTame:d.chance,cards:x.cards[k]||0,owned:petBookCount(x,k)};}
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
function petBookSelectLabel(mode,id){const q=petBookNormalize(),selected=q.mode===mode&&q.picks.includes(id);return btn(selected?'✓ В сравнении':'+ Сравнить','petBookPick:'+mode+':'+id,false,'petbook-pick '+(selected?'selected':''));}
function petBookView(){
 const q=petBookNormalize(),m=petBookList(),owned=Object.keys(G.pets).filter(k=>petBookCount(s,k)>0).length;
 return '<div class="petbook-summary"><b>'+owned+' / '+Object.keys(G.pets).length+''+LosI18n.t('ui.fragment.93')+'</b><small>'+uiLabel("Показаны только существа, которыми ты владеешь сейчас, а не история приручений.")+'</small></div><div class="petbook-filters">'+[['all','Все'],['owned','Есть'],['missing','Нет']].map(([k,n])=>btn(n,'petBookFilter:'+k,false,q.filter===k?'selected':'')).join('')+'</div><div class="petbook-grid">'+m.ids.map(k=>{const d=G.pets[k],meta=G.petMeta[k],a=petBookSource(s,k);return '<article class="petbook-card" data-rarity="'+petTierRank(k)+'"><button type="button" class="petbook-open" data-act="infoOpen:petkind/'+k+'" aria-label="'+esc(displayName('pet',k)+' — сведения')+'">'+petBookArt(k)+'<b>'+esc(displayName('pet',k))+'</b><small>'+esc(displayPetTier(k))+'</small><small>'+esc(displayPetRole(k))+' · '+(a.owned?'Есть: '+a.owned:'Нет')+'</small><small>'+LosI18n.t('ui.fragment.94')+''+a.cards+' · '+infoNum(a.tame*100)+'%</small></button>'+petBookSelectLabel('species',k)+'</article>';}).join('')+(m.ids.length?'':'<p class="muted petbook-empty">'+uiLabel("В этой категории пока нет существ.")+'</p>')+'</div>'+(m.pages>1?'<div class="petbook-pages">'+btn('‹','petBookPage:prev',m.page===0)+'<small>'+(m.page+1)+' / '+m.pages+' · '+m.total+''+LosI18n.t('ui.fragment.95')+'</small>'+btn('›','petBookPage:next',m.page+1>=m.pages)+'</div>':'')+btn('Сравнение · '+(q.mode==='species'?q.picks.length:0)+'/2','infoOpen:petcompare',false,'full primary')+'<small>'+uiLabel("Выбери два вида для равных условий. Для сравнения своих экземпляров открой характеристики питомца.")+'</small>';
}
function petBookDetail(k){
 if(!Object.hasOwn(G.pets,k))return '<p>'+uiLabel("Вид недоступен.")+'</p>';
 const a=petBookSource(s,k),d=G.pets[k],m=G.petMeta[k],v=petBookPreview(s,'species',k);
 return '<div class="info-profile petbook-detail"><div class="info-art">'+petBookArt(k)+'</div><div><h3>'+esc(displayName('pet',k))+'</h3><small>'+esc(displayPetTier(k))+' · '+esc(v.role)+'</small><small>'+LosI18n.t('ui.fragment.96')+''+a.owned+' · карт '+a.cards+'</small></div></div><div class="info-block"><h3>'+uiLabel("Получение карты")+'</h3>'+a.enemies.map(e=>'<div class="petbook-source"><div><b>'+esc(displayEnemy(e))+'</b><small>'+esc(displayName('zone',e.zone))+' · ур. '+e.lv+' · '+(G.openZone(s,e.zone)?'Открыто':'Закрыто')+'</small></div>'+btn('Сведения','infoOpen:monster/'+e.id,false)+'</div>').join('')+infoRow('Шанс карты за победу',infoNum(a.drop*100)+'%')+infoRow('Торговец',a.shop===null?'Не продаётся':a.shop+' золота'+(a.offer.unlocked?'':' · закрыто'))+(a.offer.requirement?infoRow('Условия покупки',a.offer.requirement):'')+(a.market.length?infoRow('Аукцион NPC',m.source?'1 за цикл с ур. '+a.enemies[0].lv+' в открытой области'+(a.enemies[0].boss?' после победы над боссом':''):'Карта доступна в каталоге'):'')+infoRow('Приручение · базовое',infoNum(a.baseTame*100)+'%')+infoRow('С твоим мастерством '+s.tamingRank+'/5',infoNum(a.tame*100)+'%')+'<small>'+uiLabel("Приручение требует победы над источником и пустую карту. Зеркало защищает карту при неудаче после победы.")+'</small></div><div class="info-block"><h3>'+uiLabel("Характеристики · расчётный образец")+'</h3><small>'+LosI18n.t('ui.fragment.11')+''+v.p.lv+' · Э'+v.p.stage+''+LosI18n.t('ui.fragment.97')+'</small>'+infoRow('Атака вида',v.base)+infoRow('Атака питомца до защиты и крита',infoNum(v.raw))+infoRow('Интервал обычных атак',infoNum(v.interval)+' с')+infoRow('Навык',v.skill)+infoRow('Перезарядка',v.cdText)+'<small>'+esc(v.effect)+'</small>'+infoRow('Единство при призыве',petBookRoleNames[v.unity]+' +'+v.active)+infoRow('Единство в поясе',petBookRoleNames[v.unity]+' +'+v.belt)+'</div><div class="info-block"><h3>'+uiLabel("Развитие")+'</h3>'+infoRow('Следующая эволюция',v.p.stage<3?'с ур. '+G.petEvolveLevel(v.p):'Максимальная')+infoRow('Предел стадии / героя',G.petStageCap(v.p)+' / '+s.lv)+infoRow('Опыт до следующего уровня',v.p.lv>=Math.min(s.lv,G.petStageCap(v.p))?'Предел':G.petNeed(v.p))+'<small>'+uiLabel("Это образец, не создаёт питомца и не тратит ресурсы.")+'</small></div>'+petBookSelectLabel('species',k)+btn('Открыть сравнение','infoOpen:petcompare',false,'full');
}
function petBookCompare(){
 const q=petBookNormalize(),picks=q.picks.map(id=>petBookPreview(s,q.mode,id)).filter(Boolean);
 const pickList=q.mode==='species'?petSpeciesOrder():Object.keys(s.pets);
 const names=v=>displayName('pet',v.species)+(v.owned&&v.id.includes('_')?' #'+v.id.split('_').at(-1):'');
 const row=(n,fn)=>'<div class="petbook-compare-row"><small>'+esc(n)+'</small>'+picks.map(v=>'<b>'+esc(String(fn(v)))+'</b>').join('')+'</div>';
 return '<div class="petbook-filters">'+btn('Виды','petBookMode:species',false,q.mode==='species'?'selected':'')+btn('Мои питомцы','petBookMode:owned',false,q.mode==='owned'?'selected':'')+'</div><small>'+esc(q.mode==='species'?'Равные условия: уровень героя, стандартная стадия, без развития.':'Фактические уровни, эволюция, обучение и экипировка. Каждый по отдельности в активном слоте.')+''+LosI18n.t('ui.fragment.98')+'</small><details data-ui-detail="pet-compare-'+q.mode+'" '+(picks.length<2?'open':'')+'><summary>'+uiLabel("Выбор участников")+'</summary><div class="petbook-options">'+pickList.map(id=>{const k=q.mode==='species'?id:G.petSpecies(s,id),p=s.pets[id],n=displayName('pet',k)+(q.mode==='owned'?' #'+(id.includes('_')?id.split('_').at(-1):'0')+' · ур. '+p.lv:'');return btn((q.picks.includes(id)?'✓ ':'')+esc(n),'petBookPick:'+q.mode+':'+id,false,q.picks.includes(id)?'selected':'');}).join('')+(pickList.length?'':'<small>'+uiLabel("Нет приручённых питомцев.")+'</small>')+'</div></details><div class="row"><small>'+LosI18n.t('ui.fragment.99')+''+picks.length+''+LosI18n.t('ui.fragment.100')+'</small>'+btn('Сброс','petBookClear',!picks.length)+'</div>'+(picks.length===2?'<div class="petbook-compare"><div class="petbook-compare-row petbook-compare-head"><small>'+uiLabel("Параметр")+'</small>'+picks.map(v=>'<div>'+(v.owned?petArt(G.pets[v.species],'tile',v.species,v.p.stage,true):petBookArt(v.species,'tile'))+'<b>'+esc(names(v))+'</b></div>').join('')+'</div>'+row('Уровень / Э / +',v=>v.p.lv+' / '+v.p.stage+' / '+v.p.plus)+row('Роль',v=>v.role)+row('Атака вида',v=>v.base)+row('Атака до защиты и крита',v=>infoNum(v.raw))+row('Интервал',v=>infoNum(v.interval)+' с')+row('Урон/с*',v=>infoNum(v.dps))+row('Единство · активный',v=>petBookRoleNames[v.unity]+' +'+v.active)+row('Единство · пояс',v=>petBookRoleNames[v.unity]+' +'+v.belt)+row('HP героя',v=>infoNum(v.heroHp))+row('АТК героя',v=>infoNum(v.heroAtk))+row('ЗАЩ героя',v=>infoNum(v.heroDef))+row('Навык',v=>v.skill)+row('Перезарядка',v=>v.cdText)+'</div>'+picks.map(v=>'<div class="info-block"><h3>'+esc(names(v))+' · '+esc(v.skill)+'</h3><small>'+esc(v.effect)+'</small></div>').join('')+'<small>'+uiLabel("*Расчётная обычная атака / интервал, без защиты, крита, навыка и времени боя. Фактический урон отличается.")+'</small>':'<p class="muted">'+LosI18n.t('ui.fragment.101')+''+(q.mode==='species'?'вида':'экземпляра')+'.</p>')+btn('К книге','infoOpen:petbook',false,'full');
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
 return '<div class="info-block pet-enchant-preview"><b>'+(isMax?'Максимальное зачарование':'Текущие параметры → после успешного зачарования')+'</b>'+
 '<small>'+uiLabel("Каждый уровень добавляет 8% к базовой силе атаки, 6% к базовой силе навыка и 1 единицу к основе единства (5 здоровья, если единство повышает здоровье). Бонусы складываются с эволюцией и обучением.")+'</small>'+
 infoRow('Базовая атака питомца',fmt(...q.attack))+
 infoRow('Множитель силы навыка',fmt(q.skill[0]*100,q.skill[1]*100,'%'))+
 infoRow('Единство · '+infoStatNames[q.unity[0].stat]+' (основной призыв)',unityText(...q.unity))+
 infoRow('Единство · '+infoStatNames[q.belt[0].stat]+' (пояс)',unityText(...q.belt))+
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
 const fields=[['skill','Активный',art],['power','Сила','power'],['unity','Единство','unity']];
 if(m.instinct)fields.push(['instinct','Инстинкт','pack']);
 const cap=G.petTrainCap(p),cost=k=>G.petTrainCost(p,k),ok=k=>G.petCanTrain(s,id,k);
 const a=q.skill,b=infoUnity(s,id,'belt'),live=infoUnity(s,id,'active');
 const text={skill:[displayName('petSkill',k)+' · '+petIndividualCdText(k),petIndividualText(k)],power:[LosI18n.t('pet.training.power'),LosI18n.t('pet.training.powerDesc')],unity:[LosI18n.t('pet.training.unity',{stat:uiLabel(p24Stats[b.stat])}),p.lv<3?LosI18n.t('pet.training.unlock'):LosI18n.t('pet.training.unityDesc',{summoned:live.value,belt:b.value})],instinct:m.instinct?[LosI18n.t('pet.training.instinct'),displayPetInstinct(k)+'. '+uiLabel('Только в основном призыве.')]:null}[a];
 const active=a==='skill',canTrain=a&&a!=='instinct';
 return `<section class="p24-learn" id="ui21PetTrain"><div class="p24-talents ${m.instinct?'p24-four':''}">${fields.map(([key,label,icon])=>btn(p24Icon(icon)+'<span>'+uiLabel(label)+'<b>'+(key==='instinct'?LosI18n.t('pet.training.passive'):p.training[key]+'/'+cap+(ok(key)?' ↑':''))+'</b></span>','p24:skill:'+key,false,a===key?'selected':'')).join('')}</div>
 ${text?`<div class="p24-skill"><div><strong>${esc(uiLabel(text[0]))}</strong>${eraFold('talent-'+id+'-'+a,'Эффект', '<small>'+esc(uiLabel(text[1]))+'</small>')}</div>
 ${canTrain?btn(p.training[a]===cap?'Макс.':a==='unity'&&p.lv<3?'Ур. 3':'↑ '+cost(a)+' JP','petTrain:'+id+':'+a,!ok(a),'primary'):''}</div>`:''}
 <div class="p24-mode"><b>${p.jp} JP · Э${p.stage}</b>${active?'<small>'+(m.source&&m.style!=='wolf'?esc(LosI18n.t('pet.training.autoHp')):LosI18n.t('pet.training.skillScale'))+'</small>':''}${btn(s.petMode==='auto'?'Навык · авто':'Навык · вручную','petmode',false,s.petMode==='auto'?'selected':'')}</div></section>`;
}
function pets(){
 const ids=Object.keys(s.pets),busy=!!s.fight,q=petPanel(),cost=30*(s.tamingRank+1),tot=infoBeltTotals(s);
 if(!ids.includes(petSelected)){
  petSelected=s.activePet||ids[0]||null;
  if(petSelected)q.page=Math.floor(ids.indexOf(petSelected)/5);
 }
 if(q.compare&&!s.pets[q.compare])q.compare=null;
 const id=petSelected,p=s.pets[id],d=G.petDef(s,id),role=p?G.petRole(s,id):null;
 const nav=`<div class="p24-nav">${btn('Книга · '+new Set(ids.map(i=>G.petSpecies(s,i))).size+'/'+Object.keys(G.pets).length,'infoOpen:petbook')}${btn('Пояс '+s.petBelt.length+'/'+G.beltSlots(s)+'<small>'+Object.keys(tot).map(st=>p24Icon(st)+tot[st]).join('')+'</small>','infoOpen:belt')}${btn(q.tame?'К питомцам':'Приручение','p24:tame',false,q.tame?'selected':'')}</div>`;
 if(!p||q.tame)return `<div class="p24">${nav}${!p?'<div class="panel p24-start">'+petBookArt('wolf')+'<h2>'+uiLabel("Первый спутник")+'</h2><p>'+LosI18n.t('ui.fragment.102')+''+s.cards.wolf+'</p>'+btn('На охоту','era:field')+btn('Где искать','infoOpen:petkind/wolf')+'</div>':''}<div class="panel growth-taming" id="ui21Taming"><div class="row"><h2>${uiLabel("Приручение")}</h2>${infoHelpButton("taming")}</div><div class="row growth-taming-row"><div><b>${LosI18n.t('ui.fragment.103')}${s.tamingRank}/5</b>${growthRank(s.tamingRank,5)}<small>JP ${s.jp}</small></div>${btn('Улучшить · '+cost+' JP','tamingTrain',busy||s.tamingRank>=5||s.jp<cost)}</div><small class="ui3-taming-note">${LosI18n.t('ui.fragment.104')}${s.mirror}${LosI18n.t('ui.fragment.105')}</small><div class="grid">${btn('Мои карты','era:bag')}${btn('На охоту','era:field',false,'primary')}</div>${petCardBag()}<small class="ui3-taming-note">${uiLabel("На охоте выбери монстра и нажми «Приручить» или «Зеркало».")}</small></div></div>`;
 const k=G.petSpecies(s,id),m=G.petMeta[k],rank=petTierRank(k),stage=p.stage,quality=G.Echo.petQuality(s,id).rank;
 const species=i=>G.petSpecies(s,i),level=i=>s.pets[i].lv,byLevel=(a,b)=>level(b)-level(a);
 const list=ids.filter(i=>q.filter==='all'||G.petRole(s,i)===q.filter||(G.petMeta[species(i)].style||species(i))===q.filter);
 if(q.order!=='default')list.sort(({level:byLevel,rarity:(a,b)=>petTierRank(species(b))-petTierRank(species(a))||byLevel(a,b),name:(a,b)=>G.pets[species(a)].name.localeCompare(G.pets[species(b)].name,'ru')})[q.order]);
 const pages=Math.max(1,Math.ceil(list.length/5));q.page=Math.max(0,Math.min(pages-1,q.page));
 const select=(key,label,opts)=>`<select aria-label="${label}" data-p24="${key}">${Object.entries(opts).map(([v,n])=>`<option value="${v}" ${q[key]===v?'selected':''}>${n}</option>`).join('')}</select>`;
 const collection=`<div class="p24-tools">${select('filter','Фильтр',{all:'Все '+ids.length+'/'+G.PET_LIMIT,...infoRoleNames,wolf:'Атака',skel:'Защита',fairy:'Лечение'})}${select('order','Сортировка',{default:'По порядку',level:'Уровень',rarity:'Редкость',name:'Имя'})}${btn(q.compare?'Отмена':'Сравнить','p24:compare',ids.length<2,q.compare?'selected':'')}${infoHelpButton("pets")}</div>
 ${q.compare?'<small class="p24-prompt">'+uiLabel("Выберите второго питомца для сравнения")+'</small>':''}
 <div class="p24-strip">${btn('‹','p24:page:-1',!q.page).replace('<button','<button aria-label="Назад по коллекции"')}<div>${list.slice(q.page*5,q.page*5+5).map(i=>{
 const x=s.pets[i],r=G.petRole(s,i),tag=s.echo.second===i?'II':{active:'I',farm:'Ф',belt:'Б',reserve:''}[r];
 return `<button type="button" class="p24-mini ${id===i?'selected':''}" data-act="p24:pick:${i}" aria-label="${esc(G.petDef(s,i).name)} · ур. ${x.lv} · ${infoRoleNames[r]} · ${G.Echo.quality[G.Echo.petQuality(s,i).rank]}">${petArt(G.petDef(s,i),'mini',species(i),x.stage)}${cardQualityBadge(G.Echo.petQuality(s,i).rank)}<b>${tag} ${x.lv}</b></button>`;
 }).join('')||'<small>'+uiLabel("Нет совпадений")+'</small>'}</div>${btn('›','p24:page:1',q.page+1>=pages).replace('<button','<button aria-label="Вперёд по коллекции"')}</div>`;
 const b=infoUnity(s,id,'belt'),u=infoUnity(s,id,'active'),r=G.petRules[k];
 const stageReady=p.stage<3&&p.lv>=G.petEvolveLevel(p),canQuality=quality<3&&p.lv>=[10,35,65][quality]&&s.echo.essence>=G.Echo.upgradeCosts[quality];
 const ready=!busy&&(stageReady||canQuality),gearReady=!busy&&['weapon','armor'].some(t=>p.gear[t]<5&&s.gold>=G.petGearCost(p,t));
 const card=`<div id="petDetail" class="p24-profile" data-tier="${rank}">
 <button class="p24-portrait" data-act="infoOpen:pet/${id}" aria-label="Все характеристики">${petArt(d,"portrait",k,stage,true)}<span>${G.Echo.secondaryPet(s)===id?'Призыв II':infoRoleNames[role]} · Э${stage}</span></button>
 <div><h2>${esc(displayName('pet',k))} ${p.plus?'+'+p.plus:''}</h2><small class="p24-tier">${LosI18n.t('ui.fragment.106')}${displayPetTier(k)} · ур. ${p.lv}</small>
 <small>${esc(displayPetRole(k))}${LosI18n.t('ui.fragment.107')}<b>${uiLabel(G.Echo.quality[quality])}</b></small>
 ${bar(p.xp,G.petNeed(p),'pet')}<small>${Math.floor(p.xp)} / ${G.petNeed(p)} EXP ${p.lv>=G.petStageCap(p)?'· лимит стадии':p.lv>=s.lv?'· лимит героя':''}</small>
 <button class="p24-stats" data-act="infoOpen:pet/${id}">${[['atk','Атака',Math.round(G.petAttack(s,id))],['speed','Темп',String(r.interval).replace('.',',')+' с'],[u.stat,'Призыв','+'+u.value],['belt','Пояс','+'+b.value]].map(([i,n,v])=>`<span>${p24Icon(i)}${n} <b>${v}</b></span>`).join('')}</button></div></div>`;
 let pane='';
 if(q.pane==='growth')pane=`<div class="ui3-evolution ui21-pet-section"><h3 class="growth-section-title">${LosI18n.t('ui.fragment.111')}${infoHelpButton("evolution")}</h3><div class="ui3-evolution-track" aria-label="Стадия ${p.stage} из 3">${[1,2,3].map(n=>`<div class="ui3-evolution-step ${n===p.stage?'current':n<p.stage?'done':'future'}">${petArt(d,'mini',G.petSpecies(s,id),n)}<span>${LosI18n.t('ui.fragment.108')}${n}${n===p.stage?' · сейчас':n<p.stage?' ✓':''}</span></div>`).join('')}</div>${p.stage<3?`<div class="ui3-evolution-action"><small>${LosI18n.t('ui.fragment.109')}${G.petEvolveLevel(p)}. До ${G.petStageCap(p)}${LosI18n.t('ui.fragment.110')}</small>${btn('Эволюционировать','petEvolve:'+id,busy||p.lv<(G.petEvolveLevel(p)))}</div>`:'<small class="ui3-evolution-max">'+uiLabel("Максимальная эволюция.")+'</small>'}</div>${echoPetInfo(id) + btn("Ферма и автоохота","era:farm",false,"full")}`;
 else if(q.pane==='gear')pane=`<section class="ui21-pet-section" id="ui21PetGear"><h3 class="growth-section-title">${uiLabel("Экипировка существа")}</h3>${compGearView(id)}${[['weapon','Оружие','+3 базовой атаки за ранг'],['armor','Броня','+1 защиты хозяина за ранг; усиливает заслон скелета']].map(([k,n,desc])=>item(n+' '+p.gear[k]+'/5',desc,'petGear:'+id+':'+k,G.petGearCost(p,k)+' 🪙',busy||p.gear[k]>=5||s.gold<G.petGearCost(p,k))).join('')}</section>`;
 else if(q.pane==='enchant')pane=`<section class="ui21-pet-section" id="ui21PetEnchant"><h3 class="growth-section-title">${LosI18n.t('ui.fragment.113')}${p.plus}/5</h3>${petEnchantView(s,id)}<small>${LosI18n.t('ui.fragment.114')}${Math.round(G.petEnchantChance(p)*100)}% · цена ${100*(p.plus+1)} золота · порошков ${s.petPowder}${LosI18n.t('ui.fragment.115')}</small>${ids.filter(k=>k!==id&&G.petSpecies(s,k)===G.petSpecies(s,id)&&G.petRole(s,k)==='reserve'&&!s.echo.quality[k]&&s.echo.second!==k&&!s.pets[k].favorite&&!s.pets[k].plus&&!s.pets[k].gear.weapon&&!s.pets[k].gear.armor).map(k=>`<div class="item"><h3>${LosI18n.t('ui.fragment.112')}${k} · ур. ${s.pets[k].lv}</h3><div class="grid">${btn('Объединить','petEnchant:'+id+':'+k+':normal',busy||p.plus>=5||s.gold<100*(p.plus+1))}${btn('С защитой','petEnchant:'+id+':'+k+':protect',busy||p.plus>=5||s.gold<100*(p.plus+1)||!s.petPowder)}</div></div>`).join('')||'<p><small>'+uiLabel("Нет подходящих доноров.")+'</small></p>'}</section>`;
 else pane=petTraining24(id,q);
 return `<div class="p24">${nav}<section class="panel p24-book">${eraActivity()}${G.Echo.dualAllowed(s)?`<div class="grid"><span><small>${uiLabel("Призыв I")}</small><br><b>${s.activePet?esc(displayName('pet',G.petSpecies(s,s.activePet))):'Свободно'}</b></span><span><small>${uiLabel("Призыв II")}</small><br><b>${G.Echo.secondaryPet(s)?esc(displayName('pet',G.petSpecies(s,G.Echo.secondaryPet(s)))):'Свободно'}</b></span></div>`:''}${card}${collection}
 <div class="p24-roles">${[['active','Призвать'],['belt','В пояс'],['farm','На ферму'],['reserve','В резерв']].map(([r,n])=>btn(role===r?infoRoleNames[r]:n,'petRole:'+id+':'+r,busy||role===r||r==='belt'&&s.petBelt.length>=G.beltSlots(s),role===r?'selected':'')).join('')}</div>${G.Echo.dualAllowed(s)&&(s.echo.second===id||role==='reserve')?btn(s.echo.second===id?'Отозвать второй призыв':'Призвать вторым','echoSecond:'+id,busy||!!s.run||(!s.activePet&&s.echo.second!==id),'full'):''}${petReleaseControls(id)}</section>
 <div class="panel p24-sub"><div class="p24-roles">${[['skills','Навыки'],['growth','Развитие'+(ready?' ↑':'')],['gear','Вещи'+(gearReady?' ↑':'')],['enchant','Чары +'+p.plus]].map(([a,n])=>btn(n,'p24:pane:'+a,false,q.pane===a?'selected':'')).join('')}</div>${pane}</div></div>`;
}

const pmLabels={hp:'Макс. HP',mp:'Макс. MP',atk:'Атака',pet:'Урон питомца',accuracy:'Точность',castSpeed:'Скорость колдовства',attackSpeed:'Скорость атаки'};
function compEffectText(a){
 if(a.effect==='petShield')return 'Щит от навыка этого питомца: +'+infoNum(a.pct)+'% к добавляемой прочности. Сам предмет щит не создаёт.';
 if(a.effect==='petHeal')return 'Лечение от навыка этого питомца: +'+infoNum(a.pct)+'% к восстановленному здоровью.';
 const guard=a.effect.endsWith('Guard');
 return displayName('fateEffect',a.effect)+(guard?' · ':' +')+infoNum(guard?a.pct/2:a.pct)+'%';
}
function compGearView(id){
 const C=G.Companions,c=s.companions||C.blank(),busy=!!(s.fight||s.run),who=id===s.activePet?'Призыв I':id===G.Echo.secondaryPet(s)?'Призыв II':'Вне боя';
 return '<small>'+who+''+LosI18n.t('ui.fragment.116')+'</small>'+Object.entries(C.slots).map(([slot,name])=>{
  const worn=c.worn[id]?.[slot],keys=Object.keys(c.bag).filter(k=>C.models[k].slot===slot).sort((a,b)=>Number(b===worn)-Number(a===worn)||C.models[b].level-C.models[a].level);
  return '<details'+(keys.length&&keys.length<3?' open':'')+'><summary>'+name+' · '+esc(C.models[worn]?.name||'Свободно')+'</summary>'+(keys.map(k=>{
   const a=C.models[k],free=c.bag[k]-C.used(c,k),on=worn===k;
   return '<div class="info-slot">'+compIcon(k)+'<div><b style="color:'+G.rarityColors[a.rarity]+'">'+esc(displayCompanionGearName(k))+'</b><small>'+LosI18n.t('ui.fragment.11')+''+a.level+' · '+esc(compEffectText(a))+' · свободно '+free+'</small></div>'+btn(on?'Снять':'Надеть','compGear:'+id+':'+slot+':'+(on?'off':k),busy||!on&&(!free||a.level>s.lv))+'</div>';
  }).join('')||'<small>'+uiLabel("Добыча с элит, боссов, в подземельях и разломах.")+'</small>')+'</details>';
 }).join('')+'<h3 class="growth-section-title">'+uiLabel("Улучшения")+'</h3>';
}
function compIcon(id){return '<img width="40" height="40" style="object-fit:contain" alt="" src="assets/fate/companions/'+id+'.webp">';}
