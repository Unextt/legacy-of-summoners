// Closed V26: race-shared skill IDs use a race-specific silhouette only after
// an observed outcome. The accepted Shadow projectile remains on its own code path.
const heroRaceEnabled=true;
const heroRaceMaterialMap=Object.freeze({
 shadow:{ward:['ward'],stun:['frost']},
 dawn:{bolt:['burst'],ward:['ward'],stun:['frost']},
 wild:{bolt:['slash'],ward:['ward','link'],stun:['curse']}
});
let heroRaceSerial=0;
function heroRaceBreaks(matches){return matches.some(e=>e.type==='bossInterrupt'&&e.target==='enemy');}
function heroRaceStunned(matches){return matches.some(e=>e.type==='status'&&e.target==='enemy'&&e.status==='stun');}
function heroRaceArt(race,id,family,n,g){
 const name='h26-'+n,paint='url(#'+name+')';
 const grad=(colors,x='100%',y='32%')=>'<defs><linearGradient id="'+name+'" x1="0%" y1="0%" x2="'+x+'" y2="'+y+'">'+colors.map(([at,color,alpha=1])=>'<stop offset="'+at+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 const end=m=>'<g class="h26-end">'+m+'</g>', face=m=>'<g class="h26-face">'+m+'</g>';
 const group=(k,m)=>'<g class="h26-'+k+'">'+m+'</g>';
 const shape=d=>'<path d="'+d+'" fill="'+paint+'"/>';
 const line=(d,c,w=1.35)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".92"/>';
 const gold=[[0,'#ba6e2d',.13],[.37,'#e1ac39',.66],[.73,'#ffd664',.91],[1,'#fff2b0',.98]];
 const shield=[[0,'#274c75',.20],[.34,'#3f81b0',.58],[.72,'#73c8ef',.85],[1,'#d7f2fe',.96]];
 const wild=[[0,'#684a2d',.14],[.36,'#aa8847',.66],[.72,'#d9b66c',.88],[1,'#f1deb3',.95]];
 if(id==='bolt'&&race==='dawn')return grad(gold,'96%','31%')+end(face(group('judgment',
     shape('M-28 25-18 6-14-6-4-10 4-24 13-27 12-15 18-21 25-19 18-8 12 0 7 11-2 17 1 11-9 17-11 24Z')+
     line('M-22 21-12 8-7-8 6-20 11-23M-7 11 0 6 8-4 17-14','#fff0ad',1.64)+
     '<path fill="#ffe29a" opacity=".84" d="M-20 1-27-1-26-5-18-3ZM9 15 16 19 13 23 8 19ZM18 5 26 0 29 2 24 6Z"/>')));
 if(id==='bolt')return grad([[0,'#284966',.12],[.36,'#468aa8',.59],[.74,'#79cbe9',.90],[1,'#dcfaff',.97]],'92%','33%')+end(face(group('rake',
     shape('M-38 7Q-23-9-13-14L-2-26 4-28 2-17 11-21 19-16 31-13 25-5 16-2 12 5 1 6-8 14-22 14-37 22-31 13Z')+
     line('M-32 10Q-24 2-14-2-10-7-6-14M-1 0Q9-6 16-9L25-10M-22 17-9 11 0 10','#c7f2fa',1.48)+
     '<path d="M12-11 17-12 15-9Z" fill="#edfcff"/>')));
 if(id==='ward'){
  if(race==='shadow')return grad([[0,'#172a51',.16],[.34,'#354974',.55],[.76,'#639ed5',.82],[1,'#c7e9fc',.90]],'95%','36%')+end(face(group('cloak',
    shape('M-30-14Q-14-29-2-19L8-10 18-6 22 3 28 9 20 18 24 27 9 20-4 21-2 14-18 17-29 10-22 0Z')+
    line('M-27-13Q-16-22-9-20-4-19 4-12L15-6Q16 4 25 9M-14-5Q-11 8 0 10 5 12 12 11M-12 16Q-1 13 8 17','#c3e3f7',1.44))));
  if(race==='dawn')return grad(shield,'93%','34%')+end(face(group('barrier',
    shape('M-26 16-25 1-14-7-5-21 5-16 12-20 21-14 24 0 20 13 14 19 5 18-5 24-19 25Z M-17 13-9 11-3 3-4-1-10 0-17 5Z')+
    line('M-26 16-25 1-14-7-5-21 5-16 12-20 21-14 24 0 20 13 14 19M-17 13-16 6-8 0-4-1M1 17 10 10 15 2','#d5f3fd',1.50)+
    '<path d="M-14 17-5 14-7 20-14 23ZM6-9 11-13 14-10 11-5Z" fill="#aee8fc" opacity=".64"/>')));
  if(family==='link')return grad(wild,'93%','28%')+end(face(group('stride',
    shape('M-26 13Q-17 13-13 5-9-2-1-3 4-3 4 0-4 4-6 11-12 17-26 13ZM1 18Q10 10 13 3 16-2 25-2 23 1 20 3 19 7 13 14 8 18 1 18Z')+
    line('M-22 13Q-13 13-8 5M6 17 17 6 22 2','#f8e0ab',1.42))));
  return grad(wild,'92%','31%')+end(face(group('bark',
    shape('M-31 19-26 8-21-3-14 2-7-14 0-10 9-16 13-6 24-3 23 6 19 11 20 16 12 24 1 17-9 23-19 14Z')+
    line('M-27 17-20 0-15 5-7-11-2-7 8-13 12-4 22-1M-15 13-8 8-4 0M0 16 6 10 15 6','#f4ddb2',1.49))));
 }
 if(race==='shadow')return grad([[0,'#28576e',.17],[.36,'#4e8da5',.58],[.74,'#86d2ec',.87],[1,'#dbf7fd',.93]],'91%','24%')+end(face(
  group('binding-l','<path d="M-32 5-25-6-14-10-4-6-5 0-13 2-16 9-26 13Z" stroke="'+paint+'" stroke-width="4" fill="none" stroke-linejoin="round"/>'+line('M-30 4-24-5-14-9-6-6','#e2f7fc'))+
  group('binding-r','<path d="M3 4 11-5 22-9 32-5 30 2 25 7 15 11 5 9Z" stroke="'+paint+'" stroke-width="4" fill="none" stroke-linejoin="round"/>'+line('M10-4 22-8 30-5M6 9 15 10 23 8','#ccf3fd'))+
  (g.cut?group('interrupt',shape('M-3-10 3-22 5-13 1-6-3 0-2 7-11 17-7 6-9 0Z')+line('M2-18-4-5-1 5-8 13','#eafaff')):'')));
 if(race==='dawn')return grad([[0,'#376f9c',.15],[.36,'#69aacd',.67],[.75,'#a6dff5',.88],[1,'#f0fcff',.92]],'93%','17%')+end(face(group('glare',
    shape('M-30 6Q-19-7-8-10L0-21 3-11 12-9 25-2 29 5 13 4 2 10-9 7-18 9Z')+
    line('M-23 4Q-9-4-3-5L0-12M3-6 12-3 22 2M0 4 10 2','#e1f7ff',1.42)+
    (g.cut?'<path d="M-11-9-17-23-12-19-7-10ZM14-8 26-18 24-13 17-5ZM8 10 18 21 15 20 5 11Z" fill="#ddf3fc" opacity=".87"/>':''))));
 const slow='<path d="M-33 19Q-20 19-15 11-11 7-12-8-5-3-6 8 0 9 4 0 10 1 13 11 18 17 23 16 18 9 25 5 27 13 33 19 24 22 17 21 7 16 0 22-10 22-19 17-24 22-33 19Z" fill="'+paint+'"/>'+
  line('M-28 20Q-19 20-13 12-7 5-10-4M-5 14Q1 13 4 6 9 10 11 15M23 18Q27 18 25 10','#eed0f4',1.49);
 return grad([[0,'#4a2d60',.20],[.34,'#804e99',.67],[.74,'#c57edd',.86],[1,'#efc1ef',.89]],'91%','18%')+end(face(
   (g.slow?group('roots',slow):group('root-break',shape('M-31 15Q-22 12-15 3-11-3-3-2-6 3-11 10-18 20-31 15ZM4 15Q12 8 16 1 20-8 26-8 25-1 19 6 14 15 4 15Z')+
    line('M-27 15Q-18 13-12 5M9 14 17 7 23-4','#ecc5f3',1.50)))+
   (g.cut?group('interrupt','<path d="M-6-8-1-15 2-10-3-4ZM5 4 13-2 13 2 8 7Z" fill="#f3d9fa"/>') : '')));
}
function heroRaceMake(race,id,fx,still,matching,visual){
 const families=heroRaceMaterialMap[race]?.[id];
 if(!families?.includes(fx.family))return null;
 const positive=(type,target)=>matching.some(e=>e.type===type&&e.source==='hero'&&e.target===target&&Number.isFinite(e.amount)&&e.amount>0);
 const cut=heroRaceBreaks(matching),slow=race==='wild'&&!!visual.slow;
 if(id==='bolt'&&!(fx.target==='enemy'&&positive('hit','enemy')))return null;
 if(id==='ward'&&!(fx.target==='hero'&&(fx.family==='ward'?positive('shield','hero'):!!visual.tempo)))return null;
 if(id==='stun'&&!(fx.target==='enemy'&&(cut||slow||heroRaceStunned(matching))))return null;
 const anchor=vfxAnchor(fx.target),pt=anchor?.getBoundingClientRect();
 const stage=anchor?.closest('.combat')?.querySelector('.scene-backdrop')?.getBoundingClientRect();
 if(!pt?.width||!pt.height||!stage?.width||!stage.height)return null;
 const x=Math.max(0,Math.ceil(stage.left)),y=Math.max(0,Math.ceil(stage.top));
 const w=Math.min(innerWidth,Math.floor(stage.right))-x,h=Math.min(innerHeight,Math.floor(stage.bottom))-y;
 if(w<95||h<52)return null;
 const a=vfxAnchor('hero')?.getBoundingClientRect(),b=vfxAnchor('enemy')?.getBoundingClientRect();
 const dir=a?.left>b?.left?-1:1,ward=id==='ward',guard=fx.family==='ward';
 const cx=pt.left+pt.width*.5-x,cy=pt.top+pt.height*(ward?.67:slow?.65:id==='stun'?.45:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const ex=clamp(cx+(ward?dir*(guard?31:11):0),37,w-37),ey=clamp(cy,28,h-28);
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-races',still?'hero-races-still':'hero-races-motion');
 node.dataset.polish=id;node.dataset.race=race;node.dataset.materialVariant=fx.family;
 if(id==='stun'){if(cut)node.dataset.interrupt='true';if(slow)node.dataset.slow='true';}
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 node.style.setProperty('--h26-x',ex.toFixed(1)+'px');node.style.setProperty('--h26-y',ey.toFixed(1)+'px');node.style.setProperty('--h26-dir',dir);
 node.innerHTML=heroRaceArt(race,id,fx.family,++heroRaceSerial,{cut,slow});
 return {node,life:still?287:ward?371:338};
}
function heroRaceSelect(race,id,profile,e,matched,state){
 const visual=e.abilityVisual||{};
 if(id==='stun'){
  if(!heroRaceBreaks(matched)&&!heroRaceStunned(matched)&&!(race==='wild'&&visual.slow))return null;
  return {family:race==='wild'?'curse':'frost',target:'enemy',color:profile.color};
 }
 if(id==='ward'&&race==='wild'&&visual.tempo&&!matched.some(v=>v.type==='shield'&&v.source==='hero'&&v.target==='hero'&&v.amount>0))
  return {family:'link',target:'hero',color:profile.color};
 return heroAbilityOutcome(profile,e,matched,state);
}
