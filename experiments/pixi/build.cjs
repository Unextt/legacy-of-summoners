// Isolated PWA, separate origin. The production manifest never references this directory.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const out='qa-output/pixi',html='summoners-v010c-demo.html';
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
function pilot(name,data){
 if(name===html||name==='index.html')return data.toString().replace('<script src="world-fx.js"', '<script defer src="pixi.min.js"></script><script defer src="pilot.js"></script><script src="world-fx.js"');
 if(name!=='world-fx.js')return data;
 const source=data.toString().replace("canvas.getContext('webgl',","canvas.getContext('webgl2',")
 .replace('stencil:false','stencil:true')
 .replace('gl.deleteBuffer(buffer);','window.PixiPilot.reset();gl.deleteBuffer(buffer);')
 .replace('return {canvas,dispose,',`
    const actors=window.PixiPilot.attach(canvas,gl);
    function bindScene(){
      gl.bindVertexArray(null);gl.useProgram(program);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.SCISSOR_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
      for(const j of [1,0]){gl.activeTexture(gl.TEXTURE0+j);gl.bindTexture(T,textures[1-j])}
    }
    return {canvas,dispose,`)
 .replace('load(img,profile){','load(img,profile){bindScene();')
 .replace('gl.viewport(0,0,canvas.width,canvas.height);','bindScene();gl.viewport(0,0,canvas.width,canvas.height);')
 .replace('gl.drawArrays(gl.TRIANGLES,0,3);','gl.drawArrays(gl.TRIANGLES,0,3);actors();');
 assert(source.includes('actors();'));return source;
}
function build(){
 fs.rmSync(out,{force:true,recursive:true});fs.cpSync('dist',out,{recursive:true});
 for(const name of ['world-fx.js',html,'index.html'])fs.writeFileSync(out+'/'+name,pilot(name,fs.readFileSync(name)));
 fs.copyFileSync('node_modules/pixi.js/dist/pixi.min.js',out+'/pixi.min.js');
 fs.copyFileSync('node_modules/pixi.js/LICENSE',out+'/pixi-LICENSE.txt');
 fs.copyFileSync('experiments/pixi/adapter.js',out+'/pilot.js');
 let sw=fs.readFileSync('sw.js','utf8'),list=JSON.parse(sw.match(/const ENTRIES = (.*);/)[1]);
 const entries=JSON.stringify([...list.map(e=>e.path),'pixi-LICENSE.txt','pixi.min.js','pilot.js'].sort().map(path=>{
  const data=fs.readFileSync(out+'/'+path);return {path,bytes:data.length,sha256:digest(data)};
 }));
 sw=sw.replace(/const ENTRIES = .*;/,'const ENTRIES = '+entries+';').replace(/VERSION\+'-[\da-f]{16}'/,"VERSION+'-"+digest(entries).slice(0,16)+"'");
 fs.writeFileSync(out+'/sw.js',sw);
}
if(require.main===module)build();
module.exports={build,out};
