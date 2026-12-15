// AURA.6: offline raster VFX bake; no client canvas, SVG, WebGL or network.
// Candidate procedural artwork. Keep source recipes and deterministic frame order for replacement by approved painted sheets.
import fs from 'node:fs';
import {deflateSync,inflateSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {Aura} from '../src/items/aura.mjs';
const W=192,H=208,N=12,TAU=Math.PI*2;
const dir='assets/auras';
const recipes={
 light:['rays','ffd891','fff3ce',.65,11],nature:['vine','27a66a','ddffad',.68,19],
 frost:['ice','278bca','c6f7ff',.85,23],blood:['ribbon','aa1644','ff9b9e',.82,37],
 storm:['storm','397fff','e1edff',.95,41],souls:['specter','34a8a5','bbfff1',.98,53],
 fire:['flame','e64714','ffec94',1.12,59],abyss:['rift','7313cf','e1a2ff',1.10,61],
 death:['skull','338b69','d7ffb0',1.18,73],dragon:['dragon','ed5a16','fff0a8',1.20,79],
 astral:['astral','4654df','e1ddff',1.26,83],fracture:['portal','a73be5','f5d2ff',1.28,97],
 arena1:['embers','b08957','ffe5b8',.52,103],arena2:['metal','bd7336','ffd49a',.65,107],
 arena3:['blade','849dbb','e9fcff',.74,109],arena4:['rays','dca21d','fff3bd',.88,113],
 arena5:['crown','a6b1c8','f6f7ff',.92,127],arena6:['ice','40d6e5','e4ffff',1.03,131],
 arena7:['masterblades','8e42e9','e9caff',1.06,137],arena8:['crown','9232d3','ffdf95',1.13,139],
 arena9:['flame','c21b35','fff4aa',1.18,149],arena10:['legend','e9b64a','fff9df',1.30,151]
};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const rgb=h=>[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
function random(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
function hash(x,y,seed){let n=Math.imul(x,0x1f123bb5)^Math.imul(y,0x5f356495)^seed;n=Math.imul(n^(n>>>16),0x7feb352d);return ((n^(n>>>15))>>>0)/4294967295}
function noise(x,y,seed){const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy,a=u*u*(3-2*u),b=v*v*(3-2*v);return (hash(ix,iy,seed)*(1-a)+hash(ix+1,iy,seed)*a)*(1-b)+(hash(ix,iy+1,seed)*(1-a)+hash(ix+1,iy+1,seed)*a)*b}
const fbm=(x,y,s)=>noise(x,y,s)*.57+noise(x*2.1,y*2.1,s+7)*.28+noise(x*4.7,y*4.7,s+13)*.15;
// Sample the game's own painted PNG art, retaining its fine tonal detail.
// The input art stays unmodified; only alpha-masked, recolored pixels are baked.
function readRGBA(path){
 const b=fs.readFileSync(path),w=b.readUInt32BE(16),h=b.readUInt32BE(20);
 if(b[24]!==8||b[25]!==6||b[28]!==0||w<1||h<1||w*h>4000000)throw Error('Unsupported art PNG '+path);
 const chunks=[];for(let i=8;i<b.length;){const n=b.readUInt32BE(i),tag=b.toString('ascii',i+4,i+8);if(tag==='IDAT')chunks.push(b.subarray(i+8,i+8+n));i+=12+n;}
 const raw=inflateSync(Buffer.concat(chunks)),stride=w*4,data=Buffer.alloc(w*h*4);
 if(raw.length!==(stride+1)*h)throw Error('Art PNG length '+path);
 const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c};
 for(let y=0;y<h;y++){const f=raw[y*(stride+1)];if(f>4)throw Error('Art PNG filter '+path);for(let x=0;x<stride;x++){
  const i=y*stride+x,a=x>=4?data[i-4]:0,b=y?data[i-stride]:0,c=y&&x>=4?data[i-stride-4]:0;
  data[i]=(raw[y*(stride+1)+1+x]+(f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c)))&255;
 }}
 return {w,h,data};
}
const painted={
 dragon:readRGBA('assets/skill/sig_dragonmaster.png'),
 frost:readRGBA('assets/skill/sig_frostseer.png'),
 skull:readRGBA('assets/pet/skel_s3.png'),
 soul:readRGBA('assets/skill/sig_soulbinder.png'),
 ward:readRGBA('assets/skill/spiritward.png'),
 masterblade:readRGBA('assets/equipment/void_blade.png')
};
function surface(w,h){
 const a=new Float32Array(w*h*4);
 function put(x,y,col,alpha){if(x<0||y<0||x>=w||y>=h||alpha<=.001)return;const i=(y*w+x)*4,t=clamp(alpha),d=1-t;for(let j=0;j<3;j++)a[i+j]=col[j]*t+a[i+j]*d;a[i+3]=t+a[i+3]*d;}
 function blob(cx,cy,rx,ry,col,op,hard=2){for(let y=Math.max(0,Math.floor(cy-ry));y<Math.min(h,Math.ceil(cy+ry+1));y++)for(let x=Math.max(0,Math.floor(cx-rx));x<Math.min(w,Math.ceil(cx+rx+1));x++){const q=((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2;if(q<1)put(x,y,col,op*(1-q)**hard)}}
 function line(points,col,core,width,op,seed){for(let j=1;j<points.length;j++){let [ax,ay]=points[j-1],[bx,by]=points[j],dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(d/1.45));for(let k=0;k<n;k++){let t=k/n,x=ax+dx*t,y=ay+dy*t,r=width*(.72+.48*hash(j,k,seed));blob(x,y,r*3.1,r*3.1,col,op*.065,2);blob(x,y,r,r,col,op*.32,1.3);blob(x,y,Math.max(.7,r*.48),Math.max(.7,r*.48),core,op*.58,1.3);}}}
 function facet(points,col,seed){const minx=Math.max(0,Math.floor(Math.min(...points.map(p=>p[0])))),maxx=Math.min(w-1,Math.ceil(Math.max(...points.map(p=>p[0])))),miny=Math.max(0,Math.floor(Math.min(...points.map(p=>p[1])))),maxy=Math.min(h-1,Math.ceil(Math.max(...points.map(p=>p[1]))));for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [ax,ay]=points[i],[bx,by]=points[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;}if(inside){const v=.68+.32*noise(x*.16,y*.16,seed);put(x,y,col.map(c=>c*v),.82)}}}
 // Bilinear sampling from painted sources with softly torn crop edges.
 function stamp(src,crop,cx,cy,dw,dh,col,core,opacity,phase=0,flip=false,oval=false,mask=null){
  const [u0,v0,u1,v1]=crop;
  for(let y=Math.max(0,Math.floor(cy-dh/2));y<Math.min(h,Math.ceil(cy+dh/2));y++)for(let x=Math.max(0,Math.floor(cx-dw/2));x<Math.min(w,Math.ceil(cx+dw/2));x++){
   let u=(x+.5-cx)/dw+.5,v=(y+.5-cy)/dh+.5;if(u<0||u>=1||v<0||v>=1)continue;
   if(flip)u=1-u;
   const sx=clamp((u0+(u1-u0)*u)*(src.w-1),0,src.w-1),sy=clamp((v0+(v1-v0)*v)*(src.h-1),0,src.h-1),ix=Math.floor(sx),iy=Math.floor(sy),a=sx-ix,b=sy-iy;
   const px=[0,1,2,3].map(c=>{const x1=Math.min(src.w-1,ix+1),y1=Math.min(src.h-1,iy+1),d=src.data;return (d[(iy*src.w+ix)*4+c]*(1-a)+d[(iy*src.w+x1)*4+c]*a)*(1-b)+(d[(y1*src.w+ix)*4+c]*(1-a)+d[(y1*src.w+x1)*4+c]*a)*b});
   const lum=(px[0]*.299+px[1]*.587+px[2]*.114)/255;
   const edge=smooth(0,.085,u)*smooth(0,.085,1-u)*smooth(0,.075,v)*smooth(0,.13,1-v);
   const form=oval?1-smooth(.62,1.04,Math.hypot((u-.5)*2,(v-.5)*2)):1;
   const texture=fbm(u*7+Math.sin(phase)*.7,v*9+Math.cos(phase)*.6,119);
   const strength=mask?mask(px,u,v):1;
   const alpha=px[3]/255*edge*form*strength*opacity*(.55+.45*smooth(.15,.72,texture))*(.48+.52*smooth(.06,.68,lum));
   const tinted=mix(col.map(v=>v*.60),core,smooth(.10,.86,lum));
   put(x,y,mix(tinted,px,.09),alpha);
  }
 }
 function pixels(){const out=Buffer.alloc(w*h*4);for(let i=0;i<out.length;i+=4){const alpha=a[i+3];if(alpha>.004){for(let c=0;c<3;c++)out[i+c]=Math.round(clamp(a[i+c]/alpha,0,255));out[i+3]=Math.round(clamp(alpha)*255)}}return out}
 return {put,blob,line,facet,stamp,pixels};
}
function render(id,frame){
 const [kind,palette,hot,intensity,seed]=recipes[id],col=rgb(palette),core=rgb(hot),p=frame/N*TAU,r=random(seed),s=surface(W,H),L=(pts,w,o=1)=>s.line(pts,col,core,w,o,seed);
 const fx=(x)=>x*W,fy=(y)=>y*H;
 // Turbulent, opaque-core plumes: individually shaped tongues, torn edges,
 // two-scale detail and fire-like color gradients. All pixels are baked offline.
 const organic=['flame','embers','ribbon','rift','dragon','specter','skull'].includes(kind);
 const tongues=[];
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const q=hash(i,side,seed),j=hash(i,side,seed+17),k=hash(i,side,seed+29);
  tongues.push({side,root:.12+.20*q,height:(kind==='embers'?.26:kind==='metal'?.38:.48+.28*j),width:.04+.045*k,phase:i*2.7+side*.9});
 }
 for(let y=4;y<H-4;y++)for(let x=3;x<W-3;x++){
  const u=x/W,v=y/H,edge=smooth(0,.045,u)*smooth(0,.045,1-u)*smooth(0,.03,v)*smooth(0,.025,1-v);
  const a=fbm(u*8+Math.sin(p)*.65,v*7+Math.cos(p)*.65,seed),b=fbm(u*19+Math.cos(p)*.8,v*12+Math.sin(p)*.8,seed+21);
  const detail=fbm(u*32+.6*Math.sin(p),v*26+.9*Math.cos(p),seed+103);
  let energy=0;
  if(organic){
   for(const q of tongues){
    const t=(.97-v)/q.height;if(t<0||t>=1)continue;
    const sway=.065*Math.sin(t*7+q.phase+p)+.035*Math.sin(t*17-q.phase+Math.sin(p)*1.3);
    const center=.5+q.side*(q.root+.055*t+sway*t);
    const width=q.width*(1-t)**.68*(.72+.38*a);
    const dist=Math.abs(u-center+(a-.5)*.045)/Math.max(.003,width);
    const shape=1-smooth(.22,1.3,dist+(detail-.5)*.5);
    const cuts=smooth(.27,.75,b+(.53-detail)*.24);
    const tip=smooth(0,.08,t)*smooth(0,.17,1-t);
    energy=Math.max(energy,shape*cuts*tip*(.65+.65*detail));
   }
  }else if(kind!=='portal'){
   const band=.30+.055*Math.sin(v*9+Math.sin(p)*.7+seed)+.035*Math.sin(v*21+Math.sin(p)*2);
   energy=Math.exp(-(((Math.abs(Math.abs(u-.5)-band)+(a-.5)*.08)/(.025+.018*a))**2))*smooth(.43,.82,b)*smooth(.18,.42,v)*smooth(.03,.16,1-v)*.55;
  }
  // An astral arc is a broken cloud of stars rather than a thin graphic ring.
  if(kind==='astral'||kind==='legend'||kind==='rune'||kind==='crown'){
   const dx=(u-.5)*1.03,dy=(v-.52)*1.24,ang=Math.atan2(dy,dx),rad=Math.hypot(dx,dy);
   const target=.32+.027*Math.sin(ang*3+p)+.016*Math.sin(ang*7-p),width=.028+.025*a;
   const arc=Math.exp(-(((rad-target+(detail-.5)*.024)/width)**2))*smooth(.23,.72,b)*smooth(-.8,.65,Math.cos(ang*2+p));
   energy=Math.max(energy,arc*(kind==='astral'?1.02:.68));
  }
  const opacity=clamp(energy*edge*intensity*1.35);
  if(opacity>.025){
   const heat=smooth(.23,.80,energy*.88+detail*.20);
   const warm=kind==='flame'||kind==='dragon'||kind==='embers'||kind==='legend';
   const mid=warm?mix(col,[255,133,33],.60):mix(col,core,.33);
   const rgbv=mix(mix(col,mid,smooth(.10,.52,energy)),core,heat*.94);
   s.put(x,y,rgbv,opacity);
  }
 }
 // AURA.6g — high-rarity silhouettes: complex art, not extra screen brightness.
 // Two complementary cosmic streams form a galaxy with fine star clusters and small planets.
 if(kind==='astral'){
  for(let y=5;y<H-6;y++)for(let x=5;x<W-5;x++){
   const u=x/W,v=y/H,dx=(u-.5)*1.03,dy=(v-.46)*1.05;
   const rad=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
   const tex=fbm(u*15+.65*Math.sin(p),v*14+.55*Math.cos(p),seed+301);
   const fine=fbm(u*41,v*39,seed+117),edge=smooth(0,.045,u)*smooth(0,.045,1-u)*smooth(0,.045,v)*smooth(0,.08,1-v);
   const spiral=Math.cos(2*ang-9.2*rad+.22*Math.sin(p));
   const lane=Math.exp(-((rad-.34-.037*Math.sin(ang*2+p))**2)/(.0017+.0007*tex));
   const arm=smooth(.15,.94,spiral)*smooth(.14,.28,rad)*(1-smooth(.39,.49,rad));
   const a=clamp((lane*.45+arm*.57)*smooth(.30,.73,tex)*edge);
   const tint=mix([64,46,177],[59,171,234],smooth(-.7,.8,Math.sin(ang)));
   if(a>.025)s.put(x,y,mix(tint,core,smooth(.53,.87,fine)*.79),a);
  }
  for(const [cx,cy,radius,phase] of [[.19,.25,9,0],[.80,.22,12,2],[.86,.52,6,4]]){
   const x=fx(cx+.008*Math.sin(p+phase)),y=fy(cy+.012*Math.cos(p+phase));
   s.blob(x,y,radius*1.6,radius*1.6,[108,109,245],.19,2);
   for(let j=Math.floor(y-radius);j<=Math.ceil(y+radius);j++)for(let i=Math.floor(x-radius);i<=Math.ceil(x+radius);i++){
    const dx=(i-x)/radius,dy=(j-y)/radius,d=dx*dx+dy*dy;if(d>=1)continue;
    const z=Math.sqrt(1-d),light=clamp(.17+.75*(-.5*dx-.37*dy+.65*z));
    const tex=fbm(i*.22,j*.22,seed+phase);
    s.put(i,j,mix([27,25,83],[153,198,253],light*(.67+.33*tex)),.89*smooth(0,.11,1-d));
   }
   for(let k=0;k<52;k++){const a=k/52*TAU,xx=x+radius*Math.cos(a),yy=y+radius*Math.sin(a);s.blob(xx,yy,1.3,1.3,core,.44*smooth(-.3,.8,-Math.cos(a)-.4*Math.sin(a)));}
  }
  const stars=random(seed+739);
  for(let i=0;i<34;i++){const side=i%2?1:-1,x=fx(.5+side*(.21+.23*stars())),y=fy(.11+.70*stars()),b=.34+.65*Math.abs(Math.sin(p+i*1.7)),r=.65+stars()*1.3;s.blob(x,y,r*3,r*3,[115,153,255],b*.22);s.blob(x,y,r,r,core,b);if(i%6===0){s.blob(x,y,r*.58,r*3.4,core,b*.68);s.blob(x,y,r*3.4,r*.58,core,b*.68);}}
 }
 // A single irregular opening into the void. No detached sticks, crystals,
 // or geometric outline: turbulent plasma and smoke form the edge itself.
 if(kind==='portal'){
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
   const u=(x+.5)/W,v=(y+.5)/H;
   const dx=(u-.5)/.365,dy=(v-.465)/.405;
   const theta=Math.atan2(dy,dx),r=Math.hypot(dx,dy);
   // Periodic angular noise gives the tear a jagged, living silhouette.
   const wobble=.062*Math.sin(theta*3+.4)+.036*Math.sin(theta*7-1.3)+.027*Math.sin(theta*13+1.5)+.028*Math.sin(theta*5+p);
   const detail=fbm(u*24+.6*Math.sin(p),v*25+.6*Math.cos(p),seed+401);
   const broad=fbm(u*9+.45*Math.sin(p),v*8+.45*Math.cos(p),seed+203);
   const edge=1+wobble+(detail-.5)*.11;
   const d=r-edge;
   const fade=smooth(0,.055,u)*smooth(0,.055,1-u)*smooth(0,.035,v)*smooth(0,.055,1-v);
   // Localized smoke wraps the opening, leaving the rest of the portrait clean.
   const curl=fbm(Math.cos(theta)*3.2+Math.sin(p)*.42+r*2,Math.sin(theta)*3.2+Math.cos(p)*.42-r*3,seed+631);
   const outer=Math.exp(-((d-.105)**2)/.031)*smooth(.24,.76,curl)*smooth(-.06,.07,d)*fade;
   if(outer>.012)s.put(x,y,mix([47,14,100],[140,51,195],smooth(.34,.81,broad)),outer*.63);
   // Dark interior with a slowly breathing purple/blue vortex, not a flat disc.
   const inside=(1-smooth(-.11,-.025,d))*fade;
   if(inside>.012){
    const spiral=.5+.5*Math.sin(theta*2-8.5*r+.55*Math.sin(p)+broad*3.4);
    const cloud=smooth(.24,.81,broad)*smooth(.12,.95,spiral)*(.33+.67*smooth(.12,.94,r));
    const tint=mix([13,5,32],[77,21,128],cloud);
    const depth=mix(tint,[91,54,170],smooth(.58,.93,detail)*cloud*.55);
    s.put(x,y,depth,inside*(.70+.17*cloud));
   }
   // Textured torn plasma rim, with dark notches and uneven bright filaments.
   const ridge=Math.exp(-(d*d)/(.0068+.005*curl));
   const fiber=Math.exp(-((d+.022+(detail-.5)*.055)**2)/.00125);
   const energy=clamp(ridge*(.46+.76*broad)*(.60+.40*curl));
   if(energy*fade>.018){
    const rim=mix([79,19,164],[202,70,249],smooth(.23,.82,energy));
    const hot=clamp(fiber*smooth(.24,.88,detail)*.88);
    s.put(x,y,mix(rim,[247,221,255],hot),energy*fade*.91);
   }
   // A narrow inner luminous lip creates the impression of depth.
   const lip=Math.exp(-((d+.14)**2)/.004)*smooth(.40,.81,curl)*fade;
   if(lip>.025)s.put(x,y,[130,74,230],lip*.39);
  }
  // Wisps and drifting sparks follow the rim and fade continuously at loop ends.
  const pr=random(seed+827);
  for(let i=0;i<32;i++){
   const a=pr()*TAU,phase=pr(),speed=1+Math.floor(pr()*2),t=(phase+frame/N*speed)%1;
   const theta=a+.10*Math.sin(p+i),rad=.94+.17*t;
   const x=fx(.5+.365*rad*Math.cos(theta)),y=fy(.465+.405*rad*Math.sin(theta));
   const alpha=Math.sin(Math.PI*t)*(.32+.45*pr()),size=.55+pr()*1.5;
   s.blob(x,y,size*3,size*3,[162,51,244],alpha*.24,2);
   s.blob(x,y,size,size*1.35,[237,189,255],alpha,1.2);
  }
 }
 if(kind==='masterblades'){
  for(const side of [-1,1]){
   const x=fx(.5+side*.30),y=fy(.40+.035*Math.sin(p+side*.9)),h=H*.60,w=h*painted.masterblade.w/painted.masterblade.h;
   s.stamp(painted.masterblade,[0,0,1,1],x,y,w,h,col,core,.98,p,side<0,false);
   const trail=Array.from({length:37},(_,j)=>{const t=j/36;return [fx(.5+side*(.25+.14*Math.sin(t*2.8)+.02*Math.sin(t*12+p))),fy(.78-.52*t)]});
   L(trail,1.05,.48);
   for(let j=0;j<5;j++){const xx=x+side*(10+4*j),yy=y+25-j*12;s.blob(xx,yy,3,3,col,.23);s.blob(xx,yy,.9,1.5,core,.68);}
  }
 }
 // Distinct compositions, shaped using textured raster strokes and actual alpha pixels.
 const wave=(side,i,span,amp=1)=>Array.from({length:42},(_,j)=>{const t=j/41,v=.93-t*span,ang=t*9+i*1.6+p;return [fx(.5+side*(.10+.26*t+.075*Math.sin(ang)*amp+.027*Math.sin(t*23-p+i))),fy(v)]});
 const span=kind==='embers'?.40:kind==='metal'?.55:.72;
 if(['ribbon','rift','specter','skull'].includes(kind)){
  for(const side of [-1,1])for(let i=0;i<3;i++){
   const h=span*(.55+.45*r()),pts=wave(side,i,h,kind==='ribbon'?1.5:1);
   L(pts,(.75+r()*1.8)*intensity,kind==='specter'||kind==='skull'?.32:.42);
  }
 }
 if(['rays','legend','rune','metal'].includes(kind)){
  for(let i=0;i<(kind==='legend'?10:10);i++){
   let t=i/11,side=i%2?1:-1,x=.5+side*(.16+.23*r()),y=.15+.66*r(),a=.56+.35*Math.sin(p+i);
   L([[fx(.5+side*.07),fy(.96)],[fx(x+.025*Math.sin(p+i)),fy(y)]],.9+intensity*r(),a*.55);
  }
 }
 if(['storm','crack'].includes(kind)){
  for(let n=0;n<6;n++){const side=n%2?1:-1,pts=[];for(let j=0;j<9;j++){let t=j/8;pts.push([fx(.5+side*(.14+.24*Math.sin(t*2.1)+.055*Math.sin(j*13+n*3+p))),fy(.08+.82*t)])}L(pts,(.6+r()*1.3)*intensity,.44+.48*Math.abs(Math.sin(p+n)));for(let j=2;j<7;j+=2){const [x,y]=pts[j];L([[x,y],[x+side*(7+r()*10),y-6],[x+side*(15+r()*8),y-16]],.65,.53)}}
 }
 if(['ice','blade','metal'].includes(kind)){
  // Shards sampled from the painted frost skill border rather than flat facets.
  // Tall top spike and side crystals use different crops.
  const crops=[[.39,0,.62,.34],[.02,.37,.31,.64],[.70,.30,.99,.67],[.40,.69,.65,1]];
  for(let i=0;i<(kind==='ice'?12:7);i++){
   const side=i%2?1:-1,x=fx(.5+side*(.21+.18*r())+.013*Math.sin(p+i)),y=fy(.30+.56*r()),h=20+27*r()*intensity,w=h*(.40+.21*r());
   const crop=crops[i%crops.length];
   s.stamp(painted.frost,crop,x,y,w,h,col,core,.76+.18*Math.sin(p+i),p+i,side<0,false);
   s.blob(x,y,w*.55,h*.45,col,.10,2);
  }
 }
 if(kind==='vine'){
  for(const side of [-1,1])for(let i=0;i<3;i++){const pts=wave(side,i,.67,.7);L(pts,1.25,.78);for(let j=5;j<35;j+=5){const [x,y]=pts[j],sx=side*(j%2?1:-1),tip=[x+sx*(7+r()*7),y-11],root=[x,y];s.facet([root,[x+sx*12,y-2],tip,[x+sx*2,y-8]],mix(col,core,.25+r()*.4),seed+j);L([root,tip],.48,.72)}}
 }
 if(['specter','skull'].includes(kind)){
  // Ghost faces are sampled from existing painted creature/skill art.
  // Crop edges are faded, no solid icon frame or cartoon eyes.
  for(let i=0;i<4;i++){
   const side=i%2?1:-1,t=(i*.23+.055*Math.sin(p+i)+.5)%1,x=fx(.5+side*(.29+.065*Math.sin(p+i*2))),y=fy(.19+.52*t),w=30+9*r(),h=39+13*r();
   const isSkull=kind==='skull',crop=isSkull?[.345,0,.55,.31]:[.22,.13,.53,.78];
   s.blob(x,y,w*.60,h*.54,col,.13,2);
   s.stamp(isSkull?painted.skull:painted.soul,crop,x,y,w,h,col,core,.89+.07*Math.sin(p+i),p+i,side===1,true,isSkull?null:px=>smooth(.04,.40,(px[2]-px[0])/255));
   L([[x,y+h*.32],[x+side*7,y+h*.55],[x-side*4,y+h*.71],[x+side*9,y+h]],.95,.36);
  }
 }
 if(kind==='dragon'){
  // Painted spectral head, broad textured neck and flame filaments.
  const sway=Math.sin(p),pts=Array.from({length:62},(_,j)=>{const t=j/61;return [fx(.5+Math.sin(t*TAU*.86-.8+sway*.17)*(.18+.19*t)),fy(.92-.65*t)]});
  L(pts,5.2,.46);
  s.stamp(painted.dragon,[0,0,1,1],fx(.66+.018*sway),fy(.27+.018*Math.cos(p)),W*.59,H*.43,col,core,.94,p,true,false);
  for(let j=13;j<51;j+=5){const [x,y]=pts[j];s.blob(x,y,5,8,col,.18,2);}
 }
 if(kind==='legend'||kind==='crown'){
  const alpha=(kind==='legend'?.86:.56)*(.92+.08*Math.sin(p));
  // Gold/metal wing feathers sampled from painted guardian art; no hero silhouette in the crop.
  s.stamp(painted.ward,[.01,.14,.34,.91],fx(.18),fy(.55),W*.35,H*.66,col,core,alpha,p,false,false);
  s.stamp(painted.ward,[.66,.14,.99,.91],fx(.82),fy(.55),W*.35,H*.66,col,core,alpha,p,false,false);
 }
 if(['astral','legend','rune','crown'].includes(kind)){
  const loops=kind==='astral'?0:kind==='legend'?0:1;
  for(let k=0;k<loops;k++){const pts=Array.from({length:75},(_,i)=>{const a=i/74*TAU*.86+Math.sin(p)*.23+k*2.1,x=Math.cos(a)*(.34-.035*k),y=Math.sin(a)*(.32-.045*k);return [fx(.5+x+y*.27*Math.sin(k+1)),fy(.51+y+x*.26*Math.cos(k+1))]});L(pts,.7+intensity*.54,.64+.15*Math.sin(p+k));}
  if(kind==='crown'||kind==='legend'){for(let i=0;i<7;i++){const x=fx(.18+i*.105),y=fy(.21+.08*Math.abs(i-3)/3),h=10+12*(1-Math.abs(i-3)/3);s.blob(x,y-h,3.8,5.2,core,.54);}}
  if(kind==='rune'){for(let i=0;i<9;i++){const a=i/9*TAU+Math.sin(p)*.17,x=fx(.5+.32*Math.cos(a)),y=fy(.51+.31*Math.sin(a));L([[x-4,y+4],[x,y-5],[x+4,y+4],[x-3,y],[x+3,y]],.7,.73);}}
 }
 // Spark trajectories use periodic positions and fade at the wrap. Count and brightness track rarity.
 const n=kind==='portal'?0:kind==='embers'?22:Math.round(36+intensity*31);
 for(let i=0;i<n;i++){const side=r()<.5?-1:1,phase=r(),speed=1+Math.floor(r()*2),t=(phase+frame/N*speed)%1,x=fx(.5+side*(.12+.32*r())+.025*Math.sin(p+i)),y=fy(.95-t*(.44+.44*r())),alpha=Math.sin(Math.PI*t)**1.2*(.35+.55*r()),size=.65+r()*1.65;
  s.blob(x,y,size*3,size*3,col,alpha*.26);s.blob(x,y,size,size*(kind==='flame'?1.7:1),core,alpha);
  if(kind==='astral'||kind==='legend'){s.blob(x,y,size*.45,size*3,core,alpha*.52);s.blob(x,y,size*3,size*.45,core,alpha*.52);}
 }
 return s.pixels();
}
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function chunk(tag,data){const key=Buffer.from(tag),b=Buffer.concat([key,data]);let crc=0xffffffff;for(const x of b)crc=crcTable[(crc^x)&255]^(crc>>>8);const head=Buffer.alloc(4),tail=Buffer.alloc(4);head.writeUInt32BE(data.length);tail.writeUInt32BE((crc^0xffffffff)>>>0);return Buffer.concat([head,b,tail]);}
function png(w,h,pixels){const head=Buffer.alloc(13);head.writeUInt32BE(w);head.writeUInt32BE(h,4);head[8]=8;head[9]=6;const stride=w*4,raw=Buffer.alloc((stride+1)*h);for(let y=0;y<h;y++){const off=y*(stride+1);raw[off]=1;for(let i=0;i<stride;i++)raw[off+1+i]=(pixels[y*stride+i]-(i>=4?pixels[y*stride+i-4]:0))&255;}return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('IDAT',deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);}
function resize(src,w,h){const dst=Buffer.alloc(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let xx=Math.min(W-1,Math.floor((x+.5)*W/w)),yy=Math.min(H-1,Math.floor((y+.5)*H/h));src.copy(dst,(y*w+x)*4,(yy*W+xx)*4,(yy*W+xx)*4+4)}return dst}
const digest=b=>createHash('sha256').update(b).digest('hex');
const rows=[];
function write(name,w,h,pixels){const data=png(w,h,pixels),file=dir+'/'+name+'.png';fs.writeFileSync(file,data);rows.push({path:file,width:w,height:h,bytes:data.length,sha256:digest(data)});}
if(process.argv.includes('--check')){
 const m=JSON.parse(fs.readFileSync(dir+'/manifest.json','utf8'));if(m.frames!==N||m.width!==W||m.height!==H||m.files.length!==44)throw Error('Aura manifest');for(const r of m.files){const d=fs.readFileSync(r.path);if(digest(d)!==r.sha256||d.length!==r.bytes||d.readUInt32BE(16)!==r.width||d.readUInt32BE(20)!==r.height)throw Error(r.path);}console.log('Aura art cache verified',m.files.length);process.exit(0);
}
if(Object.keys(recipes).sort().join()!==Object.keys(Aura.catalog).sort().join())throw Error('Aura catalog mismatch');
fs.mkdirSync(dir,{recursive:true});
for(const id of Object.keys(recipes)){
 const sheet=Buffer.alloc(W*N*H*4);
 for(let f=0;f<N;f++){const pixels=render(id,f);if(f===0)write(id+'-icon',72,78,resize(pixels,72,78));for(let y=0;y<H;y++)pixels.copy(sheet,(y*W*N+f*W)*4,y*W*4,(y+1)*W*4);}
 write(id,W*N,H,sheet);
}
fs.writeFileSync(dir+'/manifest.json',JSON.stringify({version:1,width:W,height:H,frames:N,files:rows},null,2)+'\n');
console.log('Aura raster bake',rows.length,'assets',rows.reduce((n,r)=>n+r.bytes,0),'bytes');
