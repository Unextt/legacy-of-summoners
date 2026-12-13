// Synchronous, transient projections. No state references or replay queue.
export function createRuntime(game,{random=()=>Math.random(),now=()=>Date.now(),onError=()=>{}}={}){
  const listeners=new Set();
  let prior=null,seq=0;
  function emit(type,fields={}){
    const event=Object.freeze({type,seq:++seq,...fields});
    for(const fn of listeners)try{fn(event)}catch(error){onError(error)}
  }
  function observe(s,effects=[]){
    if(!s||!listeners.size){prior=null;return}
    const current={fight:s.fight,lv:s.lv,xp:s.xp,items:s.owned.length,
      gear:game.equipped(s).join(','),world:s.livingWorld.cursor,phase:s.fight?.riftPhase,
      pets:Object.keys(s.pets).length,stages:Object.values(s.pets).reduce((a,p)=>a+p.stage,0),
      quests:Object.values(s.questState).filter(q=>q.status==='claimed').length};
    const old=prior;prior=current;
    if(old?.fight!==current.fight){
      if(old?.fight)emit('battle.end',{id:old.fight.id});
      if(current.fight)emit('battle.start',{id:current.fight.id});
    }
    if(old){
      for(const field of ['lv','xp','items','gear','world','phase','pets','stages','quests'])
        if(old[field]!==current[field])emit('changed.'+field,{value:current[field]});
    }
    for(const e of effects)emit('fx.'+e.type,{source:e.source,target:e.target,skill:e.skillId,
      critical:!!(e.crit??e.critical),amount:e.value??e.amount});
  }
  return Object.freeze({observe,emit,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    step(s){game.tick(s,random,.25)},settle(s){return game.settleOffline(s,now(),random)},
    checkpoint(s){return game.checkpoint(s,now())}});
}
