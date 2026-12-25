const {GAME,loadEngine,get,T}=require('./merge-pwa-fixture.cjs');
const {make,builds,seed}=require('./rebirth/lab.cjs');
const base='b75b21eb2501d7f6207c5243ed2ea47e7506571d',head='HEAD';
// Count actual ordinary attempts on isolated copies, including misses.
const engine=sha=>loadEngine(get(sha,GAME).toString().replace('function autoHit(s,e,rng){','function autoHit(s,e,rng){s.qaHits=(s.qaHits||0)+1;'));
const journal=sha=>new Function(get(sha,'src/save/journal.mjs').toString().replace('export ','')+';return createJournal')();
const A=engine(base),B=engine(head),R12=engine('aba3f1ca7a80095e99dce5e67d9099214d2c0db0'),oldJournal=journal(base),createJournal=journal(head);
const same=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error('mismatch')};
const ok=x=>{if(!x)throw Error('invalid fixture')};
// This general save test uses out-of-rift fixtures. The versioned Rift save
// fields are explicitly asserted before comparison to the historical decoder.
// The old V9 decoder predates the V0.36.23 fractional gold field. For
// never-farmed profiles the remainder must be zero in the new decoder.
const withoutGoldCarry=current=>{
 const copy=JSON.parse(JSON.stringify(current));
 same(copy.farmGoldCarry,0);delete copy.farmGoldCarry;
 return copy;
};
const outsideRiftLegacyShape=current=>{
 const copy=JSON.parse(JSON.stringify(current));
 const {completed,starterClaimed,refillPending,queuePaused,queueTiers,legendMarks,legendActs,...rift}=copy.rifts;
 same(completed,0);same(starterClaimed,false);same(refillPending,false);same(queuePaused,false);same(queueTiers,{});same(legendMarks,0);same(legendActs,[]);
 copy.rifts=rift;return withoutGoldCarry(copy);
};
let levels=0;
for(let lv=1;lv<=150;lv++){
 const s=A.fresh('QA',Object.keys(A.races)[lv%3]);s.lv=lv;
 const x=JSON.stringify(s),a=A.load(x),b=B.load(x);
 ok(a&&b);same(a,outsideRiftLegacyShape(b));same(A.stats(a),B.stats(b));same(A.maxHp(a),B.maxHp(b));same(A.maxMp(a),B.maxMp(b));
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
const newer=B.load(saved);ok(newer&&A.load(saved));same(A.load(saved),outsideRiftLegacyShape(newer));
for(const k of ['echo','aura','companions','legendTalents','pets','items','owned','bossCards'])same(rich[k],newer[k]);
same(A.load(JSON.stringify(newer)),withoutGoldCarry(newer));
same(B.load(JSON.stringify(newer)),newer);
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
// Keep the exact pre-balance speed regression; R1.3 intentionally changes combat HP/damage.
const historical=play(R12);same(historical,play(A));same(historical[1].qaHits,29);
const run=play(B);same(run,play(B));
ok(run[0].length>0&&run[0].length<=32);
ok(Number.isInteger(run[1].qaHits)&&run[1].qaHits>0&&run[1].qaHits<=32);
const oldBoss=R12.enemies.find(e=>e.id==='eternalking'),newBoss=B.enemies.find(e=>e.id==='eternalking');
same(newBoss.hp,Math.ceil(oldBoss.hp*3.5));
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
const expectedClock=clock(A),actualClock=clock(R12),expectedState=expectedClock[1];
const other=expectedState.echo.second;
same(other,'wolf');same(expectedState.pets[other].lv,1);same(expectedState.pets[other].jp,1);
expectedState.pets[other].lv=60;expectedState.pets[other].jp=60;
same(expectedState.sapphire,1);same(expectedState.aimstone,0);
expectedState.sapphire=0;expectedState.aimstone=1;
same(expectedState.rewardMeta.history[5].items[0].id,'sapphire');
expectedState.rewardMeta.history[5].items[0].id='aimstone';
for(const i of [2,5,18,21]){same(expectedState.log[i],'Критический удар: 1');expectedState.log[i]='Критический удар: 5';}
same(expectedClock,actualClock);
// Run the current engine independently: the new late-game damage floor may
// change victories, loot and RNG consumption, but never clock idempotence.
const currentClock=clock(B);same(currentClock,clock(B));
ok(B.load(JSON.stringify(currentClock[1])));
same(currentClock[1].lv,150);
ok(currentClock[1].gold>=0&&currentClock[1].hp>=0);
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
const j=createJournal(B,'test',()=>storage),prev=oldJournal(A,'test',()=>storage);
let last=null;
for(let n=0;n<100;n++){
 const raw=JSON.stringify({...newer,gold:newer.gold+n});
 ok(j.write(last,raw)&&j.backupOk);last=raw;
}
same(prev.read(last),withoutGoldCarry(j.read(last)));
same(j.candidate(),last);
for(const k of ['gold','items','pets','skill','owned','jp','questState']){
 const invalid={...newer};delete invalid[k];same(j.read(JSON.stringify(invalid)),null);
}
same(j.read('{'),null);
console.log(JSON.stringify({levels,fastTicks:run[0].length,hits:run[1].qaHits,interval:.25,writes:100,malformed:8}));
