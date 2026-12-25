let vfxState=null,vfxFight=null;
const vfxMotion=matchMedia('(prefers-reduced-motion: reduce)');
const vfxNodes=new Map(),vfxReactions=new Map();
const vfxAnchor=target=>app.querySelector('[data-vfx="'+target+'"]');
const battleVisible=()=>!!(s?.fight&&tab==='hunt'&&!document.hidden&&!infoStack.length&&!battlePaused());
const vfxVisible=()=>pulseMode!=='off'&&vfxEnabled&&battleVisible();
function vfxClear(){
 document.body.classList.remove('v019-active');
 for(const n of vfxNodes.values())n.remove();
 for(const a of vfxReactions.values())a.cancel();
 vfxReactions.clear();
 shadowPilotClear();
 heroAbilityClear();
}
function collectBattleVfx(){
 const prior=vfxFight;
 const events=vfxState===s&&s?G.vfxDrain(s):[];
 if(events.length&&!document.hidden&&tab==='hunt'){
  const ended=events.findLast(e=>e.type==='result');
  if(ended)sound(ended.clip,5,ended.auto);
  else pulseSound(events,!!s.auto);
 }
 if(vfxState!==s&&vfxState)G.vfxObserve(vfxState,false);
 if(prior!==s?.fight||!vfxVisible())vfxClear();
 if(prior&&prior!==s?.fight&&prior.hp<=0&&s===vfxState&&pulseMode!=='off'&&vfxEnabled&&!document.hidden&&tab==='hunt'&&!infoStack.length){
  const final=events.filter(e=>e.fight===prior);
  vfxFinalHit(final);
 }
 vfxState=battleVisible()&&(vfxEnabled||soundOn)?s:null;
 if(vfxState)G.vfxObserve(s,true);
 else if(s)G.vfxObserve(s,false);
 vfxFight=vfxState?.fight||null;
 return events.filter(e=>e.fight===vfxFight);
}
function vfxPosition(){
 const bounds=new Map();
 for(const n of vfxNodes.values()){
  const {side,el,slot}=n;
  if(side==='end')continue;
  if(!bounds.has(side))bounds.set(side,vfxAnchor(side)?.closest('.echo-portraits')?.getBoundingClientRect());
  const r=bounds.get(side);
  if(!r){n.remove();continue;}
  const pad=side==='hero'&&vfxAnchor('pet')?37:0;
  const h=r.height<156?26:32;
  const y=slot<0?r.top+4:r.bottom-h*(slot+1)-3;
  el.hidden=y<0||y+h>innerHeight||slot>=0&&y<r.top+34;
  el.style.width=Math.floor(r.width-pad-3)+'px';
  el.style.left=Math.round(r.left+pad+1)+'px';
  el.style.top=Math.round(y)+'px';
 }
}
function vfxLabel(side,content,kind,priority,tag=false){
 const key=side+(tag?'cast':'number');
 const limit=tag||pulseMode==='low'?1:3;
 const used=[...vfxNodes.values()].filter(n=>n.key===key);
 if(used.length>=limit){
  const victim=used.reduce((a,b)=>a.priority<=b.priority?a:b);
  if(priority<victim.priority)return;
  victim.remove();
 }
 const slot=tag?-1:[0,1,2].find(i=>!vfxNodes.has(key+i));
 const el=document.createElement('span'),id=key+slot;
 el.className='pulse-float '+kind.split(' ').map(k=>'pulse-'+k).join(' ');
 el.setAttribute('aria-hidden','true');
 if(tag)el.innerHTML=content;else el.textContent=content;
 const duration=vfxMotion.matches?530:tag?1120:priority>=4?920:710;
 const n={el,key,side,slot,priority,remove(){
  clearTimeout(n.timer);el.remove();if(vfxNodes.get(id)===n)vfxNodes.delete(id);
 }};
 vfxNodes.set(id,n);document.body.append(el);
 n.timer=setTimeout(n.remove,duration);
 el.style.animationDuration=duration+'ms';
}
function pulseAbility(e){
 const k=e.skillId,id=e.source==='pet2'?G.Echo.secondaryPet(s):e.source==='pet'?s.activePet:null;
 if(e.source==='enemy')return [skillArt(k==='corruption'?'curse':'cleave'),k==='corruption'?pmText('Порча разлома','Rift corruption'):pmText('Тяжёлая атака','Heavy attack')];
 if(k&&Object.hasOwn(G.skills,k))return [skillArt(k),displaySkillName(s,k)];
 if(!id)return null;
 const species=G.petSpecies(s,id);
 const special=k==='special',label=special?echoSpecialText(id):e.source==='pet2'?echoSupportedSkill(id):displayName('petSkill',species);
 return [special?echoArt(G.Echo.petStyle(species),'special'):petArt(G.pets[species],'mini',species,s.pets[id].stage),pmText('П','P')+(e.source==='pet2'?2:1)+' · '+label];
}
function pulseTag(e){
 const pair=pulseAbility(e);if(!pair)return;
 const [icon,label]=pair;
 vfxLabel(e.source==='enemy'?'enemy':'hero',icon+'<b>'+esc(label)+'</b>','cast '+e.source,e.source==='enemy'?5:e.source==='hero'?4:e.skillId==='special'?3:2,true);
}
function pulseText(e){
 const amount=Math.ceil(e.amount||0);
 if(e.type==='miss')return [pmText('Мимо','Miss'),'miss',1];
 if(e.type==='dodge')return [pmText('Уклонение','Dodge'),'dodge',2];
 if(e.type==='bossInterrupt')return [pmText('Прервано','Interrupted'),'interrupt',6];
 if(!amount)return;
 if(e.type==='heal')return ['+'+amount,'heal',3];
 if(e.type==='shield')return [pmText('Щит +','Shield +')+amount,'shield',3];
 if(e.type==='absorb')return [pmText('Щит ','Shield ')+amount,'absorb',3];
 if(e.type==='bleed')return [amount,'periodic '+(e.skillId==='curse'?'poison':e.skillId?'burn':'bleed'),1];
 if(e.type==='hit'||e.type==='bossImpact'){
  const type=e.source==='enemy'?'enemy':e.source.startsWith('pet')?'pet':e.skillId?'skill':'basic';
  return [amount+(e.crit?'!':''),type+(e.crit?' critical':''),e.crit?5:e.skillId?3:2];
 }
}
function pulseReact(el,kind,crit=false){
 if(!el?.animate||vfxMotion.matches||!vfxEnabled||pulseMode==='low')return;
 const prior=vfxReactions.get(el);
 if(prior?.priority> (crit?3:kind==='attack'?1:2))return;
 prior?.cancel();
 const dir=el.closest('.battle-enemy')?-1:1;
 const dodge=kind==='dodge',protect=kind==='absorb'||kind==='shield',heal=kind==='heal';
 const x=heal||protect?0:dir*(kind==='attack'?5:dodge?-8:crit?-6:-3);
 const y=heal?-3:dodge?-2:0;
 const glow=protect?'drop-shadow(0 0 5px #8cd5fd)':heal?'drop-shadow(0 0 5px #7ceaae)':crit?'brightness(1.27)':'brightness(1.1)';
 const a=el.animate([{translate:'0px',filter:'brightness(1)'},{translate:x+'px '+y+'px',filter:glow,offset:.28},{translate:'0px',filter:'brightness(1)'}],{duration:crit?265:kind==='heal'?300:185,easing:'ease-out'});
 a.priority=crit?3:kind==='attack'?1:2;
 vfxReactions.set(el,a);
 a.onfinish=()=>{if(vfxReactions.get(el)===a)vfxReactions.delete(el)};
}
function vfxFinalHit(events){
 const old=vfxAnchor('enemy'),r=old?.getBoundingClientRect();
 if(!r||vfxMotion.matches||r.bottom<0||r.top>innerHeight)return;
 const final=events.findLast(e=>e.target==='enemy'&&e.amount);
 const label=final&&pulseText(final);
 if(!label)return;
 // Keep the finishing damage number only. Never clone or fade the defeated enemy.
 const node=document.createElement('span');
 node.className='pulse-float '+label[1].split(' ').map(k=>'pulse-'+k).join(' ');
 node.setAttribute('aria-hidden','true');node.textContent=label[0];
 Object.assign(node.style,{left:r.left+'px',top:Math.max(r.top,r.bottom-r.height*.12-30)+'px',width:r.width+'px',animationDuration:'340ms'});
 document.body.append(node);
 const remove=()=>{clearTimeout(timer);node.remove();if(vfxNodes.get('end')?.el===node)vfxNodes.delete('end')};
 const timer=setTimeout(remove,340);
 vfxNodes.set('end',{el:node,remove,side:'end'});
}
function paintBattleVfx(events){
 pulseMilestone();
 document.body.classList.toggle('v019-active',vfxVisible());
 if(!vfxVisible())return;
 for(const e of events){
  if(pulseMode!=='low')shadowPilotEvent(e);
  const label=pulseText(e);
  if(e.type==='bossInterrupt')vfxNodes.get('enemycast-1')?.remove();
  if(label)vfxLabel(e.target,...label);
  if(['skill','bossWarn'].includes(e.type)||e.skillId==='corruption')pulseTag(e);
  if(['hit','bossImpact','skill','miss','dodge'].includes(e.type))pulseReact(vfxAnchor(e.source),'attack');
  if(['hit','bossImpact','bossInterrupt','heal','absorb','shield','dodge'].includes(e.type))pulseReact(vfxAnchor(e.target),e.type,e.crit||e.type==='bossInterrupt');
 }
 if(pulseMode!=='low')heroAbilityPaint(events);
 vfxPosition();
}
function toggleVfx(){vfxEnabled=!vfxEnabled;try{localStorage.setItem('summoners-vfx-enabled-v0131',vfxEnabled?'1':'0')}catch{}vfxClear();render();}
gameScroller.addEventListener('scroll',vfxPosition,{passive:true});window.addEventListener('resize',vfxPosition);vfxMotion.addEventListener('change',vfxClear);
function pendingLootView(){
 const tr=(ru,en)=>LosI18n.language==='ru'?ru:en,p=s.pendingLoot;
 if(!p)return s.echo.reserve?'<section class="panel loot-panel" role="status"><b>'+tr('Добыча эпохи ждёт в резерве','Echo loot is held in reserve')+'</b>'+btn(tr('Открыть сумку','Open bag'),'echoMode:relic')+'</section>':'';
 const g=G.gearFor(p.model),q=G.rarityOf(p.item,g);
 return `<section class="panel loot-panel" role="status"><h3>${tr('Добыча в резерве','Loot held in reserve')}${s.pendingLootQueue?.length?' · '+(1+s.pendingLootQueue.length):''}</h3><div class="row">${gearArt(p.model,q)}<b style="color:${G.rarityColors[q]}">${esc(displayGearName(p.model))} · ${esc(displayName('rarity',q))}</b></div>${lootProfile(g)}${lootLines(p.item,g,p.item.lines||[])}<small>${tr('Предмет сохранён. Освободи ячейку, чтобы забрать его. Новые бои приостановлены.','Your item is safe. Free up a bag slot to claim it. New battles are paused.')}</small><div class="grid">${btn('Инвентарь','tab:inventory')}${btn('Забрать','claimPending',!!s.fight||s.owned.length>=G.ITEM_LIMIT)}</div></section>`;
}
function raceSelectionIcon(k){const icons={shadow:['moon','#b7a1db'],dawn:['sun','#e2c17c'],wild:['leaf','#87b18c']};const [name,color]=icons[k];return pngArt('assets/ui12/race-'+k+'.webp',art(name,color,'portrait'),'portrait');}
function raceSelectionView(){
 const entries=Object.entries(G.races);
 return '<fieldset class="race-picker"><legend>'+esc(LosI18n.t('entry.race'))+'</legend><div class="race-grid">'+entries.map(([k,a],i)=>'<label class="race-card" data-race="'+k+'"><input type="radio" name="race" value="'+k+'" '+(i===0?'checked':'')+' aria-describedby="race-detail-'+k+'"><span class="race-card-body"><span class="race-art">'+raceSelectionIcon(k)+'</span><b>'+esc(LosI18n.t('race.'+k+'.name'))+'</b><small>'+esc(LosI18n.t('race.'+k+'.short'))+'</small><span class="race-select-mark" aria-hidden="true"></span></span></label>').join('')+'</div>'+entries.map(([k,a])=>'<div class="race-detail" data-race="'+k+'" id="race-detail-'+k+'"><b>'+esc(LosI18n.t('race.'+k+'.name'))+'</b>'+esc(LosI18n.t('race.'+k+'.detail'))+'</div>').join('')+'</fieldset>';
}

