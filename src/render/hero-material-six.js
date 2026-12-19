// Second closed material pass. v14 keeps the first three authored effects;
// v13 keeps none. All data here depends on the existing confirmed outcome.
const heroSixEnabled=true;
const heroSixMap=Object.freeze({
 arcane:['burst','enemy',280],renewal:['heal','hero',390],
 onslaught:['burst','enemy',280],frenzy:['burst','enemy',290],
 bond:['link','pet',390],huntcall:['slash','enemy',345]
});
let heroSixSerial=0;
function heroSixArt(id,key,g){
 const fill=n=>'url(#h6-'+key+'-'+n+')',name=n=>'h6-'+key+'-'+n;
 const end=art=>'<g class="h6-end">'+art+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='arcane')return grad('arc',[[0,'#2a4f9d',0],[.35,'#477ff2',.73],[.75,'#a2d4ff'],[1,'#e1f4ff',.85]])+end(
  '<g class="h6-discharge"><path d="M-31-30-15-20-17-11-3-15-5-5 8-8 3 2 22-4 9 10 5 5-6 10-5 0-19 4-15-6-27-4-22-17Z" fill="'+fill('arc')+'"/>'+
  '<path d="M-28-27-17-15-19-9-5-11-7-2 7-5 1 4 17 1M-7-3-13 9-24 13M7-1 16-10 27-9" fill="none" stroke="#bce9ff" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>'+
  '<path d="M-13 9-22 16-26 15M13 6 24 11" fill="none" stroke="#6b99ff" stroke-width="1.1" stroke-linecap="round" opacity=".74"/></g>');
 if(id==='renewal')return grad('sap',[[0,'#dcf6a6',.81],[.36,'#a5e65a',.91],[.78,'#53bd39',.29],[1,'#286d3b',0]],'28%','100%')+end(
  '<g class="h6-vital"><path d="M-14 40C-23 23-26 10-14 1-3-8-4-14-6-22 6-14 2-4-5 4-19 17-17 26-14 40Z" fill="'+fill('sap')+'"/>'+
  '<path d="M17 33C22 23 25 14 14 3 7-4 2-9 10-18 7-9 17-6 21 0 31 12 27 23 17 33Z" fill="'+fill('sap')+'"/>'+
  '<path d="M-2 28Q-7 12 4 1-1 12 3 22ZM-21 7Q-25 2-23-4-19 1-21 7ZM14-9Q13-16 20-20 19-14 14-9Z" fill="#c6ef99" opacity=".75"/></g>');
 if(id==='onslaught')return grad('gilt',[[0,'#966235',0],[.39,'#dda651',.37],[.76,'#fff0ab',.96],[1,'#ffe7aa',.88]])+end(
  '<g class="h6-face"><g class="h6-thrust"><path d="M-47 4Q-20-7 2-8L28-18 19-6 35-2 28 1 17 6 22 13-6 7Q-24 8-47 4Z" fill="#774f34" opacity=".41"/>'+
  '<path d="M-50 3Q-23-7 5-6L28-17 19-5 35-2 21 2 25 9 4 5-15 7Z" fill="'+fill('gilt')+'"/>'+
  '<path d="M-25 0 9-1 27-3M-14-4 16-9 23-13M-10 5 11 3 21 5" fill="none" stroke="#ffeec0" stroke-width="1.1" stroke-linecap="round" opacity=".74"/></g></g>');
 if(id==='frenzy')return grad('forge',[[0,'#682121',0],[.37,'#a0372a',.6],[.76,'#f97145',.89],[1,'#ffb18a',.77]],'23%','100%')+end(
  '<g class="h6-face"><g class="h6-hammer"><path d="M-12-47C11-37 25-11 13 14Q6 29-19 37 2 19 1 6-3-17-12-47Z" fill="#532421" opacity=".62"/>'+
  '<path d="M-13-48C14-32 19-8 10 12Q4 25-20 37-6 24-3 10 2-16-13-48Z" fill="'+fill('forge')+'"/>'+
  '<path d="M-6-42C17-22 18-11 10 11Q3 26-17 35" fill="none" stroke="#ffc3a0" stroke-width="1.3" stroke-linecap="round" opacity=".87"/></g></g>');
 if(id==='bond'){
  const {sx,sy,ex,ey}=g,start=sx+' '+sy,tip=ex+' '+ey;
  const bend=(ex+(sx-ex)*.62).toFixed(1),y=(ey+(sy-ey)*.32).toFixed(1);
  const trail='M'+start+' C'+(sx-7)+' '+(sy-18)+' '+bend+' '+y+' '+tip;
  return grad('thread',[[0,'#64439e',.36],[.48,'#8971e8',.59],[.83,'#b4a1f4',.9],[1,'#f6dfff']],'71%','25%')+
   '<g class="h6-thread"><path d="'+trail+'" fill="none" stroke="#443862" stroke-width="4" stroke-opacity=".46" stroke-linecap="round"/>'+
   '<path class="h6-thread-line" pathLength="100" d="'+trail+'" fill="none" stroke="'+fill('thread')+'" stroke-width="1.5" stroke-linecap="round"/></g>'+
   end('<g class="h6-thread-lift"><path d="M-7 9Q9 7 11-6 5 3-7 9Z" fill="#bba4ff" opacity=".73"/><path d="M-2 8Q3 1 2-10 6-1-2 8Z" fill="#f3d9ff" opacity=".8"/></g>');
 }
 // A pet-attributed hit: a fleeting spectral paw's swipe, then the swipe lands.
 return grad('mist',[[0,'#386589',0],[.44,'#4e8ebb',.51],[.82,'#a5ddf6',.78],[1,'#d7f0ff',.9]],'95%','28%')+
  (g.fly?'<g class="h6-wild-travel"><path d="M-39 6Q-20-5-9-7L-1-12 5-12 8-19 11-9 17-6 22-4 19 1 11 3 9 1Q1 8-14 10L-30 13-19 7Z" fill="'+fill('mist')+'"/>'+
   '<path d="M-27 9Q-14 1 0-2 3-5 9-4" fill="none" stroke="#a9ddf4" stroke-opacity=".64" stroke-width="1.2"/>'+
   '<path d="M13-5 16-4 13-3Z" fill="#e1f6ff"/></g>':'')+end(
  '<g class="h6-wild-impact"><path d="M-23 8Q-4 10 21-14 8 8-7 13ZM-13 14Q-2 13 11 1 5 12-3 16Z" fill="'+fill('mist')+'"/>'+
  '<path d="M-14 9Q1 7 17-10" fill="none" stroke="#d4f1ff" stroke-opacity=".72" stroke-width="1.2"/></g>');
}
function heroSixMake(id,fx,still){
 const spec=heroSixEnabled&&heroSixMap[id];
 if(!spec||spec[0]!==fx.family||spec[1]!==fx.target)return null;
 // Both caster-path and impact stay clipped to the illustrated battle field,
 // never the status headers or lower controls. No marks without real anchors.
 const anchor=vfxAnchor(fx.target);
 const target=anchor?.getBoundingClientRect();
 const stage=anchor?.closest('.combat')?.querySelector('.scene-backdrop')?.getBoundingClientRect();
 const hero=vfxAnchor('hero')?.getBoundingClientRect(),enemy=vfxAnchor('enemy')?.getBoundingClientRect();
 if(!target?.width||!target.height||!stage?.width||!stage.height||!hero?.width||!enemy?.width)return null;
 const x=Math.max(0,Math.ceil(stage.left)),y=Math.max(0,Math.ceil(stage.top));
 const w=Math.min(innerWidth,Math.floor(stage.right))-x,h=Math.min(innerHeight,Math.floor(stage.bottom))-y;
 if(w<95||h<52)return null;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const round=n=>Math.round(n*10)/10;
 const dx=target.left+target.width*(id==='bond'?.88:.5)-x;
 const dy=target.top+target.height*(id==='bond'?.66:id==='renewal'?.6:.51)-y;
 if(dx<0||dx>w||dy<0||dy>h)return null;
 const ex=round(clamp(dx,id==='bond'?12:35,w-34)),ey=round(clamp(dy,id==='bond'?10:20,h-24));
 const source=id==='huntcall'?vfxAnchor(fx.from||'pet')?.getBoundingClientRect():hero;
 if(!source?.width||!source.height)return null;
 const rx=source.left+source.width*(id==='bond'?.38:.70)-x;
 const ry=source.top+source.height*(id==='bond'?.58:.62)-y;
 const sx=round(clamp(rx,8,w-8)),sy=round(clamp(ry,9,h-9));
 const fly=!still&&id==='huntcall'&&Math.hypot(ex-sx,ey-sy)>=40;
 const dir=hero.left<enemy.left?1:-1;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-six',still?'hero-six-still':'hero-six-motion');
 node.dataset.polish=id;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',dir,angle:angle+'deg',land:fly?'135ms':'0ms'}))
  node.style.setProperty('--h6-'+k,v);
 node.innerHTML=heroSixArt(id,++heroSixSerial,{sx,sy,ex,ey,fly});
 return {node,life:still?287:spec[2]};
}
