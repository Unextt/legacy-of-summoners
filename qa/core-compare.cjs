'use strict';
const {launch}=require('./rebirth/lab.cjs');
const fs=require('node:fs');
const engine=process.argv[2],root='qa-output/rebirth/'+engine;
(async()=>{
 const browser=await launch(engine);
 try{
  const p=await browser.newPage();
  for(const view of ['hunt','inventory','pets','skills','battle']){
   const urls=['before','after'].map(key=>'data:image/png;base64,'+fs.readFileSync(root+'/'+key+'/'+view+'.png').toString('base64'));
   const {pixels,bounds,pair,proof}=await p.evaluate(async urls=>{
    const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
    c.width=786;c.height=852;
    const data=[];
    for(const [i,url] of urls.entries()){
     const im=new Image();im.src=url;await im.decode();
     if(im.width!==393||im.height!==852)throw Error('viewport');
     g.drawImage(im,393*i,0);data.push(new Uint32Array(g.getImageData(i*393,0,393,852).data.buffer));
    }
    const pixels=data[0].reduce((n,x,i)=>n+(x!==data[1][i]),0);
    const bounds=[393,852,0,0];
    for(let i=0;i<data[0].length;i++)if(data[0][i]!==data[1][i]){
     const x=i%393,y=Math.floor(i/393);
     bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);
     bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);
    }
    return {pixels,bounds,pair:c.toDataURL(),proof:c.toDataURL('image/webp',.84)};
   },urls);
   fs.writeFileSync(root+'/'+view+'-pair.png',Buffer.from(pair.split(',')[1],'base64'));
   console.log('PIXELS',view,pixels,'of',393*852,pixels?JSON.stringify(bounds):'');
   if(engine==='chromium'&&['battle','inventory'].includes(view)&&proof.startsWith('data:image/webp')){
    for(const part of proof.split(',')[1].match(/.{1,4096}/g))console.log('PROOF_'+view+' '+part);
   }
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
