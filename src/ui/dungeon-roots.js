const rootsText=(id,values)=>LosI18n.t('roots.ui.'+id,values);
const rootsTierName=t=>rootsText(t===2?'tier2':'tier1');
const rootsSlotName=slot=>displayName('slot',slot);
function rootsChoice(label,act,on,off=false){
 return '<button type="button" class="'+(on?'selected':'')+'" data-act="'+act+'" aria-pressed="'+on+'"'+(off?' disabled':'')+'>'+esc(label)+'</button>';
}
function rootsPreview(){
 const D=G.Roots,p=D.plan(s),locked=!!s.run||!!s.fight,level=D.tiers[2].level;
 const values={hits:D.barkLayers,cut:D.barkCut,at:D.rageAt,bonus:D.rageBonus};
 const levels=D.levels(p.tier,p.slot).join(' / ');
 return '<section class="info-block roots-preview" aria-label="'+esc(rootsText('options'))+'"><h3>'+esc(rootsText('options'))+'</h3>'+
 '<div class="roots-choices" style="--roots-columns:2" role="group" aria-label="'+esc(rootsText('difficulty'))+'">'+
 [1,2].map(t=>rootsChoice(rootsTierName(t),'rootsTier:'+t,t===p.tier,locked||!D.allowed(s,t))).join('')+'</div>'+
 '<small>'+esc(!D.allowed(s,2)?rootsText('unlock',{level}):p.tier===2?
 rootsText('scaling',{hp:Math.round((D.tiers[2].hp-1)*100),atk:Math.round((D.tiers[2].attack-1)*100)}):rootsText('standard'))+'</small>'+
 '<small class="roots-recommendation">'+esc(rootsText(p.tier===1?'prep1':'prep2'))+'</small>'+
 '<div class="roots-choices" role="group" aria-label="'+esc(rootsText('slot'))+'">'+
 D.slots.map(slot=>rootsChoice(rootsSlotName(slot),'rootsSlot:'+slot,slot===p.slot,locked)).join('')+'</div>'+
 '<p class="roots-reward-prompt">'+esc(rootsText('chosen',{slot:rootsSlotName(p.slot),levels}))+'</p>'+
 '<small>'+esc(rootsText('random'))+'</small>'+
 '<div class="roots-mechanics"><small><b>'+esc(rootsText('bark'))+'</b> '+esc(rootsText('barkDesc',{hits:values.hits,cut:values.cut}))+'</small>'+
 '<small><b>'+esc(rootsText('rage'))+'</b> '+esc(rootsText('rageDesc',{at:values.at,bonus:values.bonus}))+'</small></div></section>'+
 (s.rootsPrize?rootsRewardPanel(true):'');
}
function rootsRunLabel(){
 if(!G.Roots.active(s))return '';
 const p=s.run.roots,id=G.Roots.modifier(s);
 return '<small class="roots-run-choice">'+esc(rootsText('contract',{tier:rootsTierName(p.tier),slot:rootsSlotName(p.slot)}))+'</small>'+
 (id?'<small class="roots-run-mod">'+esc(rootsText(id==='bark'?'bark':'rage')+' '+rootsText(id==='bark'?'barkTip':'rageTip'))+'</small>':'');
}
function rootsBattleStatus(){
 const D=G.Roots,id=D.modifier(s),f=s.fight;
 if(!id)return '';
 const active=id==='bark'?f.rootsLayers>0:D.enraged(s);
 const title=id==='bark'?(active?rootsText('layers',{left:f.rootsLayers,max:D.barkLayers}):rootsText('barkGone')):
 active?rootsText('raging',{bonus:D.rageBonus}):rootsText('rageSoon',{at:D.rageAt});
 return '<div class="roots-status'+(active?' is-active':'')+'" data-roots-mod="'+id+'" data-roots-active="'+active+'"><b>'+esc(title)+'</b>'+
 '<small>'+esc(id==='bark'?active?rootsText('barkTip'):rootsText('burstNow'):rootsText('rageTip'))+'</small></div>';
}
function rootsRewardPanel(pendingOnly=false){
 if(s.fight||s.run)return '';
 const p=s.rootsPrize;
 const x=p||(!pendingOnly&&s.rewardMeta.history.flatMap(h=>h.items).find(x=>x.type==='gear'&&x.roots));
 if(!x)return '';
 const model=x.model||x.id,q=p?p.item.rarity:x.rarity;
 return '<section class="panel roots-reward" data-roots-reward="'+(p?'pending':'kept')+'"><h3>'+esc(rootsText('targetReward'))+'</h3>'+
 '<div class="roots-reward-item">'+gearArt(model,q)+'<div><b>'+esc(displayGearName(model))+'</b><small>'+esc(displayName('rarity',q)+' · '+rootsSlotName(G.gear[model].slot))+'</small></div></div>'+
 '<small>'+esc(rootsText(p?'reserved':'inBag'))+'</small>'+
 (p?btn(rootsText('claim'),'rootsClaim',s.owned.length>=G.ITEM_LIMIT,'primary full'):'')+'</section>';
}
function rootsPersist(change){
 if(!storeOk){message=rootsText('saveError');return false;}
 const before=JSON.stringify(s);
 if(!change())return false;
 if(save())return true;
 s=G.load(before);
 message=rootsText('saveError');
 return false;
}
function rootsAction(k,v){
 const D=G.Roots,active=D.active(s);
 if(k==='rootsSlot'||k==='rootsTier'){
  if(infoStack.at(-1)==='dungeon/roots')rootsPersist(()=>D.select(s,k==='rootsSlot'?'slot':'tier',k==='rootsSlot'?v:Number(v)));
 }else if(k==='rootsClaim'){
  if(rootsPersist(()=>D.claim(s))){G.clearRewardReport(s);message=rootsText('claimed');}
 }else if(k==='dungeon'&&v==='roots'){
  if(rootsPersist(()=>G.enterDungeon(s,'roots'))){worldPage='dungeon';infoStack=[];infoReturn=null;}
 }else if(active&&k==='nextRoom'){
  if(rootsPersist(()=>G.nextRoom(s)))G.clearRewardReport(s);
 }else if(active&&(k==='leaveDungeon'||k==='retreat')){
  if(confirm(LosI18n.t('confirm.leaveDungeon')))rootsPersist(()=>G.retreat(s));
 }else if(active&&['cast','potion','petcast','petmode','echoSpecial','echoSupport'].includes(k)){
  const actions={cast:()=>G.cast(s,v),potion:()=>G.potion(s),petcast:()=>G.petCast(s),
   petmode:()=>{s.petMode=s.petMode==='auto'?'manual':'auto';return true;},echoSpecial:()=>G.Echo.special(s,v),echoSupport:()=>G.Echo.support(s,G.Echo.secondaryPet(s))};
  rootsPersist(actions[k]);
 }else return false;
 render();
 return true;
}
