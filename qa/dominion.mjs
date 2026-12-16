import {Game} from '../src/core/game.mjs';
const run=G=>{
let s=G.fresh('QA'),D=G.Dominion,n=0;
function check(v){if(!v)throw Error('check '+n);n++}
check(!D.enter(s,'land',0,1));s.lv=150;s.clears.eternalTrial=1;
function fight(m,i,t){
check(D.enter(s,m,i,t));check(!D.enter(s,m,i,t));s.fight.hp=1;s.fight.enemyNext=50;G.tick(s,()=>.5,4);check(!s.fight);s=G.load(JSON.stringify(s));check(s)
}
for(let t=1;t<=5;t++){for(let i=0;i<14;i++)fight('land',i,t);for(let i=0;i<6;i++)fight('lord',i,t)}
for(let i=1;i<=100;i++)fight('deep',i,1);
check(s.dominion.floor===100);check(s.aura.owned.includes('fracture'));
s.items.twig.rarity=4;check(D.awaken(s,'twig','strike'));check(!D.awaken(s,'twig','strike'));check(D.power(s,'strike')===1);
return [n,s.dominion,s.aura.owned]
};
console.log(run(Game));

import {createJournal} from '../src/save/journal.mjs';
const J=createJournal(Game,'qa',()=>null),D=Game.Dominion;
const a=Game.fresh('QA resume');a.lv=150;a.clears.eternalTrial=1;
function ok(v,msg){if(!v)throw Error(msg)}
ok(!D.enter(a,'elite',0,1),'elite must be gated');
ok(D.enter(a,'land',0,1),'land entry');
const resumed=J.read(JSON.stringify(a));ok(resumed?.fight?.dom?.name===a.fight.dom.name,'resume fight');
const corrupt=JSON.parse(JSON.stringify(a));corrupt.fight.dom.atk=1;
ok(!J.read(JSON.stringify(corrupt)),'reject malformed encounter');
const badAuto=JSON.parse(JSON.stringify(a));badAuto.auto=true;
ok(!J.read(JSON.stringify(badAuto)),'reject auto-repeat on endgame');
const finish=(s,rng)=>{s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=50;Game.tick(s,rng,4);ok(!s.fight,'victory')};
const num=a.owned.length;finish(a,()=>.5);
ok(D.get(a).lands[0]===1,'land progression');ok(a.owned.length===num+1,'first clear gear');
ok(Game.gearFor(a.owned.at(-1)).slot==='weapon','targeted slot');
ok(D.enter(a,'elite',0,1),'elite now open');finish(a,()=>.1);
ok(a.owned.length===num+2,'elite gear drop');
ok(D.get(a).lands[0]===1,'elite no additional progression');
ok(J.read(JSON.stringify(a)),'final save');
console.log('PASS save, validation, gated elites and targeted loot');
