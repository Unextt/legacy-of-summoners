'use strict';
const assert=require('node:assert/strict');
const {G,builds,make,stone,seed}=require('./v018-rifts-balance.cjs');
const R=G.Rifts;
const base=make(G,150,builds[5],2,5);base.rifts.highest=6;
const raw=JSON.stringify(base);
const encode=s=>JSON.stringify(s);
const types=['forest','ice','swamp','sky','chaos','eternity'];
const samples=[];
for(let rarity=0;rarity<6;rarity++){
  const count={rarity,runs:90,gear:[0,0,0,0,0,0],echo:[0,0,0,0,0,0],boss:0,pet:0,stones:0,exclusive:{}};
  for(let j=0;j<count.runs;j++){
    const s=G.load(raw),x=stone(G,s,7,rarity,450263+11981*j+2761*rarity,types[j%types.length]);
    assert(R.enter(s,x.id));
    s.run.room=R.rooms(s.run).length-1;
    assert.equal(R.current(s).kind,'boss');
    assert(R.begin(s));
    s.fight.hp=1;s.fight.heroNext=0;
    for(let i=0;s.fight&&i<24;i++)G.tick(s,seed(i+1),.25);
    assert.equal(s.rifts.last?.status,'Победа');
    const reward=s.rifts.last.loot;
    if(reward.gear){
      const got=s.items[s.owned.at(-1)];
      assert.equal(G.gearModel(s.owned.at(-1)),reward.gear);
      count.gear[got.rarity]++;
      if(reward.gear==='rift_watch_belt')count.exclusive[reward.gear]=(count.exclusive[reward.gear]||0)+1;
    }
    if(reward.echo){
      count.echo[G.Echo.catalog[reward.echo].tier]++;
      if(reward.echo.startsWith('rift'))count.exclusive[reward.echo]=(count.exclusive[reward.echo]||0)+1;
    }
    if(reward.boss)count.boss++;
    if(reward.pet)count.pet++;
    if(reward.stone)count.stones++;
    const b=G.load(encode(s));
    assert(b&&b.rifts.wins===1&&!R.enter(b,x.id));
    const before=b.gold;
    assert(!R.begin(b));
    assert.equal(b.gold,before);
  }
  samples.push(count);
}
const total=x=>x.reduce((a,b)=>a+b,0);
assert(total(samples[5].gear)>total(samples[0].gear));
assert(total(samples[5].echo)>total(samples[0].echo));
assert(Object.hasOwn(samples[5].exclusive,'rift_watch_belt'));
assert(Object.hasOwn(samples[5].exclusive,'riftHourglass'));
console.log(JSON.stringify({samples}));
