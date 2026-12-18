'use strict';
// Run from repository root. Read-only synthetic profile/transport budget probe.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),
 z=require('node:zlib'),crypto=require('node:crypto');
const {loadEngine,GAME,T}=require(path.resolve('qa/merge-pwa-fixture.cjs'));
const G=loadEngine(fs.readFileSync(GAME)), limitBytes=200000;
let seed=12345678;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const rows=[];
function sample(label,s){
 const raw=JSON.stringify(s),bytes=Buffer.from(raw),checksum=crypto.createHash('sha256').update(bytes).digest('hex');
 assert(G.load(raw),'game must accept fixture '+label);
 const packet={profile:{v:1,codec:'gzip+base64',sha256:checksum,data:z.gzipSync(bytes,{level:6}).toString('base64')}};
 const wireBytes=Buffer.byteLength(JSON.stringify(packet)),restored=z.gunzipSync(Buffer.from(packet.profile.data,'base64'));
 assert(restored.equals(bytes));assert.equal(crypto.createHash('sha256').update(restored).digest('hex'),checksum);
 assert(G.load(restored.toString('utf8')));assert(wireBytes<limitBytes,label+' exceeds conservative 200,000-byte test budget');
 rows.push({label,rawBytes:bytes.length,wireBytes,items:s.owned.length,pets:Object.keys(s.pets).length,echo:Object.keys(s.echo.items).length,chatRows:s.worldChat.rows.length});
}
const s=G.fresh('Тест Гость','dawn',{starterWolf:true});
assert(G.checkpoint(s,T));sample('new hero',s);
s.lv=150;s.jlv=50;s.path='summoner';s.spec='dragonmaster';s.gold=300000;s.jp=100000;
s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
Object.keys(G.skills).filter(k=>G.canLearn(s,k)).forEach(k=>{s.skill[k]=1});
s.hp=G.maxHp(s);s.mp=G.maxMp(s);
const g=Object.keys(G.gear).filter(k=>k!=='twig'&&!G.gear[k].fate);
while(s.owned.length<G.ITEM_LIMIT)assert(G.grantGear(s,g[Math.floor(rnd()*g.length)],rnd,true,{lv:150,boss:true,kind:'boss'}));
const species=Object.keys(G.pets);while(Object.keys(s.pets).length<G.PET_LIMIT){const i=Object.keys(s.pets).length,id=G.grantPet(s,species[i%species.length]);assert(id);}
assert(G.assignPet(s,'wolf','active'));
for(let i=0;i<2000&&Object.keys(s.echo.items).length<G.Echo.limit;i++)G.Echo.put(s,G.Echo.createItem(s,i%2?'relic':'wing',i%6,rnd),'hunt');
assert.equal(Object.keys(s.echo.items).length,G.Echo.limit);
for(let d=1;d<=90;d++)assert(G.checkpoint(s,T+d*8*3600000));
sample('level 150 / full bags / 30 synthetic days',s);
console.log(JSON.stringify({profileBudget:limitBytes,scope:'local synthetic only; no real user, SDK or cloud call; not a worst-case bound',rows},null,2));
