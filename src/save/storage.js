

const migrationReasons=new Set(['invalid','active','unwrapped','exists','sourceChanged','clock','storage']);
function migrationMessage(q){return LosI18n.t('migration.'+(migrationReasons.has(q.reason)?q.reason:'failed'));}
function legacyRaw(){try{
  const recent=localStorage.getItem(MIG.OLD),original=localStorage.getItem(MIG.ORIGINAL);
  return recent===null?original:JSON.stringify({format:'summoners-v0131-save',payload:JSON.parse(recent)});
}catch{return null;}}
function initialMigrationView(){const raw=legacyRaw(),q=raw===null?null:MIG.decode(G,raw);let damaged=false;try{damaged=localStorage.getItem(KEY)!==null&&!s;}catch{damaged=true;}
 return '<section class="panel"><h3>'+esc(LosI18n.t('migration.heading'))+'</h3>'+(!s&&journal.candidate()?btn(LosI18n.t('migration.recover'),'recoverVerified',false,'full'):'')+(damaged?'<p class="danger">'+esc(LosI18n.t('migration.damaged'))+'</p>':'')+(q?.ok?'<small>'+esc(LosI18n.t('migration.detected',{name:q.state.name,level:q.state.lv}))+'</small>'+btn(LosI18n.t('migration.transfer'),'migrateLegacy',damaged,'primary full'):q?'<small>'+esc(migrationMessage(q))+'</small>':'<small>'+esc(LosI18n.t('migration.noFile'))+'</small>')+btn(LosI18n.t('migration.importFile'),'importInitial',false,'full')+'<input id="file" type="file" accept="application/json,.json" hidden>'+(message?'<p class="danger">'+esc(message)+'</p>':'')+'</section>';}
function recoverVerified(){
  if(s||safeConfirmState)return;
  try{
    const expected=localStorage.getItem(KEY),raw=journal.candidate(),backup=journal.read(raw);
    if(journal.read(expected)){message=LosI18n.t('migration.recoverChanged');render();return;}
    if(!backup)throw Error('recovery backup unavailable');
    showSafeConfirm({kind:'recover',trigger:'recoverVerified',profile:s,expected,raw,
      name:Array.from(backup.name).slice(0,48).join(''),level:backup.lv});
  }catch{message=LosI18n.t('migration.recoverFail');render()}
}
function applyVerifiedRecovery(q){
  try{
    if(localStorage.getItem(KEY)!==q.expected||localStorage.getItem(journal.backup)!==q.raw){
      message=LosI18n.t('migration.recoverChanged');return false;
    }
    const recovered=journal.recover(q.expected,Date.now(),q.raw);
    if(!recovered)throw Error('recovery');
    restoreOffline(false,recovered);
    if(!s||!storeOk){
      if(localStorage.getItem(KEY)!==recovered){message=LosI18n.t('migration.recoverChanged');return false;}
      throw Error('recovery could not load');
    }
    message=LosI18n.t('migration.recoverSuccess');return true;
  }catch{message=LosI18n.t('migration.recoverFail');return false;}
}
function applyMigration(raw,replace=false,legacyCopy=false,expected){
 const q=MIG.commit(G,localStorage,raw,Date.now(),{replace,legacyCopy,expected});
 if(!q.ok){message=expected!==undefined&&q.reason==='sourceChanged'?LosI18n.t('migration.currentChanged'):migrationMessage(q);return false;}
 s=q.state;storageBytes=q.bytes;storeOk=true;offlineReport=null;invReset();inventoryPage='gear';regionOpen=false;forgeKey=null;petSelected=null;tab='hunt';
 if(expected!==undefined){infoStack=[];infoReturn=null;worldPage='field';message=LosI18n.t('migration.fileSuccess');}
 else message=LosI18n.t('migration.success');
 return true;
}
let saveImportPicker=null;
const saveImportBusy=()=>!!saveImportPicker||safeConfirmState?.kind==='import';
function cancelSaveImport(input){
 if(!saveImportPicker||input&&saveImportPicker.input!==input)return false;
 saveImportPicker=null;picking=false;
 return true;
}
function startSaveImport(trigger){
 if(safeConfirmState||saveImportPicker?.reading)return;
 if(s&&(s.fight||s.run||s.offlineTarget)){message=LosI18n.t('migration.currentActive');render();return;}
 const input=document.querySelector('#file');
 if(!input)return;
 try{
  const expected=localStorage.getItem(KEY);
  if(s&&expected!==storageBytes){message=LosI18n.t('migration.currentChanged');render();return;}
  saveImportPicker={input,expected,trigger,profile:s,reading:false};
  picking=true;input.value='';input.click();
 }catch{
  cancelSaveImport();
  message=migrationMessage({reason:'storage'});render();
 }
}
async function readSaveImport(input){
 const q=saveImportPicker,file=input.files?.[0];
 if(!q||q.input!==input||q.reading)return;
 if(!file){cancelSaveImport(input);return;}
 q.reading=true;input.value='';
 try{
  const raw=await file.text();
  if(saveImportPicker!==q)return;
  if(s!==q.profile||localStorage.getItem(KEY)!==q.expected){
   message=LosI18n.t('migration.currentChanged');
  }else{
   const checked=MIG.decode(G,raw);
   if(!checked.ok)message=migrationMessage(checked);
   else{
    cancelSaveImport(input);
    showSafeConfirm({kind:'import',trigger:q.trigger,profile:q.profile,expected:q.expected,raw,
      name:Array.from(checked.state.name).slice(0,48).join(''),level:checked.state.lv});
    return;
   }
  }
 }catch{
  if(saveImportPicker!==q)return;
  message=migrationMessage({reason:'invalid'});
 }
 cancelSaveImport(input);render();
}

