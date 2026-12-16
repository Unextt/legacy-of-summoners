const {GAME,loadEngine,get,T}=require('./merge-pwa-fixture.cjs');
const {make,builds,seed}=require('./rebirth/lab.cjs');
const base='b75b21eb2501d7f6207c5243ed2ea47e7506571d',head='HEAD';
// Count actual ordinary attempts on isolated copies, including misses.
const engine=sha=>loadEngine(get(sha,GAME).toString().replace('function autoHit(s,e,rng){','function autoHit(s,e,rng){s.qaHits=(s.qaHits||0)+1;'));
const journal=sha=>new Function(get(sha,'src/save/journal.mjs').toString().replace('export ','')+';return createJournal')();
const A=engine(base),B=engine(head),oldJournal=journal(base),createJournal=journal(head);
const same=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error('mismatch')};
const ok=x=>{if(!x)throw Error('invalid fixture')};
let levels=0;
for(let lv=1;lv<=150;lv++){
 const s=A.fresh('QA',Object.keys(A.races)[lv%3]);s.lv=lv;
 const x=JSON.stringify(s),a=A.load(x),b=B.load(x);
 ok(a&&b);same(a,b);same(A.stats(a),B.stats(b));same(A.maxHp(a),B.maxHp(b));same(A.maxMp(a),B.maxMp(b));
 same(A.need(a),B.need(b));same(A.stats(a).interval,B.battleInterval(b));levels++;
}
const rich=make(A,150,builds[10],2,10);
ok(A.Echo.setSecond(rich,A.grantPet(rich,'wolf')));
ok(A.Talent.train(rich,'tal_beast_1'));
rich.aura.owned=['fire','arena10'];rich.aura.worn='fire';rich.aura.arenaWorn='arena10';
for(const slot of ['relic','wing']){
 ok(A.Echo.put(rich,A.Echo.createItem(rich,slot,4,seed(51)),'chest'));
 ok(A.Echo.equip(rich,Object.keys(rich.echo.items).at(-1)));
}
const model=A.FateCatalog.find(x=>x.owner==='hero'&&x.slot==='ring');
ok(A.equip(rich,A.grantGear(rich,model.id,seed(53),true,model.source)));
rich.companions=A.Companions.blank();
for(const slot of Object.keys(A.Companions.slots)){
 const id=Object.keys(A.Companions.models).find(id=>A.Companions.models[id].slot===slot);
 rich.companions.bag[id]=1;ok(A.Companions.change(rich,rich.activePet,slot,id));
}
A.checkpoint(rich,T);const saved=JSON.stringify(rich);
const newer=B.load(saved);ok(newer&&A.load(saved));same(A.load(saved),newer);
for(const k of ['echo','aura','companions','legendTalents','pets','items','owned','bossCards'])same(rich[k],newer[k]);
same(A.load(JSON.stringify(newer)),newer);
const fast=make(A,150,builds[6],2,6);
for(const id of A.equipped(fast))if(['weapon','ring','feet'].includes(A.gearFor(id).slot)){
 fast.items[id].mastery={attackSpeed:5};fast.items[id].rarity=5;
}
for(const [id,v] of Object.entries(A.growthCatalog))if(v.stat==='attackSpeed')while(A.growthTrain(fast,id)){}
const play=G=>{
 const s=G.load(JSON.stringify(fast)),rng=seed(66),trace=[];
 ok(G.start(s,'eternalking'));s.fight.burstLeft=8;
 same(G.stats(s).interval,.25);
 for(let i=0;i<32&&s.fight;i++){
  G.tick(s,rng,.25);trace.push([s.hp,s.mp,s.fight?.hp,s.fight?.heroNext]);
 }
 return [trace,s,rng()];
};
const run=play(B);same(run,play(A));
same(run[1].qaHits,29);
const clock=G=>{
 const s=G.load(saved),rng=seed(15);ok(G.startOfflineHunt(s,'eternalknight').ok);
 G.checkpoint(s,T);const original=JSON.stringify(s);
 same(G.settleOffline(s,T-1000,rng),null);same(JSON.stringify(s),original);
 const r=G.settleOffline(s,T+65000,rng);
 ok(r&&r.elapsed===65);same(G.settleOffline(s,T+65000,rng),null);
 return [r,s,rng()];
};
// The playtest correction deliberately changes the second pet's growth and the
// family selected by the existing stone RNG roll. Preserve every other field,
// result, and final RNG state in this exact 65-second historical fixture.
const expectedClock=clock(A),actualClock=clock(B),expectedState=expectedClock[1];
const other=expectedState.echo.second;
same(other,'wolf');same(expectedState.pets[other].lv,1);same(expectedState.pets[other].jp,1);
expectedState.pets[other].lv=60;expectedState.pets[other].jp=60;
same(expectedState.sapphire,1);same(expectedState.aimstone,0);
expectedState.sapphire=0;expectedState.aimstone=1;
same(expectedState.rewardMeta.history[5].items[0].id,'sapphire');
expectedState.rewardMeta.history[5].items[0].id='aimstone';
for(const i of [2,5,18,21]){same(expectedState.log[i],'Критический удар: 1');expectedState.log[i]='Критический удар: 5';}
same(expectedClock,actualClock);
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
const j=createJournal(B,'test',()=>storage),prev=oldJournal(A,'test',()=>storage);
let last=null;
for(let n=0;n<100;n++){
 const raw=JSON.stringify({...newer,gold:newer.gold+n});
 ok(j.write(last,raw)&&j.backupOk);last=raw;
}
same(prev.read(last),j.read(last));
same(j.candidate(),last);
for(const k of ['gold','items','pets','skill','owned','jp','questState']){
 const invalid={...newer};delete invalid[k];same(j.read(JSON.stringify(invalid)),null);
}
same(j.read('{'),null);
console.log(JSON.stringify({levels,fastTicks:run[0].length,hits:run[1].qaHits,interval:.25,writes:100,malformed:8}));
