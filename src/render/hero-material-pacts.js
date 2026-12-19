// Closed V20. Facts here are presentation inputs from the existing event batch.
const heroPactsEnabled=true;
const heroPactsMap=Object.freeze({
 legend_chaos_1:[['curse','enemy']],
 legend_oracle_3:[['heal','hero'],['ward','hero'],['mana','hero']],
 legend_assassin_2:[['curse','enemy']],
 legend_templar_3:[['burst','enemy']],
 legend_dragonmaster_2:[['burn','enemy']],
 legend_spirit_2:[['ward','hero'],['curse','enemy']]
});
let heroPactsSerial=0;
function heroPactsArt(id,serial,family,fly){
 const fill=n=>'url(#h20-'+serial+'-'+n+')',name=n=>'h20-'+serial+'-'+n;
 const end=m=>'<g class="h20-end">'+m+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='legend_chaos_1')return grad('decay',[[0,'#4b276d',.25],[.38,'#8335b1',.71],[.76,'#b76df0',.86],[1,'#e1b5fa',.79]],'85%','24%')+end(
  '<g class="h20-decay">'+
  '<path d="M-25-24-9-18-8-12-15-5-7 0-13 9-9 13-16 24-19 18-14 10-19 8-20 1-25-5-23-11-34-18Z" fill="'+fill('decay')+'"/>'+
  '<path d="M29-20 14-16 16-8 9-2 17 2 12 11 19 14 12 23 22 17 22 10 27 7 22-1 25-8 32-12Z" fill="'+fill('decay')+'"/>'+
  '<path d="M-19-20-10-14-17-7-10 0-16 8-12 13-16 21M25-18 17-11 12-4 19 2 15 9 20 13" fill="none" stroke="#d7a1fc" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".82"/>'+
  '<path d="M-5-9 0-14 5-11 3-7ZM-8 15-3 10 0 14-4 18ZM3 4 9 0 8 6Z" fill="#c384ed" opacity=".77"/></g>');
 if(id==='legend_oracle_3'){
  const gradient=grad('oracle',[[0,'#fff6bb',.84],[.33,'#f3d16a',.76],[.65,'#d7a544',.42],[1,'#a57133',0]],'72%','100%');
  if(family==='ward')return gradient+end('<g class="h20-oracle-ward">'+
   '<path d="M-34 16Q-31-5-13-10-22 0-20 11-17 19-4 24-21 27-34 16ZM34 16Q31-5 13-10 22 0 20 11 17 19 4 24 21 27 34 16Z" fill="'+fill('oracle')+'"/>'+
   '<path d="M-30 15Q-22 24-12 22M30 15Q22 24 12 22" fill="none" stroke="#f8dfa3" stroke-width="1.17" stroke-linecap="round" stroke-opacity=".84"/></g>');
  if(family==='mana')return gradient+end('<g class="h20-oracle-mana">'+
   '<path d="M-23 21Q-16 10-10 9-10 17-16 22ZM-7 12Q-1 2 2-1 6 8 1 11ZM5 25Q9 17 14 16 15 23 12 26ZM16 10Q19 3 24 1 24 10 20 12Z" fill="'+fill('oracle')+'"/>'+
   '<path d="M-19 27Q-7 21-4 14M9 29Q23 19 23 13" fill="none" stroke="#eecb73" stroke-width="1.13" stroke-linecap="round" stroke-opacity=".74"/></g>');
  return gradient+end('<g class="h20-oracle-heal">'+
   '<path d="M-33 29Q-42 15-23 8-12 3-10-8-12 4-17 12-24 23-10 24-7 10 5 1 15-7 15-15 25-2 11 10 5 17 6 23 18 18 23 10 25 22 15 28 1 39-12 34-25 34-33 29Z" fill="'+fill('oracle')+'"/>'+
   '<path d="M-25 24Q-18 30-10 26M-8 28Q-4 17 7 9 18 0 18-9M8 25Q19 23 23 14" fill="none" stroke="#fff0b0" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".83"/>'+
   '<path d="M-21 8-20 0-16 2-17 7ZM11-12 13-19 17-17 17-12Z" fill="#ffefb0" opacity=".73"/></g>');
 }
 if(id==='legend_assassin_2')return grad('venom',[[0,'#385736',0],[.35,'#619643',.55],[.75,'#9bda69',.9],[1,'#d9f9af',.89]],'83%','30%')+end(
  '<g class="h20-face"><g class="h20-venom">'+
  '<path d="M-39 14Q-14 18 4 5L37-19 31-10 16 1 4 10Q-16 22-39 14Z" fill="'+fill('venom')+'"/>'+
  '<path d="M-27 16Q-7 17 12 3L34-17M-9 20Q5 16 11 9" fill="none" stroke="#dcf8b4" stroke-width="1.22" stroke-linecap="round" stroke-opacity=".85"/>'+
  '<path d="M-11 14Q-17 8-9 0-11 7-5 11ZM1 9Q-3 0 4-5 2 1 7 6ZM12 3Q13-6 21-7 17-4 18-1Z" fill="'+fill('venom')+'" opacity=".65"/></g></g>');
 if(id==='legend_templar_3')return grad('justice',[[0,'#aa8849',.13],[.38,'#dfba57',.65],[.74,'#f9df7d',.92],[1,'#fff4cb']],'79%','86%')+end(
  '<g class="h20-justice"><path d="M-12-46 6-37 12-33 8-19 13-15 7-6 8 1-6 23-8 7-6-4-10-14-5-18Z" fill="'+fill('justice')+'"/>'+
  '<path d="M-8-40 3-28 1-18 5-15 1-7 1 2-5 18M-17-13-8-15M7-11 17-8" fill="none" stroke="#fff5c3" stroke-width="1.39" stroke-linecap="round" stroke-opacity=".9"/>'+
  '<path d="M-20 21-10 15-5 19 1 17 6 20 18 17 23 21 6 24-5 22-14 25Z" fill="'+fill('justice')+'" opacity=".77"/></g>');
 if(id==='legend_dragonmaster_2')return grad('breath',[[0,'#543974',0],[.37,'#9465b5',.62],[.74,'#ca83e8',.8],[1,'#f2caff',.91]],'95%','53%')+
  (fly?'<g class="h20-breath-fly"><path d="M-71 0Q-48 5-28-3-14-8-5-8L13-16 23-12 18-6 26-2 20 6 24 10 13 13 0 11Q-19 8-26 5-47 10-71 0Z" fill="'+fill('breath')+'"/>'+
  '<path d="M-51 4Q-34 6-20 1L4-4 16-8M-30 6Q-10 3 4 6 15 9 20 5" fill="none" stroke="#e8b8fb" stroke-width="1.15" stroke-linecap="round" stroke-opacity=".8"/></g>':'')+end(
  '<g class="h20-breath-land"><path d="M-29 5Q-16-2-9-3-6-12 7-16 21-13 25-7 23-2 17-3 16 0 23 3 23 10 8 12-1 13-9 8-17 11-29 5Z" fill="'+fill('breath')+'"/>'+
  '<path d="M-19 6Q-9 5-4-2 5-9 14-10M1 7Q5 10 19 5" fill="none" stroke="#efc7fb" stroke-width="1.19" stroke-linecap="round" stroke-opacity=".76"/></g>');
 const gradient=grad('veil',[[0,'#705a4c',.16],[.27,'#caa46e',.52],[.64,'#f0c687',.71],[1,'#f5e1ba',.4]],'80%','49%');
 if(family==='curse')return gradient+end('<g class="h20-veil-weak">'+
  '<path d="M-22-20Q-11-23 4-16 17-11 24-18 22-5 15 2 12 8 17 17 4 21-2 10-7 5-12 3-18 1-22-20Z" fill="'+fill('veil')+'"/>'+
  '<path d="M-18-18Q-13-1-3 2 2 4 6 11M4-14Q14-8 20-12" fill="none" stroke="#f0c47e" stroke-width="1.2" stroke-linecap="round" stroke-opacity=".74"/></g>');
 return gradient+end('<g class="h20-face"><g class="h20-veil-ward">'+
  '<path d="M-35-16Q-15-25-3-23 12-24 21-15 29-8 29 4L24 25 9 21 7 13-1 15-16 9-26 7Z" fill="'+fill('veil')+'"/>'+
  '<path d="M-35-16Q-13-16-5-10 1-4 10-9 19-14 27-3L26 11 20 21 8 15 4 6-5 7-19-1Z" fill="#ffe4ab" opacity=".18"/>'+
  '<path d="M-29-12Q-14-13-7-7 1 0 11-4 21-7 26 1L24 17" fill="none" stroke="#ffe0a6" stroke-width="1.27" stroke-linecap="round" stroke-opacity=".86"/>'+
  '<path d="M-16-17Q-5-21 5-16M3 9Q11 4 18 9" fill="none" stroke="#aa8050" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".55"/></g></g>');
}
function heroPactsMake(id,fx,still,matched,visual){
 const allowed=heroPactsEnabled&&heroPactsMap[id];
 if(!allowed||!allowed.some(a=>a[0]===fx.family&&a[1]===fx.target))return null;
 const hit=owner=>matched.some(e=>e.type==='hit'&&e.target==='enemy'&&Number.isFinite(e.amount)&&e.amount>0&&(!owner||owner===e.source));
 const status=k=>matched.some(e=>e.type==='status'&&e.target==='enemy'&&e.status===k);
 const gain=(kind,target)=>matched.some(e=>e.type===kind&&e.target===target&&Number.isFinite(e.amount)&&e.amount>0);
 if((id==='legend_chaos_1'||id==='legend_spirit_2'&&fx.family==='curse')&&!status('weak'))return null;
 if(id==='legend_assassin_2'&&!status('bleed'))return null;
 if(id==='legend_templar_3'&&!hit()||id==='legend_dragonmaster_2'&&!hit('pet'))return null;
 if(id==='legend_oracle_3'&&fx.family==='heal'&&!gain('heal','hero')&&!visual.renewal)return null;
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
 const spiritWard=id==='legend_spirit_2'&&fx.family==='ward';
 const cx=target.left+target.width*.5-x;
 const cy=target.top+target.height*(id==='legend_oracle_3'?.6:spiritWard?.46:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx+(spiritWard?dir*19:0),31,w-31)),ey=round(clamp(cy,28,h-26));
 const pet=id==='legend_dragonmaster_2'?vfxAnchor('pet')?.getBoundingClientRect():null;
 const sx=pet?round(clamp(pet.left+pet.width*.8-x,8,w-8)):ex;
 const sy=pet?round(clamp(pet.top+pet.height*.68-y,8,h-8)):ey;
 const fly=!still&&pet&&Math.hypot(sx-ex,sy-ey)>=45;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-pacts',still?'hero-pacts-still':'hero-pacts-motion');
 node.dataset.polish=id;
 node.dataset.materialVariant=fx.family;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',dir,angle:angle+'deg',land:fly?'151ms':'0ms'}))node.style.setProperty('--h20-'+k,v);
 node.innerHTML=heroPactsArt(id,++heroPactsSerial,fx.family,fly);
 return {node,life:still?287:fly?365:({legend_chaos_1:343,legend_oracle_3:390,legend_assassin_2:281,legend_templar_3:299,legend_dragonmaster_2:229,legend_spirit_2:389})[id]};
}
