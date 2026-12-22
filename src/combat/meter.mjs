// rules
// Keep aggregates out of the save, including while simulating offline hunts.
const meterSessions=new WeakMap(),meterFights=new WeakMap(),meterDuels=new WeakMap();
function meterSession(s){
 if(!meterSessions.has(s))meterSessions.set(s,{last:null,series:null});
 return meterSessions.get(s);
}
function meterNew(id,elapsed=0){
 return {id,offset:elapsed,seconds:0,total:0,hero:0,pet:0,pet2:0,ordinary:0,dot:0,
  maxCrit:0,crits:0,hits:0,misses:0,received:0,healed:0,absorbed:0,peak:0,skills:{},recent:[]};
}
function meterStart(s){
 const f=s.fight;
 if(!f)return null;
 if(!meterFights.has(f))meterFights.set(f,{data:meterNew(f.id,f.elapsed),hp:s.hp,context:null,bleed:null,auto:!!s.auto});
 return meterFights.get(f);
}
function meterSync(s){
 const m=meterStart(s);if(!m)return null;
 const d=m.data;
 d.seconds=s.fight.elapsed-d.offset;
 // Sync at every HP loss, event, read and finish. Exclude overheal and post-win recovery.
 d.healed+=Math.max(0,s.hp-m.hp);
 m.hp=s.hp;
 m.auto||=!!s.auto;
 return m;
}
function meterStrike(d,source,key,n,crit,dot=false){
 d.total+=n;d[source]+=n;
 if(dot)d.dot+=n;
 else if(key!=='signature'){
  d.hits++;
  if(crit){d.crits++;d.maxCrit=Math.max(d.maxCrit,n)}
 }
 if(key)d.skills[key]=(d.skills[key]||0)+n;else d.ordinary+=n;
 // Trailing three seconds, including the first instant. At most 13 quarter-second bins.
 const last=d.recent.at(-1),at=Math.floor(d.seconds*4);
 if(last?.at===at)last.n+=n;else d.recent.push({at,n});
 while(d.recent[0].at<=at-12)d.recent.shift();
 d.peak=Math.max(d.peak,d.recent.reduce((sum,row)=>sum+row.n,0)/3);
}
function meterEvent(s,f,e){
 if(s.fight!==f)return;
 const m=meterSync(s),d=m.data;
 const key=k=>k==='petcast'&&e.speciesId?'petcast@'+e.speciesId:k==='special'?'special@'+e.source:k;
 if(e.type==='miss')d.misses++;
 if(e.type==='hit'&&e.target==='enemy')meterStrike(d,e.source,key(e.skillId),e.amount,e.crit);
 if(e.type==='bleed'){
  const cause=e.skillId?{source:e.skillId.startsWith('fate:')?e.source:'hero',skillId:e.skillId}:m.bleed;
  meterStrike(d,cause?.source||'hero',cause?.speciesId&&cause.skillId==='petcast'?'petcast@'+cause.speciesId:cause?.skillId||'bleed',e.amount,false,true);
 }
}
function meterSnapshot(d){
 if(!d)return null;
 const {recent,...row}=d;
 return {...row,skills:{...d.skills},dps:d.seconds>0?d.total/d.seconds:null};
}
function meterFinish(s,result){
 const m=meterSync(s);if(!m||m.done)return;
 m.done=true;
 const state=meterSession(s),d=m.data;
 d.result=result;state.last=meterSnapshot(d);
 if(m.auto&&!s.run&&!s.fight.tame){
  const series=state.series??={battles:0,wins:0,seconds:0,total:0,hero:0,pet:0,pet2:0};
  series.battles++;if(result==='Победа')series.wins++;
  for(const key of ['seconds','total','hero','pet','pet2'])series[key]+=d[key];
 }
}
function battleReport(s){
 const m=meterSync(s),{series,last}=meterSession(s);
 return {current:meterSnapshot(m?.data),last:last&&{...last,skills:{...last.skills}},
  series:series&&{...series,dps:series.seconds?series.total/series.seconds:null}};
}
// Resume only after the journal has verified the same profile bytes.
function meterResume(previous,loaded){
 const prior=meterSessions.get(previous);
 if(prior)meterSessions.set(loaded,{last:prior.last,series:prior.series&&{...prior.series}});
 const active=meterFights.get(previous?.fight);
 if(active&&loaded.fight&&loaded.fight.id===previous.fight.id&&loaded.fight.elapsed===previous.fight.elapsed){
  meterFights.set(loaded.fight,{...active,data:{...active.data,skills:{...active.data.skills},recent:active.data.recent.map(x=>({...x}))}});
 }
}
function resetBattleSeries(s){meterSession(s).series=null}
function meterAcceptDuel(s,frames){
 const row=meterDuels.get(frames);
 if(!row)return;
 meterSession(s).last=row;
 meterDuels.delete(frames);
}
export {meterResume,meterStart,meterSync,meterEvent,meterFinish,battleReport,resetBattleSeries,meterNew,meterStrike,meterSnapshot,meterAcceptDuel,meterDuels};
