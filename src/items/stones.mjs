import { stoneTypes, stoneScale, gearFor, stoneId } from '../data/catalog.mjs';
import { equipped } from '../data/equipment.mjs';
import { socketCount } from '../items/gear.mjs';
// rules
function stoneValue(id,rank){const t=stoneTypes[id];if(!t)return 0;const v=t.value*stoneScale[t.quality];return ['atk','def','hp','mp','magic'].includes(t.stat)?Math.round(v*rank):Math.round(v*100)/100;}
const stoneCaps={potion:5,regen:10,crit:3,pet:6,critMult:6,magic:40,mp:180};
function stoneBonus(s,stat){let n=0;for(const k of equipped(s)){const a=s.items?.[k],g=gearFor(k);if(!a||!g||a.broken)continue;for(const id of a.stones){const t=stoneTypes[id];if(t?.stat===stat)n+=stoneValue(id,g.rank);}}return Math.min(stoneCaps[stat]??Infinity,Math.round(n*100)/100);}
function stoneCraftQuote(s,id){const t=stoneTypes[id];if(!t||!t.quality||s.fight||s.run||s.lv<t.minLv)return null;return {from:stoneId(t.family,t.quality-1),count:3,gold:80*t.quality};}
function stoneCraft(s,id){const q=stoneCraftQuote(s,id);if(!q||s[q.from]<q.count||s.gold<q.gold||!Number.isSafeInteger(s[id]+1))return false;s[q.from]-=q.count;s.gold-=q.gold;s[id]++;return true;}
function stoneCanSocket(s,k,id){const a=s.items?.[k],g=gearFor(k),t=stoneTypes[id];return !!(!s.fight&&!s.run&&s.owned.includes(k)&&a&&g&&!a.broken&&t&&s[id]>0&&a.stones.length<socketCount(k)&&g.rank>=t.minRank&&s.lv>=t.minLv);}
export { stoneValue, stoneCanSocket, stoneBonus, stoneCaps, stoneCraftQuote, stoneCraft };
