
let vfxState=null,vfxFight=null,vfxNumbers=[],vfxFlashes=new Map();
const vfxMotion=matchMedia('(prefers-reduced-motion: reduce)');
const vfxColors={auto:'#fff1d2',skill:'#c3a0ff',pet:'#ffad58',enemy:'#ff8585',heal:'#80edaa',shield:'#91d1ff',bleed:'#e8a2c6',word:'#c7cbd4',warn:'#ff9c6d',status:'#c4b0e8'};
function vfxRemove(n){clearTimeout(n.timer);n.animation?.cancel();n.el.remove();vfxNumbers=vfxNumbers.filter(x=>x!==n);}
function vfxClear(){document.body.classList.remove('v019-active');for(const n of [...vfxNumbers])vfxRemove(n);for(const a of vfxFlashes.values())a.cancel();vfxFlashes.clear();app.querySelectorAll('[data-vfx-shield],[data-vfx-warn]').forEach(x=>{x.removeAttribute('data-vfx-shield');x.removeAttribute('data-vfx-warn')});}
function vfxVisible(){return !!(vfxEnabled&&s&&s.fight&&tab==='hunt'&&!document.hidden&&!infoStack.length&&!battlePaused());}
function collectBattleVfx(){if(!vfxVisible()){const cleanup=vfxState||vfxFight||vfxNumbers.length||vfxFlashes.size;if(vfxState)G.vfxObserve(vfxState,false);vfxState=null;vfxFight=null;if(cleanup)vfxClear();return [];}if(vfxState!==s){if(vfxState)G.vfxObserve(vfxState,false);vfxState=s;G.vfxObserve(s,true);}if(vfxFight!==s.fight){vfxClear();vfxFight=s.fight;}return G.vfxDrain(s).filter(e=>e.fight===s.fight);}
function vfxAnchor(target){return app.querySelector('[data-vfx="'+target+'"]');}
function vfxPosition(){const rects=new Map();for(const n of vfxNumbers){const a=vfxAnchor(n.target);if(!a||!vfxVisible()){n.el.hidden=true;continue;}if(!rects.has(a))rects.set(a,a.getBoundingClientRect());const r=rects.get(a);n.el.hidden=r.bottom<0||r.top>innerHeight;const center=r.left+r.width*(n.target==='hero'?.66:.65);n.el.style.left=Math.round(Math.max(38,Math.min(innerWidth-38,center)))+'px';n.el.style.top=Math.round(r.top+10+n.slot*28)+'px';}}
function vfxFlash(el,color,critical=false){if(!el?.animate)return;const frame=el.matches('.battle-portrait')?el.closest('.battle-side')?.querySelector('.battle-name'):el;if(!frame?.animate)return;vfxFlashes.get(frame)?.cancel();const reduced=vfxMotion.matches,alpha=critical?'dd':'99';const a=frame.animate([{outline:'2px solid '+color,outlineOffset:'-2px',boxShadow:'0 0 7px '+color+alpha},{outline:'2px solid transparent',outlineOffset:'-2px',boxShadow:'0 0 0 transparent'}],{duration:reduced?150:critical?340:240,easing:'ease-out'});vfxFlashes.set(frame,a);a.onfinish=()=>{if(vfxFlashes.get(frame)===a)vfxFlashes.delete(frame);};}
const vfxPriority=n=>n.critical?4:n.kind==='word'||n.kind==='bleed'?1:2;
function vfxNumber(target,value,kind,critical=false){const a=vfxAnchor(target);if(!a)return;const same=vfxNumbers.filter(x=>x.target===target);const candidate={kind,critical};const victimOf=xs=>xs.reduce((a,b)=>vfxPriority(b)<vfxPriority(a)?b:a);if(same.length>=3){const victim=victimOf(same);if(vfxPriority(candidate)<vfxPriority(victim))return;vfxRemove(victim);}if(vfxNumbers.length>=6){const victim=victimOf(vfxNumbers);if(vfxPriority(candidate)<vfxPriority(victim))return;vfxRemove(victim);}const slot=[0,1,2].find(i=>!vfxNumbers.some(x=>x.target===target&&x.slot===i));const el=document.createElement('span');el.className='vfx-float '+kind+(critical?' critical':'');el.textContent=value;el.setAttribute('aria-hidden','true');el.style.color=vfxColors[kind]||vfxColors.auto;document.body.append(el);const n={el,target,slot,kind,critical,animation:null,timer:null};vfxNumbers.push(n);vfxPosition();const reduced=vfxMotion.matches;if(el.animate){n.animation=el.animate(reduced?[{opacity:1},{opacity:0}]:[{opacity:1,transform:'translate(-50%, 4px)'},{opacity:1,transform:'translate(-50%, -5px)',offset:.52},{opacity:0,transform:'translate(-50%, -19px)'}],{duration:reduced?280:critical?850:680,easing:'ease-out'});n.animation.onfinish=()=>vfxRemove(n);}n.timer=setTimeout(()=>vfxRemove(n),reduced?380:critical?950:780);}
function vfxSkill(e,color){const key=e.source==='pet2'&&e.skillId==='petcast'?'echoSupport':e.skillId==='petcast'?'petcast':e.skillId==='potion'?'potion':e.skillId?'cast:'+e.skillId:null;if(key)vfxFlash(app.querySelector('[data-act="'+key+'"]'),color);}
function vfxDamageKind(e){return ['pet','pet2'].includes(e.source)?'pet':e.source==='enemy'||e.target==='hero'?'enemy':e.skillId?'skill':'auto';}
function paintBattleVfx(events){document.body.classList.toggle('v019-active',vfxVisible());if(!vfxVisible())return;const hero=vfxAnchor('hero'),enemy=vfxAnchor('enemy');hero?.toggleAttribute('data-vfx-shield',s.fight.shield>0);enemy?.toggleAttribute('data-vfx-warn',s.fight.telegraph>0);vfxPosition();for(const e of events){const target=e.target==='hero'?'hero':'enemy',el=vfxAnchor(target);let kind=null,value=null,flash=false,critical=false;switch(e.type){case 'hit':case 'bossImpact':kind=vfxDamageKind(e);critical=!!e.crit;if(e.amount>0){value='−'+Math.ceil(e.amount)+(critical?'!':'');flash=kind!=='pet';}break;case 'heal':kind='heal';if(e.amount>0){value='+'+Math.ceil(e.amount);flash=true;}break;case 'shield':kind='shield';if(e.amount>0)value='+'+Math.ceil(e.amount);flash=true;break;case 'absorb':kind='shield';value='Щит −'+Math.ceil(e.amount);flash=true;break;case 'bleed':kind='bleed';if(e.amount>0)value='−'+Math.ceil(e.amount);break;case 'miss':kind='word';value='Мимо';break;case 'dodge':kind='word';value='Уклон.';break;case 'bossWarn':kind='warn';flash=true;break;case 'bossInterrupt':kind='word';value='Сбито';break;case 'castStart':vfxSkill(e,vfxColors.skill);continue;case 'status':kind='status';flash=e.status!=='bleed';break;case 'skill':{const k=e.skillId,color=['pet','pet2'].includes(e.source)?vfxColors.pet:['ward','bastion','spiritward','sig_templar'].includes(k)?vfxColors.shield:['renewal','sig_wardenpet'].includes(k)?vfxColors.heal:vfxColors.skill;vfxSkill(e,color);continue;}default:continue;}if(flash)vfxFlash(el,critical?'#ffd27c':vfxColors[kind],critical);if(value)vfxNumber(target,value,kind,critical);if(e.skillId==='potion')vfxSkill(e,vfxColors.heal);}}
function toggleVfx(){vfxEnabled=!vfxEnabled;try{localStorage.setItem('summoners-vfx-enabled-v0131',vfxEnabled?'1':'0')}catch{}vfxClear();render();}
window.addEventListener('scroll',vfxPosition,{passive:true});window.addEventListener('resize',vfxPosition);vfxMotion.addEventListener('change',vfxClear);
function pendingLootView(){const p=s.pendingLoot;if(!p)return s.echo.reserve?'<section class="panel loot-panel" role="status"><b>Добыча эпохи ждёт в резерве</b>'+btn('Открыть сумку','echoMode:relic')+'</section>':'';const g=G.gearFor(p.model),q=G.rarityOf(p.item,g);return `<section class="panel loot-panel" role="status"><h3>Ценная добыча в резерве</h3><div class="row">${gearArt(p.model,q)}<b style="color:${G.rarityColors[q]}">${esc(g.name)} · ${G.rarityNames[q]}</b></div><small>Предмет сохранён. Освободи ячейку, чтобы забрать его. Новые бои приостановлены.</small><div class="grid">${btn('Инвентарь','tab:inventory')}${btn('Забрать','claimPending',!!s.fight||s.owned.length>=G.ITEM_LIMIT)}</div></section>`;}
function raceSelectionIcon(k){const icons={shadow:['moon','#b7a1db'],dawn:['sun','#e2c17c'],wild:['leaf','#87b18c']};const [name,color]=icons[k];return pngArt('assets/ui12/race-'+k+'.webp',art(name,color,'portrait'),'portrait');}
function raceSelectionView(){
 const descriptions={
  shadow:{short:'Магия и мана',detail:'Мана +10%, сила атаки +4% до округления. Расовые умения наносят магический урон, похищают жизнь и ослабляют врага.'},
  dawn:{short:'Здоровье и защита',detail:'Максимум HP +10%, физическая защита +1. Расовые умения лечат героя, ослабляют удары и создают усиленный щит.'},
  wild:{short:'Атаки и питомцы',detail:'Базовый интервал обычных атак 1,125 вместо 1,25 сек. (кроме особых правил профессий), сила питомца +10%. Расовые умения дают яд, лечение и ускорение.'}
 };
 const entries=Object.entries(G.races);
 return '<fieldset class="race-picker"><legend>Происхождение героя</legend><div class="race-grid">'+entries.map(([k,a],i)=>'<label class="race-card" data-race="'+k+'"><input type="radio" name="race" value="'+k+'" '+(i===0?'checked':'')+' aria-describedby="race-detail-'+k+'"><span class="race-card-body"><span class="race-art">'+raceSelectionIcon(k)+'</span><b>'+esc(a.name)+'</b><small>'+esc(descriptions[k].short)+'</small><span class="race-select-mark" aria-hidden="true"></span></span></label>').join('')+'</div>'+entries.map(([k,a])=>'<div class="race-detail" data-race="'+k+'" id="race-detail-'+k+'"><b>'+esc(a.name)+'</b>'+esc(descriptions[k].detail)+'</div>').join('')+'</fieldset>';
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