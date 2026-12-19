// Closed V19. Outcome evidence is consumed here, never added or modified by FX.
const heroTrialsEnabled=true;
const heroTrialsMap=Object.freeze({
 legend_frostseer_2:['frost','enemy',357],
 legend_pyro_2:['burn','enemy',308],
 legend_ranger_2:['curse','enemy',339],
 legend_ravager_3:['burst','enemy',303],
 legend_wardenpet_2:['ward','hero',390],
 legend_soulbinder_3:['burst','enemy',375]
});
let heroTrialsSerial=0;
function heroTrialsArt(id,serial,g){
 const fill=n=>'url(#h19-'+serial+'-'+n+')',name=n=>'h19-'+serial+'-'+n;
 const end=m=>'<g class="h19-end">'+m+'</g>';
 const grad=(n,colors,x2='100%',y2='65%')=>'<defs><linearGradient id="'+name(n)+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  colors.map(([offset,color,alpha=1])=>'<stop offset="'+offset+'" stop-color="'+color+'" stop-opacity="'+alpha+'"/>').join('')+'</linearGradient></defs>';
 if(id==='legend_frostseer_2')return grad('rime',[[0,'#2d5a82',.25],[.43,'#609cbc',.61],[.69,'#b3e8fa',.89],[1,'#e5faff',.82]],'78%','16%')+end(
  '<g class="h19-rime-l"><path d="M-39 24-37 9-27-13-15-22-21-9-23 4-20 1-22 13-27 21-18 25-32 31Z" fill="'+fill('rime')+'"/>'+
  '<path d="M-39 24-31 16-28 2-23-8M-30 27-23 22-24 13" fill="none" stroke="#d8f6ff" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".86"/></g>'+
  '<g class="h19-rime-r"><path d="M36 25 36 7 28-14 17-28 21-11 24-1 19-4 22 9 29 20 18 23 23 29 29 30Z" fill="'+fill('rime')+'"/>'+
  '<path d="M36 20 29 12 28-1 23-10M29 26 23 23 25 13" fill="none" stroke="#e0f9ff" stroke-width="1.25" stroke-linecap="round" stroke-opacity=".84"/></g>'+
  '<g class="h19-rime-bed"><path d="M-30 25Q-16 30-7 27 5 31 25 24L19 32 6 35-6 32-17 36Z" fill="'+fill('rime')+'"/>'+
  '<path d="M-19 31-10 29-8 26M5 33 11 28 17 28" fill="none" stroke="#bfeeff" stroke-width="1.1" stroke-opacity=".69"/></g>');
 if(id==='legend_pyro_2')return grad('flame',[[0,'#87342a',.26],[.41,'#c85b28',.76],[.71,'#ef8c31',.86],[1,'#ffd991',.91]],'95%','23%')+end(
  '<g class="h19-vortex"><path d="M-34 21Q-27 31-10 26 1 23 4 14-7 16-13 13-27 7-25-3-24-11-15-14-1-18 10-26 13-35 21-22 11-13 4-8-7-5-13 1-10 6-5 8 10 5 21-1 28-9 29-2 23 8 17 16 15 27 1 36-15 35-28 33-34 21Z" fill="'+fill('flame')+'"/>'+
  '<path d="M-28 29Q-10 33 2 24 11 17 13 12 21 5 24 0M-16 0Q-16-7-2-12 8-16 12-24" fill="none" stroke="#ffd29a" stroke-width="1.35" stroke-linecap="round" stroke-opacity=".84"/>'+
  '<path d="M-19-14-18-22-14-19ZM17 14 24 11 22 16ZM12-25 16-30 17-25Z" fill="#ffc16c" opacity=".8"/></g>');
 if(id==='legend_ranger_2')return grad('briar',[[0,'#355135',.22],[.42,'#527843',.68],[.71,'#8dc256',.88],[1,'#c5dd8f',.82]],'91%','24%')+end(
  '<g class="h19-briar-l"><path d="M-44 13-33 10-38 6-27 5-30-3-22 1-19-8-14-7-12-17-7-15-7-7-13-2-17 5-25 9-34 15Z" fill="'+fill('briar')+'"/>'+
  '<path d="M-42 13Q-24 11-11-6L-7-14" fill="none" stroke="#bada84" stroke-width="1.3" stroke-linecap="round" stroke-opacity=".84"/></g>'+
  '<g class="h19-briar-r"><path d="M43 13 32 9 37 4 27 5 30-3 20 2 20-7 13-4 12-15 7-16 7-7 12-3 16 6 25 9 34 14Z" fill="'+fill('briar')+'"/>'+
  '<path d="M42 13Q25 12 15 0L8-13" fill="none" stroke="#c7e38e" stroke-width="1.3" stroke-linecap="round" stroke-opacity=".85"/></g>'+
  '<g class="h19-briar-bed"><path d="M-20 10Q-4 16 15 10L32 14 15 16 2 15-12 18-34 14Z" fill="'+fill('briar')+'"/></g>');
 if(id==='legend_ravager_3')return grad('strike',[[0,'#6e563b',.18],[.47,'#ae7c45',.72],[.76,'#efaa5e',.86],[1,'#ffe0ae']],'72%','88%')+end(
  '<g class="h19-face"><g class="h19-smash"><path d="M-17-43 7-37 24-19 28-2 12 17-11 26 1 12 3 2-11-14-31-25Z" fill="'+fill('strike')+'"/>'+
  '<path d="M-17-43 7-37 24-19 28-2 12 17-11 26M-8-24 5-14 17-1 14 7" fill="none" stroke="#ffe0ad" stroke-width="1.43" stroke-linecap="round" stroke-opacity=".86"/>'+
  '<path d="M-14-35 2-30 18-16 21-4 10 6 13-3-1-18Z" fill="#7d5842" opacity=".45"/></g></g>'+
  '<g class="h19-smash-seam"><path d="M-23 29-13 27-7 22-3 25 2 24 1 28 17 27 28 31 9 32 4 35-6 30-13 33Z" fill="'+fill('strike')+'"/>'+
  '<path d="M-24 24-20 20-15 21-18 25ZM16 23 21 17 25 19 23 23Z" fill="#d2a064" opacity=".8"/></g>');
 if(id==='legend_wardenpet_2')return grad('brace',[[0,'#3f5d80',.29],[.29,'#507fad',.52],[.70,'#8abdf1',.63],[1,'#e1f3fc',.75]],'85%','35%')+end(
  '<g class="h19-brace-l"><path d="M-34 23-36 11-27-9-10-24-17-8-15 3-10 14-1 21-16 28Z" fill="'+fill('brace')+'"/>'+
  '<path d="M-34 23-36 11-27-9-10-24M-16 28-7 20-15 3-14-6" fill="none" stroke="#a9d8fc" stroke-width="1.36" stroke-linecap="round" stroke-opacity=".79"/></g>'+
  '<g class="h19-brace-r"><path d="M31 18 35 6 29-13 15-27 21-9 14 0 11 11 5 19 17 24Z" fill="'+fill('brace')+'"/>'+
  '<path d="M31 18 35 6 29-13 15-27M17 24 10 18 15 8 21-5" fill="none" stroke="#c0e0fc" stroke-width="1.34" stroke-linecap="round" stroke-opacity=".77"/></g>'+
  '<g class="h19-brace-bed"><path d="M-31 24-15 28 2 21 16 24 33 19 25 27 12 31 0 27-15 35Z" fill="'+fill('brace')+'"/></g>');
 const ribbons=g.rays.map(({owner,sx,sy},ix)=>{
  const low=owner==='hero'?17:owner==='pet'?-9:9,lift=owner==='hero'?4:owner==='pet'?-5:6;
  const midX=(sx+(g.ex-sx)*.58).toFixed(1),midY=(sy+(g.ey-sy)*.39+low).toFixed(1);
  const stem='M'+sx+' '+sy+' Q'+midX+' '+midY+' '+g.ex+' '+(g.ey+lift);
  const hair='M'+sx+' '+(sy+3)+' Q'+midX+' '+(Number(midY)+5)+' '+g.ex+' '+(g.ey+lift);
  return '<g class="h19-ray" data-source="'+owner+'" style="--h19-delay:'+ix*22+'ms"><path d="'+hair+'" pathLength="100" fill="none" stroke="#79629c" stroke-width="3.1" stroke-opacity=".41" stroke-linecap="round"/>'+
   '<path d="'+stem+'" pathLength="100" fill="none" stroke="'+fill('soul')+'" stroke-width="1.65" stroke-linecap="round"/></g>';
 }).join('');
 return grad('soul',[[0,'#7752a0',.18],[.38,'#aa7aca',.59],[.83,'#d7acf0',.84],[1,'#f1d9fa']],'91%','37%')+ribbons+end(
  '<g class="h19-unison"><path d="M-25 11Q-14 15-4 7 1-1 0-13 11-12 11 0 10 11 20 11 27 10 29 6 27 17 16 16 9 14 6 8 4 14-7 17-18 21-25 11Z" fill="'+fill('soul')+'"/>'+
  '<path d="M-18 15Q-7 18 1 8 7 3 6-6M10 6Q14 15 23 13" fill="none" stroke="#f4dff7" stroke-width="1.16" stroke-linecap="round" stroke-opacity=".83"/></g>');
}
function heroTrialsMake(id,fx,still,matched,visual){
 const spec=heroTrialsEnabled&&heroTrialsMap[id];
 if(!spec||spec[0]!==fx.family||spec[1]!==fx.target)return null;
 const hits=matched.filter(e=>e.type==='hit'&&e.target==='enemy'&&Number.isFinite(e.amount)&&e.amount>0);
 const raisesControl=!!visual.slow||matched.some(e=>e.type==='bossInterrupt'||e.type==='status'&&['stun','r13Frost'].includes(e.status));
 const raisesTrap=!!visual.slow||matched.some(e=>e.type==='status'&&e.target==='enemy'&&e.status==='bleed');
 if(id==='legend_frostseer_2'&&!raisesControl||id==='legend_ranger_2'&&!raisesTrap)return null;
 if(['legend_pyro_2','legend_ravager_3','legend_soulbinder_3'].includes(id)&&!hits.length)return null;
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
 const trap=id==='legend_ranger_2',pack=id==='legend_wardenpet_2';
 const cx=target.left+target.width*.5-x;
 const cy=target.top+target.height*(trap?.77:pack?.63:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=round(clamp(cx+(pack?dir*11:0),31,w-31)),ey=round(clamp(cy,28,h-24));
 const owners=id==='legend_soulbinder_3'?['hero','pet','pet2'].filter(owner=>hits.some(e=>e.source===owner)):[];
 const rays=still?[]:owners.flatMap(owner=>{
  const r=vfxAnchor(owner)?.getBoundingClientRect();
  if(!r?.width||!r.height)return [];
  const sx=round(clamp(r.left+r.width*(owner==='hero'?.67:.72)-x,8,w-8));
  const sy=round(clamp(r.top+r.height*(owner==='hero'?.53:.61)-y,8,h-8));
  return Math.hypot(sx-ex,sy-ey)>=25?[{owner,sx,sy}]:[];
 });
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-trials',still?'hero-trials-still':'hero-trials-motion');
 node.dataset.polish=id;
 if(owners.length)node.dataset.contributors=owners.join(',');
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 for(const [k,v] of Object.entries({x:ex+'px',y:ey+'px',dir,unison:rays.length?'116ms':'0ms'}))node.style.setProperty('--h19-'+k,v);
 node.innerHTML=heroTrialsArt(id,++heroTrialsSerial,{ex,ey,rays});
 return {node,life:still?287:spec[2]};
}
