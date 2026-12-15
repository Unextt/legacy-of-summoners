import { Game } from '../src/core/game.mjs';
function testComp(G){
 const C=G.Companions,check=(v,k)=>{if(!v)throw Error(k)},levels={
 elite:G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv>=5).map(e=>e.lv),
 boss:G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.lv),
 dungeon:Object.values(G.dungeons).map(d=>G.enemies.find(e=>e.id===d.rooms.at(-1)).lv),rift:G.Rifts.levels};
 let count=0;
 for(const [k,a] of Object.entries(C.models)){
  const s=G.fresh('Спутники');s.lv=150;s.spec='beast';s.path='summoner';s.jlv=50;
  const one=G.grantPet(s,'wolf'),two=G.grantPet(s,'fairy');
  check(G.assignPet(s,one,'active')&&G.Echo.setSecond(s,two),k);
  const lv=levels[a.source].find(l=>l>=a.level&&l-a.level<=24);
  let picked=false;
  for(let i=1;i<=20000&&!picked;i++)picked=C.grant(s,a.source,lv,'test',i,lv)?.id===k;
  check(picked,k+' unavailable');
  check(C.change(s,one,a.slot,k)&&!C.change(s,two,a.slot,k),k+' double use');
  const copy=G.load(JSON.stringify(s));check(copy&&C.change(copy,one,a.slot,'off')&&C.change(copy,two,a.slot,k),k+' swap');
  check(C.bonus(copy,two,{[a.effect]:true})===Math.min(a.pct,12),k+' effect');
  copy.companions.worn[one]={[a.slot]:k};check(!G.load(JSON.stringify(copy)),k+' duplicated save');
  check(G.start(s,'rat')&&!C.change(s,one,a.slot,'off'),k+' busy');
  count++;
 }
 const h=G.fresh('Спутник');h.lv=150;h.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 const e=G.enemies.find(e=>e.id==='eternalking');let seq=1;
 while(seq<20000&&!C.grant(h,'boss',e.lv,e.id,seq,150))seq++;
 check(seq<20000,'boss candidate');delete h.companions;h.kills=seq-1;h.hp=G.maxHp(h);
 check(G.start(h,e.id),'boss start');h.fight.hp=1;h.fight.heroNext=0;G.tick(h,()=>.5,1);
 check(h.companions&&G.rewardReport(h).last.items.some(x=>x.type==='companion')&&G.load(JSON.stringify(h)),'boss grant');
 check(count===36,'count');return count;
}
console.log('COMP',testComp(Game));
