// Closed V26, racial action art. The same saved drain/curse ID has a
// different meaning for each race, including which outcomes are independent.
let heroRaceDrainCurseSerial=0;
function heroRaceDrainCurseArt(kind,serial,travel){
 const name='h26dc-'+serial,fill='url(#'+name+')';
 const art=(draw,palette,x2='83%',y2='30%')=>'<defs><linearGradient id="'+name+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  palette.map(([o,c,a])=>'<stop offset="'+o+'" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+'</linearGradient></defs>'+draw;
 const line=(d,c,w=1.28)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity=".90"/>';
 const shape=d=>'<path d="'+d+'" fill="'+fill+'"/>';
 const group=(c,d)=>'<g class="h26dc-'+c+'">'+d+'</g>';
 const crimson=[[0,'#742b39',.2],[.39,'#b94648',.62],[.74,'#f87866',.87],[1,'#ffd7bc',.96]];
 const daylight=[[0,'#9b682e',.17],[.37,'#d7a346',.70],[.72,'#f5d774',.89],[1,'#fff2b0',.98]];
 const blossom=[[0,'#66772d',.15],[.39,'#98ba4b',.64],[.74,'#d4e373',.88],[1,'#fff8c0',.97]];
 const fern=[[0,'#285f3a',.19],[.38,'#50a45e',.62],[.72,'#95d866',.91],[1,'#d6f191',.97]];
 const shade=[[0,'#573770',.25],[.38,'#9055aa',.68],[.74,'#ca85da',.88],[1,'#f3d9f9',.95]];
 if(kind==='harvest'){
  // World-local start/end coordinates; omit the channel entirely in reduced motion.
  const trail=travel?'<g class="h26dc-stream"><path d="'+travel.d+'" pathLength="100" fill="none" stroke="#ab454c" stroke-width="4" stroke-linecap="round" opacity=".58"/>'+
   '<path d="'+travel.d+'" pathLength="100" fill="none" stroke="#fdd1b1" stroke-width="1.55" stroke-linecap="round" opacity=".91"/></g>':'';
  return [art(group(travel?'bloodArrival':'blood',
   shape('M1-25Q7-14 15-6Q21 2 17 10 13 19 1 19-9 19-16 10-19 2-14-6-5-15 1-25Z')+
   line('M-3-15Q-7-8-10-4-15 3-10 9M-5 14Q6 17 11 8','#ffd5be',1.45)+
   group('bloodShards',shape('M-28 5-23-4-19 4-23 10ZM21 7 28-2 29 7 25 12Z'))),crimson),trail];
 }
 if(kind==='bloodCut')return [art(group('bloodCut',
  shape('M-29 12Q-22-3-9-6-5-9-6-20 1-14 3-8 9-12 17-11 13-6 10-2 20-3 27 3 19 8 11 8 3 16-1 16-10 11-18 17-29 12Z')+
  line('M-24 11Q-16 1-7-2 0-5-2-12M3 9Q12 4 22 4','#ffb9aa')),crimson),''];
 if(kind==='radiance')return [art(group('bloom',
  shape('M-2-32 3-23 2-13 9-9 19-10 13-4 9 0 17 8 6 6 2 15-2 26-7 15-5 5-14 8-21 4-13-2-7-6-5-18Z')+
  line('M-2-23-3-10-13 0-6 2-2 12 0 18M1-9 8-5 14-6M1 0 8 2','#fff7cb',1.45)+
  '<path d="M-26-6-20-10-17-5-21-2ZM19 10 24 6 29 10 23 14Z" fill="#d8e382" opacity=".85"/>'),blossom,'67%','20%'),''];
 if(kind==='dawnHit')return [art(group('dawnHit',
  shape('M0-28 3-10 15-15 11-5 27-1 12 4 17 12 5 10 0 21-4 8-17 12-10 4-26-1-11-6-15-16-3-11Z')+
  line('M0-21V15M-19-1 0 0 20-1M-10-10 0-4 10-10','#fff5b1',1.43)),daylight),''];
 if(kind==='breathe')return [art(group('breathe',
  shape('M-31 13Q-16 19-8 11-4 5-2-4-16-7-21-18-11-21-4-14-2-12-1-7 6-14 17-16 22-13 15-3 7 0 2 2 0 9 11 0 30 4 25 14 15 16 6 12 3 12-3 20-17 22-26 19-31 13Z')+
  line('M-27 16Q-13 22-5 12 0 5 0-6M-1-5Q-10-11-16-16M3-2Q9-6 16-12M1 12Q10 7 24 8','#d8ed9c',1.47)+
  '<path d="M-21 3-25 0-21-4-17-1ZM22-2 25-8 30-7 28-3Z" fill="#b9dd83" opacity=".85"/>'),fern,'87%','10%'),''];
 if(kind==='leafHit')return [art(group('leafHit',
  shape('M-31 13Q-16-4-5-9 9-14 25-13 18-3 10 2 17 4 23 2 16 11 3 14-8 18-12 12-22 19-31 13Z')+
  line('M-27 12Q-12 2-4-2 8-9 19-10M-5 11Q5 10 11 6','#cde999',1.32)),fern),''];
 if(kind==='fracture')return [art(group('fracture',
  shape('M-31-9-24-20-11-20-4-14-7-6-5 0-14 10-21 20-25 16-21 7-22 0ZM30-13 21-21 11-16 7-10 13-1 6 5 9 12 18 18 24 11 20 8 27 2Z')+
  line('M-28-10-23-16-12-16-8-13-11-6-10-1-19 8M27-12 21-17 13-13 11-10 17-1 11 5 13 10','#e3b2ed',1.35)+
  '<path d="M-1-5 3 0-1 9-5 4ZM4-19 6-24 9-22 7-17Z" fill="#e1a8ec" opacity=".88"/>'),shade),''];
 if(kind==='justice')return [art(group('justice',
  shape('M-1-28 5-23 3-13 13-12 17-7 9-5 4-6 3 13 11 17 10 21-12 21-13 16-4 13-4-6-11-5-20-7-13-12-4-13Z')+
  line('M-1-24-1 15M-15-9H14M-23 1Q-22 7-16 7-10 7-9 1M9 1Q10 7 16 7 22 7 23 1M-16-9-21 0-11 0ZM16-9 11 0 21 0Z','#ffeaa4',1.27)+
  '<path d="M-22 14-16 13-16 17-20 18ZM16 15 22 13 22 17 17 19Z" fill="#e5bd66" opacity=".75"/>'),daylight,'70%','18%'),''];
 return [art(group('thorn',
  shape('M-31 12Q-23 3-13 6-10-5-20-10-11-11-5-4-3-9-6-22 2-19 4-8 8-11 16-17 24-16 25-10 15-5 12-1 23-5 30 2 27 10 20 8 23 4 17 4 11 11 0 15-9 12-16 19-26 17-31 12Z')+
  line('M-27 12Q-19 6-11 9-4 9 1 3 7-5 18-12M-6 6Q-8-4-15-7M3 0Q2-14-3-18M11 8Q18 2 23 2','#bde88a',1.32)+
  '<path d="M-21-1-25-3-26-7-21-8ZM13-19 11-23 16-24 18-20ZM29-6 34-10 35-6 32-3Z" fill="#b5dd6f" opacity=".83"/>'),fern),''];
}
function heroRaceDrainCurseMake(race,id,fx,still,matching,visual={}){
 if(!['shadow','dawn','wild'].includes(race)||!['drain','curse'].includes(id))return null;
 const {family,target}=fx;
 const landed=matching.some(e=>e.type==='hit'&&e.target==='enemy'&&e.source==='hero'&&Number.isFinite(e.amount)&&e.amount>0);
 const healed=matching.some(e=>e.type==='heal'&&e.target==='hero'&&Number.isFinite(e.amount)&&e.amount>0);
 let kind=null,life=360;
 if(id==='curse'&&target==='enemy'&&family==='curse'){
  const bound=race==='wild'?visual.poison:matching.some(e=>e.type==='status'&&e.status==='weak'&&e.target==='enemy');
  if(bound){kind={shadow:'fracture',dawn:'justice',wild:'thorn'}[race];life=386;}
 }
 if(id==='drain'){
  if(target==='hero'){
   if(race==='shadow'&&family==='drain'&&landed&&healed){kind='harvest';life=395;}
   if(race==='dawn'&&family==='heal'&&healed){kind='radiance';life=360;}
   if(race==='wild'&&family==='heal'&&(healed||visual.renewal)){kind='breathe';life=377;}
  }else if(target==='enemy'&&landed){
   if(race==='shadow'&&family==='burst'){kind='bloodCut';life=271;}
   if(race==='dawn'&&family==='bolt'){kind='dawnHit';life=273;}
   if(race==='wild'&&family==='slash'){kind='leafHit';life=278;}
  }
 }
 if(!kind)return null;
 const anchor=vfxAnchor(target),pt=anchor?.getBoundingClientRect();
 const stage=anchor?.closest('.combat')?.querySelector('.scene-backdrop')?.getBoundingClientRect();
 if(!pt?.width||!pt.height||!stage?.width||!stage.height)return null;
 const x=Math.max(0,Math.ceil(stage.left)),y=Math.max(0,Math.ceil(stage.top));
 const w=Math.min(innerWidth,Math.floor(stage.right))-x,h=Math.min(innerHeight,Math.floor(stage.bottom))-y;
 if(w<95||h<52)return null;
 const hero=vfxAnchor('hero')?.getBoundingClientRect(),enemy=vfxAnchor('enemy')?.getBoundingClientRect();
 const dir=(hero?.left??0)>(enemy?.left??innerWidth)?-1:1;
 const round=n=>Math.round(n*10)/10;
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const cx=pt.left+pt.width*.50-x,cy=pt.top+pt.height*(id==='curse'?.58:.55)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx,35,w-35)),ey=round(clamp(cy,28,h-26));
 let travel=null;
 if(kind==='harvest'&&!still&&enemy?.width&&enemy.height){
  const sx=round(clamp(enemy.left+enemy.width*.51-x,8,w-8));
  const sy=round(clamp(enemy.top+enemy.height*.54-y,8,h-8));
  if(Math.hypot(sx-ex,sy-ey)>=45)travel={d:'M'+sx+' '+sy+' Q'+round((sx+ex)/2)+' '+round(clamp((sy+ey)/2-28,8,h-8))+' '+ex+' '+ey};
 }
 const [art,thread]=heroRaceDrainCurseArt(kind,++heroRaceDrainCurseSerial,travel);
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-races-drain-curse',still?'hero-race-dc-still':'hero-race-dc-motion');
 node.dataset.polish=id;
 node.dataset.race=race;
 node.dataset.materialVariant=family;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 node.innerHTML=thread+'<g class="h26dc-anchor" transform="translate('+ex+' '+ey+')"><g transform="scale('+dir+' 1)">'+art+'</g></g>';
 return {node,life:still?287:life};
}
