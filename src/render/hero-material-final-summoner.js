// Final summoner materials. Profile priority remains in heroAbilityOutcome;
// this layer draws only a corresponding settled heal, ward, command or pet hit.
const heroFinalSummonerMap=Object.freeze({
 legend_beast_3:[['slash','enemy','rake',285],['link','pet','frenzy',340]],
 legend_spirit_1:[['heal','hero','sprout',392],['mana','hero','dew',310]],
 legend_wardenpet_3:[['heal','hero','packHeal',358],['slash','enemy','packHit',302],['ward','hero','packWard',337]],
 legend_soulbinder_2:[['ward','hero','lock',398],['heal','hero','mend',365]]
});
let heroFinalSummonerSerial=0;
function heroFinalSummonerArt(material,n){
 const name='h25s-'+n,fill='url(#'+name+')';
 const art=(draw,palette,x2='91%',y2='32%')=>'<defs><linearGradient id="'+name+'" x1="0%" y1="0%" x2="'+x2+'" y2="'+y2+'">'+
  palette.map(([o,c,a])=>'<stop offset="'+o+'" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+
  '</linearGradient></defs>'+draw;
 const line=(d,c,w=1.2)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity=".88"/>';
 const shape=d=>'<path d="'+d+'" fill="'+fill+'"/>';
 const group=(c,d)=>'<g class="h25s-'+c+'">'+d+'</g>';
 const glacial=[[0,'#2e5d7d',.13],[.37,'#5892bd',.65],[.74,'#9bdef4',.89],[1,'#e5f8ff',.94]];
 const plant=[[0,'#334e2e',.24],[.31,'#598241',.63],[.72,'#b1da6e',.92],[1,'#e7f2a4',.96]];
 const bond=[[0,'#56396f',.19],[.32,'#88569f',.63],[.70,'#c482e2',.89],[1,'#f3d9fb',.96]];
 if(material==='rake')return art(group('rake',
  shape('M-34 2Q-22-20 1-27Q-7-17-16-9Q-22-3-34 2ZM-29 14Q-14-10 15-23Q5-11-3-3Q-14 8-29 14ZM-17 22Q-7 5 25-13Q21-4 9 5Q-4 17-17 22Z')+
  line('M-30-1Q-19-17-3-24M-24 10Q-10-10 10-19M-13 18Q1 3 21-10','#d6f2fc')+
  '<path d="M22-17 28-23 27-16ZM18 8 25 4 22 12ZM-25 20-30 22-27 17Z" fill="#a2d5ee" opacity=".75"/>'),glacial);
 if(material==='frenzy')return art(group('frenzy',
  shape('M-22 8Q-15-6-3-10-9 0-10 11-16 13-22 8ZM-3 15Q0 3 14-6 10 5 7 11 4 18-3 15Z')+
  line('M-20 7Q-15-1-8-6M1 14Q5 5 10 0','#cfe8f9')),glacial);
 if(material==='sprout')return art(group('seedbed',
  shape('M-34 15Q-22 2-13 8-4 15 0 15 7 12 16 6 25 5 33 11 22 12 13 20 7 26-3 24-19 18-34 15Z')+
  line('M-29 14Q-20 10-14 13-5 20 2 20 12 14 22 10','#d8e896'))+
  group('seed',
   shape('M-1 7Q-13 6-16-9-5-8-2 0 1-10 13-19 19-17 15-9 11 0 2 4L1 12Z')+
   line('M0 13Q-2 0 10-13M-1 5Q-5-4-12-7','#eef6b3',1.38)+
   '<path d="M-21-9Q-24-14-21-18-15-17-17-12Z M20 1Q21-6 26-8 29-3 24 1Z" fill="#b3d478" opacity=".79"/>'),plant,'72%','13%');
 if(material==='dew')return art(group('dew',
  shape('M2-18Q-1-11-8-4-12 1-8 7-3 15 7 11 15 7 13 0 11-7 2-18Z')+
  line('M1-12Q-1-7-6-2-9 2-7 6M2 9Q9 8 10 3','#e5f6b9')+
  '<path d="M-19 10-17 5-12 10-16 13ZM15 13 20 9 22 13 19 16Z" fill="#b9d888" opacity=".8"/>'),
  [[0,'#426d52',.24],[.31,'#70a78c',.66],[.72,'#b5df9b',.88],[1,'#e6f4a8',.95]],'72%','13%');
 if(material==='packHeal')return art(group('packHeal',
  shape('M-33 10Q-25 15-19 11-9 4-5 7-1 14 4 11 12 2 20 3 29 5 33 1 32 13 22 17 10 15 2 21-9 21-14 17-30 22-33 10Z')+
  line('M-27 14Q-21 17-13 12-6 10-2 15 4 17 11 11 20 7 27 9','#bcecf7')+
  shape('M-14 3Q-20-4-16-12-11-10-9-4-10 1-14 3ZM-3-1Q-8-9-5-19 1-20 3-11 3-5-3-1ZM10-4Q10-13 18-17 22-12 18-6 15-3 10-4Z')+
  line('M-14 0-15-8M-2-4-3-14M13-7 17-13','#d2f3fc')),glacial,'66%','19%');
 if(material==='packHit')return art(group('packHit',
  shape('M-33 11Q-29-1-16-12L-11-20-3-14 6-18 17-9 29-5 24 2 14 4 8 11-6 11-17 17-15 9Z')+
  line('M-30 9Q-24-4-14-10L-10-16-4-11 6-15 16-7 25-4M7 2 16-2M-18 13Q-10 6-1 7','#d1ecfb',1.25)),glacial);
 if(material==='packWard')return art(group('packWard',
  shape('M-29 14Q-35 2-20-8-14-11-7-9-10-16-3-21 6-19 9-9 20-13 25-5 26 5 19 16 8 22-2 16-12 21-29 14Z')+
  line('M-24 12Q-28 1-17-4-13-7-5-4-6-11-2-14 4-15 6-4 17-8 21-1 19 8 14 13M-17 17Q-5 10 1 15 9 19 16 15','#c1effd')),glacial,'67%','11%');
 if(material==='mend')return art(group('mend',
  shape('M-26 13Q-18 7-16 0-11-9-3-8-8-3-8 4-14 18-26 13ZM1 15Q9 12 12 3 14-4 22-8 25-6 24-1 19 6 16 12 10 18 1 15Z')+
  line('M-22 13Q-15 9-13 0M5 15Q13 11 16 3 18-2 21-4','#ecd0f8')),bond);
 return art(group('lock',
  shape('M-21-12-8-20 12-17 23-8 20 8Q14 20 1 26-11 20-18 10ZM-12-7-10 6-1 17 3 16 12 6 14-6 9-10-7-12Z')+
  line('M-18-11-8-17 11-14 19-7 17 7Q12 17 1 22M-11-7-8-12 10-9 14-5','#e7c2f4',1.38)+
  '<g class="h25s-braid">'+
  '<path d="M-33 2-21-4-11 1-9 8-18 15-29 12ZM13-5 23-12 33-9 37-3 29 6 18 6Z" fill="none" stroke="'+fill+'" stroke-width="4" stroke-linejoin="round"/>'+
  line('M-31 2-22-2-14 1M-15 11-19 13-27 11M15-4 23-10 33-8M32 2 28 5 19 4','#e0b0ef',1.1)+'</g>'),bond,'88%','40%');
}
function heroFinalSummonerMake(id,fx,still,matching,visual={}){
 const row=heroFinalSummonerMap[id]?.find(v=>v[0]===fx.family&&v[1]===fx.target);
 if(!row)return null;
 const [family,target,material,life]=row;
 const outcome=(type,side,source)=>matching.some(e=>e.type===type&&e.target===side&&(!source||e.source===source)&&Number.isFinite(e.amount)&&e.amount>0);
 if(family==='slash'&&!outcome('hit','enemy','pet'))return null;
 if(family==='heal'&&!outcome('heal','hero'))return null;
 if(family==='mana'&&!(Number.isFinite(visual.mana)&&visual.mana>0))return null;
 if(family==='ward'&&(id==='legend_wardenpet_3'?!visual.protection:!visual.protection&&!outcome('shield','hero')))return null;
 if(family==='link'&&!visual.petTempo&&!matching.some(e=>e.type==='status'&&e.target==='hero'&&e.status==='bond'))return null;
 const anchor=vfxAnchor(target),pt=anchor?.getBoundingClientRect();
 const stage=anchor?.closest('.combat')?.querySelector('.scene-backdrop')?.getBoundingClientRect();
 if(!pt?.width||!pt.height||!stage?.width||!stage.height)return null;
 const x=Math.max(0,Math.ceil(stage.left)),y=Math.max(0,Math.ceil(stage.top));
 const w=Math.min(innerWidth,Math.floor(stage.right))-x,h=Math.min(innerHeight,Math.floor(stage.bottom))-y;
 if(w<95||h<52)return null;
 const hero=vfxAnchor('hero')?.getBoundingClientRect(),enemy=vfxAnchor('enemy')?.getBoundingClientRect();
 const dir=hero?.left>enemy?.left?-1:1;
 const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
 const pet=target==='pet',ward=family==='ward';
 const cx=pt.left+pt.width*(pet?.72:.50)-x,cy=pt.top+pt.height*(pet?.60:ward?.62:.54)-y;
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const ex=clamp(cx+(ward?dir*19:pet?dir*5:0),pet?23:38,w-(pet?23:38)),ey=clamp(cy,26,h-26);
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-final-summoner',still?'hero-final-summoner-still':'hero-final-summoner-motion');
 node.dataset.polish=id;
 node.dataset.materialVariant=family;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 node.innerHTML='<g class="h25s-placement" transform="translate('+ex.toFixed(1)+' '+ey.toFixed(1)+')"><g transform="scale('+dir+' 1)">'+heroFinalSummonerArt(material,++heroFinalSummonerSerial)+'</g></g>';
 return {node,life:still?287:life};
}
