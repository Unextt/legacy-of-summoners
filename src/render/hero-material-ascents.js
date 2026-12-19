// Closed V22: decorate only positively observed results of a completed cast.
const heroAscentsEnabled=true;
const heroAscentsMap=Object.freeze({
 legend_frostseer_3:[['burst','enemy']],
 legend_bloodsage_3:[['drain','hero'],['heal','hero'],['burst','enemy']],
 legend_templar_2:[['bolt','enemy']],
 legend_assassin_3:[['burst','enemy']],
 legend_beast_1:[['link','pet']],
 legend_dragonmaster_3:[['bolt','enemy'],['ward','hero'],['link','pet']]
});
let heroAscentsSerial=0;
function heroAscentsArt(id,serial,family,fly){
 const fill=n=>'url(#h22-'+serial+'-'+n+')',name=n=>'h22-'+serial+'-'+n;
 const end=m=>'<g class="h22-end">'+m+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='legend_frostseer_3')return grad('zero',[[0,'#1d577f',.22],[.38,'#3b93c4',.69],[.73,'#83cef1',.84],[1,'#e1f7ff',.92]],'93%','13%')+end(
  '<g class="h22-zero-center"><path d="M-20 13-21 1-13-4-10-17-2-9 4-23 13-13 12-1 24 6 20 18 2 22-10 18Z" fill="'+fill('zero')+'"/>'+
  '<path d="M-18 10-13 0-9 1-4-9 1-8 5-17 8-11 7-2 17 7 11 15-2 18-11 13Z" fill="#287299" opacity=".63"/>'+
  '<path d="M-18 11-10 6-7-3-1-2 5-14M-10 6-7 11 1 11 6 6 15 9M-2 10 1 17" fill="none" stroke="#d7f4ff" stroke-width="1.32" stroke-linecap="round" stroke-opacity=".86"/></g>'+
  '<g class="h22-zero-break"><path d="M-19-3-31-15-33-4-27 4ZM10-15 18-29 24-23 18-13ZM23 5 35 1 33 12 27 15ZM-11 19-16 29-20 23-19 18Z" fill="'+fill('zero')+'"/>'+
  '<path d="M-29-12-26-4M19-24 18-16M31 4 29 9M-17 25-16 21" fill="none" stroke="#c6efff" stroke-width="1.15" stroke-linecap="round" stroke-opacity=".76"/></g>');
 if(id==='legend_bloodsage_3'){
  const tone=grad('feast',[[0,'#6d273c',0],[.34,'#af4b5e',.63],[.71,'#e76880',.86],[1,'#ffc4c9',.94]],'95%','44%');
  if(family==='burst')return tone+end('<g class="h22-feast-hit">'+
   '<path d="M-34 12Q-22-11-7-16 8-20 21-9 27-4 23 3 21 9 10 11 18 4 15-2 7-6-3-2-8 0-14 8-22 11-34 12Z" fill="'+fill('feast')+'"/>'+
   '<path d="M-20 8Q-12-5-2-8 8-11 16-4M20-3Q21 3 17 7" fill="none" stroke="#ffb5c3" stroke-width="1.29" stroke-linecap="round" stroke-opacity=".85"/></g>');
  return tone+(fly?'<g class="h22-feast-travel"><path d="M-64-4Q-43 10-29 3-19-1-9-5-3-9 8-9 16-7 22-1 18 7 8 10-1 9-10 7-15 9-29 10-50 10-64-4Z" fill="'+fill('feast')+'"/>'+
   '<path d="M-47 4Q-34 9-20 3-8-4 6-3 15-2 18 2M-22 7Q-12 3 0 5 6 8 12 5" fill="none" stroke="#ffb4c0" stroke-width="1.18" stroke-linecap="round" stroke-opacity=".83"/>'+
   '<path d="M-45 0-39-5-35-2-40 1ZM-31 6-26 5-25 7-29 8Z" fill="#f3a5b3" opacity=".67"/></g>':'')+end(
   '<g class="h22-feast-return"><path d="M-29 23Q-19 25-11 14-7 9-2 7 5 0 3-7 11-3 9 5 5 18-5 19-16 27-29 23ZM6 20Q13 11 20 12 24 10 26 6 25 15 20 19 14 25 6 20Z" fill="'+fill('feast')+'"/>'+
   '<path d="M-17 21Q-9 17-4 9 1 7 4 0M10 20Q18 19 23 13" fill="none" stroke="#ffd0d0" stroke-width="1.23" stroke-linecap="round" stroke-opacity=".78"/></g>');
 }
 if(id==='legend_templar_2')return grad('prism',[[0,'#8e6530',0],[.39,'#dca650',.59],[.77,'#f8cb65',.86],[1,'#fff0bd',.96]],'96%','44%')+
  (fly?'<g class="h22-prism-flight"><path d="M-63 2-36-5-16-2-6-9 12-10 17-5 24-3 16 1 14 7-2 8-13 4-38 7Z" fill="'+fill('prism')+'"/>'+
  '<path d="M-45 4-29-1-13 1 2-3 18-3M-5-6 10-8 14-4M-12 5 0 6 12 4" fill="none" stroke="#fff1bc" stroke-width="1.27" stroke-linecap="round" stroke-opacity=".86"/></g>':'')+end(
  '<g class="h22-face"><g class="h22-prism-land"><path d="M-25 7-10 3-2-6 14-13 18-10 11-5 25-3 12 3 7 10-2 8-16 13Z" fill="'+fill('prism')+'"/>'+
  '<path d="M-16 8-4 5 4-3 16-10M9 2 20-2" fill="none" stroke="#ffedb4" stroke-width="1.23" stroke-opacity=".86" stroke-linecap="round"/></g></g>');
 if(id==='legend_assassin_3')return grad('edge',[[0,'#422a60',.13],[.38,'#74449e',.62],[.74,'#b363e0',.85],[1,'#eec8ff',.95]],'70%','99%')+end(
  '<g class="h22-execute"><path d="M-14-36Q7-34 17-21 23-9 12 5L-2 17-18 24-9 15 5 2 9-9 6-18-1-25Z" fill="'+fill('edge')+'"/>'+
  '<path d="M-9-32Q9-26 14-18 21-7 10 4L-6 19M-2 15 7 8" fill="none" stroke="#e7bcf8" stroke-opacity=".85" stroke-width="1.23" stroke-linecap="round"/>'+
  '<path d="M9 17 16 10 12 20ZM-4-29-10-36-6-37-4-34Z" fill="#c69aee" opacity=".67"/></g>');
 if(id==='legend_beast_1')return grad('call',[[0,'#395f42',0],[.37,'#62a858',.55],[.72,'#87d778',.81],[1,'#d1f6b8',.88]],'92%','32%')+end(
  '<g class="h22-beast-call"><path d="M-25 14Q-14 18-10 8-9-3 0-7 6-7 8-3 0-4-3 4-7 22-25 14Z" fill="'+fill('call')+'"/>'+
  '<path d="M-15 19Q-2 25 5 13 8 4 16 0 23-3 26 3 18 0 13 9 9 18 3 22-7 28-15 19Z" fill="'+fill('call')+'"/>'+
  '<path d="M-19 15Q-11 17-8 8 0-8 5-4M-10 21Q2 24 8 14 16-1 22 2" fill="none" stroke="#d8f6c1" stroke-width="1.19" stroke-linecap="round" stroke-opacity=".81"/></g>');
 const crystal=grad('will',[[0,'#396d99',.10],[.38,'#5aa5ce',.59],[.71,'#89d2f0',.84],[1,'#dbf7fe',.96]],'91%','26%');
 if(family==='ward')return crystal+end('<g class="h22-will-ward">'+
  '<path d="M-30 3-22-16-9-21-5-10-9 4-17 16-28 15ZM-9 4-5-9 5-15 16-10 13 6 5 17-6 18ZM14 2 18-8 28-12 32-2 28 10 19 17 10 15Z" fill="'+fill('will')+'" opacity=".65"/>'+
  '<path d="M-30 3-22-16-9-21M-7 2-4-8 5-15 14-10M16 3 19-7 28-12" fill="none" stroke="#d3f0fc" stroke-width="1.21" stroke-opacity=".82" stroke-linecap="round"/></g>');
 if(family==='link')return crystal+end('<g class="h22-will-trace">'+
  '<path d="M-11 10-13 3-5-7 0-6-1 1-5 7ZM2 9 3 2 10-7 15-4 12 3 7 8Z" fill="'+fill('will')+'"/>'+
  '<path d="M-9 11Q-2 13 3 8M9 8 13 1" fill="none" stroke="#daf0fa" stroke-width="1.2" stroke-linecap="round" stroke-opacity=".78"/></g>');
 return crystal+(fly?'<g class="h22-will-flight"><path d="M-54 1-35-7-23-4-15-13-5-9 0-17 12-11 23-9 20-1 16 5 8 9 1 14-9 7-21 9-32 4Z" fill="'+fill('will')+'"/>'+
  '<path d="M-34-5-25-3-13-10-6-7 3-13 15-8 20-7M-19 5-7 4 4 8 14 2" fill="none" stroke="#d0f0fc" stroke-width="1.19" stroke-linecap="round" stroke-opacity=".81"/></g>':'')+end(
  '<g class="h22-will-land"><path d="M-24 9-11-3-7-13 0-11 4-15 13-9 22-8 18 1 12 8 5 13 0 9-12 14Z" fill="'+fill('will')+'"/>'+
  '<path d="M-16 9-7 3 1-6 6-10 14-8M0 10 9 5 16-1" fill="none" stroke="#d7f4fc" stroke-width="1.27" stroke-linecap="round" stroke-opacity=".79"/></g>');
}
function heroAscentsMake(id,fx,still,matched,visual){
 const allowed=heroAscentsEnabled&&heroAscentsMap[id];
 if(!allowed||!allowed.some(a=>a[0]===fx.family&&a[1]===fx.target))return null;
 const hit=owner=>matched.some(e=>e.type==='hit'&&e.target==='enemy'&&Number.isFinite(e.amount)&&e.amount>0&&(!owner||owner===e.source));
 const gain=(kind,target)=>matched.some(e=>e.type===kind&&e.target===target&&Number.isFinite(e.amount)&&e.amount>0);
 const bond=!!visual.petTempo||matched.some(e=>e.type==='status'&&e.status==='bond');
 if((id==='legend_beast_1'||id==='legend_dragonmaster_3'&&fx.family==='link')&&!bond)return null;
 if(['legend_frostseer_3','legend_templar_2','legend_assassin_3'].includes(id)&&!hit('hero'))return null;
 if(id==='legend_dragonmaster_3'&&fx.family==='bolt'&&!hit('pet'))return null;
 if(id==='legend_bloodsage_3'&&((fx.family!=='heal'&&!hit('hero'))||(fx.family!=='burst'&&!gain('heal','hero')&&!visual.renewal)))return null;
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
 const petMark=fx.target==='pet',dragon=id==='legend_dragonmaster_3';
 const cx=target.left+target.width*(petMark?.86:.5)-x;
 const cy=target.top+target.height*(petMark?.6:id==='legend_bloodsage_3'&&fx.target==='hero'?.57:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx+(petMark?12:dragon&&fx.target==='hero'?19*dir:0),petMark?17:31,w-31));
 const ey=round(clamp(cy,petMark?16:26,h-26));
 const origin=id==='legend_bloodsage_3'?enemy:dragon?vfxAnchor('pet')?.getBoundingClientRect():hero;
 const sx=origin?round(clamp(origin.left+origin.width*(dragon?.74:id==='legend_bloodsage_3'?.46:dir===1?.71:.29)-x,8,w-8)):ex;
 const sy=origin?round(clamp(origin.top+origin.height*(dragon?.67:.56)-y,8,h-8)):ey;
 const transferable=id==='legend_templar_2'||id==='legend_bloodsage_3'&&fx.family==='drain'||dragon&&fx.family==='bolt';
 const fly=!still&&transferable&&origin&&Math.hypot(sx-ex,sy-ey)>=41;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-ascents',still?'hero-ascents-still':'hero-ascents-motion');
 node.dataset.polish=id;
 node.dataset.materialVariant=fx.family;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',dir,angle:angle+'deg',land:fly?'144ms':'0ms'}))node.style.setProperty('--h22-'+k,v);
 node.innerHTML=heroAscentsArt(id,++heroAscentsSerial,fx.family,fly);
 return {node,life:still?287:fly?361:({legend_frostseer_3:345,legend_bloodsage_3:249,legend_templar_2:231,legend_assassin_3:283,legend_beast_1:376,legend_dragonmaster_3:297})[id]};
}
