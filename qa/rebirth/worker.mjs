import {Game} from '../../src/core/game.mjs';
self.onmessage=({data:{bytes,T,seconds}})=>{
 const s=Game.load(bytes);let n=42;
 const report=Game.settleOffline(s,T+seconds*1000,()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296));
 self.postMessage(JSON.stringify([s,report]));
};
