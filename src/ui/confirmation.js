let safeConfirmState=null;
const safeConfirmText=(id,values)=>LosI18n.t('confirm.safe.'+id,values);
function ordinaryDungeonRun(state){
 return !!state?.run&&Object.hasOwn(G.dungeons,state.run.id)&&!G.Rifts.active(state);
}
// A career is permanent. Never silently accept a choice when native dialogs are blocked.
function confirmCareer(action,id){
 if(!s||s.fight||safeConfirmState||picking||infoStack.length||tab!=='skills'||!['path','spec'].includes(action))return;
 const option=[...app.querySelectorAll('button.profession-pick:not(:disabled)')].find(b=>b.dataset.act===action+':'+id);
 if(option)showSafeConfirm({kind:'career',profile:s,trigger:option.dataset.act,action,id,path:s.path});
}
function confirmPetEvolution(id){
 if(!s||safeConfirmState||picking||infoStack.length||tab!=='pets'||petSelected!==id||petPanel().pane!=='growth'||!petEvolutionReady(s,id))return;
 const p=s.pets[id];
 showSafeConfirm({kind:'petEvolve',profile:s,trigger:'petEvolve:'+id,id,stage:p.stage,level:p.lv});
}
function safeConfirmValid(q){
 if(!q||s!==q.profile)return false;
 if(q.kind==='import')return !s||!s.fight&&!s.run&&!s.offlineTarget;
 if(q.kind==='recover')return !s;
 if(!s)return false;
 if(q.kind==='riftExact'||q.kind==='lootLine'){
  const r=q.kind==='riftExact'?G.Loot32.exactQuote(s,q.id,q.index,q.key):G.Loot32.quote(s,q.id,q.mode,q.index,[],q.family);
  return tab==='inventory'&&inventoryPage==='gear'&&invSelected===q.id&&invForge&&forgeMode==='reforge'&&
   s.items[q.id]===q.item&&r&&r.gold===q.cost.gold&&r.count===q.cost.count&&r.mat===q.cost.mat&&r.marks===q.cost.marks&&
   s.gold>=r.gold&&s[r.mat]>=r.count&&(s.rifts?.legendMarks??0)>=(r.marks??0);
 }
 if(q.kind==='cardExchange'){
  const quote=G.skillCardExchangeQuote(s,q.id,q.rank);
  return storeOk&&infoStack.at(-1)==='skill/'+q.id&&previewCardRank===q.rank&&quote?.ready&&quote.cost===q.cost;
 }
 if(q.kind==='inventory')return tab==='inventory'&&inventoryPage==='gear';
 if(q.kind==='sellRift')return !s.fight&&!s.run&&rift.stone(s,q.stone.id)===q.stone&&!q.stone.training&&!q.stone.stored&&rift.salePrice(q.stone)===q.gold;
 if(q.kind==='leaveRift')return G.Rifts.active(s)&&s.run===q.run&&s.run.room===q.room&&s.fight===q.fight;
 if(q.kind==='petEvolve')return tab==='pets'&&petPanel().pane==='growth'&&petSelected===q.id&&petEvolutionReady(s,q.id)&&s.pets[q.id].stage===q.stage&&s.pets[q.id].lv===q.level;
 if(q.kind==='career')return !s.fight&&s.path===q.path&&!s.spec&&(q.action==='path'?!s.path&&Object.hasOwn(G.paths,q.id):G.paths[s.path]?.specs.includes(q.id));
 return q.kind==='reset'?!s.fight:ordinaryDungeonRun(s)&&s.run===q.run&&s.run.room===q.room&&s.fight===q.fight;
}
const safeConfirmPausesBattle=()=>['leaveDungeon','leaveRift'].includes(safeConfirmState?.kind)&&safeConfirmValid(safeConfirmState);
const riftExitPending=()=>safeConfirmState?.kind==='leaveRift'&&safeConfirmValid(safeConfirmState);
function safeConfirmView(){
 const q=safeConfirmState;
 if(!q)return '';
 const kind=q.kind,importing=kind==='import',recovering=kind==='recover',replace=importing&&q.expected!==null;
 const label=kind==='inventory'?invConfirmKind[q.action]:kind;
 const body=kind==='inventory'?LosI18n.t('confirm.'+label,q.params):kind==='sellRift'?LosI18n.t('confirm.sellRift',{gold:q.gold}):kind==='leaveRift'?LosI18n.t(q.run.phase==='surge'?'confirm.leaveRiftSurge':'confirm.leaveRift'):kind==='career'?LosI18n.t('confirm.'+q.action,{name:displayName(q.action,q.id)}):kind==='riftExact'?safeConfirmText('riftExact.body',{
  oldProperty:displayName('lootStat',q.item.lines[q.index].key),property:displayName('lootStat',q.key),gold:q.cost.gold,
  material:displayMaterial(q.cost.mat),count:q.cost.count,marks:q.cost.marks
 }):kind==='lootLine'?safeConfirmText('lootLine.body',{
  property:displayName('lootStat',q.item.lines[q.index].key),gold:q.cost.gold,material:displayMaterial(q.cost.mat),count:q.cost.count
 }):kind==='cardExchange'?safeConfirmText('cardExchange.body',{name:displaySkillName(s,q.id),rank:q.rank,cost:q.cost}):kind==='petEvolve'?safeConfirmText('petEvolve.body',{name:displayName('pet',G.petSpecies(s,q.id)),current:petEvolutionStages[q.stage],next:petEvolutionStages[q.stage+1],jp:Math.max(0,q.level-G.petEvolveLevel(s.pets[q.id]))}):safeConfirmText(kind+(replace?'.replace':'.body')),key=kind==='leaveDungeon'&&G.dungeons[q.run.id].requires?safeConfirmText('leaveDungeon.key'):'';
 const locksLine=(kind==='riftExact'||kind==='lootLine'&&q.mode==='swap')&&q.item.replaceLine===undefined;
 const summary=importing||recovering?safeConfirmText('import.profile',{name:q.name,level:q.level}):'';
 return '<div class="inv-overlay info-overlay safe-confirm-overlay" id="safe-confirm-overlay" data-ui-window="safe-confirm/'+kind+'" data-safe-confirm="'+kind+'">'+
  '<button class="inv-backdrop" type="button" data-act="safeConfirm:cancel" tabindex="-1" aria-label="'+esc(safeConfirmText('cancel'))+'"></button>'+
  '<section class="inv-sheet info-sheet" role="alertdialog" aria-modal="true" aria-labelledby="safe-confirm-title" aria-describedby="safe-confirm-copy">'+
   '<div class="row inv-sheet-head"><h2 id="safe-confirm-title">'+esc(safeConfirmText(label+'.title'))+'</h2></div>'+
   '<div class="inv-sheet-body info-body"><div id="safe-confirm-copy">'+(summary?'<p class="save-import-profile"><b>'+esc(summary)+'</b></p>':'')+'<p>'+esc(body)+'</p>'+(key?'<p>'+esc(key)+'</p>':'')+(locksLine?'<p>'+esc(safeConfirmText('lootLine.lock'))+'</p>':'')+'</div>'+
    '<div class="safe-confirm-actions">'+btn(safeConfirmText('cancel'),'safeConfirm:cancel')+
    btn(safeConfirmText(label+(replace?'.replaceAccept':'.accept')),'safeConfirm:accept',false,(kind==='career'||kind==='petEvolve'||kind==='cardExchange'||(kind==='riftExact'||kind==='lootLine')||importing&&!replace||recovering)?'primary':'safe-confirm-destructive')+'</div></div></section></div>';
}
function triggerSafeConfirm(kind,trigger){
 if(safeConfirmState||!s||infoStack.length||picking)return;
 showSafeConfirm({kind,trigger,profile:s,run:s.run,room:s.run?.room,fight:s.fight});
}
function showSafeConfirm(q){
 if(safeConfirmState||!safeConfirmValid(q))return;
 if(q.kind==='import'||q.kind==='recover'){clearTimeout(messageTimer);message='';}
 safeConfirmState=q;resetBattleClock();render();
 document.querySelector('.safe-confirm-actions [data-act="safeConfirm:cancel"]')?.focus({preventScroll:true});
}
function finishSafeConfirm(action){
 const q=safeConfirmState;
 if(!q||!['accept','cancel'].includes(action))return;
 safeConfirmState=null;resetBattleClock();
 let done=false;
 if(q.kind==='import'){
  if(action==='cancel')message=LosI18n.t('migration.cancel');
  else if(safeConfirmValid(q))done=applyMigration(q.raw,q.expected!==null,false,q.expected);
 }else if(q.kind==='recover'){
  if(action==='accept'&&safeConfirmValid(q))done=applyVerifiedRecovery(q);
 }else if(q.kind==='inventory'){
  if(action==='accept'&&safeConfirmValid(q))done=applyInventoryConfirm(q);
 }else if(q.kind==='cardExchange'){
  if(action==='accept'&&safeConfirmValid(q)){
   let received;
   done=marketAtomic(()=>!!(received=G.skillCardExchange(s,q.id,q.rank)),'');
   if(done){
    message=LosI18n.t('cards.exchange.received',{name:displaySkillName(s,received),rank:q.rank});
   }
  }
 }else if(q.kind==='lootLine'){
  if(action==='accept'&&safeConfirmValid(q))done=marketAtomic(()=>G.Loot32.offer(s,q.id,q.mode,q.index,[],q.family),LosI18n.t('forge.ui.singleSaved'));
 }else if(q.kind==='riftExact'){
  if(action==='accept'&&safeConfirmValid(q))done=marketAtomic(()=>G.Loot32.exactOffer(s,q.id,q.index,q.key),LosI18n.t('forge.legend.saved'));
 }else if(q.kind==='sellRift'){
  if(action==='accept'&&safeConfirmValid(q))done=riftAtomic(()=>rift.sell(s,q.stone.id));
 }else if(q.kind==='leaveRift'){
  if(action==='accept'&&safeConfirmValid(q)){
   done=rootsPersist(()=>G.retreat(s),journal.read);
   if(done)gameScroller.scrollTo(0,0);else message=safeConfirmText('transaction.failed');
  }
 }else if(q.kind==='petEvolve'){
  if(action==='accept'&&safeConfirmValid(q)){
   done=rootsPersist(()=>G.evolvePet(s,q.id),journal.read);
   if(done)pulseHighlightOnce('.p24 .panel');
   if(!done)message=safeConfirmText('transaction.failed');
  }
 }else if(q.kind==='career'){
  if(action==='accept'&&safeConfirmValid(q)){
   done=rootsPersist(()=>q.action==='path'?G.changePath(s,q.id):G.specialize(s,q.id),journal.read);
   if(!done&&!storeOk)message=safeConfirmText('career.failed');
  }
 }else if(action==='accept'&&safeConfirmValid(q)){
  done=q.kind==='reset'?resetCurrentHero():rootsPersist(()=>G.retreat(s),journal.read);
 }
 render();
 if(!done){
  [...app.querySelectorAll('button[data-act]')].find(b=>b.dataset.act===q.trigger&&!b.disabled)?.focus({preventScroll:true});
 }else if(q.kind==='reset')app.querySelector('#create input[name="name"]')?.focus({preventScroll:true});
 else if(q.kind==='inventory')(app.querySelector('[data-act="invBulk"]')||nav.querySelector('[data-act="tab:inventory"]'))?.focus({preventScroll:true});
 else if(q.kind==='riftExact'||q.kind==='lootLine')app.querySelector('[data-act="lootForge:take"]')?.focus({preventScroll:true});
 else if(q.kind==='cardExchange') (app.querySelector('.card-exchange button:not(:disabled)')||app.querySelector('.skill-card-ranks .selected'))?.focus({preventScroll:true});
 else if(q.kind==='leaveRift')nav.querySelector('[data-act="tab:hunt"]')?.focus({preventScroll:true});
 else if(q.kind==='petEvolve')app.querySelector('#pet-evolution-title')?.focus({preventScroll:true});
 else if(q.kind==='career')app.querySelector('[data-act="era:growth:job"]')?.focus({preventScroll:true});
 else if(q.kind==='import'||q.kind==='recover')nav.querySelector('[data-act="tab:hunt"]')?.focus({preventScroll:true});
}
function safeConfirmKeydown(e){
 if(!safeConfirmState||!['Escape','Tab'].includes(e.key))return false;
 if(e.key==='Escape'){e.preventDefault();finishSafeConfirm('cancel');}
 else{
  const [first,last]=document.querySelectorAll('.safe-confirm-actions button');
  const current=document.activeElement,outside=current!==first&&current!==last;
  if(outside||e.shiftKey&&current===first||!e.shiftKey&&current===last){
   e.preventDefault();(e.shiftKey?last:first)?.focus();
  }
 }
 e.stopImmediatePropagation();
 return true;
}
