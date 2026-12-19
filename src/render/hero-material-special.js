// Third closed material pass. Preview toggles change rendering only.
const heroSpecialMode=null;
const heroSpecialEnabled=!['v13','v14','v15'].includes(heroSpecialMode);
const heroSpecialMap=Object.freeze({
 sig_frostseer:[['frost','enemy']],
 sig_bloodsage:[['drain','hero'],['burst','enemy']],
 sig_assassin:[['slash','enemy']],
 sig_templar:[['ward','hero']],
 sig_dragonmaster:[['burst','enemy']],
 spiritward:[['ward','hero'],['heal','hero']]
});
let heroSpecialSerial=0;
function heroSpecialArt(id,serial,mode,fly,lightWall){
 const fill=n=>'url(#hs-'+serial+'-'+n+')',name=n=>'hs-'+serial+'-'+n;
 const end=art=>'<g class="hs-end">'+art+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='sig_frostseer')return grad('ice',[[0,'#e4faff',.9],[.32,'#aadcfb',.78],[.72,'#559fe0',.51],[1,'#30588d',.13]],'60%','100%')+end(
  '<g class="hs-crystal"><path d="M-26 20-30-10-19-3-7 11 1-30 11-40 16-10 14 8 29-19 35-20 31 13 13 25-7 20-21 25Z" fill="'+fill('ice')+'"/>'+
  '<path d="M-30-10-23 13-21 25-19-3ZM1-30 7 11 13 25 16-10 11-40ZM29-19 19 13 13 25 35-20Z" fill="#c6efff" opacity=".43"/>'+
  '<path d="M-21 17-11 20 1 17 10 23 22 17M11-39 8-20 9-5M32-16 29-5M-26-5-23 7" fill="none" stroke="#e1f7ff" stroke-width="1.15" stroke-linecap="round" opacity=".86"/></g>');
 if(id==='sig_bloodsage'){
  const gradient=grad('vortex',[[0,'#6e292c',0],[.45,'#ad3f41',.6],[.81,'#e65d57',.98],[1,'#ffc4a0',.87]]);
  if(mode==='burst')return gradient+end('<g class="hs-vortex-local"><path d="M-32 19C-28-13-3-28 22-23 29-17 26-8 9-1 16-8 17-14 10-16-9-19-26-1-32 19Z" fill="'+fill('vortex')+'"/><path d="M-22 8Q-12-9 10-14 22-15 17-9" fill="none" stroke="#ffc2a3" stroke-width="1.2" stroke-linecap="round" opacity=".84"/></g>');
  return gradient+(fly?'<g class="hs-vortex-flow"><path d="M-56 2C-35 15-22 17-9 6-4 0 0-5 7-5 11-4 13-1 12 3 10 11 0 11-8 12-29 23-42 9-56 2Z" fill="'+fill('vortex')+'"/><path d="M-32 13Q-17 17-6 7 0 0 8 0" fill="none" stroke="#ff9a86" stroke-width="1.5" stroke-linecap="round" opacity=".79"/></g>':'')+
   end('<g class="hs-vortex-return"><path d="M-26 14Q-14 3-7 3 10 5 19-16 20-1 10 6-3 13-12 11Z" fill="'+fill('vortex')+'"/><path d="M-14 9Q11 10 17-8" fill="none" stroke="#ffc0a0" stroke-width="1.25" stroke-linecap="round" opacity=".75"/></g>');
 }
 if(id==='sig_assassin')return grad('needle',[[0,'#542d7a',0],[.39,'#8650ac',.49],[.77,'#cc91ed',.9],[1,'#f3dbf8']],'100%','46%')+end(
  '<g class="hs-face"><g class="hs-needle"><path d="M-48 18Q-15 15 1 3L43-23 25-7 2 9Q-14 20-48 18Z" fill="'+fill('needle')+'"/>'+
  '<path d="M-18 17 2 8 40-22" fill="none" stroke="#efd6ff" stroke-width="1.25" stroke-linecap="round" opacity=".91"/>'+
  '<path d="M-38 21Q-13 18 2 8" fill="none" stroke="#683976" stroke-width="2.3" stroke-opacity=".46" stroke-linecap="round"/></g></g>');
 if(lightWall){
  // Separate, raked panes of translucent light. The gaps and open edges
  // keep this a wall of masonry rather than a shield-shaped badge.
  return grad('wall',[[0,'#fff1c8',.22],[.32,'#e3cf9d',.29],[.66,'#aeb4b6',.08],[1,'#73756e',.27]],'92%','73%')+end(
   '<g class="hs-face"><g class="hs-light-wall">'+
   '<g class="hs-wall-pane hs-wall-foot"><path d="M-19 9 2 0 23 7 19 29-8 39-22 26Z" fill="'+fill('wall')+'"/>'+
   '<path d="M-22 26-8 39 19 29-8 35-20 23ZM-18 9 2 0 23 7 2 4Z" fill="#46586d" opacity=".36"/>'+
   '<path d="M-22 26-8 39 19 29M-18 9 2 0 21 7M-10 34-8 19 2 13" fill="none" stroke="#ffe8b6" stroke-width="1.22" stroke-linecap="round" stroke-opacity=".8"/></g>'+
   '<g class="hs-wall-pane hs-wall-center"><path d="M-19-14 3-23 23-19 24 3 2-2-19 6-24-4Z" fill="'+fill('wall')+'"/>'+
   '<path d="M-19 6 2-2 24 3 2 2-19 9-24 0Z" fill="#40546a" opacity=".40"/>'+
   '<path d="M-19-14 3-23 23-19M-19 6 2-2 24 3M5-20 8-12 24-9" fill="none" stroke="#ffedc5" stroke-width="1.22" stroke-linecap="round" stroke-opacity=".81"/></g>'+
   '<g class="hs-wall-pane hs-wall-cap"><path d="M-16-36 4-44 20-40 24-24 3-27-19-18Z" fill="'+fill('wall')+'"/>'+
   '<path d="M-19-18 3-27 24-24 3-23-20-15Z" fill="#46586d" opacity=".35"/>'+
   '<path d="M-16-36 4-44 19-40M-19-18 3-27 21-24M3-40 5-33 15-30" fill="none" stroke="#fff1cd" stroke-width="1.22" stroke-linecap="round" stroke-opacity=".81"/></g>'+
   '</g></g>');
 }
 if(id==='sig_templar')return grad('gold',[[0,'#d7aa63',.12],[.36,'#e9c88b',.42],[.67,'#fff0c7',.47],[1,'#d8a56a',.16]],'100%','37%')+end(
  '<g class="hs-face"><g class="hs-sanctuary"><path d="M-17 27Q-22-9-14-28L-5-40 9-39 23-24 24 26 15 33-9 33Z" fill="'+fill('gold')+'"/>'+
  '<path d="M-15 28Q-20-10-14-25L-5-40 9-39 23-24 24 26 15 33M-5-40-7-23-8 26M9-39 13-24 14 30" fill="none" stroke="#ffe8b6" stroke-width="1.45" stroke-linejoin="round" stroke-opacity=".78"/>'+
  '<path d="M-15-16-7-22 14-22 22-14M-13 18-7 12 14 11 23 16" fill="none" stroke="#c99859" stroke-width="1.4" stroke-opacity=".59"/>'+
  '<path d="M-7-22 12-24 14-13-7-5Z" fill="#fff5db" opacity=".24"/></g></g>');
 if(id==='sig_dragonmaster')return grad('jade',[[0,'#235b5c',0],[.44,'#4e939c',.48],[.78,'#6dd3ba',.87],[1,'#d0f7df',.94]],'95%','33%')+
  (fly?'<g class="hs-jade-fly"><path d="M-54 2Q-34 9-23-2-12-14-2-11L-6-21 4-16 11-11 14-8 23-5 20 1 10 3 17 6 9 10-5 4Q-23 13-54 2Z" fill="'+fill('jade')+'"/>'+
  '<path d="M-31 6Q-15 6-7-3-1-11 6-7M6-4 11-5 12-3M11 3 19 0" fill="none" stroke="#c2f3dd" stroke-width="1.18" stroke-linecap="round" opacity=".76"/></g>':'')+end(
  '<g class="hs-jade-contact"><path d="M-27 13Q-15-4 0-9L-4-16 7-13 18-8 24-5 18-1 10 1 19 4 11 8 3 6-9 12Z" fill="'+fill('jade')+'"/>'+
  '<path d="M-15 10Q-4 0 10-6M11-1 17-4" fill="none" stroke="#d4f7e4" stroke-width="1.2" stroke-linecap="round" opacity=".77"/></g>');
 // Spirit's quiet mantle fans out beside the shoulders, not in front like Bastion
 // or Fortress. If only healing landed, the inward condensation is enough.
 return grad('spirit',[[0,'#d7edff',.82],[.28,'#a9c8fd',.63],[.68,'#729dc9',.33],[1,'#6280a8',0]],'40%','100%')+end(mode==='heal'?
  '<g class="hs-mantle"><path d="M-23 28Q-25 16-13 9-5 7-1-2-2 12-12 17-18 19-23 28ZM21 25Q15 16 6 13-2 7 2 1 4 9 13 11 21 15 21 25Z" fill="'+fill('spirit')+'"/><path d="M-12 16Q-6 12-3 7M14 16Q8 10 6 9" fill="none" stroke="#dcf0ff" stroke-opacity=".67" stroke-width="1.15"/></g>':
  '<g class="hs-mantle"><path d="M-3-20Q-11-31-26-26-39-22-37-4-31 14-8 30-22 10-22-3-19-16-3-20ZM3-20Q11-31 26-26 39-22 37-4 31 14 8 30 22 10 22-3 19-16 3-20Z" fill="'+fill('spirit')+'"/>'+
  '<path d="M-5-20Q-29-30-31-9-29 3-20 13M5-20Q29-30 31-9 29 3 20 13" fill="none" stroke="#d8edff" stroke-width="1.25" stroke-opacity=".8" stroke-linecap="round"/>'+
  '<path d="M-31-9-24-5-27 0M31-9 24-5 27 0" fill="none" stroke="#e0eafe" stroke-opacity=".59" stroke-width="1"/></g>');
}
function heroSpecialMake(id,fx,still){
 const allowed=heroSpecialEnabled&&heroSpecialMap[id];
 if(!allowed||!allowed.some(a=>a[0]===fx.family&&a[1]===fx.target))return null;
 const anchor=vfxAnchor(fx.target);
 const target=anchor?.getBoundingClientRect();
 const stage=anchor?.closest('.combat')?.querySelector('.scene-backdrop')?.getBoundingClientRect();
 const hero=vfxAnchor('hero')?.getBoundingClientRect(),enemy=vfxAnchor('enemy')?.getBoundingClientRect();
 if(!target?.width||!target.height||!stage?.width||!stage.height||!hero?.width||!enemy?.width)return null;
 const x=Math.max(0,Math.ceil(stage.left)),y=Math.max(0,Math.ceil(stage.top));
 const w=Math.min(innerWidth,Math.floor(stage.right))-x,h=Math.min(innerHeight,Math.floor(stage.bottom))-y;
 if(w<95||h<52)return null;
 const dir=hero.left<enemy.left?1:-1;
 const round=n=>Math.round(n*10)/10;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const cx=target.left+target.width*.5-x,cy=target.top+target.height*(id==='spiritward'?.49:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const lightWall=id==='sig_templar'&&heroSpecialMode!=='v16';
 const wallOffset=lightWall?Math.min(target.width*.40,67):Math.min(target.width*.25,34);
 const ex=round(clamp(cx+(id==='sig_templar'?wallOffset*dir:0),31,w-31));
 const ey=round(clamp(cy,28,h-26));
 const transfer=id==='sig_bloodsage'&&fx.family==='drain',dragon=id==='sig_dragonmaster';
 const source=id==='sig_bloodsage'&&transfer?enemy:dragon?vfxAnchor(fx.from||'pet')?.getBoundingClientRect():null;
 const sx=source?round(clamp(source.left+source.width*(dragon?.74:.45)-x,8,w-8)):ex;
 const sy=source?round(clamp(source.top+source.height*(dragon?.62:.54)-y,9,h-9)):ey;
 const fly=!still&&source&&Math.hypot(ex-sx,ey-sy)>=40;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-special',still?'hero-special-still':'hero-special-motion');
 node.dataset.polish=id;
 if(lightWall)node.dataset.revision='v17';
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',dir,angle:angle+'deg',land:fly?'145ms':'0ms'}))
  node.style.setProperty('--hs-'+k,v);
 node.innerHTML=heroSpecialArt(id,++heroSpecialSerial,fx.family,fly,lightWall);
 return {node,life:still?287:fly?365:({sig_frostseer:303,sig_bloodsage:265,sig_assassin:241,sig_templar:360,sig_dragonmaster:241,spiritward:389})[id]};
}
