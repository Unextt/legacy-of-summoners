let safeConfirmState=null;
const safeConfirmText=(id,values)=>LosI18n.t('confirm.safe.'+id,values);
function ordinaryDungeonRun(state){
 return !!state?.run&&Object.hasOwn(G.dungeons,state.run.id)&&!G.Rifts.active(state);
}
function safeConfirmValid(q){
 if(!q||!s||s!==q.profile)return false;
 return q.kind==='reset'?!s.fight:ordinaryDungeonRun(s)&&s.run===q.run&&s.run.room===q.room&&s.fight===q.fight;
}
const safeConfirmPausesBattle=()=>safeConfirmState?.kind==='leaveDungeon'&&safeConfirmValid(safeConfirmState);
function safeConfirmView(){
 const q=safeConfirmState;
 if(!q)return '';
 const kind=q.kind,body=safeConfirmText(kind+'.body'),key=kind==='leaveDungeon'&&G.dungeons[q.run.id].requires?safeConfirmText('leaveDungeon.key'):'';
 return '<div class="inv-overlay info-overlay safe-confirm-overlay" id="safe-confirm-overlay" data-ui-window="safe-confirm/'+kind+'" data-safe-confirm="'+kind+'">'+
  '<button class="inv-backdrop" type="button" data-act="safeConfirm:cancel" tabindex="-1" aria-label="'+esc(safeConfirmText('cancel'))+'"></button>'+
  '<section class="inv-sheet info-sheet" role="alertdialog" aria-modal="true" aria-labelledby="safe-confirm-title" aria-describedby="safe-confirm-copy">'+
   '<div class="row inv-sheet-head"><h2 id="safe-confirm-title">'+esc(safeConfirmText(kind+'.title'))+'</h2></div>'+
   '<div class="inv-sheet-body info-body"><div id="safe-confirm-copy"><p>'+esc(body)+'</p>'+(key?'<p>'+esc(key)+'</p>':'')+'</div>'+
    '<div class="safe-confirm-actions">'+btn(safeConfirmText('cancel'),'safeConfirm:cancel')+
    btn(safeConfirmText(kind+'.accept'),'safeConfirm:accept',false,'safe-confirm-destructive')+'</div></div></section></div>';
}
function triggerSafeConfirm(kind,trigger){
 if(safeConfirmState||!s||infoStack.length||picking)return;
 const q={kind,trigger,profile:s,run:s.run,room:s.run?.room,fight:s.fight};
 if(!safeConfirmValid(q))return;
 safeConfirmState=q;resetBattleClock();render();
 document.querySelector('.safe-confirm-actions [data-act="safeConfirm:cancel"]')?.focus({preventScroll:true});
}
function finishSafeConfirm(action){
 const q=safeConfirmState;
 if(!q||!['accept','cancel'].includes(action))return;
 safeConfirmState=null;resetBattleClock();
 let done=false;
 if(action==='accept'&&safeConfirmValid(q)){
  done=q.kind==='reset'?resetCurrentHero():rootsPersist(()=>G.retreat(s),journal.read);
 }
 render();
 if(!done){
  [...app.querySelectorAll('button[data-act]')].find(b=>b.dataset.act===q.trigger&&!b.disabled)?.focus({preventScroll:true});
 }else if(q.kind==='reset')app.querySelector('#create input[name="name"]')?.focus({preventScroll:true});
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
