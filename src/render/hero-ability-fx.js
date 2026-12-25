// Closed A/B preview. Dictionaries carry art direction; this layer never
// pays for, applies, repeats, or infers damage from a skill button or castStart.
const heroFxProfiles=Object.freeze({...heroFxMage,...heroFxWarrior,...heroFxSummoner});
const heroAbilityMarks=[];
const heroAbilityNS='http://www.w3.org/2000/svg';
const heroSkillFxKey='summoners-skill-visuals-v0364';
let heroSkillFxEnabled=true;
try{heroSkillFxEnabled=localStorage.getItem(heroSkillFxKey)!=='0';}catch{}
function heroSkillFxSetting(){
 const label=LosI18n.t('settings.skillFx');
 const state=LosI18n.t(heroSkillFxEnabled?'common.on':'common.off');
 return '<button class="full" type="button" data-act="skillFxToggle" aria-label="'+esc(label)+'" aria-pressed="'+heroSkillFxEnabled+'">'+esc(label+': '+state)+'</button>';
}
function toggleHeroSkillFx(){
 heroSkillFxEnabled=!heroSkillFxEnabled;
 try{localStorage.setItem(heroSkillFxKey,heroSkillFxEnabled?'1':'0');}catch{}
 if(!heroSkillFxEnabled){heroAbilityClear();shadowPilotClearBolt();}
 const restoreFocus=document.activeElement?.dataset.act==='skillFxToggle';
 render();
 if(restoreFocus)app.querySelector('[data-act="skillFxToggle"]')?.focus({preventScroll:true});
}
function heroAbilityRemove(mark){
 clearTimeout(mark.timer);mark.node.remove();
 const i=heroAbilityMarks.indexOf(mark);if(i!==-1)heroAbilityMarks.splice(i,1);
}
function heroAbilityClear(){while(heroAbilityMarks.length)heroAbilityRemove(heroAbilityMarks[0]);}
function heroAbilityLimit(limit){
 while(heroAbilityMarks.length>limit)heroAbilityRemove(heroAbilityMarks[0]);
}
function heroAbilityEvidence(events,visual={}){
 const positive=e=>Number.isFinite(e.amount)&&e.amount>0;
 return {
  hit:events.find(e=>e.type==='hit'&&e.target==='enemy'&&positive(e)),
  heal:visual.renewal||events.some(e=>e.type==='heal'&&e.target==='hero'&&positive(e)),
  ward:visual.protection||events.some(e=>e.type==='shield'&&e.target==='hero'&&positive(e)),
  control:visual.slow||events.some(e=>e.type==='bossInterrupt'||e.type==='status'&&['stun','r13Frost'].includes(e.status)),
  curse:visual.poison||events.some(e=>e.type==='status'&&e.target==='enemy'&&['weak','bleed','stun','r13Frost'].includes(e.status)),
  bond:visual.petTempo||events.some(e=>e.type==='status'&&e.status==='bond'),
  mana:visual.mana>0,burn:!!visual.burn,tempo:!!visual.tempo
 };
}
function heroAbilityOutcome(profile,e,matching,state){
 const fx=heroAbilityEvidence(matching,e.abilityVisual);
 // Backward compatibility for matched real Wild Curse events produced by the
 // earlier observer. New events explicitly record the applied poison delta.
 const poison=!e.abilityVisual&&state.race==='wild'&&e.skillId==='curse'&&e.fight.racial?.poison>0;
 for(const p of [profile,profile.secondary]){
  if(!p)continue;
  const {family,target}=p;
  if(family==='ward'&&fx.ward||family==='heal'&&fx.heal||family==='link'&&fx.bond)
   return {...p};
  if(family==='mana'&&fx.mana)return {...p,target:'hero'};
  if(family==='curse'&&(fx.curse||poison)||family==='frost'&&fx.control||family==='burn'&&fx.burn&&!fx.hit)
   return {...p,motion:'local'};
  if(family==='drain'&&fx.heal&&fx.hit)
   return {...p,target:'hero',from:'enemy'};
  if(family==='drain'&&fx.heal)return {...p,family:'heal',target:'hero'};
  if(target==='enemy'&&fx.hit&&['bolt','slash','burst','burn','frost','curse','drain'].includes(family))
   return {...p,family:family==='drain'?'burst':family,from:fx.hit.source};
 }
 // Mixed skills can legitimately miss their first effect (full HP, existing
 // shield, immune to part of a spell) but still land a different real one.
 const color=profile.color;
 if(fx.hit)return {family:profile.target==='enemy'&&profile.family==='mana'?'bolt':'burst',color,target:'enemy',from:fx.hit.source};
 if(fx.heal)return {family:'heal',color,target:'hero'};
 if(fx.ward)return {family:'ward',color,target:'hero'};
 if(fx.bond)return {family:'link',color,target:'pet'};
 if(fx.mana)return {family:'mana',color,target:'hero'};
 if(fx.control||fx.curse||fx.burn||poison)return {family:fx.control?'frost':fx.burn?'burn':'curse',color,target:'enemy'};
 if(fx.tempo)return {family:'link',color,target:'hero'};
 return null;
}
const heroAbilityDraw=Object.freeze({
 bolt:'<path class="haf-veil" d="M-38 0Q-16-5-7-8L13-5 5 7-13 8Z"/><path class="haf-fill" d="M-18 0Q-9-11 0-11L21 0 0 11Q-9 11-18 0Z"/><path class="haf-glint" d="M-5 0L5-4 18 0 5 4Z"/>',
 slash:'<path class="haf-fill" d="M-24 13Q-13-24 25-16Q1-9-14 19Z"/><path class="haf-line" d="M-18 15Q-5-13 21-16"/><path class="haf-glint" d="M-13 19L-5 12-10 5Z"/>',
 burst:'<path class="haf-fill" d="M0-15L4-6 15-8 9 0 16 6 6 6 4 16-2 8-11 14-8 5-18 0-8-4-10-13-3-7Z"/><path class="haf-glint" d="M0-7L5 0 0 7-5 0Z"/><path class="haf-fragment haf-fill" d="M-17 8L-26 4-24 17Z M15-8L26-16 25-5Z M15 8L25 16 17 20Z"/>',
 burn:'<path class="haf-fill" d="M-18 12Q-22-2-9-11Q-14 0-5 2Q-8-10 5-21Q0-8 9-5Q15 0 15-10Q24 1 17 11Q5 23-18 12Z"/><path class="haf-glint" d="M-5 12Q-7 1 4-4Q1 3 8 7Q5 15-5 12Z"/>',
 frost:'<path class="haf-fill" d="M-19 10L-16-8-7-3-1-20 8-13 10-1 18-7 22 11 8 17-9 15Z"/><path class="haf-line" d="M-16-8L-10 9 1 15-1-20M1 15L11 9 18-7"/><path class="haf-glint" d="M-4-3L0-14 4-8 1 1Z"/>',
 curse:'<path class="haf-veil" d="M-19 0L-9-14 0-9 11-14 19 0 9 13 0 9-10 14Z"/><path class="haf-line" d="M-18 0L-6-10 0 0 6 10 18 0M-12 9L-4 2 4-2 12-9"/><path class="haf-fill" d="M0-9L5 0 0 9-5 0Z"/>',
 drain:'<path class="haf-veil" d="M-38-3Q-12 8 0-12L15-1 0 12Q-12 13-38-3Z"/><path class="haf-fill" d="M6-15Q12-7 13-1Q13 11 2 11Q-8 10-8 2Q-6-5 6-15Z"/><path class="haf-glint" d="M3-6Q7-3 6 3L1 5Z"/>',
 ward:'<path class="haf-fill" d="M0-20L17-13 15 3Q13 14 0 21Q-13 14-15 3L-17-13Z"/><path class="haf-veil" d="M0-16L13-10 10 6 0 15Z"/><path class="haf-line" d="M0-15V13M-10-3H10"/><path class="haf-glint" d="M0-8L4-2 0 6-4-2Z"/>',
 heal:'<path class="haf-fill" d="M0-18Q8-15 12-9Q13 0 5 5Q17-3 21 5Q19 16 8 17L0 10-8 17Q-19 16-21 5Q-17-3-5 5Q-13 0-12-9Q-8-15 0-18Z"/><path class="haf-glint" d="M-2-9H2V-2H8V2H2V9H-2V2H-8V-2H-2Z"/>',
 link:'<path class="haf-veil" d="M-25 11Q-8-20 11-12L19-5Q3-5-6 8Z"/><path class="haf-line" d="M-19 6Q-8-16 6-8Q18 0 6 11M-8 11Q-19 1-7-2Q4-6 15 2"/><path class="haf-fill" d="M-18-3L-11 3-17 10-24 3Z M15-8L23-2 17 5 10-1Z"/>',
 mana:'<path class="haf-fill" d="M0-18L15-4 8 13-8 13-15-4Z"/><path class="haf-line" d="M0-18V12M-15-4H15"/><path class="haf-glint" d="M0-8L6-2 0 6-6-2Z"/>'
});
function heroAbilityPoint(side,outgoing=false){
 const r=vfxAnchor(side)?.getBoundingClientRect();
 if(!r?.width||!r.height)return null;
 const x=r.left+r.width*(side==='hero'&&outgoing?.65:side==='enemy'?.47:.52);
 const y=r.top+r.height*(side==='pet'||side==='pet2'?.53:outgoing?.57:.53);
 return x>=6&&x<=innerWidth-6&&y>=6&&y<=innerHeight-6?{x,y}:null;
}
// Third legend. The ornament shares its parent's lifetime and collision
// point. Reduced motion keeps the original still frame.
const finalAccents=Object.freeze({
 chaos:['spiral',5,-67],oracle:['star',4,27],pyro:['flare',9,46],
 frostseer:['star',6,-20],bloodsage:['drop',5,-37],
 guardian:['plate',6,18],ravager:['claw',4,55],assassin:['claw',3,-80],
 templar:['flare',4,20],ranger:['arrow',3,-17],
 beast:['claw',5,33],spirit:['drop',7,45],dragonmaster:['spiral',3,74],
 wardenpet:['plate',4,-22],soulbinder:['spiral',2,-100]
});
function finalAccent(node,id,fx,life){
 const a=G.skills[id];
 if(a?.legendTier!==2||vfxMotion.matches||!['medium','high'].includes(pulseMode))return;
 const point=heroAbilityPoint(fx.target),profile=finalAccents[a.spec];
 if(!point||!profile||!node.viewBox)return;
 const [shape,count,turn]=profile;
 const path={
  spiral:'M-24-11Q-14-35 12-25Q-11-29-24-11Z',
  star:'M0-36L3-26 0-22-3-26Z M-6-29L0-25 6-29',
  flare:'M-3-23Q2-27 0-37Q8-29 1-23Z',
  drop:'M0-34Q-7-25 0-23Q7-25 0-34Z',
  plate:'M-10-28L0-32 10-28 7-25 0-27-7-25Z',
  claw:'M-17-24Q0-34 20-26L-4-27Z M-11-21L6-23',
  arrow:'M0-21L-5-30 0-27 5-30Z M0-27V-37'
 }[shape];
 const ring=document.createElementNS(heroAbilityNS,'g');
 ring.setAttribute('transform','translate('+(point.x-parseFloat(node.style.left))+' '+(point.y-parseFloat(node.style.top))+')');
 ring.setAttribute('data-accent',a.spec);
 ring.innerHTML='<g class="legend-accent" fill="'+fx.color+'" stroke="#fff4d2" stroke-width=".65">'+
  Array.from({length:count},(_,i)=>'<path transform="rotate('+360*i/count+')" d="'+path+'"/>').join('')+'</g>';
 const group=ring.firstChild;
 const rise=fx.target==='hero'||fx.target==='pet';
 group.style.setProperty('--from-size',rise?'1.16':'.62');
 group.style.setProperty('--to-size',rise?'.74':'1.22');
 group.style.setProperty('--turn',turn+'deg');
 group.style.animationDuration=Math.floor(life*.86)+'ms';
 group.style.animationDelay=Math.floor(life*.12)+'ms';
 node.prepend(ring);
}
function heroAbilityFX(id,profile,fx,matching,visualDelta,race=null){
 heroAbilityLimit(shadowPilotBolt?0:1);
 const material=heroMaterialEnabled&&heroMaterialMap[id];
 const v14=material&&material.family===fx.family&&material.target===fx.target;
 const still=vfxMotion.matches;
 const visual=v14?heroMaterialMake(material,still):heroSixMake(id,fx,still)||heroSpecialMake(id,fx,still)||heroMasteryMake(id,fx,still)||heroTrialsMake(id,fx,still,matching,visualDelta)||heroPactsMake(id,fx,still,matching,visualDelta)||heroArcanaMake(id,fx,still,matching,visualDelta)||heroAscentsMake(id,fx,still,matching,visualDelta)||heroEmbodiesMake(id,fx,still,matching,visualDelta)||heroVowsMake(id,fx,still,matching,visualDelta)||(heroFinalEnabled&&(heroFinalMake(id,fx,still,matching,visualDelta)||heroFinalSummonerMake(id,fx,still,matching,visualDelta)))||(race&&(heroRaceMake(race,id,fx,still,matching,visualDelta)||heroRaceDrainCurseMake(race,id,fx,still,matching,visualDelta)));
 if(v14&&!visual)return;
 if(visual){
  const {node,life}=visual;
  node.dataset.skillId=id;node.dataset.family=fx.family;node.dataset.profileFamily=profile.family;node.dataset.target=fx.target;
  finalAccent(node,id,fx,life);
  document.body.append(node);
  const mark={node,timer:setTimeout(()=>heroAbilityRemove(mark),life)};
  heroAbilityMarks.push(mark);
  return;
 }
 const side=fx.target==='pet'&&!vfxAnchor('pet')?'hero':fx.target;
 const end=heroAbilityPoint(side);if(!end)return;
 const from=heroAbilityPoint(fx.from||'hero',true);
 const fly=!still&&from&&['bolt','drain','link'].includes(fx.family)&&Math.hypot(end.x-from.x,end.y-from.y)>=48;
 const start=fly?from:end,round=n=>Math.round(n*10)/10;
 const pad=48,x=Math.max(0,Math.floor(Math.min(start.x,end.x)-pad)),y=Math.max(0,Math.floor(Math.min(start.y,end.y)-pad));
 const w=Math.min(innerWidth,Math.ceil(Math.max(start.x,end.x)+pad))-x;
 const h=Math.min(innerHeight,Math.ceil(Math.max(start.y,end.y)+pad))-y;
 const angle=fly?round(Math.atan2(end.y-start.y,end.x-start.x)*180/Math.PI):0;
 const svg=document.createElementNS(heroAbilityNS,'svg');
 svg.classList.add('hero-ability-fx',still?'hero-ability-still':fly?'hero-ability-flight':'hero-ability-local');
 svg.dataset.skillId=id;svg.dataset.family=fx.family;svg.dataset.profileFamily=profile.family;svg.dataset.target=side;
 svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 Object.assign(svg.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 svg.style.setProperty('--haf-color',fx.color);
 svg.style.setProperty('--haf-sx',round(start.x-x)+'px');svg.style.setProperty('--haf-sy',round(start.y-y)+'px');
 svg.style.setProperty('--haf-ex',round(end.x-x)+'px');svg.style.setProperty('--haf-ey',round(end.y-y)+'px');
 svg.style.setProperty('--haf-angle',angle+'deg');
 const sprite=heroAbilityDraw[fx.family];
 if(!sprite)return;
 svg.innerHTML='<g class="haf-glyph">'+sprite+'</g>'+
  (fly?'<g class="haf-landing-anchor" transform="translate('+round(end.x-x)+' '+round(end.y-y)+')"><g class="haf-landing"><path class="haf-fill" d="M0-11L3-4 10-4 6 0 10 5 3 5 0 11-3 5-10 5-6 0-10-4-3-4Z"/></g></g>':'');
 document.body.append(svg);
 const mark={node:svg,timer:setTimeout(()=>heroAbilityRemove(mark),still?295:fly?365:315)};
 heroAbilityMarks.push(mark);
}
function heroAbilityPaint(events){
 if(!shadowPilotEnabled||!heroSkillFxEnabled||!events.length)return;
 if(shadowPilotBolt)heroAbilityLimit(1);
 const seen=new Set();
 for(const e of events){
  if(e.type!=='skill'||!Object.hasOwn(heroFxProfiles,e.skillId))continue;
  if(e.skillId==='bolt'&&s.race==='shadow')continue; // Exact approved version.
  const key=e.skillId+':'+e.elapsed;
  if(seen.has(key))continue;seen.add(key);
  const profile=heroFxRace[s.race]?.[e.skillId]||heroFxProfiles[e.skillId];
  const matching=events.filter(a=>a.skillId===e.skillId&&a.fight===e.fight&&a.elapsed===e.elapsed);
  const race=heroRaceEnabled&&Object.hasOwn(heroFxRace[s.race]||{},e.skillId)?s.race:null;
  const fx=race?heroRaceSelect(race,e.skillId,profile,e,matching,s):heroAbilityOutcome(profile,e,matching,s);
  if(fx)heroAbilityFX(e.skillId,profile,fx,matching,e.abilityVisual||{},race);
 }
}
if(shadowPilotEnabled){
 gameScroller.addEventListener('scroll',heroAbilityClear,{passive:true});
 window.addEventListener('resize',heroAbilityClear);
}
