

const migrationReasons=new Set(['invalid','active','unwrapped','exists','sourceChanged','clock','storage']);
function migrationMessage(q){return LosI18n.t('migration.'+(migrationReasons.has(q.reason)?q.reason:'failed'));}
function legacyRaw(){try{
  const recent=localStorage.getItem(MIG.OLD),original=localStorage.getItem(MIG.ORIGINAL);
  return recent===null?original:JSON.stringify({format:'summoners-v0131-save',payload:JSON.parse(recent)});
}catch{return null;}}
function initialMigrationView(){const raw=legacyRaw(),q=raw===null?null:MIG.decode(G,raw);let damaged=false;try{damaged=localStorage.getItem(KEY)!==null&&!s;}catch{damaged=true;}
 return '<section class="panel"><h3>'+esc(LosI18n.t('migration.heading'))+'</h3>'+(!s&&journal.candidate()?btn(LosI18n.t('migration.recover'),'recoverVerified',false,'full'):'')+(damaged?'<p class="danger">'+esc(LosI18n.t('migration.damaged'))+'</p>':'')+(q?.ok?'<small>'+esc(LosI18n.t('migration.detected',{name:q.state.name,level:q.state.lv}))+'</small>'+btn(LosI18n.t('migration.transfer'),'migrateLegacy',damaged,'primary full'):q?'<small>'+esc(migrationMessage(q))+'</small>':'<small>'+esc(LosI18n.t('migration.noFile'))+'</small>')+btn(LosI18n.t('migration.importFile'),'importInitial',false,'full')+'<input id="file" type="file" accept="application/json,.json" hidden>'+(message?'<p class="danger">'+esc(message)+'</p>':'')+'</section>';}
function recoverVerified(){
  try{
    const before=localStorage.getItem(KEY);
    if(journal.read(before)||!confirm(LosI18n.t('migration.confirmRecover')))return;
    if(!journal.recover(before,Date.now()))throw Error('recovery');
    restoreOffline();render();
  }catch{message=LosI18n.t('migration.recoverFail');render()}
}
function applyMigration(raw,replace=false,legacyCopy=false){const q=MIG.commit(G,localStorage,raw,Date.now(),{replace,legacyCopy});if(!q.ok){message=migrationMessage(q);return false;}s=q.state;storageBytes=localStorage.getItem(KEY);storeOk=true;offlineReport=null;invReset();inventoryPage='gear';regionOpen=false;forgeKey=null;petSelected=null;tab='hunt';message=LosI18n.t('migration.success');return true;}

restoreOffline();

function save(){if(!s)return false;const beforeStamp=s.offlineStamp,beforeTarget=s.offlineTarget,beforeWorld=s.livingWorld,beforeChat=s.worldChat,beforeEconomy=s.worldEconomy;try{if(localStorage.getItem(KEY)!==storageBytes)throw new Error('В другом окне сохранён более новый профиль');runtime.checkpoint(s);if(battlePaused(s))s.offlineTarget=null;const next=JSON.stringify(s);journal.write(storageBytes,next);storageBytes=next;runtime.emit('saved',{backup:journal.backupOk});storeOk=true;return true}catch(e){diagnostics?.error(e);s.offlineStamp=beforeStamp;s.offlineTarget=beforeTarget;s.livingWorld=beforeWorld;s.worldChat=beforeChat;s.worldEconomy=beforeEconomy;storeOk=false;return false}}
function launchOfflineHunt(id){const snapshot={farm:s.farm,auto:s.auto,fight:s.fight,zone:s.zone,farmReason:s.farmReason,offlineStamp:s.offlineStamp,offlineTarget:s.offlineTarget,log:[...s.log]};const result=G.startOfflineHunt(s,id);if(!result.ok){message='Не запущено: '+result.reason;return false;}if(!save()){Object.assign(s,snapshot);message='Не удалось сохранить офлайн-охоту. Не закрывай игру.';return false;}try{const stored=JSON.parse(localStorage.getItem(KEY));if(stored.offlineTarget!==id||stored.offlineStamp!==s.offlineStamp||!stored.farm.offline||!stored.farm.enabled||!stored.auto)throw Error('checkpoint mismatch');}catch{Object.assign(s,snapshot);save();storeOk=false;message='Не удалось подтвердить сохранение. Не закрывай игру.';return false;}G.clearRewardReport(s);rewardExpanded=false;offlineReport=null;message='Офлайн-охота сохранена. Можно закрыть игру.';return true;}