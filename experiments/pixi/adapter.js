// Laboratory only. Render portraits over the unmodified atmospheric shader,
// sharing its GL context, clock, viewport and adaptive resolution.
window.PixiPilot=(()=>{
  const css=document.createElement('style');css.textContent='.scene-pilot .echo-battle-pet{background:linear-gradient(transparent 65%,#111b23e8 66%)}';document.head.append(css);
  let instance=null;
  const stats={frames:0,sprites:0,releases:0,errors:[],peakTextures:0};
  function reset(){
    if(!instance)return;
    const {sprites,stage,renderer}=instance;
    for(const {node,sprite} of sprites){
      node.style.removeProperty('opacity');
      sprite.destroy({texture:true,textureSource:true});
    }
    stage.destroy();renderer.destroy(false);stats.releases++;stats.sprites=0;
    instance=null;
  }
  function attach(canvas,gl){
    const renderer=new PIXI.WebGLRenderer(),stage=new PIXI.Container(),sprites=[];
    const row=instance={canvas,renderer,stage,sprites,ready:false};
    renderer.init({context:gl,canvas,clearBeforeRender:false,backgroundAlpha:0,
      autoDensity:false,resolution:1,antialias:false,width:canvas.width,height:canvas.height})
      .then(()=>{row.ready=true}).catch(e=>stats.errors.push(e.message));
    return ()=>{
      if(!row.ready||row!==instance||!canvas.isConnected)return;
      const scene=canvas.closest('.combat');
      if(!scene){for(const x of sprites)x.node.style.removeProperty('opacity');return}
      const nodes=Array.from(scene.querySelectorAll('[data-vfx] img')).filter(x=>x.complete&&x.naturalWidth);
      if(nodes.length!==sprites.length||nodes.some(x=>!sprites.some(s=>s.node===x&&s.url===x.src))){
        for(const x of sprites.splice(0)){
          x.node.style.removeProperty('opacity');x.sprite.destroy({texture:true,textureSource:true});
        }
        for(const node of nodes.slice().sort((a,b)=>Number(!!a.closest('.echo-battle-pet'))-Number(!!b.closest('.echo-battle-pet')))){
          const texture=new PIXI.Texture({source:new PIXI.ImageSource({resource:node})});
          const sprite=new PIXI.Sprite(texture);
          stage.addChild(sprite);sprites.push({node,sprite,url:node.src});
        }
        stats.sprites=sprites.length;stats.peakTextures=Math.max(stats.peakTextures,sprites.length);
      }
      const area=canvas.getBoundingClientRect();
      if(!area.width||!area.height)return;
      const sx=canvas.width/area.width,sy=canvas.height/area.height;
      if(renderer.width!==canvas.width||renderer.height!==canvas.height)renderer.resize(canvas.width,canvas.height);
      for(const {node,sprite} of sprites){
        const r=node.getBoundingClientRect(),fit=Math.min(r.width/node.naturalWidth,r.height/node.naturalHeight);
        const w=node.naturalWidth*fit,h=node.naturalHeight*fit;
        sprite.width=w*sx;sprite.height=h*sy;
        sprite.position.set((r.left-area.left+(r.width-w)/2)*sx,(r.top-area.top+r.height-h)*sy);
      }
      renderer.resetState();renderer.render({container:stage,clear:false});
      for(const {node} of sprites)if(node.style.opacity!=='0')node.style.opacity='0';
      stats.frames++;
    };
  }
  return {attach,reset,stats};
})();
