// Closed V25: settle observed events before drawing the remaining class materials.
const heroFinalEnabled=true;
const heroFinalMap=Object.freeze({
 legend_chaos_3:[['burn','enemy']],
 legend_frostseer_1:[['bolt','enemy'],['frost','enemy']],
 legend_bloodsage_1:[['drain','hero'],['burst','enemy'],['heal','hero']],
 legend_templar_1:[['ward','hero'],['heal','hero']],
 legend_ranger_1:[['bolt','enemy']]
});
let heroFinalSerial=0;
function heroFinalArt(id,n,family,g){
 const name='h25-'+n, paint='url(#'+name+')';
 const grad=(colors,x='100%',y='32%')=>'<defs><linearGradient id="'+name+'" x1="0%" y1="0%" x2="'+x+'" y2="'+y+'">'+colors.map(([at,color,alpha=1])=>'<stop offset="'+at+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 const end=m=>'<g class="h25-end">'+m+'</g>';
 const flight=m=>g.fly?'<g class="h25-flight">'+m+'</g>':'';
 if(id==='legend_chaos_3')return grad([[0,'#2d143b',.73],[.36,'#673487',.83],[.74,'#b363db',.91],[1,'#ffb9ff',.96]],'78%','83%')+end(
  '<g class="h25-fold h25-fold-top"><path fill="'+paint+'" d="M-39-15Q-22-29-3-24 18-21 25-6L36-4 23 1 11-2 2-8-7-8-13-3-14-12-27-16Z"/><path d="M-38-16Q-22-26-8-21 11-19 21-7L29-6M-21-19Q-8-21-1-16" stroke="#f8c6fc" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".85"/></g>'+
  '<g class="h25-fold h25-fold-bottom"><path fill="'+paint+'" d="M39 17Q21 27 3 23-19 20-25 6L-36 4-23-1-10 2-1 8 7 8 13 3 15 12 27 16Z"/><path d="M38 17Q20 24 6 20-12 17-22 7L-29 6M22 18Q8 20 1 15" stroke="#f3b2fb" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".85"/></g>'+
  (g.sparks?'<g class="h25-loose"><path fill="#fcb4f5" d="M-18 17-28 25-26 19ZM18-17 26-24 25-18ZM-12-18-15-26-8-23ZM14 13 20 22 17 21Z"/></g>':''));
 if(id==='legend_frostseer_1'){
  const ice='<path d="M-33 4-22-4-7-4 2-10 18-8 29 0 11 8-7 9-18 4Z" fill="'+paint+'"/><path d="M-8 7 3-10 18-8 29 0 8 1Z" fill="#b5ecf8" opacity=".8"/><path d="M-15 2 3-3 15-3 26 0" fill="none" stroke="#f2ffff" stroke-width="1.46" stroke-linecap="round"/>';
  const slow='<path d="M-26 21-24 8-19 3-17 14-13 9-9 13-7 19ZM11 21 15 9 21 5 23 14 29 16 26 21Z" fill="#4aacc7" opacity=".56"/><path d="M-25 15-21 8M16 17 20 10M23 18 27 17" stroke="#acecfa" stroke-width="1.25" fill="none" opacity=".86"/>';
  return grad([[0,'#457f96',0],[.4,'#388faa',.58],[.72,'#69cfe6',.91],[1,'#ddfafa',1]],'98%','35%')+flight(ice)+end(
   (family==='bolt'?'<g class="h25-glass"><path d="M-13 0-23-13-12-10-6-3ZM-3-5-2-22 3-18 4-8ZM9 1 24-10 22-3 12 5ZM11 9 22 13 25 21 16 17ZM-7 8-5 16-10 20-13 15Z" fill="'+paint+'"/><path d="M-20-11-8-3M1-18 2-8M12 3 22-5M14 12 23 19" fill="none" stroke="#c9f4fa" stroke-width="1.3" stroke-linecap="round"/></g>':'')+
   (g.rime||family==='frost'?'<g class="h25-rime">'+slow+'</g>':''));
 }
 if(id==='legend_bloodsage_1'){
  const drop='<path d="M-29 2Q-22 1-13-7-4-10 9-11 20-10 24-4 23 6 13 10 5 12-4 6-14 3-29 2Z" fill="'+paint+'"/><path d="M-8 0Q1-4 10-6 16-7 19-4" stroke="#ffd4c5" stroke-width="1.4" stroke-linecap="round" fill="none"/>';
  const receive='<path d="M-21 10Q-9 5-6 0-2-7 1-11 4-7 5-3 8-4 11-9 14-3 8 3 1 8-7 17-21 10Z" fill="'+paint+'"/><path d="M-16 11Q-6 9 0 1M-4 11 5 3" stroke="#f9aa9f" stroke-width="1.45" stroke-linecap="round" fill="none"/>';
  return grad([[0,'#710e31',.15],[.4,'#9e2039',.71],[.75,'#df5f66',.91],[1,'#ffb3a5',.95]],'90%','47%')+flight(drop)+end(family==='burst'?
   '<g class="h25-seal"><path d="M-27 4Q-15-9 0-18 16-14 19-7L27 3 17 11 9 7 0 13-13 9-18 13Z M-4-4-5 1 4 5 9-1 4-5Z" fill="'+paint+'" fill-rule="evenodd"/><path d="M-25 4Q-14-7-1-15 11-13 15-8M11 8 16 10 23 4" stroke="#ffb5af" stroke-width="1.38" stroke-linecap="round" fill="none"/></g>':
   '<g class="h25-receive">'+receive+'</g>');
 }
 if(id==='legend_templar_1'){
  return grad([[0,'#aa642b',0],[.3,'#da9e43',.64],[.7,'#ffd678',.9],[1,'#fff2bc',.96]],'90%','27%')+end(family==='ward'?
  '<g class="h25-direction"><g class="h25-oath"><path d="M-31 16Q-17 9-12-12-7 8 6 5 15 2 18-11 21-2 16 8 6 25-14 22Z" fill="'+paint+'"/><path d="M-28 16Q-18 13-13-2-12 12 5 9 13 8 18 1M-17 19Q-8 21 1 16" stroke="#fff1ba" fill="none" stroke-width="1.62" stroke-linecap="round"/><path d="M13 13 23 8 24 12 20 15Z M-19 19-25 22-31 21Z" fill="#ffd47a" opacity=".7"/></g></g>':
  '<g class="h25-blessing"><path d="M-25 12Q-10 14-3 4 4-5 12-8 11 2 5 10-7 23-25 12ZM-5 20Q7 19 13 11L24 6Q20 15 10 20Z" fill="'+paint+'"/><path d="M-21 13Q-6 15 0 6L8-1M1 19Q10 16 14 12" stroke="#ffedb5" fill="none" stroke-width="1.48" stroke-linecap="round"/></g>');
 }
 const arrow='<path d="M-38 0-29-3-23-2 15-2 14-6 32 0 14 7 15 2-23 2-31 3Z" fill="'+paint+'"/><path d="M-37 0H25M18-3 28 0 18 4" stroke="#ffe8a6" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-33 0-38-6-29-5-24 0-30 4-38 6Z" fill="#779360" opacity=".87"/>';
 return grad([[0,'#5d7351',.14],[.35,'#9b925e',.7],[.71,'#d0ac68',.96],[1,'#ffe7a9',.98]],'100%','28%')+flight(arrow)+end(
   '<g class="h25-direction"><g class="h25-arrow-impact">'+(g.fly?
   '<path d="M-22 2 3-2 10-2 9-5 19 0 9 6 10 2 0 1Z" fill="'+paint+'"/>':
   '<g transform="translate(-9 2) rotate(-17) scale(.8)">'+arrow+'</g>')+
   '<path d="M5-5 14-14 11-6ZM13 7 24 14 20 14ZM19 0 31-4 28 0Z" fill="#e1c582" opacity=".87"/></g></g>');
}
function heroFinalMake(id,fx,still,matching,visual){
 const allowed=heroFinalMap[id];
 const has=(type,target)=>matching.some(e=>e.type===type&&e.target===target&&Number.isFinite(e.amount)&&e.amount>0);
 const hit=matching.some(e=>e.type==='hit'&&e.target==='enemy'&&e.source==='hero'&&Number.isFinite(e.amount)&&e.amount>0);
 if(!allowed||!allowed.some(([family,target])=>family===fx.family&&target===fx.target))return null;
 if(fx.family==='heal'&&!has('heal','hero'))return null;
 if(fx.family==='ward'&&!has('shield','hero'))return null;
 if(fx.family==='drain'&&!(hit&&has('heal','hero')))return null;
 if(fx.target==='enemy'&&!hit&&!(id==='legend_chaos_3'&&visual.burn)&&!(id==='legend_frostseer_1'&&fx.family==='frost'&&visual.slow))return null;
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
 const ward=fx.family==='ward',rime=id==='legend_frostseer_1';
 const cx=target.left+target.width*.5-x;
 const cy=target.top+target.height*(ward?.71:rime&&fx.family==='frost'?.68:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx+(ward?dir*32:0),33,w-33)),ey=round(clamp(cy,26,h-26));
 const from=fx.family==='drain'?enemy:hero;
 const sx=round(clamp(from.left+from.width*.5+(fx.family==='drain'?-dir:dir)*from.width*.17-x,10,w-10));
 const sy=round(clamp(from.top+from.height*.57-y,12,h-12));
 const fly=!still&&['bolt','drain'].includes(fx.family)&&Math.hypot(sx-ex,sy-ey)>=41;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-finals',still?'hero-finals-still':'hero-finals-motion');
 node.dataset.polish=id;
 node.dataset.materialVariant=fx.family;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',sx:sx+'px',sy:sy+'px',dir,angle:angle+'deg',land:fly?'143ms':'0ms'}))node.style.setProperty('--h25-'+k,v);
 node.innerHTML=heroFinalArt(id,++heroFinalSerial,fx.family,{fly,rime:!!visual.slow,sparks:!!visual.burn});
 return {node,life:still?287:fly?361:fx.family==='ward'?380:333};
}
