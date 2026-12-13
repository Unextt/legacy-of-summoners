'use strict';
// Re-export from committed sprites and landscapes only. Run at repository root with sharp.
const sharp=require('sharp'),fs=require('node:fs'),A=require('../r10e-assets.js');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs'),G=loadEngine(fs.readFileSync(GAME));
async function build(){
 fs.mkdirSync('qa-output/v024/rebuilt-cards',{recursive:true});
 for(const [id,m] of Object.entries(G.petMeta)){
  if(!m.source)continue;
  const e=G.enemies.find(e=>e.id===m.source);
  const rank=['','Обычный','Необычный','Редкий','Исключительный','Легендарный'].indexOf(m.tier);
  const bg=await sharp(A.region(e.zone)).resize(236,362).blur(2).modulate({brightness:.47,saturation:.78}).png().toBuffer();
  const sprite=await sharp(A.enemy(e)).trim({threshold:8}).resize(216,286,{fit:'inside'}).modulate({brightness:1.13}).png().toBuffer();
  const shadow=await sharp(sprite).linear([0,0,0,1],[0,0,0,0]).blur(6).png().toBuffer();
  await sharp({create:{width:256,height:384,channels:4,background:'#00000000'}})
   .composite([{input:bg},{input:shadow},{input:sprite},{input:'assets/collection-frames/pet-'+rank+'.webp'}])
   .webp({quality:85,alphaQuality:96}).toFile('qa-output/v024/rebuilt-cards/'+id+'_v24.webp');
 }
}
build().catch(e=>{console.error(e);process.exitCode=1});
