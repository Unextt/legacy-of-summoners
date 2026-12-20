// Shadow Impulse and the companion glow are independent presentation paths.
const shadowPilotEnabled=true;
const shadowPilotSVG='http://www.w3.org/2000/svg';
let shadowPilotBolt=null,shadowPilotBoltTimer=0,shadowPilotHalo=null;
function shadowPilotClearBolt(){
 clearTimeout(shadowPilotBoltTimer);
 shadowPilotBolt?.remove();shadowPilotBolt=null;
}
function shadowPilotClear(){
 shadowPilotClearBolt();
 shadowPilotHalo?.cancel();shadowPilotHalo=null;
}
function shadowPilotPetGlow(){
 const el=vfxAnchor('pet');
 if(!el?.animate)return;
 shadowPilotHalo?.cancel();
 const frames=vfxMotion.matches
  ?[{outlineColor:'#ffd890',outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'1px'},
    {outlineColor:'#ffd890',outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'1px'}]
  :[{outlineColor:'#ffd890',outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'1px',scale:'1.04'},
    {outlineColor:'#e8b87b',outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'1px',scale:'1',offset:.32},
    {outlineColor:'transparent',outlineStyle:'solid',outlineWidth:'2px',outlineOffset:'1px',scale:'1'}];
 shadowPilotHalo=el.animate(frames,{duration:vfxMotion.matches?440:290,easing:'ease-out'});
 const animation=shadowPilotHalo;
 animation.onfinish=()=>{if(shadowPilotHalo===animation)shadowPilotHalo=null};
}
function shadowPilotBoltFX(){
 const a=vfxAnchor('hero')?.getBoundingClientRect(),b=vfxAnchor('enemy')?.getBoundingClientRect();
 const inside=(x,y)=>x>=8&&x<=innerWidth-8&&y>=8&&y<=innerHeight-8;
 if(!b?.width||!b.height)return;
 // The portraits contain transparent padding. Aim at the foe's torso rather
 // than at the prominent UI labels below the portrait.
 const tx=b.left+b.width*.47,ty=b.top+b.height*.53;
 if(!inside(tx,ty))return;
 const sx=a?.left+a?.width*.65,sy=a?.top+a?.height*.58;
 const still=vfxMotion.matches,fly=!still&&inside(sx,sy)&&Math.hypot(tx-sx,ty-sy)>=45;
 const pad=64,px=Math.max(0,Math.floor(Math.min(fly?sx:tx,tx)-pad)),py=Math.max(0,Math.floor(Math.min(fly?sy:ty,ty)-pad));
 const w=Math.min(innerWidth,Math.ceil(Math.max(fly?sx:tx,tx)+pad))-px;
 const h=Math.min(innerHeight,Math.ceil(Math.max(fly?sy:ty,ty)+pad))-py;
 const round=n=>Math.round(n*10)/10;
 const x=round(tx-px),y=round(ty-py),angle=fly?round(Math.atan2(ty-sy,tx-sx)*180/Math.PI):0;
 const shards=[['-30px','-17px','-36deg','-14,-8 -8,-17 -2,-8 -7,-3'],
  ['24px','-23px','41deg','1,-9 8,-17 15,-12 8,-3'],
  ['31px','14px','39deg','7,0 19,3 12,12 4,7'],
  ['-20px','22px','-31deg','-4,4 3,9 -5,18 -12,9']];
 shadowPilotClearBolt();
 const svg=document.createElementNS(shadowPilotSVG,'svg');
 svg.classList.add('shadow-pilot-bolt',still?'shadow-pilot-still':fly?'shadow-pilot-flight':'shadow-pilot-impact-only');
 svg.setAttribute('viewBox','0 0 '+w+' '+h);
 svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
 Object.assign(svg.style,{left:px+'px',top:py+'px',width:w+'px',height:h+'px'});
 svg.style.setProperty('--shot-x',round(sx-px)+'px');svg.style.setProperty('--shot-y',round(sy-py)+'px');
 svg.style.setProperty('--hit-x',x+'px');svg.style.setProperty('--hit-y',y+'px');svg.style.setProperty('--shot-angle',angle+'deg');
 const shapes='<defs><linearGradient id="closed-shadow-trail"><stop stop-color="#6b44bc" stop-opacity="0"/><stop offset=".52" stop-color="#a16bfb" stop-opacity=".63"/><stop offset="1" stop-color="#e4caff"/></linearGradient><radialGradient id="closed-shadow-orb" cx=".57" cy=".4" r=".59"><stop stop-color="#fff5ff"/><stop offset=".46" stop-color="#e8bcff"/><stop offset=".74" stop-color="#ad72fc"/><stop offset="1" stop-color="#532879"/></radialGradient></defs>';
 const shot=fly?'<g class="shadow-pilot-charge"><path d="M-56 1 Q-35-5-20-10L-5-8 1 4-15 10Q-31 6-56 1Z" fill="url(#closed-shadow-trail)"/><path d="M-36 2L-15-3 3-4 0 3-15 5Z" fill="#e1aeff" opacity=".8"/><circle cx="0" cy="0" r="13" fill="#3c2056" stroke="#cf9bf9" stroke-width="2"/><circle cx="1" cy="0" r="10" fill="url(#closed-shadow-orb)"/><path d="M-5 2L1-7 8-2 2 6Z" fill="#fff5ff"/></g>':'';
 const split='<g transform="translate('+x+' '+y+')" class="shadow-pilot-burst"><path class="shadow-pilot-star" d="M0-13 3-5 11-8 7-1 13 3 6 6 7 12 0 7-7 12-6 5-13 2-6-2-9-8-3-6Z" fill="#f3d9ff" stroke="#8145b4" stroke-width="1.6"/>'+
 shards.map(([dx,dy,rz,points],i)=>'<polygon class="shadow-pilot-shard" style="--dx:'+dx+';--dy:'+dy+';--rz:'+rz+'" points="'+points+'" fill="'+(i%2?'#e7bcff':'#b981ec')+'" stroke="#f4dcff" stroke-width="1.2"/>').join('')+'</g>';
 svg.innerHTML=(fly?shapes:'')+shot+split;
 shadowPilotBolt=svg;document.body.append(svg);
 shadowPilotBoltTimer=setTimeout(shadowPilotClearBolt,still?310:fly?480:305);
}
function shadowPilotEvent(e){
 if(!shadowPilotEnabled)return;
 if(e.type==='skill'&&e.source==='pet'&&e.skillId==='petcast')shadowPilotPetGlow();
 else if(heroSkillFxEnabled&&s.race==='shadow'&&e.type==='hit'&&e.source==='hero'&&e.target==='enemy'&&e.skillId==='bolt'&&e.amount>0)shadowPilotBoltFX();
}
// Do not draw at stale anchors when the browser moves or resizes the scene.
if(shadowPilotEnabled){
 gameScroller.addEventListener('scroll',shadowPilotClear,{passive:true});
 window.addEventListener('resize',shadowPilotClear);
}
