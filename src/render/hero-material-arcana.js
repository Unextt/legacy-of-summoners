// Closed V21. Every material is secondary to an observed combat outcome.
const heroArcanaEnabled=true;
const heroArcanaMap=Object.freeze({
 astral:[['bolt','enemy']],
 legend_pyro_3:[['burst','enemy']],
 legend_ranger_3:[['burst','enemy']],
 legend_assassin_1:[['slash','enemy']],
 pack:[['slash','enemy']],
 legend_spirit_3:[['heal','hero'],['ward','hero'],['link','pet']]
});
let heroArcanaSerial=0;
function heroArcanaArt(id,serial,family,fly){
 const fill=n=>'url(#h21-'+serial+'-'+n+')',name=n=>'h21-'+serial+'-'+n;
 const end=m=>'<g class="h21-end">'+m+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='astral')return grad('astral',[[0,'#5b3983',0],[.34,'#9256c9',.68],[.73,'#d892f4',.89],[1,'#ffe0ff',.92]],'93%','61%')+
  (fly?'<g class="h21-astral-ray"><path d="M-59 2Q-42 9-27 4-17-1-9-5-4-10 3-10L10-6 15-1 9 6 3 8-7 6-16 0Q-26 7-35 8-47 10-59 2Z" fill="'+fill('astral')+'"/>'+
   '<path d="M-46-3Q-34-10-24-4-17-1-8 3 4 9 10 0M-37 7Q-26 6-17 1-4-6 7-4" fill="none" stroke="#f4c4fc" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".87"/>'+
   '<path d="M-1 0 5-6 11-2 7 3 2 4Z" fill="#ffe5ff" opacity=".77"/></g>':'')+end(
  '<g class="h21-astral-land"><path d="M-18 7Q-11 0-5-1-6-10 3-12 5-5 10-3 15-4 23-8 19 1 11 5 7 10 0 8-8 11-18 7Z" fill="'+fill('astral')+'"/>'+
  '<path d="M-12 6Q-2 8 3 0 6 4 13 1" fill="none" stroke="#f7d8ff" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".87"/></g>');
 if(id==='legend_pyro_3')return grad('sun',[[0,'#754029',.24],[.24,'#ae5d2f',.68],[.61,'#ed9841',.88],[1,'#ffecaa',.96]],'84%','41%')+end(
  '<g class="h21-sun"><path d="M-14-29 1-33 10-27 22-29 20-20 27-16 23-7 29-1 21 5 17 15 11 14 2 22-5 16-14 17-17 9-25 5-21-3-24-12-17-16-18-23Z" fill="'+fill('sun')+'"/>'+
  '<path d="M-13-15-3-24 8-21 17-12 14-1 7 7-5 9-14 3-17-7Z" fill="#8a512c" opacity=".78"/>'+
  '<path d="M-12-16-3-24 6-23 13-17M15-8 13 0 7 7M-10 6-15-2-15-6" fill="none" stroke="#ffe5a0" stroke-width="1.45" stroke-linecap="round" stroke-opacity=".89"/>'+
  '<path d="M-29-8-35-14-32-14-27-10ZM17 18 21 17 20 24 17 24ZM25-21 31-24 30-19Z" fill="#f3a955" opacity=".82"/></g>');
 if(id==='legend_ranger_3')return grad('arrow',[[0,'#a18050',0],[.37,'#d2ad60',.58],[.72,'#eed28d',.87],[1,'#fff2c6',.98]],'94%','43%')+
  (fly?'<g class="h21-rain-flight"><path d="M-61-10-9-11 3-14 15-10 4-5-9-7ZM-51 1-3-1 10-6 24 0 12 6-4 3ZM-57 14-13 12-2 7 11 12-1 17-15 15Z" fill="'+fill('arrow')+'"/>'+
   '<path d="M-35-10 9-10M-27 2 18 0M-34 14 5 12" fill="none" stroke="#fff1ba" stroke-width="1.16" stroke-linecap="round" stroke-opacity=".81"/></g>':'')+end(
  '<g class="h21-rain-land"><path d="M-23 10-8 3-4-7 4-1 11-6 10 1 25 4 14 7 9 13-6 10-15 15Z" fill="'+fill('arrow')+'"/>'+
  '<path d="M-14 10 0 3 10 5 16 4" fill="none" stroke="#ffedb5" stroke-width="1.2" stroke-linecap="round" stroke-opacity=".81"/></g>');
 if(id==='legend_assassin_1')return grad('step',[[0,'#43304e',0],[.35,'#594377',.60],[.76,'#985ec2',.72],[1,'#e1b5f6',.84]],'86%','45%')+
  (fly?'<g class="h21-step-drift"><path d="M-68 5Q-39 13-22 4-12-2-9-13L-2-12 4-18 14-15 21-5 13 1 11 10 1 12-8 8Q-28 15-42 11Z" fill="'+fill('step')+'"/>'+
  '<path d="M-51 9Q-25 13-11 4 1-4 3-12" fill="none" stroke="#b37de0" stroke-width="1.22" stroke-linecap="round" stroke-opacity=".76"/></g>':'')+end(
  '<g class="h21-face"><g class="h21-step-cut"><path d="M-38 17Q-14 15-4 8L10-6 36-18 26-9 12-1 2 11Q-17 22-38 17Z" fill="'+fill('step')+'"/>'+
  '<path d="M-24 17Q-10 16 1 7 10-2 30-15" fill="none" stroke="#ebccfa" stroke-width="1.23" stroke-linecap="round" stroke-opacity=".86"/></g></g>');
 if(id==='pack')return grad('pack',[[0,'#663341',0],[.36,'#a14b5e',.64],[.73,'#e27488',.83],[1,'#ffb8bf',.91]],'96%','31%')+
  (fly?'<g class="h21-pack-fly"><path d="M-61 7Q-39 4-27-5-17-10-7-10L-1-15 8-13 10-8 18-11 24-5 20 0 14 4 11 9 4 10Q-12 6-20 8-42 14-61 7Z" fill="'+fill('pack')+'"/>'+
  '<path d="M-46 9Q-30 6-16-1-7-5 1-4M-29 10Q-17 8-6 4" fill="none" stroke="#f4a8b3" stroke-width="1.15" stroke-linecap="round" stroke-opacity=".76"/></g>':'')+end(
  '<g class="h21-pack-land"><path d="M-23-15Q-7-16 3-7L10-17 13-11 12-5 24-5 21 2 19 5 13 10 7 9-4 13-9 9 1 1-9-8Z" fill="'+fill('pack')+'"/>'+
  '<path d="M-16-11Q-5-6 4 0M13-2 17 1 12 7-3 11" fill="none" stroke="#ffc3c8" stroke-width="1.21" stroke-linecap="round" stroke-opacity=".88"/></g>');
 const tone=grad('spirit',[[0,'#f9ecce',.88],[.33,'#f0d7ae',.72],[.67,'#d1a878',.43],[1,'#a28273',.04]],'79%','95%');
 if(family==='link')return tone+end('<g class="h21-spirit-pet">'+
  '<path d="M-9 10Q-14 3-4-1-8 4-4 9ZM4 11Q7 6 7 0 11 4 9 9ZM11-1Q11-8 15-10 16-4 13-2Z" fill="'+fill('spirit')+'"/>'+
  '<path d="M-10 13Q-1 19 11 8" fill="none" stroke="#f9debd" stroke-width="1.17" stroke-linecap="round" stroke-opacity=".81"/></g>');
 if(family==='ward')return tone+end('<g class="h21-spirit-ward">'+
  '<path d="M-37 9Q-30-13-16-17-6-20 1-14 9-18 21-11 32-6 32 10L20 21 12 17Q16 4 7 2-5 6-8 20-24 25-37 9Z" fill="'+fill('spirit')+'"/>'+
  '<path d="M-33 10Q-25-7-15-13-6-19 1-13M7-11Q21-14 28 8 25 15 20 18" fill="none" stroke="#f9e3be" stroke-width="1.21" stroke-linecap="round" stroke-opacity=".82"/></g>');
 return tone+end('<g class="h21-spirit-heal">'+
  '<path d="M-30 28Q-43 20-36 11-30 7-22 9-17 13-11 9-4 0-8-16 4-11 5 4 17 2 19-9 27 1 19 13 7 18 19 22 32 13 27 32 10 34-3 29-10 33-21 36-30 28Z" fill="'+fill('spirit')+'"/>'+
  '<path d="M-30 27Q-20 30-11 22-4 16-3 7-6 1-5-9M8 16Q17 12 20 5M6 22Q20 29 28 19" fill="none" stroke="#fff0d0" stroke-width="1.23" stroke-linecap="round" stroke-opacity=".84"/>'+
  '<path d="M-30 16-29 8-25 11-26 16ZM14 2 18-4 20-1 18 4Z" fill="#fbe8c7" opacity=".77"/></g>');
}
function heroArcanaMake(id,fx,still,matched,visual){
 const allowed=heroArcanaEnabled&&heroArcanaMap[id];
 if(!allowed||!allowed.some(a=>a[0]===fx.family&&a[1]===fx.target))return null;
 const hit=owner=>matched.some(e=>e.type==='hit'&&e.target==='enemy'&&Number.isFinite(e.amount)&&e.amount>0&&(!owner||owner===e.source));
 if(id==='pack'&&!hit('pet'))return null;
 if(['astral','legend_pyro_3','legend_ranger_3','legend_assassin_1'].includes(id)&&!hit('hero'))return null;
 if(id==='legend_spirit_3'&&fx.family==='link'&&!visual.petTempo)return null;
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
 const petMark=fx.target==='pet',rain=id==='legend_ranger_3';
 const cx=target.left+target.width*(petMark?.86:.5)-x;
 const cy=target.top+target.height*(petMark?.67:id==='legend_pyro_3'?.47:fx.family==='heal'?.6:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx+(petMark?11:0),petMark?16:31,w-31)),ey=round(clamp(cy,petMark?16:26,h-26));
 const origin=id==='pack'?vfxAnchor('pet')?.getBoundingClientRect():hero;
 const sx=rain?round(clamp(ex+39*dir,12,w-12)):origin?round(clamp(origin.left+origin.width*(dir===1?.71:.29)-x,8,w-8)):ex;
 const sy=rain?round(clamp(ey-Math.min(69,h*.38),8,h-8)):origin?round(clamp(origin.top+origin.height*(id==='pack'?.69:.58)-y,8,h-8)):ey;
 const fly=!still&&['astral','legend_ranger_3','legend_assassin_1','pack'].includes(id)&&origin&&Math.hypot(sx-ex,sy-ey)>=41;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-arcana',still?'hero-arcana-still':'hero-arcana-motion');
 node.dataset.polish=id;
 node.dataset.materialVariant=fx.family;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',dir,angle:angle+'deg',land:fly?(id==='legend_assassin_1'?'111ms':'143ms'):'0ms'}))node.style.setProperty('--h21-'+k,v);
 node.innerHTML=heroArcanaArt(id,++heroArcanaSerial,fx.family,fly);
 return {node,life:still?287:fly?361:({astral:225,legend_pyro_3:339,legend_ranger_3:225,legend_assassin_1:235,pack:237,legend_spirit_3:387})[id]};
}
