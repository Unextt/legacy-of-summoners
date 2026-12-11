'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const manifest=JSON.parse(fs.readFileSync('design/boss-cards/manifest.json','utf8'));
const G=loadEngine(fs.readFileSync(GAME));
const cards=manifest.atlases.flatMap(a=>a.cards);
assert.equal(manifest.atlases.length,4);
assert.equal(manifest.width,256);assert.equal(manifest.height,384);
for(const [i,a] of manifest.atlases.entries()){
 assert.equal(a.atlas,'BC-0'+(i+1));assert.deepEqual(a.cards.map(c=>c.cell),[1,2,3,4,5,6,7,8]);
}
assert.equal(cards.length,32);assert.equal(new Set(cards.map(c=>c.id)).size,32);
assert.deepEqual(cards.map(c=>c.id).sort(),Object.keys(G.bossCards).sort());
assert.deepEqual(cards.map(c=>c.id).sort(),Object.keys(G.BossCollection.catalog).sort());
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const ready=process.argv.includes('--ready');
const approved=cards.filter(c=>c.status==='approved');
for(const c of cards){
 assert.equal(c.path,'assets/boss-cards/'+c.id+'.webp');assert.equal(c.sourceSprite,'assets/enemy/'+c.id+'.png');
 assert(fs.existsSync(c.sourceSprite),'missing reference '+c.sourceSprite);
 assert(['pending','approved'].includes(c.status));
 if(c.status==='pending'){assert(!fs.existsSync(c.path),'unapproved runtime asset '+c.path);continue;}
 assert(c.sourceAtlas&&/^[a-f0-9]{64}$/.test(c.sha256),'missing approval provenance '+c.id);
 const b=fs.readFileSync(c.path);assert.equal(sha(b),c.sha256,c.id);
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUInt32LE(4)+8,b.length);
 let lossless=0;
 for(let p=12;p+8<=b.length;){const tag=b.toString('ascii',p,p+4),n=b.readUInt32LE(p+4),start=p+8;assert(start+n<=b.length,'truncated chunk');assert(!['VP8 ','ANIM','ANMF'].includes(tag),'lossy/animated card');
 if(tag==='VP8L'){assert(n>=5&&b[start]===0x2f,'invalid VP8L');const bits=b.readUInt32LE(start+1);assert.equal((bits&0x3fff)+1,manifest.width);assert.equal(((bits>>>14)&0x3fff)+1,manifest.height);lossless++;}
 p=start+n+(n%2);}
 assert.equal(lossless,1,c.id);
}
assert.equal(new Set(approved.map(c=>c.sha256)).size,approved.length,'duplicate art');
const dir='assets/boss-cards';if(fs.existsSync(dir)){const actual=fs.readdirSync(dir).filter(n=>n.endsWith('.webp')).sort();assert.deepEqual(actual,approved.map(c=>path.basename(c.path)).sort());}
if(ready){assert.equal(approved.length,32,'all 32 visual approvals required');const sw=fs.readFileSync('sw.js','utf8');const entries=JSON.parse(sw.match(/const ENTRIES = (\[[^\n]+\]);/)[1]);for(const c of cards){const row=entries.find(x=>x.path===c.path);assert(row,'missing offline asset '+c.id);assert.equal(row.sha256,c.sha256);assert.equal(row.bytes,fs.statSync(c.path).size);}}
console.log(JSON.stringify({cards:cards.length,approved:approved.length,ready,registry:'PASS'}));
