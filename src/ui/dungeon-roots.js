const rootsText=(id,values)=>LosI18n.t('roots.ui.'+id,values);
const rootsTierName=t=>rootsText(t===2?'tier2':'tier1');
const rootsSlotName=slot=>displayName('slot',slot);
function rootsChoice(label,act,on,off=false){
 return '<button type="button" class="'+(on?'selected':'')+'" data-act="'+act+'" aria-pressed="'+on+'"'+(off?' disabled':'')+'>'+esc(label)+'</button>';
}
const rootsSlotActs={roots:'rootsSlot',crypt:'cryptSlot',frostDungeon:'frostSlot'};
const rootsModNames={bark:'bark',rage:'rage',recover:'recovery',heavy:'heavy'};
const rootsModTips={bark:'barkTip',rage:'rageTip',recover:'recoverTip',heavy:'heavyTip'};
function rootsMechanic(id){
 const D=G.Roots;
 const values={
  bark:{hits:D.barkLayers,cut:D.barkCut},rage:{at:D.rageAt,bonus:D.rageBonus},
  recover:{at:D.recoverAt,hp:D.recoverHp,seconds:D.recoverTime},
  heavy:{at:D.heavyAt}
 };
 return '<small><b>'+esc(rootsText(rootsModNames[id]))+'</b> '+esc(rootsText(id+'Desc',values[id]))+'</small>';
}
function rootsPreview(id='roots'){
 const D=G.Roots,p=D.plan(s,id),locked=!!s.run||!!s.fight,level=D.tiers[2].level,standard=id==='roots',crypt=id==='crypt';
 const levels=D.levels(p.tier,p.slot,id),[first,second]=levels,mods=D.mechanics(id);
 return '<section class="info-block roots-preview" aria-label="'+esc(rootsText('options'))+'"><h3>'+esc(rootsText('options'))+'</h3>'+
 (standard?'<div class="roots-choices" style="--roots-columns:2" role="group" aria-label="'+esc(rootsText('difficulty'))+'">'+
 [1,2].map(t=>rootsChoice(rootsTierName(t),'rootsTier:'+t,t===p.tier,locked||!D.allowed(s,t))).join('')+'</div>'+
 '<small>'+esc(!D.allowed(s,2)?rootsText('unlock',{level}):p.tier===2?
 rootsText('scaling',{hp:Math.round((D.tiers[2].hp-1)*100),atk:Math.round((D.tiers[2].attack-1)*100)}):rootsText('standard'))+'</small>':'')+
 '<small class="roots-recommendation">'+esc(rootsText(standard?p.tier===1?'prep1':'prep2':crypt?'prepCrypt':id==='frostDungeon'?'prepFrost':'prepRegional',{level:G.dungeons[id].lv}))+'</small>'+
 '<div class="roots-choices" role="group" aria-label="'+esc(rootsText('slot'))+'">'+
 D.slots.map(slot=>rootsChoice(rootsSlotName(slot),(Object.hasOwn(rootsSlotActs,id)?rootsSlotActs[id]:'dungeonSlot:'+id)+':'+slot,slot===p.slot,locked)).join('')+'</div>'+
 '<p class="roots-reward-prompt">'+esc(rootsText(levels.length>2?'chosenLevels':second===undefined?'chosen':'chosenEither',{slot:rootsSlotName(p.slot),first,second,levels:levels.join(', ')}))+'</p>'+
 '<small>'+esc(rootsText('random'))+'</small>'+
 (D.keepsRare(id)?'<small>'+esc(rootsText('rareAlso'))+'</small>':'')+
 '<div class="roots-mechanics">'+mods.map(rootsMechanic).join('')+'</div></section>'+
 (s.rootsPrize?rootsRewardPanel(true):'');
}
function rootsRunLabel(){
 const D=G.Roots,p=D.contract(s.run);
 if(!p)return '';
 const id=D.modifier(s);
 return '<small class="roots-run-choice">'+esc(s.run.id==='roots'?
 rootsText('contract',{tier:rootsTierName(p.tier),slot:rootsSlotName(p.slot)}):rootsText('contractSlot',{slot:rootsSlotName(p.slot)}))+'</small>'+
 (id?'<small class="roots-run-mod">'+esc(rootsText(rootsModNames[id])+' '+rootsText(rootsModTips[id]))+'</small>':'');
}
function rootsBattleStatus(){
 const D=G.Roots,id=D.modifier(s),f=s.fight;
 if(!id)return '';
 if(id==='heavy'){
  // While preparing, the normal large combat cue and suggested controls suffice.
  if(f.telegraph>0)return '';
  const ready=f.dungeonHeavy==='ready';
  return '<div class="roots-status" data-roots-mod="heavy" data-dungeon-heavy="'+f.dungeonHeavy+'"><b>'+
   esc(rootsText(ready?'heavyReady':'heavySpent',{at:D.heavyAt}))+'</b></div>';
 }
 const recovery=id==='recover'?f.dungeonRecovery:null;
 const active=id==='bark'?f.rootsLayers>0:id==='recover'?recovery.phase==='casting':D.enraged(s);
 const title=id==='bark'?(active?rootsText('layers',{left:f.rootsLayers,max:D.barkLayers}):rootsText('barkGone')):
 id==='recover'?rootsText('recover.'+recovery.phase,{at:D.recoverAt,seconds:Math.ceil(recovery.end-f.elapsed)}):
 active?rootsText('raging',{bonus:D.rageBonus}):rootsText('rageSoon',{at:D.rageAt});
 const tip=id==='bark'?active?'barkTip':'burstNow':id==='recover'?['ready','casting'].includes(recovery.phase)?'recoverTip':null:'rageTip';
 return '<div class="roots-status'+(active?' is-active':'')+'" data-roots-mod="'+id+'" data-roots-active="'+active+'"'+
 (recovery?' data-dungeon-recovery="'+recovery.phase+'"':'')+'><b>'+esc(title)+'</b>'+
 (tip?'<small>'+esc(rootsText(tip))+'</small>':'')+'</div>';
}
function rootsRewardPanel(pendingOnly=false){
 if(s.fight||s.run)return '';
 const p=s.rootsPrize;
 const x=p||(!pendingOnly&&s.rewardMeta.history.flatMap(h=>h.items).find(x=>x.type==='gear'&&x.roots));
 if(!x)return '';
 const model=x.model||x.id,q=p?p.item.rarity:x.rarity,dungeon=G.Roots.rewardDungeon(p||x.roots);
 return '<section class="panel roots-reward" data-roots-reward="'+(p?'pending':'kept')+'"><h3>'+esc(rootsText('targetReward'))+'</h3>'+
 '<div class="roots-reward-item">'+gearArt(model,q)+'<div><b>'+esc(displayGearName(model))+'</b><small>'+esc(displayName('rarity',q)+' · '+rootsSlotName(G.gear[model].slot))+(dungeon&&dungeon!=='roots'?' · '+esc(displayName('dungeon',dungeon)):'')+'</small></div></div>'+
 '<small>'+esc(rootsText(p?'reserved':'inBag'))+'</small>'+
 (p?btn(rootsText('claim'),'rootsClaim',s.owned.length>=G.ITEM_LIMIT,'primary full'):'')+'</section>';
}
const dungeonRetryText=(id,values)=>LosI18n.t('dungeonRetry.'+id,values);
function dungeonRetryDestination(p){
 const boss=p.room===G.dungeons[p.id].rooms.length-1;
 return boss||p.reason==='room'?'inventory':'skills';
}
function dungeonRetryView(){
 const p=G.DungeonRetry.pending(s);
 if(!p||s.run||s.fight)return '';
 const dungeon=G.dungeons[p.id],e=G.enemies.find(e=>e.id===dungeon.rooms[p.room]),boss=p.room===dungeon.rooms.length-1;
 const tip=boss?(s.path==='summoner'?'summoner':'boss'):p.reason;
 return '<section class="panel roots-reward" aria-labelledby="dungeon-retry-title" data-dungeon-retry="'+p.reason+'">'+
  '<h3 id="dungeon-retry-title">'+esc(dungeonRetryText('title'))+'</h3>'+
  '<b>'+esc(displayName('dungeon',p.id)+' · '+displayEnemy(e))+'</b>'+
  '<small>'+esc(dungeonRetryText('fact.'+p.reason,{hp:p.hp}))+'</small>'+
  '<small>'+esc(dungeonRetryText('tip.'+tip))+'</small>'+
  '<div class="roots-choices" style="--roots-columns:2">'+
  btn(dungeonRetryText(dungeonRetryDestination(p)),'dungeonRetry:prep',!storeOk,'primary')+
  btn(dungeonRetryText('close'),'dungeonRetry:close',!storeOk)+'</div></section>';
}
function rootsPersist(change,restore=G.load){
 if(!storeOk){message=rootsText('saveError');return false;}
 const before=JSON.stringify(s);
 if(!change())return false;
 if(save())return true;
 s=restore(before);
 message=rootsText('saveError');
 return false;
}
function rootsAction(k,v){
 const D=G.Roots,active=D.active(s);
 const tier=k==='rootsTier', [region,slot]=k==='dungeonSlot'?v.split(':'):[], regional=D.regionalIds.includes(region);
 const planDungeon=regional?region:Object.keys(rootsSlotActs).find(id=>rootsSlotActs[id]===k);
 if(planDungeon||tier){
  const id=planDungeon||'roots';
  if(infoStack.at(-1)==='dungeon/'+id)rootsPersist(()=>D.select(s,tier?'tier':'slot',tier?Number(v):regional?slot:v,id));
 }else if(k==='dungeonRetry'){
  const p=G.DungeonRetry.pending(s);
  if(!p||s.run||s.fight||worldPage!=='dungeon'||tab!=='hunt'||!['close','prep'].includes(v))return true;
  if(rootsPersist(()=>G.DungeonRetry.dismiss(s))&&v==='prep'){
   act('tab:'+dungeonRetryDestination(p));return true;
  }
 }else if(k==='rootsClaim'){
  if(rootsPersist(()=>D.claim(s))){G.clearRewardReport(s);message=rootsText('claimed');}
 }else if(k==='dungeon'&&D.supports(v)){
  if(rootsPersist(()=>G.enterDungeon(s,v))){worldPage='dungeon';infoStack=[];infoReturn=null;}
 }else if(active&&k==='nextRoom'){
  if(rootsPersist(()=>G.nextRoom(s)))G.clearRewardReport(s);

 }else if(active&&['cast','potion','petcast','petmode','echoSpecial','echoSupport'].includes(k)){
  const actions={cast:()=>G.cast(s,v),potion:()=>G.potion(s),petcast:()=>G.petCast(s),
   petmode:()=>{s.petMode=s.petMode==='auto'?'manual':'auto';return true;},echoSpecial:()=>G.Echo.special(s,v),echoSupport:()=>G.Echo.support(s,G.Echo.secondaryPet(s))};
  rootsPersist(actions[k]);
 }else return false;
 render();
 return true;
}
