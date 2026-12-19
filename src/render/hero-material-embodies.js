// Closed V23. Material effects observe only the settled packet; never alter it.
const heroEmbodiesEnabled=true;
const heroEmbodiesMap=Object.freeze({
 legend_oracle_2:[['bolt','enemy'],['mana','hero']],
 legend_bloodsage_2:[['burn','enemy']],
 legend_guardian_2:[['ward','hero'],['curse','enemy']],
 legend_ravager_1:[['slash','enemy']],
 legend_soulbinder_1:[['link','pet'],['mana','hero']],
 legend_dragonmaster_1:[['burn','enemy']]
});
let heroEmbodiesSerial=0;
function heroEmbodiesArt(id,serial,family,g){
 const fill=n=>'url(#h23-'+serial+'-'+n+')',name=n=>'h23-'+serial+'-'+n;
 const end=m=>'<g class="h23-end">'+m+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='legend_oracle_2'){
  const tone=grad('mana',[[0,'#2d6d93',0],[.35,'#369abd',.62],[.77,'#79daed',.85],[1,'#d4f7ff',.91]],'95%','47%');
  const motes='<path d="M-19 15Q-14 3-8 0-5 5-10 12-15 17-19 15ZM-2 17Q4 6 8 3 12 9 8 15 3 20-2 17ZM12 5Q17-3 21-1 22 5 17 8Z" fill="'+fill('mana')+'"/><path d="M-18 17Q-8 11-7 6M2 19Q9 15 10 10M13 8 20 2" fill="none" stroke="#a9eaff" stroke-width="1.16" stroke-linecap="round" stroke-opacity=".81"/>';
  if(family==='mana')return tone+end('<g class="h23-mana-solo">'+motes+'</g>');
  return tone+(g.fly?'<g class="h23-mana-flight"><path d="M-66 1Q-40 8-24 2-12 0-4-7 2-11 13-9 22-4 23 0 20 6 11 8 2 9-5 6-20 8-31 6-46 6-66 1Z" fill="'+fill('mana')+'"/>'+
   '<path d="M-52 3Q-34 7-16 2-4-1 5-6 15-6 19-1M-27 4Q-7 1 4 2" fill="none" stroke="#bcefff" stroke-width="1.16" stroke-linecap="round" stroke-opacity=".81"/></g>':'')+end(
   '<g class="h23-mana-land"><path d="M-21 8Q-15-1-8-3 0-5 5-13 12-11 12-5 17-3 22-6 21 3 14 8 5 12-1 10-10 11-21 8Z" fill="'+fill('mana')+'"/>'+
   '<path d="M-13 7Q-5 9 3 4 8 1 8-5M11 4Q17 4 18 0" fill="none" stroke="#d4f6fd" stroke-width="1.18" stroke-linecap="round" stroke-opacity=".84"/></g>')+
   (g.back?(g.fly?'<g class="h23-mana-return"><path d="M-49 1Q-32-3-18 0-8-5 2-4 10-4 16 0 10 6 0 5-11 7-19 4-38 7-49 1Z" fill="'+fill('mana')+'"/>'+
   '<path d="M-27 3Q-17 1-9 2 1-1 12 0" fill="none" stroke="#b9f4fd" stroke-width="1.14" stroke-linecap="round" stroke-opacity=".81"/></g>':'')+
   '<g class="h23-origin"><g class="h23-mana-home">'+motes+'</g></g>':'');
 }
 if(id==='legend_bloodsage_2')return grad('rite',[[0,'#60303b',.12],[.36,'#a24a55',.67],[.74,'#df6c7d',.87],[1,'#ffd0cd',.9]],'83%','38%')+end(
  '<g class="h23-rite"><path d="M-30 20Q-21-5-8-8 0-12 8-24 7-11 5-5 17-8 23-19 27-9 18 2 12 8 18 15 9 23 1 23-4 19-12 24-21 24-30 20Z" fill="'+fill('rite')+'"/>'+
  '<path d="M-22 20Q-16 4-7 1 1-4 6-11M8 18Q16 12 13 7 11 3 17-3M-14 24 1 18 7 20" fill="none" stroke="#ffb5bb" stroke-width="1.23" stroke-linecap="round" stroke-opacity=".85"/></g>'+
  (g.sparks?'<g class="h23-rite-embers"><path d="M-14-1-16-9-11-8-11-4ZM13-12 18-21 21-18 17-11ZM22 8 29 1 30 5 25 10Z" fill="#efa0a3" opacity=".8"/></g>':''));
 if(id==='legend_guardian_2'){
  const tone=grad('steel',[[0,'#2c5276',.21],[.37,'#467fa6',.61],[.74,'#6fbce6',.78],[1,'#d3eefb',.92]],'85%','28%');
  if(family==='curse')return tone+end('<g class="h23-stone-weak"><path d="M-22-20 0-13 11-17 23-12 17 2 13 6 16 15 4 18-5 11-18 8Z" fill="'+fill('steel')+'"/>'+
   '<path d="M-17-16-9-6-2-3 5-5 12 3 10 9M-2-3-1 6 5 12" fill="none" stroke="#abdef3" stroke-width="1.19" stroke-linecap="round" stroke-opacity=".78"/></g>');
  return tone+end('<g class="h23-stone-l"><path d="M-40 17-36 4-24-11-15-14-12-5-22 4-27 16-23 23-32 26Z" fill="'+fill('steel')+'"/>'+
   '<path d="M-40 17-30 12-24-1-15-7M-32 24-29 17" fill="none" stroke="#bce2f7" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".79"/></g>'+
   '<g class="h23-stone-r"><path d="M39 14 33 0 23-14 15-15 12-4 21 3 27 16 24 22 33 23Z" fill="'+fill('steel')+'"/>'+
   '<path d="M39 14 31 9 24-3 15-8M33 21 29 14" fill="none" stroke="#c1e8fb" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".82"/></g>'+
   '<g class="h23-stone-bed"><path d="M-34 23-20 24-11 19 5 18 16 22 33 20 29 28 16 25 3 28-8 25-16 30Z" fill="'+fill('steel')+'"/></g>');
 }
 if(id==='legend_ravager_1')return grad('rush',[[0,'#783830',.08],[.4,'#b45d4d',.62],[.75,'#ed846c',.88],[1,'#ffd1b2',.94]],'95%','43%')+end(
  '<g class="h23-face"><g class="h23-rush"><path d="M-48 18Q-28 18-14 8L1-2 10-7 18-19 29-19 39-25 34-13 22-2 13 8-1 16-14 20-25 19Z" fill="'+fill('rush')+'"/>'+
  '<path d="M-36 18Q-18 16-2 7 11 1 19-9L34-21M-16 20-3 16 8 11" fill="none" stroke="#ffd0b5" stroke-width="1.29" stroke-linecap="round" stroke-opacity=".86"/></g>'+
  (g.tempo?'<g class="h23-rush-tail"><path d="M-45 21-28 13-15 16-28 19ZM-37 25-25 20-17 23-27 25Z" fill="'+fill('rush')+'" opacity=".65"/></g>':'')+'</g>');
 if(id==='legend_soulbinder_1'){
  const tone=grad('soul',[[0,'#795947',0],[.38,'#b99268',.56],[.74,'#e6b487',.83],[1,'#ffe0bb',.9]],'86%','31%');
  if(family==='mana')return tone+end('<g class="h23-resonance-mana"><path d="M-15 18Q-15 9-8 7-4 13-9 17ZM0 12Q3 3 10 2 11 8 6 13ZM9 24Q13 17 20 14 20 22 15 24Z" fill="'+fill('soul')+'"/>'+
   '<path d="M-14 22Q-8 19-7 15M4 13 8 6M12 26 18 21" fill="none" stroke="#f8d7af" stroke-width="1.18" stroke-linecap="round" stroke-opacity=".79"/></g>');
  return tone+end('<g class="h23-resonance"><path d="M-25 14Q-14 16-7 8-2 0 7-1 14 1 16 7 8 2 1 8-8 21-25 14Z" fill="'+fill('soul')+'"/>'+
   '<path d="M-14 22Q-3 23 5 14 8 10 16 8 22 7 27 1 27 10 18 12 7 14 3 22-7 28-14 22Z" fill="'+fill('soul')+'"/>'+
   '<path d="M-20 15Q-8 16-3 8 3 2 12 4M-8 24Q-2 24 6 17 12 12 21 10" fill="none" stroke="#ffe0bd" stroke-width="1.18" stroke-linecap="round" stroke-opacity=".82"/></g>');
 }
 return grad('brand',[[0,'#7f5a32',.15],[.36,'#ac793d',.64],[.73,'#efb76a',.84],[1,'#ffe9b2',.92]],'92%','36%')+end(
  '<g class="h23-brand"><path d="M-27 12Q-21-2-8-4 4-10 13-19 18-15 15-10 23-13 28-9 27-1 20 2 10 6 7 14-6 16-16 18-27 12Z" fill="'+fill('brand')+'"/>'+
  '<path d="M-22 11Q-16 2-6 0 4-3 11-11M-7 12Q2 12 6 5 12 1 22-4" fill="none" stroke="#ffe5ae" stroke-width="1.3" stroke-linecap="round" stroke-opacity=".85"/>'+
  '<path d="M-13 6-8 4-4 8-8 11ZM5-3 9-7 14-4 10 0Z" fill="#9b6b3b" opacity=".52"/></g>'+
  (g.sparks?'<g class="h23-brand-embers"><path d="M-15 3-21-4-18-6-15-3ZM12-13 18-23 22-19 17-14ZM19 7 25 0 29 1 26 7Z" fill="#ffca78" opacity=".84"/></g>':''));
}
function heroEmbodiesMake(id,fx,still,matched,visual){
 const allowed=heroEmbodiesEnabled&&heroEmbodiesMap[id];
 if(!allowed||!allowed.some(a=>a[0]===fx.family&&a[1]===fx.target))return null;
 const hit=owner=>matched.some(e=>e.type==='hit'&&e.target==='enemy'&&Number.isFinite(e.amount)&&e.amount>0&&(!owner||owner===e.source));
 const status=k=>matched.some(e=>e.type==='status'&&e.status===k);
 if(id==='legend_guardian_2'&&fx.family==='curse'&&!status('weak'))return null;
 if(id==='legend_dragonmaster_1'&&!hit('pet'))return null;
 if((id==='legend_oracle_2'&&fx.family==='bolt'||id==='legend_bloodsage_2'||id==='legend_ravager_1')&&!hit('hero'))return null;
 if(id==='legend_soulbinder_1'&&fx.family==='link'&&!visual.petTempo&&!status('bond'))return null;
 if(fx.family==='mana'&&!(visual.mana>0))return null;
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
 const petMark=fx.target==='pet',stone=id==='legend_guardian_2'&&fx.family==='ward';
 const cx=target.left+target.width*(petMark?.86:.5)-x;
 const cy=target.top+target.height*(petMark?.61:stone?.65:id==='legend_bloodsage_2'?.58:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx+(petMark?12:stone?dir*8:0),petMark?17:31,w-31));
 const ey=round(clamp(cy,petMark?16:26,h-26));
 const sx=round(clamp(hero.left+hero.width*(dir===1?.71:.29)-x,8,w-8));
 const sy=round(clamp(hero.top+hero.height*.57-y,8,h-8));
 const move=id==='legend_oracle_2'&&fx.family==='bolt';
 const fly=!still&&move&&Math.hypot(sx-ex,sy-ey)>=41;
 const back=move&&visual.mana>0;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-embodies',still?'hero-embodies-still':'hero-embodies-motion');
 node.dataset.polish=id;
 node.dataset.materialVariant=fx.family;
 if(back)node.dataset.gain='mana';
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',dir,angle:angle+'deg',backAngle:(angle+180)+'deg',land:fly?'137ms':'0ms'}))node.style.setProperty('--h23-'+k,v);
 node.innerHTML=heroEmbodiesArt(id,++heroEmbodiesSerial,fx.family,{fly,back,sparks:!!visual.burn,tempo:!!visual.tempo});
 return {node,life:still?287:back&&fly?418:fly?328:({legend_oracle_2:312,legend_bloodsage_2:341,legend_guardian_2:354,legend_ravager_1:284,legend_soulbinder_1:378,legend_dragonmaster_1:339})[id]};
}