/* Read-only visual clock; no G.tick, save, RNG, action dispatch or full render. */
const SMOOTH_TARGET_FPS=60,SMOOTH_DURATION_MS=200;
let smoothTimer=null,smoothFight=null,smoothRows=new Map();
const smoothClamp=n=>Math.max(0,Math.min(1,n));
function smoothVisible(){return !!(s?.fight&&tab==='hunt'&&!document.hidden&&!infoStack.length&&!battlePaused()&&(storeOk||!rift.active(s))&&!vfxMotion.matches&&!picking);}
function smoothForget(el){el.removeAttribute('data-smooth-gauge');el.style.removeProperty('--smooth-scale');el.style.removeProperty('--smooth-target');el.style.removeProperty('--smooth-cd');}
function smoothStop(){if(smoothTimer!==null){cancelAnimationFrame(smoothTimer);smoothTimer=null;}for(const el of smoothRows.keys())smoothForget(el);smoothRows.clear();smoothFight=null;}
function smoothValue(row,now){const f=smoothClamp((now-row.at)/SMOOTH_DURATION_MS);return row.from+(row.goal-row.from)*f;}
function smoothWrite(el,row,now){const rounded=Math.round(smoothValue(row,now)*10000)/10000;
  if(row.kind==='cd'){const v=rounded+'turn';if(el.style.getPropertyValue('--smooth-cd')!==v)el.style.setProperty('--smooth-cd',v);}
  else{if(!el.hasAttribute('data-smooth-gauge'))el.setAttribute('data-smooth-gauge','');const v=String(rounded),target=(row.goal*100)+'%';if(el.style.getPropertyValue('--smooth-scale')!==v)el.style.setProperty('--smooth-scale',v);if(el.style.getPropertyValue('--smooth-target')!==target)el.style.setProperty('--smooth-target',target);}
}
function smoothFrame(now=performance.now()){
  if(!smoothVisible()||smoothFight!==s.fight){smoothStop();return false;}
  let active=false;
  for(const [el,row] of smoothRows){
    if(!el.isConnected){smoothRows.delete(el);continue;}
    if(row.from===row.goal)continue;
    smoothWrite(el,row,now);
    if(now-row.at>=SMOOTH_DURATION_MS)row.from=row.goal;
    else active=true;
  }
  return active;
}
function smoothSchedule(){
  if(smoothTimer===null)smoothTimer=requestAnimationFrame(now=>{
    smoothTimer=null;
    if(smoothFrame(now))smoothSchedule();
  });
}
function smoothSync(now=performance.now()){
  if(!smoothVisible()){smoothStop();return;}
  if(smoothFight!==s.fight){smoothStop();smoothFight=s.fight;}
  const live=new Set();
  for(const el of app.querySelectorAll('.echo-combat .battle-vital .fill,.echo-combat .battle-timing .fill,.echo-combat .battle-skill[data-cd]')){
    const kind=el.matches('.battle-skill')?'cd':el.closest('.battle-timing')?'attack':'vital';
    const raw=kind==='cd'?parseFloat(el.style.getPropertyValue('--cooldown')):parseFloat(el.style.width)/100;
    if(!Number.isFinite(raw))continue;
    const goal=smoothClamp(raw),prev=smoothRows.get(el);live.add(el);
    if(!prev||prev.kind!==kind){smoothRows.set(el,{kind,from:goal,goal,at:now});}
    else if(Math.abs(prev.goal-goal)>1e-8){
      const reset=kind==='attack'&&goal<prev.goal||kind==='cd'&&goal>prev.goal;
      smoothRows.set(el,{kind,from:reset?goal:smoothValue(prev,now),goal,at:now});
    }
    smoothWrite(el,smoothRows.get(el),now);
  }
  for(const el of smoothRows.keys())if(!live.has(el)){smoothForget(el);smoothRows.delete(el);}
  if([...smoothRows.values()].some(row=>row.from!==row.goal))smoothSchedule();
  else if(smoothTimer!==null){cancelAnimationFrame(smoothTimer);smoothTimer=null;}
}
vfxMotion.addEventListener('change',()=>smoothSync());

