

const migrationReasons={invalid:'Файл несовместим или повреждён.',active:'Сначала открой прежнюю версию, получи офлайн-награды и заверши бой или подземелье.',unwrapped:'Для новых улучшений нужен файл экспорта новой версии.',exists:'Новый профиль уже существует. Используй явный импорт через настройки.',sourceChanged:'Старое сохранение изменилось. Повтори выбор.',clock:'Проверь время устройства.',storage:'Не удалось записать сохранение. Прежний профиль оставлен без изменений.'};
function migrationMessage(q){return migrationReasons[q.reason]||'Импорт не выполнен.';}
function legacyRaw(){try{
  const recent=localStorage.getItem(MIG.OLD),original=localStorage.getItem(MIG.ORIGINAL);
  return recent===null?original:JSON.stringify({format:'summoners-v0131-save',payload:JSON.parse(recent)});
}catch{return null;}}
function initialMigrationView(){const raw=legacyRaw(),q=raw===null?null:MIG.decode(G,raw);let damaged=false;try{damaged=localStorage.getItem(KEY)!==null&&!s;}catch{damaged=true;}
 return '<section class="panel"><h3>Перенос сохранения</h3>'+(!s&&journal.candidate()?btn('Восстановить проверенную копию','recoverVerified',false,'full'):'')+(damaged?'<p class="danger">Новый профиль не удалось прочитать. Не создавай героя поверх него; импортируй резервную копию.</p>':'')+(q?.ok?'<small>'+esc(q.state.name)+' · ур. '+q.state.lv+' · прежний профиль найден. Будет создана копия.</small>'+btn('Перенести профиль V0.13 / V0.13.1','migrateLegacy',damaged,'primary full'):q?'<small>'+esc(migrationMessage(q))+'</small>':'<small>Можно импортировать ранее экспортированный файл.</small>')+btn('Импорт из файла','importInitial',false,'full')+'<input id="file" type="file" accept="application/json,.json" hidden>'+(message?'<p class="danger">'+esc(message)+'</p>':'')+'</section>';}
function recoverVerified(){
  try{
    const before=localStorage.getItem(KEY);
    if(journal.read(before)||!confirm('Восстановить проверенную копию? Время после неё не будет засчитано повторно.'))return;
    if(!journal.recover(before,Date.now()))throw Error('recovery');
    restoreOffline();render();
  }catch{message='Нет доступа к копии. Проверь место или импортируй файл.';render()}
}
function applyMigration(raw,replace=false,legacyCopy=false){const q=MIG.commit(G,localStorage,raw,Date.now(),{replace,legacyCopy});if(!q.ok){message=migrationMessage(q);return false;}s=q.state;storageBytes=localStorage.getItem(KEY);storeOk=true;offlineReport=null;invReset();inventoryPage='gear';regionOpen=false;forgeKey=null;petSelected=null;tab='hunt';message='Сохранение перенесено. Исходная версия не изменена.';return true;}

restoreOffline();

function save(){if(!s)return false;const beforeStamp=s.offlineStamp,beforeTarget=s.offlineTarget,beforeWorld=s.livingWorld,beforeChat=s.worldChat,beforeEconomy=s.worldEconomy;try{if(localStorage.getItem(KEY)!==storageBytes)throw new Error('В другом окне сохранён более новый профиль');runtime.checkpoint(s);if(battlePaused(s))s.offlineTarget=null;const next=JSON.stringify(s);journal.write(storageBytes,next);storageBytes=next;runtime.emit('saved',{backup:journal.backupOk});storeOk=true;return true}catch(e){diagnostics?.error(e);s.offlineStamp=beforeStamp;s.offlineTarget=beforeTarget;s.livingWorld=beforeWorld;s.worldChat=beforeChat;s.worldEconomy=beforeEconomy;storeOk=false;return false}}
function launchOfflineHunt(id){const snapshot={farm:s.farm,auto:s.auto,fight:s.fight,zone:s.zone,farmReason:s.farmReason,offlineStamp:s.offlineStamp,offlineTarget:s.offlineTarget,log:[...s.log]};const result=G.startOfflineHunt(s,id);if(!result.ok){message='Не запущено: '+result.reason;return false;}if(!save()){Object.assign(s,snapshot);message='Не удалось сохранить офлайн-охоту. Не закрывай игру.';return false;}try{const stored=JSON.parse(localStorage.getItem(KEY));if(stored.offlineTarget!==id||stored.offlineStamp!==s.offlineStamp||!stored.farm.offline||!stored.farm.enabled||!stored.auto)throw Error('checkpoint mismatch');}catch{Object.assign(s,snapshot);save();storeOk=false;message='Не удалось подтвердить сохранение. Не закрывай игру.';return false;}G.clearRewardReport(s);rewardExpanded=false;offlineReport=null;message='Офлайн-охота сохранена. Можно закрыть игру.';return true;}