
const G=Game,KEY='legacy-summoners-v014';let storageBytes=null;
const journal=createJournal(G,KEY,()=>localStorage);
// Stable IDs for display only: never translate the rules or serialized state.
const displayName=(kind,id)=>LosI18n.t(kind+'.'+id+'.name');
const displayMaterial=id=>Object.hasOwn(G.materials,id)?displayName('material',id):Object.hasOwn(G.storageGoods,id)?displayName('goods',id):id;
const displayGoods=id=>displayName('goods',id);
const displayGearName=id=>displayName('gear',G.gearModel(id));
const displayCompanionGearName=id=>displayName('companion',id);
const displayEnemy=e=>displayName('enemy',e.id);
const displayBattleEnemy=(e,dom)=>{if(!dom)return displayEnemy(e);if(LosI18n.language==='ru')return dom.name;if(dom.m==='lord')return displayName('enemy','lord'+dom.i);const key=dom.m==='deep'?(dom.i%10!==0&&dom.i%5===0?'deepElite':'deep'):dom.m==='elite'?'awakenedElite':'awakened';return LosI18n.t('enemy.'+key+'.name',{name:displayEnemy(e),floor:dom.i});};
const displayProfession=x=>x.spec?displayName('spec',x.spec):x.path?displayName('path',x.path):displayName('profession','novice');
const displaySkillName=(x,id)=>G.raceSlots.includes(id)?displayName('racial.'+x.race,id):displayName('skill',id);
const displaySkillOwner=a=>a.spec?displayName('spec',a.spec):a.path?displayName('path',a.path):LosI18n.t('skill.owner.common');
const petIndividual=G.individualPetSkills;
function petIndividualCd(id,mode){const v=petIndividual[id];return mode==='auto'?v.autoCd:v.manualCd;}
function petIndividualCdText(id){const v=petIndividual[id];return v.autoCd===v.manualCd?v.autoCd+' с':v.autoCd+' с (авто) / '+v.manualCd+' с (ручной)';}
function petIndividualText(id){const v=petIndividual[id];return G.petMeta[id]?.source?v.manual:v.auto===v.manual?v.auto:'Авто: '+v.auto+' Ручной: '+v.manual;}
let s=null,tab='hunt',message='',storeOk=true,picking=false,forgeKey=null,inventoryPage='gear',gearPage=0,petSelected=null,worldPage="field",shopPage="shop",regionOpen=false,petCatalogOpen=false,gearFilter="all",lastPaint=0,messageTimer=0;const app=document.querySelector('#app'),nav=document.querySelector('#nav');const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let offlineReport=null,offlineLootExpanded=false,hiddenCheckpoint=false;
function hasOfflineActivity(r){return !!r&&(r.simulated>0||['kills','gold','jp','xp','levels','crystals','souls','potions','gear','cards','market','sold','farmLevels','farmXpDelta','auraChests'].some(k=>Number.isFinite(r[k])&&r[k]>0)||Object.values(r.echo||{}).some(n=>Number.isFinite(n)&&n>0)||!!r.questsReady?.length);}
function restoreOffline(resume=false){try{const raw=localStorage.getItem(KEY),loaded=journal.read(raw);
if(!loaded){if(raw!==null)storeOk=false;return;}
if(resume&&raw!==storageBytes){storeOk=false;message='Профиль обновлён в другом окне. Открой игру заново.';return;}const now=Date.now(),target=loaded.offlineTarget,elapsed=now-(loaded.offlineStamp??now);if(resume&&s&&!target&&elapsed<5000){save();return;}if(G.Rifts.active(loaded)||loaded.rifts.last){worldPage='rifts';tab='hunt';}const paused=!target&&!G.Rifts.active(loaded)&&{fight:loaded.fight,run:loaded.run,auto:loaded.auto};
if(resume&&s)G.meterResume(s,loaded);
const report=G.settleOffline(loaded,now);
if(paused)Object.assign(loaded,paused);if(report){report.loot=(G.rewardReport(loaded)?.session?.items||[]).filter(x=>x.type!=='auraChest');if(report.auraChests>0)report.loot.push({type:'auraChest',id:'elemental',count:report.auraChests,status:'kept'});}G.clearRewardReport(loaded);if(!report&&target){if(resume&&s&&G.farmActive(s)&&s.fight.id===target){save();return;}const result=G.startOfflineHunt(loaded,target);if(!result.ok)loaded.farmReason=result.reason;}else if(resume&&s&&!target&&!report?.simulated&&!s.offlineTarget){loaded.fight=s.fight;loaded.run=s.run;loaded.auto=s.auto;}G.checkpoint(loaded,now);if(battlePaused(loaded))loaded.offlineTarget=null;const bytes=JSON.stringify(loaded);if(localStorage.getItem(KEY)!==raw)return;journal.write(raw,bytes);storageBytes=bytes;s=loaded;if(hasOfflineActivity(report)){offlineReport=report;offlineLootExpanded=false;message='';}storeOk=true;}catch(e){diagnostics?.error(e);storeOk=false;message='Не удалось проверить сохранение. Освободи место и открой игру снова.';}}