'use strict';
// Node 24, from repo root: node qa/yandex-cloud-stress.cjs
// Synthetic profiles only; currently not connected to the SDK.
const fs=require('node:fs'),assert=require('node:assert/strict'),z=require('node:zlib'),crypto=require('node:crypto');
const {loadEngine,GAME,T}=require('./merge-pwa-fixture.cjs');
const {join}=require('node:path');
const runtime=fs.readFileSync(GAME),G=loadEngine(runtime);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const plain=x=>JSON.parse(JSON.stringify(x));
const pick=(xs,rng)=>xs[Math.floor(rng()*xs.length)];
const random=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const softLimit=180000,hardLimit=200000;
const opened=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
function hero(){
 const s=G.fresh('Искательница Туманов','dawn');
 Object.assign(s,{lv:150,jlv:50,path:'summoner',spec:'spirit',gold:63000000,jp:1200000,bosses:opened.slice(),armorCubes:100000,cubes:100000});
 for(const k of Object.keys(G.skills))if(G.canLearn(s,k)){
  s.skill[k]=1;
  s.skillCards[k]=[185,72,51,28,12];
  s.skillEquipped[k]=5;
 }
 return s;
}
function itemGear(s,rng){
 const pools=Object.fromEntries(Object.keys(G.slots).map(slot=>[slot,Object.keys(G.gear).filter(k=>
  !G.gear[k].dropOnly&&!G.gear[k].fate&&G.gear[k].lv>=100&&G.gear[k].slot===slot)]));
 const stones=Object.keys(G.stoneTypes).filter(k=>G.stoneTypes[k].minLv>=50);
 for(const k of stones)s[k]=1000;
 const source={lv:150,boss:true,kind:'boss',relevant:true};
 // In a stock-heavy mature profile, every counted piece is made through the
 // ordinary item generator; use an in-range rarity roll to oversample the high tail.
 while(s.owned.length<G.ITEM_LIMIT){
  const n=s.owned.length,slot=Object.keys(pools)[n%6],model=pick(pools[slot],rng);
  const forced=(400+.995+rng()*.004)/997;
  const k=G.grantGear(s,model,()=>forced,true,source);
  assert(k&&s.items[k].lines?.length===5,model);
  const a=s.items[k];a.favorite=true;
  a.plus=20;a.grade=10;
  for(let i=0;i<G.socketCount(k);i++)assert(G.socket(s,k,pick(stones.filter(st=>G.stoneTypes[st].minRank<=G.gear[model].rank),rng)));
  if(G.awPools[slot]){
   assert(G.awTransact(s,k,'unlock',[],rng));
   if(n%2)assert(G.awTransact(s,k,'reroll',[0,1],rng));
  }
  if(!a.awaken?.pending)assert(G.Loot32.offer(s,k,'all',0,[0,1]));
 }
 for(const slot of Object.keys(pools)){
  const id=s.owned.findLast(k=>G.gearFor(k).slot===slot);assert(G.equip(s,id),slot);
 }
}
function companions(s,rng){
 const models=Object.keys(G.Companions.models),species=Object.keys(G.pets);
 s.companions={bag:Object.fromEntries(models.map(k=>[k,G.PET_LIMIT+Math.floor(rng()*100)])),worn:{}};
 const ids=[];
 for(let i=0;i<G.PET_LIMIT;i++){
  const id=G.grantPet(s,species[i%species.length]);assert(id);ids.push(id);
  Object.assign(s.pets[id],{stage:3,lv:150,jp:124910+i,over:25,plus:5,training:{power:11,skill:11,unity:11},gear:{weapon:5,armor:5},favorite:true});
  // Genome/effects are rolled or unlocked by the actual game helper, not copied from another pet.
  G.Echo.changeQuality(s,id,3);
  for(const slot of Object.keys(G.Companions.slots)){
   const k=pick(models.filter(k=>G.Companions.models[k].slot===slot),rng);
   assert(G.Companions.change(s,id,slot,k),slot);
  }
  s.cards[s.pets[id].species]=210;
  s.echo.cards[s.pets[id].species]=[70,50,30];
 }
 assert(G.assignPet(s,ids[0],'active'));assert(G.assignPet(s,ids[1],'farm'));
 for(const id of ids.slice(2,7))if(!G.assignPet(s,id,'belt'))break;
 assert(G.Echo.setSecond(s,ids.at(-1)));
}
function echoes(s,rng){
 const E=G.Echo;
 for(const stored of [true,false]){
  for(let i=0;E.count(s.echo,stored)<E.limit&&i<20000;i++){
   const k=i%13===0?'wing':'relic',tier=i%7===0?4:5,source=k==='wing'?'chest':'hunt',seq=s.echo.seq;
   assert(E.put(s,E.createItem(s,k,tier,rng),source));
   if(stored&&seq<s.echo.seq)assert(E.store(s,'x'+seq));
  }
  assert.equal(E.count(s.echo,stored),E.limit);
 }
 for(const slot of E.slots)assert(E.equip(s,Object.keys(s.echo.items).find(k=>!s.echo.items[k].stored&&E.catalog[s.echo.items[k].model].slot===slot)));
}
function stones(s){
 const R=G.Rifts;s.rifts.highest=7;
 for(const stored of [true,false])for(let i=0;i<R.capacity;i++){
  const x=R.offer(s,'hunt',150,true);assert(x);
  if(stored)assert(R.move(s,x.id,true));
 }
 const ready=s.rifts.stones.filter(x=>!x.stored).slice(-3);
 for(const x of ready)assert(R.toggleQueue(s,x.id));
}
function realHistory(){
 const s=hero();
 for(let i=0;i<60;i++){
  const id=opened[opened.length-1-i%5];
  s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  assert(G.start(s,id));
  Object.assign(s.fight,{hp:1,heroNext:.25,enemyNext:250,bossNext:250});
  G.tick(s,()=>.05,.25);assert(!s.fight);
 }
 assert.equal(s.rewardMeta.history.length,50);
 return plain(s.rewardMeta);
}
function conversation(s,rng){
 const words='призыватель туман рассвет экипировка готовиться подземелье спутник кристаллы распутье пробуждение укрепление застигнут неожиданно игрок ресурсы испытание остальные арсенал торговец сокровища портал неужели получилось меткость пассивка талант живучесть драгоценность наперекор удивление'.split(' ');
 const C=G.WorldChat;
 for(let d=0;d<120;d++)assert(G.checkpoint(s,T+d*6*3600000));
 let now=T+120*6*3600000;
 for(let i=0;i<160;i++,now+=C.COOLDOWN){
  let msg='В Глубоком склепе: ';
  while(msg.length<126)msg+=pick(words,rng)+' ';
  msg=msg.trim()+' 🐺✨';
  const chat=C.send(s.worldChat,s.livingWorld,now,msg,s);
  if(chat)s.worldChat=chat;
 }
 assert.equal(s.worldChat.rows.length,C.LIMIT);
 assert(s.worldChat.rows.some(r=>r[1]===-1&&/🐺/.test(r[2])));
 return now;
}
function beginCrypt(s){
 s.petMode='manual';
 assert(G.Roots.select(s,'slot','armor','crypt')&&G.enterDungeon(s,'crypt')&&G.nextRoom(s));
 Object.assign(s.fight,{hp:1,heroNext:.25,petNext:250,petCd:250,enemyNext:250});
 G.tick(s,()=>.05,.25);assert(!s.fight&&s.run.room===1);assert(G.nextRoom(s));
 Object.assign(s.fight,{hp:Math.floor(s.fight.maxHp*.55),heroNext:250,petNext:250,petCd:250,enemyNext:250});
 G.tick(s,()=>.05,.25);assert.equal(s.fight.dungeonRecovery.phase,'casting');
}
function denseHistory(s,rng){
 // Loader-authorized schema stress beyond a normal playthrough; distinct typed
 // catalog records, not arbitrary fields or invented loot. One record per item.
 const pool=[
   ...Object.keys(G.Echo.catalog).map(id=>({type:'echoItem',id})),
   ...Object.keys(G.gear).filter(k=>G.gear[k].lv>=100).map(id=>({type:'gear',id,rarity:5})),
   ...Object.keys(G.Companions.models).map(id=>({type:'companion',id})),
   ...Object.keys(G.materials).map(id=>({type:'resource',id}))
 ];
 s.rewardMeta.history=Array.from({length:50},(_,i)=>{
  const candidates=pool.slice(),items=[];
  // Oversamples densely packed merged Rift reward history. No assertion that
  // a real single Rift creates 32 such items.
  for(let j=0;j<32;j++){
   const at=Math.floor(rng()*candidates.length);
   const item=candidates.splice(at,1)[0];items.push({...item,count:item.type==='resource'?1+Math.floor(rng()*500):1,status:'kept'});
  }
  const themes=Object.keys(G.Rifts.themes);
  return {enemy:pick(opened,rng),mode:i%3===0?'offline':'manual',items,rift:{theme:pick(themes,rng),tier:7},
   values:Object.fromEntries(Object.keys(s.rewardMeta.values).map(k=>[k,rng()<.45?Math.floor(rng()*10000):0]))};
 });
}
async function main(){
 const {createJournal}=await import('../src/save/journal.mjs');
 const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v)};
 const rows=[];
 const outDir=process.argv[2]; // Existing directory; exact synthetic snapshots are optional and never overwritten.
 function sample(label,s,settings,fixture){
  const raw=JSON.stringify(s),bytes=Buffer.from(raw),digest=sha(bytes),gz=z.gzipSync(bytes,{level:6});
  const envelope={profile:{v:1,codec:'gzip+base64',sha256:digest,data:gz.toString('base64')},
   metadata:{revision:32768,clientId:'synthetic-different-device',savedAt:s.offlineStamp??T,settings}};
  const wire=Buffer.from(JSON.stringify(envelope)),parsed=JSON.parse(wire),decoded=z.gunzipSync(Buffer.from(parsed.profile.data,'base64'));
  assert(wire.length<=hardLimit,'transport ceiling including metadata');
  assert(wire.length<=softLimit,'reserve 10% for schema/metadata growth');
  assert(decoded.equals(bytes)&&sha(decoded)===parsed.profile.sha256,'byte and checksum roundtrip');
  assert.deepEqual(parsed.metadata.settings,plain(settings));
  const prev=storage.getItem(label),journal=createJournal(G,label,()=>storage),loaded=journal.read(decoded.toString('utf8'));
  assert(loaded&&journal.write(prev,raw)&&journal.backupOk&&journal.candidate()===raw,'real game journal');
  const persisted=journal.read(storage.getItem(label));
  for(const k of ['name','lv','owned','items','pets','companions','echo','worldChat','rewardMeta','rifts','run','fight','rootsPrize','cryptPlan','combatAuto','farm'])
   assert.deepEqual(plain(persisted[k]??null),plain(s[k]??null),label+': preserved '+k);
  if(outDir)fs.writeFileSync(join(outDir,fixture+'.json'),bytes,{flag:'wx',mode:0o600});
  rows.push({label,rawBytes:bytes.length,gzipBytes:gz.length,wireBytes:wire.length,headroom:hardLimit-wire.length,
   inventory:s.owned.length,gearLines:s.owned.reduce((n,k)=>n+(s.items[k].lines?.length||0),0),reforgePending:s.owned.filter(k=>s.items[k].proposal).length,awakenPending:s.owned.filter(k=>s.items[k].awaken?.pending).length,
   pets:Object.keys(s.pets).length,echoBag:G.Echo.count(s.echo,false),echoStore:G.Echo.count(s.echo,true),riftStones:s.rifts.stones.length,
   chatRows:s.worldChat.rows.length,chatTextBytes:s.worldChat.rows.reduce((n,row)=>n+Buffer.byteLength(row[2]),0),npcMemory:s.worldChat.memory.length,heroContacts:s.worldChat.heroMemory.length,
   history:s.rewardMeta.history.length,historyItems:s.rewardMeta.history.reduce((n,h)=>n+h.items.length,0),run:s.run?.id??s.run?.kind??null,
   roundtrip:{exactBytes:true,sha256:true,journalBackup:true,protectedFields:true},
   largestSections:Object.entries(s).map(([k,v])=>[k,Buffer.byteLength(JSON.stringify(v))]).sort((a,b)=>b[1]-a[1]).slice(0,7)});
 }
 const defaultSettings={language:'ru',theme:'legacy',sound:false,soundVolume:1,vfx:true,collectionFx:true,favoriteRegions:[]};
 const fresh=G.fresh('Тест Гость','dawn',{starterWolf:true});
 assert(G.checkpoint(fresh,T));sample('new hero',fresh,defaultSettings,'new');
 const s=hero(),rng=random(971213);s.rewardMeta=realHistory();itemGear(s,rng);companions(s,rng);echoes(s,rng);stones(s);
 const now=conversation(s,rng);
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);beginCrypt(s);
 assert(G.checkpoint(s,now));
 const richSettings={...defaultSettings,theme:'phoenix',sound:true,soundVolume:.75,vfx:false,collectionFx:false,
  favoriteRegions:G.zones.map((_,i)=>i)};
 sample('stock-heavy earned-shaped / active Crypt',s,richSettings,'mature');
 const dense=plain(s);
 denseHistory(dense,rng);
 // Deliberately fill the loader's 160-Unicode-code-point chat cap with
 // diverse 4-byte characters to stress UTF-8 before transport; not player UX.
 for(const row of dense.worldChat.rows)row[2]=Array.from({length:G.WorldChat.MAX_TEXT},()=>
  String.fromCodePoint(0x1f300+Math.floor(rng()*0x200))).join('');
 sample('dense schema stress / full-width UTF-8 & history',dense,richSettings,'dense');
 console.log(JSON.stringify({runtimeSha256:sha(runtime),profileBudget:hardLimit,localGuard:softLimit,
  scope:'finite synthetic sample; dense fields validated but not proven attainable in a playthrough; no SDK/cloud traffic',rows},null,2));
}
main().catch(e=>{console.error(e);process.exitCode=1;});
