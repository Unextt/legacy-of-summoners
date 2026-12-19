// Fourth closed visual pass. Only previously observed combat outcomes are used.
const heroMasteryMode=null;
const heroMasteryEnabled=!['v13','v14','v15','v16','v17'].includes(heroMasteryMode);
const heroMasteryMap=Object.freeze({
 calamity:[['burst','enemy']],
 legend_oracle_1:[['ward','hero'],['mana','hero']],
 sig_ranger:[['bolt','enemy']],
 legend_guardian_1:[['slash','enemy']],
 sig_wardenpet:[['heal','hero']],
 sig_soulbinder:[['link','pet']]
});
let heroMasterySerial=0;
function heroMasteryArt(id,serial,mode,fly){
 const fill=n=>'url(#h18-'+serial+'-'+n+')',name=n=>'h18-'+serial+'-'+n;
 const end=m=>'<g class="h18-end">'+m+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='calamity')return grad('rift',[[0,'#2d1c48',.13],[.33,'#7133a1',.84],[.63,'#9b54d8',.72],[1,'#e7bcf8',.95]],'91%','38%')+end(
  '<g class="h18-rift"><path d="M7-39Q5-28-4-19-14-9-18 3-12 17-17 26L-8 20 1 11 8 8 10-3 19-16 14-14 17-31 10-23Z" fill="'+fill('rift')+'"/>'+
  '<path d="M7-29 5-17-4-8-7 6-14 20-6 14 2 6 6-6 11-13 12-24Z" fill="#22133a" opacity=".8"/>'+
  '<path d="M8-31 5-18-5-7-8 7-14 20M13-22 11-12 5-5 2 7" fill="none" stroke="#e5c4ff" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".8"/>'+
  '<path d="M-25 4-28 9-21 7ZM17-15 25-22 22-16ZM0 19 5 15 4 22Z" fill="#bf7dea" opacity=".82"/></g>');
 if(id==='legend_oracle_1'){
  const gradient=grad('oracle',[[0,'#b9752d',.13],[.28,'#edb94e',.58],[.62,'#ffe69a',.9],[1,'#fff2bd',.51]],'75%','93%');
  if(mode==='mana')return gradient+end('<g class="h18-oracle-mana">'+
   '<path d="M-18 26Q-11 20-10 12-5 16-8 25-12 31-18 26ZM2 19Q1 8 9 2 6 9 10 14 9 20 2 19ZM18 11Q16 3 21-1 20 3 23 7 22 11 18 11Z" fill="'+fill('oracle')+'"/>'+
   '<path d="M-18 27Q-22 19-19 15M-3 23Q-5 17-3 11M15 16Q12 11 16 6" fill="none" stroke="#f8d879" stroke-width="1.1" stroke-linecap="round" stroke-opacity=".65"/></g>');
  return gradient+end('<g class="h18-face"><g class="h18-oracle-ward">'+
   '<path d="M-26-21Q-11-34 11-27 21-25 28-14 12-18 6-14-5-5-3 8 0 20 16 24-3 28-12 17-24 2-17-13Z" fill="'+fill('oracle')+'" opacity=".65"/>'+
   '<path d="M-23-21Q-8-30 9-24M-15-9Q-19 6-10 17 2 29 18 23M-8-6Q-11 3-7 12" fill="none" stroke="#fff0b3" stroke-width="1.25" stroke-opacity=".82" stroke-linecap="round"/>'+
   '<path d="M-7 7-5 4-4 9ZM13-20 18-21 16-17ZM7 23 10 20 12 23Z" fill="#ffe1a0" opacity=".74"/></g></g>');
 }
 if(id==='sig_ranger')return grad('arrow',[[0,'#b88c32',0],[.43,'#e4b74b',.5],[.82,'#fbd463',.91],[1,'#fff3c2']],'96%','31%')+
  (fly?'<g class="h18-arrow-flight"><path d="M-63 2Q-37-4-11-3L9-2 15-7 29-1 17 4 10 2-8 1Q-34 5-63 2Z" fill="'+fill('arrow')+'"/>'+
   '<path d="M-39-5Q-16-4-1-2M-31 8Q-12 2 7 2" fill="none" stroke="#efd477" stroke-width="1.2" stroke-opacity=".58" stroke-linecap="round"/>'+
   '<path d="M1 0 24-1 17 2" fill="none" stroke="#fff1ba" stroke-width="1.22" stroke-linecap="round"/></g>':'')+end(
  '<g class="h18-arrow-contact"><path d="M-27 6-6-2 3-9 13-9 8-4 23-5 11 0 8 5-4 6-11 9Z" fill="'+fill('arrow')+'"/>'+
  '<path d="M-15 6 13-4 16-5M0 6 8 8" fill="none" stroke="#ffedaa" stroke-width="1.15" stroke-linecap="round" stroke-opacity=".78"/></g>');
 if(id==='legend_guardian_1')return grad('bronze',[[0,'#786140',0],[.39,'#b28b50',.57],[.77,'#f5cb83',.91],[1,'#fff0c7']],'84%','24%')+end(
  '<g class="h18-face"><g class="h18-rebound">'+
  '<path d="M-37 19Q-20 23-6 16L7 6 12 4 13-3 34-21 42-22 33-8 19 8 10 15-8 23Q-24 28-37 19Z" fill="'+fill('bronze')+'"/>'+
  '<path d="M-33 20Q-11 23 5 12L15 5 25-5 37-18M12 5 15 3" fill="none" stroke="#fff1c8" stroke-linecap="round" stroke-width="1.28" stroke-opacity=".88"/>'+
  '<path d="M31-18 37-26 39-25 37-20ZM29-3 36-4 33-1Z" fill="#f3cb78" opacity=".71"/></g></g>');
 if(id==='sig_wardenpet')return grad('air',[[0,'#edfaff',.82],[.28,'#adf0ff',.6],[.69,'#73cee8',.29],[1,'#5b87aa',0]],'96%','100%')+end(
  '<g class="h18-breath">'+
  '<path d="M-33 19Q-26 31-10 25-1 18 4 15 9 9 18 8 25 7 30 1 21 18 12 20 2 20-8 31-22 37-33 19Z" fill="'+fill('air')+'"/>'+
  '<path d="M-31 2Q-24 10-15 6-11 3-7-4 2-17 20-17 26-18 31-23 27-9 13-8-2-8-7 3-15 16-25 7Z" fill="'+fill('air')+'"/>'+
  '<path d="M-24 25Q-16 31-5 22 3 14 16 13M-24 6Q-13 10-8-2 0-13 14-13" fill="none" stroke="#d4f7ff" stroke-width="1.14" stroke-linecap="round" stroke-opacity=".76"/>'+
  '</g>');
 return grad('weave',[[0,'#684a97',0],[.33,'#9d67d7',.56],[.74,'#c895ef',.84],[1,'#f3d9fa']],'91%','34%')+end(
  '<g class="h18-unity"><path d="M-32 19Q-20 25-9 14-1 7 1-4 5-18 20-22 10-13 10-3 11 12-4 23-19 34-32 19Z" fill="'+fill('weave')+'"/>'+
  '<path d="M-26 28Q-7 33 3 18 6 11 14 9 26 6 30-7 29 12 16 16 11 18 7 23-9 40-26 28Z" fill="'+fill('weave')+'"/>'+
  '<path d="M-20 24Q-4 26 2 10 7-4 11-9M-14 31Q4 29 9 20 13 13 22 11" fill="none" stroke="#ead2f7" stroke-width="1.14" stroke-linecap="round" stroke-opacity=".75"/>'+
  '</g>');
}
function heroMasteryMake(id,fx,still){
 const allowed=heroMasteryEnabled&&heroMasteryMap[id];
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
 const pet=id==='sig_soulbinder';
 const cx=target.left+target.width*(pet?.8:.5)-x;
 const cy=target.top+target.height*(pet?.55:id==='sig_wardenpet'?.56:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx+(pet?12:id==='legend_oracle_1'?14*dir:0),pet?17:31,w-31));
 const ey=round(clamp(cy,pet?20:28,h-26));
 const sx=round(clamp(hero.left+hero.width*(dir===1?.71:.29)-x,8,w-8));
 const sy=round(clamp(hero.top+hero.height*.56-y,11,h-11));
 const fly=!still&&id==='sig_ranger'&&Math.hypot(ex-sx,ey-sy)>=40;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-mastery',still?'hero-mastery-still':'hero-mastery-motion');
 node.dataset.polish=id;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',dir,angle:angle+'deg',land:fly?'114ms':'0ms'}))
  node.style.setProperty('--h18-'+k,v);
 node.innerHTML=heroMasteryArt(id,++heroMasterySerial,fx.family,fly);
 return {node,life:still?287:fly?309:({calamity:337,legend_oracle_1:375,sig_ranger:208,legend_guardian_1:270,sig_wardenpet:377,sig_soulbinder:375})[id]};
}
