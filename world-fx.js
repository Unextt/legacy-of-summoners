// V0.23 · Дыхание мира. Pure presentation. No Game, RNG or simulation clock.
(() => {
'use strict';
const book = new Map();
const types=['mist','ray','fire','flow','pool','gate','wind','snow','glint','smoke','heat'];
// Source space, before object-fit. Each tuple is kind, RGB, centre x/y and feather radii (%).
const mist='mist', ray='ray', fire='fire', flow='flow', pool='pool', gate='gate',
      wind='wind', snow='snow', glint='glint', smoke='smoke', heat='heat';
const sun=0xffdc86,ice=0x94dfff,jade=0x46ffe0,ember=0xff7432,violet=0xbc6aff,
      ash=0xbdaca3,fog=0xadcbd0,leaf=0xb3df55,pearl=0xfff0cc;
function add(path,speed,...layers){
  const boxes=new Float32Array(16),colors=new Float32Array(16);
  layers.forEach(([kind,c,x,y,w,h],i)=>{
    boxes.set([x/100,y/100,w/100,h/100],4*i);
    colors.set([(c>>16)/255,(c>>8&255)/255,(c&255)/255,types.indexOf(kind)+1],4*i);
  });
  book.set('assets/'+path,{speed,boxes,colors,layers});
}
const world=(i,...a)=>add('battle-scene/backgrounds/world/region_'+i+'.webp',...a);
const land=(i,...a)=>add('region/region_'+i+'.png',...a);
const city=(i,...a)=>add('city/panorama-'+i+'.webp',...a);
const room=(id,...a)=>add('battle-scene/backgrounds/dungeon/'+id+'.webp',...a);
const seal=(id,...a)=>add('dungeon/'+id+'.png',...a);

add('r11art/menu.webp',.76,[gate,jade,48,50,21,24],[pool,jade,53,81,39,22],[fire,ember,31,53,11,12],[mist,ice,47,24,61,23]);
// Open country
world(0,.82,[ray,sun,43,9,25,61],[wind,leaf,49,21,66,34],[mist,leaf,47,53,43,12]);
world(1,-.57,[mist,fog,53,42,58,18],[smoke,ash,35,17,40,28]);
world(2,.89,[smoke,ash,64,28,47,32],[fire,ember,72,54,24,17],[heat,ember,29,53,24,22]);
world(3,-.74,[mist,0xaccdb7,52,48,62,18],[pool,fog,58,52,28,10],[wind,leaf,21,13,39,33]);
world(4,1.05,[mist,0xffbb71,52,55,60,14],[ray,pearl,32,8,26,47],[heat,sun,68,58,28,16]);
world(5,.83,[snow,0xe3f6ff,50,38,77,73],[mist,fog,54,54,46,16],[glint,ice,64,16,30,18]);
world(6,-.64,[glint,violet,75,27,20,19],[mist,ice,54,63,46,13],[ray,ice,45,7,17,48]);
world(7,.92,[flow,ice,90,31,8,39],[mist,pearl,84,63,25,10],[ray,sun,46,19,21,56]);
world(8,-.81,[wind,sun,53,62,62,25],[ray,sun,64,7,32,56],[mist,0xffb76b,52,55,54,12]);
world(9,.62,[pool,jade,53,53,26,10],[mist,0x71edc6,51,43,53,17],[glint,jade,58,13,15,20]);
world(10,1.02,[flow,ice,54,46,10,19],[flow,ice,83,36,13,28],[wind,leaf,19,19,32,35],[mist,pearl,65,66,33,10]);
world(11,1.13,[fire,ember,7,36,9,20],[flow,ember,22,44,7,27],[heat,ember,54,54,40,33],[fire,ember,87,62,28,15]);
world(12,-.78,[mist,0x8d99fd,46,58,49,17],[glint,violet,17,53,25,20],[glint,violet,82,52,24,22],[ray,ice,51,10,16,37]);
world(13,.88,[flow,ice,61,49,8,21],[flow,ice,83,49,9,20],[mist,pearl,68,67,28,12],[ray,sun,42,7,23,55]);
// Square region paintings used in the hunt banner and on the map
land(0,.87,[wind,leaf,45,21,54,32],[ray,sun,67,19,21,45],[flow,ice,54,65,9,13],[pool,ice,48,78,26,11]);
land(1,.9,[fire,ember,40,44,12,16],[fire,sun,77,55,17,21],[smoke,ash,62,42,29,21]);
land(2,1.12,[heat,ember,54,65,42,18],[smoke,ash,60,31,40,26],[fire,ember,31,77,23,17]);
land(3,-.54,[mist,fog,51,48,48,16],[pool,ice,52,63,26,19]);
land(4,.98,[fire,ember,70,42,17,18],[smoke,ash,56,28,42,20],[heat,sun,52,62,40,21]);
land(5,-.87,[snow,ice,50,41,59,61],[mist,ice,44,54,36,14],[glint,pearl,54,26,26,19]);
land(6,.65,[glint,violet,67,31,30,18],[mist,violet,57,59,43,12],[gate,violet,74,25,14,9]);
land(7,.8,[ray,sun,35,36,23,32],[flow,ice,55,72,12,20],[wind,leaf,53,53,34,11]);
land(8,-.91,[glint,ice,69,32,22,30],[mist,sun,43,52,41,14],[glint,sun,20,69,18,18]);
land(9,.63,[glint,ice,63,18,19,18],[mist,jade,47,47,49,15],[pool,ice,49,66,30,19]);
land(10,.76,[flow,ice,55,49,15,24],[mist,pearl,47,66,51,29],[ray,pearl,40,12,21,43]);
land(11,-1.03,[flow,ember,63,54,9,28],[heat,ember,44,58,38,35],[smoke,ash,48,32,39,18]);
land(12,.76,[gate,violet,57,34,26,24],[mist,violet,49,57,47,15]);
land(13,.69,[gate,sun,49,39,17,18],[flow,ice,58,65,9,22],[mist,pearl,54,70,46,22]);
// City skylines
city(0,.89,[smoke,pearl,29,29,10,30],[wind,leaf,35,64,49,37],[fire,sun,68,43,21,26]);
city(1,-.57,[mist,fog,68,64,52,23],[smoke,ash,34,18,49,22]);
city(2,1.06,[fire,ember,66,51,38,32],[fire,ember,18,63,19,25],[smoke,ash,47,27,46,32]);
city(3,-.69,[pool,fog,54,87,56,18],[mist,fog,26,54,39,39],[fire,sun,75,63,28,20]);
city(4,.93,[fire,ember,43,78,29,26],[smoke,ash,57,39,19,49],[heat,ember,29,62,19,40]);
city(5,.91,[snow,pearl,50,45,86,83],[mist,ice,69,41,48,20],[fire,sun,59,54,12,22]);
city(6,.74,[fire,sun,32,51,37,35],[glint,ice,76,23,13,38],[mist,ice,77,77,31,23]);
city(7,-.72,[ray,sun,49,6,36,84],[wind,sun,61,54,52,44]);
city(8,.78,[glint,jade,65,37,29,33],[ray,pearl,39,1,25,74],[wind,leaf,88,36,18,40]);
city(9,-.68,[mist,0xb7adfe,32,55,47,30],[fire,sun,68,46,32,31],[smoke,ash,81,18,12,30]);
city(10,1.09,[mist,pearl,66,76,54,30],[glint,sun,76,41,19,47],[mist,ice,20,29,30,22]);
city(11,1.18,[flow,ember,79,67,10,45],[fire,ember,31,51,35,23],[heat,ember,67,58,32,43]);
city(12,.59,[mist,violet,24,56,41,28],[smoke,ash,72,32,22,40],[fire,sun,80,74,22,28]);
city(13,.94,[flow,ice,61,75,9,31],[glint,sun,63,25,27,32],[mist,ice,32,69,37,19]);
// Combat panoramas and the illustrated entrances have different geometry.
room('roots',.81,[wind,leaf,25,12,38,28],[ray,sun,35,3,22,47],[flow,ice,36,59,9,16],[gate,ice,76,53,11,21]);
room('crypt',1,[fire,ember,31,29,12,24],[fire,ember,79,29,12,24],[mist,ice,54,51,21,15]);
room('ash',1.2,[fire,ember,8,35,9,22],[fire,ember,90,35,10,23],[flow,ember,31,38,8,32],[heat,ember,56,54,35,30]);
room('hiddenCrypt',.89,[fire,jade,7,36,10,20],[fire,jade,95,44,10,18],[gate,jade,61,44,12,30],[mist,jade,53,55,36,9]);
room('hiddenAsh',-.72,[glint,0xff85be,23,26,21,25],[glint,violet,89,37,17,21],[mist,violet,58,50,37,12]);
room('mistDungeon',.86,[pool,jade,49,80,59,29],[mist,0x70dedb,51,48,50,15],[ray,ice,47,5,21,47]);
room('ironDungeon',.93,[glint,ice,10,40,16,27],[glint,ice,90,49,14,24],[fire,sun,40,15,12,18],[fire,sun,68,31,9,17]);
room('frostDungeon',-.88,[glint,ice,14,49,18,29],[glint,ice,84,47,18,30],[snow,ice,48,29,60,52],[mist,ice,45,59,36,11]);
room('starDungeon',.63,[gate,sun,57,25,16,29],[ray,sun,57,7,9,54],[glint,sun,57,68,25,19]);
room('sunlandDungeon',.75,[ray,sun,58,2,23,68],[wind,sun,24,51,32,28],[mist,pearl,53,57,27,12]);
room('glassDungeon',.72,[ray,ice,59,1,18,60],[glint,ice,13,51,16,26],[glint,ice,88,53,15,21],[mist,jade,48,56,26,9]);
room('moonlandDungeon',.83,[flow,ice,58,51,11,16],[pool,ice,53,78,33,16],[ray,ice,58,1,20,48],[mist,ice,51,63,38,10]);
room('celestialDungeon',-.78,[ray,sun,60,2,24,60],[wind,leaf,44,13,67,30],[mist,jade,52,55,35,10]);
room('abysslandDungeon',1.28,[flow,ember,37,35,12,27],[fire,ember,58,48,16,23],[heat,ember,52,65,41,33]);
room('voidlandDungeon',.84,[gate,violet,52,38,18,37],[glint,violet,14,34,14,23],[glint,violet,88,31,12,23],[mist,violet,52,58,47,9]);
room('eternalDungeon',1.07,[fire,sun,43,43,10,21],[fire,sun,85,40,10,23],[gate,ice,70,49,10,17]);
room('hiddenVoid',-.78,[pool,ice,50,80,39,26],[glint,violet,9,52,18,28],[glint,violet,90,51,18,28],[mist,violet,48,58,44,14]);
room('eternalTrial',.74,[glint,ice,54,26,15,32],[gate,sun,54,58,11,16],[mist,pearl,51,56,43,11]);

seal('roots',.74,[wind,leaf,51,25,48,33],[ray,leaf,54,29,15,38],[pool,ice,51,72,17,19]);
seal('crypt',1.02,[fire,ember,31,43,11,15],[fire,sun,59,50,20,17],[smoke,ash,48,28,21,26]);
seal('ash',.98,[flow,ember,69,55,8,23],[heat,ember,48,60,32,25],[smoke,ash,43,32,36,24]);
seal('hiddenCrypt',.86,[fire,sun,40,66,22,20],[glint,sun,51,39,20,21]);
seal('hiddenAsh',1.15,[fire,ember,50,45,18,24],[heat,ember,49,64,28,22]);
seal('mistDungeon',-.62,[pool,jade,48,71,41,24],[mist,jade,51,42,47,20],[glint,ice,75,48,12,19]);
seal('ironDungeon',.93,[fire,sun,47,25,10,16],[glint,ice,48,53,22,15],[glint,ice,75,42,12,16]);
seal('frostDungeon',.86,[snow,ice,51,42,57,55],[fire,sun,54,49,14,13],[mist,ice,47,61,42,11]);
seal('starDungeon',.57,[gate,ice,52,22,24,19],[glint,violet,49,46,22,28],[pool,violet,51,69,31,15]);
seal('sunlandDungeon',.63,[gate,sun,51,30,19,23],[ray,sun,51,27,13,53]);
seal('glassDungeon',-.8,[glint,ice,42,38,36,27],[mist,violet,54,55,44,13]);
seal('moonlandDungeon',.69,[glint,ice,54,27,14,16],[pool,ice,53,64,37,25],[mist,jade,49,49,32,14]);
seal('celestialDungeon',-.71,[gate,sun,54,38,17,29],[mist,pearl,49,58,40,22]);
seal('abysslandDungeon',.89,[gate,violet,55,36,15,26],[fire,ember,29,46,12,17],[mist,violet,49,62,36,16]);
seal('voidlandDungeon',.81,[gate,violet,49,37,24,23],[glint,violet,48,58,29,18]);
seal('eternalDungeon',.67,[ray,pearl,49,1,17,56],[glint,sun,50,49,22,22]);
seal('hiddenVoid',.91,[gate,violet,51,44,15,16],[fire,violet,24,51,13,15],[fire,violet,76,53,14,14]);
seal('eternalTrial',.62,[glint,sun,49,32,20,24],[flow,sun,49,47,5,22],[fire,ember,55,66,34,14]);

// A seamless octave texture shared by all profiles, generated once on first use.
// R = billows, G = fine turbulence, B = isolated snow grains. Local seed only.
let grain;
function noise(){
  if(grain)return grain;
  const n=128, out=new Uint8Array(n*n*4);
  let seed=2304;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
  const grid=Float32Array.from({length:n*n},random);
  const smooth=x=>x*x*(3-2*x);
  function octave(x,y,size){
    const ix=x|0,iy=y|0,a=smooth(x-ix),b=smooth(y-iy),k=size-1;
    const u=ix&k,v=(ix+1)&k,j=(iy&k)*n,l=((iy+1)&k)*n;
    return (grid[j+u]*(1-a)+grid[j+v]*a)*(1-b)+(grid[l+u]*(1-a)+grid[l+v]*a)*b;
  }
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i+=4){
    let h=0;
    for(let s=4;s<=64;s*=2)h+=octave(x*s/n,y*s/n,s)*2/s;
    out[i]=Math.max(0,Math.min(255,128+(h-.48)*410));
    out[i+1]=255*octave(x/4,y/4,32);
    out[i+2]=random()>.996?255:0;
    out[i+3]=255;
  }
  return grain=out;
}
const vertex=`
attribute vec2 point;
uniform vec4 crop;
varying highp vec2 uv;
void main(){
  gl_Position=vec4(point,0.,1.);
  uv=crop.xy+(point*vec2(.5,-.5)+.5)*crop.zw;
}`;
const fragment=`
precision highp float;
varying vec2 uv;
uniform sampler2D art,cloud;
uniform vec4 box[4],ink[4];
uniform vec3 clock; // wall time, wind direction, quality
float lum(vec3 c){return dot(c,vec3(.27,.60,.13));}
void main(){
  float t=clock.x, drift=t*clock.y;
  vec4 raw=texture2D(art,uv);
  vec2 offset=vec2(0.);
  vec3 light=vec3(0.);
  float shade=1.;
  float y=lum(raw.rgb);
  for(int i=0;i<4;i++){
    vec3 tint=ink[i].rgb;
    float k=ink[i].a;
    if(k<.5)break;
    vec2 p=(uv-box[i].xy)/box[i].zw;
    float d=dot(p,p);
    if(k==2.){p.x=(p.x-p.y*.39)/(.31+max(0.,p.y));d=dot(p,p);}
    if(d>1.)continue;
    float mask=1.-smoothstep(.05,1.,d);
    float s=t+float(i)*3.27;
    if(k==1. || k==10.){
      // Two differently advected density fields: ground fog vs rising chimney smoke.
      vec2 q=k==1.?uv*vec2(1.34,3.8)-vec2(.039*drift,.009*t):uv*vec2(3.,1.4)+vec2(.019*drift,.082*t);
      float a=texture2D(cloud,q).r;
      float b=clock.z<1.5?.5:texture2D(cloud,q*1.65+vec2(.094*drift,a*.21)).r;
      float density=smoothstep(.22,.82,a*.63+b*.37)*mask;
      light+=tint*density*(k==1.?.43:.31);
      shade-=density*.24;
    }else if(k==2.){
      float a=texture2D(cloud,vec2(p.x*.62-.042*drift,.02*s)).r;
      float b=texture2D(cloud,vec2(p.x*.23+.014*drift,.21)).g;
      light+=tint*mask*max(.0,a*.6+b*.4-.22)*.69;
    }else if(k==3.){
      vec2 f=texture2D(cloud,uv*vec2(5.,2.)+vec2(.035*s,.41*s)).rg;
      float hot=smoothstep(.15,.64,raw.r-.48*raw.b+.31*y);
      float flicker=.54+.21*sin(s*9.1)+.14*sin(s*15.3)+.26*f.r;
      offset+=mask*hot*(f-.5)*vec2(.009,.028);
      light+=tint*mask*flicker*(.12+hot*(.12+.55*f.r));
      shade+=mask*(flicker-.6)*.49;
    }else if(k==4.){
      vec2 f=texture2D(cloud,uv*vec2(5.8,1.8)-vec2(.0,s*.32)).rg;
      float match=smoothstep(.17,.79,dot(raw.rgb,tint)/dot(tint,tint));
      offset+=mask*match*(f-.5)*vec2(.005,.027);
      light+=mask*match*tint*(f.r*.45+f.g*.2-.18);
    }else if(k==5.){
      vec2 f=texture2D(cloud,uv*vec2(1.1,10.)+vec2(.035*drift,-.13*t)).rg;
      float crest=sin(uv.y*178.+f.r*7.-t*2.7);
      offset+=mask*vec2((f.r-.5)*.021,crest*.005);
      light+=mask*tint*smoothstep(.56,.94,f.g*.48+crest*.52)*(.21+.41*y);
    }else if(k==6.){
      float r=sqrt(d);
      vec2 swirl=vec2(p.y,-p.x)*sin(2.7*r+.7*t)+p*cos(3.2*r+.7*t);
      float a=texture2D(cloud,swirl*.44+vec2(.06*t,.2)).r;
      float wave=sin(17.*r-2.4*t+a*4.);
      offset+=mask*(swirl*.035+p*wave*.014)*box[i].zw;
      light+=tint*mask*(.13+.16*wave+.45*a)*(.48+y);
    }else if(k==7.){
      vec2 a=texture2D(cloud,uv*vec2(1.6,2.4)-vec2(.068*drift,.021*t)).rg;
      shade+=mask*((a.x-.46)*.84+(a.y-.5)*.22);
      offset+=mask*max(0.,raw.g-raw.b)*vec2(.009*sin(s*1.9+uv.x*21.),.005*(a.y-.5));
      light+=mask*tint*smoothstep(.5,.91,a.x)*.18;
    }else if(k==8.){
      float a=texture2D(cloud,uv*vec2(2.2,1.1)-vec2(.052*drift,.111*t)).b;
      float b=clock.z<1.5?0.:texture2D(cloud,uv*vec2(1.2,.73)-vec2(.063*drift+.014*sin(t),.163*t)).b;
      light+=mask*tint*(a*.65+b*.87);
    }else if(k==9.){
      float sweep=sin(4.2*p.x+1.6*p.y-1.6*s);
      light+=mask*tint*(.16+.42*smoothstep(.55,1.,sweep))*smoothstep(.18,.76,y+.12);
      shade+=mask*.15*sweep;
    }else{
      vec2 a=texture2D(cloud,uv*vec2(3.,1.4)+vec2(.023*drift,.19*t)).rg;
      offset+=mask*(a-.5)*vec2(.009,.019);
      light+=tint*mask*(.045+.32*a.x*smoothstep(.09,.55,raw.r-raw.b));
    }
  }
  vec4 src=texture2D(art,uv+offset);
  vec3 col=src.rgb*shade+light*(1.-src.rgb*.54);
  gl_FragColor=vec4(col,src.a);
}`;
function gpu(canvas){
  const gl=canvas.getContext('webgl',{antialias:false,depth:false,stencil:false,
    premultipliedAlpha:false,powerPreference:'low-power'});
  if(!gl)return null;
  const program=gl.createProgram(), buffer=gl.createBuffer(), textures=[];
  function dispose(){
    gl.deleteBuffer(buffer);
    for(const tex of textures)gl.deleteTexture(tex);
    gl.useProgram(null);
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  try{
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);gl.compileShader(shader);
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const u=name=>gl.getUniformLocation(program,name), pos=gl.getAttribLocation(program,'point');
    const crop=u('crop'),time=u('clock'),box=u('box[0]'),ink=u('ink[0]');
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    const T=gl.TEXTURE_2D;
    for(const j of [1,0]){
      const tex=gl.createTexture();textures.push(tex);
      gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(T,tex);
      gl.uniform1i(u(j?'cloud':'art'),j);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(T,axis,j?gl.REPEAT:gl.CLAMP_TO_EDGE);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      if(j)gl.texImage2D(T,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,noise());
    }
    return {canvas,dispose,
      load(img,profile){
        gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
        gl.uniform4fv(box,profile.boxes);gl.uniform4fv(ink,profile.colors);
        if(gl.getError()!==gl.NO_ERROR)throw Error('World texture upload');
      },
      draw(rect,clock,speed,level){
        gl.viewport(0,0,canvas.width,canvas.height);
        gl.uniform4fv(crop,rect);gl.uniform3f(time,clock*Math.abs(speed),Math.sign(speed),level);
        gl.drawArrays(gl.TRIANGLES,0,3);
      }
    };
  }catch(e){dispose();throw e;}
}

// CPU fallback and catalogue thumbnails. Precompute feathered light masks once.
// Only a small transparent film moves; the original artwork stays at native resolution.
function film(canvas,profile,rect){
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  const tile=noise(),w=canvas.width,h=canvas.height;
  const masks=profile.layers.map(([kind,c,x,y,rx,ry],i)=>{
    const sheet=document.createElement('canvas'),radius=48;
    sheet.width=sheet.height=radius*2;
    const brush=sheet.getContext('2d'), pixels=brush.createImageData(96,96);
    for(let j=0,k=0;j<96;j++)for(let l=0;l<96;l++,k+=4){
      const dx=l/radius-1,dy=j/radius-1;
      const weight=Math.max(0,1-dx*dx-dy*dy);
      const ix=kind===ray?Math.floor(43+38*(dx-.28*dy)/(.58+Math.max(0,dy))):l;
      const iy=kind===ray?5:kind===pool?j*5:j;
      const index=((ix&127)+(iy&127)*128)*4;
      const alpha=kind===snow?tile[index+2]*.74:Math.max(0,tile[index]-37)*.68;
      pixels.data.set([c>>16,c>>8&255,c&255,alpha*weight],k);
    }
    brush.putImageData(pixels,0,0);
    return {sheet,kind,x:(x/100-rect[0])*w/rect[2],y:(y/100-rect[1])*h/rect[3],
      rx:rx/100*w/rect[2],ry:ry/100*h/rect[3],phase:i*2.35};
  });
  return {canvas,dispose(){for(const m of masks)m.sheet.width=0;canvas.width=0;},
    draw(rect,clock,speed){
      ctx.clearRect(0,0,w,h);
      for(const m of masks){
        const {kind,rx,ry}=m,t=clock*Math.abs(speed)+m.phase;
        const up=kind===smoke||kind===heat,down=kind===flow||kind===snow;
        const flicker=kind===fire?.64+.29*Math.sin(t*8.3)+.07*Math.sin(t*14.1):.73+.22*Math.sin(t*1.6);
        ctx.save();ctx.translate(m.x,m.y);ctx.scale(rx,ry);
        if(kind===gate)ctx.rotate(t*.48);
        for(let i=0;i<2;i++){
          const phase=(t*(down?.32:up?.21:.12)+i*.5)%1;
          ctx.globalAlpha=flicker*Math.sin(phase*Math.PI)**2;
          const dx=down||up?.04*Math.sin(t):Math.sign(speed)*(phase-.5)*.81;
          const dy=(down?1:up?-1:0)*(phase-.5);
          ctx.drawImage(m.sheet,dx-1,dy-1,2,2);
        }
        ctx.restore();
      }
    }};
}

const key='summoners-world-fx-v023',levels=['off','low','medium','high','auto'];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let retryOnNextScene=false;
let mode='auto',limit=3,quality=2,renderer=null,broken=false,raf=0,previous=0,
    then=0,elapsed=0,samples=0,late=0,good=0,suspended=false,release=0;
const live=new Map();
try{const saved=localStorage.getItem(key);if(levels.includes(saved))mode=saved;}catch{}
function resetBudget(){
  limit=mode==='auto'?(navigator.connection?.saveData?1:3):levels.indexOf(mode);
  quality=Math.min(mode==='auto'?2:3,limit);
  samples=late=good=previous=then=0;
}
resetBudget();
function drop(){
  if(renderer){renderer.canvas.removeEventListener('webglcontextlost',fallback);renderer.dispose();renderer=null;}
}
function detach(row){
  row.canvas?.remove();
  if(row.engine && row.engine!==renderer)row.engine.dispose();
  row.canvas=row.engine=row.img=null;
}
function fallback(event){
  if(event?.type==='webglcontextlost'){
    event.preventDefault();
    retryOnNextScene=true;
  }
  broken=true;
  for(const row of live.values())if(!row.card)detach(row);
  drop();
  for(const row of live.values())if(!row.card)mount(row);
}
function size(row){
  const {node,canvas,img}=row,w=node.clientWidth,h=node.clientHeight;
  if(!w||!h||!img?.naturalWidth)return;
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  const a=w/(img.naturalWidth*scale),b=h/(img.naturalHeight*scale);
  row.rect=[(1-a)*.5,(1-b)*Number(node.dataset.align||0),a,b];
  const full=row.engine===renderer && renderer;
  const ratio=full?Math.min(devicePixelRatio||1,[0,.87,1.35,2][quality],
    Math.sqrt([0,105000,270000,530000][quality]/(w*h))):Math.min(.7,270/w);
  const width=Math.max(1,Math.round(w*ratio)),height=Math.max(1,Math.round(h*ratio));
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
  if(!full){
    if(row.engine){row.engine.dispose();canvas.width=Math.max(1,Math.round(w*ratio));}
    row.engine=film(canvas,row.profile,row.rect);
  }
  row.dirty=false;
}
function mount(row){
  if(!row.visible||row.img||!quality||document.hidden||suspended)return;
  const img=row.img=new Image();
  img.onload=()=>{
    if(row.img!==img||!row.visible)return;
    const {node,profile}=row;
    if(!row.card&&!broken){
      try{
        if(!renderer){
          renderer=gpu(document.createElement('canvas'));
          if(renderer)renderer.canvas.addEventListener('webglcontextlost',fallback);
          else broken=true;
        }
        renderer?.load(img,profile);
      }catch(e){console.warn('World FX',e);fallback();return;}
    }
    row.engine=row.card?null:renderer;
    const canvas=row.canvas=row.engine?.canvas||document.createElement('canvas');
    canvas.removeAttribute('data-painted');
    canvas.className=row.engine?'world-gl':'world-film';
    row.dirty=true;
    node.append(canvas);wake();
  };
  img.src=row.path;
}
const visibility=new IntersectionObserver(entries=>{
  for(const e of entries){
    const row=live.get(e.target);
    if(!row)continue;
    row.visible=e.isIntersecting;
    if(row.visible)mount(row);
    else detach(row);
  }
});
const resize=new ResizeObserver(entries=>{
  for(const e of entries){const row=live.get(e.target);if(row)row.dirty=true;}
  wake();
});
function pause(){
  cancelAnimationFrame(raf);raf=previous=then=0;
}
function wake(){
  if(!raf&&!suspended&&!document.hidden&&quality)raf=requestAnimationFrame(step);
}
function adjust(dt){
  if(dt>23)late++;
  if(++samples<90 && !(samples>=12 && late>=10))return;
  const old=quality;
  if(late>=10 && late/samples>.16){quality=Math.max(1,quality-1);good=0;}
  else if(late<3&&++good>=4){quality=Math.min(limit,quality+1);good=0;}
  else if(late>=3)good=0;
  if(old!==quality)for(const r of live.values())if(r.engine===renderer)r.dirty=true;
  late=samples=0;
}
function step(now){
  raf=0;
  if(document.hidden||suspended||!quality)return;
  if(previous){
    const dt=now-previous;
    elapsed+=Math.max(0,Math.min(dt,100))*.001;
    adjust(dt);
  }
  previous=now;
  let active=false,full=false;
  for(const r of live.values())if(r.canvas){active=true;if(r.engine&&r.engine===renderer)full=true;}
  if(!active){pause();return;}
  // Keep the battle/UI loop independent. Budget only the moving scenery.
  const interval=1000/(full?[0,15,30,60][quality]:[0,6,10,12][quality]);
  if(!then||now-then>=interval-.6){
    then=then?then+Math.max(1,Math.floor((now-then+.6)/interval))*interval:now;
    for(const row of live.values())if(row.canvas){
      if(row.dirty)size(row);
      if(row.rect && row.engine){
        row.engine.draw(row.rect,elapsed,row.profile.speed,quality);
        if(!row.canvas.hasAttribute('data-painted'))row.canvas.setAttribute('data-painted','');
      }
    }
  }
  wake();
}
function sync(){
  const select=document.querySelector('#world-quality');
  if(select&&select.value!==mode)select.value=mode;
  const root=document.querySelector('#info-overlay')||(document.body.matches('.art-entry,.world-launch')?document:document.querySelector('#app'));
  const enabled=quality&&document.body?.dataset.pulse!=='off'&&!reduce.matches&&!suspended;
  const nodes=enabled?[...root.querySelectorAll('.world-layer')]:[];
  for(const [node,row] of live)if(!nodes.includes(node)||node.dataset.src!==row.path){
    visibility.unobserve(node);resize.unobserve(node);detach(row);live.delete(node);
  }
  let primary=false;
  for(const node of nodes){
    const path=node.dataset.src,profile=book.get(path);
    if(!profile)continue;
    const card=primary||node.parentElement.classList.contains('dungeon-cover');
    if(!card)primary=true;
    if(live.has(node))continue;
    const row={node,path,profile,card,visible:false};
    live.set(node,row);
    visibility.observe(node);resize.observe(node);
  }
  if(!live.size){
    pause();
    if(retryOnNextScene){broken=false;retryOnNextScene=false;}
  }
  if(primary){clearTimeout(release);release=0;}
  else if(!enabled){clearTimeout(release);release=0;drop();}
  else if(renderer&&!release)release=setTimeout(()=>{release=0;drop();},4500);
}
function resume(){
  if(document.hidden||suspended){pause();return;}
  sync();for(const r of live.values())mount(r);wake();
}
document.addEventListener('change',e=>{
  if(e.target.id!=='world-quality'||!levels.includes(e.target.value))return;
  mode=e.target.value;
  try{localStorage.setItem(key,mode);}catch{}
  resetBudget();sync();
});
document.addEventListener('visibilitychange',resume);
reduce.addEventListener('change',sync);
window.addEventListener('pagehide',()=>{suspended=true;sync();});
window.addEventListener('pageshow',()=>{suspended=false;resume();});
window.WorldFX=Object.freeze({sync,inspect:()=>({
  renderer:renderer?'WebGL':quality&&live.size?'Canvas2D':'DOM',
  quality,objects:live.size,active:!!raf
})});
sync();
})();