// Presentation only. Keep the existing queues, motion preference and effects toggles.
const pulseModes=['low','medium','high','off'];
let pulseMode='medium',pulseReward=null,pulseHighlight=null;
try{const m=localStorage.getItem('summoners-pulse-quality');if(pulseModes.includes(m))pulseMode=m}catch{}
function pulseQualitySetting(){
 const label=pmText('Качество эффектов','Effect quality');
 const names=LosI18n.language==='ru'?['Минимальное','Стандартное','Высокое','Отключены']:['Minimal','Standard','High','Off'];
 return '<label class="world-setting">'+label+'<select id="pulse-mode">'+pulseModes.map((m,i)=>'<option value="'+m+'" '+(m===pulseMode?'selected':'')+'>'+names[i]+'</option>').join('')+'</select></label>';
}
document.addEventListener('change',e=>{
 if(e.target.id!=='pulse-mode'||!pulseModes.includes(e.target.value))return;
 pulseMode=e.target.value;
 try{localStorage.setItem('summoners-pulse-quality',pulseMode)}catch{}
 vfxClear();render();window.WorldFX?.sync();
});
function pulseHighlightOnce(selector){
 if(pulseMode==='low'||pulseMode==='off'||vfxMotion.matches||!vfxEnabled||document.hidden)return;
 pulseHighlight=selector;
}
function pulseMilestone(){
 const result=s&&G.rewardReport(s)?.last;
 if(result!==pulseReward){
  pulseReward=result;
  if(result?.values?.levels>0)pulseHighlightOnce('.era-face');
  else if(result?.items?.some(x=>x.status==='kept'&&(x.rarity>=3||x.type==='boss')))pulseHighlightOnce('.loot-panel');
 }
 if(!pulseHighlight)return;
 const el=app.querySelector(pulseHighlight);pulseHighlight=null;
 if(!el?.animate||document.hidden||vfxMotion.matches||pulseMode==='off')return;
 el.animate([{boxShadow:'inset 0 0 0 #fcca8000'},{boxShadow:'inset 0 0 18px #fcca8080',offset:.27},{boxShadow:'inset 0 0 0 #fcca8000'}],{duration:680});
}
