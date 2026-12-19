// Closed V24: materials react only to the settled, already observed action.
const heroVowsEnabled=true;
const heroVowsMap=Object.freeze({
 legend_chaos_2:[['burst','enemy'],['mana','hero']],
 legend_pyro_1:[['burn','enemy']],
 legend_guardian_3:[['ward','hero'],['burst','enemy'],['heal','hero']],
 legend_ravager_2:[['slash','enemy']],
 legend_beast_2:[['burst','enemy'],['link','pet']],
 legend_wardenpet_1:[['slash','enemy'],['ward','hero']]
});
let heroVowsSerial=0;
function heroVowsArt(id,serial,family,g){
 const fill=n=>'url(#h24-'+serial+'-'+n+')',name=n=>'h24-'+serial+'-'+n;
 const end=m=>'<g class="h24-end">'+m+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='legend_chaos_2'){
  const tone=grad('weft',[[0,'#5d3478',.11],[.36,'#9b69a9',.64],[.73,'#d58dde',.86],[1,'#f8d3f0',.91]],'91%','32%');
  const motes='<path d="M-19 16Q-15 6-7 4-5 8-11 13-14 18-19 16ZM-2 17Q1 8 8 6 12 11 7 15 2 19-2 17ZM11 5Q15-3 19-1 20 4 15 7Z" fill="'+fill('weft')+'"/><path d="M-14 18-8 9M-1 20 7 12M12 8 17 2" fill="none" stroke="#f1cafa" stroke-width="1.17" stroke-linecap="round" stroke-opacity=".8"/>';
  if(family==='mana')return tone+end('<g class="h24-chaos-mana">'+motes+'</g>');
  return tone+end('<g class="h24-weft-left"><path d="M-39-6Q-29-24-15-23L-6-27-10-15-4-10-12-5-7 0-19 7-15 12-29 16-34 10-32 3Z" fill="'+fill('weft')+'"/>'+
   '<path d="M-35-11Q-27-21-16-20L-9-24M-10-16-4-10-12-5-7 0-19 7" fill="none" stroke="#ebbfeb" stroke-width="1.24" stroke-linecap="round" stroke-opacity=".83"/></g>'+
   '<g class="h24-weft-right"><path d="M39 4Q29 23 14 22L5 27 9 15 3 10 11 4 7 0 18-8 15-12 29-16 34-10 33-4Z" fill="'+fill('weft')+'"/>'+
   '<path d="M35 9Q27 21 15 19L8 24M9 15 3 10 11 4 7 0 18-8" fill="none" stroke="#f3cbf0" stroke-width="1.24" stroke-linecap="round" stroke-opacity=".84"/></g>')+
   (g.mana?'<g class="h24-home"><g class="h24-chaos-home">'+motes+'</g></g>':'');
 }
 if(id==='legend_pyro_1')return grad('kindle',[[0,'#85502c',.16],[.38,'#d1813c',.70],[.72,'#f8bd54',.91],[1,'#fff0a5',.93]],'90%','39%')+end(
  '<g class="h24-kindle"><path d="M-27 11Q-20 1-13-3-7-7-2-9 5-12 9-21 13-16 11-11 17-11 24-16 25-8 19-2 16 3 11 10 2 12-4 16-12 13-19 16-27 11Z" fill="'+fill('kindle')+'"/>'+
  '<path d="M-21 10Q-13 9-8 3 0-3 7-6 14-9 16-14M-6 12Q8 10 14 3" fill="none" stroke="#ffde8a" stroke-width="1.28" stroke-linecap="round" stroke-opacity=".86"/></g>'+
  (g.sparks?'<g class="h24-kindle-sparks"><path d="M-15 4-21-5-17-7-14-2ZM8-12 13-24 18-19 14-11ZM20 5 29 0 31 4 26 9Z" fill="#ffcf72" opacity=".85"/></g>':''));
 if(id==='legend_guardian_3'){
  const tone=grad('citadel',[[0,'#355d83',.12],[.36,'#5692bc',.62],[.74,'#9bd8f3',.82],[1,'#e1f6fc',.90]],'85%','28%');
  if(family==='burst')return tone+end('<g class="h24-face"><g class="h24-citadel-hit"><path d="M-34 8-16-7-1-15 15-11 27-4 22 3 10 7 6 15-8 14-19 17Z" fill="'+fill('citadel')+'"/>'+
   '<path d="M-28 9-13-4-1-10 14-8 22-4M-11 13 3 8 10 7" fill="none" stroke="#d4f1fc" stroke-width="1.28" stroke-linecap="round" stroke-opacity=".83"/></g></g>');
  if(family==='heal')return tone+end('<g class="h24-citadel-heal">'+
   '<path d="M-25 16Q-18 17-13 7-10 2-4 1-4 6-9 13-15 22-25 16ZM2 19Q8 9 14 6 19 1 17-4 23 1 20 9 15 18 2 19Z" fill="'+fill('citadel')+'"/>'+
   '<path d="M-20 17Q-12 16-9 9M6 17 15 11 20 3" fill="none" stroke="#d5f3fd" stroke-width="1.19" stroke-linecap="round" stroke-opacity=".79"/></g>');
  return tone+end('<g class="h24-face"><g class="h24-citadel-body"><path d="M-30 20-30 5-21-10-4-21 17-12 23 4 18 22 6 28-10 25-24 28Z" fill="'+fill('citadel')+'" opacity=".60"/>'+
   '<path d="M-30 20-30 5-21-10-4-21 17-12 23 4 18 22 6 28M-14 20-17 10-9-1 1-8 12-3 16 7 11 18 5 21" fill="none" stroke="#bce8fc" stroke-width="1.27" stroke-linecap="round" stroke-opacity=".8"/>'+
   '<path d="M-24 25-5 20 10 24 20 21" fill="none" stroke="#6badd6" stroke-width="1.37" stroke-linecap="round" stroke-opacity=".73"/></g></g>');
 }
 if(id==='legend_ravager_2')return grad('ravage',[[0,'#712c2c',.12],[.37,'#a64235',.63],[.72,'#e46348',.88],[1,'#ffd3ab',.95]],'72%','99%')+end(
  '<g class="h24-face"><g class="h24-ravage"><path d="M-28-28-3-35 15-27 28-11 21 6 9 15-13 18-27 25-16 10-5 2-9-9-17-18Z" fill="'+fill('ravage')+'"/>'+
  '<path d="M-25-27-3-35 14-28 24-15 22-3 13 7 0 11M-15 15-4 8 1 2" fill="none" stroke="#ffc2a3" stroke-width="1.37" stroke-linecap="round" stroke-opacity=".87"/>'+
  '<path d="M-17-25-2-26 13-19 18-9 15-2 6 3 10-5 8-13-7-21Z" fill="#783631" opacity=".56"/></g></g>');
 if(id==='legend_beast_2'){
  const tone=grad('beast',[[0,'#346582',0],[.38,'#5f9acb',.59],[.74,'#92caf5',.84],[1,'#e3f4ff',.91]],'96%','31%');
  if(family==='link')return tone+end('<g class="h24-beast-ready"><path d="M-22 12Q-15 12-10 6-7-2 1-5 6-4 7-1 0-3-4 5-10 18-22 12ZM-9 17Q1 21 7 12 14 4 21 5 16 7 12 13 5 24-9 17Z" fill="'+fill('beast')+'"/>'+
   '<path d="M-17 13Q-9 13-5 4M0 19Q8 16 11 11" fill="none" stroke="#d6edff" stroke-width="1.2" stroke-linecap="round" stroke-opacity=".79"/></g>');
  return tone+(g.fly?'<g class="h24-beast-flight"><path d="M-61 8Q-45 3-32 1-19-4-10-12L0-16 8-10 16-15 20-9 28-9 26-3 21 3 12 5 9 10 1 9-9 13-30 8-46 12Z" fill="'+fill('beast')+'"/>'+
   '<path d="M-46 9Q-25 4-13-4-4-11 3-9M-24 7Q-8 9 6 0 12-4 21-4" fill="none" stroke="#c4e6ff" stroke-width="1.2" stroke-linecap="round" stroke-opacity=".79"/></g>':'')+end(
   '<g class="h24-beast-hit"><path d="M-25 8-12-1-7-11 4-7 11-15 18-11 13-3 22 0 27 7 12 10 6 14-3 10-13 15Z" fill="'+fill('beast')+'"/>'+
   '<path d="M-16 8-6 1-2-4M2 7 10 1 12-2M5 11 14 7 20 7" fill="none" stroke="#d8efff" stroke-width="1.21" stroke-linecap="round" stroke-opacity=".83"/></g>');
 }
 const tone=grad('warden',[[0,'#744451',.12],[.37,'#a04f61',.63],[.73,'#d97183',.83],[1,'#ffc1bf',.89]],'89%','40%');
 if(family==='ward')return tone+end('<g class="h24-warden-ward"><path d="M-30 14Q-20-10-6-8 4-9 13-2 20 2 27-3 25 8 19 15 12 22 4 21-4 14-13 16-19 19-30 14Z" fill="'+fill('warden')+'"/>'+
  '<path d="M-26 14Q-15 0-7 1 1 0 10 9 16 13 22 8" fill="none" stroke="#ffc6c6" stroke-width="1.24" stroke-linecap="round" stroke-opacity=".81"/></g>');
 return tone+end('<g class="h24-face"><g class="h24-warden-mark"><path d="M-34 19Q-20 4-6-2 1-5 3-19 14-14 22-18 25-9 18-2 12 7 17 13 2 17-7 10-17 16-34 19Z" fill="'+fill('warden')+'"/>'+
  '<path d="M-26 16Q-18 10-6 5 6-1 8-12M-2 11Q6 16 15 12M10-8 19-12" fill="none" stroke="#ffb5bd" stroke-width="1.24" stroke-linecap="round" stroke-opacity=".84"/></g></g>');
}
function heroVowsMake(id,fx,still,matched,visual){
 const allowed=heroVowsEnabled&&heroVowsMap[id];
 if(!allowed||!allowed.some(a=>a[0]===fx.family&&a[1]===fx.target))return null;
 const hit=owner=>matched.some(e=>e.type==='hit'&&e.target==='enemy'&&Number.isFinite(e.amount)&&e.amount>0&&(!owner||owner===e.source));
 if(fx.family==='mana'&&!(visual.mana>0))return null;
 if(fx.target==='enemy'&&!hit(['legend_beast_2','legend_wardenpet_1'].includes(id)?'pet':'hero'))return null;
 if(id==='legend_beast_2'&&fx.family==='link'&&!visual.petTempo)return null;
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
 const petMark=fx.target==='pet',ward=fx.family==='ward';
 const cx=target.left+target.width*(petMark?.86:.5)-x;
 const cy=target.top+target.height*(petMark?.62:ward?.62:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx+(petMark?10:ward?dir*(id==='legend_guardian_3'?34:18):0),petMark?16:31,w-31));
 const ey=round(clamp(cy,petMark?16:26,h-26));
 const pet=id==='legend_beast_2'?vfxAnchor('pet')?.getBoundingClientRect():null;
 const sx=pet?round(clamp(pet.left+pet.width*.76-x,8,w-8)):ex;
 const sy=pet?round(clamp(pet.top+pet.height*.67-y,8,h-8)):ey;
 const fly=!still&&id==='legend_beast_2'&&fx.family==='burst'&&pet&&Math.hypot(sx-ex,sy-ey)>=41;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const gx=round(clamp(hero.left+hero.width*.56-x,23,w-23)),gy=round(clamp(hero.top+hero.height*.57-y,23,h-23));
 const mana=id==='legend_chaos_2'&&fx.family==='burst'&&visual.mana>0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-vows',still?'hero-vows-still':'hero-vows-motion');
 node.dataset.polish=id;
 node.dataset.materialVariant=fx.family;
 if(mana)node.dataset.gain='mana';
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',gx:gx+'px',gy:gy+'px',dir,angle:angle+'deg',land:fly?'145ms':'0ms'}))node.style.setProperty('--h24-'+k,v);
 node.innerHTML=heroVowsArt(id,++heroVowsSerial,fx.family,{fly,mana,sparks:!!visual.burn});
 return {node,life:still?287:mana?390:fly?361:({legend_chaos_2:343,legend_pyro_1:327,legend_guardian_3:385,legend_ravager_2:297,legend_beast_2:314,legend_wardenpet_1:360})[id]};
}
