// Three authored v14 silhouettes; v13 restores the preceding closed preview.
const heroMaterialEnabled=true;
const heroMaterialMap=Object.freeze({
 sig_pyro:{kind:'meteor',family:'bolt',target:'enemy'},
 cleave:{kind:'cleave',family:'slash',target:'enemy'},
 bastion:{kind:'bastion',family:'ward',target:'hero'}
});
let heroMaterialSerial=0;
function heroMaterialArt(kind,id,fly){
 const fill=name=>'url(#hmat-'+id+'-'+name+')';
 const name=n=>'hmat-'+id+'-'+n;
 if(kind==='meteor'){
  const cinders=[
   [-35,-13,-28,'M-12 0Q-3-3 5-2L3 1-3 2Z','#db622e'],
   [-22,-28,28,'M-7 0 1-3 4-2 2 2Z','#dc7640'],
   [12,-19,18,'M-7 0 4-3 6-1 1 2Z','#ffe0a2'],
   [34,-8,-14,'M-12 0 2-2 6 0 1 2Z','#ee8745'],
   [24,19,-28,'M-7 0 1-2 4-1 3 2Z','#e7a052'],
   [-19,19,18,'M-6 0 1-3 5-1 3 2-1 2Z','#b85b30']
  ].map(([dx,dy,rz,d,color])=>'<path class="hm-cinder" style="--hm-dx:'+dx+'px;--hm-dy:'+dy+'px;--hm-rz:'+rz+'deg" d="'+d+'" fill="'+color+'"/>').join('');
  return '<defs>'+
   '<linearGradient id="'+name('heat')+'" x1="0%" y1="42%" x2="95%" y2="62%"><stop stop-color="#6a2818" stop-opacity="0"/><stop offset=".48" stop-color="#a33b1d" stop-opacity=".38"/><stop offset=".81" stop-color="#ed7131" stop-opacity=".79"/><stop offset="1" stop-color="#ffbf70"/></linearGradient>'+
   '<radialGradient id="'+name('core')+'" cx="64%" cy="47%" r="62%"><stop stop-color="#fff5c3"/><stop offset=".37" stop-color="#ffd47c"/><stop offset=".70" stop-color="#f58b39"/><stop offset="1" stop-color="#8b3320"/></radialGradient>'+
   '<radialGradient id="'+name('impact')+'"><stop stop-color="#ffe2a1" stop-opacity=".66"/><stop offset=".42" stop-color="#ef8c45" stop-opacity=".39"/><stop offset="1" stop-color="#a4402b" stop-opacity="0"/></radialGradient>'+
   '</defs>'+
   (fly?'<g class="hm-meteor-travel"><path d="M-58-2C-43-3-32-9-21-9-11-9-8-12 3-10L10-6 8 6-3 9C-24 8-29 5-59 3L-30 2Z" fill="'+fill('heat')+'"/><path d="M-33 0Q-14-2-4-7L9-5 10 4-5 7-25 3-12 2Z" fill="#ffb562" opacity=".68"/><path d="M-11-1-3-8 6-8 13-3 11 5 5 9-5 6Z" fill="'+fill('core')+'"/><path d="M3-6 8-5 11-2 7 0 1-1Z" fill="#fff4c4" opacity=".85"/><path d="M-6 3-3 5 2 5 4 7" fill="none" stroke="#7f2e21" stroke-opacity=".56" stroke-width="1"/></g>':'')+
   '<g class="hm-end"><g class="hm-meteor-heat"><ellipse rx="25" ry="17" fill="'+fill('impact')+'"/><path d="M-12 3-4-2 1-6 1-3 12-4 5 0 13 3 4 4 0 7-3 3Z" fill="#ffe1a0" opacity=".87"/></g>'+
   '<g class="hm-meteor-cinders">'+cinders+'</g></g>';
 }
 if(kind==='cleave'){
  return '<defs><linearGradient id="'+name('steel')+'" x1="0%" y1="31%" x2="100%" y2="70%">'+
   '<stop stop-color="#788597" stop-opacity="0"/><stop offset=".29" stop-color="#b3c0c8" stop-opacity=".33"/>'+
   '<stop offset=".68" stop-color="#f8f2e1" stop-opacity=".69"/><stop offset=".92" stop-color="#faf4e5"/><stop offset="1" stop-color="#fff5dc" stop-opacity=".46"/></linearGradient></defs>'+
   '<g class="hm-end"><g class="hm-cleave-motion">'+
   '<path d="M-48 18Q-1 27 47-18C34 4 13 19-9 24Q-33 27-48 18Z" fill="#202c39" opacity=".4"/>'+
   '<path d="M-48 17C-14 27 21 9 47-18C31 4 11 18-10 22Q-32 26-48 17Z" fill="'+fill('steel')+'"/>'+
   '<path d="M-38 20C-10 23 22 8 45-16" fill="none" stroke="#fff4dd" stroke-width="1" stroke-opacity=".7" stroke-linecap="round"/>'+
   '</g></g>';
 }
 return '<defs><linearGradient id="'+name('glass')+'" x1="0%" x2="100%" y1="8%" y2="72%">'+
  '<stop stop-color="#fed5a0" stop-opacity=".07"/><stop offset=".39" stop-color="#e89c53" stop-opacity=".18"/>'+
  '<stop offset=".79" stop-color="#c57842" stop-opacity=".38"/><stop offset="1" stop-color="#f6c995" stop-opacity=".53"/></linearGradient>'+
  '<linearGradient id="'+name('rim')+'" x1="46%" x2="54%" y1="0%" y2="100%"><stop stop-color="#f0bc86" stop-opacity=".31"/>'+
  '<stop offset=".39" stop-color="#fce2b8"/><stop offset=".71" stop-color="#f2bc80" stop-opacity=".83"/><stop offset="1" stop-color="#9d593c" stop-opacity=".16"/></linearGradient></defs>'+
  '<g class="hm-end"><g class="hm-plane"><g class="hm-bastion-build">'+
  '<path d="M-15-31Q5-40 16-28 24-11 21 10 18 26 6 36L-16 29Q-4 8-7-10Z" fill="'+fill('glass')+'"/>'+
  '<path d="M-15-31Q5-40 16-28 24-11 21 10 18 26 6 36" fill="none" stroke="#743e2b" stroke-width="4" stroke-opacity=".63"/>'+
  '<path d="M-15-31Q5-40 16-28 24-11 21 10 18 26 6 36" fill="none" stroke="'+fill('rim')+'" stroke-width="2.25"/>'+
  '<path d="M-12-29Q5-32 12-24 17-11 15 1L-6 20Q-2 9-4-7Z" fill="#fff0d3" opacity=".13"/>'+
  '<path d="M-6 25Q10 18 15 3" fill="none" stroke="#e8a767" stroke-opacity=".46" stroke-width="1.15"/>'+
  '</g></g></g>';
}
function heroMaterialMake(spec,still){
 // Keep all geometry within the scene, separate from HP/status and buttons.
 const anchor=vfxAnchor(spec.target);
 const r=anchor?.getBoundingClientRect();
 const stage=anchor?.closest('.echo-portraits')?.getBoundingClientRect();
 if(!r?.width||!r.height||!stage?.width||!stage.height)return null;
 const x=Math.max(0,Math.ceil(stage.left)),y=Math.max(0,Math.ceil(stage.top));
 const w=Math.min(innerWidth,Math.floor(stage.right))-x;
 const h=Math.min(innerHeight,Math.floor(stage.bottom))-y;
 if(w<55||h<52)return null;
 const foe=vfxAnchor('enemy')?.getBoundingClientRect();
 const hero=vfxAnchor('hero')?.getBoundingClientRect();
 const dir=(foe&&hero&&foe.left<hero.left)?-1:1;
 const round=n=>Math.round(n*10)/10;
 const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
 const cx=round(r.left+r.width*.5-x),cy=round(r.top+r.height*.54-y);
 if(cx<0||cx>w||cy<0||cy>h)return null;
 const isMeteor=spec.kind==='meteor';
 const ex=round(clamp(cx+(spec.kind==='bastion'?dir*Math.min(31,r.width*.27):0),28,w-28));
 const ey=round(clamp(cy,spec.kind==='bastion'?36:18,h-(spec.kind==='bastion'?36:18)));
 const forward=ex+(ex>w*.67?-1:1)*37;
 const sx=round(clamp(forward,17,w-17)),sy=round(clamp(ey-Math.min(69,h*.39),7,h-7));
 const fly=isMeteor&&!still&&ey-sy>=26;
 const angle=fly?round(Math.atan2(ey-sy,ex-sx)*180/Math.PI):0;
 const node=document.createElementNS(heroAbilityNS,'svg');
 node.classList.add('hero-ability-fx','hero-material-fx',still?'hero-material-still':fly?'hero-material-flight':'hero-material-local');
 node.dataset.polish=spec.kind;
 node.setAttribute('viewBox','0 0 '+w+' '+h);
 node.setAttribute('aria-hidden','true');node.setAttribute('focusable','false');
 Object.assign(node.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 node.style.setProperty('--hm-x',ex+'px');node.style.setProperty('--hm-y',ey+'px');
 node.style.setProperty('--hm-start-x',sx+'px');node.style.setProperty('--hm-start-y',sy+'px');
 node.style.setProperty('--hm-angle',angle+'deg');node.style.setProperty('--hm-dir',dir);
 node.style.setProperty('--hm-land',fly?'156ms':'0ms');
 node.innerHTML=heroMaterialArt(spec.kind,++heroMaterialSerial,fly);
 return {node,life:still?285:isMeteor?(fly?374:229):spec.kind==='bastion'?365:265};
}
