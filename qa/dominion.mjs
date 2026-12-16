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