restoreOffline();

function save(){if(!s)return false;const beforeStamp=s.offlineStamp,beforeTarget=s.offlineTarget,beforeWorld=s.livingWorld,beforeChat=s.worldChat,beforeEconomy=s.worldEconomy;try{if(localStorage.getItem(KEY)!==storageBytes)throw new Error('В другом окне сохранён более новый профиль');runtime.checkpoint(s);if(battlePaused(s))s.offlineTarget=null;const next=JSON.stringify(s);journal.write(storageBytes,next);storageBytes=next;runtime.emit('saved',{backup:journal.backupOk});storeOk=true;return true}catch(e){diagnostics?.error(e);s.offlineStamp=beforeStamp;s.offlineTarget=beforeTarget;s.livingWorld=beforeWorld;s.worldChat=beforeChat;s.worldEconomy=beforeEconomy;storeOk=false;return false}}
// Reset only the current journal. Keep the current view and every other key if storage rejects the operation.
function resetCurrentHero(){
 const expected=storageBytes;
 let backup=null,removed=false;
 try{
  if(localStorage.getItem(KEY)!==expected){message=safeConfirmText('reset.stale');return false;}
  backup=localStorage.getItem(journal.backup);
  localStorage.removeItem(journal.backup);removed=true;
  if(localStorage.getItem(KEY)!==expected)throw Error('Profile changed before reset');
  localStorage.removeItem(KEY);
 }catch{
  try{if(removed&&backup!==null&&localStorage.getItem(KEY)===expected&&localStorage.getItem(journal.backup)===null)localStorage.setItem(journal.backup,backup);}catch{}
  message=safeConfirmText('reset.failed');return false;
 }
 s=null;storageBytes=null;message='';offlineReport=null;invReset();inventoryPage='gear';regionOpen=false;petCatalogOpen=false;forgeKey=null;petSelected=null;
 return true;
}
function launchOfflineHunt(id){const snapshot={farm:s.farm,auto:s.auto,fight:s.fight,zone:s.zone,farmReason:s.farmReason,offlineStamp:s.offlineStamp,offlineTarget:s.offlineTarget,log:[...s.log]};const result=G.startOfflineHunt(s,id);if(!result.ok){message=LosI18n.t('offline.ui.failed',{reason:offlineReasonText(result.reason)});return false;}if(!save()){Object.assign(s,snapshot);message=LosI18n.t('offline.ui.saveFailed');return false;}try{const stored=JSON.parse(localStorage.getItem(KEY));if(stored.offlineTarget!==id||stored.offlineStamp!==s.offlineStamp||!stored.farm.offline||!stored.farm.enabled||!stored.auto)throw Error('checkpoint mismatch');}catch{Object.assign(s,snapshot);save();storeOk=false;message=LosI18n.t('offline.ui.unconfirmed');return false;}G.clearRewardReport(s);rewardExpanded=false;offlineReport=null;message=LosI18n.t('offline.ui.saved');return true;}