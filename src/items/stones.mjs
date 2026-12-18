import { stoneTypes, stoneScale, gearFor, stoneId, stoneFamilies, stoneLevels } from '../data/catalog.mjs';
import { equipped } from '../data/equipment.mjs';
import { socketCount } from '../items/gear.mjs';
// rules
// A single uniform roll selects both quality and family, maintaining the legacy RNG budget.
const stoneDropWeights=[80,12,5,2,.8,.2];
function stoneDropPick(level,roll){
 const weights=stoneDropWeights.filter((_,q)=>level>=stoneLevels[q]);
 if(!weights.length||!Number.isFinite(roll)||roll<0||roll>=1)return null;
 const families=level<10?stoneFamilies.slice(0,3):stoneFamilies;
 let n=roll*weights.reduce((a,b)=>a+b,0);
 for(let q=0;q<weights.length;q++){const w=weights[q];if(n<w||q===weights.length-1)return stoneId(families[Math.min(families.length-1,Math.floor(n/w*families.length))][0],q);n-=w;}
}
function stoneValue(id,rank){const t=stoneTypes[id];if(!t)return 0;const v=t.value*stoneScale[t.quality];return ['atk','def','hp','mp','magic'].includes(t.stat)?Math.round(v*rank):Math.round(v*100)/100;}
// Crit stones share final combat caps with crit affixes. A separate cap would
// make a good stone appear to do nothing long before the combat limit.
const stoneCaps={potion:10,regen:16,pet:12,magic:150,mp:270};
function stoneBonus(s,stat){let n=0;for(const k of equipped(s)){const a=s.items?.[k],g=gearFor(k);if(!a||!g||a.broken)continue;for(const id of a.stones){const t=stoneTypes[id];if(t?.stat===stat)n+=stoneValue(id,g.rank);}}return Math.min(stoneCaps[stat]??Infinity,Math.round(n*100)/100);}
function stoneCraftQuote(s,id){const t=stoneTypes[id];if(!t||!t.quality||s.fight||s.run||s.lv<t.minLv)return null;return {from:stoneId(t.family,t.quality-1),count:3,gold:80*t.quality};}
function stoneCraft(s,id){const q=stoneCraftQuote(s,id);if(!q||s[q.from]<q.count||s.gold<q.gold||!Number.isSafeInteger(s[id]+1))return false;s[q.from]-=q.count;s.gold-=q.gold;s[id]++;return true;}
function stoneCanSocket(s,k,id){const a=s.items?.[k],g=gearFor(k),t=stoneTypes[id];return !!(!s.fight&&!s.run&&s.owned.includes(k)&&a&&g&&!a.broken&&t&&s[id]>0&&a.stones.length<socketCount(k)&&g.rank>=t.minRank&&s.lv>=t.minLv);}
export { stoneValue, stoneCanSocket, stoneBonus, stoneCaps, stoneCraftQuote, stoneCraft, stoneDropPick };
